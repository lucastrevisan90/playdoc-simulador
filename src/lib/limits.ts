export const LIMITS = {
  MAX_FILE_SIZE_BYTES: 4.5 * 1024 * 1024, // 4.5 MB (limite gratuito da Vercel)
  MAX_FILE_SIZE_LABEL: "4,5 MB",
  MAX_PAGES: 100,
  MAX_CHARS: 150000,
  AI_CONTEXT_CHARS: 45000, // Recorte inteligente para manter a IA rápida e gratuita
  MIN_CHARS: 150,
  MIN_PDF_TEXT_CHARS: 80, // Abaixo disso tenta OCR gratuito via Gemini
  RATE_LIMIT_MAX_REQUESTS: 20,
  RATE_LIMIT_WINDOW_MS: 10 * 60 * 1000, // 10 minutos
} as const;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(identifier: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const current = rateLimitStore.get(identifier);

  if (!current || now > current.resetAt) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetAt: now + LIMITS.RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= LIMITS.RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function validateTextLength(text: string): string | null {
  const cleaned = text.trim();
  if (cleaned.length < LIMITS.MIN_CHARS) {
    return `O texto está muito curto (${cleaned.length} caracteres). Envie ou cole pelo menos ${LIMITS.MIN_CHARS} caracteres para conseguirmos montar o material.`;
  }
  if (cleaned.length > LIMITS.MAX_CHARS) {
    return `Este texto passou do limite de ${LIMITS.MAX_CHARS.toLocaleString("pt-BR")} caracteres. Envie um arquivo menor ou cole os trechos principais.`;
  }
  return null;
}

/**
 * Para documentos muito longos, preserva começo, meio e fim dentro do limite rápido da IA.
 */
export function prepareTextForAI(text: string): string {
  const cleaned = text.trim();
  if (cleaned.length <= LIMITS.AI_CONTEXT_CHARS) {
    return cleaned;
  }
  const partSize = Math.floor(LIMITS.AI_CONTEXT_CHARS / 3);
  const start = cleaned.slice(0, partSize);
  const midStart = Math.floor((cleaned.length - partSize) / 2);
  const middle = cleaned.slice(midStart, midStart + partSize);
  const end = cleaned.slice(-partSize);

  return `${start}\n\n[... trecho intermediário resumido por tamanho ...]\n\n${middle}\n\n[... trecho final do documento ...]\n\n${end}`;
}
