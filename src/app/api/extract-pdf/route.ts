import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { LIMITS } from "@/lib/limits";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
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
          error: `Este PDF ultrapassa o limite de ${LIMITS.MAX_FILE_SIZE_LABEL} desta primeira versão. Envie um arquivo menor ou cole apenas o trecho mais importante.`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    let totalPages = 0;
    let extractedText = "";

    try {
      const pdf = await getDocumentProxy(uint8Array);
      totalPages = pdf.numPages;

      if (totalPages > LIMITS.MAX_PAGES) {
        return NextResponse.json(
          {
            error: `Este PDF tem ${totalPages} páginas e passa do limite de ${LIMITS.MAX_PAGES} páginas da primeira versão. Envie um arquivo menor ou cole apenas o trecho mais importante que você quer entender.`,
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

    if (extractedText.length < LIMITS.MIN_PDF_TEXT_CHARS) {
      return NextResponse.json(
        {
          error:
            "Não encontramos texto selecionável neste PDF — ele provavelmente foi escaneado como foto. Nesta primeira versão ainda não lemos imagens; tente enviar um PDF com texto selecionável ou colar o trecho manualmente.",
        },
        { status: 400 }
      );
    }

    if (extractedText.length > LIMITS.MAX_CHARS) {
      return NextResponse.json(
        {
          error: `Este PDF tem texto demais (${extractedText.length.toLocaleString("pt-BR")} caracteres; o limite desta versão é ${LIMITS.MAX_CHARS.toLocaleString("pt-BR")}). Envie um arquivo menor ou cole apenas a parte mais importante.`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      text: extractedText,
      pageCount: totalPages,
      charCount: extractedText.length,
      fileName: file.name.replace(/\.pdf$/i, ""),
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
