-- Списък за изчакване: клиентка иска ден без свободни часове; при освободено място получава имейл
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
