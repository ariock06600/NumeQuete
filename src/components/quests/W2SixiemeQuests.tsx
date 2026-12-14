import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Shield, XCircle } from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { isSafePrivacyConfig, type PrivacySettingsState } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const DATA_QUESTIONS = [
  {
    prompt: 'Que garantit exactement le petit cadenas « HTTPS » dans la barre d’adresse de ton navigateur ?',
    options: [
      { id: 'tunnel', label: 'Les données échangées entre ton appareil et le site sont chiffrées (secrètes), mais le site peut quand même être une arnaque' },
      { id: 'truth', label: 'Toutes les informations écrites sur ce site sont garanties vraies à 100 %' },
    ],
    correctId: 'tunnel',
    explanation: 'HTTPS chiffre les données en transit (utile contre les espions sur le Wi-Fi), mais ne garantit jamais qu’un site dit la vérité !',
  },
  {
    prompt: 'Un élève découvre une photo de lui gênante publiée sans son accord sur un site. Que lui permet la loi (RGPD / droit à l’effacement) ?',
    options: [
      { id: 'erase', label: 'Exiger la suppression de sa photo (avec l’aide de ses parents ou de la CNIL si le site refuse)' },
      { id: 'forever', label: 'Une fois en ligne, personne n’a jamais le droit de demander le retrait d’une photo' },
    ],
    correctId: 'erase',
    explanation: 'Le droit à l’effacement (RGPD) et le droit à l’image permettent d’exiger le retrait de données ou photos publiées sans accord.',
  },
  {
    prompt: 'En France, à partir de quel âge un jeune peut-il consentir seul (sans accord parental) à l’utilisation de ses données sur un réseau social ?',
    options: [
      { id: 'fifteen', label: '15 ans (majorité numérique en France)' },
      { id: 'nine', label: '9 ans dès le CM1' },
    ],
    correctId: 'fifteen',
    explanation: 'En France, la majorité numérique est fixée à 15 ans : avant 15 ans, l’autorisation des parents est obligatoire.',
  },
];

