import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { evaluatePasswordStrength } from '../../utils/gameLogic';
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

const PRIVACY_CARDS: Array<{
  item: string;
  target: 'chest' | 'board';
  reason: string;
}> = [
  {
    item: 'Mon adresse exacte et mon numéro de téléphone',
    target: 'chest',
    reason: 'Ton adresse et ton téléphone restent privés : on ne les met jamais sur Internet.',
  },
  {
    item: 'Ma couleur préférée : le bleu turquoise',
    target: 'board',
    reason: 'Dire sa couleur préférée ne donne aucune information dangereuse sur toi.',
  },
  {
    item: 'Le mot de passe secret de mon compte de classe',
    target: 'chest',
    reason: 'Un mot de passe est une clé privée : on ne le montre à personne (sauf ses parents).',
  },
  {
    item: 'Mon dessin animé préféré',
    target: 'board',
    reason: 'Partager le nom d’un dessin animé ou d’un livre avec ses amis est sans danger.',
  },
  {
    item: 'Une photo de ma petite sœur avec son nom complet',
    target: 'chest',
    reason: 'On ne publie jamais la photo et le nom complet d’une personne sans accord et prudence.',
  },
  {
    item: 'Mon pseudo rigolo dans un jeu : « TortueVerte8 »',
    target: 'board',
    reason: 'Un pseudo inventé (sans vrai nom ni âge) protège ton identité tout en jouant.',
  },
  {
    item: 'L’heure où mes parents partent travailler',
    target: 'chest',
    reason: 'Indiquer quand la maison est vide est une information privée dangereuse à partager.',
  },
  {
    item: 'Mon record de points avec mon surnom inventé',
    target: 'board',
    reason: 'Sans ton vrai nom ni ta photo, partager un score avec un pseudo est sûr.',
  },
];

