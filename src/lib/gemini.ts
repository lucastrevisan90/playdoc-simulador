import { GoogleGenAI, Type } from "@google/genai";
import { prepareTextForAI } from "@/lib/limits";
import type {
  ConcreteLearnFormat,
  Difficulty,
  DocumentVerdict,
  LearnFormatChoice,
  LearnSession,
  QuizMode,
  Scenario,
} from "@/types/game";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const PT_BR_SYSTEM_INSTRUCTION =
  "Você é um redator brasileiro experiente. Escreva SEMPRE em português do Brasil natural, gramaticalmente correto e com TODOS os acentos gráficos e cedilha obrigatórios (ex.: você, vocês, está, é, não, então, só, já, grãos, nível, formação, acadêmica, agrícola, cláusula, revisão, atenção). NUNCA omita acentos e NUNCA escreva palavras sem acento.";

interface GenerateParams {
  text: string;
  documentTitle: string;
  mode: QuizMode;
  difficulty: Difficulty;
  previousTitles?: string[];
}

interface GeminiResponsePayload {
  verdict: DocumentVerdict;
  scenarios: Scenario[];
}

function parseGeminiJson<T>(rawText: string | undefined): T {
  if (!rawText) {
    throw new Error("EMPTY_RESPONSE");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

async function generateJsonWithRetry<T>(
  run: () => Promise<string | undefined>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const raw = await run();
      return parseGeminiJson<T>(raw);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isPermanent =
        msg.includes("401") ||
        msg.includes("403") ||
        msg.includes("API_KEY") ||
        msg.includes("404");
      if (isPermanent || attempt === 2) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw lastError;
}

function chooseFormatLocally(
  text: string,
  documentTitle: string
): { format: ConcreteLearnFormat; reason: string } {
  const sample = `${documentTitle} ${text.slice(0, 4000)}`.toLowerCase();

  if (
    /(contrato|cláusula|clausula|termos de uso|política de privacidade|multa|rescisão|assinatura|renovação automática|aceito)/i.test(
      sample
    )
  ) {
    return {
      format: "myth_truth",
      reason:
        "Este texto tem cara de contrato/termos — Mito ou Verdade é perfeito para caçar pegadinhas sem dormir lendo!",
    };
  }

  if (
    /(manual|conduta|política interna|reembolso|home office|colaborador|expediente|comunicado|regulamento)/i.test(
      sample
    )
  ) {
    return {
      format: "chat_gossip",
      reason:
        "Regras e manuais rendem muito mais quando viram fofoca no grupo com recados fixados!",
    };
  }

  if (
    /(currículo|curriculo|experiência|formação|doutorado|mestrado|graduação|portfólio|biografia|perfil)/i.test(
      sample
    )
  ) {
    return {
      format: "chat_gossip",
      reason:
        "Um bate-papo descontraído no grupo deixa a leitura de trajetórias e perfis muito mais divertida!",
    };
  }

  return {
    format: "flashcards",
    reason:
      "Cartões cômicos funcionam super bem para fixar os conceitos principais deste conteúdo rapidinho!",
  };
}
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({ apiKey });
}

export async function generateScenariosWithGemini(
  params: GenerateParams
): Promise<GeminiResponsePayload> {
  const ai = getGeminiClient();

  const preparedText = prepareTextForAI(params.text);

  let modeInstruction = "";
  if (params.mode === "aceite") {
    modeInstruction = `MODO ESCOLHIDO: "AVALIAR SE VALE ACEITAR (ANÁLISE DE ADERÊNCIA)".
ATENÇÃO: Aqui o objetivo NÃO é dar nota de certo/errado como numa prova escolar. O objetivo é levantar os 5 PONTOS MAIS CRÍTICOS deste documento (obrigações, multas, prazos, privacidade, renovação automática, riscos ou condições exigidas) e fazer 5 PERGUNTAS DE ADERÊNCIA para a pessoa responder conforme a realidade dela.
- Em cada situação ("situation"), explique claramente o ponto crítico real que está no documento e pergunte como a pessoa se sente / se ela topa essa condição na prática.
- Para as 3 opções (A, B e C), crie 3 posicionamentos honestos e realistas para a pessoa escolher (variando a ordem das letras entre as 5 rodadas!):
  * Uma opção com "alignment": "alinhado" (a pessoa topa / está tranquila com essa exigência).
  * Uma opção com "alignment": "ressalva" (a pessoa fica em dúvida, só toparia negociando ou com cuidado extra).
  * Uma opção com "alignment": "incompativel" (a pessoa não aceita essa condição de jeito nenhum).
- Em "correctOptionId", coloque a letra da opção "alinhado" (apenas para manter compatibilidade técnica).
- Em "explanation", explique em 1 ou 2 frases diretas qual é o impacto prático dessa cláusula na vida de quem assina/aceita.
- No objeto "verdict":
  * Preencha "recommendation" com "aceitar", "atencao" ou "recusar" com base no equilíbrio geral do documento.
  * Preencha "notRecommendedIf" com 3 a 4 frases diretas começando com "Não recomendo se..." mostrando exatamente para quem este documento é uma furada.`;
  } else if (params.mode === "conhecimento") {
    modeInstruction = `MODO ESCOLHIDO: "TESTAR CONHECIMENTO".
O usuário quer fixar e testar o que aprendeu deste conteúdo (apostila, resumo, artigo, guia ou material de estudo).
- Crie 5 situações práticas e aplicadas que verifiquem se a pessoa realmente entendeu os conceitos-chave do texto, evitando decoreba vazia.
- No objeto "verdict", resuma os conceitos mais importantes do material.`;
  } else {
    modeInstruction = `MODO ESCOLHIDO: "TESTAR SE ENTENDI AS REGRAS".
O usuário quer testar se realmente entendeu e sabe aplicar as regras deste documento (manual, comunicado, política interna) em situações reais do dia a dia.
- Foque as 5 situações em casos práticos realistas onde a pessoa precisa decidir como agir corretamente seguindo o documento.
- No objeto "verdict", resuma os pontos-chave das regras.`;
  }

  const difficultyInstruction =
    params.difficulty === "puxada"
      ? `NÍVEL: "MAIS PUXADAS".
- Crie situações práticas com detalhes sutis, exceções, prazos ou condições que exigem atenção real ao texto.
- As duas alternativas erradas devem parecer plausíveis à primeira vista (evite erros óbvios ou caricatos).`
      : `NÍVEL: "MAIS LEVES".
- Crie situações diretas, claras e acessíveis do dia a dia, focando nas regras principais do documento.
- Use linguagem simples, sem juridiquês desnecessário.`;

  const retryInstruction =
    params.previousTitles && params.previousTitles.length > 0
      ? `IMPORTANTE (NOVA RODADA): O usuário clicou em "Tentar de novo" para ver PERGUNTAS DIFERENTES do mesmo documento.
NÃO repita os seguintes temas/situações já jogados:
${params.previousTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}
Explore outros trechos, cláusulas, exceções ou ângulos do documento.`
      : "";

  const prompt = `Você é o motor de um Simulador Gamificado de Decisões em português do Brasil.
Sua missão é transformar o documento abaixo em exatamente 5 situações práticas de decisão (múltipla escolha com exatamente 3 opções: A, B e C).

REGRAS INEGOCIÁVEIS DE FIDELIDADE:
1. NUNCA invente regras, valores, prazos, multas ou informações que não estejam explicitamente no documento fornecido.
2. Cada situação deve ter exatamente 1 opção correta (A, B ou C) baseada no texto. Varie a posição da letra correta entre as 5 rodadas (não coloque todas na mesma letra).
3. Na "explanation", explique em 1 ou 2 frases curtas e diretas o porquê da resposta certa, em linguagem humana e simples.
4. Na "ruleCitation", cite a cláusula, item, seção ou um trecho bem curto do documento que comprova a resposta.
5. Escreva tudo em português do Brasil natural, claro e envolvente.

${modeInstruction}

${difficultyInstruction}

${retryInstruction}

TÍTULO DO DOCUMENTO: ${params.documentTitle}

CONTEÚDO DO DOCUMENTO:
"""
${preparedText}
"""`;

  const parsed = await generateJsonWithRetry<GeminiResponsePayload>(async () => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: PT_BR_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: params.previousTitles?.length ? 0.85 : 0.5,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                summary: { type: Type.STRING },
                recommendation: {
                  type: Type.STRING,
                  enum: ["aceitar", "atencao", "recusar"],
                },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                notRecommendedIf: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["headline", "summary", "keyPoints"],
            },
            scenarios: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  situation: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING, enum: ["A", "B", "C"] },
                        text: { type: Type.STRING },
                        alignment: {
                          type: Type.STRING,
                          enum: ["alinhado", "ressalva", "incompativel"],
                        },
                      },
                      required: ["id", "text"],
                    },
                  },
                  correctOptionId: { type: Type.STRING, enum: ["A", "B", "C"] },
                  explanation: { type: Type.STRING },
                  ruleCitation: { type: Type.STRING },
                  riskTag: { type: Type.STRING },
                },
                required: [
                  "id",
                  "title",
                  "situation",
                  "options",
                  "correctOptionId",
                  "explanation",
                  "ruleCitation",
                ],
              },
            },
          },
          required: ["verdict", "scenarios"],
        },
      },
    });
    return response.text;
  });

  if (!Array.isArray(parsed.scenarios) || parsed.scenarios.length < 5) {
    throw new Error("A IA gerou menos de 5 situações. Tente novamente.");
  }

  const normalizedScenarios: Scenario[] = parsed.scenarios
    .slice(0, 5)
    .map((scenario, idx) => ({
      ...scenario,
      id: idx + 1,
    }));

  return {
    verdict: {
      headline: parsed.verdict?.headline || "Resumo do documento",
      summary: parsed.verdict?.summary || "",
      recommendation:
        params.mode === "aceite" ? parsed.verdict?.recommendation : undefined,
      keyPoints: Array.isArray(parsed.verdict?.keyPoints)
        ? parsed.verdict.keyPoints.slice(0, 4)
        : [],
      notRecommendedIf: Array.isArray(parsed.verdict?.notRecommendedIf)
        ? parsed.verdict.notRecommendedIf.slice(0, 4)
        : undefined,
    },
    scenarios: normalizedScenarios,
  };
}

