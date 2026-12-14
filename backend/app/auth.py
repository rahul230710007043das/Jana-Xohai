import hashlib
import hmac
import secrets
import time
import uuid
import os
import base64
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field
from .db import transaction

router = APIRouter()


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def hash_password(password, salt):
    return hashlib.scrypt(
        password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1
    ).hex()


def session(db, uid):
    token = secrets.token_urlsafe(36)
    db.run(
        "INSERT INTO sessions VALUES(?,?,?)",
        (digest(token), uid, int(time.time()) + 3600),
    )
    return {"token": token}


def identity(authorization: str = Header(default="")):
    token = authorization.removeprefix("Bearer ")
    with transaction() as db:
        user = db.one(
            "SELECT u.* FROM users u JOIN sessions s ON u.id=s.owner WHERE s.digest=? AND s.expires>?",
            (digest(token), int(time.time())),
        )
    if not user or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Sign in again.")
    return dict(user)


def admin(u=Depends(identity)):
    if u["role"] != "admin":
        raise HTTPException(403, "Administrator access required.")
    return u


def citizen(u=Depends(identity)):
    if u["role"] != "citizen":
        raise HTTPException(403, "Citizen access required.")
    return u


class Phone(BaseModel):
    phone: str = Field(pattern=r"^[0-9]{10}$")


class Code(Phone):
    code: str = Field(pattern=r"^[0-9]{6}$")


class Login(BaseModel):
    username: str = Field(min_length=1, max_length=150)
    password: str = Field(min_length=1, max_length=256)


def rate(key, limit, period):
    now = int(time.time())
    with transaction() as db:
        row = db.one(
            """INSERT INTO login_attempts VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET
          count=CASE WHEN login_attempts.since<? THEN 1 ELSE login_attempts.count+1 END,
          since=CASE WHEN login_attempts.since<? THEN excluded.since ELSE login_attempts.since END
          RETURNING count""",
            (key, now, now - period, now - period),
        )
    if row["count"] > limit:
        raise HTTPException(429, "Too many attempts. Try later.")


def deliver(phone, code):
    if os.getenv("JX_OTP_MODE", "console") == "console":
        print(f"LOCAL DEVELOPMENT OTP for ***{phone[-4:]}: {code}", flush=True)
        return
    sid = os.environ["TWILIO_ACCOUNT_SID"]
    req = Request(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
        data=urlencode(
            {
                "To": "+91" + phone,
                "From": os.environ["TWILIO_FROM"],
                "Body": f"Your JanaXohai verification code is {code}. Valid for 5 minutes.",
            }
        ).encode(),
    )
    auth = base64.b64encode(
        f"{sid}:{os.environ['TWILIO_AUTH_TOKEN']}".encode()
    ).decode()
    req.add_header("Authorization", "Basic " + auth)
    try:
        with urlopen(req, timeout=10):
            pass
    except OSError as exc:
        raise HTTPException(503, "SMS delivery unavailable.") from exc


@router.post("/auth/otp/request")
def request_code(body: Phone):
    rate("sms:" + body.phone, 1, 59)
    rate("sms-hour:" + body.phone, 6, 3600)
    code = f"{secrets.randbelow(1000000):06d}"
    salt = secrets.token_hex(16)
    with transaction() as db:
        db.run(
            """INSERT INTO otp VALUES(?,?,?,?,0) ON CONFLICT(phone) DO UPDATE SET
          digest=excluded.digest,salt=excluded.salt,sent=excluded.sent,attempts=0""",
            (body.phone, hash_password(code, salt), salt, int(time.time())),
        )
    deliver(body.phone, code)
    return {"ok": True}


@router.post("/auth/otp/verify")
def verify(body: Code):
    with transaction() as db:
        row = db.one(
            "UPDATE otp SET attempts=attempts+1 WHERE phone=? AND attempts<5 AND sent>? RETURNING digest,salt",
            (body.phone, int(time.time()) - 300),
        )
        if row and hmac.compare_digest(
            hash_password(body.code, row["salt"]), row["digest"]
        ):
            db.run("DELETE FROM otp WHERE phone=?", (body.phone,))
            db.run(
                "INSERT INTO users(id,login,role) VALUES(?,?,'citizen') ON CONFLICT(login) DO NOTHING",
                (uuid.uuid4().hex, body.phone),
            )
            user = db.one(
                "SELECT id FROM users WHERE login=? AND role='citizen'", (body.phone,)
            )
            if user:
                return session(db, user["id"])
    raise HTTPException(401, "Invalid or expired code.")


@router.post("/admin/auth/login")
def login(body: Login):
    rate("admin:" + body.username, 12, 600)
    with transaction() as db:
        row = db.one(
            "SELECT * FROM users WHERE role='admin' AND login=?", (body.username,)
        )
        salt, expected = row["password"].split(":") if row else ("00" * 16, "")
        if not hmac.compare_digest(hash_password(body.password, salt), expected):
            raise HTTPException(401, "Incorrect sign-in details.")
        return session(db, row["id"])


@router.post("/auth/logout")
def logout(authorization: str = Header(default="")):
    with transaction() as db:
        db.run(
            "DELETE FROM sessions WHERE digest=?",
            (digest(authorization.removeprefix("Bearer ")),),
        )
    return {"ok": True}


class Profile(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(default="", max_length=200)
    address: str = Field(default="", max_length=300)


@router.put("/users/me")
def profile(body: Profile, u=Depends(citizen)):
    if not body.name.strip():
        raise HTTPException(422, "Enter a name.")
    with transaction() as db:
        db.run(
            "UPDATE users SET name=?,email=?,address=? WHERE id=?",
            (body.name.strip(), body.email, body.address, u["id"]),
        )
    return {"ok": True}
