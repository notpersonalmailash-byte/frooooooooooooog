import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Check,
  Trophy,
  RotateCw,
  BookOpen,
  ArrowRight,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MistakeRecord } from '../types';
import { soundEngine } from '../utils/soundEngine';
import {
  DrillCard,
  STAGE_ORDER,
  STAGE_REQUIRED_REPS,
  advanceMistakeRecord,
  formatReviewTiming,
  getDueReviewWords,
  getTopBigram,
  getTopSlip,
  getUpcomingReviews,
  hydrateMistakeRecords,
  pickNextDrillCard,
  recordMistakeEntry,
} from '../utils/mistakeEngine';

interface DrillModeProps {
  mistakePool: string[];
  setMistakePool: React.Dispatch<React.SetStateAction<string[]>>;
  mistakeRecords: Record<string, MistakeRecord>;
  setMistakeRecords: React.Dispatch<React.SetStateAction<Record<string, MistakeRecord>>>;
  onExit: () => void;
  onWordMastered?: (word: string) => void;
}

const STAGE_SHORT_LABELS: Record<'ISOLATE' | 'NEIGHBORS' | 'CONTEXT', string> = {
  ISOLATE: '1. Isolate',
  NEIGHBORS: '2. Neighbors',
  CONTEXT: '3. Context',
};

const RESEARCH_PRINCIPLES = [
  {
    title: 'Bigram isolation',
    body: 'Most typos happen on a specific 2-letter transition. Highlighting it lets you retrain the exact finger move instead of guessing.',
  },
  {
    title: 'Interleaved order',
    body: 'Repeating one word back-to-back builds a temporary rhythm trance. Shuffling words and neighbors forces real motor planning.',
  },
  {
    title: 'Slow down for accuracy',
    body: 'Typing a word wrong at speed reinforces the error. Deliberate, error-free reps overwrite the faulty muscle memory.',
  },
  {
    title: 'Spaced retrieval',
    body: 'Mastered words return at expanding intervals (1, 3, 7, 14 days) so corrections stick across future sessions.',
  },
];

const getHighlightRanges = (text: string, targetWord: string, bigram: string | null): Set<number> => {
  const indices = new Set<number>();
  if (!bigram || bigram.length < 2) return indices;

  const lowerText = text.toLowerCase();
  const lowerBigram = bigram.toLowerCase();
  const lowerTarget = targetWord.toLowerCase();

  // Prefer highlighting inside the target word when drilling a multi-word context phrase
  const words = lowerText.split(' ');
  let offset = 0;
  for (const w of words) {
    if (w === lowerTarget || words.length === 1) {
      const idx = w.indexOf(lowerBigram);
      if (idx !== -1) {
        for (let i = 0; i < lowerBigram.length; i += 1) {
          indices.add(offset + idx + i);
        }
      }
    }
    offset += w.length + 1;
  }

  return indices;
};

