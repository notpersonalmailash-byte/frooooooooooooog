import { COMMON_WORDS } from '../data/commonWords';
import { QUOTES } from '../data/quotes';
import { MistakeLearningStage, MistakeRecord } from '../types';

export interface DrillCard {
  id: string;
  targetWord: string;
  promptText: string;
  stage: Exclude<MistakeLearningStage, 'MASTERED'>;
  highlightBigram: string | null;
  highlightWord: string;
  isNeighborWarmup: boolean;
  isDueReview: boolean;
  stageLabel: string;
  tip: string;
}

export const STAGE_ORDER: Array<Exclude<MistakeLearningStage, 'MASTERED'>> = [
  'ISOLATE',
  'NEIGHBORS',
  'CONTEXT',
];

export const STAGE_REQUIRED_REPS: Record<Exclude<MistakeLearningStage, 'MASTERED'>, number> = {
  ISOLATE: 2,
  NEIGHBORS: 2,
  CONTEXT: 1,
};

const INTERVAL_LADDER_DAYS = [1, 3, 7, 14, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

const CLEAN_COMMON_WORDS: string[] = Array.from(
  new Set(
    COMMON_WORDS
      .map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))
      .filter((w) => w.length >= 3 && w.length <= 10)
  )
);

const NORMALIZED_QUOTE_WORDS: string[][] = QUOTES.map((q) =>
  q.quoteText
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .split(/\s+/)
    .map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))
    .filter((w) => w.length > 0)
);

export const cleanAlphaWord = (raw: string): string =>
  raw.toLowerCase().replace(/[^a-z]/g, '');

export const extractWeakBigram = (
  word: string,
  expectedChar?: string,
  charOffset?: number
): string => {
  const clean = cleanAlphaWord(word);
  if (clean.length <= 2) return clean;

  if (typeof charOffset === 'number' && charOffset >= 0 && charOffset < clean.length) {
    if (charOffset === 0) return clean.slice(0, 2);
    return clean.slice(charOffset - 1, charOffset + 1);
  }

  if (expectedChar) {
    const lowerChar = expectedChar.toLowerCase();
    const idx = clean.indexOf(lowerChar);
    if (idx === 0) return clean.slice(0, 2);
    if (idx > 0) return clean.slice(idx - 1, idx + 1);
  }

  const mid = Math.max(0, Math.floor(clean.length / 2) - 1);
  return clean.slice(mid, mid + 2);
};

export const createEmptyMistakeRecord = (word: string, now = Date.now()): MistakeRecord => ({
  word,
  mistakeCount: 1,
  lastMistake: now,
  slipPairs: {},
  weakBigrams: {},
  stage: 'ISOLATE',
  stageProgress: 0,
  reviewIntervalDays: 0,
  nextReviewAt: now,
  totalCleanReps: 0,
});

export const hydrateMistakeRecords = (
  mistakePool: string[],
  existing: Record<string, MistakeRecord>
): Record<string, MistakeRecord> => {
  const next = { ...existing };
  const now = Date.now();
  let changed = false;

  for (const rawWord of mistakePool) {
    const word = cleanAlphaWord(rawWord);
    if (!word) continue;
    if (!next[word]) {
      const record = createEmptyMistakeRecord(word, now);
      const bigram = extractWeakBigram(word);
      if (bigram) record.weakBigrams[bigram] = 1;
      next[word] = record;
      changed = true;
    } else if (next[word].stage === 'MASTERED') {
      next[word] = {
        ...next[word],
        stage: 'ISOLATE',
        stageProgress: 0,
        nextReviewAt: now,
      };
      changed = true;
    }
  }

  return changed ? next : existing;
};

