import { NextResponse } from "next/server";
import { getExampleById } from "@/data/examples";
import { generateLearningExperienceWithGemini } from "@/lib/gemini";
import { checkRateLimit, validateTextLength } from "@/lib/limits";
import type { LearnFormatChoice } from "@/types/game";

export const runtime = "nodejs";

interface LearnRequestBody {
  text?: string;
  documentTitle?: string;
  formatChoice?: LearnFormatChoice;
  exampleId?: string;
}

const VALID_FORMATS: LearnFormatChoice[] = [
  "auto",
  "flashcards",
  "comics",
  "myth_truth",
  "chat_gossip",
];

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "local-user";

    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Muitas solicitações em pouco tempo. Aguarde cerca de ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minuto(s) e tente novamente.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as LearnRequestBody;
    const formatChoice: LearnFormatChoice = VALID_FORMATS.includes(
      body.formatChoice as LearnFormatChoice
    )
      ? (body.formatChoice as LearnFormatChoice)
      : "auto";

    const example = body.exampleId ? getExampleById(body.exampleId) : undefined;
    const sourceText = (body.text || example?.sourceText || "").trim();
    const documentTitle =
      body.documentTitle?.trim() || example?.title || "Seu Documento";

    const textError = validateTextLength(sourceText);
    if (textError) {
      return NextResponse.json({ error: textError }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          error:
            "A chave gratuita da IA (GEMINI_API_KEY) não está configurada no arquivo .env.local.",
        },
        { status: 503 }
      );
    }

    try {
      const learnSession = await generateLearningExperienceWithGemini({
        text: sourceText,
        documentTitle,
        formatChoice,
      });

      return NextResponse.json(learnSession);
    } catch (aiError) {
      console.error("Erro ao gerar experiência de aprendizado:", aiError);
      const rawMessage =
        aiError instanceof Error ? aiError.message : String(aiError);

      if (rawMessage.includes("429") || rawMessage.toLowerCase().includes("quota") || rawMessage.toLowerCase().includes("resource_exhausted")) {
        return NextResponse.json(
          {
            error:
              "O limite momentâneo do plano gratuito da IA foi atingido. Aguarde cerca de 30 segundos e tente novamente.",
          },
          { status: 429 }
        );
      }

      if (rawMessage.includes("503") || rawMessage.toLowerCase().includes("unavailable") || rawMessage.toLowerCase().includes("overloaded")) {
        return NextResponse.json(
          {
            error:
              "Os servidores gratuitos do Google Gemini oscilaram agora. Clique novamente em alguns segundos.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error: `Não conseguimos montar o material interativo agora (${rawMessage.slice(0, 120)}). Tente novamente em instantes.`,
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Erro na rota /api/learn:", error);
    return NextResponse.json(
      { error: "Erro inesperado ao preparar o aprendizado. Tente novamente." },
      { status: 500 }
    );
  }
}
