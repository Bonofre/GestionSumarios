import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { findAccessibleCase, forbidden, getSessionUser, unauthorized } from '@/lib/auth'

// Estados que se pueden fijar por esta ruta y qué rol puede hacerlo.
// Las asignaciones de fiscal y actuario tienen rutas propias.
const STATUS_BY_ROLE: Record<string, string[]> = {
  direccion: ['asignado_director', 'requiere_modificacion'],
  juridica: ['ingresado'],
}

export async function GET(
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

    const caso = await prisma.case.findUnique({
      where: { id },
      include: {
        fiscal: {
          select: { id: true, name: true, email: true, department: true, estamento: true, rut: true },
        },
        actuario: {
          select: { id: true, name: true, email: true, department: true, estamento: true, rut: true },
        },
        director: {
          select: { id: true, name: true, email: true, department: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, department: true, estamento: true },
            },
          },
        },
        documents: {
          include: {
            createdBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        timeline: {
          include: {
            actor: { select: { id: true, name: true } },
            document: { select: { id: true, title: true } },
          },
          orderBy: { date: 'desc' },
        },
      },
    })

    if (!caso) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ case: caso })
  } catch (error) {
    console.error('Case GET error:', error)
    return NextResponse.json(
      { error: 'Error al obtener caso' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()

    const allowedStatuses = STATUS_BY_ROLE[user.role]
    if (!allowedStatuses) return forbidden()

    const { id } = await params
    if (!(await findAccessibleCase(user, id))) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }

    const { status, directorId, notes } = await req.json()

    if (status !== undefined && !allowedStatuses.includes(status)) return forbidden()
    // Dirección solo puede asignarse a sí misma al autorizar un caso
    if (directorId !== undefined && (user.role !== 'direccion' || directorId !== user.id)) {
      return forbidden()
    }

    const updated = await prisma.case.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(directorId !== undefined && { directorId }),
        ...(notes !== undefined && { notes }),
        updatedAt: new Date(),
      },
      include: {
        fiscal: { select: { id: true, name: true, email: true, department: true } },
        actuario: { select: { id: true, name: true, email: true, department: true } },
        director: { select: { id: true, name: true, email: true, department: true } },
        members: true,
        documents: true,
        timeline: {
          include: { actor: { select: { id: true, name: true } } },
          orderBy: { date: 'desc' },
        },
      },
    })

    return NextResponse.json({ case: updated })
  } catch (error) {
    console.error('Case PUT error:', error)
    return NextResponse.json(
      { error: 'Error al actualizar caso' },
      { status: 500 }
    )
  }
}