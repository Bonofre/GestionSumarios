import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const {
      type, title, content, fileUrl, status, createdById,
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
        fileUrl: fileUrl ?? null,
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
