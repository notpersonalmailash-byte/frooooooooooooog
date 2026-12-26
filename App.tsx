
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
import { Quote, Settings, GameMode, TestResult, WordDrill, WordPerformance, WordProficiency, Level, MistakeRecord } from './types';
import { fetchQuotes, getTotalQuotes } from './services/quoteService';
import { getCurrentLevel, getNextLevel, getAverageWPM, LEVELS, TIER_COLOR_MAP } from './utils/gameLogic';
import { hydrateMistakeRecords, recordMistakeEntry } from './utils/mistakeEngine';
import { soundEngine } from './utils/soundEngine';
import { Loader2, Settings as SettingsIcon, Music, BookOpen, Eraser, Palette, Brain, Zap, Lock, RotateCcw, ShieldAlert, User, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { THEMES } from './data/themes';

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('frogType_userName') || 'Froggy');
  const [joinDate, setJoinDate] = useState<string>(() => localStorage.getItem('frogType_joinDate') || new Date().toISOString());
  const [userXP, setUserXP] = useState<number>(() => parseInt(localStorage.getItem('frogXP') || '0', 10));
  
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
    return {
      ghostEnabled: true, 
      readAheadLevel: 'NONE', 
      sfxEnabled: true,
      masterVolume: 1.0,
      ambientVolume: 0.02, 
      musicConfig: { source: 'NONE', presetId: '' },
      themeId: 'CLASSIC',
      autoStartMusic: true,
      strictDrillEnabled: false, // Default to OFF for a more relaxed experience
      ...parsed
    };
  });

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
         prevLevelNameRef.current = currentLevel.name;
     }
  }, [userXP]);

  const handleCloseWelcome = () => {
      setIsWelcomeOpen(false);
      localStorage.setItem('frogType_hasSeenWelcome', 'true');
  };

  useEffect(() => { localStorage.setItem('frogXP', userXP.toString()); }, [userXP]);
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

    setWpmHistory(prev => [...prev, wpm].slice(-10));
    setTestHistory(prev => [...prev, { id: Date.now(), date: new Date().toISOString(), wpm, xpEarned: xp, mode: gameMode, quoteText: currentQuote?.text || "", mistakes, retryCount }]);
    setCurrentQuote(null);
  };

  const handleDrillInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!pendingWordDrill) return;
    const val = e.target.value;
    const target = pendingWordDrill.word;

    if (val.endsWith(' ')) {
        const typed = val.trim().toLowerCase();
        if (typed === target) {
            const nextCount = pendingWordDrill.currentCount + 1;
            if (nextCount >= pendingWordDrill.requiredCount) {
                setPendingWordDrill(null);
                soundEngine.playSuccess();
            } else {
                setPendingWordDrill({ ...pendingWordDrill, currentCount: nextCount });
                soundEngine.playKeypress();
            }
        } else {
            setPendingWordDrill({ ...pendingWordDrill, currentCount: 0 });
            soundEngine.playError();
        }
        e.target.value = '';
    } else if (!target.startsWith(val.toLowerCase())) {
        setPendingWordDrill({ ...pendingWordDrill, currentCount: 0 });
        soundEngine.playError();
        e.target.value = '';
    } else {
        soundEngine.playKeypress();
    }
  };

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
    <div className={`min-h-screen flex flex-col bg-transparent text-stone-800 font-sans selection:bg-frog-200 transition-colors duration-1000 ${isLocked ? 'bg-stone-100' : ''}`}>
      <div className={`sticky top-0 z-40 bg-stone-50/95 backdrop-blur-md border-b border-stone-200/70 transition-all ${isLocked ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
        <header className="px-6 py-3">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <h1 className="text-xl font-black text-frog-500 tracking-tight flex items-center gap-2 select-none">
              <span className="text-2xl drop-shadow-sm">🐸</span> Frog Type
            </h1>
            <div className="flex gap-4">
               {/* Play Dropdown */}
               <div className="relative group">
                  <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-stone-600 hover:bg-stone-100 transition-all font-sans">
                    <BookOpen className="w-4 h-4" /> Play
                  </button>
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-stone-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all flex flex-col p-1 z-50">
                    <button onClick={() => setGameMode('QUOTES')} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-all ${gameMode === 'QUOTES' ? 'bg-frog-50 text-frog-600' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'}`}>
                      <BookOpen className="w-4 h-4" /> Quotes Mod 
                    </button>
                    <button onClick={() => setGameMode('DRILL')} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-all ${gameMode === 'DRILL' ? 'bg-frog-50 text-frog-600' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'}`}>
                      <Brain className="w-4 h-4" /> Drill Mistakes
                    </button>
                  </div>
               </div>

               <button onClick={() => setIsMusicOpen(true)} className={`flex items-center gap-1.5 px-4 py-2 transition-all rounded-xl text-sm font-bold ${isMusicOpen || settings.musicConfig.source !== 'NONE' ? 'text-frog-600 bg-frog-50 shadow-sm ring-1 ring-frog-100' : 'text-stone-600 hover:bg-stone-100 font-sans'}`} title="Music Player">
                    <Music className="w-4 h-4" /> Music
               </button>

               {/* Help Button */}
               <button onClick={() => setIsHelpOpen(true)} className="flex items-center gap-1.5 px-4 py-2 transition-all rounded-xl text-sm font-bold text-stone-600 hover:bg-stone-100 font-sans" title="How to play">
                    <HelpCircle className="w-4 h-4" /> Help
               </button>

               {/* Profile & Tools Dropdown */}
               <div className="relative group">
                  <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-stone-600 hover:bg-stone-100 transition-all font-sans">
                    <User className="w-4 h-4" /> Profile
                  </button>
                  <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-stone-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all flex flex-col p-1 z-50">
                    <button onClick={() => setIsStatsOpen(true)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-stone-500 hover:bg-stone-50 hover:text-stone-700 transition-all">
                      <User className="w-4 h-4" /> User Stats
                    </button>
                    <button onClick={() => setIsThemeOpen(true)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-stone-500 hover:bg-stone-50 hover:text-stone-700 transition-all">
                      <Palette className="w-4 h-4" /> Themes
                    </button>
                    <div className="h-px bg-stone-100 w-full my-1"></div>
                    <button onClick={() => setIsSettingsOpen(true)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-stone-500 hover:bg-stone-50 hover:text-stone-700 transition-all">
                      <SettingsIcon className="w-4 h-4" /> Settings
                    </button>
                  </div>
               </div>
            </div>
          </div>
        </header>

        {/* Top Evolution Progress & Level-Up Tips Strip */}
        <div className="border-t border-stone-200/50 px-6 py-2">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <ProgressBar
                xp={userXP}
                avgWpm={avgWpmVal}
                mistakeCount={mistakePool.length}
                onDrillClick={() => setGameMode('DRILL')}
              />
            </div>
            <div className="hidden sm:flex items-center gap-6 shrink-0 border-l border-stone-200/70 pl-6">
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-semibold text-stone-400">Mastered</span>
                <span className="font-mono tabular-nums font-bold text-sm text-frog-600">
                  {masteredQuotes.length} / {getTotalQuotes()}
                </span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-semibold text-stone-400">Streak</span>
                <span className="font-mono tabular-nums font-bold text-sm text-orange-600">
                  {streak}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-grow flex flex-col items-center justify-center p-6 relative">
        {pendingWordDrill ? (
            <div className="w-full max-w-xl bg-red-50 p-8 rounded-[2rem] border-4 border-red-100 shadow-2xl text-center animate-in zoom-in-95 duration-300">
                <div className="flex flex-col items-center gap-4">
                    <Brain className="w-12 h-12 text-red-500 animate-pulse" />
                    <h2 className="text-3xl font-black text-red-700 tracking-tight">STRICT DISCIPLINE</h2>
                    <p className="text-red-500 font-bold">Repeat the word <span className="underline font-black text-xl">{pendingWordDrill.word}</span> 15 times to continue.</p>
                    <div className="relative mt-6 group">
                        <div className="text-5xl font-black text-red-200/40 tracking-widest uppercase">{pendingWordDrill.word}</div>
                        <input autoFocus className="absolute inset-0 bg-transparent text-center text-5xl font-black tracking-widest text-red-600 outline-none uppercase" onChange={handleDrillInput} />
                    </div>
                    <div className="mt-6 flex flex-col items-center">
                        <div className="text-red-400 font-black text-2xl font-mono">{pendingWordDrill.currentCount} / {pendingWordDrill.requiredCount}</div>
                        <div className="w-64 h-3 bg-red-100 rounded-full mt-2 overflow-hidden border border-red-200">
                            <div className="h-full bg-red-500 transition-all" style={{ width: `${(pendingWordDrill.currentCount/15)*100}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>
        ) : renderGameMode()}
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={settings} setSettings={setSettings} />
      <ThemeModal isOpen={isThemeOpen} onClose={() => setIsThemeOpen(false)} currentThemeId={settings.themeId} setThemeId={(id) => setSettings({ ...settings, themeId: id })} currentLevel={getCurrentLevel(userXP)} allLevels={LEVELS} />
      <StatsModal isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} avgWpm={avgWpmVal} history={testHistory} onPractice={() => {}} totalTime={0} joinDate={joinDate} streak={streak} userName={userName} setUserName={setUserName} completedTestsCount={testHistory.length} userXP={userXP} />
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} currentLevel={getCurrentLevel(userXP)} completedTestsCount={testHistory.length} />
      <MusicPlayer isOpen={isMusicOpen} onClose={() => setIsMusicOpen(false)} settings={settings} setSettings={setSettings} userXP={userXP} />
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
