import path from 'node:path'

// Los archivos de los casos se guardan fuera de public/: solo se descargan
// por /api/files, que verifica la sesión y el acceso al caso.
export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join(process.cwd(), 'storage', 'uploads')

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

// Extensión permitida -> Content-Type con que se sirve (nunca el que envía el cliente)
export const ALLOWED_TYPES: Record<string, { mime: string; inline: boolean }> = {
  '.pdf': { mime: 'application/pdf', inline: true },
  '.jpg': { mime: 'image/jpeg', inline: true },
  '.jpeg': { mime: 'image/jpeg', inline: true },
  '.png': { mime: 'image/png', inline: true },
  '.tiff': { mime: 'image/tiff', inline: false },
  '.bmp': { mime: 'image/bmp', inline: false },
  '.doc': { mime: 'application/msword', inline: false },
  '.docx': {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    inline: false,
  },
}

// Nombre generado por el servidor: <uuid><extensión permitida>
export const STORED_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z]+$/

/** Valida nombre y tamaño de un archivo subido. Devuelve null si es válido. */
export function validateUpload(
  fileName: string,
  size: number
): { status: number; error: string } | null {
  if (size === 0 || size > MAX_UPLOAD_BYTES) {
    return { status: 413, error: 'El archivo debe pesar menos de 10 MB' }
  }
  if (!ALLOWED_TYPES[path.extname(fileName).toLowerCase()]) {
    return { status: 415, error: 'Tipo de archivo no permitido (PDF, Word o imagen)' }
  }
  return null
}

export const fileUrlFor = (caseId: string, name: string) => `/api/files/${caseId}/${name}`
