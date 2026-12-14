import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Folder,
  Image as ImageIcon,
  Music,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

type FolderCategory = 'Images' | 'Textes' | 'Musique' | 'Devoirs';

const CARTABLE_FILES: Array<{
  name: string;
  description: string;
  folder: FolderCategory;
  reason: string;
}> = [
  {
    name: 'photo_sortie_zoo.jpg',
    description: 'Une photo prise avec la tablette de la classe',
    folder: 'Images',
    reason: 'Les photos et dessins se rangent dans le dossier Images.',
  },
  {
    name: 'poesie_automne.odt',
    description: 'Un texte tapé pour la récitation de mardi',
    folder: 'Textes',
    reason: 'Une rédaction ou poésie va dans le dossier Textes.',
  },
  {
    name: 'chanson_chorale.mp3',
    description: 'L’enregistrement audio de la chorale',
    folder: 'Musique',
    reason: 'Un fichier audio (.mp3) se range dans le dossier Musique.',
  },
  {
    name: 'exercice_tables_ce2.pdf',
    description: 'La fiche de révision donnée par la maîtresse',
    folder: 'Devoirs',
    reason: 'Les fiches de travail scolaire vont dans le dossier Devoirs.',
  },
  {
    name: 'dessin_volcan.png',
    description: 'Ton schéma coloré du volcan',
    folder: 'Images',
    reason: 'Un dessin numérique (.png) est une image.',
  },
  {
    name: 'comptine_anglaise.wav',
    description: 'La piste sonore pour écouter l’accent',
    folder: 'Musique',
    reason: 'Les pistes sonores (.wav) appartiennent au dossier Musique.',
  },
  {
    name: 'lettre_correspondant.txt',
    description: 'Un petit message écrit pour ton correspondant',
    folder: 'Textes',
    reason: 'Les lettres et histoires écrites vont dans Textes.',
  },
  {
    name: 'probleme_geometrie.pdf',
    description: 'La leçon de géométrie à réviser',
    folder: 'Devoirs',
    reason: 'Une fiche de leçon ou d’exercice scolaire se range dans Devoirs.',
  },
];

const FOLDERS: Array<{ id: FolderCategory; label: string; icon: typeof ImageIcon }> = [
  { id: 'Images', label: 'Images', icon: ImageIcon },
  { id: 'Textes', label: 'Textes', icon: FileText },
  { id: 'Musique', label: 'Musique', icon: Music },
  { id: 'Devoirs', label: 'Devoirs', icon: BookOpen },
];

