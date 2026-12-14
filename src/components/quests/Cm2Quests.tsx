import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Keyboard, XCircle } from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { matchesShortcutCombo } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

type CableZoneId = 'power' | 'video' | 'audio' | 'printer-usb';

const CABLE_ZONES: Array<{
  id: CableZoneId;
  label: string;
  xPercent: number;
  yPercent: number;
}> = [
  { id: 'power', label: 'Alimentation électrique', xPercent: 12, yPercent: 53 },
  { id: 'video', label: 'Câble vidéo (écran)', xPercent: 28, yPercent: 39 },
  { id: 'audio', label: 'Prise casque audio', xPercent: 61, yPercent: 43 },
  { id: 'printer-usb', label: 'Câble imprimante USB', xPercent: 85, yPercent: 52 },
];

const TROUBLESHOOT_CASES = [
  {
    symptom: 'L’unité centrale fait du bruit et son voyant est allumé, mais l’écran reste complètement noir.',
    target: 'video' as const,
    explanation: 'Le câble vidéo (VGA ou HDMI) relie la carte graphique au moniteur : il faut vérifier qu’il est bien enclenché.',
  },
  {
    symptom: 'Aucun voyant ne s’allume quand tu appuies sur le bouton Marche de la tour.',
    target: 'power' as const,
    explanation: 'Pas de courant ! Il faut vérifier la prise électrique murale et l’interrupteur du bloc d’alimentation.',
  },
  {
    symptom: 'Tu lances une lecture audio, la barre avance, mais tu n’entends rien dans ton casque.',
    target: 'audio' as const,
    explanation: 'La fiche jack du casque audio en façade doit être branchée sur la prise verte/casque.',
  },
  {
    symptom: 'Ton exposé est prêt, l’imprimante est allumée, mais l’ordinateur indique « Imprimante déconnectée ».',
    target: 'printer-usb' as const,
    explanation: 'Le câble USB (ou réseau) entre l’imprimante et l’unité centrale doit être bien relié.',
  },
];

