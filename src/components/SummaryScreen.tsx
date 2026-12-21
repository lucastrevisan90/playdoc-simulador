"use client";

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FilePlus2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { GameSession, UserAnswer } from "@/types/game";

interface SummaryScreenProps {
  session: GameSession;
  answers: UserAnswer[];
  onRetryNewQuestions: () => void;
  onStartAnotherDocument: () => void;
}

export function SummaryScreen({
  session,
  answers,
  onRetryNewQuestions,
  onStartAnotherDocument,
}: SummaryScreenProps) {
  const total = session.scenarios.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const score = correctCount * 20;

  const wrongItems = session.scenarios
    .map((scenario) => {
      const answer = answers.find((a) => a.scenarioId === scenario.id);
      return { scenario, answer };
    })
    .filter(({ answer }) => answer && !answer.isCorrect);

  const getScoreFeedback = () => {
    if (correctCount === total) {
      return "Impecável! Você pegou todas as regras do documento de primeira.";
    }
    if (correctCount >= 4) {
      return "Mandou muito bem! Só escapou um detalhe — confira abaixo para não ficar dúvida.";
    }
    if (correctCount >= 2) {
      return "Bom começo! Vale revisar os deslizes abaixo antes de seguir ou assinar.";
    }
    return "Ainda bem que você simulou antes! Esse documento tinha pegadinhas importantes.";
  };

  const renderVerdictBadge = () => {
    if (session.mode !== "aceite" || !session.verdict.recommendation) {
      return null;
    }

    if (session.verdict.recommendation === "recusar") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-800">
          <ShieldAlert className="h-4 w-4" />
          Recomendação: Melhor recusar ou renegociar
        </span>
      );
    }

    if (session.verdict.recommendation === "atencao") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
          <AlertTriangle className="h-4 w-4" />
          Recomendação: Atenção antes de aceitar
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
        <ShieldCheck className="h-4 w-4" />
        Recomendação: Regras razoáveis para aceitar
      </span>
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Nota final */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Trophy className="h-7 w-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {session.documentTitle}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {correctCount} de {total} acertos{" "}
          <span className="text-indigo-600">({score} pts)</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
          {getScoreFeedback()}
        </p>

        {/* Botões de ação */}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetryNewQuestions}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            Tentar de novo (5 perguntas novas)
          </button>
          <button
            type="button"
            onClick={onStartAnotherDocument}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <FilePlus2 className="h-4 w-4" />
            Jogar outro arquivo
          </button>
        </div>
      </section>

      {/* Veredito prático do documento */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-600">
            <Sparkles className="h-3.5 w-3.5" />
            O que este documento diz na prática
          </span>
          {renderVerdictBadge()}
        </div>

        <h2 className="text-lg font-extrabold text-slate-900">
          {session.verdict.headline}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {session.verdict.summary}
        </p>

        {session.verdict.keyPoints.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {session.verdict.keyPoints.map((point, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-sm text-slate-700"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Resumo só do que errou */}
      <section className="mt-6">
        <h2 className="mb-3 text-base font-extrabold text-slate-900">
          {wrongItems.length > 0
            ? `Resumo do que você errou (${wrongItems.length})`
            : "Resumo dos erros"}
        </h2>

        {wrongItems.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-900">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <strong>Zero deslizes!</strong> Você acertou todas as 5 situações
              desta rodada. Se quiser testar outro ângulo do documento, clique
              em <em>Tentar de novo</em>.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {wrongItems.map(({ scenario, answer }) => {
              const selectedOption = scenario.options.find(
                (o) => o.id === answer?.selectedOptionId
              );
              const correctOption = scenario.options.find(
                (o) => o.id === scenario.correctOptionId
              );

              return (
                <article
                  key={scenario.id}
                  className="rounded-2xl border border-rose-200 bg-white p-5 shadow-2xs"
                >
                  <div className="font-bold text-slate-900">
                    {scenario.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {scenario.situation}
                  </p>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="rounded-lg bg-rose-50 px-3 py-2 text-rose-900">
                      <span className="font-bold">Sua escolha ({selectedOption?.id}): </span>
                      {selectedOption?.text}
                    </div>
                    <div className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">
                      <span className="font-bold">Caminho certo ({correctOption?.id}): </span>
                      {correctOption?.text}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {scenario.explanation}
                  </p>

                  <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span>
                      <strong className="text-slate-800">Regra citada:</strong>{" "}
                      {scenario.ruleCitation}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
