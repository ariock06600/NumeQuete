import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Folder,
  FolderOpen,
  Lock,
  Save,
  XCircle,
} from 'lucide-react';
import { isCleanFilename } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const EXTENSION_SCENARIOS = [
  {
    kind: 'choice' as const,
    prompt: 'Tu reçois un document figé prêt à être lu ou imprimé sur n’importe quel ordinateur : quelle extension a-t-il ?',
    target: '.pdf',
    options: [
      { id: '.pdf', label: '.pdf (Document portable prêt à lire)' },
      { id: '.mp3', label: '.mp3 (Fichier audio)' },
      { id: '.jpg', label: '.jpg (Photographie)' },
      { id: '.exe', label: '.exe (Programme exécutable)' },
    ],
    explanation: 'Le format .pdf conserve exactement la mise en page sur tous les écrans.',
  },
  {
    kind: 'choice' as const,
    prompt: 'Tu viens d’écrire un texte dans un traitement de texte libre (LibreOffice Writer) pour pouvoir le modifier demain. Quelle extension choisis-tu ?',
    target: '.odt',
    options: [
      { id: '.odt', label: '.odt (Document texte modifiable)' },
      { id: '.png', label: '.png (Image)' },
      { id: '.wav', label: '.wav (Son non compressé)' },
      { id: '.mp4', label: '.mp4 (Vidéo)' },
    ],
    explanation: 'L’extension .odt correspond à un fichier de traitement de texte ouvert et modifiable.',
  },
  {
    kind: 'filename' as const,
    prompt: 'Quel nom de fichier est le plus propre, clair et sûr pour retrouver ton exposé sur les volcans ?',
    candidates: [
      { id: 'doc1 final été!!.odt', label: 'doc1 final été!!.odt' },
      { id: 'expose_volcans_cm1.odt', label: 'expose_volcans_cm1.odt' },
      { id: 'sans_titre', label: 'sans_titre' },
    ],
    explanation: 'Un bon nom de fichier décrit le contenu, évite espaces et accents, et garde son extension (.odt).',
  },
  {
    kind: 'choice' as const,
    prompt: 'Tu as déjà un fichier nommé "recette_v1.odt". Tu le modifies et tu veux garder l’ancienne version intacte tout en créant "recette_v2.odt". Que cliques-tu ?',
    target: 'save-as',
    options: [
      { id: 'save', label: 'Enregistrer (écrase le fichier actuel)' },
      { id: 'save-as', label: 'Enregistrer sous (crée un nouveau fichier avec un nouveau nom)' },
      { id: 'close', label: 'Fermer sans enregistrer' },
    ],
    explanation: '« Enregistrer sous » permet de changer le nom ou le dossier pour conserver une copie séparée.',
  },
  {
    kind: 'choice' as const,
    prompt: 'Tu veux illustrer ton exposé avec une photo légère qui s’ouvre vite. Quelle extension d’image reconnais-tu ?',
    target: '.jpg',
    options: [
      { id: '.jpg', label: '.jpg' },
      { id: '.odt', label: '.odt' },
      { id: '.mp3', label: '.mp3' },
      { id: '.txt', label: '.txt' },
    ],
    explanation: 'Les photos numériques utilisent très souvent le format .jpg (ou .png).',
  },
];

