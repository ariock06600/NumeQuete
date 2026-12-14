import type {
  GradeLevel,
  PlayerProgress,
  QuestDefinition,
  QuestId,
} from '../types/quests';

export const STORAGE_KEY = 'numequete_progress_v1';

export function createInitialProgress(defaultGrade: GradeLevel = 'CE1'): PlayerProgress {
  return {
    selectedGrade: defaultGrade,
    xp: 0,
    results: {},
  };
}

export function calculateStars(score: number, maxScore: number): 0 | 1 | 2 | 3 {
  if (maxScore <= 0 || score <= 0) {
    return 0;
  }
  const ratio = score / maxScore;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.45) return 1;
  return 0;
}

export function calculateXpGain(
  stars: 0 | 1 | 2 | 3,
  difficultyRank: number,
  previousBestStars: 0 | 1 | 2 | 3
): number {
  const clampedRank = Math.max(1, Math.min(5, difficultyRank));
  if (stars === 0) {
    return 10; // Participation encouragement for young learners
  }
  const baseForStars = stars * 25 * clampedRank;
  if (previousBestStars === 0) {
    return baseForStars;
  }
  if (stars > previousBestStars) {
    return (stars - previousBestStars) * 20 * clampedRank;
  }
  return 15; // Replay practice bonus
}

export function recordQuestAttempt(
  progress: PlayerProgress,
  questId: QuestId,
  score: number,
  maxScore: number,
  difficultyRank: number,
  nowIso: string = new Date().toISOString()
): {
  next: PlayerProgress;
  starsEarned: 0 | 1 | 2 | 3;
  xpAdded: number;
} {
  const safeMax = Math.max(1, maxScore);
  const clampedScore = Math.max(0, Math.min(safeMax, score));
  const starsEarned = calculateStars(clampedScore, safeMax);
  const existing = progress.results[questId];
  const prevStars = existing?.stars ?? 0;
  const xpAdded = calculateXpGain(starsEarned, difficultyRank, prevStars);

  const nextRecord = {
    questId,
    bestScore: existing ? Math.max(existing.bestScore, clampedScore) : clampedScore,
    maxScore: safeMax,
    stars: (existing ? Math.max(existing.stars, starsEarned) : starsEarned) as 0 | 1 | 2 | 3,
    attempts: (existing?.attempts ?? 0) + 1,
    lastPlayedAt: nowIso,
  };

  return {
    next: {
      ...progress,
      xp: progress.xp + xpAdded,
      results: {
        ...progress.results,
        [questId]: nextRecord,
      },
    },
    starsEarned,
    xpAdded,
  };
}

export function getWorldMasteryStats(
  progress: PlayerProgress,
  quests: QuestDefinition[]
): {
  completedCount: number;
  totalCount: number;
  totalStars: number;
  maxStars: number;
  percent: number;
} {
  const totalCount = quests.length;
  const maxStars = totalCount * 3;
  let completedCount = 0;
  let totalStars = 0;

  for (const quest of quests) {
    const rec = progress.results[quest.id];
    if (rec && rec.stars >= 1) {
      completedCount += 1;
      totalStars += rec.stars;
    }
  }

  const percent = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;
  return {
    completedCount,
    totalCount,
    totalStars,
    maxStars,
    percent,
  };
}

export function getGradeStats(
  progress: PlayerProgress,
  grade: GradeLevel,
  quests: QuestDefinition[]
): {
  completedCount: number;
  totalCount: number;
  totalStars: number;
  maxStars: number;
} {
  const gradeQuests = quests.filter((q) => q.grade === grade);
  return getWorldMasteryStats(progress, gradeQuests);
}

export function getPlayerRankLabel(xp: number): string {
  if (xp >= 1200) return 'Architecte du Numérique';
  if (xp >= 700) return "Maître de l'Atelier";
  if (xp >= 350) return 'Explorateur Agile';
  if (xp >= 120) return 'Apprenti Curieux';
  return 'Nouveau Voyageur';
}

export function loadProgress(storage?: Pick<Storage, 'getItem'>): PlayerProgress {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!targetStorage) return createInitialProgress();

  try {
    const raw = targetStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const validGrades: GradeLevel[] = ['CE1', 'CE2', 'CM1', 'CM2', '6ème'];
    const selectedGrade = validGrades.includes(parsed.selectedGrade as GradeLevel)
      ? (parsed.selectedGrade as GradeLevel)
      : 'CE1';
    return {
      selectedGrade,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      results: parsed.results && typeof parsed.results === 'object' ? parsed.results : {},
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(
  progress: PlayerProgress,
  storage?: Pick<Storage, 'setItem'>
): void {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!targetStorage) return;
  try {
    targetStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues safely
  }
}
