import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { actorId, title, description, type } = await req.json()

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
