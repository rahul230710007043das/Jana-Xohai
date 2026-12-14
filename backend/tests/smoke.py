import os, tempfile, sys, re, io, contextlib, secrets
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
os.environ["JX_DATA_DIR"] = tempfile.mkdtemp()
os.environ.pop("DATABASE_URL", None)
os.environ.pop("JX_S3_BUCKET", None)
os.environ["JX_OTP_MODE"] = "console"
os.environ["JX_ENV"] = "test"
from fastapi.testclient import TestClient
from PIL import Image
from app.main import app
from app.auth import hash_password
from app.db import transaction

with TestClient(app) as c:

    def auth(token):
        return {"Authorization": "Bearer " + token}

    def citizen(phone):
        f = io.StringIO()
        with contextlib.redirect_stdout(f):
            assert (
                c.post("/api/v1/auth/otp/request", json={"phone": phone}).status_code
                == 200
            )
        code = re.search(r": (\d{6})", f.getvalue())[1]
        j = c.post("/api/v1/auth/otp/verify", json={"phone": phone, "code": code})
        assert j.status_code == 200, j.text
        assert (
            c.post(
                "/api/v1/auth/otp/verify", json={"phone": phone, "code": code}
            ).status_code
            == 401
        )
        return auth(j.json()["token"])

    a = citizen("9999900001")
    b = citizen("9999900002")
    assert c.get("/api/v1/state", headers=a).json()["reports"] == []
    salt = secrets.token_hex(16)
    with transaction() as db:
        db.run(
            "INSERT INTO users(id,login,role,password) VALUES('admin','reviewer','admin',?)",
            (salt + ":" + hash_password("test-password", salt),),
        )
    t = auth(
        c.post(
            "/api/v1/admin/auth/login",
            json={"username": "reviewer", "password": "test-password"},
        ).json()["token"]
    )
    assert (
        c.post(
            "/api/v1/admin/departments",
            headers=t,
            json={"name": "Public Works", "responsibility": "Roads"},
        ).status_code
        == 200
    )
    img = io.BytesIO()
    Image.new("RGB", (40, 40)).save(img, "JPEG")
    data = {
        "category": "Road Damage",
        "urgency": "Medium",
        "description": "Test pothole",
        "lat": "26.71",
        "lon": "94.2",
        "accuracy": "7",
    }

    def submit():
        return c.post(
            "/api/v1/complaints",
            headers={**a, "Idempotency-Key": "stable-key-12345"},
            data=data,
            files={"photo": ("photo.jpg", img.getvalue(), "image/jpeg")},
        )

    res = submit()
    assert res.status_code == 201, res.text
    rid = res.json()["id"]
    assert submit().json()["id"] == rid
    data["description"] = "different"
    assert submit().status_code == 409
    assert not c.get("/api/v1/state", headers=b).json()["reports"]
    assert c.get(f"/api/v1/complaints/{rid}/photo", headers=b).status_code == 404
    assert (
        c.get(f"/api/v1/complaints/{rid}/photo", headers=a)
        .json()["uri"]
        .startswith("data:image/jpeg;base64,")
    )
    for i, status in enumerate(["Verified", "Assigned", "In progress", "Resolved"], 1):
        body = {"version": i, "status": status, "department": "Public Works"}
        url = "/api/v1/admin/complaints/" + rid
        assert c.patch(url, headers=a, json=body).status_code == 403
        assert c.patch(url, headers=t, json=body).status_code == 200
        assert c.patch(url, headers=t, json=body).status_code == 409
    assert (
        c.put(
            f"/api/v1/complaints/{rid}/feedback",
            headers=a,
            json={"stars": 5, "comment": "Done"},
        ).status_code
        == 200
    )
    rows = c.get("/api/v1/state", headers=a).json()["reports"]
    assert (
        len(rows) == 1
        and len(rows[0]["history"]) == 5
        and rows[0]["status"] == "Resolved"
    )
    assert (
        c.post("/api/v1/auth/logout", headers=a).status_code == 200
        and c.get("/api/v1/state", headers=a).status_code == 401
    )
print(
    "PASS: empty start, authentication, replay, access control, photo, retry, conflict, workflow, feedback and logout"
)
