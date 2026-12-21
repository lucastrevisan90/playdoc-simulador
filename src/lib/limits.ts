export const LIMITS = {
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_FILE_SIZE_LABEL: "5 MB",
  MAX_PAGES: 15,
  MAX_CHARS: 35000,
  MIN_CHARS: 150,
  MIN_PDF_TEXT_CHARS: 80, // Abaixo disso provavelmente é PDF escaneado como imagem
  RATE_LIMIT_MAX_REQUESTS: 15,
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
    return `O texto está muito curto (${cleaned.length} caracteres). Envie ou cole pelo menos ${LIMITS.MIN_CHARS} caracteres para conseguirmos montar 5 situações reais.`;
  }
  if (cleaned.length > LIMITS.MAX_CHARS) {
    return `Este texto passou do limite da primeira versão (máximo de ${LIMITS.MAX_CHARS.toLocaleString("pt-BR")} caracteres, cerca de ${LIMITS.MAX_PAGES} páginas). Envie um arquivo menor ou cole apenas o trecho mais importante que você quer entender.`;
  }
  return null;
}
