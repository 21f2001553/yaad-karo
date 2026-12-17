-- People who turned on email alerts. `token` is the secret the app uses to
-- sync; `verify_code` is only ever sent by email.
CREATE TABLE subscriptions (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  verify_code TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  last_verify_sent_at TEXT NOT NULL
);
CREATE INDEX subscriptions_email ON subscriptions(email);
CREATE UNIQUE INDEX subscriptions_code ON subscriptions(verify_code);

-- Only what an email needs: no amounts, providers or notes.
CREATE TABLE reminders (
  token TEXT NOT NULL,
  id TEXT NOT NULL,
  title TEXT NOT NULL,
  person TEXT NOT NULL,
  due_date TEXT NOT NULL,
  alert_days TEXT NOT NULL,
  PRIMARY KEY (token, id)
);

-- One row per alert already emailed, so nobody gets the same alert twice.
CREATE TABLE sent (
  token TEXT NOT NULL,
  id TEXT NOT NULL,
  due_date TEXT NOT NULL,
  days_left INTEGER NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (token, id, due_date, days_left)
);
