import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  SESSION_TTL_SECONDS,
  createSessionToken,
  verifySessionToken,
} from '@/lib/session-token'

describe('token de sesión', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('devuelve el id del usuario con un token válido', () => {
    expect(verifySessionToken(createSessionToken('user-1'))).toBe('user-1')
  })

  it('rechaza un token cuyo payload fue modificado', () => {
    const [, signature] = createSessionToken('user-1').split('.')
    const forged = Buffer.from(JSON.stringify({ sub: 'admin', exp: 9999999999 })).toString(
      'base64url'
    )
    expect(verifySessionToken(`${forged}.${signature}`)).toBeNull()
  })

  it('rechaza un token firmado con otra clave', () => {
    const token = createSessionToken('user-1')
    vi.stubEnv('AUTH_SECRET', 'otra-clave-distinta-de-al-menos-32-caracteres')
    expect(verifySessionToken(token)).toBeNull()
  })

  it('rechaza un token expirado', () => {
    const issuedAt = Date.now()
    const token = createSessionToken('user-1', issuedAt)
    expect(verifySessionToken(token, issuedAt + (SESSION_TTL_SECONDS - 1) * 1000)).toBe('user-1')
    expect(verifySessionToken(token, issuedAt + (SESSION_TTL_SECONDS + 1) * 1000)).toBeNull()
  })

  it.each(['', 'abc', 'a.b.c', '.firma', 'payload.'])('rechaza el token malformado %j', (t) => {
    expect(verifySessionToken(t)).toBeNull()
  })

  it('no firma tokens si AUTH_SECRET es corta o falta', () => {
    vi.stubEnv('AUTH_SECRET', 'corta')
    expect(() => createSessionToken('user-1')).toThrow(/AUTH_SECRET/)
  })
})
