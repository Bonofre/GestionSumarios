import { describe, expect, it } from 'vitest'
import {
  AI_TEMPERATURE,
  type PromptCase,
  SYSTEM_PROMPT,
  aiErrorResponse,
  buildContext,
  buildMessages,
} from '@/lib/ai-prompt'

const caso: PromptCase = {
  number: 'IS-2026-001',
  type: 'investigacion_sumaria',
  institution: 'Hospital Arica',
  subject: 'Inasistencias reiteradas',
  description: 'Ausencias sin justificar en turnos de noviembre.',
  accused: 'TENS Juan Pérez',
  accusedRut: '12.345.678-9',
  accusedDepartment: 'Urgencias',
  openedAt: null,
  fiscal: { name: 'Dr. Alejandro Bravo' },
  actuario: null,
  director: { name: 'Rodrigo Tapia' },
}

// 13 de diciembre de 2026, 12:00 en Chile
const date = new Date('2026-12-13T15:00:00Z')

describe('contexto del prompt', () => {
  it('incluye los datos del caso tal como están en la base de datos', () => {
    const ctx = buildContext({ docType: 'notificacion_imputado', caso, date })
    expect(ctx).toContain('NÚMERO DE CASO: IS-2026-001')
    expect(ctx).toContain('TIPO DE PROCESO: Investigación Sumaria')
    expect(ctx).toContain('IMPUTADO/A: TENS Juan Pérez')
    expect(ctx).toContain('FISCAL DESIGNADO: Dr. Alejandro Bravo')
    expect(ctx).toContain('FECHA: 13 de diciembre de 2026')
  })

  it('usa la etiqueta legible del tipo de documento', () => {
    const ctx = buildContext({ docType: 'notificacion_imputado', caso, date })
    expect(ctx).not.toContain('TIPO DE DOCUMENTO: notificacion_imputado')
  })

  it('omite los datos que faltan en vez de dejar placeholders', () => {
    const ctx = buildContext({ docType: 'notificacion_imputado', caso, date })
    expect(ctx).not.toMatch(/ACTUARIO|DESTINATARIO|APERTURA|REDACTADO POR/)
    expect(ctx).not.toMatch(/null|undefined|\[[A-Z]+\]/)
  })

  it('agrega destinatario y autor cuando existen', () => {
    const ctx = buildContext({
      docType: 'citacion_testigo',
      caso: { ...caso, type: 'sumario_administrativo', openedAt: date },
      recipientName: 'EU María Soto',
      recipientDepartment: 'Pabellón',
      authorName: 'Dr. Alejandro Bravo',
      date,
    })
    expect(ctx).toContain('TIPO DE PROCESO: Sumario Administrativo')
    expect(ctx).toContain('DESTINATARIO: EU María Soto')
    expect(ctx).toContain('DEPARTAMENTO DESTINATARIO: Pabellón')
    expect(ctx).toContain('REDACTADO POR: Dr. Alejandro Bravo')
    expect(ctx).toContain('FECHA APERTURA DEL PROCESO: 13-12-2026')
  })
})

describe('mensajes enviados al modelo', () => {
  it('separa las reglas (system) de los datos del caso (user)', () => {
    const [system, user] = buildMessages({ docType: 'notificacion_imputado', caso, date })
    expect(system).toEqual({ role: 'system', content: SYSTEM_PROMPT })
    expect(user.role).toBe('user')
    expect(user.content).toContain('NÚMERO DE CASO: IS-2026-001')
    expect(system.content).not.toContain('IS-2026-001')
  })

  it('mantiene las reglas clave del dominio en el system prompt', () => {
    expect(SYSTEM_PROMPT).toContain('Ley 18.834')
    expect(SYSTEM_PROMPT).toMatch(/Nunca dejes placeholders/)
    expect(SYSTEM_PROMPT).toMatch(/artículo 134/)
    expect(SYSTEM_PROMPT).toMatch(/TENS/)
  })

  it('usa temperatura baja para un texto formal y estable', () => {
    expect(AI_TEMPERATURE).toBeLessThanOrEqual(0.3)
  })
})

describe('errores del proveedor de IA', () => {
  it('informa la cuota agotada (429) con un mensaje claro', () => {
    expect(aiErrorResponse({ status: 429 })).toEqual({
      status: 429,
      error: expect.stringMatching(/Cuota/),
    })
  })

  it('no expone detalles internos en otros errores', () => {
    expect(aiErrorResponse(new Error('ECONNRESET secreto'))).toEqual({
      status: 500,
      error: 'Error al generar el documento con IA',
    })
    expect(aiErrorResponse(null).status).toBe(500)
  })
})
