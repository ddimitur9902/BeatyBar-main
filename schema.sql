CREATE TABLE IF NOT EXISTS bookings (
  id          TEXT PRIMARY KEY,
  token       TEXT NOT NULL UNIQUE,
  serviceId   TEXT NOT NULL,
  serviceIds  TEXT NOT NULL,          -- JSON масив, напр. ["s1","s2"]
  staffId     TEXT NOT NULL,
  date        TEXT NOT NULL,          -- YYYY-MM-DD
  start       INTEGER NOT NULL,       -- минути от полунощ
  end         INTEGER NOT NULL,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  lang        TEXT NOT NULL DEFAULT 'bg',
  status      TEXT NOT NULL DEFAULT 'confirmed',
  createdAt   TEXT NOT NULL,
  cancelledAt TEXT,
  buf         INTEGER NOT NULL DEFAULT 15  -- почивка след часа (мин.)
);

CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings (date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_token ON bookings (token);
