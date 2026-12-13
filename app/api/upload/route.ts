import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { findAccessibleCase, getSessionUser, unauthorized } from '@/lib/auth'
import { UPLOAD_DIR, fileUrlFor, validateUpload } from '@/lib/uploads'

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser()
    if (!user) return unauthorized()

    const formData = await req.formData()
    const file = formData.get('file')
    const caseId = formData.get('caseId')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No se proporcionó archivo' }, { status: 400 })
    }
    if (typeof caseId !== 'string' || !(await findAccessibleCase(user, caseId))) {
      return NextResponse.json({ error: 'Caso no encontrado' }, { status: 404 })
    }
    const invalid = validateUpload(file.name, file.size)
    if (invalid) return NextResponse.json({ error: invalid.error }, { status: invalid.status })

    const ext = path.extname(file.name).toLowerCase()

    const caseDir = path.join(UPLOAD_DIR, caseId)
    await mkdir(caseDir, { recursive: true })

    const storedName = `${randomUUID()}${ext}`
    await writeFile(path.join(caseDir, storedName), Buffer.from(await file.arrayBuffer()))

    return NextResponse.json({ url: fileUrlFor(caseId, storedName) }, { status: 201 })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Error al subir archivo' }, { status: 500 })
  }
}
