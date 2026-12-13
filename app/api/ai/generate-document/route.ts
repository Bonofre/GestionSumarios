import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { DOC_TYPE_LABELS } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { findAccessibleCase, getSessionUser, unauthorized } from "@/lib/auth";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: "GROQ_API_KEY no configurada" }, { status: 500 });
  }

  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();

    const { docType, caseId, recipientName, recipientRut, recipientDepartment } = await req.json();

    if (!DOC_TYPE_LABELS[docType]) {
      return NextResponse.json({ error: "Tipo de documento inválido" }, { status: 400 });
    }
    if (typeof caseId !== "string" || !(await findAccessibleCase(user, caseId))) {
      return NextResponse.json({ error: "Caso no encontrado" }, { status: 404 });
    }

    // El contexto del prompt se arma desde la base de datos, no desde lo que envía el cliente
    const caso = await prisma.case.findUniqueOrThrow({
      where: { id: caseId },
      include: {
        fiscal: { select: { name: true } },
        actuario: { select: { name: true } },
        director: { select: { name: true } },
      },
    });
    const currentUserName = user.name;

    const tipoProcesoLabel =
      caso.type === "investigacion_sumaria" ? "Investigación Sumaria" : "Sumario Administrativo";
    const fechaHoy = new Date().toLocaleDateString("es-CL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const contextLines = [
      `TIPO DE DOCUMENTO: ${DOC_TYPE_LABELS[docType]}`,
      `NÚMERO DE CASO: ${caso.number}`,
      `TIPO DE PROCESO: ${tipoProcesoLabel}`,
      `INSTITUCIÓN: ${caso.institution}`,
      `MATERIA: ${caso.subject}`,
      `DESCRIPCIÓN: ${caso.description}`,
      `IMPUTADO/A: ${caso.accused}`,
      `RUT IMPUTADO: ${caso.accusedRut}`,
      `DEPARTAMENTO IMPUTADO: ${caso.accusedDepartment}`,
      caso.fiscal ? `FISCAL DESIGNADO: ${caso.fiscal.name}` : null,
      caso.actuario ? `ACTUARIO/A: ${caso.actuario.name}` : null,
      caso.director ? `DIRECTOR/A: ${caso.director.name}` : null,
      recipientName ? `DESTINATARIO: ${recipientName}` : null,
      recipientRut ? `RUT DESTINATARIO: ${recipientRut}` : null,
      recipientDepartment ? `DEPARTAMENTO DESTINATARIO: ${recipientDepartment}` : null,
      currentUserName ? `REDACTADO POR: ${currentUserName}` : null,
      `FECHA: ${fechaHoy}`,
      caso.openedAt
        ? `FECHA APERTURA DEL PROCESO: ${new Date(caso.openedAt).toLocaleDateString("es-CL")}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `Eres un experto en redacción de documentos para procedimientos disciplinarios del sector público chileno, conforme al Estatuto Administrativo (Ley 18.834).

REGLAS OBLIGATORIAS:
- Documentos CONCISOS y directos al punto. Sin párrafos innecesarios ni lenguaje excesivo.
- Respetar SIEMPRE las abreviaturas de cargos tal como aparecen en los datos: TENS (Técnico en Enfermería de Nivel Superior), EU (Enfermero/a Universitario/a), Dr./Dra., Sr./Sra., etc. Nunca interpretes ni expandas estas abreviaturas.
- Usar los datos reales proporcionados. Nunca dejes placeholders como [NOMBRE] o [FECHA].
- Si falta algún dato, omite esa parte de forma natural.
- Responde SOLO con el texto del documento, sin explicaciones ni comentarios.

CRITERIOS POR TIPO DE DOCUMENTO:
- Notificación al imputado: informar escuetamente el número de caso, la designación del fiscal e instructor, y el derecho a recusar (artículo 134 EA) dentro del plazo legal. Sin mencionar derechos de defensa, abogados ni pruebas — eso viene en etapas posteriores.
- Citación a testigo: convocar a declarar indicando fecha, hora, lugar y caso. Breve.
- Solicitud a RRHH: listar los documentos solicitados. Directo.
- Informe del fiscal: estructura formal con antecedentes, diligencias, análisis y proposición.
- Declaración: formato de acta con preguntas y respuestas.
- Resolución: formato de resolución exenta con vistos, considerandos y resuelvo.
- Resto de documentos: formato formal estándar chileno, sin excesos.`,
        },
        {
          role: "user",
          content: `Redacta el siguiente documento para un proceso de investigación administrativa:\n\n${contextLines}\n\nGenera el documento completo con los datos reales. Formato formal del sector público chileno. Conciso y directo.`,
        },
      ],
      max_tokens: 2048,
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content ?? "";
    return NextResponse.json({ content });
  } catch (error) {
    console.error("AI generation error:", error);
    const status = (error as { status?: number }).status;
    if (status === 429) {
      return NextResponse.json(
        { error: "Cuota de la API de IA agotada. Por favor, intenta más tarde." },
        { status: 429 }
      );
    }
    return NextResponse.json({ error: "Error al generar el documento con IA" }, { status: 500 });
  }
}
