
import React, { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react';
import ProgressBar from './components/ProgressBar';
import TypingArea from './components/TypingArea';
import SettingsModal from './components/SettingsModal';
import StatsModal from './components/StatsModal';
import ThemeModal from './components/ThemeModal';
import DrillMode from './components/DrillMode';
import { MusicPlayer } from './components/MusicPlayer';
import { LevelUpModal } from './components/LevelUpModal';
import { WelcomeModal } from './components/WelcomeModal';
import HelpModal from './components/HelpModal';
import { Quote, Settings, GameMode, TestResult, WordDrill, WordPerformance, WordProficiency, Level, MistakeRecord, Theme } from './types';
import { fetchQuotes, getTotalQuotes } from './services/quoteService';
import { getCurrentLevel, getNextLevel, getAverageWPM, calculateCoins, LEVELS, TIER_COLOR_MAP } from './utils/gameLogic';
import { hydrateMistakeRecords, recordMistakeEntry } from './utils/mistakeEngine';
import { soundEngine } from './utils/soundEngine';
import { Loader2, Settings as SettingsIcon, Music, BookOpen, Eraser, Palette, Brain, ShieldAlert, User, HelpCircle, Coins, ChevronDown } from 'lucide-react';
import confetti from 'canvas-confetti';
import { THEMES } from './data/themes';
import { RadioStation } from './data/radioStations';
import { getActiveFestival } from './data/festivals';
import { StrictWordDrill } from './components/StrictWordDrill';

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('frogType_userName') || 'Froggy');
  const [joinDate, setJoinDate] = useState<string>(() => localStorage.getItem('frogType_joinDate') || new Date().toISOString());
  const [userXP, setUserXP] = useState<number>(() => parseInt(localStorage.getItem('frogXP') || '0', 10));
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('frogType_coins');
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    }
    const existingXP = parseInt(localStorage.getItem('frogXP') || '0', 10);
    return Number.isNaN(existingXP) ? 0 : Math.floor(existingXP * 2);
  });
  const [unlockedThemes, setUnlockedThemes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('frogType_unlockedThemes');
      const parsed = saved ? JSON.parse(saved) : ['EGG_STONE'];
      return Array.isArray(parsed) ? parsed : ['EGG_STONE'];
    } catch {
      return ['EGG_STONE'];
    }
  });
  const [unlockedStations, setUnlockedStations] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('frogType_unlockedStations');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  
  const [masteredQuotes, setMasteredQuotes] = useState<string[]>(() => {
    const saved = localStorage.getItem('frogType_masteredQuotes');
    return saved ? JSON.parse(saved) : [];
  });

  const [pendingWordDrill, setPendingWordDrill] = useState<WordDrill | null>(() => {
    const saved = localStorage.getItem('frogType_pendingWordDrill');
    return saved ? JSON.parse(saved) : null;
  });

  const [streak, setStreak] = useState<number>(() => parseInt(localStorage.getItem('frogType_streak') || '0', 10));
  const [wpmHistory, setWpmHistory] = useState<number[]>(() => JSON.parse(localStorage.getItem('frogType_wpmHistory') || '[]'));
  const [testHistory, setTestHistory] = useState<TestResult[]>(() => JSON.parse(localStorage.getItem('frogType_history') || '[]'));
  const [mistakePool, setMistakePool] = useState<string[]>(() => JSON.parse(localStorage.getItem('frogType_mistakes') || '[]'));
  const [mistakeRecords, setMistakeRecords] = useState<Record<string, MistakeRecord>>(() => {
    const saved = localStorage.getItem('frogType_mistakeRecords');
    const parsed: Record<string, MistakeRecord> = saved ? JSON.parse(saved) : {};
    const savedPool: string[] = JSON.parse(localStorage.getItem('frogType_mistakes') || '[]');
    return hydrateMistakeRecords(savedPool, parsed);
  });
  const [gameMode, setGameMode] = useState<GameMode>(() => (localStorage.getItem('frogType_gameMode') as GameMode) || 'QUOTES');
  
  // Word Proficiency State
  const [wordProficiency, setWordProficiency] = useState<Record<string, WordProficiency>>(() => JSON.parse(localStorage.getItem('frogType_wordProficiency') || '{}'));

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('frogType_settings');
    const parsed = saved ? JSON.parse(saved) : {};
    const defaults: Settings = {
      ghostEnabled: true, 
      readAheadLevel: 'FOCUS', 
      sfxEnabled: true,
      masterVolume: 1.0,
      ambientVolume: 0.25, 
      musicConfig: { source: 'NONE', presetId: '' },
      themeId: 'EGG_STONE',
      autoStartMusic: true,
      strictDrillEnabled: true,
      autoFestivalEnabled: true,
      ...parsed
    };
    // One-time migration so existing users also get Strict Word Drill and Read Ahead enabled by default
    if (!localStorage.getItem('frogType_defaultsV2Applied')) {
      localStorage.setItem('frogType_defaultsV2Applied', 'true');
      defaults.strictDrillEnabled = true;
      if (defaults.readAheadLevel === 'NONE') {
        defaults.readAheadLevel = 'FOCUS';
      }
    }
    return defaults;
  });

  const activeFestival = React.useMemo(() => getActiveFestival(), []);

  // Automatically apply the active festival's free theme & music once per festival window
  useEffect(() => {
    if (!settings.autoFestivalEnabled || !activeFestival) return;
    const lastApplied = localStorage.getItem('frogType_lastAutoFestival');
    if (lastApplied === activeFestival.id) return;
    localStorage.setItem('frogType_lastAutoFestival', activeFestival.id);
    setSettings((prev) => ({
      ...prev,
      themeId: activeFestival.themeId,
      musicConfig: {
        source: 'GENERATED',
        presetId: activeFestival.ambientPresetId,
      },
    }));
  }, [settings.autoFestivalEnabled, activeFestival]);

  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  const [quotesQueue, setQuotesQueue] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMusicOpen, setIsMusicOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(() => !localStorage.getItem('frogType_hasSeenWelcome'));
  const prevLevelNameRef = React.useRef<string | null>(null);
  const evolutionBtnRef = useRef<HTMLButtonElement>(null);
  const [levelUpModalData, setLevelUpModalData] = useState<{ newLevel: Level; prev: string } | null>(null);

  useEffect(() => {
     const currentLevel = getCurrentLevel(userXP);
     if (prevLevelNameRef.current === null) {
         prevLevelNameRef.current = currentLevel.name;
     } else if (prevLevelNameRef.current !== currentLevel.name) {
         // Level up!
         setLevelUpModalData({ newLevel: currentLevel, prev: prevLevelNameRef.current });
         setCoins(prev => prev + 25);
         prevLevelNameRef.current = currentLevel.name;
     }
  }, [userXP]);

  const handleCloseWelcome = () => {
      setIsWelcomeOpen(false);
      localStorage.setItem('frogType_hasSeenWelcome', 'true');
  };

  useEffect(() => { localStorage.setItem('frogXP', userXP.toString()); }, [userXP]);
  useEffect(() => { localStorage.setItem('frogType_coins', coins.toString()); }, [coins]);
  useEffect(() => { localStorage.setItem('frogType_unlockedThemes', JSON.stringify(unlockedThemes)); }, [unlockedThemes]);
  useEffect(() => { localStorage.setItem('frogType_unlockedStations', JSON.stringify(unlockedStations)); }, [unlockedStations]);
  useEffect(() => { localStorage.setItem('frogType_masteredQuotes', JSON.stringify(masteredQuotes)); }, [masteredQuotes]);
  useEffect(() => { localStorage.setItem('frogType_pendingWordDrill', JSON.stringify(pendingWordDrill)); }, [pendingWordDrill]);
  useEffect(() => { localStorage.setItem('frogType_history', JSON.stringify(testHistory)); }, [testHistory]);
  useEffect(() => { localStorage.setItem('frogType_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('frogType_mistakes', JSON.stringify(mistakePool)); }, [mistakePool]);
  useEffect(() => { localStorage.setItem('frogType_mistakeRecords', JSON.stringify(mistakeRecords)); }, [mistakeRecords]);
  useEffect(() => { localStorage.setItem('frogType_streak', streak.toString()); }, [streak]);
  useEffect(() => { localStorage.setItem('frogType_wpmHistory', JSON.stringify(wpmHistory)); }, [wpmHistory]);
  useEffect(() => { localStorage.setItem('frogType_gameMode', gameMode); }, [gameMode]);
  
  useEffect(() => {
    localStorage.setItem('frogType_wordProficiency', JSON.stringify(wordProficiency));
  }, [wordProficiency]);

  const updateWordProficiency = useCallback((word: string, isCorrect: boolean) => {
    const cleanWord = word.toLowerCase().replace(/[^a-z'-]/g, '');
    if (cleanWord.length < 2 || !isNaN(Number(cleanWord))) return;

    setWordProficiency(prev => {
        const current = prev[cleanWord] || { correct: 0, mistakes: 0 };
        const updated = isCorrect
          ? { ...current, correct: current.correct + 1 }
          : { ...current, mistakes: current.mistakes + 1 };
        return { ...prev, [cleanWord]: updated };
    });
  }, []);

  useLayoutEffect(() => {
    const theme = THEMES.find(t => t.id === settings.themeId) || THEMES[0];
    const root = document.documentElement;
    root.style.setProperty('--bg-body', theme.colors.background);
    Object.entries(theme.colors.frog).forEach(([key, value]) => root.style.setProperty(`--frog-${key}`, value));
    Object.entries(theme.colors.stone).forEach(([key, value]) => root.style.setProperty(`--stone-${key}`, value));
    root.style.setProperty('--text-body', theme.colors.stone[800]);
  }, [settings.themeId]);
  
  // Centralized Sound Engine Controller
  useEffect(() => {
    soundEngine.setMasterVolume(settings.masterVolume);
    soundEngine.setEnabled(settings.sfxEnabled);
    soundEngine.setAmbientVolume(settings.ambientVolume);
    
    if (settings.musicConfig.source === 'GENERATED') {
        soundEngine.setAmbientMusic(settings.musicConfig.presetId);
    } else {
        soundEngine.stopAmbientMusic();
    }
  }, [settings]);

  const loadMoreQuotes = useCallback(async () => {
    if (loading || gameMode !== 'QUOTES') return;
    setLoading(true);
    try {
      const newQuotes = await fetchQuotes(5, masteredQuotes);
      setQuotesQueue(prev => [...prev, ...newQuotes]);
    } catch (e) { console.error(e); } 
    finally { setLoading(false); }
  }, [masteredQuotes, loading, gameMode]);

  useEffect(() => {
    if (gameMode === 'QUOTES' && !currentQuote && !pendingWordDrill && quotesQueue.length === 0) {
        loadMoreQuotes();
    }
  }, [currentQuote, pendingWordDrill, quotesQueue.length, loadMoreQuotes, gameMode]);

  useEffect(() => {
    if (gameMode === 'QUOTES' && !currentQuote && !pendingWordDrill) {
        if (quotesQueue.length > 0) {
            setCurrentQuote(quotesQueue[0]);
            setQuotesQueue(prev => prev.slice(1));
        }
    }
  }, [currentQuote, quotesQueue, pendingWordDrill, gameMode]);

  const handleMistake = useCallback((word?: string, expectedChar?: string, typedChar?: string, charOffset?: number) => {
    if (word) {
        const cleanWord = word.toLowerCase().replace(/[^a-z]/g, '');
        if (cleanWord.length > 0) {
            setMistakePool(prev => {
                if (!prev.includes(cleanWord)) {
                    return [...prev, cleanWord];
                }
                return prev;
            });
            setMistakeRecords(prev => recordMistakeEntry(prev, cleanWord, expectedChar, typedChar, charOffset));
            // Only trigger strict pending drill if enabled in settings
            if (settings.strictDrillEnabled) {
                setPendingWordDrill({ word: cleanWord, requiredCount: 15, currentCount: 0 });
            }
        }
    }
    soundEngine.playError();
  }, [settings.strictDrillEnabled]);

  const handleQuoteComplete = (xp: number, wpm: number, mistakes: string[], retryCount: number) => {
    const isPerfect = mistakes.length === 0 && retryCount === 0;

    if (isPerfect) {
        setMasteredQuotes(prev => [...prev, currentQuote?.text || ""]);
        setStreak(prev => prev + 1);
        soundEngine.playSuccess();
    } else {
        // Just reset streak on imperfect run, no forced remediation
        setStreak(0);
        soundEngine.playSuccess(); // Still play a soft success for completion
    }
    
    setUserXP(prev => {
        const currentLvl = getCurrentLevel(prev);
        const nextLvl = getNextLevel(currentLvl);
        if (nextLvl && mistakePool.length > 0) {
           const maxXP = nextLvl.minXP - 1;
           if (prev + xp > maxXP) {
               return maxXP;
           }
        }
        return prev + xp;
    });

    const coinsEarned = calculateCoins(xp, isPerfect);
    setCoins(prev => prev + coinsEarned);

    setWpmHistory(prev => [...prev, wpm].slice(-10));
    setTestHistory(prev => [...prev, { id: Date.now(), date: new Date().toISOString(), wpm, xpEarned: xp, mode: gameMode, quoteText: currentQuote?.text || "", mistakes, retryCount }]);
    setCurrentQuote(null);
  };

  const handleUnlockTheme = useCallback((theme: Theme): boolean => {
    if (unlockedThemes.includes(theme.id)) return true;
    if (coins < theme.coinCost) return false;
    setCoins(prev => Math.max(0, prev - theme.coinCost));
    setUnlockedThemes(prev => (prev.includes(theme.id) ? prev : [...prev, theme.id]));
    return true;
  }, [coins, unlockedThemes]);

  const handleUnlockStation = useCallback((station: RadioStation): boolean => {
    if (unlockedStations.includes(station.id)) return true;
    if (coins < station.coinCost) return false;
    setCoins(prev => Math.max(0, prev - station.coinCost));
    setUnlockedStations(prev => (prev.includes(station.id) ? prev : [...prev, station.id]));
    return true;
  }, [coins, unlockedStations]);

  const activeTheme = THEMES.find(t => t.id === settings.themeId) || THEMES[0];
  const isLocked = !!pendingWordDrill;
  const avgWpmVal = getAverageWPM(wpmHistory);
  
  const currentLvl = getCurrentLevel(userXP);
  const nextLvl = getNextLevel(currentLvl);
  const isEvolutionRestricted = nextLvl !== null && mistakePool.length > 0 && userXP >= nextLvl.minXP - 1;
  const anyModalOpen = isSettingsOpen || isStatsOpen || isThemeOpen || isHelpOpen || isWelcomeOpen || !!levelUpModalData;

  useEffect(() => {
    if (!isEvolutionRestricted || gameMode !== 'QUOTES' || anyModalOpen || isLocked) return;

    const timer = window.setTimeout(() => {
      evolutionBtnRef.current?.focus();
    }, 0);

    const handleBlockedTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const btn = evolutionBtnRef.current;
      if (!btn) return;
      const active = document.activeElement;
      const inHeader = active?.closest('header');
      if (inHeader) return;
      e.preventDefault();
      btn.focus();
    };

    window.addEventListener('keydown', handleBlockedTab);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleBlockedTab);
    };
  }, [isEvolutionRestricted, gameMode, anyModalOpen, isLocked]);

  const renderGameMode = () => {
    switch(gameMode) {
      case 'DRILL':
        return <DrillMode
          mistakePool={mistakePool}
          setMistakePool={setMistakePool}
          mistakeRecords={mistakeRecords}
          setMistakeRecords={setMistakeRecords}
          onWordMastered={() => setCoins(prev => prev + 8)}
          onExit={() => setGameMode('QUOTES')}
        />;
      case 'QUOTES':
      default:
        return <>
            {isEvolutionRestricted && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-lg w-full text-center space-y-6 border border-stone-200">
                        <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto">
                            <ShieldAlert className="w-10 h-10 animate-pulse" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-stone-800 mb-2">Evolution Blocked!</h2>
                            <p className="text-stone-500 text-sm">
                                You have reached the max XP for <strong style={{color: TIER_COLOR_MAP[currentLvl.color] || '#57534e'}}>{currentLvl.name}</strong>. Before you can evolve to <strong style={{color: (nextLvl && TIER_COLOR_MAP[nextLvl.color]) || '#57534e'}}>{nextLvl?.name}</strong>, you MUST clear your mistake pool!
                            </p>
                        </div>
                        <button
                            ref={evolutionBtnRef}
                            type="button"
                            autoFocus
                            onClick={() => setGameMode('DRILL')}
                            className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-black text-lg rounded-xl shadow-lg shadow-red-500/20 transform active:scale-95 transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-red-300 focus:ring-offset-2"
                        >
                            <Eraser className="w-5 h-5" /> CLEAR MISTAKES NOW
                        </button>
                        <p className="text-xs text-stone-400">Press Enter or Space to open Mistake Lab</p>
                    </div>
                </div>
            )}
            <div
              aria-hidden={isEvolutionRestricted}
              className={isEvolutionRestricted ? 'opacity-30 pointer-events-none filter blur-sm transition-all duration-500' : 'transition-all duration-500'}
            >
              {currentQuote ? (
                  <TypingArea 
                      quote={currentQuote} 
                      onComplete={handleQuoteComplete} 
                      onFail={() => setStreak(0)}
                      onMistake={handleMistake} 
                      onRequestNewQuote={() => setCurrentQuote(null)}
                      streak={streak} 
                      ghostWpm={avgWpmVal} 
                      settings={settings} 
                      gameMode={gameMode} 
                      isDisabled={isEvolutionRestricted || anyModalOpen}
                      updateWordProficiency={updateWordProficiency}
                  />
              ) : (
                  <div className="flex flex-col items-center text-stone-400">
                      <Loader2 className="w-10 h-10 animate-spin mb-4 text-frog-500" />
                      <p className="font-mono text-xs italic opacity-60">Seeking wisdom...</p>
                  </div>
              )}
            </div>
        </>;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col bg-transparent text-stone-700 font-sans selection:bg-frog-200 transition-colors duration-700 ${isLocked ? 'opacity-95' : ''}`}>
      {/* Minimal Top Bar + Seamless Frog Evolution Bar */}
      <div className={`w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-5 pb-2 transition-all ${isLocked ? 'opacity-30 grayscale pointer-events-none' : ''}`}>
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 sm:gap-7 min-w-0">
            <button
              type="button"
              onClick={() => setGameMode('QUOTES')}
              className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2 select-none whitespace-nowrap shrink-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-frog-400"
              title="Back to Quotes Mode"
            >
              <span className="text-xl leading-none" aria-hidden="true">🐸</span>
              <span className="text-stone-800 lowercase">frogtype</span>
            </button>

            <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-4 text-xs sm:text-sm font-semibold">
              <button
                type="button"
                onClick={() => setGameMode('DRILL')}
                className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-400 ${
                  gameMode === 'DRILL'
                    ? 'text-frog-600'
                    : 'text-stone-400 hover:text-frog-600'
                }`}
                title="Mistakes"
              >
                <Brain className="w-4 h-4" />
                <span className="hidden sm:inline">mistakes</span>
                {mistakePool.length > 0 && (
                  <span className={`font-mono tabular-nums text-[11px] font-bold ${gameMode === 'DRILL' ? 'text-frog-600' : 'text-red-400'}`}>
                    {mistakePool.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsMusicOpen(true)}
                className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-400 ${
                  isMusicOpen || settings.musicConfig.source !== 'NONE'
                    ? 'text-frog-600'
                    : 'text-stone-400 hover:text-frog-600'
                }`}
                title="Music"
              >
                <Music className="w-4 h-4" />
                <span className="hidden sm:inline">music</span>
              </button>

              <button
                type="button"
                onClick={() => setIsThemeOpen(true)}
                className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-400 ${
                  isThemeOpen
                    ? 'text-frog-600'
                    : 'text-stone-400 hover:text-frog-600'
                }`}
                title="Themes"
              >
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">themes</span>
              </button>

              {/* More Dropdown */}
              <div className="relative group">
                <button
                  type="button"
                  className="flex items-center gap-0.5 py-1.5 px-2 rounded-lg text-stone-400 hover:text-frog-600 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-400"
                  aria-haspopup="menu"
                >
                  <span>more</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </button>
                <div className="absolute top-full left-0 sm:right-0 sm:left-auto mt-1 w-44 bg-white/95 backdrop-blur-md border border-stone-200/80 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all flex flex-col p-1 z-50">
                  <button
                    type="button"
                    onClick={() => setGameMode('QUOTES')}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400 ${
                      gameMode === 'QUOTES' ? 'bg-frog-50 text-frog-700' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-800'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Quotes Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsStatsOpen(true)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:text-stone-800 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400"
                  >
                    <User className="w-3.5 h-3.5" /> User Stats
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(true)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:text-stone-800 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Help
                  </button>
                  <div className="h-px bg-stone-100 w-full my-1" />
                  <button
                    type="button"
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:text-stone-800 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400"
                  >
                    <SettingsIcon className="w-3.5 h-3.5" /> Settings
                  </button>
                </div>
              </div>
            </nav>
          </div>

          {/* Quiet Right Stats Cluster */}
          <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums text-stone-400">
            <span className="inline-flex items-center gap-1 text-stone-500" title="Coins">
              <Coins className="w-3.5 h-3.5 text-amber-500/80" />
              {coins}
            </span>
            <button
              type="button"
              onClick={() => setIsStatsOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-frog-600 transition-colors focus:outline-none focus:ring-2 focus:ring-frog-400 rounded px-1"
              title="Profile & Stats"
            >
              <User className="w-3.5 h-3.5" />
              <span>{userName.toLowerCase()}</span>
              <span className="text-stone-400">·</span>
              <span>{masteredQuotes.length}/{getTotalQuotes()}</span>
            </button>
          </div>
        </header>

        {/* Centered Minimal Frog Evolution Bar (sits directly on themed canvas) */}
        <div className="max-w-[760px] mx-auto pt-4 pb-1">
          <ProgressBar
            xp={userXP}
            avgWpm={avgWpmVal}
            mistakeCount={mistakePool.length}
            onDrillClick={() => setGameMode('DRILL')}
          />
        </div>
      </div>

      {/* Centered Open Typing Stage */}
      <main className="flex-grow flex flex-col items-center justify-center px-5 sm:px-8 py-6 relative">
        {pendingWordDrill ? (
            <StrictWordDrill
              drill={pendingWordDrill}
              onUpdate={setPendingWordDrill}
              onComplete={() => setPendingWordDrill(null)}
            />
        ) : renderGameMode()}
      </main>

      {/* Quiet Bottom Bar: Festival indicator + Quick Theme Switcher */}
      <footer className={`w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4 text-xs text-stone-400 transition-all ${isLocked ? 'opacity-20 pointer-events-none' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
          {activeFestival && (
            <button
              type="button"
              onClick={() => setIsMusicOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-frog-600 transition-colors truncate focus:outline-none focus:ring-2 focus:ring-frog-400 rounded px-1"
              title={activeFestival.greeting}
            >
              <span>{activeFestival.emoji}</span>
              <span className="lowercase">{activeFestival.name}</span>
              <span className="opacity-60 hidden sm:inline">· free music &amp; theme</span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsThemeOpen(true)}
          className="inline-flex items-center gap-1.5 hover:text-frog-600 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-frog-400 rounded px-1"
          title="Change theme"
        >
          <Palette className="w-3.5 h-3.5" />
          <span className="lowercase">{activeTheme.name}</span>
        </button>
      </footer>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={settings} setSettings={setSettings} />
      <ThemeModal
        isOpen={isThemeOpen}
        onClose={() => setIsThemeOpen(false)}
        currentThemeId={settings.themeId}
        setThemeId={(id) => setSettings({ ...settings, themeId: id })}
        currentLevel={getCurrentLevel(userXP)}
        allLevels={LEVELS}
        coins={coins}
        unlockedThemes={unlockedThemes}
        onUnlockTheme={handleUnlockTheme}
        activeFestival={activeFestival}
      />
      <StatsModal isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} avgWpm={avgWpmVal} history={testHistory} onPractice={() => {}} totalTime={0} joinDate={joinDate} streak={streak} userName={userName} setUserName={setUserName} completedTestsCount={testHistory.length} userXP={userXP} />
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} currentLevel={getCurrentLevel(userXP)} completedTestsCount={testHistory.length} />
      <MusicPlayer
        isOpen={isMusicOpen}
        onClose={() => setIsMusicOpen(false)}
        settings={settings}
        setSettings={setSettings}
        userXP={userXP}
        coins={coins}
        unlockedStations={unlockedStations}
        onUnlockStation={handleUnlockStation}
        activeFestival={activeFestival}
      />
      <WelcomeModal isOpen={isWelcomeOpen} onClose={handleCloseWelcome} />
      {levelUpModalData && (
          <LevelUpModal 
             newLevel={levelUpModalData.newLevel} 
             prevLevelName={levelUpModalData.prev} 
             onClose={() => setLevelUpModalData(null)} 
          />
      )}
    </div>
  );
};

export default App;