const DrillMode: React.FC<DrillModeProps> = ({
  mistakePool,
  setMistakePool,
  mistakeRecords,
  setMistakeRecords,
  onExit,
  onWordMastered,
}) => {
  const [card, setCard] = useState<DrillCard | null>(null);
  const [input, setInput] = useState('');
  const [slipFeedback, setSlipFeedback] = useState<{ expected: string; typed: string } | null>(null);
  const [statusFlash, setStatusFlash] = useState<'IDLE' | 'CLEAN' | 'ERROR'>('IDLE');
  const [lastClearedWord, setLastClearedWord] = useState<string | null>(null);
  const [reviewModeActive, setReviewModeActive] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const [sessionCleanReps, setSessionCleanReps] = useState(0);

  const lastTargetRef = useRef<string | null>(null);
  const lastPromptRef = useRef<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnButtonRef = useRef<HTMLButtonElement>(null);
  const reviewButtonRef = useRef<HTMLButtonElement>(null);

  // Ensure every word in mistakePool has a hydrated MistakeRecord
  useEffect(() => {
    setMistakeRecords((prev) => hydrateMistakeRecords(mistakePool, prev));
  }, [mistakePool, setMistakeRecords]);

  const dueReviews = useMemo(() => getDueReviewWords(mistakeRecords), [mistakeRecords]);
  const upcomingReviews = useMemo(() => getUpcomingReviews(mistakeRecords), [mistakeRecords]);

  const activeWordList = useMemo(() => {
    if (mistakePool.length > 0) return mistakePool;
    if (reviewModeActive) return dueReviews.map((r) => r.word);
    return [];
  }, [mistakePool, reviewModeActive, dueReviews]);

  const loadNextCard = useCallback(
    (
      wordsOverride?: string[],
      recordsOverride?: Record<string, MistakeRecord>,
      isReview?: boolean,
      forcedWord?: string
    ) => {
      const pool = wordsOverride ?? activeWordList;
      const records = recordsOverride ?? mistakeRecords;
      const usingReview = isReview ?? (mistakePool.length === 0 && reviewModeActive);

      if (pool.length === 0) {
        setCard(null);
        setInput('');
        return;
      }

      const nextCard = pickNextDrillCard(
        forcedWord ? [forcedWord] : pool,
        records,
        forcedWord ? null : lastTargetRef.current,
        forcedWord ? null : lastPromptRef.current,
        usingReview
      );

      if (nextCard) {
        lastTargetRef.current = nextCard.targetWord;
        lastPromptRef.current = nextCard.promptText;
      }

      setCard(nextCard);
      setInput('');
      setStatusFlash('IDLE');
      setSlipFeedback(null);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    },
    [activeWordList, mistakeRecords, mistakePool.length, reviewModeActive]
  );

  // Spawn initial card whenever entering drill with pending words or when pool becomes non-empty
  useEffect(() => {
    if (!card && activeWordList.length > 0) {
      loadNextCard();
    } else if (card && !reviewModeActive && mistakePool.length > 0 && !mistakePool.includes(card.targetWord)) {
      loadNextCard();
    } else if (card && mistakePool.length === 0 && !reviewModeActive) {
      setCard(null);
    }
  }, [card, activeWordList.length, mistakePool, reviewModeActive, loadNextCard]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const isCompletionScreen = mistakePool.length === 0 && !reviewModeActive;

  // Focus Return to Quotes automatically when entering the completion screen
  useEffect(() => {
    if (!isCompletionScreen) return;
    const focusTimer = window.setTimeout(() => {
      returnButtonRef.current?.focus();
    }, 0);

    const handleCompletionKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const returnBtn = returnButtonRef.current;
        const reviewBtn = reviewButtonRef.current;
        if (!returnBtn) return;

        const active = document.activeElement;
        const onCompletionControl =
          active === returnBtn || active === reviewBtn;
        const onBody = !active || active === document.body;

        if (!onCompletionControl && !onBody) return;

        e.preventDefault();
        if (reviewBtn && active === returnBtn) {
          reviewBtn.focus();
        } else {
          returnBtn.focus();
        }
      }
    };

    window.addEventListener('keydown', handleCompletionKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleCompletionKeyDown);
    };
  }, [isCompletionScreen]);

  const completeCardCleanly = useCallback(
    (completedCard: DrillCard) => {
      soundEngine.playSuccess();
      setStatusFlash('CLEAN');
      setSlipFeedback(null);
      setSessionCleanReps((n) => n + 1);

      const wasTargetWord = !completedCard.isNeighborWarmup;
      const { nextRecords, masteredNow } = advanceMistakeRecord(
        mistakeRecords,
        completedCard.targetWord,
        wasTargetWord
      );

      setMistakeRecords(nextRecords);

      let nextPool = mistakePool;
      if (masteredNow) {
        setLastClearedWord(completedCard.targetWord);
        nextPool = mistakePool.filter((w) => w !== completedCard.targetWord);
        setMistakePool(nextPool);
        onWordMastered?.(completedCard.targetWord);
      } else {
        setLastClearedWord(null);
      }

      const nextReviewList =
        nextPool.length > 0
          ? nextPool
          : reviewModeActive
            ? getDueReviewWords(nextRecords).map((r) => r.word)
            : [];

      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        if (nextPool.length === 0 && nextReviewList.length === 0) {
          setReviewModeActive(false);
          setCard(null);
          setInput('');
          setStatusFlash('IDLE');
        } else {
          loadNextCard(nextReviewList, nextRecords, nextPool.length === 0 && reviewModeActive);
        }
      }, 220);
    },
    [mistakeRecords, mistakePool, reviewModeActive, setMistakeRecords, setMistakePool, loadNextCard, onWordMastered]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!card || statusFlash === 'CLEAN') return;

    const rawVal = e.target.value;
    const expected = card.promptText;

    // Allow finishing cleanly with a trailing space once the prompt matches
    if (rawVal === `${expected} `) {
      completeCardCleanly(card);
      return;
    }

    if (rawVal.length > 0 && !expected.startsWith(rawVal)) {
      const mistakeIdx = rawVal.length - 1;
      const expectedChar = expected[mistakeIdx] || ' ';
      const typedChar = rawVal[mistakeIdx] || '';

      soundEngine.playError();
      setStatusFlash('ERROR');
      setSlipFeedback({ expected: expectedChar, typed: typedChar });
      setInput('');

      // Log exact slip pair & weak bigram without losing stage progress in-drill
      const offsetInWord = card.isNeighborWarmup
        ? undefined
        : (() => {
            const wordStart = expected.lastIndexOf(' ', mistakeIdx) + 1;
            const currentWord = expected.slice(wordStart, expected.indexOf(' ', mistakeIdx) === -1 ? expected.length : expected.indexOf(' ', mistakeIdx));
            if (currentWord !== card.targetWord) return undefined;
            return Math.max(0, mistakeIdx - wordStart);
          })();

      setMistakeRecords((prev) =>
        recordMistakeEntry(
          prev,
          card.targetWord,
          expectedChar,
          typedChar,
          offsetInWord,
          { resetStage: false }
        )
      );
      return;
    }

    if (rawVal.length > input.length) {
      soundEngine.playKeypress();
    }

    setStatusFlash('IDLE');
    setInput(rawVal);

    if (rawVal === expected) {
      completeCardCleanly(card);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (card) loadNextCard();
    } else if (e.key === 'Enter' && card && input === card.promptText) {
      e.preventDefault();
      completeCardCleanly(card);
    }
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const activeRecord = card ? mistakeRecords[card.targetWord] : undefined;
  const activeTopSlip = getTopSlip(activeRecord);
  const activeBigram = card?.highlightBigram ?? getTopBigram(activeRecord);
  const highlightSet = useMemo(
    () => (card ? getHighlightRanges(card.promptText, card.highlightWord, activeBigram) : new Set<number>()),
    [card, activeBigram]
  );

  // Empty state when all evolution-blocking mistakes are cleared and not actively reviewing
  if (isCompletionScreen) {
    return (
      <div className="w-full max-w-xl mx-auto pb-6">
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-frog-50 text-frog-600 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-stone-800 tracking-tight">No mistakes left</h2>
          <p className="text-stone-500 text-sm mt-2 max-w-sm mx-auto">
            {lastClearedWord
              ? `Cleared "${lastClearedWord}" through all three stages and scheduled it for spaced review.`
              : 'Every word in your mistake log has been cleared. Your evolution progress is unlocked.'}
          </p>

          {(dueReviews.length > 0 || upcomingReviews.length > 0) && (
            <div className="mt-6 pt-5 border-t border-stone-100 text-left">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-3">
                <span className="font-semibold text-stone-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  Spaced review schedule
                </span>
                <span className="font-mono tabular-nums">
                  {dueReviews.length} due · {upcomingReviews.length} scheduled
                </span>
              </div>
              <div className="divide-y divide-stone-100">
                {[...dueReviews, ...upcomingReviews].slice(0, 5).map((item) => (
                  <div key={item.word} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-mono font-semibold text-stone-700">{item.word}</span>
                    <span className="text-xs text-stone-500 font-mono tabular-nums">
                      {formatReviewTiming(item.nextReviewAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {dueReviews.length > 0 && (
              <button
                ref={reviewButtonRef}
                type="button"
                onClick={() => {
                  setReviewModeActive(true);
                  loadNextCard(dueReviews.map((r) => r.word), mistakeRecords, true);
                }}
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2"
              >
                Practice due reviews ({dueReviews.length})
              </button>
            )}
            <button
              ref={returnButtonRef}
              type="button"
              autoFocus
              onClick={onExit}
              className="px-6 py-2.5 bg-frog-500 hover:bg-frog-600 text-white font-semibold text-sm rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-600 focus:ring-offset-2"
            >
              Return to Quotes <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-stone-400 mt-3">Press Enter or Space to return to Quotes</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto pb-6 space-y-4">
      {/* Compact Header & Live Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-xl font-bold text-stone-800 tracking-tight">Mistake Lab</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-0.5 tabular-nums">
            <span className="font-semibold text-red-600">
              {mistakePool.length} mistake{mistakePool.length !== 1 ? 's' : ''} left to solve
            </span>
            <span aria-hidden="true">·</span>
            <span>{sessionCleanReps} clean rep{sessionCleanReps !== 1 ? 's' : ''} this session</span>
            {upcomingReviews.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{upcomingReviews.length} scheduled for review</span>
              </>
            )}
          </div>
        </div>

        <button
          onClick={() => setShowMethod((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-800 bg-white border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Why this works
          {showMethod ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible Research Principles Panel */}
      {showMethod && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          {RESEARCH_PRINCIPLES.map((item) => (
            <div key={item.title}>
              <h3 className="text-xs font-bold text-stone-800">{item.title}</h3>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      )}

      {/* Primary Interactive Typing Stage */}
      <div
        onClick={focusInput}
        className={`bg-white rounded-3xl border shadow-sm px-6 py-7 sm:px-10 sm:py-8 cursor-text transition-colors duration-150 ${
          statusFlash === 'CLEAN'
            ? 'border-frog-400'
            : statusFlash === 'ERROR'
              ? 'border-red-300'
              : 'border-stone-200'
        }`}
      >
        {/* Stage Step Indicator */}
        {card && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-4 text-xs">
              {STAGE_ORDER.map((stageKey, idx) => {
                const activeIdx = STAGE_ORDER.indexOf(card.stage);
                const isDone = idx < activeIdx;
                const isCurrent = idx === activeIdx;
                return (
                  <div
                    key={stageKey}
                    className={`flex items-center gap-1.5 whitespace-nowrap ${
                      isCurrent
                        ? 'text-stone-900 font-bold'
                        : isDone
                          ? 'text-frog-600 font-semibold'
                          : 'text-stone-400'
                    }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5" />}
                    <span>{STAGE_SHORT_LABELS[stageKey]}</span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                loadNextCard();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Skip to another word (Tab)"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Next word
            </button>
          </div>
        )}

        {/* Contextual Cue Line */}
        {card && (
          <div className="text-center mb-2">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-stone-700">{card.stageLabel}</span>
              {activeBigram && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Focus bigram:{' '}
                    <strong className="font-mono text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-2">
                      {activeBigram}
                    </strong>
                  </span>
                </>
              )}
              {activeTopSlip && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Top slip: {activeTopSlip.expected} → {activeTopSlip.typed}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Large Character-by-Character Target Display */}
        {card && (
          <div className="relative my-6 text-center select-none">
            <div className="font-mono text-3xl sm:text-4xl md:text-5xl font-bold tracking-wide leading-relaxed flex flex-wrap items-center justify-center">
              {card.promptText.split('').map((char, idx) => {
                const isTyped = idx < input.length;
                const isCurrent = idx === input.length;
                const isBigramChar = highlightSet.has(idx);

                let colorClass = 'text-stone-300';
                if (isTyped) colorClass = 'text-frog-600';
                else if (isBigramChar) colorClass = 'text-stone-800';
                else colorClass = 'text-stone-400';

                const isSpace = char === ' ';

                return (
                  <span
                    key={idx}
                    className={`relative inline-block transition-colors duration-100 ${colorClass} ${
                      isBigramChar && !isTyped ? 'border-b-[3px] border-amber-500' : ''
                    } ${isCurrent && statusFlash !== 'CLEAN' ? 'bg-frog-50 rounded-sm' : ''} ${
                      isSpace ? 'min-w-[0.6ch]' : ''
                    }`}
                  >
                    {isSpace ? '\u00A0' : char}
                    {isCurrent && statusFlash !== 'CLEAN' && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 right-0 h-[2px] bg-frog-500"
                      />
                    )}
                  </span>
                );
              })}
            </div>

            <input
              ref={inputRef}
              autoFocus
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Type the highlighted word or phrase"
              className="mt-6 w-full max-w-md text-center text-xl font-mono font-semibold bg-stone-50 border border-stone-200 focus:border-frog-500 focus:ring-2 focus:ring-frog-100 rounded-xl py-2.5 px-4 text-stone-800 outline-none transition-all"
              placeholder={card.promptText.includes(' ') ? 'Type the phrase...' : 'Type calmly and accurately...'}
            />
          </div>
        )}

        {/* Calm Feedback Line (Dual-Coded with Icon + Text) */}
        <div className="min-h-[24px] flex items-center justify-center text-xs">
          {statusFlash === 'ERROR' && slipFeedback ? (
            <span className="inline-flex items-center gap-1.5 text-red-600 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Slow down — expected{' '}
              <span className="font-mono px-1 bg-red-50 rounded">
                {slipFeedback.expected === ' ' ? 'space' : slipFeedback.expected}
              </span>
              , hit{' '}
              <span className="font-mono px-1 bg-red-50 rounded">
                {slipFeedback.typed === ' ' ? 'space' : slipFeedback.typed}
              </span>
            </span>
          ) : statusFlash === 'CLEAN' ? (
            <span className="inline-flex items-center gap-1.5 text-frog-600 font-semibold">
              <Check className="w-4 h-4 shrink-0" />
              {lastClearedWord && card?.targetWord === lastClearedWord
                ? `Mastered "${lastClearedWord}" — scheduled for spaced review`
                : 'Clean rep logged — shifting to next item'}
            </span>
          ) : (
            <span className="text-stone-500">{card?.tip}</span>
          )}
        </div>

        {/* Current Stage Rep Progress */}
        {card && activeRecord && (
          <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>
              Word: <strong className="font-mono text-stone-700">{card.targetWord}</strong>
            </span>
            <div className="flex items-center gap-2 tabular-nums">
              <span>
                Stage progress:{' '}
                <strong className="font-mono text-stone-700">
                  {activeRecord.stage === 'MASTERED'
                    ? 'Review'
                    : `${activeRecord.stageProgress}/${STAGE_REQUIRED_REPS[activeRecord.stage]}`}
                </strong>
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline text-stone-400">Tab to interleave</span>
            </div>
          </div>
        )}
      </div>

      {/* Hairline-Divided Mistake Queue & Diagnostics */}
      {mistakePool.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 px-5 py-4">
          <div className="flex items-center justify-between text-xs text-stone-500 pb-2 border-b border-stone-100">
            <span className="font-semibold text-stone-700">Active mistake queue</span>
            <span className="tabular-nums">Click a word to focus</span>
          </div>
          <div className="divide-y divide-stone-100 max-h-40 overflow-y-auto custom-scrollbar">
            {mistakePool.map((word) => {
              const rec = mistakeRecords[word];
              const isSelected = card?.targetWord === word;
              const topSlip = getTopSlip(rec);
              const bigram = getTopBigram(rec);
              const stageLabel =
                !rec || rec.stage === 'ISOLATE'
                  ? '1/3 Isolate'
                  : rec.stage === 'NEIGHBORS'
                    ? '2/3 Neighbors'
                    : rec.stage === 'CONTEXT'
                      ? '3/3 Context'
                      : 'Mastered';

              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => loadNextCard(mistakePool, mistakeRecords, false, word)}
                  className={`w-full flex items-center justify-between gap-4 py-2 px-2 text-left transition-colors rounded-lg ${
                    isSelected ? 'bg-frog-50/70' : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-semibold text-sm text-stone-800 truncate">
                      {word}
                    </span>
                    {bigram && (
                      <span className="text-xs text-amber-700 font-mono whitespace-nowrap">
                        {bigram}
                      </span>
                    )}
                    {topSlip && (
                      <span className="text-xs text-stone-400 font-mono whitespace-nowrap hidden sm:inline">
                        {topSlip.expected}→{topSlip.typed}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-stone-500 font-mono tabular-nums shrink-0">
                    <span>{rec ? `${rec.mistakeCount}x` : '1x'}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isSelected ? 'text-frog-700 font-semibold font-sans' : 'font-sans'}>
                      {stageLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DrillMode;
