import { describe, expect, it } from 'vitest'
import {
  type CaseAccess,
  canAcknowledgeAssignment,
  canAssignActuario,
  canAssignDirector,
  canAssignFiscal,
  canCreateCase,
  canRegisterAccusedResponse,
  canSetDirector,
  canSetStatus,
  canUpdateCase,
  canViewCase,
} from '@/lib/permissions'

const juridica = { id: 'jur', role: 'juridica' }
const director = { id: 'dir', role: 'direccion' }
const otroDirector = { id: 'dir2', role: 'direccion' }
const fiscal = { id: 'fis', role: 'funcionario' }
const actuario = { id: 'act', role: 'funcionario' }
const ajeno = { id: 'otro', role: 'funcionario' }
const administrativo = { id: 'adm', role: 'administrativo' }

const caso: CaseAccess = {
  directorId: 'dir',
  fiscalId: 'fis',
  actuarioId: 'act',
  members: [{ userId: 'fis' }, { userId: 'act' }],
}

describe('ver casos', () => {
  it('Jurídica y Dirección ven cualquier caso', () => {
    const sinParticipantes = { directorId: null, fiscalId: null, actuarioId: null, members: [] }
    expect(canViewCase(juridica, sinParticipantes)).toBe(true)
    expect(canViewCase(otroDirector, sinParticipantes)).toBe(true)
  })

  it('un funcionario solo ve los casos donde participa', () => {
    expect(canViewCase(fiscal, caso)).toBe(true)
    expect(canViewCase(actuario, caso)).toBe(true)
    expect(canViewCase(ajeno, caso)).toBe(false)
    expect(canViewCase(administrativo, caso)).toBe(false)
  })

  it('un miembro del caso sin cargo directo también lo ve', () => {
    const conMiembro = { ...caso, members: [{ userId: 'otro' }] }
    expect(canViewCase(ajeno, conMiembro)).toBe(true)
  })
})

describe('flujo del proceso', () => {
  it('solo Administrativo y Jurídica crean casos', () => {
    expect(canCreateCase(administrativo)).toBe(true)
    expect(canCreateCase(juridica)).toBe(true)
    expect(canCreateCase(director)).toBe(false)
    expect(canCreateCase(fiscal)).toBe(false)
  })

  it('solo Jurídica asigna director', () => {
    expect(canAssignDirector(juridica)).toBe(true)
    expect(canAssignDirector(director)).toBe(false)
  })

  it('solo el director asignado al caso designa fiscal', () => {
    expect(canAssignFiscal(director, caso)).toBe(true)
    expect(canAssignFiscal(otroDirector, caso)).toBe(false)
    expect(canAssignFiscal(juridica, caso)).toBe(false)
  })

  it('solo el fiscal del caso acusa recibo y designa actuario', () => {
    expect(canAcknowledgeAssignment(fiscal, caso)).toBe(true)
    expect(canAcknowledgeAssignment(director, caso)).toBe(false)
    expect(canAssignActuario(fiscal, caso)).toBe(true)
    expect(canAssignActuario(actuario, caso)).toBe(false)
  })

  it('fiscal o actuario registran la respuesta del imputado', () => {
    expect(canRegisterAccusedResponse(fiscal, caso)).toBe(true)
    expect(canRegisterAccusedResponse(actuario, caso)).toBe(true)
    expect(canRegisterAccusedResponse(juridica, caso)).toBe(false)
  })
})

describe('actualizar un caso', () => {
  it('cada rol solo puede fijar sus propios estados', () => {
    expect(canSetStatus(director, 'asignado_director')).toBe(true)
    expect(canSetStatus(director, 'requiere_modificacion')).toBe(true)
    expect(canSetStatus(juridica, 'ingresado')).toBe(true)
    expect(canSetStatus(juridica, 'asignado_director')).toBe(false)
    expect(canSetStatus(director, 'cerrado')).toBe(false)
    expect(canSetStatus(fiscal, 'ingresado')).toBe(false)
  })

  it('los funcionarios no pueden actualizar casos por esta vía', () => {
    expect(canUpdateCase(fiscal)).toBe(false)
    expect(canUpdateCase(administrativo)).toBe(false)
  })

  it('Dirección solo puede asignarse a sí misma como director', () => {
    expect(canSetDirector(director, 'dir')).toBe(true)
    expect(canSetDirector(director, 'dir2')).toBe(false)
    expect(canSetDirector(juridica, 'jur')).toBe(false)
  })
})
