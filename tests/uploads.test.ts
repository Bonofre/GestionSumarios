import { describe, expect, it } from 'vitest'
import { MAX_UPLOAD_BYTES, STORED_NAME, validateUpload } from '@/lib/uploads'

describe('validación de archivos subidos', () => {
  it.each(['acta.pdf', 'FOTO.JPG', 'informe.docx', 'escaneo.png'])('acepta %s', (name) => {
    expect(validateUpload(name, 1000)).toBeNull()
  })

  it.each(['pagina.html', 'script.js', 'imagen.svg', 'sin-extension', 'acta.pdf.exe'])(
    'rechaza %s',
    (name) => {
      expect(validateUpload(name, 1000)?.status).toBe(415)
    }
  )

  it('rechaza archivos vacíos o de más de 10 MB', () => {
    expect(validateUpload('acta.pdf', 0)?.status).toBe(413)
    expect(validateUpload('acta.pdf', MAX_UPLOAD_BYTES)).toBeNull()
    expect(validateUpload('acta.pdf', MAX_UPLOAD_BYTES + 1)?.status).toBe(413)
  })
})

describe('nombres de archivo guardados', () => {
  it('acepta solo nombres generados por el servidor', () => {
    expect(STORED_NAME.test('d2b4b915-ff76-4d53-a7f3-66e9e79fe5d5.pdf')).toBe(true)
  })

  it.each(['../../etc/passwd', 'acta.pdf', 'd2b4b915-ff76-4d53-a7f3-66e9e79fe5d5.pdf/../x'])(
    'rechaza %s',
    (name) => {
      expect(STORED_NAME.test(name)).toBe(false)
    }
  )
})
