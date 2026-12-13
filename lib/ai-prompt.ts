import { DOC_TYPE_LABELS } from "@/lib/data";

// Armado del prompt para la redacción de documentos. Es una función pura:
// no llama al modelo ni a la base de datos, así se puede probar en aislamiento.

export const AI_MODEL = "llama-3.3-70b-versatile";
// Temperatura baja: se busca un texto formal y estable, no creatividad
export const AI_TEMPERATURE = 0.3;
export const AI_MAX_TOKENS = 2048;

export const SYSTEM_PROMPT = `Eres un experto en redacción de documentos para procedimientos disciplinarios del sector público chileno, conforme al Estatuto Administrativo (Ley 18.834).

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
- Resto de documentos: formato formal estándar chileno, sin excesos.`;

export type PromptCase = {
  number: string;
  type: string;
  institution: string;
  subject: string;
  description: string;
  accused: string;
  accusedRut: string;
  accusedDepartment: string;
  openedAt: Date | null;
  fiscal: { name: string } | null;
  actuario: { name: string } | null;
  director: { name: string } | null;
};

export type PromptInput = {
  docType: string;
  caso: PromptCase;
  recipientName?: string;
  recipientRut?: string;
  recipientDepartment?: string;
  authorName?: string;
  date?: Date;
};

const formatDate = (d: Date, opts?: Intl.DateTimeFormatOptions) =>
  d.toLocaleDateString("es-CL", { timeZone: "America/Santiago", ...opts });

export function buildContext({
  docType,
  caso,
  recipientName,
  recipientRut,
  recipientDepartment,
  authorName,
  date = new Date(),
}: PromptInput): string {
  const tipoProcesoLabel =
    caso.type === "investigacion_sumaria" ? "Investigación Sumaria" : "Sumario Administrativo";

  return [
    `TIPO DE DOCUMENTO: ${DOC_TYPE_LABELS[docType] ?? docType}`,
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
    authorName ? `REDACTADO POR: ${authorName}` : null,
    `FECHA: ${formatDate(date, { day: "numeric", month: "long", year: "numeric" })}`,
    caso.openedAt ? `FECHA APERTURA DEL PROCESO: ${formatDate(caso.openedAt)}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildMessages(input: PromptInput) {
  const contextLines = buildContext(input);
  return [
    { role: "system" as const, content: SYSTEM_PROMPT },
    {
      role: "user" as const,
      content: `Redacta el siguiente documento para un proceso de investigación administrativa:\n\n${contextLines}\n\nGenera el documento completo con los datos reales. Formato formal del sector público chileno. Conciso y directo.`,
    },
  ];
}

/** Traduce un error del proveedor de IA a una respuesta para el usuario. */
export function aiErrorResponse(error: unknown): { status: number; error: string } {
  const status = (error as { status?: number } | null)?.status;
  if (status === 429) {
    return { status: 429, error: "Cuota de la API de IA agotada. Por favor, intenta más tarde." };
  }
  return { status: 500, error: "Error al generar el documento con IA" };
}
