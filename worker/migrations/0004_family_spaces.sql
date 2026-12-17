-- Shared family lists. `data` is encrypted in the browser with a key that
-- only family members have (it travels in the invite link's #fragment, which
-- never reaches this server), so the service stores ciphertext it cannot read.
CREATE TABLE family_spaces (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL,
  version INTEGER NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
