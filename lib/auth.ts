import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Sesión sin estado: cookie httpOnly con un token firmado (HMAC-SHA256).
// El token solo guarda el id del usuario y la expiración; el rol se lee
// siempre desde la base de datos, así un cambio de rol o una baja aplica
// de inmediato.

export const SESSION_COOKIE = 'sumaria_session'
const SESSION_TTL_SECONDS = 8 * 60 * 60 // una jornada laboral

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
  estamento: string | null
  department: string
  rut: string
}

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  estamento: true,
  department: true,
  rut: true,
} as const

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

export function verifySessionToken(token: string, now = Date.now()): string | null {
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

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

export function setSessionCookie(res: NextResponse, userId: string) {
  res.cookies.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const userId = verifySessionToken(token)
  if (!userId) return null
  return prisma.user.findUnique({ where: { id: userId }, select: USER_SELECT })
}

export const unauthorized = () =>
  NextResponse.json({ error: 'No autenticado' }, { status: 401 })

export const forbidden = () =>
  NextResponse.json({ error: 'No autorizado' }, { status: 403 })

// ---------------------------------------------------------------------------
// Reglas de autorización
// ---------------------------------------------------------------------------

export const canSeeAllCases = (user: SessionUser) =>
  user.role === 'juridica' || user.role === 'direccion'

type CaseParticipants = {
  directorId: string | null
  fiscalId: string | null
  actuarioId: string | null
  members: { userId: string }[]
}

export function isCaseParticipant(user: SessionUser, caso: CaseParticipants): boolean {
  return (
    caso.directorId === user.id ||
    caso.fiscalId === user.id ||
    caso.actuarioId === user.id ||
    caso.members.some((m) => m.userId === user.id)
  )
}

/** Devuelve el caso si el usuario puede verlo; null si no existe o no tiene acceso. */
export async function findAccessibleCase(user: SessionUser, caseId: string) {
  const caso = await prisma.case.findUnique({
    where: { id: caseId },
    select: {
      id: true,
      status: true,
      directorId: true,
      fiscalId: true,
      actuarioId: true,
      members: { select: { userId: true } },
    },
  })
  if (!caso) return null
  if (canSeeAllCases(user) || isCaseParticipant(user, caso)) return caso
  return null
}
