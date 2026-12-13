import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'
import { canAssignDirector } from '@/lib/permissions'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()
    if (!canAssignDirector(user)) return forbidden()

    const { id } = await params
    if (!(await findAccessibleCase(user, id))) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }

    const { directorId } = await req.json()

    const director = await prisma.user.findUnique({ where: { id: directorId } })
    if (!director || director.role !== 'direccion') {
      return NextResponse.json({ error: 'Director no encontrado' }, { status: 404 })
    }

    const updated = await prisma.case.update({
      where: { id },
      data: {
        directorId,
        status: 'asignado_director',
        updatedAt: new Date(),
      },
    })

    await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title: 'Director asignado',
        description: `Jurídica asigna al Director ${director.name} para el caso.`,
        type: 'notification',
        actorId: user.id,
      },
    })

    return NextResponse.json({ case: updated, director })
  } catch (error) {
    console.error('Assign director error:', error)
    return NextResponse.json(
      { error: 'Error al asignar director' },
      { status: 500 }
    )
  }
}
