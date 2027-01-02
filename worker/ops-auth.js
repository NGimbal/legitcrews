/**
 * Sign-in for the ops pages and API. Everything stays locked until the OPS_TOKEN secret is set.
 */

const deny = challenge => Response.json({ error: 'Unauthorized' }, {
  status: 401,
  headers: { 'WWW-Authenticate': challenge, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
})

const digest = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

// Hashing first gives both sides the same length, so timing reveals nothing about the token.
async function sameSecret(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)])
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

function basicPassword(encoded) {
  try {
    const decoded = atob(encoded)
    const colon = decoded.indexOf(':')
    return colon < 0 ? null : decoded.slice(colon + 1)
  } catch {
    return null
  }
}

/**
 * Returns a 401 response to send back, or null when the request may continue.
 * Browsers can sign in to read pages with any username and the token as the password. Browsers resend that
 * password by themselves, even for a form on another site, so anything that changes data needs a Bearer token.
 */
export async function requireOps(request, env) {
  const readOnly = request.method === 'GET' || request.method === 'HEAD'
  const challenge = readOnly ? 'Basic realm="LegitCrews Ops", charset="UTF-8"' : 'Bearer realm="LegitCrews Ops"'
  const token = String(env.OPS_TOKEN || '').trim()
  const [, scheme = '', value = ''] = /^(\S+)\s+(\S+)$/.exec(request.headers.get('Authorization') || '') || []
  const given = /^bearer$/i.test(scheme) ? value : readOnly && /^basic$/i.test(scheme) ? basicPassword(value) : null
  if (!token || !given || !(await sameSecret(given, token))) return deny(challenge)
  return null
}
