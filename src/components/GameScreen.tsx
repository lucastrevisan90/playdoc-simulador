"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  ShieldCheck,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  AdherenceLevel,
  GameSession,
  OptionId,
  UserAnswer,
} from "@/types/game";

interface GameScreenProps {
  session: GameSession;
  currentIndex: number;
  answers: UserAnswer[];
  onSelectOption: (optionId: OptionId) => void;
  onNext: () => void;
  onExit: () => void;
}

function getAlignmentScore(alignment?: AdherenceLevel): number {
  if (alignment === "alinhado") return 100;
  if (alignment === "ressalva") return 50;
  return 0;
}

export function GameScreen({
  session,
  currentIndex,
  answers,
  onSelectOption,
  onNext,
  onExit,
}: GameScreenProps) {
  const isAdherenceMode = session.mode === "aceite";
  const scenario = session.scenarios[currentIndex];
  const currentAnswer = answers.find((a) => a.scenarioId === scenario.id);
  const score = answers.filter((a) => a.isCorrect).length * 20;

  const adherencePercent =
    answers.length > 0
      ? Math.round(
          answers.reduce((acc, a) => acc + getAlignmentScore(a.alignment), 0) /
            answers.length
        )
      : 100;

  const isLastRound = currentIndex === session.scenarios.length - 1;

  // Atalhos de teclado (A/B/C para responder, Enter para avançar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      if (!currentAnswer) {
        if (key === "A" || key === "1") onSelectOption("A");
        if (key === "B" || key === "2") onSelectOption("B");
        if (key === "C" || key === "3") onSelectOption("C");
      } else if (e.key === "Enter") {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentAnswer, onNext, onSelectOption]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Barra superior */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
        >
          <Home className="h-3.5 w-3.5" />
          Trocar documento
        </button>

        <div className="flex items-center gap-3">
          <div className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs">
            {isAdherenceMode
              ? `Ponto crítico ${currentIndex + 1} de ${session.scenarios.length}`
              : `Rodada ${currentIndex + 1} de ${session.scenarios.length}`}
          </div>

          {isAdherenceMode ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5" />
              {answers.length > 0
                ? `Aderência: ${adherencePercent}%`
                : "Avaliando aderência"}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">
              <Trophy className="h-3.5 w-3.5" />
              {score} pts
            </div>
          )}
        </div>
      </div>

      {/* Progresso por rodada */}
      <div className="mb-6 grid grid-cols-5 gap-2">
        {session.scenarios.map((item, idx) => {
          const ans = answers.find((a) => a.scenarioId === item.id);
          let barColor = "bg-slate-200";
          if (isAdherenceMode && ans) {
            if (ans.alignment === "alinhado") barColor = "bg-emerald-500";
            else if (ans.alignment === "ressalva") barColor = "bg-amber-400";
            else barColor = "bg-rose-500";
          } else if (ans?.isCorrect) {
            barColor = "bg-emerald-500";
          } else if (ans && !ans.isCorrect) {
            barColor = "bg-rose-400";
          } else if (idx === currentIndex) {
            barColor = "bg-indigo-600";
          }

          return (
            <div
              key={item.id}
              className={`h-2 rounded-full transition-all ${barColor}`}
            />
          );
        })}
      </div>

      {/* Card da situação */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-slate-500">
            {session.documentTitle}
          </span>
          {scenario.riskTag && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80">
              {scenario.riskTag}
            </span>
          )}
        </div>

        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {scenario.title}
        </h2>

        <p className="mt-3 text-base leading-relaxed text-slate-700">
          {scenario.situation}
        </p>

        {/* Opções A, B, C */}
        <div className="mt-6 space-y-3">
          {scenario.options.map((option) => {
            const isSelected = currentAnswer?.selectedOptionId === option.id;
            const isCorrectOption = option.id === scenario.correctOptionId;

            let cardStyle =
              "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40";
            let badgeStyle = "bg-slate-100 text-slate-700";

            if (currentAnswer) {
              if (isAdherenceMode) {
                if (isSelected) {
                  if (option.alignment === "alinhado") {
                    cardStyle = "border-emerald-500 bg-emerald-50/70";
                    badgeStyle = "bg-emerald-600 text-white";
                  } else if (option.alignment === "ressalva") {
                    cardStyle = "border-amber-400 bg-amber-50/70";
                    badgeStyle = "bg-amber-500 text-white";
                  } else {
                    cardStyle = "border-rose-400 bg-rose-50/70";
                    badgeStyle = "bg-rose-500 text-white";
                  }
                } else {
                  cardStyle = "border-slate-100 bg-slate-50/60 opacity-55";
                  badgeStyle = "bg-slate-200 text-slate-500";
                }
              } else {
                if (isCorrectOption) {
                  cardStyle = "border-emerald-500 bg-emerald-50/70";
                  badgeStyle = "bg-emerald-600 text-white";
                } else if (isSelected && !isCorrectOption) {
                  cardStyle = "border-rose-400 bg-rose-50/70";
                  badgeStyle = "bg-rose-500 text-white";
                } else {
                  cardStyle = "border-slate-100 bg-slate-50/60 opacity-60";
                  badgeStyle = "bg-slate-200 text-slate-500";
                }
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={Boolean(currentAnswer)}
                onClick={() => onSelectOption(option.id)}
                className={`flex w-full items-start gap-3.5 rounded-xl border-2 p-4 text-left transition ${cardStyle} ${
                  currentAnswer ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${badgeStyle}`}
                >
                  {option.id}
                </span>
                <span className="pt-0.5 text-sm leading-relaxed font-medium text-slate-800 sm:text-base">
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback imediato */}
        {currentAnswer && (() => {
          if (isAdherenceMode) {
            const alignment = currentAnswer.alignment || "ressalva";
            const boxStyle =
              alignment === "alinhado"
                ? "border-emerald-200 bg-emerald-50/80"
                : alignment === "ressalva"
                  ? "border-amber-200 bg-amber-50/80"
                  : "border-rose-200 bg-rose-50/80";
            const titleColor =
              alignment === "alinhado"
                ? "text-emerald-900"
                : alignment === "ressalva"
                  ? "text-amber-900"
                  : "text-rose-900";
            const titleText =
              alignment === "alinhado"
                ? "Ponto alinhado com o seu perfil."
                : alignment === "ressalva"
                  ? "Ponto de atenção: vale revisar ou negociar antes de aceitar."
                  : "Sinal vermelho: esse ponto bate de frente com o que você aceita.";

            return (
              <div className={`mt-6 rounded-xl border p-5 ${boxStyle}`}>
                <div className="flex items-start gap-3">
                  {alignment === "alinhado" ? (
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                  ) : alignment === "ressalva" ? (
                    <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
                  )}
                  <div className="flex-1">
                    <div className={`text-base font-extrabold ${titleColor}`}>
                      {titleText}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                      {scenario.explanation}
                    </p>

                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-xs text-slate-700 ring-1 ring-slate-200/70">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <div>
                        <span className="font-bold text-slate-900">
                          Cláusula no documento:{" "}
                        </span>
                        {scenario.ruleCitation}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    {isLastRound
                      ? "Ver minha aderência final"
                      : "Próximo ponto crítico"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              className={`mt-6 rounded-xl border p-5 ${
                currentAnswer.isCorrect
                  ? "border-emerald-200 bg-emerald-50/80"
                  : "border-rose-200 bg-rose-50/80"
              }`}
            >
              <div className="flex items-start gap-3">
                {currentAnswer.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
                )}
                <div className="flex-1">
                  <div
                    className={`text-base font-extrabold ${
                      currentAnswer.isCorrect
                        ? "text-emerald-900"
                        : "text-rose-900"
                    }`}
                  >
                    {currentAnswer.isCorrect
                      ? "Mandou bem! Decisão alinhada com o documento."
                      : `Escorregou nessa! A opção certa era a ${scenario.correctOptionId}.`}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {scenario.explanation}
                  </p>

                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-xs text-slate-700 ring-1 ring-slate-200/70">
                    <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <span className="font-bold text-slate-900">
                        Regra no documento:{" "}
                      </span>
                      {scenario.ruleCitation}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                  {isLastRound ? "Ver resultado final" : "Próxima situação"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {session.usedFallbackDemo && (
        <p className="mt-4 text-center text-xs text-slate-400">
          Modo demonstração offline ativo para este exemplo pronto.
        </p>
      )}
    </div>
  );
}
