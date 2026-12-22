"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  Brain,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  HelpCircle,
  Layers,
  Link2,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { EXAMPLE_DOCUMENTS } from "@/data/examples";
import { LIMITS } from "@/lib/limits";
import type {
  Difficulty,
  ExampleDocument,
  GameMode,
  LearnFormatChoice,
  LocalHistoryItem,
} from "@/types/game";

interface UploadScreenProps {
  mode: GameMode;
  learnFormat: LearnFormatChoice;
  difficulty: Difficulty;
  onModeChange: (mode: GameMode) => void;
  onLearnFormatChange: (format: LearnFormatChoice) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onStartFromText: (text: string, title: string) => void;
  onStartFromPdf: (file: File) => void;
  onStartFromUrl: (url: string) => void;
  onStartFromExample: (example: ExampleDocument) => void;
  errorMessage: string | null;
  onClearError: () => void;
  history: LocalHistoryItem[];
  onClearHistory: () => void;
}

const LEARN_FORMATS: {
  id: LearnFormatChoice;
  label: string;
  desc: string;
  badge?: string;
  icon: typeof Wand2;
}[] = [
  {
    id: "auto",
    label: "Escolha por mim",
    desc: "A IA escolhe o formato mais legal para este texto.",
    badge: "Recomendado",
    icon: Wand2,
  },
  {
    id: "chat_gossip",
    label: "Fofoca no Grupo",
    desc: "O PDF vira um bate-papo hilário no grupo com recados fixados.",
    badge: "Mais engraçado",
    icon: MessageCircle,
  },
  {
    id: "flashcards",
    label: "Cartões Cômicos",
    desc: "Cartões que viram ao clicar, com humor e tradução prática.",
    icon: Layers,
  },
  {
    id: "comics",
    label: "Quadrinhos (HQ)",
    desc: "Tirinha quadro a quadro com personagens vivendo as regras.",
    icon: Sparkles,
  },
  {
    id: "myth_truth",
    label: "Mito ou Verdade",
    desc: "Mini-jogo rápido de cartas para aprender sem cara de prova.",
    icon: HelpCircle,
  },
];

