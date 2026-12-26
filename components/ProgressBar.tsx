import React from 'react';
import { LEVELS, checkLevelProgress } from '../utils/gameLogic';
import { Gauge } from 'lucide-react';

interface ProgressBarProps {
  xp: number;
  avgWpm: number;
  mistakeCount: number;
  remediationCount?: number;
  onDrillClick?: () => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  xp,
  avgWpm,
  mistakeCount,
  remediationCount = 0,
  onDrillClick,
}) => {
  const { currentLevel, nextLevel } = checkLevelProgress(
    xp,
    avgWpm,
    mistakeCount,
    remediationCount
  );
  const currentLevelIndex = LEVELS.indexOf(currentLevel);
  const totalLevels = LEVELS.length;

  let levelProgress = 0;
  if (nextLevel) {
    const xpInLevel = xp - currentLevel.minXP;
    const levelSpan = nextLevel.minXP - currentLevel.minXP;
    levelProgress = Math.min(1, Math.max(0, xpInLevel / levelSpan));
  } else {
    levelProgress = 1;
  }

  const percentPerLevel = 100 / totalLevels;
  const globalProgress = (currentLevelIndex + levelProgress) * percentPerLevel;

  const xpToNext = nextLevel ? Math.max(0, nextLevel.minXP - xp) : 0;
  const isBlocked = !!nextLevel && mistakeCount > 0 && xp >= nextLevel.minXP - 1;
  const isNearGate = !!nextLevel && mistakeCount > 0 && xp >= nextLevel.minXP - 15;

  const getLevelUpTip = (): string => {
    if (!nextLevel) {
      return 'Frog Sage reached — keep typing cleanly to defend your streak.';
    }
    if (isBlocked) {
      return `Clear ${mistakeCount} mistake${mistakeCount !== 1 ? 's' : ''} in Mistake Lab to unlock ${nextLevel.name}.`;
    }
    if (isNearGate) {
      return `${xpToNext} XP away from ${nextLevel.name} — clear ${mistakeCount} mistake${mistakeCount !== 1 ? 's' : ''} so evolution isn't blocked.`;
    }
    if (mistakeCount > 0) {
      return `${xpToNext} XP to ${nextLevel.name} · Clear ${mistakeCount} mistake${mistakeCount !== 1 ? 's' : ''} before evolving · Perfect runs earn 1.5x XP.`;
    }
    if (nextLevel.requiredWpm > 0 && avgWpm < nextLevel.requiredWpm) {
      return `${xpToNext} XP to ${nextLevel.name} · Build up toward ${nextLevel.requiredWpm} WPM · Zero-error runs earn 1.5x XP.`;
    }
    return `${xpToNext} XP to ${nextLevel.name} · Finish quotes without errors for a 1.5x XP bonus and streak boost.`;
  };

  return (
    <div className="w-full flex flex-col justify-center">
      {/* Top Row: Current Level, Next Target, Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1 px-0.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-xs font-black text-frog-600 uppercase tracking-wider whitespace-nowrap">
            {currentLevel.name}
          </span>
          <span className="text-[11px] text-stone-400 font-mono tabular-nums whitespace-nowrap">
            {xp.toLocaleString()} / 1,000 XP
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {nextLevel ? (
            <>
              <span className="text-[10px] text-stone-400 font-semibold whitespace-nowrap">
                Next: <strong className="text-stone-600">{nextLevel.name}</strong>
              </span>
              {isNearGate ? (
                <button
                  type="button"
                  onClick={onDrillClick}
                  className="text-[10px] text-red-600 font-bold border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-0.5 rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  Clear mistakes to evolve
                </button>
              ) : (
                <span
                  className="flex items-center gap-0.5 text-[10px] text-stone-400 font-mono tabular-nums whitespace-nowrap"
                  title={`Target Speed: ${nextLevel.requiredWpm} WPM`}
                >
                  <Gauge className="w-3 h-3" /> {nextLevel.requiredWpm} WPM
                </span>
              )}
            </>
          ) : (
            <span className="text-[10px] font-bold text-frog-600 whitespace-nowrap">
              Max Level
            </span>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="relative w-full h-3.5">
        <div className="absolute bottom-0 left-0 right-0 h-1.5 flex rounded-full overflow-hidden bg-stone-200/60">
          {LEVELS.map((level, idx) => {
            const isPassed = idx < currentLevelIndex;
            const isCurrent = idx === currentLevelIndex;
            const bgStyle =
              isPassed || isCurrent
                ? { backgroundColor: 'var(--frog-400)' }
                : { backgroundColor: 'var(--stone-400)' };

            return (
              <div
                key={level.name}
                style={bgStyle}
                className={`flex-1 transition-all duration-300 border-r border-white/20 last:border-0 ${
                  idx > currentLevelIndex ? 'opacity-20' : 'opacity-100'
                }`}
                title={level.name}
              />
            );
          })}
        </div>

        <div
          className="absolute bottom-0 z-10 flex flex-col items-center justify-end pointer-events-none transition-all duration-500 ease-out"
          style={{
            left: `${globalProgress}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <span className="text-xs leading-none mb-0.5 filter drop-shadow-[0_0_6px_var(--frog-300)]">
            🐸
          </span>
        </div>
      </div>

      {/* Actionable Level-Up Tip */}
      <p
        className={`text-[11px] mt-1 px-0.5 truncate ${
          isBlocked ? 'text-red-600 font-semibold' : 'text-stone-500'
        }`}
        title={getLevelUpTip()}
      >
        {getLevelUpTip()}
      </p>
    </div>
  );
};

export default ProgressBar;
