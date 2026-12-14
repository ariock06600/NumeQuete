import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Folder,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import { evaluateSearchQuerySelection } from '../../utils/gameLogic';
import {
  playClick,
  playHint,
  playSuccess,
  speakFrench,
  stopSpeaking,
} from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

interface KeywordStep {
  question: string;
  wordChips: string[];
  requiredWords: string[];
  forbiddenWords: string[];
  goodResults: string[];
  noisyResults: string[];
  explanation: string;
}

const KEYWORD_STEPS: KeywordStep[] = [
  {
    question: '« Bonjour ordinateur, dis-moi comment vivent les manchots empereurs ! »',
    wordChips: ['bonjour', 'manchot', 'empereur', 'dis-moi', 'vie'],
    requiredWords: ['manchot', 'empereur'],
    forbiddenWords: ['bonjour', 'dis-moi'],
    goodResults: ['Le manchot empereur en Antarctique (Encyclopédie junior)', 'Mode de vie des manchots empereurs'],
    noisyResults: ['Chansons pour dire bonjour le matin', 'Formules de politesse'],
    explanation: 'Bravo ! Pas besoin de dire « bonjour » ou « dis-moi » : garde juste les mots importants (manchot, empereur).',
  },
  {
    question: '« Est-ce que tu sais combien de cœurs a la pieuvre géante ? »',
    wordChips: ['est-ce que', 'pieuvre', 'cœur', 'tu sais', 'nombre'],
    requiredWords: ['pieuvre', 'cœur'],
    forbiddenWords: ['est-ce que', 'tu sais'],
    goodResults: ['Pourquoi la pieuvre possède 3 cœurs (Science junior)'],
    noisyResults: ['Jeux de devinettes : est-ce que tu sais ?'],
    explanation: 'Exactement ! « pieuvre » et « cœur » donnent tout de suite la bonne fiche scientifique.',
  },
  {
    question: '« Je voudrais fabriquer un volcan avec du bicarbonate pour mon exposé. »',
    wordChips: ['je voudrais', 'expérience', 'volcan', 'bicarbonate', 'exposé'],
    requiredWords: ['volcan', 'bicarbonate'],
    forbiddenWords: ['je voudrais'],
    goodResults: ['Expérience facile : éruption au bicarbonate (Atelier sciences)'],
    noisyResults: ['Textes de lettres : je voudrais vous écrire...'],
    explanation: 'Super ! Les mots précis « volcan » et « bicarbonate » évitent les pages hors-sujet.',
  },
  {
    question: '« Quelle est la planète la plus proche du Soleil ? »',
    wordChips: ['quelle est', 'planète', 'proche', 'soleil', 'merci'],
    requiredWords: ['planète', 'proche', 'soleil'],
    forbiddenWords: ['quelle est', 'merci'],
    goodResults: ['Mercure : la planète la plus proche du Soleil (Observatoire junior)'],
    noisyResults: ['Cartes de remerciement « Merci beaucoup »'],
    explanation: 'Parfait ! En enlevant les petits mots inutiles, la recherche devient claire et rapide.',
  },
  {
    question: '« Où habitent les castors d’Europe et comment font-ils leurs barrages ? »',
    wordChips: ['castor', 'europe', 'barrage', 'où habitent', 'comment font'],
    requiredWords: ['castor', 'barrage'],
    forbiddenWords: ['où habitent', 'comment font'],
    goodResults: ['Le castor d’Europe et son barrage en bois (Nature enfants)'],
    noisyResults: ['Exercices de grammaire : comment et où'],
    explanation: 'Génial ! 2 ou 3 mots-clés précis suffisent pour trouver une excellente réponse.',
  },
];

