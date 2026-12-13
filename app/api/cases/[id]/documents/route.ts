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
    const createdById = user.id

    const {
      type, title, content, fileUrl, status,
      recipientName, recipientRut, recipientDepartment, recipientType,
      dueDate,
    } = await req.json()

    // Generar número de documento correlativo
    const count = await prisma.document.count({ where: { caseId: id } })
    const caso = await prisma.case.findUnique({
      where: { id },
      select: { number: true },
    })
    if (!caso) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }

    const docNumber = `${caso.number} / FS ${count + 1}`

    const document = await prisma.document.create({
      data: {
        caseId: id,
        type,
        title,
        number: docNumber,
        content: content ?? null,
        // Solo se aceptan archivos subidos por /api/upload
        fileUrl: typeof fileUrl === 'string' && fileUrl.startsWith(`/api/files/${id}/`) ? fileUrl : null,
        status: status ?? 'borrador',
        createdById,
        recipientName: recipientName ?? null,
        recipientRut: recipientRut ?? null,
        recipientDepartment: recipientDepartment ?? null,
        recipientType: recipientType ?? null,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: {
        createdBy: { select: { id: true, name: true } },
      },
    })

    // Descripción del destinatario en el timeline
    const recipientDesc = recipientName
      ? ` — Destinatario: ${recipientName}${recipientDepartment ? ` (${recipientDepartment})` : ''}`
      : ''

    // Registrar en timeline
    await prisma.timelineEvent.create({
      data: {
        caseId: id,
        date: new Date(),
        title: status === 'emitido' ? `Documento emitido: ${title}` : `Borrador guardado: ${title}`,
        description: `Documento creado: ${title}${recipientDesc}`,
        type: 'document',
        actorId: createdById,
        documentId: document.id,
      },
    })

    return NextResponse.json({ document }, { status: 201 })
  } catch (error) {
    console.error('Document POST error:', error)
    return NextResponse.json(
      { error: 'Error al crear documento' },
      { status: 500 }
    )
  }
}
