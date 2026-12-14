import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Scale,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { matchesSearchOperators } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const SAMPLE_PAGES = [
  {
    title: 'Le renard polaire en hiver',
    snippet: 'Le renard polaire change de pelage selon les saisons dans l’Arctique.',
    domain: 'fr.vikidia.org',
  },
  {
    title: 'Le renard polaire : sortie du film au cinéma',
    snippet: 'Bande-annonce du film d’animation et séances.',
    domain: 'cinema-actu.example',
  },
  {
    title: 'Le petit renard rouge de la forêt',
    snippet: 'Animal polaire ? Non, il vit surtout dans nos campagnes tempérées.',
    domain: 'faune-locale.example',
  },
];

const OPERATOR_STEPS = [
  {
    mode: 'simulator' as const,
    prompt: 'Filtre les pages ci-dessous pour garder uniquement l’expression exacte « renard polaire » SANS le mot « film » :',
    expectedPhrase: 'renard polaire',
    expectedExclude: 'film',
    explanation: 'Bravo ! Les guillemets "renard polaire" exigent ces deux mots côte à côte, et -film retire les pages cinéma.',
  },
  {
    mode: 'choice' as const,
    prompt: 'Tu cherches des renseignements sur l’animal « jaguar », mais pas sur les voitures. Quelle requête tapes-tu ?',
    options: [
      { id: 'minus', label: 'jaguar -voiture -automobile' },
      { id: 'plus', label: 'jaguar +voiture' },
      { id: 'plain', label: 'tout sur le jaguar merci' },
    ],
    correctId: 'minus',
    explanation: 'Exact ! Le signe moins (-) juste devant un mot exclut les pages qui en parlent.',
  },
  {
    mode: 'choice' as const,
    prompt: 'Tu cherches une photo libre de droits pour illustrer ton exposé sans enfreindre la loi. Quel filtre utilises-tu ?',
    options: [
      { id: 'license', label: 'Onglet Images → Outils → Droits d’usage : Licences Creative Commons' },
      { id: 'size', label: 'Onglet Images → Couleur : Vert uniquement' },
    ],
    correctId: 'license',
    explanation: 'Parfait ! Filtrer par Droits d’usage affiche les images autorisées à être réutilisées (en citant l’auteur).',
  },
  {
    mode: 'choice' as const,
    prompt: 'Tu veux les chiffres récents de l’année sur la météo, et non un vieux dossier de 2012. Quel filtre règles-tu ?',
    options: [
      { id: 'date', label: 'Outils → Date : Moins d’un an' },
      { id: 'videos', label: 'Onglet Achats' },
    ],
    correctId: 'date',
    explanation: 'Bien vu ! Le filtre de date écarte les anciens articles périmés.',
  },
  {
    mode: 'choice' as const,
    prompt: 'Quelle écriture cherche exactement le titre de la fable « Le Corbeau et le Renard » ?',
    options: [
      { id: 'quotes', label: '"Le Corbeau et le Renard"' },
      { id: 'unquoted', label: 'corbeau ou renard' },
    ],
    correctId: 'quotes',
    explanation: 'Génial ! Les guillemets forcent l’ordre exact des mots entre eux.',
  },
];

