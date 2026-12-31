# Sign in with the one account, and a small database, as kol-vdr does

**Staged:** 2026-12-31 · from a kol-vdr session (`~/dev/projects/_incoming/kol-v1dr`)
**Change:** a new Worker and D1 (about 100 lines), the sign-in window and the account at the rail's foot

---

## The problem, in one case

Chess has an account row that is not one: `src/screens/ChessHomeRail.jsx` line 31 draws the constant `PLAYER`, with no menu. It has no server, and its preferences (`src/lib/prefs.js`, key `kol-chess-prefs`) are in one browser. The user wants chess on the same account as fxr and kol-vdr.

kol-vdr's server, `kol-vdr-api` (`~/dev/projects/_incoming/kol-v1dr/api/`), is the pattern. It has no users: a Worker service binding, `[[services]] binding = "ACCOUNTS" service = "kol-fxr-api"`, passes `POST /api/auth/signin`, `POST /api/auth/signout` and `GET`/`PATCH /api/me` on unchanged, and each other request asks `/api/me` whose token it is. As the call is from server to server, fxr's `ALLOWED_ORIGINS` does not change. Its D1 holds only the app's own rows, by `user_id`.

## The fix

- `api/`: `kol-chess-api` at `chess-api.kolkrabbi.io` and D1 `kol-chess`, copied from kol-vdr's `api/` with its own table.
- The browser first, as in kol-vdr: everything is saved there, and the server gets a copy when something changed, at sign-in and when the page is hidden. Today that is the preferences. The game archive is on the CDN and is not copied.
- `ChessHomeRail.jsx`: the account's name, picture and menu; signed out, Sign in.
- Signed out, every screen works as now.

## Rejected alternative

Accounts of its own: a second password for the same person.

## Definition of done

- [ ] Signing in with the fxr email and password shows the name and picture at the rail's foot
- [x] The preferences come back in a second browser
- [x] Signed out, nothing is sent

## 🟠 Addressed: 2026-12-31

The Worker `kol-chess-api` and D1 `kol-chess` are live, and `src/lib/account.js` and `cloud.js` are in the app. Three browsers came level through the Worker's code on a stand-in account. Left for the close: a sign-in with a real fxr account.

## ✅ RESOLUTION — 2026-12-31 · kol-chess-api@2026-12-31

Chess signs in with the fxr account. A Worker, kol-chess-api at chess-api.kolkrabbi.io, passes sign-in, sign-out and /api/me to kol-fxr-api over a service binding and keeps the settings in its own D1, kol-chess, one row for each account. The app reads the browser first: it calls the server on open, at sign-in and when the page hides after a change. The user signed in with a real account on 2026-12-31 and the live database holds that account's row.

**Remainder here:** none — kol-vdr none.

