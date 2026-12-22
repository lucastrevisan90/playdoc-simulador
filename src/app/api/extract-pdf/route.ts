import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { checkRateLimit, LIMITS } from "@/lib/limits";

export const runtime = "nodejs";

async function extractTextWithGeminiOCR(buffer: Buffer): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return "";
  }

  const ai = new GoogleGenAI({ apiKey });
  const base64Pdf = buffer.toString("base64");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        inlineData: {
          mimeType: "application/pdf",
          data: base64Pdf,
        },
      },
      "Extraia e transcreva fielmente todo o texto legível deste documento PDF escaneado em português, preservando títulos, itens e números de cláusulas. Não invente nada e não faça comentários extras, retorne apenas o texto extraído.",
    ],
  });

  return (response.text || "").replace(/\s+/g, " ").trim();
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "local-user";

    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Muitos arquivos enviados em pouco tempo. Aguarde cerca de ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minuto(s) e tente novamente.`,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum arquivo PDF foi enviado." },
        { status: 400 }
      );
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        {
          error:
            "Por enquanto só aceitamos arquivos no formato PDF (.pdf). Você também pode copiar o conteúdo e colar na aba de texto.",
        },
        { status: 400 }
      );
    }

    if (file.size > LIMITS.MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: `Este PDF ultrapassa o limite gratuito de ${LIMITS.MAX_FILE_SIZE_LABEL}. Tente comprimir o PDF ou colar o texto na aba de texto.`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const buffer = Buffer.from(arrayBuffer);

    let totalPages = 0;
    let extractedText = "";
    let usedOcr = false;

    try {
      const pdf = await getDocumentProxy(uint8Array);
      totalPages = pdf.numPages;

      if (totalPages > LIMITS.MAX_PAGES) {
        return NextResponse.json(
          {
            error: `Este PDF tem ${totalPages} páginas (limite atual de ${LIMITS.MAX_PAGES} páginas). Separe as páginas principais ou cole o trecho desejado.`,
          },
          { status: 400 }
        );
      }

      const result = await extractText(pdf, { mergePages: true });
      extractedText = (result.text || "").replace(/\s+/g, " ").trim();
    } catch {
      return NextResponse.json(
        {
          error:
            "Não conseguimos abrir este PDF. Verifique se ele não está protegido por senha ou corrompido, ou cole o texto manualmente.",
        },
        { status: 400 }
      );
    }

    // Se parece PDF escaneado (foto sem texto selecionável), usa OCR gratuito via Gemini!
    if (extractedText.length < LIMITS.MIN_PDF_TEXT_CHARS) {
      try {
        const ocrText = await extractTextWithGeminiOCR(buffer);
        if (ocrText.length >= LIMITS.MIN_PDF_TEXT_CHARS) {
          extractedText = ocrText;
          usedOcr = true;
        }
      } catch (ocrErr) {
        console.error("Erro no OCR gratuito via Gemini:", ocrErr);
      }
    }

    if (extractedText.length < LIMITS.MIN_PDF_TEXT_CHARS) {
      return NextResponse.json(
        {
          error:
            "Não conseguimos ler texto suficiente neste PDF mesmo tentando leitura de imagem (OCR). Verifique se a foto está legível ou cole o texto manualmente.",
        },
        { status: 400 }
      );
    }

    if (extractedText.length > LIMITS.MAX_CHARS) {
      extractedText = extractedText.slice(0, LIMITS.MAX_CHARS);
    }

    return NextResponse.json({
      text: extractedText,
      pageCount: totalPages,
      charCount: extractedText.length,
      fileName: file.name.replace(/\.pdf$/i, ""),
      usedOcr,
    });
  } catch (error) {
    console.error("Erro ao extrair PDF:", error);
    return NextResponse.json(
      {
        error:
          "Ocorreu um erro inesperado ao ler o PDF. Tente novamente ou cole o texto manualmente.",
      },
      { status: 500 }
    );
  }
}
