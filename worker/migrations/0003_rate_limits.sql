-- Fixed-window counters to stop the public endpoints being used to send
-- floods of email. `key` is like "otp-ip:<hashed ip>:<hour>".
CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);
