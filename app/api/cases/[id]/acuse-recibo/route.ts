import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { fiscalId } = await req.json()

    const fiscal = await prisma.user.findUnique({ where: { id: fiscalId } })
    if (!fiscal) {
      return NextResponse.json({ error: 'Fiscal no encontrado' }, { status: 404 })
    }

    // Actualizar estado del caso
    await prisma.case.update({
      where: { id },
      data: { status: 'acuse_recibo', updatedAt: new Date() },
    })

    // Marcar CaseMember como aceptado
    await prisma.caseMember.updateMany({
      where: { caseId: id, userId: fiscalId, role: 'fiscal' },
      data: { status: 'aceptado' },
    })

    // Registrar en timeline
    await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title: 'Acuse de recibo del Fiscal',
        description: `${fiscal.name} acepta la designación como Fiscal del caso.`,
        type: 'action',
        actorId: fiscalId,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Acuse recibo error:', error)
    return NextResponse.json({ error: 'Error al procesar acuse de recibo' }, { status: 500 })
  }
}