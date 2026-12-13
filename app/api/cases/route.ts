import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { canSeeAllCases, forbidden, getSessionUser, unauthorized } from '@/lib/auth'

const CASE_TYPES = ['investigacion_sumaria', 'sumario_administrativo']
const CAN_CREATE_CASES = ['administrativo', 'juridica']

export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()

    // Jurídica y Dirección ven todos los casos; el resto, solo donde participa.
    // El usuario sale de la sesión, nunca de la URL.
    const cases = await prisma.case.findMany({
      where: canSeeAllCases(user)
        ? {}
        : {
            OR: [
              { directorId: user.id },
              { fiscalId: user.id },
              { actuarioId: user.id },
              { members: { some: { userId: user.id } } },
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
    const user = await getSessionUser()
    if (!user) return unauthorized()
    if (!CAN_CREATE_CASES.includes(user.role)) return forbidden()

    const body = await req.json()
    const { type, subject, description, accused, accusedRut, accusedDepartment } = body

    if (!CASE_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Tipo de proceso inválido' }, { status: 400 })
    }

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