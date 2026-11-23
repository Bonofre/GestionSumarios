# DisciplinarIA · Gestión de sumarios administrativos

Plataforma para llevar los **sumarios e investigaciones sumarias** de una institución pública de principio a fin, con apoyo de **inteligencia artificial** para redactar los documentos.

## Objetivo
Los procesos disciplinarios se suelen llevar en papel y planillas, con plazos que se pierden y documentos repetitivos. Esta app los centraliza, deja trazabilidad de cada paso y acelera la redacción.

## Qué hace
- **Casos**: creación del sumario, asignación de director, fiscal y actuario.
- **Línea de tiempo** de cada caso con todos sus eventos.
- **Documentos**: editor, visor, carga de archivos, acuse de recibo y respuesta del imputado.
- **Generación de documentos con IA** (Groq, modelo Llama 3.3 70B) a partir de los datos del caso.
- **Roles**: dirección, fiscal, actuario y funcionario; cada uno ve lo que le corresponde.
- Panel con resumen, notificaciones y gestión del personal.

## Tecnologías
- **Next.js** + React + TypeScript
- **Prisma** + **PostgreSQL**
- Tailwind CSS + shadcn/ui
- Groq SDK (IA)
- Docker Compose

> Los datos de ejemplo (`prisma/seed.ts`) son ficticios.

## Levantarlo
```bash
cp .env.example .env        # DATABASE_URL, POSTGRES_PASSWORD y la clave de la IA
docker compose up -d --build
# o en desarrollo:
pnpm install
npx prisma migrate dev
npx tsx prisma/seed.ts      # usuarios de prueba (contraseña demo1234)
pnpm dev
```