export function UploadScreen({
  mode,
  learnFormat,
  difficulty,
  onModeChange,
  onLearnFormatChange,
  onDifficultyChange,
  onStartFromText,
  onStartFromPdf,
  onStartFromUrl,
  onStartFromExample,
  errorMessage,
  onClearError,
  history,
  onClearHistory,
}: UploadScreenProps) {
  const [inputTab, setInputTab] = useState<"pdf" | "text" | "url">("pdf");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [pastedUrl, setPastedUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedExamples = [...EXAMPLE_DOCUMENTS].sort((a, b) => {
    if (mode === "aprender") return 0;
    if (a.recommendedMode === mode && b.recommendedMode !== mode) return -1;
    if (a.recommendedMode !== mode && b.recommendedMode === mode) return 1;
    return 0;
  });

  const handleFilePick = (file: File | null) => {
    onClearError();
    if (!file) return;
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFilePick(file);
  };

  const canStart =
    inputTab === "pdf"
      ? Boolean(selectedFile)
      : inputTab === "url"
        ? pastedUrl.trim().length >= 8
        : pastedText.trim().length >= LIMITS.MIN_CHARS;

  const handleSubmit = () => {
    onClearError();
    if (inputTab === "pdf" && selectedFile) {
      onStartFromPdf(selectedFile);
      return;
    }
    if (inputTab === "url" && pastedUrl.trim().length > 0) {
      onStartFromUrl(pastedUrl.trim());
      return;
    }
    if (inputTab === "text" && pastedText.trim().length > 0) {
      onStartFromText(pastedText.trim(), "Texto colado");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Cabeçalho */}
      <header className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          PlayDoc · Aprenda e Decida sem Tédio
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Transforme PDF chato em{" "}
          <span className="text-indigo-600">aprendizado interativo</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
          Suba um manual, apostila, contrato ou termos de uso. Aprenda o
          conteúdo de forma divertida (fofoca no grupo, quadrinhos, cartões ou
          jogo) e depois teste o que entendeu na prática.
        </p>
      </header>

      {/* Card principal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        {/* Erro amigável */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="flex-1 leading-relaxed">{errorMessage}</div>
            <button
              type="button"
              onClick={onClearError}
              className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 hover:text-rose-700"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Passo 1: 4 Objetivos */}
        <div className="mb-6">
          <label className="mb-2.5 block text-sm font-bold text-slate-800">
            1. O que você quer fazer com este documento?
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Opção 1: Aprender conteúdo */}
            <button
              type="button"
              onClick={() => onModeChange("aprender")}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                mode === "aprender"
                  ? "border-indigo-600 bg-indigo-50/70 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                className={`mt-0.5 rounded-lg p-2 ${
                  mode === "aprender"
                    ? "bg-indigo-600 text-white"
                    : "bg-indigo-50 text-indigo-600"
                }`}
              >
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  Aprender conteúdo
                  <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800">
                    Divertido
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Não leu o PDF? Aprenda de forma leve e interativa primeiro e
                  teste depois.
                </p>
              </div>
            </button>

            {/* Opção 2: Testar conhecimento */}
            <button
              type="button"
              onClick={() => onModeChange("conhecimento")}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                mode === "conhecimento"
                  ? "border-indigo-600 bg-indigo-50/60 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                className={`mt-0.5 rounded-lg p-2 ${
                  mode === "conhecimento"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Brain className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900">
                  Testar conhecimento
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Vai direto para 5 situações práticas para fixar apostilas e
                  estudos.
                </p>
              </div>
            </button>

            {/* Opção 3: Testar se entendi as regras */}
            <button
              type="button"
              onClick={() => onModeChange("entendimento")}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                mode === "entendimento"
                  ? "border-indigo-600 bg-indigo-50/60 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                className={`mt-0.5 rounded-lg p-2 ${
                  mode === "entendimento"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <BookOpenCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900">
                  Testar se entendi as regras
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Ideal para manuais de trabalho, comunicados e políticas
                  internas.
                </p>
              </div>
            </button>

            {/* Opção 4: Avaliar se vale aceitar */}
            <button
              type="button"
              onClick={() => onModeChange("aceite")}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
                mode === "aceite"
                  ? "border-indigo-600 bg-indigo-50/60 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                className={`mt-0.5 rounded-lg p-2 ${
                  mode === "aceite"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900">
                  Avaliar se vale aceitar
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Ideal para contratos, termos de uso e letras miúdas antes de
                  clicar em “Aceito”.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Seletor de formato quando escolher "Aprender conteúdo" */}
        {mode === "aprender" && (
          <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
            <label className="mb-2.5 block text-sm font-bold text-slate-800">
              Como você quer aprender este conteúdo?
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {LEARN_FORMATS.map((fmt) => {
                const Icon = fmt.icon;
                const active = learnFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => onLearnFormatChange(fmt.id)}
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-indigo-600 bg-white ring-2 ring-indigo-200"
                        : "border-slate-200 bg-white/80 hover:border-indigo-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs sm:text-sm">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-indigo-600" : "text-slate-500"
                            }`}
                          />
                          {fmt.label}
                        </div>
                        {fmt.badge && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            {fmt.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-600">
                        {fmt.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Passo 2: PDF ou Texto */}
        <div className="mb-6">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-800">
              2. Envie o PDF, cole o texto ou um link
            </label>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setInputTab("pdf");
                  onClearError();
                }}
                className={`rounded-md px-3 py-1.5 transition ${
                  inputTab === "pdf"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Subir PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputTab("text");
                  onClearError();
                }}
                className={`rounded-md px-3 py-1.5 transition ${
                  inputTab === "text"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Colar texto
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputTab("url");
                  onClearError();
                }}
                className={`rounded-md px-3 py-1.5 transition ${
                  inputTab === "url"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Colar link
              </button>
            </div>
          </div>

          {inputTab === "pdf" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50"
                  : selectedFile
                    ? "border-emerald-400 bg-emerald-50/50"
                    : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
              />

              {selectedFile ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="rounded-full bg-emerald-100 p-3 text-emerald-700">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="font-bold text-slate-900">
                    {selectedFile.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Clique
                    para trocar o arquivo
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="mt-1 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remover arquivo
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="rounded-full bg-white p-3 text-indigo-600 shadow-xs">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    Arraste seu PDF aqui ou clique para escolher
                  </div>
                  <p className="text-xs text-slate-500">
                    PDF normal ou escaneado (OCR gratuito) · Até{" "}
                    {LIMITS.MAX_PAGES} páginas e {LIMITS.MAX_FILE_SIZE_LABEL}
                  </p>
                </div>
              )}
            </div>
          ) : inputTab === "url" ? (
            <div className="rounded-xl border border-slate-300 bg-slate-50/50 p-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                <Link2 className="h-4 w-4 text-indigo-600" />
                Cole o endereço de uma página pública (ex.: Termos de Uso,
                Política de Privacidade ou Regulamento)
              </div>
              <input
                type="url"
                value={pastedUrl}
                onChange={(e) => {
                  setPastedUrl(e.target.value);
                  if (errorMessage) onClearError();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && canStart) handleSubmit();
                }}
                placeholder="https://exemplo.com.br/termos-de-uso"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-2 text-xs text-slate-500">
                Funciona com páginas públicas da internet. Se o site exigir
                login ou bloquear leitura automática, basta copiar o texto e
                usar a aba <strong>Colar texto</strong>.
              </p>
            </div>
          ) : (
            <div>
              <textarea
                value={pastedText}
                onChange={(e) => {
                  setPastedText(e.target.value);
                  if (errorMessage) onClearError();
                }}
                rows={6}
                placeholder="Cole aqui o trecho do contrato, manual, regulamento ou apostila que você quer transformar..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Mínimo de {LIMITS.MIN_CHARS} caracteres · Máximo de{" "}
                  {LIMITS.MAX_CHARS.toLocaleString("pt-BR")}
                </span>
                <span
                  className={
                    pastedText.length > LIMITS.MAX_CHARS
                      ? "font-semibold text-rose-600"
                      : ""
                  }
                >
                  {pastedText.trim().length.toLocaleString("pt-BR")} caracteres
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Passo 3: Nível (nos modos de teste) + Botão Começar */}
        <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          {mode !== "aprender" ? (
            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Nível das perguntas
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => onDifficultyChange("leve")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    difficulty === "leve"
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Mais leves
                </button>
                <button
                  type="button"
                  onClick={() => onDifficultyChange("puxada")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    difficulty === "puxada"
                      ? "bg-white text-amber-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  Mais puxadas
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Ao terminar de aprender, você poderá testar o conteúdo direto com
              o mesmo arquivo!
            </p>
          )}

          <button
            type="button"
            disabled={!canStart}
            onClick={handleSubmit}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Play className="h-4 w-4 fill-current" />
            {mode === "aprender" ? "Começar a aprender" : "Começar simulação"}
          </button>
        </div>
      </section>

      {/* Exemplos prontos */}
      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Quer só testar rápido? Escolha um exemplo pronto
          </h2>
          <span className="text-xs text-slate-500">
            Funciona tanto para aprender quanto para testar
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {sortedExamples.map((example) => {
            const isRecommended =
              mode !== "aprender" && example.recommendedMode === mode;
            return (
              <button
                key={example.id}
                type="button"
                onClick={() => onStartFromExample(example)}
                className={`group flex flex-col justify-between rounded-xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md ${
                  isRecommended
                    ? "border-indigo-200 ring-1 ring-indigo-100"
                    : "border-slate-200"
                }`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {example.category}
                    </span>
                    {isRecommended && (
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        Combina com seu modo
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-slate-900 group-hover:text-indigo-700">
                    {example.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {example.subtitle}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span className="font-normal text-slate-400">
                    {example.readingTime}
                  </span>
                  <span>
                    {mode === "aprender"
                      ? "Aprender agora →"
                      : "Testar agora →"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Histórico local gratuito (só aparece se houver registros) */}
      {history.length > 0 && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Clock className="h-4 w-4 text-indigo-600" />
              Suas últimas análises (salvas só neste navegador)
            </h2>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold text-slate-900">
                    {item.documentTitle}
                  </div>
                  <div className="truncate text-slate-500">
                    {item.verdictSummary}
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
                  {item.scoreLabel}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
