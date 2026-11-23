import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    const role = searchParams.get('role')

    // Jurídica y Dirección ven todos los casos
    const canSeeAll = role === 'juridica' || role === 'direccion'

    const cases = await prisma.case.findMany({
      where: canSeeAll
        ? {}
        : {
            OR: [
              { directorId: userId ?? undefined },
              { fiscalId: userId ?? undefined },
              { actuarioId: userId ?? undefined },
              { members: { some: { userId: userId ?? undefined } } },
            ],
          },
      include: {
        fiscal: {
          select: { id: true, name: true, email: true, department: true, estamento: true },
        },
        actuario: {
          select: { id: true, name: true, email: true, department: true, estamento: true },
        },
        director: {
          select: { id: true, name: true, email: true, department: true, estamento: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, department: true, estamento: true },
            },
          },
        },
        documents: true,
        timeline: {
          include: {
            actor: { select: { id: true, name: true } },
          },
          orderBy: { date: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ cases })
  } catch (error) {
    console.error('Cases GET error:', error)
    return NextResponse.json(
      { error: 'Error al obtener casos' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      type,
      subject,
      description,
      accused,
      accusedRut,
      accusedDepartment,
      createdById,
    } = body

    // Generar número de caso
    const year = new Date().getFullYear()
    const prefix = type === 'investigacion_sumaria' ? 'IS' : 'SA'
    const count = await prisma.case.count({ where: { type } })
    const number = `${prefix}-${year}-${String(count + 1).padStart(3, '0')}`

    const newCase = await prisma.case.create({
      data: {
        number,
        institution: 'Hospital Arica',
        type,
        status: 'ingresado',
        subject,
        description,
        accused,
        accusedRut,
        accusedDepartment,
        maxDays: type === 'investigacion_sumaria' ? 20 : 60,
        daysElapsed: 0,
      },
      include: {
        documents: true,
        timeline: true,
        members: true,
      },
    })

    return NextResponse.json({ case: newCase }, { status: 201 })
  } catch (error) {
    console.error('Cases POST error:', error)
    return NextResponse.json(
      { error: 'Error al crear caso' },
      { status: 500 }
    )
  }
}