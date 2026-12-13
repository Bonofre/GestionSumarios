import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUser, unauthorized } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    if (!(await getSessionUser())) return unauthorized()

    const { searchParams } = new URL(req.url)
    const role = searchParams.get('role')
    const estamento = searchParams.get('estamento')
    const search = searchParams.get('search')

    const users = await prisma.user.findMany({
      where: {
        ...(role && { role }),
        ...(estamento && { estamento }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { rut: { contains: search, mode: 'insensitive' } },
            { department: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        estamento: true,
        department: true,
        rut: true,
        // Nunca retornar password
      },
      orderBy: [
        { role: 'asc' },
        { name: 'asc' },
      ],
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Users GET error:', error)
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    )
  }
}