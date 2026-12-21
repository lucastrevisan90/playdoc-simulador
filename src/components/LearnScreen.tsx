"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  MessageCircle,
  Pin,
  Play,
  RotateCw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import type { LearnSession, QuizMode } from "@/types/game";

interface LearnScreenProps {
  session: LearnSession;
  onProceedToQuiz: (quizMode: QuizMode) => void;
  onExit: () => void;
}

const FORMAT_LABELS: Record<LearnSession["format"], string> = {
  flashcards: "Cartões Cômicos",
  comics: "História em Quadrinhos",
  myth_truth: "Mito ou Verdade",
  chat_gossip: "Fofoca no Grupo",
};

function getSafeAvatar(rawAvatar: string | undefined, senderName: string): {
  content: string;
  isInitials: boolean;
} {
  const cleaned = (rawAvatar || "").trim();
  const looksLikeUrlOrLongText =
    !cleaned ||
    cleaned.includes("http") ||
    cleaned.includes("/") ||
    cleaned.includes(".") ||
    cleaned.length > 6;

  if (!looksLikeUrlOrLongText) {
    return { content: cleaned, isInitials: false };
  }

  const initials = senderName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return { content: initials || "💬", isInitials: Boolean(initials) };
}

const QUIZ_MODE_LABELS: Record<QuizMode, { label: string; desc: string }> = {
  conhecimento: {
    label: "Testar conhecimento",
    desc: "5 situações práticas sobre os conceitos aprendidos",
  },
  entendimento: {
    label: "Testar se entendi as regras",
    desc: "5 decisões do dia a dia aplicando as regras",
  },
  aceite: {
    label: "Avaliar se vale aceitar",
    desc: "5 pegadinhas + veredito de aceitar ou recusar",
  },
};

