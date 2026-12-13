import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, getSessionUser, unauthorized } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()

    const { id } = await params
    if (!(await findAccessibleCase(user, id))) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }

    const { title, description, type } = await req.json()
    const actorId = user.id

    const event = await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title,
        description,
        type,
        actorId,
      },
      include: {
        actor: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ event }, { status: 201 })
  } catch (error) {
    console.error('Timeline POST error:', error)
    return NextResponse.json(
      { error: 'Error al registrar evento' },
      { status: 500 }
    )
  }
}
