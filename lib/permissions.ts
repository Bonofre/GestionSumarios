// Reglas de autorización del flujo disciplinario. Son funciones puras:
// las rutas de la API las aplican y los tests las prueban sin base de datos.

export type Actor = { id: string; role: string }

export type CaseAccess = {
  directorId: string | null
  fiscalId: string | null
  actuarioId: string | null
  members: { userId: string }[]
}

export const canSeeAllCases = (user: Actor) =>
  user.role === 'juridica' || user.role === 'direccion'

export const isCaseParticipant = (user: Actor, caso: CaseAccess) =>
  caso.directorId === user.id ||
  caso.fiscalId === user.id ||
  caso.actuarioId === user.id ||
  caso.members.some((m) => m.userId === user.id)

export const canViewCase = (user: Actor, caso: CaseAccess) =>
  canSeeAllCases(user) || isCaseParticipant(user, caso)

export const canCreateCase = (user: Actor) =>
  user.role === 'administrativo' || user.role === 'juridica'

/** Jurídica elige al director del caso. */
export const canAssignDirector = (user: Actor) => user.role === 'juridica'

/** Solo el director asignado al caso designa al fiscal. */
export const canAssignFiscal = (user: Actor, caso: CaseAccess) =>
  user.role === 'direccion' && caso.directorId === user.id

/** Solo el fiscal del caso acusa recibo de su designación. */
export const canAcknowledgeAssignment = (user: Actor, caso: CaseAccess) =>
  caso.fiscalId === user.id

/** Solo el fiscal del caso designa al actuario. */
export const canAssignActuario = (user: Actor, caso: CaseAccess) => caso.fiscalId === user.id

/** El fiscal o el actuario registran si el imputado acusó recibo. */
export const canRegisterAccusedResponse = (user: Actor, caso: CaseAccess) =>
  caso.fiscalId === user.id || caso.actuarioId === user.id

// Estados que cada rol puede fijar por PUT /api/cases/[id]
const STATUS_BY_ROLE: Record<string, readonly string[]> = {
  direccion: ['asignado_director', 'requiere_modificacion'],
  juridica: ['ingresado'],
}

export const canUpdateCase = (user: Actor) => user.role in STATUS_BY_ROLE

export const canSetStatus = (user: Actor, status: string) =>
  STATUS_BY_ROLE[user.role]?.includes(status) ?? false

/** Dirección solo puede asignarse a sí misma al autorizar un caso. */
export const canSetDirector = (user: Actor, directorId: string) =>
  user.role === 'direccion' && directorId === user.id
