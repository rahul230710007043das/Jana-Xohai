"""Transactions, schema versioning and connection management for the pilot."""

import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DATA = Path(os.getenv("JX_DATA_DIR", "data"))
DSN = os.getenv("DATABASE_URL", "")
POSTGRES = bool(DSN)


class Store:
    def __init__(self, conn):
        self.conn = conn

    def run(self, sql, params=()):
        return self.conn.execute(sql.replace("?", "%s") if POSTGRES else sql, params)

    def one(self, sql, params=()):
        return self.run(sql, params).fetchone()

    def all(self, sql, params=()):
        return self.run(sql, params).fetchall()


@contextmanager
def transaction():
    if POSTGRES:
        import psycopg
        from psycopg.rows import dict_row

        conn = psycopg.connect(DSN, row_factory=dict_row)
    else:
        DATA.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(DATA / "janaxohai.sqlite", timeout=15)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield Store(conn)
        conn.commit()
    except BaseException:
        conn.rollback()
        raise
    finally:
        conn.close()


def initialize():
    with transaction() as db:
        db.run("CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY)")
        if db.one("SELECT version FROM migrations WHERE version=1"):
            return
        for stmt in (Path(__file__).parent / "schema.sql").read_text().split(";"):
            if stmt.strip():
                db.run(stmt)
        if POSTGRES:
            db.run("CREATE EXTENSION IF NOT EXISTS postgis")
            db.run(
                "CREATE TABLE wards (name TEXT PRIMARY KEY, geom geometry(MultiPolygon,4326) NOT NULL)"
            )
            db.run("CREATE INDEX wards_geom ON wards USING gist(geom)")
        db.run("INSERT INTO migrations VALUES (1)")
