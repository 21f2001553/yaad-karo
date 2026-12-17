-- One pending email code per address. Only a hash of the code is stored.
CREATE TABLE otps (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_sent_at TEXT NOT NULL
);

-- People who asked for WhatsApp reminders when Premium launches.
CREATE TABLE premium_interest (
  email TEXT PRIMARY KEY,
  phone TEXT,
  rhythm TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
