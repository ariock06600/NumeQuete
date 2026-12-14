import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  ListFilter,
  Lock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { inspectWebAddress } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const URL_STEPS = [
  {
    prompt: 'Tu recherches un exposé sur les volcans. Laquelle de ces deux adresses est une encyclopédie sûre avec cadenas ?',
    urls: [
      'https://fr.vikidia.org/wiki/Volcan',
      'http://cadeau-gratuit-vite.xyz/volcan',
    ],
    expectedTrustedIndex: 0,
    explanation: 'Exact ! https:// avec le cadenas et le domaine officiel fr.vikidia.org est fiable et chiffré.',
  },
  {
    prompt: 'Regarde l’adresse : https://www.education.gouv.fr/calendrier-scolaire. À quoi reconnais-tu un site officiel français ?',
    urls: [
      'https://www.education.gouv.fr/calendrier-scolaire',
      'http://ecole-cadeau-top.xyz/calendrier',
    ],
    expectedTrustedIndex: 0,
    explanation: 'Bravo ! La terminaison .gouv.fr est réservée aux sites officiels des ministères français.',
  },
  {
    prompt: 'Observe bien ces deux adresses du Muséum national d’histoire naturelle. Laquelle n’est pas piégée ?',
    urls: [
      'http://mnhn-gagner-vite.xyz/dinosaures',
      'https://www.mnhn.fr/fr/dinosaures',
    ],
    expectedTrustedIndex: 1,
    explanation: 'Bien vu ! mnhn.fr avec https:// est le vrai site du Muséum, pas le faux domaine en .xyz.',
  },
  {
    prompt: 'Tu cherches une vidéo éducative de révision pour ta classe. Choisis la vraie adresse fiable :',
    urls: [
      'https://www.lumni.fr/primaire/cm1',
      'http://videos-gratuit-vite.top/cm1',
    ],
    expectedTrustedIndex: 0,
    explanation: 'Parfait ! Lumni.fr est une plateforme éducative sécurisée et sans publicité.',
  },
  {
    prompt: 'Que garantit exactement le cadenas HTTPS dans la barre d’adresse ?',
    urls: [
      'Que les échanges entre ton appareil et le site sont chiffrés',
      'Que tout ce qui est écrit sur la page est forcément vrai à 100 %',
    ],
    expectedTrustedIndex: 0,
    explanation: 'Très juste ! Le cadenas chiffre la connexion, mais il faut toujours vérifier l’auteur et le contenu.',
    isConceptStep: true,
  },
];

