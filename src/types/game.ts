export type GameMode = "aprender" | "conhecimento" | "entendimento" | "aceite";

export type QuizMode = "conhecimento" | "entendimento" | "aceite";

export type LearnFormatChoice =
  | "auto"
  | "flashcards"
  | "comics"
  | "myth_truth"
  | "chat_gossip";

export type ConcreteLearnFormat = Exclude<LearnFormatChoice, "auto">;

export type Difficulty = "leve" | "puxada";

export type OptionId = "A" | "B" | "C";

export type AdherenceLevel = "alinhado" | "ressalva" | "incompativel";

export interface ScenarioOption {
  id: OptionId;
  text: string;
  alignment?: AdherenceLevel; // Usado no modo "Avaliar se vale aceitar"
}

export interface Scenario {
  id: number;
  title: string;
  situation: string;
  options: [ScenarioOption, ScenarioOption, ScenarioOption];
  correctOptionId: OptionId;
  explanation: string;
  ruleCitation: string;
  riskTag?: string;
}

export interface DocumentVerdict {
  headline: string;
  summary: string;
  recommendation?: "aceitar" | "atencao" | "recusar";
  keyPoints: string[];
  notRecommendedIf?: string[]; // Ex: ["Não recomendo se você não pode esperar 45 dias para receber."]
}

export interface GameSession {
  documentTitle: string;
  mode: QuizMode;
  difficulty: Difficulty;
  scenarios: Scenario[];
  verdict: DocumentVerdict;
  usedFallbackDemo?: boolean;
}

export interface UserAnswer {
  scenarioId: number;
  selectedOptionId: OptionId;
  isCorrect: boolean;
  alignment?: AdherenceLevel; // Usado no modo "Avaliar se vale aceitar"
}

export interface LocalHistoryItem {
  id: string;
  documentTitle: string;
  mode: QuizMode;
  dateIso: string;
  scoreLabel: string; // Ex: "4/5 acertos" ou "80% de aderência"
  verdictSummary: string;
}

// --- Estruturas do modo "Aprender conteúdo" ---

export interface ComicFlashcard {
  id: number;
  tag: string;
  frontHook: string; // Pergunta ou situação cômica na frente do cartão
  funnyVisualEmoji: string;
  backTranslation: string; // Explicação simples e divertida no verso
  ruleCitation: string; // Regra real do documento
}

export interface ComicPanel {
  id: number;
  sceneTitle: string;
  setting: string; // Cenário curto (ex: "Na mesa do café, segunda às 9h")
  speakerLeft: string;
  avatarLeft: string; // Emoji do personagem
  lineLeft: string;
  speakerRight: string;
  avatarRight: string;
  lineRight: string;
  takeaway: string; // "Moral da regra"
  ruleCitation: string;
}

export interface MythTruthCard {
  id: number;
  statement: string; // Afirmação provocativa/engraçada sobre o documento
  isTrue: boolean;
  funnyReaction: string; // Explicação bem-humorada revelando a verdade
  ruleCitation: string;
}

export interface ChatBeat {
  id: number;
  messages: {
    sender: string;
    avatar: string;
    text: string;
    isHighlight?: boolean;
  }[];
  userReactionPrompt: string; // Botão engraçado que o usuário clica para avançar
  pinnedRuleTitle: string;
  pinnedRuleText: string;
  ruleCitation: string;
}

export interface LearnSession {
  documentTitle: string;
  format: ConcreteLearnFormat;
  formatReason?: string; // Explicação curta quando o usuário escolheu "Escolha por mim"
  introHeadline: string;
  introSubtitle: string;
  groupName?: string; // Para o modo "Fofoca no Grupo"
  flashcards?: ComicFlashcard[];
  comicPanels?: ComicPanel[];
  mythTruthCards?: MythTruthCard[];
  chatBeats?: ChatBeat[];
  recommendedNextQuizMode: QuizMode;
}

export interface ExampleDocument {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  recommendedMode: QuizMode;
  readingTime: string;
  sourceText: string;
  fallbackSets: {
    verdict: DocumentVerdict;
    scenarios: Scenario[];
  }[];
}