export function Cm2DepannageQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    chosenId: CableZoneId;
    message: string;
  } | null>(null);

  const current = TROUBLESHOOT_CASES[idx];

  const handleInspect = (zoneId: CableZoneId) => {
    if (feedback) return;
    const ok = zoneId === current.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, chosenId: zoneId, message: current.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= TROUBLESHOOT_CASES.length) {
      onComplete(score, TROUBLESHOOT_CASES.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1">
          Panne {idx + 1} sur {TROUBLESHOOT_CASES.length}
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {current.symptom}
        </h2>
        <p className="text-sm text-slate-300 mt-1">
          Quel branchement vérifies-tu en priorité sur le schéma ?
        </p>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-xl aspect-[16/9] max-w-2xl mx-auto">
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <IllustratedImage
            src={ASSETS.cableTroubleshoot}
            alt="Schéma des câbles et branchements d'un poste informatique"
            className="w-full h-full object-cover"
          />
          {CABLE_ZONES.map((zone) => {
            const isTarget = Boolean(feedback) && zone.id === current.target;
            const isWrongChoice =
              Boolean(feedback) && !feedback?.correct && feedback?.chosenId === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleInspect(zone.id)}
                aria-label={`Vérifier : ${zone.label}`}
                style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 flex items-center justify-center font-display text-sm font-bold shadow-lg transition-transform ${
                  isTarget
                    ? 'bg-emerald-500 border-white text-slate-950 scale-110'
                    : isWrongChoice
                      ? 'bg-amber-500 border-white text-slate-950'
                      : 'bg-[#131E36]/95 border-amber-300 text-amber-300 hover:scale-110 hover:bg-amber-400 hover:text-slate-950'
                }`}
              >
                {isTarget ? '✓' : isWrongChoice ? '✗' : '!'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl mx-auto">
        {CABLE_ZONES.map((zone) => {
          const isTarget = Boolean(feedback) && zone.id === current.target;
          const isWrongChoice =
            Boolean(feedback) && !feedback?.correct && feedback?.chosenId === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleInspect(zone.id)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : isWrongChoice
                    ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              {zone.label}
            </button>
          );
        })}
      </div>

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
            <span>{idx + 1 >= TROUBLESHOOT_CASES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const SHORTCUT_MISSIONS = [
  {
    prompt: 'Catastrophe ! Tu viens d’effacer ton paragraphe par accident. Quel raccourci annule la dernière action ?',
    expectedKey: 'z',
    beforeDoc: '[Paragraphe supprimé par erreur !]',
    afterDoc: 'Les volcans d’Auvergne se sont formés il y a des milliers d’années.',
    explanation: 'Ctrl + Z annule immédiatement la dernière modification.',
  },
  {
    prompt: 'Tu veux copier la phrase sélectionnée pour la réutiliser plus bas sans l’effacer.',
    expectedKey: 'c',
    beforeDoc: 'Sélection : « L’eau bout à 100 °C. »',
    afterDoc: 'Presse-papiers : « L’eau bout à 100 °C. » (copiée)',
    explanation: 'Ctrl + C copie la sélection dans le presse-papiers.',
  },
  {
    prompt: 'Tu as copié la phrase en mémoire. Quel raccourci la colle à l’endroit du curseur ?',
    expectedKey: 'v',
    beforeDoc: 'Conclusion : [Curseur ici]',
    afterDoc: 'Conclusion : L’eau bout à 100 °C.',
    explanation: 'Ctrl + V colle le contenu du presse-papiers.',
  },
  {
    prompt: 'Tu veux déplacer un titre vers la fin du document (le couper pour le coller ailleurs).',
    expectedKey: 'x',
    beforeDoc: 'Sélection : « Chapitre 2 : Le climat »',
    afterDoc: 'Titre retiré et placé dans le presse-papiers prêt à être collé.',
    explanation: 'Ctrl + X coupe la sélection pour la déplacer.',
  },
  {
    prompt: 'Avant de fermer ton travail, quel raccourci enregistre immédiatement tes modifications ?',
    expectedKey: 's',
    beforeDoc: 'expose_sciences.odt · Modifications non enregistrées',
    afterDoc: 'expose_sciences.odt · Fichier enregistré !',
    explanation: 'Ctrl + S sauvegarde rapidement ton document en cours.',
  },
];

const SHORTCUT_CHOICES = [
  { key: 'c', label: 'Ctrl + C', action: 'Copier' },
  { key: 'v', label: 'Ctrl + V', action: 'Coller' },
  { key: 'x', label: 'Ctrl + X', action: 'Couper' },
  { key: 'z', label: 'Ctrl + Z', action: 'Annuler' },
  { key: 's', label: 'Ctrl + S', action: 'Enregistrer' },
];

export function Cm2RaccourcisQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const mission = SHORTCUT_MISSIONS[idx];

  const triggerChoice = (keyPressed: string) => {
    if (feedback) return;
    const ok = keyPressed.toLowerCase() === mission.expectedKey;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: mission.explanation });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (feedback) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const valid = SHORTCUT_CHOICES.some(
        (c) => matchesShortcutCombo({ ctrlOrMeta: true, key: e.key }, c.key)
      );
      if (valid) {
        e.preventDefault();
        triggerChoice(e.key.toLowerCase());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= SHORTCUT_MISSIONS.length) {
      onComplete(score, SHORTCUT_MISSIONS.length);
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
          Raccourci {idx + 1} sur {SHORTCUT_MISSIONS.length}
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {mission.prompt}
        </h2>
        <p className="text-sm text-slate-300 mt-1 flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>Tape le raccourci sur ton clavier ou clique sur la touche correspondante.</span>
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B1221] border border-white/15 text-slate-100 font-mono text-sm sm:text-base">
        <span className="text-xs text-amber-300 block mb-2">
          {feedback ? 'Résultat dans l’éditeur :' : 'État actuel du document :'}
        </span>
        {feedback ? mission.afterDoc : mission.beforeDoc}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {SHORTCUT_CHOICES.map((choice) => {
          const isTarget = feedback && choice.key === mission.expectedKey;
          return (
            <button
              key={choice.key}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => triggerChoice(choice.key)}
              className={`p-4 rounded-2xl border text-center transition-all ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <span className="font-mono font-bold text-base text-amber-300 block">{choice.label}</span>
              <span className="text-xs text-slate-300 mt-1 block">
                {feedback ? choice.action : 'Cliquer ou taper'}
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
            <span>{idx + 1 >= SHORTCUT_MISSIONS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
