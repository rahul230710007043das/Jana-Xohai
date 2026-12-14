CREATE TABLE users (id TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, role TEXT NOT NULL, password TEXT, name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '');
CREATE TABLE sessions (digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id), expires BIGINT NOT NULL);
CREATE TABLE otp (phone TEXT PRIMARY KEY, digest TEXT NOT NULL, salt TEXT NOT NULL, sent BIGINT NOT NULL, attempts INTEGER NOT NULL);
CREATE TABLE login_attempts (key TEXT PRIMARY KEY, since BIGINT NOT NULL, count INTEGER NOT NULL);
CREATE TABLE departments (name TEXT PRIMARY KEY, responsibility TEXT NOT NULL);
CREATE TABLE complaints (id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id), reqkey TEXT NOT NULL, fingerprint TEXT NOT NULL, category TEXT NOT NULL, urgency TEXT NOT NULL, description TEXT NOT NULL, ward TEXT NOT NULL, lat DOUBLE PRECISION NOT NULL, lon DOUBLE PRECISION NOT NULL, accuracy DOUBLE PRECISION, status TEXT NOT NULL, department TEXT REFERENCES departments(name), created TEXT NOT NULL, version INTEGER NOT NULL, image BYTEA, object_key TEXT, stars INTEGER, comment TEXT, UNIQUE(owner,reqkey));
CREATE INDEX complaints_owner_date ON complaints(owner,created);
CREATE TABLE events (id TEXT PRIMARY KEY, complaint TEXT NOT NULL REFERENCES complaints(id), actor TEXT NOT NULL REFERENCES users(id), message TEXT NOT NULL, created TEXT NOT NULL);
CREATE INDEX history_by_report ON events(complaint,created)
