"use client";

import { useEffect, useState } from "react";
import { FileSearch, Sparkles } from "lucide-react";
import type { GameMode } from "@/types/game";

interface LoadingScreenProps {
  documentTitle: string;
  mode: GameMode;
  isRetry?: boolean;
}

const QUIZ_MESSAGES = [
  "Lendo o documento com atenção...",
  "Separando as regras e detalhes mais importantes...",
  "Transformando o texto em 5 situações reais do dia a dia...",
  "Conferindo se cada explicação cita a regra certa...",
];

const LEARN_MESSAGES = [
  "Lendo o PDF chato para você não precisar encarar páginas corridas...",
  "Traduzindo o texto difícil para linguagem humana e divertida...",
  "Montando seu formato interativo com bom humor e fidelidade ao documento...",
  "Checando se cada regra real está citada direitinho...",
];

const MODE_BADGES: Record<GameMode, string> = {
  aprender: "Modo: Aprender conteúdo",
  conhecimento: "Modo: Testar conhecimento",
  entendimento: "Modo: Testar se entendi as regras",
  aceite: "Modo: Avaliar se vale aceitar",
};

export function LoadingScreen({
  documentTitle,
  mode,
  isRetry = false,
}: LoadingScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const messages = mode === "aprender" ? LEARN_MESSAGES : QUIZ_MESSAGES;

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % messages.length);
    }, 1700);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 animate-pulse-soft">
          <FileSearch className="h-8 w-8" />
        </div>

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          {MODE_BADGES[mode]}
        </div>

        <h2 className="mt-2 text-xl font-extrabold text-slate-900">
          {mode === "aprender"
            ? "Transformando seu documento..."
            : isRetry
              ? "Preparando 5 situações novas..."
              : "Montando seu simulador..."}
        </h2>

        <p className="mt-1 truncate text-sm font-medium text-indigo-600">
          {documentTitle}
        </p>

        <p className="mt-4 min-h-10 text-sm text-slate-600">
          {messages[stepIndex]}
        </p>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-700"
            style={{ width: `${((stepIndex + 1) / messages.length) * 90}%` }}
          />
        </div>
      </div>
    </div>
  );
}
