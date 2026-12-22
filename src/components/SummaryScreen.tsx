"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FilePlus2,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { AdherenceLevel, GameSession, UserAnswer } from "@/types/game";

interface SummaryScreenProps {
  session: GameSession;
  answers: UserAnswer[];
  onRetryNewQuestions: () => void;
  onStartAnotherDocument: () => void;
}

function getAlignmentScore(alignment?: AdherenceLevel): number {
  if (alignment === "alinhado") return 100;
  if (alignment === "ressalva") return 50;
  return 0;
}

export function SummaryScreen({
  session,
  answers,
  onRetryNewQuestions,
  onStartAnotherDocument,
}: SummaryScreenProps) {
  const [copied, setCopied] = useState(false);
  const isAdherenceMode = session.mode === "aceite";
  const total = session.scenarios.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const score = correctCount * 20;

  // Cálculos de aderência para o modo "Avaliar se vale aceitar"
  const adherencePercent =
    answers.length > 0
      ? Math.round(
          answers.reduce((acc, a) => acc + getAlignmentScore(a.alignment), 0) /
            answers.length
        )
      : 0;
  const incompatibleCount = answers.filter(
    (a) => a.alignment === "incompativel"
  ).length;
  const caveatCount = answers.filter((a) => a.alignment === "ressalva").length;

  const conflictItems = session.scenarios
    .map((scenario) => {
      const answer = answers.find((a) => a.scenarioId === scenario.id);
      return { scenario, answer };
    })
    .filter(
      ({ answer }) =>
        answer &&
        (answer.alignment === "incompativel" || answer.alignment === "ressalva")
    );

  const wrongItems = session.scenarios
    .map((scenario) => {
      const answer = answers.find((a) => a.scenarioId === scenario.id);
      return { scenario, answer };
    })
    .filter(({ answer }) => answer && !answer.isCorrect);

  const getAdherenceVerdict = () => {
    if (adherencePercent >= 80 && incompatibleCount === 0) {
      return {
        label: "Você parece estar alinhado com a proposta",
        subtitle:
          "Suas respostas combinam com a maioria dos pontos críticos deste documento. Ainda assim, vale dar uma última olhada no resumo abaixo antes de confirmar.",
        badgeClass: "bg-emerald-100 text-emerald-800",
        icon: ShieldCheck,
      };
    }
    if (adherencePercent >= 50 && incompatibleCount <= 1) {
      return {
        label: "Atenção: vale negociar ou revisar antes de aceitar",
        subtitle:
          "Algumas condições importantes acenderam sinal amarelo ou vermelho para o que você espera. Confira os pontos abaixo antes de assinar.",
        badgeClass: "bg-amber-100 text-amber-800",
        icon: AlertTriangle,
      };
    }
    return {
      label: "Não recomendo aceitar do jeito que está",
      subtitle:
        "Vários pontos críticos deste documento batem de frente com o que você considera aceitável. Melhor recusar ou pedir alterações antes de assinar.",
      badgeClass: "bg-rose-100 text-rose-800",
      icon: ShieldAlert,
    };
  };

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

  const adherenceSummary = getAdherenceVerdict();
  const AdherenceIcon = adherenceSummary.icon;

  const buildShareText = () => {
    const appUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://playdoc-simulador.vercel.app";

    if (isAdherenceMode) {
      const alerts =
        session.verdict.notRecommendedIf &&
        session.verdict.notRecommendedIf.length > 0
          ? `\n\nPontos de atenção:\n${session.verdict.notRecommendedIf
              .map((item) => `- ${item}`)
              .join("\n")}`
          : "";

      return `Análise no PlayDoc — ${session.documentTitle}\nResultado: ${adherencePercent}% de aderência (${adherenceSummary.label}).\nResumo: ${session.verdict.headline}${alerts}\n\nTeste também: ${appUrl}`;
    }

    return `Simulação no PlayDoc — ${session.documentTitle}\nResultado: ${correctCount}/${total} acertos (${score} pts).\nResumo: ${session.verdict.headline}\n\nTeste também: ${appUrl}`;
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(buildShareText());
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent(
      `Resumo PlayDoc: ${session.documentTitle}`
    );
    const body = encodeURIComponent(buildShareText());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignora se o navegador bloquear área de transferência
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Resultado Principal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          {isAdherenceMode ? (
            <AdherenceIcon className="h-7 w-7" />
          ) : (
            <Trophy className="h-7 w-7" />
          )}
        </div>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {session.documentTitle}
        </p>

        {isAdherenceMode ? (
          <>
            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold ${adherenceSummary.badgeClass}`}
              >
                <AdherenceIcon className="h-4 w-4" />
                {adherenceSummary.label}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {adherencePercent}% de aderência
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
              {adherenceSummary.subtitle}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                {total - incompatibleCount - caveatCount} alinhados
              </span>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                {caveatCount} com ressalva
              </span>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-rose-700">
                {incompatibleCount} incompatíveis
              </span>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {correctCount} de {total} acertos{" "}
              <span className="text-indigo-600">({score} pts)</span>
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
              {getScoreFeedback()}
            </p>
          </>
        )}

        {/* Botões de ação */}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetryNewQuestions}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            {isAdherenceMode
              ? "Avaliar outros 5 pontos"
              : "Tentar de novo (5 perguntas novas)"}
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

        {/* Compartilhar resultado (WhatsApp, E-mail, Copiar) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-slate-100 pt-4">
          <span className="mr-1 text-xs font-semibold text-slate-400">
            Compartilhar resumo:
          </span>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={handleShareEmail}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Mail className="h-3.5 w-3.5" />
            E-mail
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar texto
              </>
            )}
          </button>
        </div>
      </section>

      {/* Bloco "Não recomendo se..." (exclusivo do modo Avaliar aceite) */}
      {isAdherenceMode &&
        session.verdict.notRecommendedIf &&
        session.verdict.notRecommendedIf.length > 0 && (
          <section className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/70 p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-rose-800">
              <ShieldAlert className="h-4 w-4" />
              Quando NÃO vale a pena assinar este documento
            </div>
            <ul className="space-y-2.5">
              {session.verdict.notRecommendedIf.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm font-medium text-rose-950"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

      {/* Veredito prático do documento */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-600">
            <Sparkles className="h-3.5 w-3.5" />
            O que este documento diz na prática
          </span>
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

      {/* Modo Aceite: pontos de conflito / ressalva | Outros modos: resumo só dos erros */}
      {isAdherenceMode ? (
        <section className="mt-6">
          <h2 className="mb-3 text-base font-extrabold text-slate-900">
            {conflictItems.length > 0
              ? `Pontos que pedem atenção ou conflitam com você (${conflictItems.length})`
              : "Pontos de atenção"}
          </h2>

          {conflictItems.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-900">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <strong>Nenhum conflito encontrado!</strong> Você demonstrou
                estar de acordo com todos os 5 pontos críticos avaliados.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {conflictItems.map(({ scenario, answer }) => {
                const selectedOption = scenario.options.find(
                  (o) => o.id === answer?.selectedOptionId
                );
                const isIncompatible = answer?.alignment === "incompativel";

                return (
                  <article
                    key={scenario.id}
                    className={`rounded-2xl border bg-white p-5 shadow-2xs ${
                      isIncompatible ? "border-rose-200" : "border-amber-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-slate-900">
                        {scenario.title}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          isIncompatible
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isIncompatible ? "Incompatível" : "Ressalva"}
                      </span>
                    </div>

                    <div
                      className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                        isIncompatible
                          ? "bg-rose-50 text-rose-900"
                          : "bg-amber-50 text-amber-900"
                      }`}
                    >
                      <span className="font-bold">Sua posição: </span>
                      {selectedOption?.text}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {scenario.explanation}
                    </p>

                    <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span>
                        <strong className="text-slate-800">
                          Cláusula citada:
                        </strong>{" "}
                        {scenario.ruleCitation}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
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
                <strong>Zero deslizes!</strong> Você acertou todas as 5
                situações desta rodada. Se quiser testar outro ângulo do
                documento, clique em <em>Tentar de novo</em>.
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
                        <span className="font-bold">
                          Sua escolha ({selectedOption?.id}):{" "}
                        </span>
                        {selectedOption?.text}
                      </div>
                      <div className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">
                        <span className="font-bold">
                          Caminho certo ({correctOption?.id}):{" "}
                        </span>
                        {correctOption?.text}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {scenario.explanation}
                    </p>

                    <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span>
                        <strong className="text-slate-800">
                          Regra citada:
                        </strong>{" "}
                        {scenario.ruleCitation}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
