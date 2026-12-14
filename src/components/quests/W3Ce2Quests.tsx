import { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowRight,
  Bold,
  CheckCircle2,
  Image as ImageIcon,
  Italic,
  List,
  Lock,
  Unlock,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { preservesAspectRatio } from '../../utils/gameLogic';
import {
  playClick,
  playHint,
  playSuccess,
  speakFrench,
  stopSpeaking,
} from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const TEXT_MISSIONS = [
  {
    id: 'bold',
    prompt: 'Clique sur le bouton Gras (G) pour faire ressortir le titre « Recette des Crêpes ».',
    sampleTitle: 'Recette des Crêpes',
    targetAction: 'bold' as const,
    explanation: 'Bravo ! Le bouton Gras épaissit les lettres pour attirer l’œil sur un titre ou un mot important.',
  },
  {
    id: 'center',
    prompt: 'Centre le titre au milieu de la page en cliquant sur l’icône Centrer.',
    sampleTitle: 'Recette des Crêpes',
    targetAction: 'center' as const,
    explanation: 'Super ! Centrer un titre donne tout de suite un aspect propre et équilibré à la page.',
  },
  {
    id: 'list',
    prompt: 'Transforme les ingrédients (farine, œufs, lait) en liste à puces pour les lire facilement !',
    sampleTitle: 'Ingrédients :',
    targetAction: 'list' as const,
    explanation: 'Parfait ! Les puces rangent chaque ingrédient sur sa propre ligne.',
  },
  {
    id: 'italic',
    prompt: 'Mets la signature « Par la classe de CE2 » en Italique (I) pour la faire pencher doucement.',
    sampleTitle: 'Par la classe de CE2',
    targetAction: 'italic' as const,
    explanation: 'Exact ! L’italique sert souvent pour les signatures, les citations ou les noms de livres.',
  },
  {
    id: 'space',
    prompt: 'Choisis la phrase dont la ponctuation respecte les règles du français :',
    sampleTitle: 'Est-ce prêt ?',
    targetAction: 'choice' as const,
    explanation: 'Oui ! En français, on met un espace avant ? et !, mais jamais avant une virgule ou un point.',
  },
];

export function W3Ce2TexteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [isBold, setIsBold] = useState(false);
  const [isCentered, setIsCentered] = useState(false);
  const [isList, setIsList] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = TEXT_MISSIONS[idx];

  const handleToolbarClick = (action: 'bold' | 'center' | 'list' | 'italic') => {
    if (feedback || current.targetAction === 'choice') return;
    stopSpeaking();
    if (action === 'bold') setIsBold(true);
    if (action === 'center') setIsCentered(true);
    if (action === 'list') setIsList(true);
    if (action === 'italic') setIsItalic(true);

    const ok = action === current.targetAction;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.explanation });
  };

  const handlePunctuationChoice = (correct: boolean) => {
    if (feedback) return;
    stopSpeaking();
    if (correct) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct, message: current.explanation });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= TEXT_MISSIONS.length) {
      onComplete(score, TEXT_MISSIONS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1">
            Étape {idx + 1} sur {TEXT_MISSIONS.length}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.prompt, 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      {/* Live Mini Word Processor Stage */}
      <div className="rounded-2xl bg-[#0B1221] border border-white/15 overflow-hidden">
        {current.targetAction !== 'choice' && (
          <div
            role="toolbar"
            aria-label="Barre de mise en forme"
            className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-[#1A2947] border-b border-white/10"
          >
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleToolbarClick('bold')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border transition-colors ${
                isBold
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#131E36] text-slate-200 border-white/15 hover:border-amber-400'
              }`}
            >
              <Bold className="w-4 h-4" aria-hidden="true" />
              <span>Gras (G)</span>
            </button>
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleToolbarClick('italic')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                isItalic
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#131E36] text-slate-200 border-white/15 hover:border-amber-400'
              }`}
            >
              <Italic className="w-4 h-4" aria-hidden="true" />
              <span>Italique (I)</span>
            </button>
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleToolbarClick('center')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                isCentered
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#131E36] text-slate-200 border-white/15 hover:border-amber-400'
              }`}
            >
              {isCentered ? (
                <AlignCenter className="w-4 h-4" aria-hidden="true" />
              ) : (
                <AlignLeft className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Centrer</span>
            </button>
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleToolbarClick('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                isList
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#131E36] text-slate-200 border-white/15 hover:border-amber-400'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span>Liste à puces</span>
            </button>
          </div>
        )}

        <div className="p-5 sm:p-6 bg-slate-50 text-slate-900 space-y-3 min-h-[175px]">
          <p
            className={`text-xl transition-all ${isBold ? 'font-extrabold' : 'font-normal'} ${
              isCentered ? 'text-center' : 'text-left'
            }`}
          >
            Recette des Crêpes
          </p>

          {isList ? (
            <ul className="list-disc pl-6 space-y-1 text-sm text-slate-700">
              <li>250 g de farine</li>
              <li>3 œufs frais</li>
              <li>50 cl de lait</li>
            </ul>
          ) : (
            <p className="text-sm text-slate-700">
              250 g de farine, 3 œufs frais, 50 cl de lait.
            </p>
          )}

          <p className={`text-sm text-slate-600 pt-2 ${isItalic ? 'italic font-medium' : ''}`}>
            Par la classe de CE2
          </p>
        </div>
      </div>

      {current.targetAction === 'choice' && (
        <div className="grid gap-2.5">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => handlePunctuationChoice(false)}
            className="p-3.5 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-medium text-white"
          >
            « Quel bon goûter !Vite ,à table? »
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => handlePunctuationChoice(true)}
            className="p-3.5 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-medium text-white"
          >
            « Quel bon goûter ! Vite, à table ! »
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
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
            <span>{idx + 1 >= TEXT_MISSIONS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function W3Ce2ImageQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [ratioLocked, setRatioLocked] = useState(false);
  const [previewWidth, setPreviewWidth] = useState(240);
  const [previewHeight, setPreviewHeight] = useState(140);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const stepPrompts = [
    'Pour agrandir la photo du renard sans l’écraser, par quelle poignée faut-il tirer ?',
    'Active le cadenas de proportions puis règle la taille pour que le renard garde sa vraie forme (200 x 150) !',
    'Tu veux montrer uniquement la tête du renard sur une grande photo de forêt. Quel outil utilises-tu ?',
    'Quelle légende courte et précise vas-tu écrire sous la photo du renard ?',
    'Pour placer le texte juste à droite de l’image dans ton document, quel réglage choisis-tu ?',
  ];

  const finishStep = (ok: boolean, message: string) => {
    stopSpeaking();
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextStep = step + 1;
    if (nextStep >= 5) {
      onComplete(score, 5);
      return;
    }
    setFeedback(null);
    setStep(nextStep);
    onStepAdvance(nextStep, score);
  };

  const handleWidthSlider = (nextW: number) => {
    setPreviewWidth(nextW);
    if (ratioLocked) {
      setPreviewHeight(Math.round((nextW * 3) / 4));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4" aria-hidden="true" />
            <span>Atelier {step + 1} sur 5</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {stepPrompts[step]}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(stepPrompts[step], 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      {step !== 1 ? (
        <div className="grid md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 rounded-2xl overflow-hidden border border-white/15 aspect-[16/9] bg-[#0B1221]">
            <IllustratedImage
              src={ASSETS.w3Ce2PhotoFrame}
              alt="Écran montrant le portrait d'un renard avec un cadre et un cadenas de proportions"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:col-span-6 grid gap-2.5">
            {step === 0 && (
              <>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      true,
                      'Bravo ! Les poignées des coins agrandissent largeur et hauteur ensemble sans déformer l’image.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  Par un des 4 coins du cadre
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      false,
                      'Attention ! Tirer sur le côté seul aplatit ou étire le personnage : utilise toujours un coin.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  Uniquement par le bord de droite
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      true,
                      'Exact ! Recadrer (Rogner) coupe les bords inutiles pour garder seulement le sujet important.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  L’outil Recadrer / Rogner
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      false,
                      'Non, la loupe zoome seulement ton écran, elle ne coupe pas la photo. On utilise Recadrer / Rogner.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  La loupe de zoom de l’écran
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      true,
                      'Parfait ! Une légende courte décrit ce qu’on voit sur la photo avec précision.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  « Renard roux observant la clairière »
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      false,
                      'C’est trop vague ! Une bonne légende explique clairement ce que montre la photo.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  « Photo 1 »
                </button>
              </>
            )}

            {step === 4 && (
              <>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      true,
                      'Super ! L’habillage « Encadré / À côté du texte » permet aux phrases de s’aligner proprement autour de l’image.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  Habillage « Encadré » (texte autour de l’image)
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() =>
                    finishStep(
                      false,
                      'Non, mettre l’image devant le texte va cacher les mots ! Choisis plutôt l’habillage Encadré.'
                    )
                  }
                  className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm sm:text-base font-semibold text-white"
                >
                  Mettre l’image devant le texte
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-[#0B1221] border border-white/15 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                playClick();
                const nextLock = !ratioLocked;
                setRatioLocked(nextLock);
                if (nextLock) {
                  setPreviewHeight(Math.round((previewWidth * 3) / 4));
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${
                ratioLocked
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#1A2947] border-amber-400/50 text-amber-200'
              }`}
            >
              {ratioLocked ? (
                <Lock className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Unlock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {ratioLocked ? 'Cadenas activé (proportions gardées)' : 'Cadenas ouvert (clique pour verrouiller)'}
              </span>
            </button>

            <span className="text-sm font-mono tabular-nums text-slate-300">
              {previewWidth} × {previewHeight} px
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 w-full space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Largeur de l’image : {previewWidth} px
              </label>
              <input
                type="range"
                min={140}
                max={280}
                step={20}
                value={previewWidth}
                disabled={Boolean(feedback)}
                onChange={(e) => handleWidthSlider(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="w-72 h-44 rounded-xl bg-[#131E36] border border-white/10 flex items-center justify-center p-2">
              <div
                style={{
                  width: `${Math.round(previewWidth * 0.72)}px`,
                  height: `${Math.round(previewHeight * 0.72)}px`,
                }}
                className="rounded-lg overflow-hidden border-2 border-amber-400 transition-all"
              >
                <IllustratedImage
                  src={ASSETS.w3Ce2PhotoFrame}
                  alt="Aperçu du renard redimensionné"
                  className="w-full h-full object-fill"
                />
              </div>
            </div>
          </div>

          {!feedback && (
            <button
              type="button"
              onClick={() => {
                const ok =
                  ratioLocked &&
                  preservesAspectRatio(400, 300, previewWidth, previewHeight);
                finishStep(
                  ok,
                  ok
                    ? 'Bravo ! Avec le cadenas activé, la largeur et la hauteur bougent ensemble et le renard reste parfait.'
                    : 'Pense à cliquer sur le cadenas pour verrouiller les proportions avant de redimensionner !'
                );
              }}
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
            >
              Valider ce réglage
            </button>
          )}
        </div>
      )}

      {feedback && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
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
            <span>{step + 1 >= 5 ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
