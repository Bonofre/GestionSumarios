import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'
import { canAcknowledgeAssignment } from '@/lib/permissions'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const fiscal = await getSessionUser()
    if (!fiscal) return unauthorized()

    const { id } = await params
    const caso = await findAccessibleCase(fiscal, id)
    if (!caso) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }
    if (!canAcknowledgeAssignment(fiscal, caso)) return forbidden()
    const fiscalId = fiscal.id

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