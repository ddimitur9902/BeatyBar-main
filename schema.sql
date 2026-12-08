CREATE TABLE IF NOT EXISTS bookings (
  id          TEXT PRIMARY KEY,
  token       TEXT NOT NULL UNIQUE,
  serviceId   TEXT NOT NULL,
  serviceIds  TEXT NOT NULL,
  staffId     TEXT NOT NULL,
  date        TEXT NOT NULL,
  start       INTEGER NOT NULL,
  end         INTEGER NOT NULL,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  lang        TEXT NOT NULL DEFAULT 'bg',
  status      TEXT NOT NULL DEFAULT 'confirmed',
  createdAt   TEXT NOT NULL,
  cancelledAt TEXT,
  buf         INTEGER NOT NULL DEFAULT 15,
  src         TEXT NOT NULL DEFAULT '',
  remindedAt  TEXT,
  reviewAskedAt TEXT
);

CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings (date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_token ON bookings (token);
CREATE INDEX IF NOT EXISTS idx_bookings_src ON bookings (src, createdAt);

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

CREATE TABLE IF NOT EXISTS waitlist (
  id         TEXT PRIMARY KEY,
  date       TEXT NOT NULL,
  serviceIds TEXT NOT NULL,
  staffId    TEXT NOT NULL DEFAULT 'any',
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  email      TEXT NOT NULL,
  lang       TEXT NOT NULL DEFAULT 'bg',
  createdAt  TEXT NOT NULL,
  notifiedAt TEXT
);
CREATE INDEX IF NOT EXISTS idx_waitlist_date ON waitlist (date);