export function W2Ce2PriveQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = PRIVACY_CARDS[idx];

  const handleSort = (choice: 'chest' | 'board') => {
    if (feedback) return;
    stopSpeaking();
    const ok = choice === current.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.reason });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= PRIVACY_CARDS.length) {
      onComplete(score, PRIVACY_CARDS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-lg aspect-[16/9]">
          <IllustratedImage
            src={ASSETS.ce2PrivacyChest}
            alt="Coffre fermé à cadenas à gauche et tableau d'affichage à droite"
            className="w-full h-full object-cover rounded-xl"
          />
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => handleSort('chest')}
            aria-label="Ranger dans le coffre secret"
            style={{ left: '29%', top: '52%' }}
            className="-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-xl bg-[#131E36]/90 border-2 border-amber-400 text-amber-300 text-xs font-bold shadow hover:scale-105 transition-transform"
          >
            Secret
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => handleSort('board')}
            aria-label="Afficher sur le tableau public"
            style={{ left: '72%', top: '50%' }}
            className="-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-xl bg-[#131E36]/90 border-2 border-emerald-400 text-emerald-300 text-xs font-bold shadow hover:scale-105 transition-transform"
          >
            Partageable
          </button>
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Carte {idx + 1} sur {PRIVACY_CARDS.length}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                Où ranges-tu cette information ?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => speakFrench(`Où ranges-tu cette information ? ${current.item}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-300 bg-[#1A2947] border border-amber-400/40 rounded-xl shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Écouter</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15">
            <p className="text-base sm:text-lg font-bold text-amber-200">{current.item}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleSort('chest')}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-colors ${
                feedback && current.target === 'chest'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-amber-400/35 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <Lock className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-sm">Coffre Secret</p>
                <p className="text-xs text-slate-300">On garde privé</p>
              </div>
            </button>

            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleSort('board')}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-colors ${
                feedback && current.target === 'board'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-sky-400/35 hover:border-sky-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <Sparkles className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-sm">Tableau Public</p>
                <p className="text-xs text-slate-300">Sans danger</p>
              </div>
            </button>
          </div>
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= PRIVACY_CARDS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const PASSWORD_CASES = [
  {
    prompt: 'Quel mot de passe protège le mieux la porte du phare ?',
    options: [
      { id: '123456', label: '123456' },
      { id: 'lucas', label: 'lucas2018' },
      { id: 'strong', label: 'Nuage7Lune!' },
    ],
    correctId: 'strong',
    explanation: '« Nuage7Lune! » est long, mélange lettres, chiffre et symbole, et ne contient ni ton prénom ni « 1234 ».',
  },
  {
    prompt: 'Ton ami te demande ton mot de passe pour tester ton jeu à sa maison. Que fais-tu ?',
    options: [
      { id: 'keep', label: 'Je refuse gentiment : un mot de passe reste strictement personnel' },
      { id: 'share', label: 'Je lui écris sur un papier parce que c’est mon copain' },
    ],
    correctId: 'keep',
    explanation: 'Même avec un bon copain, on garde ses mots de passe secrets (seuls les parents peuvent les connaître).',
  },
  {
    prompt: 'Quelle astuce aide à retenir un mot de passe solide ?',
    options: [
      { id: 'phrase', label: 'Inventer une petite phrase secrète avec des chiffres (ex: « ChatRouge9! »)' },
      { id: 'postit', label: 'Coller un papier avec le code sur l’écran de l’école' },
    ],
    correctId: 'phrase',
    explanation: 'Une petite phrase rigolote + un chiffre est facile à retenir dans sa tête et dure à deviner pour les autres !',
  },
];

export function W2Ce2MdpQuest({ onStepAdvance, onComplete }: QuestProps) {
  const totalSteps = PASSWORD_CASES.length + 1;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [draftPassword, setDraftPassword] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const isBuilderStep = idx === PASSWORD_CASES.length;
  const evaluation = evaluatePasswordStrength(draftPassword);

  const handleChoose = (optId: string) => {
    if (feedback) return;
    const ok = optId === PASSWORD_CASES[idx].correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: PASSWORD_CASES[idx].explanation });
  };

  const handleValidateBuilder = () => {
    if (feedback) return;
    const ok = evaluation.isStrong;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
      setFeedback({
        correct: true,
        message: 'Bravo ! Ta Clé Magique respecte les 3 règles de sécurité du phare !',
      });
    } else {
      playHint();
    }
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= totalSteps) {
      onComplete(score, totalSteps);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300">
        Défi {idx + 1} sur {totalSteps}
      </p>

      {!isBuilderStep ? (
        <>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {PASSWORD_CASES[idx].prompt}
          </h2>
          <div className="grid gap-3 pt-1">
            {PASSWORD_CASES[idx].options.map((opt) => {
              const isTarget = feedback && opt.id === PASSWORD_CASES[idx].correctId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleChoose(opt.id)}
                  className={`p-4 rounded-2xl border text-left font-semibold transition-colors ${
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
        </>
      ) : (
        <div className="space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-amber-300" aria-hidden="true" />
            <span>Fabrique maintenant ton propre mot de passe solide !</span>
          </h2>
          <p className="text-sm text-slate-300">
            Invente un code imaginaire (n’utilise pas un vrai mot de passe !) qui valide les 3 voyants verts.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={draftPassword}
              disabled={Boolean(feedback)}
              onChange={(e) => setDraftPassword(e.target.value)}
              placeholder="Exemple : Soleil8Magique"
              aria-label="Invente un mot de passe solide"
              className="flex-1 px-4 py-3 text-base font-mono font-semibold text-white bg-[#0B1221] border-2 border-white/20 focus:border-amber-400 rounded-xl outline-none"
            />
            {!feedback && (
              <button
                type="button"
                disabled={!evaluation.isStrong}
                onClick={handleValidateBuilder}
                className="px-5 py-3 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:pointer-events-none border-b-4 border-amber-600 rounded-xl transition-all whitespace-nowrap"
              >
                Valider ma clé
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${evaluation.hasMinLength ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200' : 'bg-[#1A2947] border-white/10 text-slate-300'}`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Au moins 8 caractères</span>
            </div>
            <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${evaluation.hasLettersAndDigits ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200' : 'bg-[#1A2947] border-white/10 text-slate-300'}`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Des lettres ET des chiffres</span>
            </div>
            <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${evaluation.hasNoEasyPattern ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200' : 'bg-[#1A2947] border-white/10 text-slate-300'}`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pas de « 1234 » ou prénom facile</span>
            </div>
          </div>
        </div>
      )}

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
