/**
 * Script de migración: hashea las contraseñas en texto plano existentes en la DB.
 * Ejecutar una sola vez: npx ts-node prisma/hash-existing-passwords.ts
 * o: pnpm tsx prisma/hash-existing-passwords.ts
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.findMany({ select: { id: true, email: true, password: true } })

  console.log(`Migrando ${users.length} usuarios...`)

  let migrated = 0
  let skipped = 0

  for (const user of users) {
    // Si ya está hasheado (bcrypt hashes empiezan con $2b$ o $2a$), omitir
    if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
      skipped++
      continue
    }

    const hashed = await bcrypt.hash(user.password, 12)
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } })
    migrated++
    console.log(`  ✓ ${user.email}`)
  }

  console.log(`\nListo: ${migrated} migrados, ${skipped} ya hasheados.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