export function LearnScreen({
  session,
  onProceedToQuiz,
  onExit,
}: LearnScreenProps) {
  const [selectedQuizMode, setSelectedQuizMode] = useState<QuizMode>(
    session.recommendedNextQuizMode
  );

  // Estado dos Flashcards
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<number[]>([]);

  // Estado dos Quadrinhos
  const [panelIndex, setPanelIndex] = useState(0);
  const [maxPanelSeen, setMaxPanelSeen] = useState(0);

  // Estado do Mito ou Verdade
  const [mythIndex, setMythIndex] = useState(0);
  const [mythAnswers, setMythAnswers] = useState<Record<number, boolean>>({});

  // Estado da Fofoca no Grupo
  const [unlockedBeats, setUnlockedBeats] = useState(1);

  const isCompleted = (() => {
    if (session.format === "flashcards") {
      const total = session.flashcards?.length || 0;
      return total > 0 && (masteredIds.length >= total || cardIndex === total - 1 && isFlipped);
    }
    if (session.format === "comics") {
      const total = session.comicPanels?.length || 0;
      return total > 0 && maxPanelSeen >= total - 1;
    }
    if (session.format === "myth_truth") {
      const total = session.mythTruthCards?.length || 0;
      return total > 0 && Object.keys(mythAnswers).length >= total;
    }
    if (session.format === "chat_gossip") {
      const total = session.chatBeats?.length || 0;
      return total > 0 && unlockedBeats >= total;
    }
    return false;
  })();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Topo */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
        >
          <Home className="h-3.5 w-3.5" />
          Trocar documento
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
          <Sparkles className="h-3.5 w-3.5" />
          Aprender · {FORMAT_LABELS[session.format]}
        </span>
      </div>

      {/* Cabeçalho do aprendizado */}
      <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {session.documentTitle}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          {session.introHeadline}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{session.introSubtitle}</p>

        {session.formatReason && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200/80">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Por que escolhi este formato:</strong>{" "}
              {session.formatReason}
            </span>
          </div>
        )}
      </header>

      {/* 1. CARTÕES CÔMICOS */}
      {session.format === "flashcards" &&
        session.flashcards &&
        session.flashcards.length > 0 && (() => {
          const cards = session.flashcards;
          const card = cards[cardIndex];
          const isMastered = masteredIds.includes(card.id);

          return (
            <section>
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Cartão {cardIndex + 1} de {cards.length}
                </span>
                <span className="text-emerald-600">
                  {masteredIds.length}/{cards.length} dominados
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className={`w-full rounded-2xl border-2 p-6 text-left shadow-sm transition-all sm:p-8 ${
                  isFlipped
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-slate-200 bg-white hover:border-indigo-300"
                }`}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    {card.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    <RotateCw className="h-3.5 w-3.5" />
                    {isFlipped ? "Ver frente" : "Clique para virar"}
                  </span>
                </div>

                {!isFlipped ? (
                  <div className="py-4 text-center">
                    <div className="mb-4 text-5xl">{card.funnyVisualEmoji}</div>
                    <p className="text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
                      {card.frontHook}
                    </p>
                    <p className="mt-4 text-xs font-medium text-slate-400">
                      Toque no cartão para descobrir a resposta real do documento
                    </p>
                  </div>
                ) : (
                  <div className="py-2">
                    <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-indigo-600">
                      Na prática, o documento diz:
                    </div>
                    <p className="text-base leading-relaxed font-medium text-slate-800 sm:text-lg">
                      {card.backTranslation}
                    </p>
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-white p-3 text-xs text-slate-600 ring-1 ring-indigo-100">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <span>
                        <strong className="text-slate-800">Regra real:</strong>{" "}
                        {card.ruleCitation}
                      </span>
                    </div>
                  </div>
                )}
              </button>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={cardIndex === 0}
                  onClick={() => {
                    setCardIndex((i) => Math.max(0, i - 1));
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Anterior
                </button>

                {isFlipped && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isMastered) {
                        setMasteredIds((prev) => [...prev, card.id]);
                      }
                      if (cardIndex < cards.length - 1) {
                        setCardIndex((i) => i + 1);
                        setIsFlipped(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {isMastered ? "Já peguei!" : "Peguei essa!"}
                  </button>
                )}

                <button
                  type="button"
                  disabled={cardIndex === cards.length - 1}
                  onClick={() => {
                    setCardIndex((i) => Math.min(cards.length - 1, i + 1));
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  Próximo
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          );
        })()}

      {/* 2. HISTÓRIA EM QUADRINHOS */}
      {session.format === "comics" &&
        session.comicPanels &&
        session.comicPanels.length > 0 && (() => {
          const panels = session.comicPanels;
          const panel = panels[panelIndex];

          return (
            <section>
              {/* Indicador de quadros */}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Quadro {panelIndex + 1} de {panels.length}
                </span>
                <div className="flex gap-1.5">
                  {panels.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPanelIndex(idx);
                        setMaxPanelSeen((m) => Math.max(m, idx));
                      }}
                      className={`h-2.5 w-8 rounded-full transition ${
                        idx === panelIndex
                          ? "bg-amber-500"
                          : idx <= maxPanelSeen
                            ? "bg-slate-800"
                            : "bg-slate-200"
                      }`}
                      aria-label={`Ir para quadro ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Quadro estilo HQ */}
              <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-amber-50/40 shadow-[5px_5px_0px_#0f172a]">
                {/* Faixa de narrador */}
                <div className="border-b-2 border-slate-900 bg-amber-300 px-5 py-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Cena #{panel.id} · {panel.setting}
                  </div>
                  <div className="text-base font-extrabold text-slate-950">
                    {panel.sceneTitle}
                  </div>
                </div>

                {/* Balões de fala */}
                <div className="space-y-4 p-5 sm:p-6">
                  {/* Personagem Esquerda */}
                  <div className="flex items-start gap-3">
                    {(() => {
                      const av = getSafeAvatar(panel.avatarLeft, panel.speakerLeft);
                      return (
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a] ${
                            av.isInitials ? "text-sm font-black text-indigo-700" : "text-2xl"
                          }`}
                        >
                          {av.content}
                        </div>
                      );
                    })()}
                    <div className="max-w-[85%] rounded-2xl rounded-tl-none border-2 border-slate-900 bg-white px-4 py-3 shadow-[2px_2px_0px_#0f172a]">
                      <div className="text-[11px] font-black uppercase tracking-wide text-indigo-600">
                        {panel.speakerLeft}
                      </div>
                      <p className="mt-0.5 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                        “{panel.lineLeft}”
                      </p>
                    </div>
                  </div>

                  {/* Personagem Direita */}
                  <div className="flex flex-row-reverse items-start gap-3">
                    {(() => {
                      const av = getSafeAvatar(panel.avatarRight, panel.speakerRight);
                      return (
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-900 bg-indigo-100 shadow-[2px_2px_0px_#0f172a] ${
                            av.isInitials ? "text-sm font-black text-emerald-800" : "text-2xl"
                          }`}
                        >
                          {av.content}
                        </div>
                      );
                    })()}
                    <div className="max-w-[85%] rounded-2xl rounded-tr-none border-2 border-slate-900 bg-indigo-50 px-4 py-3 shadow-[2px_2px_0px_#0f172a]">
                      <div className="text-[11px] font-black uppercase tracking-wide text-emerald-700">
                        {panel.speakerRight}
                      </div>
                      <p className="mt-0.5 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                        “{panel.lineRight}”
                      </p>
                    </div>
                  </div>
                </div>

                {/* Moral da regra */}
                <div className="border-t-2 border-slate-900 bg-white px-5 py-4">
                  <div className="text-xs font-black uppercase tracking-wide text-indigo-600">
                    Moral da regra
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {panel.takeaway}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    {panel.ruleCitation}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  disabled={panelIndex === 0}
                  onClick={() => setPanelIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quadro anterior
                </button>
                <button
                  type="button"
                  disabled={panelIndex === panels.length - 1}
                  onClick={() => {
                    const next = Math.min(panels.length - 1, panelIndex + 1);
                    setPanelIndex(next);
                    setMaxPanelSeen((m) => Math.max(m, next));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  Próximo quadro
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          );
        })()}

      {/* 3. MITO OU VERDADE */}
      {session.format === "myth_truth" &&
        session.mythTruthCards &&
        session.mythTruthCards.length > 0 && (() => {
          const cards = session.mythTruthCards;
          const card = cards[mythIndex];
          const userPick = mythAnswers[card.id];
          const hasAnswered = userPick !== undefined;
          const gotItRight = hasAnswered && userPick === card.isTrue;

          return (
            <section>
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Carta {mythIndex + 1} de {cards.length}
                </span>
                <span>
                  {Object.keys(mythAnswers).length}/{cards.length} reveladas
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                  Será que o documento diz isso mesmo?
                </span>

                <p className="mt-4 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">
                  “{card.statement}”
                </p>

                {!hasAnswered ? (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMythAnswers((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 py-4 text-base font-extrabold text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      É VERDADE
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setMythAnswers((prev) => ({
                          ...prev,
                          [card.id]: false,
                        }))
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-rose-50 py-4 text-base font-extrabold text-rose-800 transition hover:border-rose-500 hover:bg-rose-100"
                    >
                      <XCircle className="h-5 w-5" />
                      É MITO / PEGADINHA
                    </button>
                  </div>
                ) : (
                  <div
                    className={`mt-6 rounded-xl border p-5 ${
                      gotItRight
                        ? "border-emerald-200 bg-emerald-50/80"
                        : "border-amber-200 bg-amber-50/80"
                    }`}
                  >
                    <div className="text-base font-extrabold text-slate-900">
                      {gotItRight ? "Acertou na mosca! 🎯 " : "Quase! 😄 "}
                      Na verdade, isso é{" "}
                      <span
                        className={
                          card.isTrue ? "text-emerald-700" : "text-rose-700"
                        }
                      >
                        {card.isTrue ? "VERDADE" : "MITO"}
                      </span>
                      !
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {card.funnyReaction}
                    </p>
                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-xs text-slate-600">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <span>
                        <strong className="text-slate-800">No documento:</strong>{" "}
                        {card.ruleCitation}
                      </span>
                    </div>

                    {mythIndex < cards.length - 1 && (
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setMythIndex((i) => i + 1)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                        >
                          Próxima carta
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })()}

      {/* 4. FOFOCA NO GRUPO (5ª OPÇÃO SUPER ENGRAÇADA!) */}
      {session.format === "chat_gossip" &&
        session.chatBeats &&
        session.chatBeats.length > 0 && (() => {
          const beats = session.chatBeats;
          const visibleBeats = beats.slice(0, unlockedBeats);
          const hasMore = unlockedBeats < beats.length;
          const currentBeat = visibleBeats[visibleBeats.length - 1];

          return (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              {/* Cabeçalho do grupo de mensagens */}
              <div className="flex items-center justify-between bg-emerald-700 px-5 py-3.5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-lg">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">
                      {session.groupName || "☕ Café da Firma"}
                    </div>
                    <div className="text-[11px] text-emerald-100">
                      online · fofocando sobre o documento ({unlockedBeats}/
                      {beats.length})
                    </div>
                  </div>
                </div>
              </div>

              {/* Mensagens */}
              <div className="space-y-6 p-4 sm:p-6">
                {visibleBeats.map((beat) => (
                  <div key={beat.id} className="space-y-2.5">
                    {beat.messages.map((msg, mIdx) => {
                      const av = getSafeAvatar(msg.avatar, msg.sender);
                      return (
                        <div key={mIdx} className="flex items-start gap-2.5">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-2xs ring-1 ring-slate-200 ${
                              av.isInitials
                                ? "text-xs font-extrabold text-emerald-700"
                                : "text-lg"
                            }`}
                          >
                            {av.content}
                          </div>
                          <div
                            className={`max-w-[85%] rounded-2xl rounded-tl-none px-4 py-2.5 shadow-2xs ${
                              msg.isHighlight
                                ? "border border-amber-300 bg-amber-50"
                                : "bg-white"
                            }`}
                          >
                            <div className="text-xs font-extrabold text-emerald-700">
                              {msg.sender}
                            </div>
                            <p className="mt-0.5 text-sm leading-relaxed text-slate-800">
                              {msg.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {/* Recado fixado com a regra real */}
                    <div className="ml-11 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs text-emerald-950">
                      <div className="flex items-center gap-1.5 font-extrabold text-emerald-800">
                        <Pin className="h-3.5 w-3.5" />
                        Recado fixado: {beat.pinnedRuleTitle}
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {beat.pinnedRuleText}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Fonte no documento: {beat.ruleCitation}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Botão de reação do usuário para liberar a próxima fofoca */}
                {hasMore && currentBeat && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setUnlockedBeats((n) => n + 1)}
                      className="inline-flex items-center gap-2 rounded-2xl rounded-br-none bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      {currentBeat.userReactionPrompt}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </section>
          );
        })()}

      {/* PONTE DIRETA PARA O TESTE (REAPROVEITANDO O MESMO PDF/TEXTO!) */}
      <section
        className={`mt-8 rounded-2xl border-2 p-6 transition ${
          isCompleted
            ? "border-indigo-500 bg-indigo-50/70 shadow-sm"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`rounded-xl p-2.5 ${
              isCompleted
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-slate-900">
              {isCompleted
                ? "Conteúdo absorvido! Bora testar o que você aprendeu?"
                : "Já quer testar o que aprendeu até aqui?"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Não precisa subir o arquivo de novo — já estamos com{" "}
              <strong>{session.documentTitle}</strong> pronto aqui. Escolha o
              tipo de teste e jogue as 5 situações práticas:
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {(["conhecimento", "entendimento", "aceite"] as QuizMode[]).map(
                (qMode) => {
                  const active = selectedQuizMode === qMode;
                  return (
                    <button
                      key={qMode}
                      type="button"
                      onClick={() => setSelectedQuizMode(qMode)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-indigo-600 bg-white ring-2 ring-indigo-200"
                          : "border-slate-200 bg-white/70 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900">
                        {QUIZ_MODE_LABELS[qMode].label}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                        {QUIZ_MODE_LABELS[qMode].desc}
                      </div>
                    </button>
                  );
                }
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onProceedToQuiz(selectedQuizMode)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700"
              >
                <Play className="h-4 w-4 fill-current" />
                Agora testar o que aprendi (5 situações)
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
