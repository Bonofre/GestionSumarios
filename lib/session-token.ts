import { createHmac, timingSafeEqual } from 'node:crypto'

// Token de sesión sin estado: <payload base64url>.<firma HMAC-SHA256>
// El payload solo guarda el id del usuario y la expiración.

export const SESSION_TTL_SECONDS = 8 * 60 * 60 // una jornada laboral

function getSecret(): string {
  const secret = process.env.AUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET no configurada (mínimo 32 caracteres)')
  }
  return secret
}

function sign(data: string): string {
  return createHmac('sha256', getSecret()).update(data).digest('base64url')
}

export function createSessionToken(userId: string, now = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS })
  ).toString('base64url')
  return `${payload}.${sign(payload)}`
}

/** Devuelve el id del usuario si el token es auténtico y no expiró; si no, null. */
export function verifySessionToken(token: string, now = Date.now()): string | null {
  const [payload, signature, ...rest] = token.split('.')
  if (!payload || !signature || rest.length > 0) return null

  const expected = Buffer.from(sign(payload))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null
  }

  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof sub !== 'string' || typeof exp !== 'number') return null
    if (exp * 1000 < now) return null
    return sub
  } catch {
    return null
  }
}
