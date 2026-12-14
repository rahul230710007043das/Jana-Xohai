"""Run from backend/. python manage.py admin or python manage.py wards FILE."""

import argparse
import getpass
import json
import secrets
import uuid
from pathlib import Path
from app.auth import hash_password
from app.db import POSTGRES, initialize, transaction

parser = argparse.ArgumentParser()
subs = parser.add_subparsers(dest="action", required=True)
subs.add_parser("admin")
subs.add_parser("init")
subs.add_parser("wards").add_argument("geojson", type=Path)
args = parser.parse_args()
initialize()
if args.action == "admin":
    login = input("Administrator email: ").strip()
    password = getpass.getpass("Choose password (12+ characters): ")
    if "@" not in login or len(password) < 12:
        parser.error("Provide an email and a password of at least 12 characters.")
    salt = secrets.token_hex(16)
    with transaction() as db:
        db.run(
            "INSERT INTO users(id,login,role,password,name) VALUES(?,?,'admin',?,?)",
            (
                uuid.uuid4().hex,
                login,
                salt + ":" + hash_password(password, salt),
                login,
            ),
        )
    print("Administrator created.")
elif args.action == "wards":
    if not POSTGRES:
        parser.error("Set DATABASE_URL to your PostGIS database.")
    data = json.loads(args.geojson.read_text(encoding="utf8"))
    with transaction() as db:
        for feature in data["features"]:
            geometry = json.dumps(feature["geometry"])
            if not db.one(
                "SELECT ST_IsValid(ST_GeomFromGeoJSON(?)) AS ok", (geometry,)
            )["ok"]:
                parser.error("Invalid ward geometry.")
            db.run(
                """INSERT INTO wards(name,geom) VALUES(?,ST_Multi(ST_GeomFromGeoJSON(?))) ON CONFLICT(name) DO UPDATE SET geom=excluded.geom""",
                (str(feature["properties"]["ward"]), geometry),
            )
    print("Ward boundaries imported.")
