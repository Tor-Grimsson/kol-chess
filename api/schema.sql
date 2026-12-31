-- kol-chess D1: one row a person, the preferences as the app keeps them (src/lib/prefs.js). Accounts are not here, they are kol-fxr's.
-- Apply: `pnpm api:schema`; safe to run again.
CREATE TABLE IF NOT EXISTS prefs (
  user_id TEXT PRIMARY KEY,
  touched INTEGER NOT NULL,
  prefs   TEXT NOT NULL
) WITHOUT ROWID;
