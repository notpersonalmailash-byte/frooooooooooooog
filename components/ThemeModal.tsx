import React, { useMemo, useState } from 'react';
import { X, Palette, Lock, Check, Crown, Coins } from 'lucide-react';
import { Level, Theme } from '../types';
import { THEMES } from '../data/themes';
import { Festival, getFestivalById } from '../data/festivals';
import { TIER_COLOR_MAP } from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';
import { ConfirmPurchaseModal } from './ConfirmPurchaseModal';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentThemeId: string;
  setThemeId: (id: string) => void;
  currentLevel: Level;
  allLevels: Level[];
  coins: number;
  unlockedThemes: string[];
  onUnlockTheme: (theme: Theme) => boolean;
  activeFestival: Festival | null;
}

const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  currentThemeId,
  setThemeId,
  currentLevel,
  allLevels,
  coins,
  unlockedThemes,
  onUnlockTheme,
  activeFestival,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingTheme, setPendingTheme] = useState<Theme | null>(null);

  const sortedThemes = useMemo(
    () => [...THEMES].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  if (!isOpen) return null;

  const getLevelIndex = (tier: string) => allLevels.findIndex((l) => l.tier === tier);
  const currentTierIndex = getLevelIndex(currentLevel.tier);

  const handleSelectTheme = (theme: Theme, isUnlocked: boolean) => {
    setNotice(null);
    if (isUnlocked) {
      setThemeId(theme.id);
      return;
    }

    if (coins >= theme.coinCost) {
      setPendingTheme(theme);
    } else {
      soundEngine.playError();
      const needed = theme.coinCost - coins;
      setNotice(`Need ${needed} more coin${needed === 1 ? '' : 's'} to unlock "${theme.name}".`);
    }
  };

  const handleConfirmPurchase = () => {
    if (!pendingTheme) return;
    const theme = pendingTheme;
    setPendingTheme(null);
    const ok = onUnlockTheme(theme);
    if (ok) {
      soundEngine.playSuccess();
      setThemeId(theme.id);
      setNotice(`Unlocked "${theme.name}" for ${theme.coinCost} coins!`);
    } else {
      soundEngine.playError();
      setNotice(`Not enough coins to unlock "${theme.name}".`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center gap-4 p-5 border-b border-stone-100 bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-black text-stone-800 tracking-tight flex items-center gap-2">
              <Palette className="w-5 h-5 text-frog-500" /> Themes
            </h2>
            <p className="text-xs text-stone-400 font-medium mt-0.5">
              All evolution and festival themes, A–Z
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-sm font-mono tabular-nums font-bold text-amber-600">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>{coins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close themes"
              className="p-2 -mr-2 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-50 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Inline purchase / error notice */}
        {notice && (
          <div className="px-5 py-2.5 text-xs font-semibold border-b border-stone-100 bg-stone-50 text-stone-700">
            {notice}
          </div>
        )}

        {/* Single unified alphabetical grid */}
        <div className="overflow-y-auto p-5 custom-scrollbar flex-1 min-h-0 bg-stone-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sortedThemes.map((theme) => {
              const fest = getFestivalById(theme.festivalId);
              const isFestival = !!fest;
              const isCurrentFest = !!activeFestival && theme.festivalId === activeFestival.id;
              const requiredTierIndex = getLevelIndex(theme.minTier);
              const unlockedByTier =
                currentTierIndex >= requiredTierIndex || currentLevel.tier === theme.minTier;
              const unlockedByCoins = unlockedThemes.includes(theme.id) || theme.coinCost === 0;
              const isUnlocked = isFestival || unlockedByTier || unlockedByCoins;
              const canAfford = coins >= theme.coinCost;
              const isActive = currentThemeId === theme.id;

              const tierLevel = allLevels.find((l) => l.tier === theme.minTier);
              const tierHex = tierLevel ? TIER_COLOR_MAP[tierLevel.color] : undefined;

              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSelectTheme(theme, isUnlocked)}
                  className={`relative group flex flex-col items-start text-left p-4 rounded-xl border-2 transition-all duration-200 w-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-frog-400 ${
                    isActive
                      ? 'border-frog-500 bg-white shadow-md'
                      : isCurrentFest
                        ? 'border-amber-300 bg-white hover:border-frog-500/60 shadow-sm'
                        : isUnlocked
                          ? 'border-stone-200 bg-white hover:border-frog-500/50 hover:shadow-sm'
                          : canAfford
                            ? 'border-amber-200 bg-white hover:border-amber-400 hover:shadow-sm'
                            : 'border-stone-200 bg-stone-100/60 opacity-85 hover:border-stone-300'
                  }`}
                >
                  {/* Color Preview Strips */}
                  <div className="absolute top-0 right-0 left-0 h-2 flex opacity-90">
                    <div className="flex-1" style={{ backgroundColor: theme.colors.frog[500] }} />
                    <div className="flex-1" style={{ backgroundColor: theme.colors.frog[300] }} />
                    <div className="flex-1" style={{ backgroundColor: theme.colors.stone[500] }} />
                    <div className="flex-1" style={{ backgroundColor: theme.colors.background }} />
                  </div>

                  <div className="flex justify-between items-center w-full mt-2 mb-1 gap-2">
                    <span className={`font-bold text-sm truncate ${isActive ? 'text-frog-600' : 'text-stone-800'}`}>
                      {fest ? `${fest.emoji} ` : ''}
                      {theme.name}
                    </span>
                    {isActive && <Check className="w-4 h-4 text-frog-600 shrink-0" />}
                    {!isUnlocked && <Lock className="w-3.5 h-3.5 text-stone-400 shrink-0" />}
                  </div>

                  <div className="text-[11px] text-stone-400 mb-3 truncate w-full">
                    {isFestival ? (
                      <span>{isCurrentFest ? `Free now · ${fest.dateLabel}` : `Festival · ${fest.dateLabel}`}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block w-2 h-2 rounded-sm shrink-0"
                          style={{ backgroundColor: tierHex }}
                          aria-hidden="true"
                        />
                        {theme.minTier}
                      </span>
                    )}
                  </div>

                  {/* Action / Status Footer */}
                  <div
                    className={`mt-auto text-[11px] font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 w-full tabular-nums ${
                      isActive
                        ? 'bg-frog-50 text-frog-700'
                        : isCurrentFest
                          ? 'bg-amber-50 text-amber-800'
                          : isUnlocked
                            ? 'bg-stone-100 text-stone-600 group-hover:bg-frog-50 group-hover:text-frog-700'
                            : canAfford
                              ? 'bg-amber-50 text-amber-700 group-hover:bg-amber-100'
                              : 'bg-stone-200/80 text-stone-500'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Active
                      </>
                    ) : isUnlocked ? (
                      <>
                        <Crown className="w-3.5 h-3.5" /> Use theme
                      </>
                    ) : (
                      <>
                        <Coins className="w-3.5 h-3.5" />
                        Unlock · {theme.coinCost} coins
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ConfirmPurchaseModal
        isOpen={!!pendingTheme}
        itemName={pendingTheme?.name || ''}
        itemKind="theme"
        cost={pendingTheme?.coinCost || 0}
        currentCoins={coins}
        onCancel={() => setPendingTheme(null)}
        onConfirm={handleConfirmPurchase}
      />
    </div>
  );
};

export default ThemeModal;