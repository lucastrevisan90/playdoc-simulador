import { NextResponse } from "next/server";
import { checkRateLimit, LIMITS } from "@/lib/limits";

export const runtime = "nodejs";

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().trim();
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  // Bloqueia faixas de IP privadas/internas (proteção contra SSRF)
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return true;
    }
  }

  return false;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    });
}

function extractReadableTextFromHtml(html: string): {
  title: string;
  text: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim()
    : "";

  const withoutNoise = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const plain = decodeHtmlEntities(withoutNoise.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

  return { title, text: plain };
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || "local-user";

    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Muitas requisições em pouco tempo. Aguarde cerca de ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minuto(s) e tente novamente.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as { url?: string };
    const rawUrl = (body.url || "").trim();

    if (!rawUrl) {
      return NextResponse.json(
        { error: "Cole um link válido começando com https:// ou http://." },
        { status: 400 }
      );
    }

    let parsedUrl: URL;
    try {
      const normalized = /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`;
      parsedUrl = new URL(normalized);
    } catch {
      return NextResponse.json(
        { error: "Esse endereço não parece um link válido. Confira se copiou certo." },
        { status: 400 }
      );
    }

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        { error: "Só conseguimos ler links da web (http ou https)." },
        { status: 400 }
      );
    }

    if (isBlockedHost(parsedUrl.hostname)) {
      return NextResponse.json(
        { error: "Por segurança, links internos ou locais não são permitidos." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    let response: Response;
    try {
      response = await fetch(parsedUrl.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; PlayDocReader/1.0; +https://playdoc-simulador.vercel.app)",
          Accept: "text/html, text/plain, application/xhtml+xml;q=0.9, */*;q=0.5",
          "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
        },
      });
    } catch {
      return NextResponse.json(
        {
          error:
            "Não conseguimos acessar esse link (o site demorou demais ou bloqueou leitura automática). Tente copiar o texto da página e usar a aba 'Colar texto'.",
        },
        { status: 400 }
      );
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `O site respondeu com erro (${response.status}) e não liberou a leitura automática. Tente copiar o texto da página e colar na aba 'Colar texto'.`,
        },
        { status: 400 }
      );
    }

    const contentType = response.headers.get("content-type") || "";
    const rawBody = await response.text();

    let title = parsedUrl.hostname;
    let extractedText = "";

    if (contentType.includes("text/plain")) {
      extractedText = rawBody.replace(/\s+/g, " ").trim();
    } else {
      const parsed = extractReadableTextFromHtml(rawBody);
      if (parsed.title) title = parsed.title.slice(0, 90);
      extractedText = parsed.text;
    }

    if (extractedText.length < LIMITS.MIN_CHARS) {
      return NextResponse.json(
        {
          error:
            "Essa página quase não tinha texto visível (pode exigir login ou carregar tudo via JavaScript). Tente copiar o conteúdo da página e usar a aba 'Colar texto'.",
        },
        { status: 400 }
      );
    }

    if (extractedText.length > LIMITS.MAX_CHARS) {
      extractedText = extractedText.slice(0, LIMITS.MAX_CHARS);
    }

    return NextResponse.json({
      text: extractedText,
      title,
      url: parsedUrl.toString(),
      charCount: extractedText.length,
    });
  } catch (error) {
    console.error("Erro ao ler link:", error);
    return NextResponse.json(
      {
        error:
          "Erro inesperado ao tentar ler esse link. Tente novamente ou cole o texto manualmente.",
      },
      { status: 500 }
    );
  }
}