export function Ce2CartableQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const file = CARTABLE_FILES[idx];

  const handleSort = (folder: FolderCategory) => {
    if (feedback) return;
    const ok = folder === file.folder;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      message: ok ? `Bien rangé ! ${file.reason}` : `Pas tout à fait : ${file.reason}`,
    });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= CARTABLE_FILES.length) {
      onComplete(score, CARTABLE_FILES.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-lg aspect-[4/3]">
          <IllustratedImage
            src={ASSETS.folderBackpack}
            alt="Cartable numérique illustré avec dossiers colorés"
            className="w-full h-full object-cover rounded-xl"
          />
        </div>

        <div className="md:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-amber-300">
            Fichier {idx + 1} sur {CARTABLE_FILES.length}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Dans quel coffre ranges-tu ce fichier ?
          </h2>
          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15">
            <p className="font-mono text-base font-semibold text-amber-300">
              {file.name}
            </p>
            <p className="text-sm text-slate-300 mt-1">{file.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {FOLDERS.map((folder) => {
              const Icon = folder.icon;
              const isTarget = feedback && folder.id === file.folder;
              return (
                <button
                  key={folder.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleSort(folder.id)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-colors ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <Folder className="w-5 h-5 text-amber-300" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-semibold text-sm block">{folder.label}</span>
                    <Icon className="w-3.5 h-3.5 text-slate-400 mt-0.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= CARTABLE_FILES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const TYPING_FIX_TASKS = [
  {
    broken: 'l ecole commence a huit heures',
    fixed: 'L’école commence à huit heures.',
    prompt: 'Que manque-t-il au mot "l ecole" pour être écrit correctement ?',
    target: 'apostrophe',
    options: [
      { id: 'apostrophe', label: "Une apostrophe (') et l’accent (é)" },
      { id: 'entree', label: 'Deux retours à la ligne' },
      { id: 'effacer', label: 'Tout effacer avec Retour arrière' },
    ],
    explanation: "Sur un clavier français, l’apostrophe est sur la touche 4 et le « é » sur la touche 2.",
  },
  {
    broken: 'bonjour les amis',
    fixed: 'Bonjour les amis !',
    prompt: 'Comment mettre un grand B au début de "bonjour" ?',
    target: 'shift',
    options: [
      { id: 'shift', label: 'Maintenir Majuscule (Shift) + taper B' },
      { id: 'espace', label: 'Appuyer trois fois sur Espace' },
      { id: 'tab', label: 'Appuyer sur Tabulation' },
    ],
    explanation: 'Pour une seule majuscule en début de phrase, on maintient Shift puis on appuie sur la lettre.',
  },
  {
    broken: 'Mon chattt dort sur le tapis.',
    fixed: 'Mon chat dort sur le tapis.',
    prompt: 'Comment corriger rapidement les deux "t" en trop dans "chattt" ?',
    target: 'backspace',
    options: [
      { id: 'backspace', label: 'Placer le curseur après "chattt" et taper 2× Retour arrière ⌫' },
      { id: 'caps', label: 'Activer Verrouillage Majuscule' },
      { id: 'enter', label: 'Appuyer sur Entrée' },
    ],
    explanation: 'La touche Retour arrière supprime les lettres en trop une par une.',
  },
  {
    broken: 'Voici ma liste : pommes poires',
    fixed: 'Voici ma liste :\n- pommes\n- poires',
    prompt: 'Quelle touche permet de placer "pommes" et "poires" chacun sur sa ligne ?',
    target: 'enter',
    options: [
      { id: 'enter', label: 'La touche Entrée ↵' },
      { id: 'apostrophe', label: 'La touche Apostrophe' },
      { id: 'shift', label: 'La touche Majuscule' },
    ],
    explanation: 'La touche Entrée crée un nouveau paragraphe sur la ligne du dessous.',
  },
  {
    broken: 'Quelle belle journée2',
    fixed: 'Quelle belle journée !',
    prompt: 'Le chiffre 2 est apparu au lieu du « é » ou du point d’exclamation. Pourquoi ?',
    target: 'shift-num',
    options: [
      { id: 'shift-num', label: 'Sur AZERTY, les chiffres en haut demandent Majuscule (Shift) ; sans Shift on tape « é »' },
      { id: 'mouse', label: 'La souris était débranchée' },
      { id: 'printer', label: 'L’imprimante était éteinte' },
    ],
    explanation: 'Sur un clavier AZERTY, la rangée du haut donne « é », « è », « ç », « à » directement, et les chiffres avec Shift.',
  },
];

export function Ce2TouchesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const task = TYPING_FIX_TASKS[idx];

  const handleChoose = (optId: string) => {
    if (feedback) return;
    const ok = optId === task.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: task.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= TYPING_FIX_TASKS.length) {
      onComplete(score, TYPING_FIX_TASKS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1">
          Correction {idx + 1} sur {TYPING_FIX_TASKS.length}
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {task.prompt}
        </h2>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B1221] border border-white/15 text-slate-100 font-mono text-base sm:text-lg whitespace-pre-line">
        <span className="text-xs text-amber-300 block mb-2">
          {feedback ? 'Texte corrigé :' : 'Texte saisi à corriger :'}
        </span>
        {feedback ? task.fixed : task.broken}
      </div>

      <div className="space-y-3">
        {task.options.map((opt) => {
          const isTarget = feedback && opt.id === task.target;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`w-full p-4 rounded-2xl border text-left font-medium transition-colors ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= TYPING_FIX_TASKS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
