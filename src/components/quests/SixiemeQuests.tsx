import { useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu, RotateCcw, XCircle } from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { isStrictlyAscendingSizes, type StorageUnit } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

type NetworkNodeId = 'workstation' | 'switch' | 'wifi' | 'server' | 'printer';

const NETWORK_NODES: Array<{
  id: NetworkNodeId;
  label: string;
  xPercent: number;
  yPercent: number;
}> = [
  { id: 'workstation', label: 'Poste élève', xPercent: 21, yPercent: 26 },
  { id: 'switch', label: 'Commutateur (Switch)', xPercent: 49, yPercent: 49 },
  { id: 'wifi', label: 'Borne Wi-Fi', xPercent: 65, yPercent: 28 },
  { id: 'server', label: 'Serveur / Cloud scolaire', xPercent: 84, yPercent: 22 },
  { id: 'printer', label: 'Imprimante réseau', xPercent: 76, yPercent: 70 },
];

const NETWORK_QUESTIONS = [
  {
    prompt: 'Quel appareil central relie par câble tous les postes de la salle vers les autres équipements ?',
    target: 'switch' as const,
    explanation: 'Le commutateur (switch) distribue les données entre les différents appareils câblés du réseau local.',
  },
  {
    prompt: 'Où sont stockés tes documents personnels pour pouvoir les ouvrir depuis n’importe quel poste du collège ?',
    target: 'server' as const,
    explanation: 'Le serveur scolaire (ou espace ENT) centralise tes fichiers pour tous les postes connectés.',
  },
  {
    prompt: 'Quel équipement permet aux tablettes de la classe de se connecter sans fil au réseau ?',
    target: 'wifi' as const,
    explanation: 'La borne Wi-Fi assure la liaison sans fil avec le réseau local.',
  },
  {
    prompt: 'Plusieurs ordinateurs peuvent envoyer leurs travaux sur un même appareil partagé : lequel ?',
    target: 'printer' as const,
    explanation: 'L’imprimante réseau est accessible depuis tous les postes autorisés de la salle.',
  },
];

interface SizeTile {
  id: string;
  label: string;
  value: number;
  unit: StorageUnit;
}

const SIZE_TILES: SizeTile[] = [
  { id: 'mo', label: '12 Mo (Diaporama illustré)', value: 12, unit: 'Mo' },
  { id: 'to', label: '1 To (Disque de sauvegarde)', value: 1, unit: 'To' },
  { id: 'ko', label: '450 Ko (Texte léger)', value: 450, unit: 'Ko' },
  { id: 'go', label: '32 Go (Clé USB complète)', value: 32, unit: 'Go' },
];

