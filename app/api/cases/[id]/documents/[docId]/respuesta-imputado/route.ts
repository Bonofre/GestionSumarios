import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  try {
    const { id, docId } = await params
    const { type, actorId } = await req.json()
    // type: "acuse" | "plazo_vencido"

    const actor = await prisma.user.findUnique({ where: { id: actorId } })
    if (!actor) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    const doc = await prisma.document.findUnique({ where: { id: docId } })
    if (!doc) {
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
    const caso = await prisma.case.findUnique({ where: { id }, select: { status: true } })
    if (caso && caso.status !== 'en_investigacion' && caso.status !== 'cerrado') {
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
