import { NextResponse } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { findAccessibleCase, getSessionUser, unauthorized } from '@/lib/auth'
import { ALLOWED_TYPES, STORED_NAME, UPLOAD_DIR } from '@/lib/uploads'

const notFound = () => NextResponse.json({ error: 'Archivo no encontrado' }, { status: 404 })

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ caseId: string; name: string }> }
) {
  const user = await getSessionUser()
  if (!user) return unauthorized()

  const { caseId, name } = await params
  const type = ALLOWED_TYPES[path.extname(name).toLowerCase()]
  // El nombre debe ser uno generado por /api/upload (evita path traversal)
  if (!STORED_NAME.test(name) || !type) return notFound()
  if (!(await findAccessibleCase(user, caseId))) return notFound()

  try {
    const data = await readFile(path.join(UPLOAD_DIR, caseId, name))
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': type.mime,
        'Content-Disposition': type.inline ? 'inline' : `attachment; filename="${name}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    })
  } catch {
    return notFound()
  }
}