export function W4Cm2OperateursQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [phraseFilter, setPhraseFilter] = useState<'none' | 'renard polaire'>('none');
  const [excludeFilter, setExcludeFilter] = useState<'none' | 'film'>('none');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = OPERATOR_STEPS[idx];

  const filteredDocs = SAMPLE_PAGES.filter((doc) =>
    matchesSearchOperators(
      doc,
      phraseFilter === 'none' ? '' : phraseFilter,
      excludeFilter === 'none' ? '___none___' : excludeFilter
    )
  );

  const handleValidateSimulator = () => {
    if (feedback) return;
    const ok = phraseFilter === 'renard polaire' && excludeFilter === 'film';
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
        : 'Il fallait activer à la fois les guillemets "renard polaire" et l’exclusion -film.',
    });
  };

  const handleChoose = (choiceId: string) => {
    if (feedback || current.mode !== 'choice') return;
    const ok = choiceId === current.correctId;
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
    if (nextIdx >= OPERATOR_STEPS.length) {
      onComplete(score, OPERATOR_STEPS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>Filtre {idx + 1} sur {OPERATOR_STEPS.length}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {current.prompt}
        </h2>
      </div>

      {current.mode === 'simulator' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={Boolean(feedback)}
              aria-pressed={phraseFilter === 'renard polaire'}
              onClick={() => {
                playClick();
                setPhraseFilter((p) => (p === 'none' ? 'renard polaire' : 'none'));
              }}
              className={`px-4 py-2 rounded-xl border text-sm font-mono font-bold transition-colors ${
                phraseFilter === 'renard polaire'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#1A2947] text-slate-100 border-white/15 hover:border-amber-400'
              }`}
            >
              &quot;renard polaire&quot;
            </button>

            <button
              type="button"
              disabled={Boolean(feedback)}
              aria-pressed={excludeFilter === 'film'}
              onClick={() => {
                playClick();
                setExcludeFilter((p) => (p === 'none' ? 'film' : 'none'));
              }}
              className={`px-4 py-2 rounded-xl border text-sm font-mono font-bold transition-colors ${
                excludeFilter === 'film'
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-[#1A2947] text-slate-100 border-white/15 hover:border-emerald-400'
              }`}
            >
              -film
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-2.5">
            <p className="text-xs text-slate-400 tabular-nums">
              Résultats trouvés : {filteredDocs.length} / {SAMPLE_PAGES.length}
            </p>
            {filteredDocs.map((doc) => (
              <div key={doc.domain} className="p-3 rounded-xl bg-[#131E36] border border-white/10">
                <p className="text-xs font-mono text-sky-300">{doc.domain}</p>
                <p className="text-sm font-bold text-white">{doc.title}</p>
                <p className="text-xs text-slate-300">{doc.snippet}</p>
              </div>
            ))}
          </div>

          {!feedback && (
            <button
              type="button"
              onClick={handleValidateSimulator}
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
            >
              Valider ce filtre
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-3">
          {current.options.map((opt) => {
            const isTarget = feedback && opt.id === current.correctId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleChoose(opt.id)}
                className={`p-4 rounded-2xl border text-left text-base font-semibold transition-colors ${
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
            <p className="text-sm sm:text-base font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= OPERATOR_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const FACT_STEPS = [
  {
    articleTitle: 'INCROYABLE ! On a découvert un dragon vivant sous la tour Eiffel !!!',
    authorLine: 'Auteur : Inconnu · Date : sans date · Source : aucune',
    question: 'Cet article mérite-t-il confiance ?',
    options: [
      { id: 'fake', label: 'Non, c’est un canular ou piège à clics (pas d’auteur, titre exagéré)' },
      { id: 'true', label: 'Oui, car c’est écrit avec plein de points d’exclamation' },
    ],
    correctId: 'fake',
    explanation: 'Exact ! Un titre sensationnel sans auteur ni preuve scientifique doit immédiatement alerter.',
  },
  {
    articleTitle: 'La Station spatiale internationale fait le tour de la Terre en 90 minutes.',
    authorLine: 'Auteur : CNES / Agence spatiale · Mis à jour cette année · Sources vérifiées',
    question: 'Pourquoi cette fiche est-elle fiable ?',
    options: [
      { id: 'reliable', label: 'L’organisme éditeur est officiel, identifié et daté' },
      { id: 'design', label: 'Parce que la page a de jolies couleurs' },
    ],
    correctId: 'reliable',
    explanation: 'Bravo ! Un auteur connu et compétent sur le sujet (ici le CNES) est un critère majeur.',
  },
  {
    articleTitle: 'Astuce secrète : manger 10 bonbons avant de dormir donne 20/20 en maths.',
    authorLine: 'Auteur : Boutik-Sucreries · Pied de page : « Contenu partenaire publicitaire »',
    question: 'Que révèle la mention « Contenu partenaire » ?',
    options: [
      { id: 'sponsored', label: 'C’est une publicité déguisée pour vendre des produits, pas une info de santé' },
      { id: 'science', label: 'C’est prouvé par tous les professeurs de mathématiques' },
    ],
    correctId: 'sponsored',
    explanation: 'Bien vu ! Certains articles commerciaux imitent un journal pour faire acheter.',
  },
  {
    articleTitle: 'Les cours d’école seront fermés tous les mercredis matin dès demain.',
    authorLine: 'Auteur : Rumeur partagée par un ami sans lien officiel',
    question: 'Avant de partager cette nouvelle à toute ta classe, quel est le bon réflexe ?',
    options: [
      { id: 'check', label: 'Vérifier d’abord sur le site officiel de l’école ou de l’académie' },
      { id: 'share', label: 'La renvoyer très vite à tout le monde sans vérifier' },
    ],
    correctId: 'check',
    explanation: 'Parfait ! Ne jamais relayer une rumeur sans vérifier auprès d’une source officielle.',
  },
  {
    articleTitle: 'Un article scientifique affirme une nouvelle découverte sur les baleines.',
    authorLine: 'Comparaison entre l’Ifremer et un journal scientifique reconnu',
    question: 'Comment être encore plus sûr qu’une information importante est vraie ?',
    options: [
      { id: 'cross', label: 'Vérifier si d’autres sources sérieuses et indépendantes confirment la même chose' },
      { id: 'repeat', label: 'Relire trois fois la même page sur le même site' },
    ],
    correctId: 'cross',
    explanation: 'Génial ! Croiser plusieurs sources fiables est la règle d’or du journaliste et de l’élève.',
  },
];

export function W4Cm2FiabiliteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = FACT_STEPS[idx];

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
    if (nextIdx >= FACT_STEPS.length) {
      onComplete(score, FACT_STEPS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5">
          <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 shadow-lg bg-[#0B1221]">
            <IllustratedImage
              src={ASSETS.w4Cm2FactCheck}
              alt="Bureau d'enquête avec loupe sur article, encyclopédie datée et boussoles de vérification"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Vérifie toujours les 4 indices : Qui écrit ? Quand ? Quelles preuves ? Pourquoi publie-t-il ?
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>Dossier {idx + 1} sur {FACT_STEPS.length}</span>
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {current.question}
            </h2>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-1.5">
            <p className="font-display text-base sm:text-lg font-bold text-amber-200">
              {current.articleTitle}
            </p>
            <p className="text-xs text-slate-300">{current.authorLine}</p>
          </div>

          <div className="grid gap-3">
            {current.options.map((opt) => {
              const isTarget = feedback && opt.id === current.correctId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleChoose(opt.id)}
                  className={`p-4 rounded-2xl border text-left text-sm sm:text-base font-semibold transition-colors ${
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
            <span>{idx + 1 >= FACT_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
