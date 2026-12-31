// kol-chess-api: the preferences' copy on the account. The app keeps them in the browser and calls here seldom (src/lib/cloud.js).
// Who is signed in is fxr's to say: sign in, sign out and /api/me go on to kol-fxr-api over the ACCOUNTS binding, unchanged.
//
//   POST /api/auth/signin, /api/auth/signout; GET, PATCH /api/me   passed on
//   GET  /api/prefs   { touched, prefs }, 0 and null when there is no copy yet
//   PUT  /api/prefs   { touched, prefs }; an older one than the stored changes nothing
const BYTES_MAX = 260 * 1024 // a request: the app's 256 KB, and some room
const PASSED = { '/api/auth/signin': ['POST'], '/api/auth/signout': ['POST'], '/api/me': ['GET', 'PATCH'] }

function corsOf(request, env) {
  const origin = request.headers.get('Origin') || ''
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  if (!local && !env.ALLOWED_ORIGINS.split(',').includes(origin)) return {}
  return { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, PUT, PATCH, OPTIONS', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400', vary: 'Origin' }
}

const toAccounts = (env, request, path, init) => env.ACCOUNTS.fetch(`https://fxr-api.kolkrabbi.io${path}`, {
  ...init, headers: { 'content-type': 'application/json', authorization: request.headers.get('Authorization') || '' },
})

async function answer(request, env) {
  const { pathname } = new URL(request.url)
  const { method } = request
  if (Object.hasOwn(PASSED, pathname)) {
    if (!PASSED[pathname].includes(method)) return Response.json({ error: 'method not allowed' }, { status: 405 })
    const passed = await toAccounts(env, request, pathname, { method, body: method === 'GET' ? undefined : await request.text() })
    return new Response(passed.body, { status: passed.status, headers: { 'content-type': 'application/json' } })
  }

  if (pathname !== '/api/prefs') return Response.json({ error: 'not found' }, { status: 404 })
  if (method !== 'GET' && method !== 'PUT') return Response.json({ error: 'method not allowed' }, { status: 405 })
  const who = await toAccounts(env, request, '/api/me', { method: 'GET' })
  if (who.status === 401) return Response.json({ error: 'unauthorized' }, { status: 401 })
  if (!who.ok) return Response.json({ error: 'the account server does not answer' }, { status: 502 })
  const user = (await who.json()).user.id

  if (method === 'GET') {
    const row = await env.DB.prepare('SELECT touched, prefs FROM prefs WHERE user_id = ?1').bind(user).first()
    return Response.json(row ? { touched: row.touched, prefs: JSON.parse(row.prefs) } : { touched: 0, prefs: null })
  }

  const text = await request.text()
  if (new TextEncoder().encode(text).length > BYTES_MAX) return Response.json({ error: 'the preferences are too large' }, { status: 413 })
  let body
  try { body = JSON.parse(text) } catch { /* answered below */ }
  if (!Number.isFinite(body?.touched) || typeof body.prefs !== 'object' || !body.prefs || Array.isArray(body.prefs)) return Response.json({ error: 'touched and prefs required' }, { status: 400 })
  const { meta } = await env.DB.prepare(
    'INSERT INTO prefs (user_id, touched, prefs) VALUES (?1, ?2, ?3) ON CONFLICT (user_id) DO UPDATE SET touched = excluded.touched, prefs = excluded.prefs WHERE excluded.touched > prefs.touched',
  ).bind(user, body.touched, JSON.stringify(body.prefs)).run()
  return Response.json({ ok: true, applied: meta.changes > 0 })
}

export default {
  async fetch(request, env) {
    const cors = corsOf(request, env)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    const response = await answer(request, env).catch((error) => { console.error(error); return Response.json({ error: 'the server failed' }, { status: 500 }) })
    for (const [name, value] of Object.entries(cors)) response.headers.set(name, value)
    return response
  },
}
