import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'
import { canAssignFiscal } from '@/lib/permissions'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()

    const { id } = await params
    const caso = await findAccessibleCase(user, id)
    if (!caso) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }
    if (!canAssignFiscal(user, caso)) return forbidden()

    const { fiscalId } = await req.json()

    // Verificar que el fiscal existe
    const fiscal = await prisma.user.findUnique({ where: { id: fiscalId } })
    if (!fiscal) {
      return NextResponse.json({ error: 'Fiscal no encontrado' }, { status: 404 })
    }

    // Actualizar caso
    const updated = await prisma.case.update({
      where: { id },
      data: {
        fiscalId,
        status: 'asignado_fiscal',
        updatedAt: new Date(),
      },
    })

    // Crear registro en CaseMember
    await prisma.caseMember.upsert({
      where: { caseId_userId: { caseId: id, userId: fiscalId } },
      update: { role: 'fiscal', status: 'pendiente' },
      create: { caseId: id, userId: fiscalId, role: 'fiscal', status: 'pendiente' },
    })

    // Registrar evento en timeline
    await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title: 'Fiscal designado',
        description: `Se designa a ${fiscal.name} como Fiscal del caso.`,
        type: 'notification',
        actorId: user.id,
      },
    })

    return NextResponse.json({ case: updated, fiscal })
  } catch (error) {
    console.error('Assign fiscal error:', error)
    return NextResponse.json(
      { error: 'Error al asignar fiscal' },
      { status: 500 }
    )
  }
}