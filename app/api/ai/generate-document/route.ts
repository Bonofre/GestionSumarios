import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { DOC_TYPE_LABELS } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { findAccessibleCase, getSessionUser, unauthorized } from "@/lib/auth";
import {
  AI_MAX_TOKENS,
  AI_MODEL,
  AI_TEMPERATURE,
  aiErrorResponse,
  buildMessages,
} from "@/lib/ai-prompt";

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

    const completion = await groq.chat.completions.create({
      model: AI_MODEL,
      messages: buildMessages({
        docType,
        caso,
        recipientName,
        recipientRut,
        recipientDepartment,
        authorName: user.name,
      }),
      max_tokens: AI_MAX_TOKENS,
      temperature: AI_TEMPERATURE,
    });

    const content = completion.choices[0]?.message?.content ?? "";
    return NextResponse.json({ content });
  } catch (error) {
    console.error("AI generation error:", error);
    const { status, error: message } = aiErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
