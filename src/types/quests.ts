export type GradeLevel = 'CE1' | 'CE2' | 'CM1' | 'CM2' | '6ème';

export type AppView = 'home' | 'quests' | 'worlds' | 'trophies';

export type QuestId =
  | 'ce1-bureau'
  | 'ce1-clavier'
  | 'ce2-cartable'
  | 'ce2-touches'
  | 'cm1-extensions'
  | 'cm1-session'
  | 'cm2-depannage'
  | 'cm2-raccourcis'
  | '6e-reseau'
  | '6e-chemins'
  | 'w2-ce1-soin'
  | 'w2-ce1-gentil'
  | 'w2-ce2-prive'
  | 'w2-ce2-mdp'
  | 'w2-cm1-pieges'
  | 'w2-cm1-respect'
  | 'w2-cm2-droits'
  | 'w2-cm2-cyber'
  | 'w2-6e-donnees'
  | 'w2-6e-verite'
  | 'w3-ce1-affiche'
  | 'w3-ce1-histoire'
  | 'w3-ce2-texte'
  | 'w3-ce2-image'
  | 'w3-cm1-tableau'
  | 'w3-cm1-diapo'
  | 'w3-cm2-formules'
  | 'w3-cm2-mise-en-page'
  | 'w3-6e-tableur'
  | 'w3-6e-multimedia'
  | 'w4-ce1-boussole'
  | 'w4-ce1-tri'
  | 'w4-ce2-motscles'
  | 'w4-ce2-favoris'
  | 'w4-cm1-adresses'
  | 'w4-cm1-resultats'
  | 'w4-cm2-operateurs'
  | 'w4-cm2-fiabilite'
  | 'w4-6e-enquete'
  | 'w4-6e-veille'
  | 'w5-ce1-carte'
  | 'w5-ce1-poli'
  | 'w5-ce2-message'
  | 'w5-ce2-colis'
  | 'w5-cm1-repondre'
  | 'w5-cm1-poids'
  | 'w5-cm2-netiquette'
  | 'w5-cm2-entraide'
  | 'w5-6e-messagerie'
  | 'w5-6e-collab';

export interface GradeLevelMeta {
  id: GradeLevel;
  label: string;
  ageHint: string;
  tierLabel: string;
  difficultyRank: number; // 1 to 5
  subtitle: string;
  focusSummary: string;
}

export interface WorldItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  status: 'active' | 'upcoming';
  imagePath?: string;
  skillsPreview: string[];
  gradeRange: string;
}

export interface QuestDefinition {
  id: QuestId;
  worldId: number;
  grade: GradeLevel;
  orderInGrade: number;
  title: string;
  shortGoal: string;
  mechanicLabel: string;
  estimatedMinutes: number;
  difficultyRank: number;
  skillsValidated: string[];
}

export interface QuestResultRecord {
  questId: QuestId;
  bestScore: number;
  maxScore: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
  lastPlayedAt: string;
}

export interface PlayerProgress {
  selectedGrade: GradeLevel;
  xp: number;
  results: Partial<Record<QuestId, QuestResultRecord>>;
}