export function Cm1ExtensionsQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const item = EXTENSION_SCENARIOS[idx];

  const handleSelectChoice = (chosenId: string) => {
    if (feedback) return;
    const ok =
      item.kind === 'choice' ? chosenId === item.target : isCleanFilename(chosenId);
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: item.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= EXTENSION_SCENARIOS.length) {
      onComplete(score, EXTENSION_SCENARIOS.length);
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
          Dossier {idx + 1} sur {EXTENSION_SCENARIOS.length}
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {item.prompt}
        </h2>
      </div>

      <div className="space-y-3">
        {item.kind === 'choice'
          ? item.options.map((opt) => {
              const isTarget = feedback && opt.id === item.target;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleSelectChoice(opt.id)}
                  className={`w-full p-4 rounded-2xl border text-left font-medium transition-colors ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <span className="font-mono font-semibold">{opt.label}</span>
                </button>
              );
            })
          : item.candidates.map((cand) => {
              const isClean = isCleanFilename(cand.id);
              const isTarget = feedback && isClean;
              return (
                <button
                  key={cand.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleSelectChoice(cand.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-colors ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <span className="font-mono font-semibold text-base block">
                    {cand.label}
                  </span>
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
            <span>{idx + 1 >= EXTENSION_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const FOLDER_TREE = [
  {
    id: 'perso',
    label: 'Espace Personnel (Camille)',
  },
  { id: 'commun', label: 'Dossier Commun de la Classe (Lecture seule)' },
];

const SESSION_SCENARIOS = [
  {
    type: 'tree' as const,
    prompt: 'Où dois-tu enregistrer ton schéma "cycle_eau.png" pour le retrouver dans ton cours de Sciences ?',
    target: 'sciences',
    explanation: 'Ton travail personnel de sciences se range dans Espace Personnel > École CM1 > Sciences.',
  },
  {
    type: 'tree' as const,
    prompt: 'Tu veux ouvrir une fiche déposée par l’enseignant pour toute la classe, mais sans pouvoir la supprimer. Où se trouve-t-elle ?',
    target: 'commun',
    explanation: 'Le Dossier Commun en lecture seule permet à tous les élèves de consulter les fiches sans les effacer.',
  },
  {
    type: 'choice' as const,
    prompt: 'La séance en salle informatique est terminée. Un autre élève va utiliser ce poste après toi. Que fais-tu ?',
    target: 'logout',
    options: [
      { id: 'screen', label: 'Éteindre seulement le bouton de l’écran' },
      { id: 'logout', label: 'Enregistrer mes fichiers puis cliquer sur « Fermer la session »' },
      { id: 'leave', label: 'Laisser ma session ouverte pour gagner du temps' },
    ],
    explanation: 'Fermer sa session protège tes fichiers et permet au camarade suivant d’ouvrir son propre espace.',
  },
  {
    type: 'choice' as const,
    prompt: 'Ton fichier "expose_cm1.odt" est enregistré uniquement sur le Bureau de l’ordinateur n°4. Pourras-tu le modifier depuis l’ordinateur n°12 ?',
    target: 'personal-space',
    options: [
      { id: 'yes-desk', label: 'Oui, le Bureau local est identique partout sans espace personnel' },
      { id: 'personal-space', label: 'Non, il faut l’enregistrer dans son Espace Personnel réseau ou sur une clé USB' },
    ],
    explanation: 'Le disque local reste sur un seul poste ; ton Espace Personnel te suit sur tous les ordinateurs de l’école.',
  },
];

export function Cm1SessionQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const item = SESSION_SCENARIOS[idx];

  const handleSelect = (chosenId: string) => {
    if (feedback) return;
    const ok = chosenId === item.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: item.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= SESSION_SCENARIOS.length) {
      onComplete(score, SESSION_SCENARIOS.length);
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
          Étape {idx + 1} sur {SESSION_SCENARIOS.length}
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {item.prompt}
        </h2>
      </div>

      {item.type === 'tree' ? (
        <div className="p-5 rounded-2xl bg-[#0B1221] border border-white/15 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <FolderOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>{FOLDER_TREE[0].label}</span>
            </div>

            <div className="pl-6 space-y-2.5 border-l border-white/15 ml-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <FolderOpen className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>École CM1</span>
              </div>

              <div className="pl-6 flex flex-wrap gap-2.5">
                {['maths', 'sciences'].map((subId) => {
                  const label = subId === 'maths' ? 'Mathématiques' : 'Sciences';
                  const isTarget = feedback && subId === item.target;
                  return (
                    <button
                      key={subId}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleSelect(subId)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                        isTarget
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                          : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                      }`}
                    >
                      <Folder className="w-4 h-4 text-amber-300" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleSelect('loisirs')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-sm font-semibold text-white transition-colors"
                >
                  <Folder className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Loisirs & Dessins</span>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleSelect('commun')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                  feedback && item.target === 'commun'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                }`}
              >
                <Lock className="w-4 h-4 text-slate-300" aria-hidden="true" />
                <span>{FOLDER_TREE[1].label}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {item.options.map((opt) => {
            const isTarget = feedback && opt.id === item.target;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleSelect(opt.id)}
                className={`w-full p-4 rounded-2xl border text-left font-medium transition-colors flex items-center gap-3 ${
                  isTarget
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                }`}
              >
                <Save className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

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
            <span>{idx + 1 >= SESSION_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