export function W2SixiemeDonneesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const totalSteps = DATA_QUESTIONS.length + 1;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [privacy, setPrivacy] = useState<PrivacySettingsState>({
    essentialCookies: true,
    analyticsCookies: true,
    adCookies: true,
    preciseLocation: true,
  });
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const isSimulatorStep = idx === 0;
  const qIndex = idx - 1;

  const handleApplyPrivacy = () => {
    if (feedback) return;
    const ok = isSafePrivacyConfig(privacy);
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      message: ok
        ? 'Parfait ! Tu gardes uniquement les cookies techniques essentiels et coupes traceurs publicitaires et géolocalisation.'
        : 'Attention : il faut désactiver le suivi statistique, les traceurs publicitaires et la géolocalisation précise !',
    });
  };

  const handleChoose = (optId: string) => {
    if (feedback) return;
    const ok = optId === DATA_QUESTIONS[qIndex].correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: DATA_QUESTIONS[qIndex].explanation });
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
    <div className="space-y-4">
      <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
        <Lock className="w-4 h-4" aria-hidden="true" />
        <span>Mission {idx + 1} sur {totalSteps}</span>
      </p>

      {isSimulatorStep ? (
        <div className="grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 rounded-2xl overflow-hidden border border-white/15 aspect-[16/9]">
            <IllustratedImage
              src={ASSETS.sixiemePrivacyShield}
              alt="Bouclier numérique entouré de cookies, cadenas HTTPS et géolocalisation"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:col-span-7 space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Règle ce panneau de cookies et permissions pour protéger au mieux ta vie privée
            </h2>

            <div className="space-y-2.5 bg-[#0B1221] border border-white/15 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">Cookies essentiels</p>
                  <p className="text-xs text-slate-400">Indispensables pour afficher le site</p>
                </div>
                <span className="text-xs font-semibold text-emerald-400">Toujours actif</span>
              </div>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-white">Traceurs d’audience (statistiques)</span>
                  <span className="block text-xs text-slate-400">Observe chaque page visitée</span>
                </div>
                <input
                  type="checkbox"
                  checked={privacy.analyticsCookies}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setPrivacy((p) => ({ ...p, analyticsCookies: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-white">Publicités ciblées</span>
                  <span className="block text-xs text-slate-400">Revend ton profil à des partenaires</span>
                </div>
                <input
                  type="checkbox"
                  checked={privacy.adCookies}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setPrivacy((p) => ({ ...p, adCookies: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-white">Géolocalisation précise</span>
                  <span className="block text-xs text-slate-400">Enregistre ta position exacte</span>
                </div>
                <input
                  type="checkbox"
                  checked={privacy.preciseLocation}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setPrivacy((p) => ({ ...p, preciseLocation: e.target.checked }))}
                  className="w-5 h-5 accent-amber-400"
                />
              </label>
            </div>

            {!feedback && (
              <button
                type="button"
                onClick={handleApplyPrivacy}
                className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 rounded-xl"
              >
                Enregistrer mes choix
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {DATA_QUESTIONS[qIndex].prompt}
          </h2>
          <div className="grid gap-3">
            {DATA_QUESTIONS[qIndex].options.map((opt) => {
              const isTarget = feedback && opt.id === DATA_QUESTIONS[qIndex].correctId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleChoose(opt.id)}
                  className={`p-4 sm:p-5 rounded-2xl border text-left font-semibold transition-colors ${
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

const VERITE_CASES = [
  {
    prompt: 'Une vidéo spectaculaire montre un requin nageant dans une rivière parisienne. Quel réflexe d’esprit critique adoptes-tu en premier ?',
    options: [
      { id: 'verify', label: 'Vérifier la date, la source originale et recouper avec au moins 2 médias fiables' },
      { id: 'views', label: 'Si elle a 2 millions de vues et beaucoup de cœurs, elle est forcément vraie' },
    ],
    correctId: 'verify',
    explanation: 'Le nombre de vues ou de likes ne prouve jamais la véracité : beaucoup de vidéos virales sont truquées, sorties de leur contexte ou générées par IA.',
  },
  {
    prompt: 'Qu’est-ce que ton « identité numérique » au collège ?',
    options: [
      { id: 'trace', label: 'L’ensemble des traces que je laisse (photos, commentaires, pseudos, profils) et ce que les autres publient sur moi' },
      { id: 'card', label: 'Uniquement ma carte de cantine scolaire' },
    ],
    correctId: 'trace',
    explanation: 'Ton identité numérique se construit avec chaque trace laissée en ligne : il faut veiller à ce qu’elle reste positive et maîtrisée.',
  },
  {
    prompt: 'Avant de poster une critique sur le forum de l’ENT du collège, quelle règle de la charte informatique s’applique ?',
    options: [
      { id: 'law', label: 'Les mêmes lois que dans la vraie vie : respect, interdiction d’insulter, de diffamer ou d’usurper un compte' },
      { id: 'pseudo', label: 'Sous pseudonyme, la loi française ne s’applique plus' },
    ],
    correctId: 'law',
    explanation: 'Internet n’est pas une zone sans loi : l’injure, le harcèlement et l’usurpation d’identité sont sanctionnés même derrière un pseudo.',
  },
  {
    prompt: 'Ton camarade te montre son casier numérique ouvert sur un poste du CDI et part en courant à la sonnerie.',
    options: [
      { id: 'logout', label: 'Ne pas ouvrir ses messages et fermer sa session (déconnexion) pour le protéger' },
      { id: 'prank', label: 'Envoyer un message rigolo à un professeur avec son compte' },
    ],
    correctId: 'logout',
    explanation: 'Usurper l’identité numérique de quelqu’un (même pour « blaguer ») est grave. Fermer sa session est le réflexe citoyen.',
  },
  {
    prompt: 'Pour ton dossier d’Histoire en 6ème, tu génères une image ou trouves un document sur le web. Comment rester irréprochable ?',
    options: [
      { id: 'transparent', label: 'Indiquer clairement la provenance (auteur, site ou mention d’image générée) et vérifier les faits' },
      { id: 'hide', label: 'Ne rien noter pour faire croire que tout a été dessiné à la main' },
    ],
    correctId: 'transparent',
    explanation: 'La transparence sur les sources et les outils utilisés fait partie des compétences essentielles du collégien responsable !',
  },
];

export function W2SixiemeVeriteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = VERITE_CASES[idx];

  const handleChoose = (optId: string) => {
    if (feedback) return;
    const ok = optId === current.correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.explanation });
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= VERITE_CASES.length) {
      onComplete(score, VERITE_CASES.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
        <Shield className="w-4 h-4" aria-hidden="true" />
        <span>Épreuve {idx + 1} sur {VERITE_CASES.length}</span>
      </p>

      <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
        {current.prompt}
      </h2>

      <div className="grid gap-3">
        {current.options.map((opt) => {
          const isTarget = feedback && opt.id === current.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`p-4 sm:p-5 rounded-2xl border text-left font-semibold transition-colors ${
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
            <span>{idx + 1 >= VERITE_CASES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
