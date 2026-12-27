import React from 'react';
import { X, BookOpen, Crown, Gauge, AlertTriangle, ArrowRight, Coins, Palette, Music, Keyboard } from 'lucide-react';
import { Level } from '../types';
import { LEVELS, TIER_COLOR_MAP } from '../utils/gameLogic';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLevel: Level;
  completedTestsCount: number;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, currentLevel }) => {
  if (!isOpen) return null;

  const tiers = LEVELS.reduce((acc, level) => {
    if (!acc[level.tier]) acc[level.tier] = [];
    acc[level.tier].push(level);
    return acc;
  }, {} as Record<string, Level[]>);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh] border border-stone-200/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 sm:px-8 py-5 border-b border-stone-100 bg-white sticky top-0 z-10 shrink-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-frog-600 tracking-tight flex items-center gap-2.5">
              <Crown className="w-5 h-5" /> Guide &amp; Evolution
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 font-medium mt-0.5">
              Everything about leveling up, coins, mistakes, themes, and music.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="p-2 -mr-2 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-50 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 sm:p-8 custom-scrollbar bg-stone-50/50 flex-1 space-y-6">
          {/* Core Rules */}
          <section className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/80 space-y-3">
            <h3 className="text-base font-black text-stone-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> How Evolution Works
            </h3>
            <ul className="space-y-2 text-sm text-stone-600 list-disc pl-5">
              <li>
                <strong>Type cleanly for XP:</strong> Completed quotes grant XP based on length, WPM, streak, and Read Ahead mode. Zero-retry perfect runs multiply your reward.
              </li>
              <li>
                <strong>Mistake Lab gate:</strong> Reaching the XP threshold for the next evolution stage is blocked until you clear your mistake pool in <strong>mistakes</strong>.
              </li>
              <li>
                <strong>Strict Word Drill:</strong> Enabled by default in Settings—typoed words trigger a quick focused drill so the right muscle memory sticks.
              </li>
            </ul>
          </section>

          {/* Coins, Themes, Music & Shortcuts */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 space-y-1.5">
              <h4 className="font-bold text-sm text-stone-800 flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-500" /> Coins &amp; Unlocks
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Every completed quote earns coins alongside XP. Spend coins to unlock new palettes or radio stations early—or unlock them naturally by evolving. Every purchase asks for confirmation first.
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 space-y-1.5">
              <h4 className="font-bold text-sm text-stone-800 flex items-center gap-2">
                <Palette className="w-4 h-4 text-frog-500" /> Themes &amp; <Music className="w-4 h-4 text-frog-500" /> Music
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Open <strong>music</strong> at the bottom-left for ambient audio and radio stations. Open the theme name at the bottom-right to browse all 16 themes sorted by evolution level—each one also recolors the browser tab icon.
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 space-y-1.5 sm:col-span-2">
              <h4 className="font-bold text-sm text-stone-800 flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-frog-500" /> Keyboard Shortcuts
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Press <kbd className="font-mono font-bold text-stone-700 bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded">Tab</kbd> while typing to jump to a fresh quote immediately. On the completion or failure popup, press <kbd className="font-mono font-bold text-stone-700 bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded">Enter</kbd> or <kbd className="font-mono font-bold text-stone-700 bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded">Tab</kbd> to continue or retry.
              </p>
            </div>
          </section>

          {/* Evolution Tier List */}
          <section>
            <h3 className="text-base font-black text-stone-800 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-frog-500" /> Evolution Stages
            </h3>
            <div className="space-y-3">
              {Object.entries(tiers).map(([tierName, levels]) => {
                const baseLevel = levels[0];
                const capLevel = levels[levels.length - 1];
                return (
                  <div
                    key={tierName}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200/80 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6"
                  >
                    <div className="flex-1 min-w-0">
                      <h4
                        className="font-black text-base"
                        style={{ color: TIER_COLOR_MAP[baseLevel.color] || '#57534e' }}
                      >
                        {tierName}
                      </h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {levels.map((l) => (
                          <div
                            key={l.name}
                            className={`px-2 py-1 rounded-lg bg-stone-50 text-stone-600 text-xs font-semibold border border-stone-200 flex items-center gap-1 tabular-nums ${
                              currentLevel.name === l.name ? 'ring-2 ring-frog-400 bg-frog-50 text-frog-700 border-frog-200' : ''
                            }`}
                          >
                            {l.name} <ArrowRight className="w-3 h-3 text-stone-300" />{' '}
                            <span className="font-mono text-[10px] text-stone-500">{l.minXP} XP</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5 text-stone-400 font-mono text-xs tabular-nums">
                      <Gauge className="w-3.5 h-3.5" />
                      <span>
                        {baseLevel.requiredWpm}–{capLevel.requiredWpm} WPM
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-stone-100 bg-stone-50 shrink-0 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="px-10 py-2.5 bg-frog-500 hover:bg-frog-600 text-white rounded-xl font-bold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-2"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
