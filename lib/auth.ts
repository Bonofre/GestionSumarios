import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { canViewCase } from '@/lib/permissions'
import { SESSION_TTL_SECONDS, createSessionToken, verifySessionToken } from '@/lib/session-token'

export { canSeeAllCases } from '@/lib/permissions'

// Sesión sin estado: cookie httpOnly con un token firmado (HMAC-SHA256).
// El token solo guarda el id del usuario y la expiración; el rol se lee
// siempre desde la base de datos, así un cambio de rol o una baja aplica
// de inmediato.

export const SESSION_COOKIE = 'sumaria_session'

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
// Acceso a casos
// ---------------------------------------------------------------------------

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
  if (canViewCase(user, caso)) return caso
  return null
}
