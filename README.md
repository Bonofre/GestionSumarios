# ⚖️ DisciplinarIA · Gestión de sumarios administrativos

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Groq](https://img.shields.io/badge/IA-Groq_·_Llama_3.3-F55036)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![CI](https://github.com/Bonofre/GestionSumarios/actions/workflows/ci.yml/badge.svg)](https://github.com/Bonofre/GestionSumarios/actions/workflows/ci.yml)

Plataforma para llevar los **sumarios administrativos e investigaciones sumarias** de una institución pública de principio a fin, con **inteligencia artificial para redactar los documentos** del proceso.

---

## 🎯 El problema

Un proceso disciplinario en el sector público tiene etapas, plazos y documentos formales: resolución de apertura, citaciones, formulación de cargos, vista fiscal… Normalmente se lleva en papel y planillas, con plazos que se pierden, documentos que se redactan desde cero una y otra vez y poca trazabilidad de quién hizo qué.

**DisciplinarIA centraliza el caso completo**, muestra en qué etapa está cada uno y genera borradores de documentos a partir de los datos ya registrados.

## ✨ Funcionalidades

- **Casos**: creación de sumarios o investigaciones sumarias y asignación de **director, fiscal y actuario**.
- **Línea de tiempo**: cada cambio de estado, documento y notificación queda registrado con fecha y responsable.
- **Documentos**: editor y visor integrados, carga de archivos, **acuse de recibo** y **respuesta del imputado**.
- **Redacción con IA**: genera el borrador de un documento con los datos del caso (Groq, modelo **Llama 3.3 70B**). El fiscal lo revisa y lo ajusta antes de firmarlo.
- **Roles**: dirección, fiscal, actuario y funcionario; cada uno ve y hace solo lo que le corresponde.
- **Panel**: resumen de casos, notificaciones y gestión del personal.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[👤 Usuario<br/>según su rol] --> UI[Next.js<br/>App Router + React]
    UI --> API[Route Handlers<br/>/api/cases, /api/documents…]
    API --> ORM[Prisma ORM]
    ORM --> DB[(PostgreSQL)]
    API -->|datos del caso| IA[Groq · Llama 3.3 70B]
    IA -->|borrador| API
```

**Modelo de datos:** `User` · `Case` · `CaseMember` (rol de cada persona en el caso) · `TimelineEvent` · `Document`.

## 🧠 Decisiones técnicas

- **La IA redacta, la persona decide**: el modelo entrega un borrador editable y nunca firma ni envía nada por su cuenta.
- **Trazabilidad primero**: todo cambio genera un evento en la línea de tiempo, porque en un proceso disciplinario hay que poder demostrar cada paso.
- **Next.js full stack**: frontend y API en un solo proyecto, con tipos compartidos gracias a TypeScript y Prisma.
- **Autorización en el servidor**: el login entrega una cookie `httpOnly` firmada (HMAC-SHA256, 8 h). Cada ruta saca el usuario de la sesión, nunca de la URL ni del body, y comprueba su rol y su participación en el caso. Por ejemplo, solo el director asignado designa fiscal y solo el fiscal designa actuario.
- **Archivos privados**: los adjuntos se guardan fuera de `public/` y se descargan por `/api/files`, que verifica el acceso al caso. Solo se aceptan PDF, Word e imágenes de hasta 10 MB, con nombre generado por el servidor.
- **Contexto de IA desde la base de datos**: el prompt se arma con los datos del caso leídos en el servidor, no con lo que envía el navegador.

## 🚀 Levantarlo

```bash
cp .env.example .env        # DATABASE_URL, POSTGRES_PASSWORD, AUTH_SECRET y la clave de Groq
docker compose up -d --build
```

**En desarrollo:**
```bash
pnpm install
npx prisma migrate dev
npx tsx prisma/seed.ts      # carga usuarios y casos de ejemplo (contraseña: demo1234)
pnpm dev
```

## 🧪 Tests

```bash
pnpm test        # Vitest
pnpm typecheck   # TypeScript estricto
```

Los tests no necesitan base de datos ni clave de IA, porque prueban la lógica pura:

- **Prompt de IA** (`lib/ai-prompt.ts`): el contexto se arma con los datos reales, omite lo que falta sin dejar placeholders, separa las reglas (system) de los datos (user) y traduce el error 429 a un mensaje claro.
- **Permisos** (`lib/permissions.ts`): quién ve cada caso y quién ejecuta cada paso del flujo.
- **Sesión** (`lib/session-token.ts`): rechaza tokens alterados, expirados o firmados con otra clave.
- **Archivos** (`lib/uploads.ts`): tipos y tamaños permitidos, y nombres seguros.

GitHub Actions corre el typecheck y los tests en cada push.

> Todos los datos de ejemplo son ficticios.
