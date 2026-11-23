import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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
    const { id } = await params
    const body = await req.json()
    const { status, fiscalId, actuarioId, directorId, notes } = body

    const updated = await prisma.case.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(fiscalId !== undefined && { fiscalId }),
        ...(actuarioId !== undefined && { actuarioId }),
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