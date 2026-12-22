"use client";

import { useEffect, useState } from "react";
import { GameScreen } from "@/components/GameScreen";
import { LearnScreen } from "@/components/LearnScreen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SummaryScreen } from "@/components/SummaryScreen";
import { UploadScreen } from "@/components/UploadScreen";
import type {
  Difficulty,
  ExampleDocument,
  GameMode,
  GameSession,
  LearnFormatChoice,
  LearnSession,
  LocalHistoryItem,
  OptionId,
  QuizMode,
  UserAnswer,
} from "@/types/game";

const HISTORY_STORAGE_KEY = "playdoc_history_v1";

type Screen = "upload" | "loading" | "learn" | "game" | "summary";

interface ActiveSource {
  text: string;
  title: string;
  exampleId?: string;
}

export default function HomePage() {
  const [screen, setScreen] = useState<Screen>("upload");
  const [mode, setMode] = useState<GameMode>("aprender");
  const [activeQuizMode, setActiveQuizMode] = useState<QuizMode>("entendimento");
  const [learnFormat, setLearnFormat] = useState<LearnFormatChoice>("auto");
  const [difficulty, setDifficulty] = useState<Difficulty>("leve");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeSource, setActiveSource] = useState<ActiveSource | null>(null);
  const [loadingTitle, setLoadingTitle] = useState("");
  const [loadingMode, setLoadingMode] = useState<GameMode>("aprender");
  const [isRetryLoading, setIsRetryLoading] = useState(false);

  const [learnSession, setLearnSession] = useState<LearnSession | null>(null);
  const [session, setSession] = useState<GameSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [seenTitles, setSeenTitles] = useState<string[]>([]);
  const [history, setHistory] = useState<LocalHistoryItem[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      // Ignora se localStorage estiver bloqueado
    }
  }, []);

  const saveHistoryEntry = (entry: LocalHistoryItem) => {
    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, 10);
      try {
        window.localStorage.setItem(
          HISTORY_STORAGE_KEY,
          JSON.stringify(updated)
        );
      } catch {
        // Ignora erro de quota
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignora
    }
  };

  const generateLearning = async (
    source: ActiveSource,
    chosenFormat: LearnFormatChoice
  ) => {
    setErrorMessage(null);
    setLoadingTitle(source.title);
    setLoadingMode("aprender");
    setIsRetryLoading(false);
    setScreen("loading");

    try {
      const response = await fetch("/api/learn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: source.text,
          documentTitle: source.title,
          formatChoice: chosenFormat,
          exampleId: source.exampleId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data?.error ||
            "Não foi possível preparar o modo de aprendizado agora. Tente novamente."
        );
        setScreen("upload");
        return;
      }

      setActiveSource(source);
      setLearnSession(data as LearnSession);
      setScreen("learn");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMessage(
        "Falha de conexão com o servidor. Verifique se o aplicativo está rodando e tente novamente."
      );
      setScreen("upload");
    }
  };

  const generateGame = async (
    source: ActiveSource,
    targetMode: QuizMode,
    targetDifficulty: Difficulty,
    nextAttempt: number,
    previousTitles: string[]
  ) => {
    setErrorMessage(null);
    setLoadingTitle(source.title);
    setLoadingMode(targetMode);
    setActiveQuizMode(targetMode);
    setIsRetryLoading(nextAttempt > 1);
    setScreen("loading");

    const startedAt = Date.now();

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: source.text,
          documentTitle: source.title,
          mode: targetMode,
          difficulty: targetDifficulty,
          exampleId: source.exampleId,
          attemptNumber: nextAttempt,
          previousTitles,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data?.error ||
            "Não foi possível gerar as situações agora. Tente novamente."
        );
        setScreen("upload");
        return;
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed < 700) {
        await new Promise((resolve) => setTimeout(resolve, 700 - elapsed));
      }

      const generatedSession = data as GameSession;
      setActiveSource(source);
      setSession(generatedSession);
      setCurrentIndex(0);
      setAnswers([]);
      setAttemptNumber(nextAttempt);
      setSeenTitles((prev) => [
        ...prev,
        ...generatedSession.scenarios.map((s) => s.title),
      ]);
      setScreen("game");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMessage(
        "Falha de conexão com o servidor. Verifique se o aplicativo está rodando e tente novamente."
      );
      setScreen("upload");
    }
  };

  const dispatchStart = async (source: ActiveSource) => {
    setSeenTitles([]);
    if (mode === "aprender") {
      await generateLearning(source, learnFormat);
    } else {
      await generateGame(source, mode, difficulty, 1, []);
    }
  };

  const handleStartFromPdf = async (file: File) => {
    setErrorMessage(null);
    setLoadingTitle(file.name.replace(/\.pdf$/i, ""));
    setLoadingMode(mode);
    setIsRetryLoading(false);
    setScreen("loading");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const extractRes = await fetch("/api/extract-pdf", {
        method: "POST",
        body: formData,
      });

      const extractData = await extractRes.json();

      if (!extractRes.ok) {
        setErrorMessage(
          extractData?.error || "Não foi possível ler este PDF."
        );
        setScreen("upload");
        return;
      }

      await dispatchStart({
        text: extractData.text,
        title: extractData.fileName || "Seu PDF",
      });
    } catch {
      setErrorMessage(
        "Não conseguimos enviar o PDF. Tente novamente ou cole o texto manualmente."
      );
      setScreen("upload");
    }
  };

  const handleStartFromText = async (text: string, title: string) => {
    await dispatchStart({ text, title });
  };

  const handleStartFromUrl = async (url: string) => {
    setErrorMessage(null);
    setLoadingTitle(url);
    setLoadingMode(mode);
    setIsRetryLoading(false);
    setScreen("loading");

    try {
      const extractRes = await fetch("/api/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const extractData = await extractRes.json();

      if (!extractRes.ok) {
        setErrorMessage(
          extractData?.error || "Não foi possível ler esse link."
        );
        setScreen("upload");
        return;
      }

      await dispatchStart({
        text: extractData.text,
        title: extractData.title || url,
      });
    } catch {
      setErrorMessage(
        "Não conseguimos ler esse link agora. Tente copiar o conteúdo e usar a aba 'Colar texto'."
      );
      setScreen("upload");
    }
  };

  const handleStartFromExample = async (example: ExampleDocument) => {
    await dispatchStart({
      text: example.sourceText,
      title: example.title,
      exampleId: example.id,
    });
  };

  // Ponte direta: reaproveita automaticamente o mesmo documento já carregado!
  const handleProceedFromLearnToQuiz = async (chosenQuizMode: QuizMode) => {
    if (!activeSource) return;
    setSeenTitles([]);
    await generateGame(activeSource, chosenQuizMode, difficulty, 1, []);
  };

  const handleSelectOption = (optionId: OptionId) => {
    if (!session) return;
    const currentScenario = session.scenarios[currentIndex];
    if (answers.some((a) => a.scenarioId === currentScenario.id)) return;

    const selectedOption = currentScenario.options.find(
      (o) => o.id === optionId
    );
    const isCorrect = optionId === currentScenario.correctOptionId;
    const alignment =
      selectedOption?.alignment ??
      (isCorrect ? "alinhado" : "incompativel");

    setAnswers((prev) => [
      ...prev,
      {
        scenarioId: currentScenario.id,
        selectedOptionId: optionId,
        isCorrect,
        alignment,
      },
    ]);
  };

  const handleNextScenario = () => {
    if (!session) return;
    if (currentIndex < session.scenarios.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const scoreLabel =
        session.mode === "aceite"
          ? `${Math.round(
              answers.reduce(
                (acc, a) =>
                  acc +
                  (a.alignment === "alinhado"
                    ? 100
                    : a.alignment === "ressalva"
                      ? 50
                      : 0),
                0
              ) / Math.max(1, answers.length)
            )}% de aderência`
          : `${answers.filter((a) => a.isCorrect).length}/${session.scenarios.length} acertos`;

      saveHistoryEntry({
        id: `${Date.now()}`,
        documentTitle: session.documentTitle,
        mode: session.mode,
        dateIso: new Date().toISOString(),
        scoreLabel,
        verdictSummary: session.verdict.headline,
      });

      setScreen("summary");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleRetryNewQuestions = async () => {
    if (!activeSource) return;
    await generateGame(
      activeSource,
      activeQuizMode,
      difficulty,
      attemptNumber + 1,
      seenTitles
    );
  };

  const handleStartAnotherDocument = () => {
    setLearnSession(null);
    setSession(null);
    setActiveSource(null);
    setAnswers([]);
    setCurrentIndex(0);
    setAttemptNumber(1);
    setSeenTitles([]);
    setErrorMessage(null);
    setScreen("upload");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {screen === "upload" && (
        <UploadScreen
          mode={mode}
          learnFormat={learnFormat}
          difficulty={difficulty}
          onModeChange={setMode}
          onLearnFormatChange={setLearnFormat}
          onDifficultyChange={setDifficulty}
          onStartFromText={handleStartFromText}
          onStartFromPdf={handleStartFromPdf}
          onStartFromUrl={handleStartFromUrl}
          onStartFromExample={handleStartFromExample}
          errorMessage={errorMessage}
          onClearError={() => setErrorMessage(null)}
          history={history}
          onClearHistory={handleClearHistory}
        />
      )}

      {screen === "loading" && (
        <LoadingScreen
          documentTitle={loadingTitle}
          mode={loadingMode}
          isRetry={isRetryLoading}
        />
      )}

      {screen === "learn" && learnSession && (
        <LearnScreen
          session={learnSession}
          onProceedToQuiz={handleProceedFromLearnToQuiz}
          onExit={handleStartAnotherDocument}
        />
      )}

      {screen === "game" && session && (
        <GameScreen
          session={session}
          currentIndex={currentIndex}
          answers={answers}
          onSelectOption={handleSelectOption}
          onNext={handleNextScenario}
          onExit={handleStartAnotherDocument}
        />
      )}

      {screen === "summary" && session && (
        <SummaryScreen
          session={session}
          answers={answers}
          onRetryNewQuestions={handleRetryNewQuestions}
          onStartAnotherDocument={handleStartAnotherDocument}
        />
      )}
    </main>
  );
}
