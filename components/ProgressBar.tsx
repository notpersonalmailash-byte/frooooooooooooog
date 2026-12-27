import React from 'react';
import { LEVELS, TIER_COLOR_MAP, checkLevelProgress } from '../utils/gameLogic';
import { Gauge } from 'lucide-react';

interface ProgressBarProps {
  xp: number;
  avgWpm: number;
  mistakeCount: number;
  remediationCount?: number;
  onDrillClick?: () => void;
}

const LEVEL_SHADE_HEX: Record<string, Record<string, string>> = {
  stone: { '700': '#57534e', '600': '#78716c', '500': '#a8a29e' },
  lime: { '700': '#4d7c0f', '600': '#65a30d', '500': '#84cc16' },
  emerald: { '700': '#047857', '600': '#059669', '500': '#10b981' },
  cyan: { '700': '#0e7490', '600': '#0891b2', '500': '#06b6d4' },
  blue: { '700': '#1d4ed8', '600': '#2563eb', '500': '#3b82f6' },
  violet: { '600': '#7c3aed' },
  orange: { '500': '#f97316' },
  red: { '600': '#dc2626' },
};

function getLevelHex(color: string, shade: string): string {
  return LEVEL_SHADE_HEX[color]?.[shade] || TIER_COLOR_MAP[color] || '#57534e';
}

const TIER_SUMMARY = Array.from(
  LEVELS.reduce((map, level) => {
    const existing = map.get(level.tier);
    if (!existing) {
      map.set(level.tier, {
        tier: level.tier,
        color: TIER_COLOR_MAP[level.color] || '#57534e',
        minXP: level.minXP,
        requiredWpm: level.requiredWpm,
        count: 1,
      });
    } else {
      existing.count += 1;
    }
    return map;
  }, new Map<string, { tier: string; color: string; minXP: number; requiredWpm: number; count: number }>()).values()
);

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
  const globalProgress = Math.min(
    99,
    Math.max(1, (currentLevelIndex + levelProgress) * percentPerLevel)
  );

  const currentColor = TIER_COLOR_MAP[currentLevel.color] || '#57534e';
  const nextColor = nextLevel ? TIER_COLOR_MAP[nextLevel.color] || '#57534e' : currentColor;

  const isNearGate = !!nextLevel && mistakeCount > 0 && xp >= nextLevel.minXP - 15;

  return (
    <div className="w-full flex flex-col justify-center">
      {/* Top Row: Current Level, Next Target, Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1 px-4 sm:px-6">
        <div className="flex items-baseline gap-2 min-w-0">
          <span
            className="text-xs font-extrabold tracking-wide whitespace-nowrap"
            style={{ color: currentColor }}
          >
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
                Next:{' '}
                <strong style={{ color: nextColor }}>{nextLevel.name}</strong>
              </span>
              {isNearGate ? (
                <button
                  type="button"
                  onClick={onDrillClick}
                  className="text-[10px] text-red-600 font-bold border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-0.5 rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-red-400"
                >
                  Clear mistakes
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
            <span className="text-[10px] font-bold text-red-600 whitespace-nowrap">
              Frog Sage
            </span>
          )}
        </div>
      </div>

      {/* Edge-to-Edge Multi-Color Evolution Bar */}
      <div className="relative w-full h-4">
        <div className="absolute bottom-0 left-0 right-0 h-2 flex overflow-hidden bg-stone-200/50">
          {LEVELS.map((level, idx) => {
            const isPassed = idx < currentLevelIndex;
            const isCurrent = idx === currentLevelIndex;
            const segmentHex = getLevelHex(level.color, level.shade);
            const nextLevelInList = LEVELS[idx + 1];
            const isTierBoundary = !!nextLevelInList && nextLevelInList.tier !== level.tier;

            return (
              <div
                key={level.name}
                style={{ backgroundColor: segmentHex }}
                className={`flex-1 transition-all duration-300 ${
                  isTierBoundary ? 'border-r border-white/80' : 'border-r border-white/30'
                } last:border-0 ${
                  isPassed || isCurrent ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                }`}
                title={`${level.name} · ${level.minXP} XP · ${level.requiredWpm} WPM`}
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
          <span className="text-[11px] leading-none mb-0.5">
            🐸
          </span>
        </div>
      </div>

      {/* Tier Name Directly Underneath Each Matching Colored Bar Section */}
      <div className="flex w-full mt-1.5">
        {TIER_SUMMARY.map((t) => {
          const isCurrentTier = currentLevel.tier === t.tier;
          const shortMobileLabel =
            t.tier === 'Tree Frog'
              ? 'tree'
              : t.tier === 'Frog Sage'
                ? 'sage'
                : t.tier === 'Bullfrog'
                  ? 'bull'
                  : t.tier;

          return (
            <div
              key={t.tier}
              style={{ flex: `${t.count} 1 0%` }}
              title={`${t.tier}: ${t.minXP} XP · ${t.requiredWpm} WPM`}
              className="min-w-0 flex items-start justify-center px-0.5 overflow-hidden"
            >
              <span
                style={{ color: t.color }}
                className={`text-[8px] sm:text-[9px] md:text-[10px] leading-tight text-center lowercase truncate max-w-full ${
                  isCurrentTier ? 'font-extrabold opacity-100' : 'font-semibold opacity-65'
                }`}
              >
                <span className="sm:hidden">{shortMobileLabel}</span>
                <span className="hidden sm:inline">{t.tier}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;
