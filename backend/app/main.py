import base64
import hashlib
import io
import json
import math
import os
import uuid
import warnings
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Literal
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field

from . import auth, detector, storage
from .db import POSTGRES, initialize, transaction


@asynccontextmanager
async def lifespan(app):
    if os.getenv("JX_ENV") == "production" and (
        not POSTGRES or os.getenv("JX_OTP_MODE") != "twilio"
    ):
        raise RuntimeError("Production requires PostGIS and configured Twilio SMS.")
    mode = os.getenv("JX_OTP_MODE", "console")
    if mode not in ("console", "twilio"):
        raise RuntimeError("JX_OTP_MODE must be console or twilio.")
    if mode == "twilio" and any(
        not os.getenv(k)
        for k in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM")
    ):
        raise RuntimeError(
            "Configure the Twilio credentials and sender before startup."
        )
    initialize()
    yield


app = FastAPI(title="JanaXohai municipal pilot", version="1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "JX_ORIGINS", "http://localhost:8081,http://127.0.0.1:8081"
    ).split(","),
    allow_methods=["GET", "POST", "PUT", "PATCH"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
P = "/api/v1"
app.include_router(auth.router, prefix=P)
CATEGORIES = [
    "Road Damage",
    "Garbage",
    "Water Supply",
    "Streetlights",
    "Drainage",
    "Others",
]
NEXT = {
    "Pending": ["Verified", "Rejected"],
    "Verified": ["Assigned"],
    "Assigned": ["In progress"],
    "In progress": ["Resolved"],
}
SELECT = """SELECT c.id,c.owner,c.category,c.urgency,c.description,c.ward,c.lat,c.lon,c.accuracy,c.status,c.department,
 c.created,c.version,c.stars,c.comment,u.name AS reporter FROM complaints c JOIN users u ON c.owner=u.id"""


def now():
    return datetime.now(timezone.utc).isoformat(timespec="microseconds")


def event(db, rid, actor, message):
    db.run(
        "INSERT INTO events VALUES(?,?,?,?,?)",
        (uuid.uuid4().hex, rid, actor, message, now()),
    )


def records(db, user, rid=None):
    where, params = [], []
    if user["role"] != "admin":
        where.append("c.owner=?")
        params.append(user["id"])
    if rid:
        where.append("c.id=?")
        params.append(rid)
    condition = (" WHERE " + " AND ".join(where)) if where else ""
    rows = [
        dict(row)
        for row in db.all(SELECT + condition + " ORDER BY c.created DESC", params)
    ]
    events = db.all(
        "SELECT e.complaint,e.message,e.created FROM events e JOIN complaints c ON c.id=e.complaint"
        + condition
        + " ORDER BY e.created,e.id",
        params,
    )
    histories = {}
    for e in events:
        histories.setdefault(e["complaint"], []).append(
            e["message"] + " · " + e["created"][:16].replace("T", " ") + " UTC"
        )
    for row in rows:
        row["history"] = histories.get(row["id"], [])
        row["date"] = row.pop("created")[:10]
        row["photo"] = "private:" + row["id"]
        if row["stars"]:
            row["feedback"] = {"stars": row["stars"], "comment": row["comment"]}
        for name in ("owner", "stars", "comment"):
            row.pop(name)
    return rows


@app.get("/health")
def health():
    return {"ok": True}


@app.get(P + "/state")
def state(user=Depends(auth.identity)):
    with transaction() as db:
        return {
            "reports": records(db, user),
            "directory": [
                dict(r) for r in db.all("SELECT * FROM departments ORDER BY name")
            ],
            "profile": {
                "name": user["name"],
                "phone": user["login"] if user["role"] == "citizen" else "",
                "email": user["email"],
                "address": user["address"],
            },
        }


def ward(db, lat, lon):
    if (
        not math.isfinite(lat)
        or not math.isfinite(lon)
        or abs(lat) > 90
        or abs(lon) > 180
    ):
        raise HTTPException(422, "Invalid coordinates.")
    if not POSTGRES:
        return "Awaiting municipal review"
    if not db.one("SELECT name FROM wards LIMIT 1"):
        raise HTTPException(503, "Import official ward boundaries first.")
    matches = db.all(
        "SELECT name FROM wards WHERE ST_Covers(geom,ST_SetSRID(ST_Point(?,?),4326))",
        (lon, lat),
    )
    if len(matches) != 1:
        raise HTTPException(422, "Location outside a ward or on an ambiguous boundary.")
    return matches[0]["name"]


class Location(BaseModel):
    lat: float
    lon: float


@app.post(P + "/locations/identify-ward")
def locate(body: Location, u=Depends(auth.citizen)):
    with transaction() as db:
        return {"ward": ward(db, body.lat, body.lon)}


def decode_photo(upload):
    raw = upload.file.read(6 * 1024 * 1024 + 1)
    if len(raw) > 6 * 1024 * 1024:
        raise HTTPException(413, "Choose an image under 6 MB.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(raw)) as im:
                if (
                    im.format not in ("JPEG", "PNG", "WEBP")
                    or im.width * im.height > 16000000
                ):
                    raise HTTPException(
                        422, "Choose a JPEG, PNG or WebP under 16 megapixels."
                    )
                return ImageOps.exif_transpose(im).convert("RGB")
    except (
        UnidentifiedImageError,
        OSError,
        ValueError,
        Image.DecompressionBombWarning,
        Image.DecompressionBombError,
    ):
        raise HTTPException(422, "Unreadable image.")


def clean_image(upload):
    processed = decode_photo(upload)
    processed.thumbnail((1440, 1440))
    out = io.BytesIO()
    processed.save(out, "JPEG", quality=82)
    return out.getvalue()


@app.post(P + "/detections")
def detect_photo(photo: UploadFile = File(), u=Depends(auth.citizen)):
    return detector.predict(decode_photo(photo))


@app.post(P + "/complaints", status_code=201)
def submit(
    category: str = Form(),
    urgency: str = Form(),
    description: str = Form(min_length=1, max_length=2000),
    lat: float = Form(),
    lon: float = Form(),
    accuracy: float | None = Form(default=None, ge=0),
    photo: UploadFile = File(),
    key: str = Header(alias="Idempotency-Key", min_length=8, max_length=128),
    u=Depends(auth.citizen),
):
    if (
        category not in CATEGORIES
        or urgency not in ("Low", "Medium", "High")
        or not description.strip()
    ):
        raise HTTPException(422, "Invalid report fields.")
    image = clean_image(photo)
    fingerprint = hashlib.sha256(
        json.dumps([category, urgency, description, lat, lon, accuracy]).encode()
        + image
    ).hexdigest()
    with transaction() as db:
        prior = db.one(
            "SELECT id,fingerprint FROM complaints WHERE owner=? AND reqkey=?",
            (u["id"], key),
        )
        if prior:
            if prior["fingerprint"] != fingerprint:
                raise HTTPException(409, "Retry key belongs to another draft.")
            return {"id": prior["id"]}
        location = ward(db, lat, lon)
        rid = "JX-" + uuid.uuid4().hex.upper()
        object_key = ("complaints/" + rid + ".jpg") if storage.bucket() else None
        result = db.run(
            """INSERT INTO complaints(id,owner,reqkey,fingerprint,category,urgency,description,ward,lat,lon,accuracy,status,created,version,image,object_key)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,'Pending',?,1,?,?) ON CONFLICT(owner,reqkey) DO NOTHING""",
            (
                rid,
                u["id"],
                key,
                fingerprint,
                category,
                urgency,
                description.strip(),
                location,
                lat,
                lon,
                accuracy,
                now(),
                None if object_key else image,
                object_key,
            ),
        )
        if result.rowcount:
            if object_key:
                storage.put(object_key, image)
            event(db, rid, u["id"], "Complaint submitted")
        else:
            other = db.one(
                "SELECT id,fingerprint FROM complaints WHERE owner=? AND reqkey=?",
                (u["id"], key),
            )
            if other["fingerprint"] != fingerprint:
                raise HTTPException(409, "Retry key belongs to another draft.")
            rid = other["id"]
        return {"id": rid}


@app.get(P + "/complaints/{rid}/photo")
def photo(rid: str, u=Depends(auth.identity)):
    with transaction() as db:
        row = db.one(
            "SELECT image,object_key FROM complaints WHERE id=? AND (owner=? OR ?='admin')",
            (rid, u["id"], u["role"]),
        )
        if not row:
            raise HTTPException(404, "Photograph unavailable.")
        return {
            "uri": "data:image/jpeg;base64,"
            + base64.b64encode(
                storage.read(row["object_key"]) if row["object_key"] else row["image"]
            ).decode()
        }


class Decision(BaseModel):
    status: Literal["Verified", "Rejected", "Assigned", "In progress", "Resolved"]
    version: int
    reason: str = Field(default="", max_length=500)
    department: str | None = None


@app.patch(P + "/admin/complaints/{rid}")
def decide(rid: str, body: Decision, u=Depends(auth.admin)):
    with transaction() as db:
        row = db.one(
            "SELECT status,department,version FROM complaints WHERE id=?", (rid,)
        )
        if not row:
            raise HTTPException(404, "Complaint unavailable.")
        if row["version"] != body.version or body.status not in NEXT.get(
            row["status"], []
        ):
            raise HTTPException(409, "Report has changed. Refresh and review.")
        dept = row["department"]
        message = body.status
        if body.status == "Assigned":
            dept = body.department
            if not db.one("SELECT name FROM departments WHERE name=?", (dept,)):
                raise HTTPException(422, "Select a registered department.")
            message += " to " + dept
        if body.status == "Rejected":
            if not body.reason.strip():
                raise HTTPException(422, "Enter a rejection reason.")
            message += " · " + body.reason.strip()
        result = db.run(
            "UPDATE complaints SET status=?,department=?,version=version+1 WHERE id=? AND version=?",
            (body.status, dept, rid, body.version),
        )
        if result.rowcount != 1:
            raise HTTPException(409, "Another administrator updated this complaint.")
        event(db, rid, u["id"], message)
    return {"ok": True}


class Feedback(BaseModel):
    stars: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=1000)


@app.put(P + "/complaints/{rid}/feedback")
def feedback(rid: str, body: Feedback, u=Depends(auth.citizen)):
    with transaction() as db:
        if (
            db.run(
                "UPDATE complaints SET stars=?,comment=? WHERE id=? AND owner=? AND status='Resolved'",
                (body.stars, body.comment, rid, u["id"]),
            ).rowcount
            != 1
        ):
            raise HTTPException(404, "Resolved report unavailable.")
    return {"ok": True}


class Department(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    responsibility: str = Field(min_length=1, max_length=200)


@app.post(P + "/admin/departments")
def department(body: Department, u=Depends(auth.admin)):
    if not body.name.strip() or not body.responsibility.strip():
        raise HTTPException(422, "Complete both fields.")
    with transaction() as db:
        if (
            db.run(
                "INSERT INTO departments VALUES(?,?) ON CONFLICT(name) DO NOTHING",
                (body.name.strip(), body.responsibility.strip()),
            ).rowcount
            != 1
        ):
            raise HTTPException(409, "Department already exists.")
    return {"ok": True}