export const recordMistakeEntry = (
  records: Record<string, MistakeRecord>,
  rawWord: string,
  expectedChar?: string,
  typedChar?: string,
  charOffset?: number,
  options?: { resetStage?: boolean }
): Record<string, MistakeRecord> => {
  const word = cleanAlphaWord(rawWord);
  if (!word) return records;

  const now = Date.now();
  const prev = records[word];
  const base: MistakeRecord = prev
    ? {
        ...prev,
        slipPairs: { ...prev.slipPairs },
        weakBigrams: { ...prev.weakBigrams },
      }
    : createEmptyMistakeRecord(word, now);

  if (prev) {
    base.mistakeCount += 1;
  }
  base.lastMistake = now;

  if (expectedChar && typedChar && expectedChar !== typedChar) {
    const slipKey = `${expectedChar.toLowerCase()}->${typedChar.toLowerCase()}`;
    base.slipPairs[slipKey] = (base.slipPairs[slipKey] || 0) + 1;
  }

  const bigram = extractWeakBigram(word, expectedChar, charOffset);
  if (bigram) {
    base.weakBigrams[bigram] = (base.weakBigrams[bigram] || 0) + 1;
  }

  if (options?.resetStage === false && base.stage !== 'MASTERED') {
    // Keep current learning stage during in-drill correction, just reset stage progress
    base.stageProgress = 0;
  } else {
    base.stage = 'ISOLATE';
    base.stageProgress = 0;
    base.reviewIntervalDays = 0;
  }
  base.nextReviewAt = now;

  return {
    ...records,
    [word]: base,
  };
};

export const getTopSlip = (
  record?: MistakeRecord
): { expected: string; typed: string; count: number } | null => {
  if (!record) return null;
  let bestKey: string | null = null;
  let bestCount = 0;

  for (const [key, count] of Object.entries(record.slipPairs)) {
    if (count > bestCount) {
      bestCount = count;
      bestKey = key;
    }
  }

  if (!bestKey) return null;
  const [expected, typed] = bestKey.split('->');
  if (!expected || !typed) return null;
  return { expected, typed, count: bestCount };
};

export const getTopBigram = (record?: MistakeRecord): string | null => {
  if (!record) return null;
  let bestBigram: string | null = null;
  let bestCount = 0;

  for (const [bigram, count] of Object.entries(record.weakBigrams)) {
    if (count > bestCount) {
      bestCount = count;
      bestBigram = bigram;
    }
  }

  if (bestBigram) return bestBigram;
  return extractWeakBigram(record.word);
};

