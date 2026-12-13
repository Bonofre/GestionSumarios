import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'
import { canRegisterAccusedResponse } from '@/lib/permissions'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  try {
    const { id, docId } = await params
    const user = await getSessionUser()
    if (!user) return unauthorized()

    const caso = await findAccessibleCase(user, id)
    if (!caso) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }
    if (!canRegisterAccusedResponse(user, caso)) return forbidden()
    const actorId = user.id

    const { type } = await req.json()
    if (type !== 'acuse' && type !== 'plazo_vencido') {
      return NextResponse.json({ error: 'Tipo de respuesta inválido' }, { status: 400 })
    }

    const doc = await prisma.document.findUnique({ where: { id: docId } })
    if (!doc || doc.caseId !== id) {
      return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })
    }

    if (type === 'acuse') {
      // El imputado acusó recibo: marcar documento como notificado
      await prisma.document.update({
        where: { id: docId },
        data: {
          status: 'notificado',
          respondedAt: new Date(),
        },
      })

      await prisma.timelineEvent.create({
        data: {
          caseId: id,
          date: new Date(),
          title: 'Imputado acusó recibo',
          description: `${doc.recipientName ?? 'El imputado'} acusó recibo de la notificación. La investigación continúa.`,
          type: 'action',
          actorId,
          documentId: docId,
        },
      })
    } else {
      // Plazo vencido sin acuse: registrar en timeline sin cambiar el documento
      await prisma.timelineEvent.create({
        data: {
          caseId: id,
          date: new Date(),
          title: 'Plazo de notificación vencido sin acuse',
          description: `${doc.recipientName ?? 'El imputado'} no acusó recibo dentro del plazo establecido. La investigación continúa de oficio.`,
          type: 'deadline',
          actorId,
          documentId: docId,
        },
      })
    }

    // En ambos casos avanzar el caso a "en_investigacion" si aún no lo está
    if (caso.status !== 'en_investigacion' && caso.status !== 'cerrado') {
      await prisma.case.update({
        where: { id },
        data: { status: 'en_investigacion', updatedAt: new Date() },
      })

      await prisma.timelineEvent.create({
        data: {
          caseId: id,
          date: new Date(),
          title: 'Investigación en curso',
          description: type === 'acuse'
            ? 'Se inicia la etapa de investigación tras acuse de recibo del imputado.'
            : 'Se inicia la etapa de investigación. Notificación al imputado sin acuse (plazo vencido).',
          type: 'status_change',
          actorId,
        },
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Respuesta imputado error:', error)
    return NextResponse.json({ error: 'Error al registrar respuesta' }, { status: 500 })
  }
}
