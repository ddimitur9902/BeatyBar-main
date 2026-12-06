CREATE TABLE IF NOT EXISTS blocks (
  id        TEXT PRIMARY KEY,
  staffId   TEXT NOT NULL,
  date      TEXT NOT NULL,
  start     INTEGER NOT NULL,
  end       INTEGER NOT NULL,
  reason    TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blocks_date ON blocks (date);

ALTER TABLE bookings ADD COLUMN src TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_bookings_src ON bookings (src, createdAt);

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