export const getBigramNeighbors = (
  bigram: string,
  excludeWord: string,
  count = 4
): string[] => {
  const cleanExclude = cleanAlphaWord(excludeWord);
  if (!bigram || bigram.length < 2) {
    return CLEAN_COMMON_WORDS.filter((w) => w !== cleanExclude).slice(0, count);
  }

  const starts: string[] = [];
  const middles: string[] = [];
  const ends: string[] = [];

  for (const w of CLEAN_COMMON_WORDS) {
    if (w === cleanExclude) continue;
    const idx = w.indexOf(bigram);
    if (idx === -1) continue;
    if (idx === 0) starts.push(w);
    else if (idx + bigram.length === w.length) ends.push(w);
    else middles.push(w);

    if (starts.length >= 6 && middles.length >= 6 && ends.length >= 6) break;
  }

  // Pick from start, middle, and end to maximize positional variability
  const picked: string[] = [];
  const buckets = [starts, middles, ends];
  let round = 0;
  while (picked.length < count && round < 6) {
    let added = false;
    for (const bucket of buckets) {
      if (bucket[round] && picked.length < count) {
        picked.push(bucket[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }

  if (picked.length < count) {
    for (const w of CLEAN_COMMON_WORDS) {
      if (w !== cleanExclude && !picked.includes(w)) {
        picked.push(w);
        if (picked.length >= count) break;
      }
    }
  }

  return picked;
};

export const getBigramPositionLabel = (word: string, bigram: string | null): string => {
  if (!bigram) return '';
  const idx = word.indexOf(bigram);
  if (idx === -1) return '';
  if (idx === 0) return 'start';
  if (idx + bigram.length === word.length) return 'end';
  return 'middle';
};

export const buildContextPhrase = (targetWord: string, bigram: string | null): string => {
  const cleanTarget = cleanAlphaWord(targetWord);

  // Prefer a short natural 3-word snippet from real quotes containing the target word
  for (const words of NORMALIZED_QUOTE_WORDS) {
    const idx = words.indexOf(cleanTarget);
    if (idx !== -1 && words.length >= 3) {
      const start = Math.max(0, Math.min(idx - 1, words.length - 3));
      const slice = words.slice(start, start + 3);
      if (slice.length === 3 && new Set(slice).size === 3) {
        return slice.join(' ');
      }
    }
  }

  // Fallback: combine with real bigram-neighbor words (never identical back-to-back)
  const neighbors = getBigramNeighbors(bigram || extractWeakBigram(cleanTarget), cleanTarget, 2);
  if (neighbors.length >= 2) {
    return `${neighbors[0]} ${cleanTarget} ${neighbors[1]}`;
  }
  return `${neighbors[0] || 'and'} ${cleanTarget} now`;
};

export const advanceMistakeRecord = (
  records: Record<string, MistakeRecord>,
  targetWord: string,
  wasTargetWord: boolean
): { nextRecords: Record<string, MistakeRecord>; masteredNow: boolean } => {
  const word = cleanAlphaWord(targetWord);
  const existing = records[word];
  if (!existing) return { nextRecords: records, masteredNow: false };

  const now = Date.now();
  const updated: MistakeRecord = {
    ...existing,
    totalCleanReps: existing.totalCleanReps + 1,
  };

  if (!wasTargetWord) {
    // Neighbor warm-up rep still contributes to stage 2 progress
    if (updated.stage === 'NEIGHBORS') {
      updated.stageProgress += 1;
      if (updated.stageProgress >= STAGE_REQUIRED_REPS.NEIGHBORS) {
        updated.stage = 'CONTEXT';
        updated.stageProgress = 0;
      }
    }
    return { nextRecords: { ...records, [word]: updated }, masteredNow: false };
  }

  if (updated.stage === 'MASTERED') {
    const currentIdx = INTERVAL_LADDER_DAYS.indexOf(updated.reviewIntervalDays);
    const nextInterval =
      INTERVAL_LADDER_DAYS[Math.min(INTERVAL_LADDER_DAYS.length - 1, currentIdx + 1)];
    updated.reviewIntervalDays = nextInterval;
    updated.nextReviewAt = now + nextInterval * DAY_MS;
    return { nextRecords: { ...records, [word]: updated }, masteredNow: false };
  }

  updated.stageProgress += 1;
  const required = STAGE_REQUIRED_REPS[updated.stage];

  if (updated.stageProgress >= required) {
    if (updated.stage === 'ISOLATE') {
      updated.stage = 'NEIGHBORS';
      updated.stageProgress = 0;
    } else if (updated.stage === 'NEIGHBORS') {
      updated.stage = 'CONTEXT';
      updated.stageProgress = 0;
    } else if (updated.stage === 'CONTEXT') {
      updated.stage = 'MASTERED';
      updated.stageProgress = 0;
      const nextInterval =
        updated.reviewIntervalDays > 0
          ? INTERVAL_LADDER_DAYS[
              Math.min(
                INTERVAL_LADDER_DAYS.length - 1,
                INTERVAL_LADDER_DAYS.indexOf(updated.reviewIntervalDays) + 1
              )
            ]
          : INTERVAL_LADDER_DAYS[0];
      updated.reviewIntervalDays = nextInterval;
      updated.nextReviewAt = now + nextInterval * DAY_MS;
      return { nextRecords: { ...records, [word]: updated }, masteredNow: true };
    }
  }

  return { nextRecords: { ...records, [word]: updated }, masteredNow: false };
};

export const getDueReviewWords = (records: Record<string, MistakeRecord>): MistakeRecord[] => {
  const now = Date.now();
  return Object.values(records)
    .filter((r) => r.stage === 'MASTERED' && r.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
};

export const getUpcomingReviews = (records: Record<string, MistakeRecord>): MistakeRecord[] => {
  const now = Date.now();
  return Object.values(records)
    .filter((r) => r.stage === 'MASTERED' && r.nextReviewAt > now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
};

export const formatReviewTiming = (timestamp: number): string => {
  const diffMs = timestamp - Date.now();
  if (diffMs <= 0) return 'Due now';
  const hours = Math.round(diffMs / (60 * 60 * 1000));
  if (hours < 24) return `In ${Math.max(1, hours)}h`;
  const days = Math.round(diffMs / DAY_MS);
  return `In ${days} day${days === 1 ? '' : 's'}`;
};

export const pickNextDrillCard = (
  activeWords: string[],
  records: Record<string, MistakeRecord>,
  lastTargetWord: string | null,
  lastPromptText: string | null,
  forceDueReview = false
): DrillCard | null => {
  if (activeWords.length === 0) return null;

  // Prefer a word different from the last one (interleaved contextual interference)
  const candidates = activeWords.filter((w) => w !== lastTargetWord);
  const chosenWord =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : activeWords[0];

  const record = records[chosenWord] || createEmptyMistakeRecord(chosenWord);
  const bigram = getTopBigram(record);
  const slip = getTopSlip(record);
  const activeStage: Exclude<MistakeLearningStage, 'MASTERED'> =
    forceDueReview || record.stage === 'MASTERED' ? 'CONTEXT' : record.stage;

  // Never repeat the exact same isolated word twice in a row — insert a bigram neighbor warm-up!
  if (activeStage === 'ISOLATE' && lastPromptText === chosenWord) {
    const neighbors = getBigramNeighbors(bigram || extractWeakBigram(chosenWord), chosenWord, 4);
    const neighbor = neighbors.find((n) => n !== lastPromptText) || neighbors[0];
    if (neighbor) {
      const pos = getBigramPositionLabel(neighbor, bigram);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetWord: chosenWord,
        promptText: neighbor,
        stage: 'ISOLATE',
        highlightBigram: bigram,
        highlightWord: neighbor,
        isNeighborWarmup: true,
        isDueReview: forceDueReview,
        stageLabel: '1. Isolate · Reset rhythm',
        tip: bigram
          ? `Warm-up word with "${bigram}"${pos ? ` (${pos})` : ''} so you re-plan each move.`
          : 'Type a different word first to break autopilot rhythm.',
      };
    }
  }

  if (activeStage === 'NEIGHBORS') {
    const neighbors = getBigramNeighbors(bigram || extractWeakBigram(chosenWord), chosenWord, 4);
    const pick =
      neighbors.find((n) => n !== lastPromptText) ||
      neighbors[record.stageProgress % Math.max(1, neighbors.length)] ||
      chosenWord;
    const pos = getBigramPositionLabel(pick, bigram);
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetWord: chosenWord,
      promptText: pick,
      stage: 'NEIGHBORS',
      highlightBigram: bigram,
      highlightWord: pick,
      isNeighborWarmup: pick !== chosenWord,
      isDueReview: forceDueReview,
      stageLabel: '2. Bigram neighbors',
      tip: bigram
        ? `Practicing "${bigram}"${pos ? ` at the ${pos}` : ''} for your weak word "${chosenWord}".`
        : `Varied neighbor drill to reinforce "${chosenWord}".`,
    };
  }

  if (activeStage === 'CONTEXT') {
    const phrase = buildContextPhrase(chosenWord, bigram);
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetWord: chosenWord,
      promptText: phrase,
      stage: 'CONTEXT',
      highlightBigram: bigram,
      highlightWord: chosenWord,
      isNeighborWarmup: false,
      isDueReview: forceDueReview,
      stageLabel: forceDueReview ? 'Spaced review · Context' : '3. Context transfer',
      tip: forceDueReview
        ? `Scheduled check-in for "${chosenWord}" inside a natural phrase.`
        : `Type "${chosenWord}" cleanly with real word boundaries around it.`,
    };
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    targetWord: chosenWord,
    promptText: chosenWord,
    stage: 'ISOLATE',
    highlightBigram: bigram,
    highlightWord: chosenWord,
    isNeighborWarmup: false,
    isDueReview: false,
    stageLabel: '1. Isolate · Slow pace',
    tip: slip
      ? `Last slip: aimed for "${slip.expected}", hit "${slip.typed}". Slow down 50% for a clean rep.`
      : bigram
        ? `Focus on the "${bigram}" transition at a calm, accurate pace.`
        : 'Slow down and aim for zero errors.',
  };
};
