import { NextResponse } from "next/server";
import { getExampleById } from "@/data/examples";
import { generateScenariosWithGemini } from "@/lib/gemini";
import { checkRateLimit, validateTextLength } from "@/lib/limits";
import type { Difficulty, GameSession, QuizMode } from "@/types/game";

export const runtime = "nodejs";

interface GenerateRequestBody {
  text?: string;
  documentTitle?: string;
  mode?: QuizMode;
  difficulty?: Difficulty;
  previousTitles?: string[];
  exampleId?: string;
  attemptNumber?: number;
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "local-user";

    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Muitas partidas geradas em pouco tempo. Aguarde cerca de ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minuto(s) para jogar novamente (proteção do plano gratuito).`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as GenerateRequestBody;
    const mode: QuizMode =
      body.mode === "aceite"
        ? "aceite"
        : body.mode === "conhecimento"
          ? "conhecimento"
          : "entendimento";
    const difficulty: Difficulty =
      body.difficulty === "puxada" ? "puxada" : "leve";
    const attemptNumber = Math.max(1, Number(body.attemptNumber || 1));

    const example = body.exampleId ? getExampleById(body.exampleId) : undefined;
    const sourceText = (body.text || example?.sourceText || "").trim();
    const documentTitle =
      body.documentTitle?.trim() || example?.title || "Seu Documento";

    const textError = validateTextLength(sourceText);
    if (textError) {
      return NextResponse.json({ error: textError }, { status: 400 });
    }

    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());

    if (!hasGeminiKey) {
      if (example && example.fallbackSets.length > 0) {
        const setIndex = (attemptNumber - 1) % example.fallbackSets.length;
        const chosenSet = example.fallbackSets[setIndex];

        const demoSession: GameSession = {
          documentTitle: example.title,
          mode,
          difficulty,
          scenarios: chosenSet.scenarios,
          verdict: chosenSet.verdict,
          usedFallbackDemo: true,
        };

        return NextResponse.json(demoSession);
      }

      return NextResponse.json(
        {
          error:
            "A chave gratuita da IA (GEMINI_API_KEY) ainda não foi configurada no arquivo .env.local. Enquanto isso, você já pode testar todos os exemplos prontos na tela inicial!",
          code: "MISSING_API_KEY",
        },
        { status: 503 }
      );
    }

    try {
      const generated = await generateScenariosWithGemini({
        text: sourceText,
        documentTitle,
        mode,
        difficulty,
        previousTitles: Array.isArray(body.previousTitles)
          ? body.previousTitles
          : [],
      });

      const session: GameSession = {
        documentTitle,
        mode,
        difficulty,
        scenarios: generated.scenarios,
        verdict: generated.verdict,
        usedFallbackDemo: false,
      };

      return NextResponse.json(session);
    } catch (aiError) {
      console.error("Erro ao chamar Gemini:", aiError);

      // Se for um exemplo pronto e a cota gratuita oscilar, garante que o teste não trave
      if (example && example.fallbackSets.length > 0) {
        const setIndex = (attemptNumber - 1) % example.fallbackSets.length;
        const chosenSet = example.fallbackSets[setIndex];
        return NextResponse.json({
          documentTitle: example.title,
          mode,
          difficulty,
          scenarios: chosenSet.scenarios,
          verdict: chosenSet.verdict,
          usedFallbackDemo: true,
        } satisfies GameSession);
      }

      const rawMessage =
        aiError instanceof Error ? aiError.message : String(aiError);

      if (rawMessage.includes("429") || rawMessage.toLowerCase().includes("quota")) {
        return NextResponse.json(
          {
            error:
              "O limite momentâneo do plano gratuito da IA foi atingido. Aguarde alguns segundos e tente novamente.",
          },
          { status: 429 }
        );
      }

      if (rawMessage.toLowerCase().includes("api key") || rawMessage.includes("401") || rawMessage.includes("403")) {
        return NextResponse.json(
          {
            error:
              "A chave GEMINI_API_KEY configurada parece inválida ou sem permissão. Confira a chave no Google AI Studio.",
          },
          { status: 401 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Não conseguimos montar as situações agora. Tente novamente em instantes ou encurte um pouco o texto.",
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Erro na rota /api/generate:", error);
    return NextResponse.json(
      { error: "Erro inesperado ao iniciar o simulador. Tente novamente." },
      { status: 500 }
    );
  }
}
