import React, { useEffect, useRef, useState } from 'react';
import { Settings, ReadAheadLevel } from '../types';
import { X, Ghost, EyeOff, Volume2, Download, Upload, Database, PlayCircle, CheckCircle2, ShieldAlert, AlertTriangle } from 'lucide-react';
import { getCurrentLevel } from '../utils/gameLogic';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  setSettings: (s: Settings) => void;
}

interface PendingRestore {
  name: string;
  rank: string;
  streak: string;
  xp: number;
  coins: number;
  data: Record<string, string>;
}

interface NoticeState {
  type: 'success' | 'error';
  message: string;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, setSettings }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelRestoreRef = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [pendingRestore, setPendingRestore] = useState<PendingRestore | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setNotice(null);
      setPendingRestore(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!pendingRestore) return;
    const t = window.setTimeout(() => cancelRestoreRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setPendingRestore(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [pendingRestore]);

  if (!isOpen) return null;

  const toggleGhost = () => setSettings({ ...settings, ghostEnabled: !settings.ghostEnabled });
  const setReadAheadLevel = (level: ReadAheadLevel) => setSettings({ ...settings, readAheadLevel: level });
  const toggleSfx = () => setSettings({ ...settings, sfxEnabled: !settings.sfxEnabled });
  const toggleAutoStart = () => setSettings({ ...settings, autoStartMusic: !settings.autoStartMusic });
  const toggleStrictDrill = () => setSettings({ ...settings, strictDrillEnabled: !settings.strictDrillEnabled });

  const handleExport = () => {
    setNotice(null);
    const backupData: Record<string, string> = {};
    let itemCount = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('frogType_') || key === 'frogXP')) {
        const value = localStorage.getItem(key);
        if (value !== null) {
          backupData[key] = value;
          itemCount++;
        }
      }
    }

    if (itemCount === 0) {
      setNotice({ type: 'error', message: 'No game data found to export yet.' });
      return;
    }

    const payload = {
      meta: {
        version: 2,
        app: 'Frog Type',
        timestamp: new Date().toISOString(),
        itemCount,
      },
      data: backupData,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frog-type-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setNotice({ type: 'success', message: `Backup downloaded (${itemCount} saved items).` });
  };

  const handleImportClick = () => {
    setNotice(null);
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonStr = event.target?.result as string;
        const parsed = JSON.parse(jsonStr);

        let dataToRestore: Record<string, string> = {};

        if (parsed.meta && parsed.data && parsed.meta.app === 'Frog Type') {
          dataToRestore = parsed.data;
        } else {
          const keys = Object.keys(parsed);
          const hasValidKeys = keys.some((k) => k.startsWith('frogType_') || k === 'frogXP');
          if (hasValidKeys) {
            dataToRestore = parsed;
          } else {
            throw new Error('Unrecognized file format');
          }
        }

        const backupXP = parseInt(dataToRestore['frogXP'] || dataToRestore['frogType_xp'] || '0', 10) || 0;
        const backupCoins = parseInt(dataToRestore['frogType_coins'] || '0', 10) || 0;
        const backupName = dataToRestore['frogType_userName'] || 'Froggy';
        const backupLevel = getCurrentLevel(backupXP);
        const backupStreak = dataToRestore['frogType_dailyStreak'] || dataToRestore['frogType_streak'] || '0';

        setPendingRestore({
          name: backupName,
          rank: backupLevel.name,
          streak: backupStreak,
          xp: backupXP,
          coins: backupCoins,
          data: dataToRestore,
        });
      } catch (err) {
        console.error(err);
        setNotice({ type: 'error', message: 'Could not read that backup file. Please choose a valid Frog Type JSON backup.' });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setNotice({ type: 'error', message: 'Failed to read the selected file.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    const { data } = pendingRestore;
    setPendingRestore(null);

    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('frogType_') || key === 'frogXP')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));

      Object.entries(data).forEach(([key, value]) => {
        if (key.startsWith('frogType_') || key === 'frogXP') {
          localStorage.setItem(key, String(value));
        }
      });

      setNotice({ type: 'success', message: 'Backup restored! Reloading your progress…' });
      window.setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      console.error(err);
      setNotice({ type: 'error', message: 'Could not save restored backup to browser storage.' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/30 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col max-h-[85vh] border border-stone-200/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-stone-100 bg-white sticky top-0 z-10">
          <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="text-stone-400 hover:text-stone-600 focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-2 rounded-full p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3.5 overflow-y-auto custom-scrollbar">
          {/* Sound Effects Toggle */}
          <button
            type="button"
            onClick={toggleSfx}
            className={`w-full text-left flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1 ${
              settings.sfxEnabled ? 'bg-frog-50 border-frog-200' : 'bg-stone-50 border-transparent hover:bg-stone-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${settings.sfxEnabled ? 'bg-frog-100 text-frog-600' : 'bg-stone-200 text-stone-500'}`}>
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-stone-700">Sound Effects</div>
                <div className="text-[10px] text-stone-400">Success, error &amp; level sounds</div>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full relative transition-colors ${settings.sfxEnabled ? 'bg-frog-500' : 'bg-stone-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.sfxEnabled ? 'left-5' : 'left-1'}`} />
            </div>
          </button>

          {/* Auto-Start Music Toggle */}
          <button
            type="button"
            onClick={toggleAutoStart}
            className={`w-full text-left flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1 ${
              settings.autoStartMusic ? 'bg-frog-50 border-frog-200' : 'bg-stone-50 border-transparent hover:bg-stone-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${settings.autoStartMusic ? 'bg-frog-100 text-frog-600' : 'bg-stone-200 text-stone-500'}`}>
                <PlayCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-stone-700">Auto-Start Music</div>
                <div className="text-[10px] text-stone-400">Play background audio on load</div>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full relative transition-colors ${settings.autoStartMusic ? 'bg-frog-500' : 'bg-stone-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.autoStartMusic ? 'left-5' : 'left-1'}`} />
            </div>
          </button>

          {/* Strict Word Drill Toggle */}
          <button
            type="button"
            onClick={toggleStrictDrill}
            className={`w-full text-left flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1 ${
              settings.strictDrillEnabled ? 'bg-red-50 border-red-200' : 'bg-stone-50 border-transparent hover:bg-stone-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${settings.strictDrillEnabled ? 'bg-red-100 text-red-600' : 'bg-stone-200 text-stone-500'}`}>
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-stone-700">Strict Word Drill</div>
                <div className="text-[10px] text-stone-400">Force 15x repetition on error</div>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full relative transition-colors ${settings.strictDrillEnabled ? 'bg-red-500' : 'bg-stone-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.strictDrillEnabled ? 'left-5' : 'left-1'}`} />
            </div>
          </button>

          {/* Ghost Mode Toggle */}
          <button
            type="button"
            onClick={toggleGhost}
            className={`w-full text-left flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-1 ${
              settings.ghostEnabled ? 'bg-purple-50 border-purple-200' : 'bg-stone-50 border-transparent hover:bg-stone-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${settings.ghostEnabled ? 'bg-purple-100 text-purple-600' : 'bg-stone-200 text-stone-500'}`}>
                <Ghost className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-stone-700">Ghost Replay</div>
                <div className="text-[10px] text-stone-400">Race against your average speed</div>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full relative transition-colors ${settings.ghostEnabled ? 'bg-purple-500' : 'bg-stone-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.ghostEnabled ? 'left-5' : 'left-1'}`} />
            </div>
          </button>

          {/* Read Ahead Selector */}
          <div className={`rounded-xl border transition-all overflow-hidden ${settings.readAheadLevel !== 'NONE' ? 'bg-frog-50 border-frog-200' : 'bg-stone-50 border-transparent hover:bg-stone-100'}`}>
            <div className="p-3">
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${settings.readAheadLevel !== 'NONE' ? 'bg-frog-100 text-frog-600' : 'bg-stone-200 text-stone-500'}`}>
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-stone-700">Read Ahead Mode</div>
                  <div className="text-[10px] text-stone-400">Hide active words to train look-ahead</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 bg-stone-200/60 rounded-lg">
                {(['NONE', 'FOCUS', 'ULTRA', 'BLIND'] as ReadAheadLevel[]).map((level) => {
                  const labels = { NONE: 'Off', FOCUS: 'Focus', ULTRA: 'Ultra', BLIND: 'Blind' };
                  const bonuses = { NONE: '', FOCUS: '+10%', ULTRA: '+20%', BLIND: '+30%' };
                  const isActive = settings.readAheadLevel === level;

                  let activeClass = 'bg-white text-stone-700 shadow-sm';
                  if (isActive && level === 'FOCUS') activeClass = 'bg-frog-500 text-white shadow-sm';
                  if (isActive && level === 'ULTRA') activeClass = 'bg-purple-500 text-white shadow-sm';
                  if (isActive && level === 'BLIND') activeClass = 'bg-red-500 text-white shadow-sm';

                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setReadAheadLevel(level)}
                      className={`text-[10px] font-bold py-1.5 px-1 rounded-md transition-all flex flex-col items-center justify-center gap-0.5 focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1 ${
                        isActive ? activeClass : 'text-stone-500 hover:bg-white/60'
                      }`}
                    >
                      <span>{labels[level]}</span>
                      {bonuses[level] && <span className="text-[8px] opacity-80">{bonuses[level]}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Local Backup & Restore Section */}
          <div className="pt-4 border-t border-stone-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-stone-700 font-bold text-xs tracking-wide">
                <Database className="w-3.5 h-3.5 text-frog-500" /> Local Backup &amp; Restore
              </div>
              <span className="text-[10px] text-stone-400 font-mono">JSON</span>
            </div>

            {notice && (
              <div
                role="status"
                className={`mb-3 p-2.5 rounded-lg border text-xs font-medium flex items-start gap-2 ${
                  notice.type === 'success'
                    ? 'bg-frog-50 border-frog-200 text-frog-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {notice.type === 'success' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <span>{notice.message}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 hover:bg-frog-50 hover:border-frog-200 transition-all text-stone-600 hover:text-frog-600 focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1"
              >
                <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                <span className="text-xs font-bold">Backup File</span>
              </button>
              <button
                type="button"
                onClick={handleImportClick}
                className="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 hover:bg-frog-50 hover:border-frog-200 transition-all text-stone-600 hover:text-frog-600 relative focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1"
              >
                <Upload className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                <span className="text-xs font-bold">Restore</span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportFile}
                  accept=".json"
                  className="hidden"
                />
              </button>
            </div>

            <p className="mt-3 text-[11px] text-stone-400 leading-relaxed">
              Exports XP, coins, streaks, settings, history, mistake records, unlocked themes, and radio stations to a local JSON file.
            </p>
          </div>
        </div>

        <div className="p-4 bg-stone-50 text-center border-t border-stone-100">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-stone-500 hover:text-stone-700 focus:outline-none focus:underline"
          >
            Close
          </button>
        </div>
      </div>

      {/* In-App Restore Confirmation Dialog (replaces window.confirm) */}
      {pendingRestore && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-dialog-title"
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => {
            e.stopPropagation();
            setPendingRestore(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-sm p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="restore-dialog-title" className="text-base font-black text-stone-800 leading-tight">
                    Restore backup?
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">
                    This replaces your current data on this device.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                aria-label="Cancel restore"
                className="p-1 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-frog-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 text-xs space-y-2 tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Profile</span>
                <span className="font-bold text-stone-700">{pendingRestore.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Rank</span>
                <span className="font-bold text-stone-700">{pendingRestore.rank}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">XP · Coins</span>
                <span className="font-mono font-bold text-stone-700">
                  {pendingRestore.xp.toLocaleString()} XP · {pendingRestore.coins.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Streak</span>
                <span className="font-mono font-bold text-stone-700">{pendingRestore.streak}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                ref={cancelRestoreRef}
                type="button"
                onClick={() => setPendingRestore(null)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 transition-colors focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-frog-500 hover:bg-frog-600 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-frog-400 focus:ring-offset-1"
              >
                Restore Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsModal;