export function W4Cm1AdressesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = URL_STEPS[idx];

  const handlePick = (optionIndex: number) => {
    if (feedback) return;
    const ok = optionIndex === current.expectedTrustedIndex;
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
    if (nextIdx >= URL_STEPS.length) {
      onComplete(score, URL_STEPS.length);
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
              src={ASSETS.w4Cm1UrlTelescope}
              alt="Bureau de l'observatoire avec barre d'adresse HTTPS, livre fiable et alerte de popup piégée"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Observe toujours : le cadenas (https://), le vrai nom du site et la fin (.fr, .org, .gouv.fr).
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>Inspection {idx + 1} sur {URL_STEPS.length}</span>
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {current.prompt}
            </h2>
          </div>

          <div className="grid gap-3">
            {current.urls.map((label, optionIndex) => {
              const info = current.isConceptStep ? null : inspectWebAddress(label);
              const isTarget = feedback && optionIndex === current.expectedTrustedIndex;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handlePick(optionIndex)}
                  className={`p-4 rounded-2xl border text-left transition-colors flex items-center justify-between gap-3 ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-sm sm:text-base font-semibold ${info ? 'font-mono break-all' : ''}`}>
                      {label}
                    </p>
                    {info && feedback && (
                      <p className="text-xs text-slate-300 mt-1">
                        Site principal : {info.host} · {info.usesHttps ? 'Connexion chiffrée (HTTPS)' : 'Non chiffré (HTTP)'}
                      </p>
                    )}
                  </div>
                  {info && (
                    info.usesHttps ? (
                      <Lock className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                    )
                  )}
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
            <span>{idx + 1 >= URL_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

interface SearchCard {
  id: string;
  tag: string;
  title: string;
  domain: string;
  snippet: string;
}

const SERP_STEPS: Array<{
  query: string;
  goal: string;
  results: SearchCard[];
  bestId: string;
  explanation: string;
}> = [
  {
    query: 'système solaire planètes ordre',
    goal: 'Clique sur le meilleur résultat pour réviser les planètes en CM1 :',
    results: [
      {
        id: 'ad',
        tag: 'Sponsorisé',
        title: 'Achetez votre télescope spatial en 3 clics — Promo !',
        domain: 'boutique-etoiles.example',
        snippet: 'Livraison express partout en France dès 89 €.',
      },
      {
        id: 'edu',
        tag: 'Encyclopédie junior',
        title: 'Les 8 planètes du Système solaire expliquées aux élèves',
        domain: 'fr.vikidia.org/wiki/Systeme_solaire',
        snippet: 'De Mercure à Neptune : schéma clair, distances et fiches illustrées.',
      },
      {
        id: 'forum',
        tag: 'Discussion 2011',
        title: 'Salut j’ai oublié le nom de la 5ème planète svp lol',
        domain: 'forum-anciens.example',
        snippet: 'Message sans réponse vérifiée posté il y a 15 ans.',
      },
    ],
    bestId: 'edu',
    explanation: 'Bravo ! Le premier résultat était marqué Sponsorisé : il faut lire les descriptions avant de cliquer.',
  },
  {
    query: 'château de Chambord histoire',
    goal: 'Quel résultat contient les dates et faits vérifiés pour ton exposé ?',
    results: [
      {
        id: 'museum',
        tag: 'Site officiel',
        title: 'Histoire du domaine national de Chambord',
        domain: 'chambord.org/fr/histoire',
        snippet: 'Construit à partir de 1519 sous François Ier : histoire et architecture.',
      },
      {
        id: 'ad',
        tag: 'Annonce',
        title: 'Hôtel pas cher près de Chambord — Réserver',
        domain: 'sejour-chateaux.example',
        snippet: 'Chambres familiales avec petit-déjeuner inclus.',
      },
    ],
    bestId: 'museum',
    explanation: 'Exact ! Le site officiel du monument donne des dates précises plutôt qu’une publicité d’hôtel.',
  },
  {
    query: 'cycle eau schéma explication',
    goal: 'Trouve la ressource pédagogique la plus adaptée pour apprendre :',
    results: [
      {
        id: 'shop',
        tag: 'Sponsorisé',
        title: 'Carafes filtrantes en solde ce week-end',
        domain: 'eau-maison.example',
        snippet: 'Commandez vos filtres en ligne.',
      },
      {
        id: 'lumni',
        tag: 'Éducation publique',
        title: 'Le cycle de l’eau : évaporation, condensation et pluie',
        domain: 'lumni.fr/video/cycle-eau',
        snippet: 'Animation claire pour le CM1 avec schéma légendé.',
      },
    ],
    bestId: 'lumni',
    explanation: 'Parfait ! Repérer les mentions Sponsorisé ou Annonce évite de perdre du temps.',
  },
  {
    query: 'recette pain maison simple',
    goal: 'Tu veux une vraie explication étape par étape, pas une boutique :',
    results: [
      {
        id: 'ad',
        tag: 'Annonce',
        title: 'Machines à pain automatiques neuves',
        domain: 'electro-cuisine.example',
        snippet: 'Comparez nos modèles à partir de 120 €.',
      },
      {
        id: 'recipe',
        tag: 'Fiche pratique',
        title: 'Pain maison facile : ingrédients, pétrissage et cuisson',
        domain: 'atelier-boulanger.fr',
        snippet: '500 g de farine, eau tiède, levure et 35 min au four.',
      },
    ],
    bestId: 'recipe',
    explanation: 'Super ! L’extrait sous le titre montre tout de suite si la page répond à ton besoin.',
  },
  {
    query: 'abeilles rôle pollinisation',
    goal: 'Quelle source scientifique t’aide le mieux pour ton dossier de sciences ?',
    results: [
      {
        id: 'blog',
        tag: 'Blog sans auteur',
        title: 'Les abeilles fabriquent du chocolat selon une rumeur',
        domain: 'infos-bizarres.example',
        snippet: 'Aucune étude citée, texte rempli de fautes.',
      },
      {
        id: 'science',
        tag: 'Muséum national',
        title: 'Le rôle essentiel des abeilles dans la pollinisation',
        domain: 'mnhn.fr/fr/pollinisation',
        snippet: 'Explication scientifique vérifiée sur le pollen et les fleurs.',
      },
    ],
    bestId: 'science',
    explanation: 'Génial ! Tu sais désormais trier les résultats comme un vrai chercheur.',
  },
];

export function W4Cm1ResultatsQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = SERP_STEPS[idx];

  const handleSelect = (id: string) => {
    if (feedback) return;
    const ok = id === current.bestId;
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
    if (nextIdx >= SERP_STEPS.length) {
      onComplete(score, SERP_STEPS.length);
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
          <ListFilter className="w-4 h-4" aria-hidden="true" />
          <span>Page de résultats {idx + 1} sur {SERP_STEPS.length}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {current.goal}
        </h2>
      </div>

      <div className="px-4 py-2.5 rounded-xl bg-[#0B1221] border border-white/15 font-mono text-sm text-sky-200">
        Recherche : {current.query}
      </div>

      <div className="grid gap-3">
        {current.results.map((item) => {
          const isBest = feedback && item.id === current.bestId;
          return (
            <button
              key={item.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleSelect(item.id)}
              className={`p-4 rounded-2xl border text-left transition-colors space-y-1 ${
                isBest
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={
                    item.tag === 'Sponsorisé' || item.tag === 'Annonce'
                      ? 'font-bold text-amber-300'
                      : 'font-semibold text-emerald-300'
                  }
                >
                  {item.tag}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono text-slate-300">{item.domain}</span>
              </div>
              <p className="font-display text-base sm:text-lg font-bold text-sky-200">
                {item.title}
              </p>
              <p className="text-xs sm:text-sm text-slate-200">{item.snippet}</p>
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
            <span>{idx + 1 >= SERP_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