// --- MODO "APRENDER CONTEÚDO" ---

interface LearnParams {
  text: string;
  documentTitle: string;
  formatChoice: LearnFormatChoice;
}

export async function generateLearningExperienceWithGemini(
  params: LearnParams
): Promise<LearnSession> {
  const ai = getGeminiClient();
  const preparedText = prepareTextForAI(params.text);

  let targetFormat: ConcreteLearnFormat;
  let formatReason: string | undefined;

  if (params.formatChoice === "auto") {
    const picked = chooseFormatLocally(params.text, params.documentTitle);
    targetFormat = picked.format;
    formatReason = picked.reason;
  } else {
    targetFormat = params.formatChoice;
  }

  const baseGroundingRules = `REGRAS INEGOCIÁVEIS:
1. O leitor NÃO leu o documento antes — seu trabalho é ENSINAR os pontos mais importantes do texto de um jeito leve, engraçado, memorável e fácil de entender.
2. NUNCA invente regras, números, multas ou fatos que não estejam no documento. O humor serve para ilustrar e fixar o conteúdo REAL.
3. Em cada item, inclua "ruleCitation" citando o item, cláusula ou trecho curto real do documento.
4. Defina "recommendedNextQuizMode" como:
   - "aceite" se o documento for contrato, termo de uso ou regulamento de serviço;
   - "entendimento" se for manual interno, política ou comunicado de trabalho;
   - "conhecimento" se for apostila, artigo ou material de estudo.
5. ORTOGRAFIA PERFEITA: Escreva em português do Brasil impecável, usando TODOS os acentos e cedilha (é, está, vocês, não, então, só, formação, agrícola, grãos, nível, cláusula). NUNCA escreva sem acentos.
6. AVATARES/EMOJIS: Em qualquer campo "avatar" ou "emoji", use APENAS 1 único emoji (ex.: "☕", "🧐", "😱", "🤓"). NUNCA coloque URL, link (http/https) ou texto.`;

  if (targetFormat === "flashcards") {
    const parsed = await generateJsonWithRetry<any>(
      async () => {
        const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Transforme o documento abaixo em exatamente 6 CARTÕES DE MEMÓRIA CÔMICOS (flashcards interativos).
Cada cartão tem:
- "tag": tema curto (2-3 palavras)
- "funnyVisualEmoji": 1 emoji expressivo que combine com a cena
- "frontHook": uma pergunta ou situação engraçada/curiosa do dia a dia (1-2 frases) que desperta vontade de virar o cartão
- "backTranslation": a resposta traduzida em português claro e divertido ensinando a regra real (2-3 frases)
- "ruleCitation": referência real no documento

${baseGroundingRules}

TÍTULO: ${params.documentTitle}
DOCUMENTO:
"""
${preparedText}
"""`,
      config: {
        systemInstruction: PT_BR_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            introHeadline: { type: Type.STRING },
            introSubtitle: { type: Type.STRING },
            recommendedNextQuizMode: {
              type: Type.STRING,
              enum: ["conhecimento", "entendimento", "aceite"],
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  tag: { type: Type.STRING },
                  frontHook: { type: Type.STRING },
                  funnyVisualEmoji: { type: Type.STRING },
                  backTranslation: { type: Type.STRING },
                  ruleCitation: { type: Type.STRING },
                },
                required: [
                  "id",
                  "tag",
                  "frontHook",
                  "funnyVisualEmoji",
                  "backTranslation",
                  "ruleCitation",
                ],
              },
            },
          },
          required: [
            "introHeadline",
            "introSubtitle",
            "recommendedNextQuizMode",
            "flashcards",
          ],
        },
      },
    });
        return response.text;
      }
    );
    return {
      documentTitle: params.documentTitle,
      format: "flashcards",
      formatReason,
      introHeadline: parsed.introHeadline || "Cartões Cômicos do Documento",
      introSubtitle:
        parsed.introSubtitle ||
        "Clique em cada cartão para virar e descobrir o que o texto diz na prática.",
      flashcards: (parsed.flashcards || []).slice(0, 6).map((c: Record<string, unknown>, i: number) => ({
        ...c,
        id: i + 1,
      })),
      recommendedNextQuizMode: parsed.recommendedNextQuizMode || "entendimento",
    };
  }

  if (targetFormat === "comics") {
    const parsed = await generateJsonWithRetry<any>(
      async () => {
        const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Transforme o documento abaixo em uma HISTÓRIA EM QUADRINHOS (tirinha interativa) com exatamente 5 QUADROS em sequência!
Crie dois personagens carismáticos e divertidos (por exemplo, um novato distraído e um veterano ligeiro, ou dois amigos conversando) que vivem as regras do documento na prática.
Cada quadro tem:
- "sceneTitle": título curto e divertido do quadro
- "setting": onde a cena acontece (ex: "Na mesa do café, segunda às 10h")
- "speakerLeft", "avatarLeft" (1 emoji), "lineLeft": fala curta e bem-humorada do personagem da esquerda
- "speakerRight", "avatarRight" (1 emoji), "lineRight": resposta divertida e esclarecedora do personagem da direita
- "takeaway": "Moral da regra" em 1 frase direta para fixar
- "ruleCitation": referência real no documento

${baseGroundingRules}

TÍTULO: ${params.documentTitle}
DOCUMENTO:
"""
${preparedText}
"""`,
      config: {
        systemInstruction: PT_BR_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.75,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            introHeadline: { type: Type.STRING },
            introSubtitle: { type: Type.STRING },
            recommendedNextQuizMode: {
              type: Type.STRING,
              enum: ["conhecimento", "entendimento", "aceite"],
            },
            comicPanels: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  sceneTitle: { type: Type.STRING },
                  setting: { type: Type.STRING },
                  speakerLeft: { type: Type.STRING },
                  avatarLeft: { type: Type.STRING },
                  lineLeft: { type: Type.STRING },
                  speakerRight: { type: Type.STRING },
                  avatarRight: { type: Type.STRING },
                  lineRight: { type: Type.STRING },
                  takeaway: { type: Type.STRING },
                  ruleCitation: { type: Type.STRING },
                },
                required: [
                  "id",
                  "sceneTitle",
                  "setting",
                  "speakerLeft",
                  "avatarLeft",
                  "lineLeft",
                  "speakerRight",
                  "avatarRight",
                  "lineRight",
                  "takeaway",
                  "ruleCitation",
                ],
              },
            },
          },
          required: [
            "introHeadline",
            "introSubtitle",
            "recommendedNextQuizMode",
            "comicPanels",
          ],
        },
      },
    });
        return response.text;
      }
    );
    return {
      documentTitle: params.documentTitle,
      format: "comics",
      formatReason,
      introHeadline: parsed.introHeadline || "O Documento em Quadrinhos",
      introSubtitle:
        parsed.introSubtitle ||
        "Passe quadro a quadro para acompanhar a história e aprender sem tédio.",
      comicPanels: (parsed.comicPanels || []).slice(0, 5).map((p: Record<string, unknown>, i: number) => ({
        ...p,
        id: i + 1,
      })),
      recommendedNextQuizMode: parsed.recommendedNextQuizMode || "entendimento",
    };
  }

  if (targetFormat === "myth_truth") {
    const parsed = await generateJsonWithRetry<any>(
      async () => {
        const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Transforme o documento abaixo em um mini-jogo interativo de "MITO OU VERDADE" com exatamente 6 cartas!
Misture afirmações VERDADEIRAS (isTrue: true) e MITOS/PEGADINHAS FALSAS (isTrue: false) — cerca de metade verdade, metade mito.
Cada carta tem:
- "statement": afirmação curta, provocativa ou curiosa sobre o documento
- "isTrue": boolean (true se o documento confirma, false se é mito/falso)
- "funnyReaction": explicação bem-humorada e clara (1-2 frases) ensinando o que realmente vale
- "ruleCitation": referência real no documento

${baseGroundingRules}

TÍTULO: ${params.documentTitle}
DOCUMENTO:
"""
${preparedText}
"""`,
      config: {
        systemInstruction: PT_BR_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            introHeadline: { type: Type.STRING },
            introSubtitle: { type: Type.STRING },
            recommendedNextQuizMode: {
              type: Type.STRING,
              enum: ["conhecimento", "entendimento", "aceite"],
            },
            mythTruthCards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  statement: { type: Type.STRING },
                  isTrue: { type: Type.BOOLEAN },
                  funnyReaction: { type: Type.STRING },
                  ruleCitation: { type: Type.STRING },
                },
                required: [
                  "id",
                  "statement",
                  "isTrue",
                  "funnyReaction",
                  "ruleCitation",
                ],
              },
            },
          },
          required: [
            "introHeadline",
            "introSubtitle",
            "recommendedNextQuizMode",
            "mythTruthCards",
          ],
        },
      },
    });
        return response.text;
      }
    );
    return {
      documentTitle: params.documentTitle,
      format: "myth_truth",
      formatReason,
      introHeadline: parsed.introHeadline || "Mito ou Verdade no Documento",
      introSubtitle:
        parsed.introSubtitle ||
        "Jogue sem medo de errar: cada carta revela uma regra real de forma leve.",
      mythTruthCards: (parsed.mythTruthCards || []).slice(0, 6).map((c: Record<string, unknown>, i: number) => ({
        ...c,
        id: i + 1,
      })),
      recommendedNextQuizMode: parsed.recommendedNextQuizMode || "aceite",
    };
  }

  // Formato 5: "Fofoca no Grupo" (chat_gossip) — super engraçado e interativo!
  const parsed = await generateJsonWithRetry<any>(async () => {
    const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Transforme o documento abaixo no modo "FOFOCA NO GRUPO" — uma conversa hilária num grupo de mensagens (estilo WhatsApp de trabalho, amigos ou turma de estudo) com exatamente 5 rodadas ("chatBeats")!
Crie 3 personagens engraçados e brasileiros (ex.: "Beto do Café ☕", "Cintia que Leu Tudo 🧐", "Lucas Desesperado 😱" — adapte os nomes ao tema do documento!).
Em cada rodada ("chatBeat"):
- "messages": 3 mensagens curtas de chat trocadas entre os personagens comentando, dramatizando e traduzindo uma regra real do documento (coloque "isHighlight": true na mensagem que solta a bomba/revelação principal).
  - No campo "sender", coloque apenas o nome do personagem (sem repetir o emoji no nome).
  - No campo "avatar", coloque APENAS 1 emoji (ex.: "☕", "🧐", "😱"). NUNCA coloque URL ou link de imagem.
- "userReactionPrompt": texto curto e engraçado do botão que o usuário clica para responder no grupo e destravar a próxima fofoca (ex: "Mentira?! Manda a próxima fofoca 👀", "Anotado! E tem mais pegadinha? ☕").
- "pinnedRuleTitle": título curto do recado fixado (ex: "Regra do reembolso").
- "pinnedRuleText": tradução prática e fiel da regra em 1 frase curta.
- "ruleCitation": referência real no documento.

${baseGroundingRules}

TÍTULO: ${params.documentTitle}
DOCUMENTO:
"""
${preparedText}
"""`,
    config: {
      systemInstruction: PT_BR_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      temperature: 0.8,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          introHeadline: { type: Type.STRING },
          introSubtitle: { type: Type.STRING },
          groupName: { type: Type.STRING },
          recommendedNextQuizMode: {
            type: Type.STRING,
            enum: ["conhecimento", "entendimento", "aceite"],
          },
          chatBeats: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                messages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sender: { type: Type.STRING },
                      avatar: { type: Type.STRING },
                      text: { type: Type.STRING },
                      isHighlight: { type: Type.BOOLEAN },
                    },
                    required: ["sender", "avatar", "text"],
                  },
                },
                userReactionPrompt: { type: Type.STRING },
                pinnedRuleTitle: { type: Type.STRING },
                pinnedRuleText: { type: Type.STRING },
                ruleCitation: { type: Type.STRING },
              },
              required: [
                "id",
                "messages",
                "userReactionPrompt",
                "pinnedRuleTitle",
                "pinnedRuleText",
                "ruleCitation",
              ],
            },
          },
        },
        required: [
          "introHeadline",
          "introSubtitle",
          "groupName",
          "recommendedNextQuizMode",
          "chatBeats",
        ],
      },
    },
  });
    return response.text;
  });
  return {
    documentTitle: params.documentTitle,
    format: "chat_gossip",
    formatReason,
    groupName: parsed.groupName || "☕ Café da Firma (Sem Chefe)",
    introHeadline: parsed.introHeadline || "Fofoca no Grupo: o que diz o documento",
    introSubtitle:
      parsed.introSubtitle ||
      "Acompanhe o bate-papo e clique nas reações para desbloquear cada regra real.",
    chatBeats: (parsed.chatBeats || []).slice(0, 5).map((b: Record<string, unknown>, i: number) => ({
      ...b,
      id: i + 1,
    })),
    recommendedNextQuizMode: parsed.recommendedNextQuizMode || "entendimento",
  };
}
