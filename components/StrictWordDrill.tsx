import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, Check } from 'lucide-react';
import { WordDrill } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface StrictWordDrillProps {
  drill: WordDrill;
  onUpdate: (next: WordDrill) => void;
  onComplete: () => void;
}

export const StrictWordDrill: React.FC<StrictWordDrillProps> = ({
  drill,
  onUpdate,
  onComplete,
}) => {
  const [typed, setTyped] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastRepOk, setLastRepOk] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const target = drill.word.toLowerCase();
  const isWordReady = typed.toLowerCase() === target;
  const progressPct = Math.min(100, Math.round((drill.currentCount / drill.requiredCount) * 100));

  useEffect(() => {
    inputRef.current?.focus();
  }, [drill.word]);

  useEffect(() => {
    if (!lastRepOk) return;
    const t = window.setTimeout(() => setLastRepOk(false), 380);
    return () => window.clearTimeout(t);
  }, [lastRepOk]);

  const getWordSizeClass = () => {
    if (target.length <= 7) return 'text-4xl sm:text-5xl';
    if (target.length <= 12) return 'text-3xl sm:text-4xl';
    return 'text-2xl sm:text-3xl';
  };

  const resetWithError = (message: string) => {
    soundEngine.playError();
    setErrorMsg(message);
    setTyped('');
    setLastRepOk(false);
    onUpdate({ ...drill, currentCount: 0 });
  };

  const submitRep = () => {
    const clean = typed.trim().toLowerCase();
    if (clean === target) {
      setErrorMsg(null);
      setTyped('');
      const nextCount = drill.currentCount + 1;
      if (nextCount >= drill.requiredCount) {
        soundEngine.playSuccess();
        onComplete();
      } else {
        soundEngine.playSuccess();
        setLastRepOk(true);
        onUpdate({ ...drill, currentCount: nextCount });
      }
    } else {
      resetWithError(`Expected "${target}", got "${clean || '(blank)'}". Count reset to 0.`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Submit on Space
    if (raw.endsWith(' ')) {
      submitRep();
      return;
    }

    const next = raw.toLowerCase();
    if (next.length === 0) {
      setTyped('');
      return;
    }

    if (!target.startsWith(next)) {
      const idx = next.length - 1;
      const expectedChar = target[idx] ?? 'Space';
      const typedChar = next[idx];
      resetWithError(`Typed "${typedChar}", expected "${expectedChar}". Count reset to 0.`);
      return;
    }

    setErrorMsg(null);
    setTyped(next);
    soundEngine.playKeypress();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (typed.length > 0) {
        submitRep();
      }
    }
  };

  return (
    <div
      className="w-full max-w-xl mx-auto bg-white rounded-3xl border border-red-200 shadow-xl p-6 sm:p-8 text-center animate-in zoom-in-95 duration-200 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-3 border border-red-100">
          <ShieldAlert className="w-6 h-6" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 tracking-tight">
          Strict Word Drill
        </h2>
        <p className="text-sm text-stone-500 mt-1 max-w-sm">
          Type this word cleanly <strong className="text-stone-700">{drill.requiredCount} times</strong> to continue. Press{' '}
          <kbd className="px-1.5 py-0.5 text-xs font-mono bg-stone-100 border border-stone-200 rounded text-stone-700">Space</kbd>{' '}
          or{' '}
          <kbd className="px-1.5 py-0.5 text-xs font-mono bg-stone-100 border border-stone-200 rounded text-stone-700">Enter</kbd>{' '}
          after each rep.
        </p>

        {/* Character-by-character word display (aligned, responsive, never overlaps) */}
        <div
          className={`mt-7 mb-5 px-4 py-4 w-full rounded-2xl border transition-colors duration-150 flex flex-wrap items-center justify-center gap-x-[0.06em] font-mono font-semibold tracking-wider select-none ${
            errorMsg
              ? 'bg-red-50/70 border-red-200'
              : lastRepOk
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-stone-50 border-stone-200/80'
          } ${getWordSizeClass()}`}
        >
          {target.split('').map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            return (
              <span
                key={idx}
                className={`transition-colors duration-75 ${
                  isTyped
                    ? 'text-emerald-600'
                    : isCurrent
                      ? 'text-stone-800 underline decoration-frog-500 decoration-[3px] underline-offset-4'
                      : 'text-stone-400'
                }`}
              >
                {char}
              </span>
            );
          })}
        </div>

        {/* Clean dedicated typing input */}
        <input
          ref={inputRef}
          type="text"
          value={typed}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onPaste={(e) => e.preventDefault()}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={`Type "${target}"`}
          aria-label={`Type the word ${target}`}
          className={`w-full max-w-sm text-center font-mono text-xl font-semibold py-3 px-4 rounded-xl border outline-none transition-all ${
            errorMsg
              ? 'bg-red-50 border-red-300 text-red-700 focus:ring-2 focus:ring-red-200'
              : isWordReady
                ? 'bg-emerald-50/60 border-emerald-300 text-emerald-700 focus:ring-2 focus:ring-emerald-200'
                : 'bg-stone-50 border-stone-200 text-stone-800 focus:border-frog-500 focus:ring-2 focus:ring-frog-100'
          }`}
        />

        {/* Dynamic feedback line (fixed height prevents layout shift) */}
        <div className="min-h-[1.5rem] mt-2.5 flex items-center justify-center text-xs font-semibold">
          {errorMsg ? (
            <span className="text-red-600">{errorMsg}</span>
          ) : isWordReady ? (
            <span className="text-emerald-600 inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Press Space or Enter to count rep {drill.currentCount + 1}
            </span>
          ) : (
            <span className="text-stone-400">One mistake resets the count to 0</span>
          )}
        </div>

        {/* Progress counter & bar */}
        <div className="mt-5 w-full max-w-sm">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5 px-0.5">
            <span className="text-stone-500">Progress</span>
            <span className="font-mono tabular-nums text-sm font-bold text-stone-800">
              {drill.currentCount} / {drill.requiredCount}
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/70">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                errorMsg ? 'bg-red-400' : 'bg-red-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