export function SixiemeReseauQuest({ onStepAdvance, onComplete }: QuestProps) {
  const totalSteps = NETWORK_QUESTIONS.length + 2;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [orderedTiles, setOrderedTiles] = useState<SizeTile[]>([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    chosenId?: string;
    message: string;
  } | null>(null);

  const isMapStep = idx < NETWORK_QUESTIONS.length;
  const isSizeStep = idx === NETWORK_QUESTIONS.length;

  const handleSelectNode = (nodeId: NetworkNodeId) => {
    if (feedback || !isMapStep) return;
    const q = NETWORK_QUESTIONS[idx];
    const ok = nodeId === q.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, chosenId: nodeId, message: q.explanation });
  };

  const handlePickTile = (tile: SizeTile) => {
    if (feedback || orderedTiles.some((t) => t.id === tile.id)) return;
    playClick();
    const nextOrder = [...orderedTiles, tile];
    setOrderedTiles(nextOrder);
    if (nextOrder.length === SIZE_TILES.length) {
      const ok = isStrictlyAscendingSizes(nextOrder);
      if (ok) {
        setScore((s) => s + 1);
        playSuccess();
      } else {
        playHint();
      }
      setFeedback({
        correct: ok,
        message: 'Ordre croissant exact : 450 Ko < 12 Mo < 32 Go < 1 To (chaque unité vaut environ 1 000× la précédente).',
      });
    }
  };

  const handleChooseMedium = (choiceId: string) => {
    if (feedback) return;
    const ok = choiceId === 'ent';
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      chosenId: choiceId,
      message: 'Déposer sur l’ENT du collège évite d’oublier ou de perdre sa clé USB et permet au professeur d’y accéder en sécurité.',
    });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= totalSteps) {
      onComplete(score, totalSteps);
      return;
    }
    setFeedback(null);
    setOrderedTiles([]);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300">
        Mission {idx + 1} sur {totalSteps}
      </p>

      {isMapStep ? (
        <>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {NETWORK_QUESTIONS[idx].prompt}
          </h2>
          <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-xl aspect-[16/9] max-w-2xl mx-auto">
            <div className="relative w-full h-full rounded-xl overflow-hidden">
              <IllustratedImage
                src={ASSETS.networkMap}
                alt="Carte isométrique du réseau informatique du collège"
                className="w-full h-full object-cover"
              />
              {NETWORK_NODES.map((node) => {
                const isTarget = Boolean(feedback) && node.id === NETWORK_QUESTIONS[idx].target;
                const isWrongChoice =
                  Boolean(feedback) && !feedback?.correct && feedback?.chosenId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleSelectNode(node.id)}
                    aria-label={`Choisir : ${node.label}`}
                    style={{ left: `${node.xPercent}%`, top: `${node.yPercent}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute w-8 h-8 sm:w-11 sm:h-11 rounded-full border-2 flex items-center justify-center font-display text-xs sm:text-sm font-bold shadow-lg transition-transform ${
                      isTarget
                        ? 'bg-emerald-500 border-white text-slate-950 scale-110'
                        : isWrongChoice
                          ? 'bg-amber-500 border-white text-slate-950'
                          : 'bg-[#131E36]/95 border-amber-300 text-amber-300 hover:scale-110 hover:bg-amber-400 hover:text-slate-950'
                    }`}
                  >
                    {isTarget ? '✓' : isWrongChoice ? '✗' : '?'}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 max-w-3xl mx-auto">
            {NETWORK_NODES.map((node) => {
              const isTarget = Boolean(feedback) && node.id === NETWORK_QUESTIONS[idx].target;
              const isWrongChoice =
                Boolean(feedback) && !feedback?.correct && feedback?.chosenId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleSelectNode(node.id)}
                  className={`px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : isWrongChoice
                        ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                        : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  {node.label}
                </button>
              );
            })}
          </div>
        </>
      ) : isSizeStep ? (
        <div className="space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Clique sur ces 4 capacités de la plus PETITE à la plus GRANDE
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            {SIZE_TILES.map((tile) => {
              const orderIndex = orderedTiles.findIndex((t) => t.id === tile.id);
              const picked = orderIndex !== -1;
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={picked || Boolean(feedback)}
                  onClick={() => handlePickTile(tile)}
                  className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${
                    picked
                      ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <span className="font-mono font-semibold text-sm sm:text-base">
                    {tile.label}
                  </span>
                  {picked && (
                    <span className="font-display font-bold text-sm px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 tabular-nums">
                      #{orderIndex + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {!feedback && orderedTiles.length > 0 && (
            <button
              type="button"
              onClick={() => setOrderedTiles([])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recommencer l’ordre</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Tu as terminé un montage vidéo de 15 Mo chez toi pour ton cours d’Histoire. Quel support garantit qu’il soit disponible en classe même si tu oublies ton sac ?
          </h2>
          <div className="space-y-3">
            {[
              { id: 'local', label: 'Le disque dur C: de l’ordinateur familial' },
              { id: 'ent', label: 'Ton espace personnel sécurisé sur l’ENT / Cloud scolaire' },
              { id: 'ram', label: 'La mémoire vive (RAM) de ton ordinateur' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleChooseMedium(opt.id)}
                className={`w-full p-4 rounded-2xl border text-left font-medium transition-colors ${
                  feedback && opt.id === 'ent'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-3xl mx-auto ${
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
            <span>{idx + 1 >= totalSteps ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const PATH_TASKS = [
  {
    prompt: 'Reconstruis le chemin complet du schéma "cellule.png" rangé dans SVT en 6ème au Collège.',
    expected: ['Collège', '6ème', 'SVT', 'cellule.png'],
    shuffled: ['SVT', 'cellule.png', 'Collège', '6ème'],
    explanation: 'Un chemin hiérarchique va toujours du dossier racine jusqu’au fichier : /Collège/6ème/SVT/cellule.png',
  },
  {
    prompt: 'Reconstruis le chemin exact de la fiche "exercices.pdf" placée dans Maths de la classe 6B.',
    expected: ['Classe', '6B', 'Maths', 'exercices.pdf'],
    shuffled: ['exercices.pdf', '6B', 'Classe', 'Maths'],
    explanation: 'L’ordre exact est /Classe/6B/Maths/exercices.pdf.',
  },
];

const EXPERT_QUESTIONS = [
  {
    prompt: 'Ton professeur souhaite recevoir un exposé finalisé que personne ne puisse décaler ni modifier par erreur à l’ouverture. Quel format exportes-tu ?',
    target: 'pdf',
    options: [
      { id: 'pdf', label: '.pdf (Mise en page figée universelle)' },
      { id: 'bmp', label: '.bmp (Image brute très lourde)' },
      { id: 'txt', label: '.txt (Texte brut sans images ni titres)' },
    ],
    explanation: 'Le format .pdf préserve polices, images et mise en page quel que soit l’appareil du destinataire.',
  },
  {
    prompt: 'Un seul logiciel est complètement bloqué (« Ne répond pas »), mais le reste de l’ordinateur fonctionne encore. Quelle est la bonne réaction ?',
    target: 'task-manager',
    options: [
      { id: 'unplug', label: 'Débrancher brutalement la prise électrique du mur' },
      { id: 'task-manager', label: 'Ouvrir le Gestionnaire des tâches (Ctrl+Maj+Échap) et fermer uniquement le logiciel bloqué' },
      { id: 'wait-forever', label: 'Appuyer vingt fois de suite sur la souris' },
    ],
    explanation: 'Le Gestionnaire des tâches arrête proprement l’application bloquée sans faire perdre le travail des autres fenêtres.',
  },
];

export function SixiemeCheminsQuest({ onStepAdvance, onComplete }: QuestProps) {
  const totalSteps = PATH_TASKS.length + EXPERT_QUESTIONS.length;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosenSegments, setChosenSegments] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const isPathStep = idx < PATH_TASKS.length;

  const handlePickSegment = (seg: string) => {
    if (feedback || !isPathStep || chosenSegments.includes(seg)) return;
    playClick();
    const task = PATH_TASKS[idx];
    const nextSegs = [...chosenSegments, seg];
    setChosenSegments(nextSegs);

    if (nextSegs.length === task.expected.length) {
      const ok = nextSegs.every((val, i) => val === task.expected[i]);
      if (ok) {
        setScore((s) => s + 1);
        playSuccess();
      } else {
        playHint();
      }
      setFeedback({ correct: ok, message: task.explanation });
    }
  };

  const handleExpertChoice = (optId: string) => {
    if (feedback || isPathStep) return;
    const q = EXPERT_QUESTIONS[idx - PATH_TASKS.length];
    const ok = optId === q.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: q.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= totalSteps) {
      onComplete(score, totalSteps);
      return;
    }
    setFeedback(null);
    setChosenSegments([]);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-6">
      <p className="text-xs font-semibold text-amber-300">
        Épreuve {idx + 1} sur {totalSteps}
      </p>

      {isPathStep ? (
        <div className="space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {PATH_TASKS[idx].prompt}
          </h2>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 text-slate-100 font-mono text-sm sm:text-base flex items-center flex-wrap gap-1 min-h-[56px]">
            <span className="text-slate-400">/</span>
            {chosenSegments.length === 0 ? (
              <span className="text-slate-400">Clique les segments dans l’ordre…</span>
            ) : (
              chosenSegments.map((seg, i) => (
                <span key={seg} className="text-emerald-300">
                  {seg}
                  {i < chosenSegments.length - 1 ? <span className="text-slate-400 mx-1">/</span> : null}
                </span>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PATH_TASKS[idx].shuffled.map((seg) => {
              const used = chosenSegments.includes(seg);
              return (
                <button
                  key={seg}
                  type="button"
                  disabled={used || Boolean(feedback)}
                  onClick={() => handlePickSegment(seg)}
                  className={`px-4 py-3 rounded-2xl border font-mono text-sm font-semibold transition-colors ${
                    used
                      ? 'bg-[#0B1221]/60 border-white/10 text-slate-500'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  {seg}
                </button>
              );
            })}
          </div>

          {!feedback && chosenSegments.length > 0 && (
            <button
              type="button"
              onClick={() => setChosenSegments([])}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Effacer le chemin</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {EXPERT_QUESTIONS[idx - PATH_TASKS.length].prompt}
          </h2>
          <div className="space-y-3">
            {EXPERT_QUESTIONS[idx - PATH_TASKS.length].options.map((opt) => {
              const isTarget =
                feedback && opt.id === EXPERT_QUESTIONS[idx - PATH_TASKS.length].target;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleExpertChoice(opt.id)}
                  className={`w-full p-4 rounded-2xl border text-left font-medium transition-colors flex items-center gap-3 ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <Cpu className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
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
            <span>{idx + 1 >= totalSteps ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
