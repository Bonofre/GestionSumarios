import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'
import { canAssignActuario } from '@/lib/permissions'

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
    if (!canAssignActuario(user, caso)) return forbidden()

    const { actuarioId } = await req.json()

    // Verificar que el actuario existe
    const actuario = await prisma.user.findUnique({ where: { id: actuarioId } })
    if (!actuario) {
      return NextResponse.json({ error: 'Actuario no encontrado' }, { status: 404 })
    }

    // Actualizar caso
    const updated = await prisma.case.update({
      where: { id },
      data: {
        actuarioId,
        updatedAt: new Date(),
      },
    })

    // Crear registro en CaseMember
    await prisma.caseMember.upsert({
      where: { caseId_userId: { caseId: id, userId: actuarioId } },
      update: { role: 'actuario', status: 'pendiente' },
      create: { caseId: id, userId: actuarioId, role: 'actuario', status: 'pendiente' },
    })

    // Registrar evento en timeline
    await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title: 'Actuario designado',
        description: `El Fiscal designa a ${actuario.name} como Actuario del caso.`,
        type: 'notification',
        actorId: user.id,
      },
    })

    return NextResponse.json({ case: updated, actuario })
  } catch (error) {
    console.error('Assign actuario error:', error)
    return NextResponse.json(
      { error: 'Error al asignar actuario' },
      { status: 500 }
    )
  }
}