export function W4Ce2MotsclesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = KEYWORD_STEPS[idx];
  const evaluation = evaluateSearchQuerySelection(
    selected,
    current.requiredWords,
    current.forbiddenWords
  );

  const toggleWord = (word: string) => {
    if (feedback) return;
    playClick();
    setSelected((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    );
  };

  const handleSearch = () => {
    if (feedback || selected.length === 0) return;
    stopSpeaking();
    const ok = evaluation.isExactMatch;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      message: ok
        ? current.explanation
        : `Astuce : garde surtout « ${current.requiredWords.join(' + ')} » sans les mots inutiles (${current.forbiddenWords.join(', ')}).`,
    });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= KEYWORD_STEPS.length) {
      onComplete(score, KEYWORD_STEPS.length);
      return;
    }
    setSelected([]);
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Recherche {idx + 1} sur {KEYWORD_STEPS.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            Choisis uniquement les bons mots-clés pour répondre à cette question :
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.question, 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15">
        <p className="text-xs text-slate-400 mb-1">Question de départ :</p>
        <p className="font-display text-lg text-amber-200">{current.question}</p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {current.wordChips.map((chip) => {
          const active = selected.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              disabled={Boolean(feedback)}
              aria-pressed={active}
              onClick={() => toggleWord(chip)}
              className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                active
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                  : 'bg-[#1A2947] text-slate-100 border-white/15 hover:border-amber-400/70'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Live simulated search bar & preview */}
      <div className="p-4 rounded-2xl bg-[#0E172A] border border-white/15 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-slate-200">
            <Search className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
            <span className="font-mono text-sky-200">
              {selected.length > 0 ? selected.join(' ') : 'Clique sur des mots ci-dessus...'}
            </span>
          </div>
          {!feedback && (
            <button
              type="button"
              disabled={selected.length === 0}
              onClick={handleSearch}
              className="px-4 py-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap"
            >
              Lancer la recherche
            </button>
          )}
        </div>

        <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-white/10">
          {selected.length === 0 ? (
            <p className="text-slate-400">Aperçu des résultats en direct ici...</p>
          ) : evaluation.hasNoise ? (
            current.noisyResults.map((res) => (
              <p key={res} className="text-amber-300">
                Résultat flou : {res}
              </p>
            ))
          ) : evaluation.isExactMatch ? (
            current.goodResults.map((res) => (
              <p key={res} className="text-emerald-300">
                Résultat précis : {res}
              </p>
            ))
          ) : (
            <p className="text-slate-300">Ajoute encore les mots principaux du sujet.</p>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            feedback.correct
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
              : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.correct ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p className="text-sm sm:text-base font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= KEYWORD_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const BOOKMARK_ITEMS = [
  {
    pageTitle: 'Fiche : Les étoiles et les planètes',
    urlHint: 'astronomie-junior.fr',
    correctFolder: 'Espace',
    explanation: 'Parfait ! Ce site va directement dans ton dossier de favoris Espace.',
  },
  {
    pageTitle: 'Le cycle de vie des tortues marines',
    urlHint: 'nature-enfants.org',
    correctFolder: 'Animaux',
    explanation: 'Bravo ! Les fiches sur les animaux sont rangées ensemble.',
  },
  {
    pageTitle: 'Visiter un château fort du Moyen Âge',
    urlHint: 'histoire-classe.fr',
    correctFolder: 'Histoire',
    explanation: 'Super ! Ton dossier Histoire garde les pages sur le passé.',
  },
  {
    pageTitle: 'La fusée Ariane et la Lune',
    urlHint: 'espace-sciences.fr',
    correctFolder: 'Espace',
    explanation: 'Bien vu ! Fusées et planètes rejoignent le dossier Espace.',
  },
  {
    pageTitle: 'Comment vivent les abeilles dans la ruche',
    urlHint: 'monde-insectes.org',
    correctFolder: 'Animaux',
    explanation: 'Oui ! Tu retrouves vite cette fiche dans le dossier Animaux.',
  },
  {
    pageTitle: 'Les inventions de Léonard de Vinci',
    urlHint: 'musee-histoire.fr',
    correctFolder: 'Histoire',
    explanation: 'Génial ! Tes 6 pages préférées sont bien classées dans les favoris.',
  },
];

const FOLDERS = ['Animaux', 'Espace', 'Histoire'] as const;

export function W4Ce2FavorisQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({
    Animaux: 0,
    Espace: 0,
    Histoire: 0,
  });
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = BOOKMARK_ITEMS[idx];

  const handleSort = (folder: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = folder === current.correctFolder;
    if (ok) {
      setScore((s) => s + 1);
      setCounts((prev) => ({ ...prev, [folder]: (prev[folder] ?? 0) + 1 }));
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      message: ok
        ? current.explanation
        : `Regarde le thème de la page : il fallait l’enregistrer dans « ${current.correctFolder} ».`,
    });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= BOOKMARK_ITEMS.length) {
      onComplete(score, BOOKMARK_ITEMS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <Bookmark className="w-4 h-4" aria-hidden="true" />
            <span>Favori {idx + 1} sur {BOOKMARK_ITEMS.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Dans quel dossier de favoris ranges-tu cette page ?
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(`Dans quel dossier de favoris ranges-tu : ${current.pageTitle}`, 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B1221] border border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-sky-300">{current.urlHint}</p>
          <p className="font-display text-xl font-bold text-white mt-0.5">{current.pageTitle}</p>
        </div>
        <span className="text-xs font-semibold text-amber-300 shrink-0">
          ★ Ajouté aux favoris
        </span>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {FOLDERS.map((folder) => {
          const isTarget = feedback && folder === current.correctFolder;
          return (
            <button
              key={folder}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleSort(folder)}
              className={`p-5 rounded-2xl border text-left transition-colors flex flex-col gap-2 ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <Folder className="w-6 h-6 text-amber-300" aria-hidden="true" />
                <span className="text-xs font-mono text-slate-300 tabular-nums">
                  {counts[folder] ?? 0} page(s)
                </span>
              </div>
              <span className="font-display text-lg font-bold">{folder}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            feedback.correct
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
              : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.correct ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p className="text-sm sm:text-base font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= BOOKMARK_ITEMS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
