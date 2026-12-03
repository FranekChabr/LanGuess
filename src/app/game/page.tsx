'use client';

import { Suspense, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AVAILABLE_LANGUAGES } from '@/lib/languages';
import { TileWall } from '@/components/TileWall';

interface Language {
  code: string;
  name: string;
  nameEn: string;
}

interface QuestionData {
  id?: number;
  sentence: string;
  options: Language[];
  correctLanguageCode: string;
  correctLanguageName: string;
}

interface RoundData {
  targetLanguage: string;
  sentence: string;
  userAnswer: string;
  isCorrect: boolean;
  timeTaken: number;
}

interface GameState {
  currentQuestion: number;
  totalQuestions: number;
  score: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'intermediate' | 'expert';
  correctAnswers: number;
  rounds: RoundData[];
}

type GamePhase = 'playing' | 'transition' | 'summary';

const QUESTIONS_PER_DIFFICULTY = {
  easy: 8,
  medium: 12,
  hard: 15,
  intermediate: 10,
  expert: 12,
};

const POINTS_PER_ANSWER = {
  easy: 10,
  medium: 10,
  hard: 10,
  intermediate: 20,
  expert: 40,
};

const WRONG_ANSWER_MESSAGES = [
  (lang: string) => `CO?! Przecież każdy wie, że to ${lang}...`,
  (lang: string) => `Blisko, ale to był ${lang}!`,
  (lang: string) => `Serio? To przecież klasyczny ${lang}!`,
  (lang: string) => `Tym razem nie weszło, to był ${lang}.`,
  (lang: string) => `Nie tym razem, chodziło o ${lang}.`,
  (lang: string) => `No prawie... tylko że to był ${lang}.`,
];

function GameContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();

  const levelParam = searchParams.get('level') as GameState['difficulty'] | null;
  const initialLevel =
    levelParam && ['easy', 'medium', 'hard', 'intermediate', 'expert'].includes(levelParam)
      ? levelParam
      : 'easy';

  const [gamePhase, setGamePhase] = useState<GamePhase>('playing');
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 1,
    totalQuestions: QUESTIONS_PER_DIFFICULTY[initialLevel],
    score: 0,
    difficulty: initialLevel,
    correctAnswers: 0,
    rounds: [],
  });

  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [wrongMessage, setWrongMessage] = useState('');
  const [questionKey, setQuestionKey] = useState(0);

  const [timeLeft, setTimeLeft] = useState(12);
  const totalTime = 12;
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [usedLanguages, setUsedLanguages] = useState<string[]>([]);

  // Expert mode text input state
  const [expertInput, setExpertInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const clickAudioRef = useRef<HTMLAudioElement | null>(null);
  const winAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playWrongSound = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;

      const playTone = (startFreq: number, endFreq: number, start: number, duration: number, peak: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, start);
        osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      };

      // Soft two-note cartoon/fairytale "boop-boop"
      playTone(392, 330, now, 0.12, 0.14);
      playTone(311, 247, now + 0.11, 0.24, 0.12);
    } catch {
      // ignore audio context errors
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      clickAudioRef.current = new Audio('/game_click.mp3');
      clickAudioRef.current.preload = 'auto';
      winAudioRef.current = new Audio('/game_won.mp3');
      winAudioRef.current.preload = 'auto';
    }
  }, []);

  const filteredLanguages = useMemo(() => {
    if (!expertInput.trim()) return [];
    const searchTerm = expertInput.toLowerCase().trim();
    return AVAILABLE_LANGUAGES.filter(
      (lang) =>
        lang.nameEn.toLowerCase().startsWith(searchTerm) ||
        lang.name.toLowerCase().startsWith(searchTerm)
    ).slice(0, 6);
  }, [expertInput]);

  const fetchQuestion = useCallback(
    async (overrideUsedLanguages?: string[]) => {
      setLoading(true);
      setSelectedAnswer(null);
      setShowResult(false);
      setWrongMessage('');
      setTimeLeft(12);
      setStartTime(Date.now());
      setQuestionKey((prev) => prev + 1);
      setExpertInput('');
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);

      try {
        let savedIds: number[] = [];
        try {
          const stored = localStorage.getItem('languess_used_sentences');
          if (stored) savedIds = JSON.parse(stored);
        } catch {
          // ignore localStorage errors
        }

        const langsToExclude = overrideUsedLanguages ?? usedLanguages;
        const excludedLanguagesParam =
          langsToExclude.length > 0
            ? `&excludedLanguages=${langsToExclude.join(',')}`
            : '';
        const excludedIdsParam =
          savedIds.length > 0 ? `&excludedSentenceIds=${savedIds.join(',')}` : '';

        const response = await fetch(
          `/api/game/question?level=${gameState.difficulty}${excludedLanguagesParam}${excludedIdsParam}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch question');
        }
        const data: QuestionData = await response.json();
        setQuestion(data);

        if (data.correctLanguageCode) {
          setUsedLanguages((prev) => [...prev, data.correctLanguageCode]);
        }

        if (data.id) {
          try {
            let usedIds: number[] = [];
            const stored = localStorage.getItem('languess_used_sentences');
            if (stored) usedIds = JSON.parse(stored);

            if (usedIds.length > 200) usedIds.shift();
            usedIds.push(data.id);
            localStorage.setItem('languess_used_sentences', JSON.stringify(usedIds));
          } catch {
            // ignore localStorage errors
          }
        }
      } catch (error) {
        console.error('Error fetching question:', error);
        setQuestion({
          sentence: 'Error loading question. Please try again.',
          options: [],
          correctLanguageCode: '',
          correctLanguageName: '',
        });
      } finally {
        setLoading(false);
      }
    },
    [gameState.difficulty, usedLanguages]
  );

  useEffect(() => {
    fetchQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loading || showResult || gamePhase !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, showResult, gamePhase]);

  useEffect(() => {
    if (timeLeft === 0 && !showResult && !loading && gamePhase === 'playing') {
      handleTimeout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, showResult, loading, gamePhase]);

  useEffect(() => {
    if (gamePhase === 'summary' && gameState.correctAnswers >= 7) {
      if (winAudioRef.current) {
        winAudioRef.current.currentTime = 0;
        winAudioRef.current.play().catch((e) => console.error('Audio play failed:', e));
      }
    }
  }, [gamePhase, gameState.correctAnswers]);

  const saveScore = async (finalState: GameState) => {
    if (!session?.user?.id) {
      return;
    }

    try {
      await fetch('/api/game/save-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          difficulty: finalState.difficulty,
          totalScore: finalState.score,
          questionsCount: finalState.totalQuestions,
          rounds: finalState.rounds,
        }),
      });
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const moveToNextQuestion = useCallback(
    (latestState?: GameState) => {
      const stateToCheck = latestState ?? gameState;
      if (stateToCheck.currentQuestion >= stateToCheck.totalQuestions) {
        setGamePhase('summary');
        saveScore(stateToCheck);
        return;
      }

      setGamePhase('transition');
      setTimeout(() => {
        setGameState((prev) => ({
          ...prev,
          currentQuestion: prev.currentQuestion + 1,
        }));
        setGamePhase('playing');
        fetchQuestion();
      }, 450);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gameState, fetchQuestion]
  );

  const pickWrongMessage = (langName: string) => {
    const fn =
      WRONG_ANSWER_MESSAGES[Math.floor(Math.random() * WRONG_ANSWER_MESSAGES.length)];
    return fn(langName);
  };

  const handleTimeout = () => {
    if (!question) return;
    const timeTaken = (Date.now() - startTime) / 1000;
    setShowResult(true);
    setIsCorrect(false);
    setWrongMessage(pickWrongMessage(question.correctLanguageName));
    playWrongSound();

    const updatedState: GameState = {
      ...gameState,
      rounds: [
        ...gameState.rounds,
        {
          targetLanguage: question.correctLanguageCode,
          sentence: question.sentence,
          userAnswer: '',
          isCorrect: false,
          timeTaken,
        },
      ],
    };
    setGameState(updatedState);
  };

  const handleAnswerClick = (languageCode: string) => {
    if (showResult || !question) return;

    const timeTaken = (Date.now() - startTime) / 1000;
    setSelectedAnswer(languageCode);
    setShowResult(true);

    const correct = languageCode === question.correctLanguageCode;
    if (correct && clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch((e) => console.error('Audio play failed:', e));
    }
    setIsCorrect(correct);
    if (!correct) {
      setWrongMessage(pickWrongMessage(question.correctLanguageName));
      playWrongSound();
    }

    const scoreToAdd = correct ? POINTS_PER_ANSWER[gameState.difficulty] : 0;
    const updatedState: GameState = {
      ...gameState,
      score: gameState.score + scoreToAdd,
      correctAnswers: gameState.correctAnswers + (correct ? 1 : 0),
      rounds: [
        ...gameState.rounds,
        {
          targetLanguage: question.correctLanguageCode,
          sentence: question.sentence,
          userAnswer: languageCode,
          isCorrect: correct,
          timeTaken,
        },
      ],
    };
    setGameState(updatedState);
  };

  const handleExpertSubmit = (selectedLanguage?: Language) => {
    if (showResult || !question) return;

    const languageToSubmit = selectedLanguage || filteredLanguages[0];
    if (!languageToSubmit) return;

    const languageCode = languageToSubmit.code;
    const timeTaken = (Date.now() - startTime) / 1000;

    setExpertInput(languageToSubmit.name);
    setSelectedAnswer(languageCode);
    setShowResult(true);
    setShowSuggestions(false);

    const correct = languageCode === question.correctLanguageCode;
    if (correct && clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch((e) => console.error('Audio play failed:', e));
    }
    setIsCorrect(correct);
    if (!correct) {
      setWrongMessage(pickWrongMessage(question.correctLanguageName));
      playWrongSound();
    }

    const scoreToAdd = correct ? POINTS_PER_ANSWER[gameState.difficulty] : 0;
    const updatedState: GameState = {
      ...gameState,
      score: gameState.score + scoreToAdd,
      correctAnswers: gameState.correctAnswers + (correct ? 1 : 0),
      rounds: [
        ...gameState.rounds,
        {
          targetLanguage: question.correctLanguageCode,
          sentence: question.sentence,
          userAnswer: languageCode,
          isCorrect: correct,
          timeTaken,
        },
      ],
    };
    setGameState(updatedState);
  };

  const handleExpertKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || filteredLanguages.length === 0) {
      if (e.key === 'Enter' && filteredLanguages.length > 0) {
        e.preventDefault();
        handleExpertSubmit();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestionIndex((prev) =>
          prev < filteredLanguages.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedSuggestionIndex >= 0) {
          handleExpertSubmit(filteredLanguages[selectedSuggestionIndex]);
        } else if (filteredLanguages.length > 0) {
          handleExpertSubmit(filteredLanguages[0]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        break;
    }
  };

  const timeColor = timeLeft > 7 ? '#8CC63F' : timeLeft > 3 ? '#F2B01E' : '#E2573A';
  const timePercentage = showResult ? 0 : (timeLeft / totalTime) * 100;
  const accuracy =
    gameState.rounds.length > 0
      ? Math.round((gameState.correctAnswers / gameState.rounds.length) * 100)
      : 0;
  const averageTime =
    gameState.rounds.length > 0
      ? (
          gameState.rounds.reduce((sum, round) => sum + round.timeTaken, 0) /
          gameState.rounds.length
        ).toFixed(1)
      : '0.0';

  const TopBand = (
    <div
      className="relative h-[205px] sm:h-[270px] overflow-hidden flex-none"
      style={{ background: 'linear-gradient(160deg, #3A5A1E 0%, #233812 100%)' }}
    >
      <TileWall
        columns={12}
        count={36}
        step={3}
        offset={2}
        fontSizeClass="text-[40px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(25,38,12,0.82) 0%, rgba(25,38,12,0.55) 100%)',
        }}
      />

      <div className="relative z-10 flex gap-2 sm:gap-3 items-center justify-between px-4 py-4 sm:px-10 sm:py-7">
        <Link
          href="/home"
          className="inline-flex items-center gap-2 h-[38px] px-3.5 text-[13px] sm:h-[46px] sm:px-5 sm:text-[15px] rounded-full border-2 border-[#F5F9EE]/55 text-[#F5F9EE] font-bold hover:bg-white/10 transition-colors shrink-0"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F5F9EE"
            strokeWidth="2.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          Wyjdź
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <img
            src="/redesign/logo.png"
            alt="LanGuess Logo"
            className="w-8 h-8 sm:w-[46px] sm:h-[46px] block object-contain"
          />
          <span className="hidden sm:inline font-display font-extrabold text-[24px] tracking-[-0.02em] text-[#F5F9EE]">
            LanGuess
          </span>
        </div>

        <div className="inline-flex items-center h-[38px] px-3.5 text-[13px] sm:h-[46px] sm:px-[22px] sm:text-[15px] rounded-full bg-[#F5F9EE] text-[#1F2E10] font-bold shrink-0">
          {gamePhase === 'summary'
            ? 'Podsumowanie'
            : `Zdanie ${gameState.currentQuestion} / ${gameState.totalQuestions}`}
        </div>
      </div>

      {/* Progress dashes */}
      <div
        aria-hidden="true"
        className="relative z-10 flex justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 mt-1"
      >
        {Array.from({ length: gameState.totalQuestions }, (_, i) => {
          const active =
            gamePhase === 'summary' ? true : i < gameState.currentQuestion;
          return (
            <span
              key={i}
              className={`w-16 max-w-[64px] h-2 rounded-full transition-colors ${
                active ? 'bg-[#8CC63F]' : 'bg-[#F5F9EE]/28'
              }`}
            />
          );
        })}
      </div>
    </div>
  );

  if (gamePhase === 'summary') {
    return (
      <div className="min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10] flex flex-col">
        {TopBand}

        <div className="w-full max-w-[780px] -mt-[82px] sm:-mt-[104px] mx-auto px-3 sm:px-6 pb-10 sm:pb-14 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="p-5 sm:p-10 rounded-[26px] sm:rounded-[34px] bg-white shadow-[0_30px_80px_rgba(31,46,16,0.18)] border border-[#E4EDD5] flex flex-col gap-5 sm:gap-7"
          >
            <div className="text-center">
              <div className="w-[72px] h-[72px] mx-auto mb-4 rounded-[22px] bg-[#8CC63F] flex items-center justify-center">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1F2E10"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <h1 className="m-0 font-display font-extrabold text-3xl sm:text-[42px] tracking-[-0.025em] text-[#1F2E10]">
                Gra zakończona
              </h1>
              <p className="mt-2 mb-0 text-[17px] text-[#4B6A28] font-medium">
                {accuracy >= 80
                  ? 'Doskonały wynik!'
                  : accuracy >= 50
                    ? 'Dobry wynik!'
                    : 'Spróbuj ponownie!'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-[#EEF7DD] border border-[#D9EBB8] rounded-[22px] p-5 text-center">
                <div className="font-display font-extrabold text-4xl text-[#1F2E10]">
                  {gameState.score}
                </div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#4B6A28] mt-1">
                  Punkty
                </div>
              </div>
              <div className="bg-[#EEF7DD] border border-[#D9EBB8] rounded-[22px] p-5 text-center">
                <div className="font-display font-extrabold text-4xl text-[#1F2E10]">
                  {averageTime}s
                </div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#4B6A28] mt-1">
                  Śr. czas
                </div>
              </div>
              <div className="bg-[#EEF7DD] border border-[#D9EBB8] rounded-[22px] p-5 text-center col-span-2 sm:col-span-1">
                <div className="font-display font-extrabold text-4xl text-[#1F2E10]">
                  {gameState.correctAnswers}/{gameState.totalQuestions}
                </div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#4B6A28] mt-1">
                  Poprawne
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-bold text-[#2C4417] mb-2">
                <span>Trafność</span>
                <span>{accuracy}%</span>
              </div>
              <div className="h-3.5 bg-[#E8F0DA] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${accuracy}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor:
                      accuracy >= 80 ? '#8CC63F' : accuracy >= 50 ? '#F2B01E' : '#E2573A',
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5">
              <button
                type="button"
                onClick={() => {
                  setGameState({
                    currentQuestion: 1,
                    totalQuestions: QUESTIONS_PER_DIFFICULTY[initialLevel],
                    score: 0,
                    difficulty: initialLevel,
                    correctAnswers: 0,
                    rounds: [],
                  });
                  setUsedLanguages([]);
                  setGamePhase('playing');
                  fetchQuestion([]);
                }}
                className="flex-1 h-[58px] rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[17px] font-bold shadow-[0_12px_28px_rgba(31,46,16,0.25)] hover:bg-[#2C4417] transition-colors cursor-pointer"
              >
                Zagraj ponownie
              </button>
              <Link
                href="/home"
                className="flex-1 h-[58px] rounded-full border-2 border-[#1F2E10] text-[#1F2E10] text-[17px] font-bold flex items-center justify-center hover:bg-[#E4F2CC]/60 transition-colors"
              >
                Menu główne
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10] flex flex-col">
      {TopBand}

      {/* QUESTION CARD */}
      <div className="w-full max-w-[960px] -mt-[82px] sm:-mt-[104px] mx-auto px-3 sm:px-6 pb-10 sm:pb-14 relative z-10">
        <AnimatePresence mode="wait">
          {gamePhase === 'transition' ? (
            <motion.div
              key="transition"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-16 rounded-[26px] sm:rounded-[34px] bg-white shadow-[0_30px_80px_rgba(31,46,16,0.18)] border border-[#E4EDD5] flex items-center justify-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 border-4 border-[#8CC63F] border-t-transparent rounded-full"
              />
            </motion.div>
          ) : (
            <motion.div
              key={questionKey}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="p-4 sm:p-8 rounded-[26px] sm:rounded-[34px] bg-white shadow-[0_30px_80px_rgba(31,46,16,0.18)] border border-[#E4EDD5] flex flex-col gap-4 sm:gap-5"
            >
              {/* Score + Timer row */}
              <div className="flex flex-nowrap sm:flex-wrap gap-2.5 sm:gap-4 items-center">
                <div className="flex items-center gap-2.5 sm:gap-3 py-2 pl-2.5 pr-3.5 sm:py-2.5 sm:pl-3 sm:pr-5 rounded-[16px] sm:rounded-[20px] bg-[#EEF7DD] border border-[#D9EBB8] shrink-0">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#8CC63F] flex items-center justify-center shrink-0">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="#1F2E10"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.14em] text-[#4B6A28]">
                      WYNIK
                    </div>
                    <div className="font-display font-extrabold text-[20px] sm:text-[26px] leading-none mt-0.5">
                      {gameState.score}
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 sm:flex-[1_1_280px] relative h-[48px] sm:h-[56px] rounded-full bg-[#E8F0DA] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      showResult ? '' : 'transition-all duration-1000 ease-linear'
                    }`}
                    style={{
                      width: `${timePercentage}%`,
                      backgroundColor: timeColor,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center gap-1.5 sm:gap-2 font-extrabold text-[15px] sm:text-[17px] text-[#1F2E10]">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1F2E10"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="13" r="8" />
                      <path d="M12 9v4l2.5 2M9 2h6" />
                    </svg>
                    {showResult ? '0' : timeLeft} s
                  </div>
                </div>
              </div>

              <div className="text-center text-[12px] sm:text-[13px] font-bold tracking-[0.2em] text-[#4B6A28] mt-1 sm:mt-3">
                JAKI TO JĘZYK?
              </div>

              {loading ? (
                <div className="text-center py-8 sm:py-10 text-xl sm:text-2xl font-bold text-[#4B6A28]/60 animate-pulse">
                  Ładowanie...
                </div>
              ) : (
                <div
                  dir="auto"
                  className="text-center font-scripts font-bold text-[24px] sm:text-[42px] leading-[1.45] sm:leading-[1.55] text-[#1F2E10] py-2 px-1 pb-3 sm:py-3 sm:px-2 sm:pb-5"
                >
                  {question?.sentence}
                </div>
              )}

              {/* Expert Mode Text Input */}
              {gameState.difficulty === 'expert' ? (
                <div className="relative">
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={expertInput}
                      onChange={(e) => {
                        setExpertInput(e.target.value);
                        setShowSuggestions(true);
                        setSelectedSuggestionIndex(-1);
                      }}
                      onKeyDown={handleExpertKeyDown}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => {
                        setTimeout(() => setShowSuggestions(false), 200);
                      }}
                      disabled={showResult}
                      placeholder="Wpisz nazwę języka..."
                      autoComplete="off"
                      className={`w-full h-[64px] px-6 pr-14 text-[19px] font-bold rounded-[20px] border-2 transition-all outline-none ${
                        showResult
                          ? isCorrect
                            ? 'bg-[#8CC63F] border-[#6FA32A] text-[#1F2E10]'
                            : 'bg-[#FDE8E1] border-[#E2573A] text-[#7A2410]'
                          : 'bg-[#FAFCF6] border-[#DDE8CC] text-[#1F2E10] placeholder:text-[#5F7547] focus:border-[#4B6A28] focus:ring-[3px] focus:ring-[#8CC63F]'
                      }`}
                    />
                    <div className="absolute right-5 top-1/2 -translate-y-1/2">
                      {showResult ? (
                        isCorrect ? (
                          <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#1F2E10"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        ) : (
                          <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#B83A1B"
                            strokeWidth="3"
                            strokeLinecap="round"
                          >
                            <path d="M6 6l12 12M18 6L6 18" />
                          </svg>
                        )
                      ) : (
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#4B6A28"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="11" cy="11" r="7" />
                          <path d="M21 21l-4.35-4.35" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {showSuggestions && filteredLanguages.length > 0 && !showResult && (
                    <div
                      ref={suggestionsRef}
                      className="absolute z-50 w-full mt-2 bg-white rounded-[22px] shadow-[0_20px_50px_rgba(31,46,16,0.18)] border border-[#E4EDD5] overflow-hidden"
                    >
                      {filteredLanguages.map((lang, index) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleExpertSubmit(lang)}
                          className={`w-full px-6 py-3.5 text-left flex items-center justify-between font-bold text-[17px] transition-colors cursor-pointer ${
                            selectedSuggestionIndex === index
                              ? 'bg-[#8CC63F] text-[#1F2E10]'
                              : 'hover:bg-[#F5F9EE] text-[#1F2E10]'
                          }`}
                        >
                          <span>{lang.name}</span>
                          <span className="text-xs font-semibold text-[#4B6A28]">
                            {lang.nameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  {question?.options.map((option, index) => {
                    const isRight = showResult && option.code === question.correctLanguageCode;
                    const isWrongPick =
                      showResult && option.code === selectedAnswer && !isCorrect;
                    const dimmed = showResult && !isRight && !isWrongPick;

                    let cardClasses =
                      'bg-[#F5F9EE] border-[#DDE8CC] text-[#1F2E10] hover:border-[#8CC63F]';
                    let tileClasses = 'bg-[#E4F2CC] text-[#2C4417]';

                    if (isRight) {
                      cardClasses = 'bg-[#8CC63F] border-[#6FA32A] text-[#1F2E10]';
                      tileClasses = 'bg-[#1F2E10] text-[#8CC63F]';
                    } else if (isWrongPick) {
                      cardClasses = 'bg-[#FDE8E1] border-[#E2573A] text-[#7A2410]';
                      tileClasses = 'bg-[#B83A1B] text-white';
                    }

                    return (
                      <button
                        key={option.code}
                        type="button"
                        disabled={showResult}
                        onClick={() => handleAnswerClick(option.code)}
                        className={`flex items-center gap-3.5 sm:gap-4 w-full min-h-[62px] sm:min-h-[80px] px-4 sm:px-[22px] rounded-[18px] sm:rounded-[22px] text-left border-2 text-[17px] sm:text-[21px] font-bold transition-all cursor-pointer disabled:cursor-default ${cardClasses} ${
                          dimmed ? 'opacity-55' : 'opacity-100'
                        }`}
                      >
                        <span
                          className={`flex-none w-9 h-9 sm:w-[42px] sm:h-[42px] rounded-[11px] sm:rounded-[13px] text-[15px] sm:text-[17px] font-extrabold flex items-center justify-center ${tileClasses}`}
                        >
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1">{option.name}</span>
                        {isRight && (
                          <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#1F2E10"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        )}
                        {isWrongPick && (
                          <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#B83A1B"
                            strokeWidth="3"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M6 6l12 12M18 6L6 18" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Feedback banner */}
              {showResult && question && (
                <div
                  className={`flex flex-col sm:flex-row gap-3 sm:gap-3.5 items-stretch sm:items-center justify-between text-center sm:text-left px-4 py-3.5 sm:px-5 sm:py-4 rounded-[18px] sm:rounded-[20px] ${
                    isCorrect
                      ? 'bg-[#E4F2CC] text-[#2C4417]'
                      : 'bg-[#FDE8E1] text-[#7A2410]'
                  }`}
                >
                  <div className="font-bold text-[15px] sm:text-[17px]">
                    {isCorrect
                      ? `Dobrze! To był ${question.correctLanguageName}. +${POINTS_PER_ANSWER[gameState.difficulty]} pkt`
                      : wrongMessage}
                  </div>
                  <button
                    type="button"
                    onClick={() => moveToNextQuestion()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-11 sm:h-12 px-6 rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[15px] sm:text-[16px] font-bold hover:bg-[#2C4417] transition-colors cursor-pointer shrink-0"
                  >
                    {gameState.currentQuestion >= gameState.totalQuestions
                      ? 'Zobacz wynik'
                      : 'Następne zdanie'}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F9EE]" />}>
      <GameContent />
    </Suspense>
  );
}
