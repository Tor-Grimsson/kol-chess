// The account: KOL's one connection (kol-ds-ui docs/documentation/04-compositions/31-sign-in.md) to this app's server (`api/`).
// The account is fxr's: the server asks fxr's who is signed in. The preferences' copy on it is `cloud.js`.
import { useSyncExternalStore } from 'react'

const SERVER = import.meta.env.VITE_ACCOUNT_API || 'https://chess-api.kolkrabbi.io'
const KEY = 'kol-chess-account'
const DAY = 24 * 60 * 60_000 // the name and the picture come from the browser, and are asked for again once a day

const listeners = new Set()
const read = () => {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY))
    return kept?.token && kept.user && kept.server === SERVER && kept.expiresAt > Date.now() ? kept : null
  } catch { return null }
}
let account = read() // { server, token, expiresAt, user, asked }
const tellAll = () => { for (const tell of listeners) tell() }

function set(next) {
  account = next
  try { if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY) } catch { /* it lasts until the page closes */ }
  tellAll()
}

async function call(path, method, body, token) {
  let answer
  try {
    answer = await fetch(SERVER + path, { method, body: body && JSON.stringify(body), headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) } })
  } catch { throw new Error('The account server does not answer.') }
  const data = await answer.json().catch(() => ({}))
  if (!answer.ok) throw Object.assign(new Error(data.error || `The account server answers ${answer.status}.`), { status: answer.status })
  return data
}

/** A call as the one signed in. The server's 401 ends the session here. */
export async function asMe(path, method = 'GET', body) {
  if (!account) throw new Error('Nobody is signed in.')
  const { token } = account
  try { return await call(path, method, body, token) } catch (error) {
    if (error.status === 401 && account?.token === token) set(null)
    throw error
  }
}
async function me(method, body) {
  const token = account?.token
  const { user } = await asMe('/api/me', method, body)
  if (account?.token === token) set({ ...account, user, asked: Date.now() })
}

export const signedIn = () => account !== null
export const accountId = () => account?.user.id ?? null
/** Tells when someone signs in or out here, and not when the name or the picture changes. */
export function onAccount(listener) {
  let token = account?.token
  listeners.add(() => { if (account?.token !== token) { token = account?.token; listener() } })
}

export const connection = {
  async session() {
    const user = account?.user
    return user ? { signedIn: true, name: user.name, email: user.email, picture: user.avatar ?? undefined } : { signedIn: false }
  },
  async signIn({ email, password }) {
    try {
      const { token, expiresAt, user } = await call('/api/auth/signin', 'POST', { email: email.trim(), password })
      set({ server: SERVER, token, expiresAt, user, asked: Date.now() })
    } catch (error) { throw error.status === 401 ? new Error('Wrong email or password.') : error }
  },
  async signOut() {
    if (!account) return
    try { await call('/api/auth/signout', 'POST', {}, account.token) } catch (error) {
      if (error.status !== 401) throw new Error('Could not sign out. You are still signed in.')
    }
    set(null)
  },
  signInUrl: () => '/',
}

/** `{ name, email, avatar }`, or null when signed out. */
export const useAccount = () => useSyncExternalStore((tell) => { listeners.add(tell); return () => listeners.delete(tell) }, () => account?.user ?? null)
export const updateAccount = (change) => me('PATCH', change)

/** A picked picture as a 256 square, cut from its middle. */
export async function squarePicture(file) {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  canvas.getContext('2d').drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256)
  image.close()
  return canvas.toDataURL('image/webp', 0.85)
}

window.addEventListener('storage', (e) => { if (e.key === null || e.key === KEY) { account = read(); tellAll() } })
if (account && Date.now() - (account.asked ?? 0) > DAY) me('GET').catch(() => { /* offline: the name stays as it was kept */ })
