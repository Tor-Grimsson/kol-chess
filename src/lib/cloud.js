// The preferences on the account. They live in the browser and every change is saved there first; the server holds one copy, so another
// browser has them. It is asked as little as it can be: when the app opens, at sign-in, and when the page is hidden after a change.
// Nothing is sent when nobody is signed in.
import { accountId, asMe, onAccount, signedIn } from './account.js'
import { adoptPrefs, joinPrefs, prefsCopy } from './prefs.js'

const LARGEST = 256 * 1024 // the server's limit, in bytes
const KEY = 'kol-chess-prefs-account' // whose copy this browser has been level with

const levelWith = () => { try { return localStorage.getItem(KEY) } catch { return null } }
const setLevel = (id) => { try { localStorage.setItem(KEY, id) } catch { /* asked again next time */ } }

let running = null
let sent = 0 // the newest change the server has

async function run() {
  const id = accountId()
  const there = await asMe('/api/prefs')
  if (accountId() !== id) return
  // The first time on this account, what this browser had is joined to the copy. After that the later of the two stays, whole.
  if (there.prefs && levelWith() !== id && prefsCopy().touched > 0) adoptPrefs(joinPrefs(prefsCopy().prefs, there.prefs), Math.max(Date.now(), there.touched + 1))
  else if (there.prefs && there.touched > prefsCopy().touched) adoptPrefs(there.prefs, there.touched)
  setLevel(id)

  const mine = prefsCopy()
  if (mine.touched > there.touched) {
    if (new Blob([JSON.stringify(mine)]).size > LARGEST) { console.warn('The preferences are too large for the account. They are in this browser only.'); return }
    await asMe('/api/prefs', 'PUT', mine)
  }
  sent = mine.touched
}

/** Brings this browser and the account level. One at a time; a failure is tried again at the next occasion. */
export function sync() {
  if (!signedIn()) return Promise.resolve()
  return (running ??= run().catch((error) => console.warn('The preferences were not sent to the account.', error.message)).finally(() => { running = null }))
}
const syncChanges = () => { if (prefsCopy().touched > sent) sync() }

onAccount(() => { if (signedIn()) { sent = 0; sync() } })
document.addEventListener('visibilitychange', () => { if (document.hidden) syncChanges() })
sync()
