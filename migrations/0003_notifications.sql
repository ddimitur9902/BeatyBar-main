CREATE TABLE IF NOT EXISTS notices (
  id        TEXT PRIMARY KEY,
  createdAt TEXT NOT NULL,
  staffId   TEXT NOT NULL,
  kind      TEXT NOT NULL,
  bookingId TEXT NOT NULL,
  date      TEXT NOT NULL,
  title     TEXT NOT NULL,
  body      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notices_created ON notices (createdAt);

CREATE TABLE IF NOT EXISTS push_subs (
  endpoint  TEXT PRIMARY KEY,
  sub       TEXT NOT NULL,
  token     TEXT NOT NULL UNIQUE,
  staffId   TEXT NOT NULL DEFAULT 'all',
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);
