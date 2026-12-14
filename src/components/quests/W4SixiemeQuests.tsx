import { useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  FileSearch,
  XCircle,
} from 'lucide-react';
import { isValidCitationOrder, matchesSearchOperators } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const MULTI_SOURCE_STEPS = [
  {
    prompt: 'Deux pages donnent des chiffres opposés sur la hauteur du mont Blanc. Laquelle retiens-tu en priorité ?',
    sources: [
      {
        id: 'ign',
        title: 'Mesure officielle du mont Blanc : 4 805,59 m',
        meta: 'IGN (Institut national de l’information géographique) · Campagne de mesure récente',
      },
      {
        id: 'random',
        title: 'Le mont Blanc dépasse désormais les 5 200 m !',
        meta: 'Post anonyme sur un réseau social · Aucune mesure citée',
      },
    ],
    correctId: 'ign',
    explanation: 'Exact ! En cas de désaccord, on s’appuie sur la source institutionnelle ou scientifique experte (ici l’IGN).',
  },
  {
    prompt: 'Une vidéo virale montre un requin nageant dans une rue inondée hier à Paris. Quel contrôle fais-tu ?',
    sources: [
      {
        id: 'reverse',
        title: 'Faire une recherche inversée sur l’image et vérifier les grands médias d’info',
        meta: 'Méthode de vérification d’image hors contexte',
      },
      {
        id: 'comments',
        title: 'Lire les 5 premiers commentaires pour voir s’ils ont mis des smileys choqués',
        meta: 'Réactions émotionnelles sans preuve',
      },
    ],
    correctId: 'reverse',
    explanation: 'Bravo ! La recherche d’image inversée révèle souvent qu’une photo ancienne ou retouchée a été détournée.',
  },
  {
    prompt: 'Distingue un fait scientifique vérifiable d’une simple opinion personnelle :',
    sources: [
      {
        id: 'fact',
        title: '« En 2024, la France comptait plus de 68 millions d’habitants selon l’INSEE. »',
        meta: 'Donnée mesurée et sourcée',
      },
      {
        id: 'opinion',
        title: '« Le bleu est sans aucun doute la plus belle couleur de tous les drapeaux. »',
        meta: 'Jugement de goût',
      },
    ],
    correctId: 'fact',
    explanation: 'Parfait ! Un fait peut être prouvé par des mesures ; une opinion exprime un avis ou un goût.',
  },
  {
    prompt: 'Un blog de jeux vidéo recopie mot pour mot un autre blog sur l’histoire d’Égypte. A-t-on deux sources indépendantes ?',
    sources: [
      {
        id: 'same',
        title: 'Non : si le second recopie le premier, cela ne compte que pour une seule source',
        meta: 'Analyse de l’origine de l’information',
      },
      {
        id: 'two',
        title: 'Oui : dès qu’il y a deux liens différents, l’information est forcément vraie',
        meta: 'Confusion fréquente',
      },
    ],
    correctId: 'same',
    explanation: 'Très juste ! Recouper signifie trouver deux organismes qui ont vérifié séparément, pas deux copies.',
  },
  {
    prompt: 'Tu prépares un exposé d’histoire de 6ème sur Pompéi. Quelle combinaison de sources est la plus solide ?',
    sources: [
      {
        id: 'solid',
        title: 'Une encyclopédie reconnue + le site officiel du parc archéologique de Pompéi',
        meta: 'Double source complémentaire et spécialisée',
      },
      {
        id: 'weak',
        title: 'Un seul résumé copié d’un forum d’aide aux devoirs sans auteur',
        meta: 'Source unique non vérifiée',
      },
    ],
    correctId: 'solid',
    explanation: 'Génial ! Croiser encyclopédie et site muséal/archéologique garantit un exposé rigoureux.',
  },
];

export function W4SixiemeEnqueteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = MULTI_SOURCE_STEPS[idx];

  const handleChoose = (id: string) => {
    if (feedback) return;
    const ok = id === current.correctId;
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
    if (nextIdx >= MULTI_SOURCE_STEPS.length) {
      onComplete(score, MULTI_SOURCE_STEPS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <FileSearch className="w-4 h-4" aria-hidden="true" />
          <span>Enquête {idx + 1} sur {MULTI_SOURCE_STEPS.length}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {current.prompt}
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {current.sources.map((src) => {
          const isTarget = feedback && src.id === current.correctId;
          return (
            <button
              key={src.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(src.id)}
              className={`p-5 rounded-2xl border text-left transition-colors flex flex-col justify-between gap-3 ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <span className="font-display text-base sm:text-lg font-bold leading-snug">
                {src.title}
              </span>
              <span className="text-xs text-slate-300">{src.meta}</span>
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
            <span>{idx + 1 >= MULTI_SOURCE_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const SITE_DOCS = [
  {
    title: 'Les volcans d’Auvergne : dossier pédagogique',
    snippet: 'Formation des dômes et cratères du Puy-de-Dôme.',
    domain: 'www.lumni.fr',
  },
  {
    title: 'Les volcans d’Auvergne en randonnée',
    snippet: 'Location de gîtes et randonnées estivales.',
    domain: 'tourisme-vacances.example',
  },
];

const EXPECTED_WEBOGRAPHY = [
  'CNES',
  'Explorer le Système solaire',
  'https://cnes.fr/systeme-solaire',
  'Consulté le 14 déc. 2026',
];

const WEBOGRAPHY_TOKENS = [
  'Consulté le 14 déc. 2026',
  'CNES',
  'https://cnes.fr/systeme-solaire',
  'Explorer le Système solaire',
];

export function W4SixiemeVeilleQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [siteOperatorOn, setSiteOperatorOn] = useState(false);
  const [citationParts, setCitationParts] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const totalSteps = 5;

  const filteredSiteDocs = SITE_DOCS.filter((doc) =>
    matchesSearchOperators(
      doc,
      'volcans',
      '___none___',
      siteOperatorOn ? 'lumni.fr' : undefined
    )
  );

  const handleChoice = (ok: boolean, message: string) => {
    if (feedback) return;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message });
  };

  const handleToggleToken = (token: string) => {
    if (feedback) return;
    playClick();
    setCitationParts((prev) =>
      prev.includes(token) ? prev.filter((t) => t !== token) : [...prev, token]
    );
  };

  const handleValidateCitation = () => {
    const ok = isValidCitationOrder(citationParts, EXPECTED_WEBOGRAPHY);
    handleChoice(
      ok,
      ok
        ? 'Parfait ! Une webographie complète indique toujours : Auteur/Organisme · Titre · Adresse URL · Date de consultation.'
        : 'L’ordre exact attendu était : Auteur (CNES) → Titre → URL → Date de consultation.'
    );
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
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <BookMarked className="w-4 h-4" aria-hidden="true" />
          <span>Étape {idx + 1} sur {totalSteps}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {idx === 0 && 'Distingue bien le logiciel navigateur du moteur de recherche :'}
          {idx === 1 && 'Active l’opérateur site: pour ne chercher que sur le domaine éducatif lumni.fr :'}
          {idx === 2 && 'À quoi servent les onglets et dossiers de marque-pages lors d’un exposé ?'}
          {idx === 3 && 'Un lien court masqué (ex. bit.ly/3xY9) cache sa vraie destination. Que fais-tu avant de cliquer en classe ?'}
          {idx === 4 && 'Clique dans l’ordre sur les 4 éléments pour construire une webographie de 6ème complète :'}
        </h2>
      </div>

      {idx === 0 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                true,
                'Exact ! Firefox ou Chrome est le navigateur (le véhicule) ; Qwant ou DuckDuckGo est le moteur de recherche (la boussole).'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Firefox ou Chrome est le navigateur ; Qwant ou Google est un moteur de recherche
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                false,
                'Attention : le navigateur est le programme installé sur ton ordinateur ; le moteur de recherche est un site qui indexe les pages.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            C’est exactement la même chose : Firefox est un moteur de recherche
          </button>
        </div>
      )}

      {idx === 1 && (
        <div className="space-y-4">
          <button
            type="button"
            disabled={Boolean(feedback)}
            aria-pressed={siteOperatorOn}
            onClick={() => {
              playClick();
              setSiteOperatorOn((v) => !v);
            }}
            className={`px-4 py-2.5 rounded-xl border text-sm font-mono font-bold transition-colors ${
              siteOperatorOn
                ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                : 'bg-[#1A2947] text-slate-100 border-white/15 hover:border-emerald-400'
            }`}
          >
            volcans site:lumni.fr
          </button>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-2">
            <p className="text-xs text-slate-400 tabular-nums">
              Pages trouvées : {filteredSiteDocs.length}
            </p>
            {filteredSiteDocs.map((doc) => (
              <div key={doc.domain} className="p-3 rounded-xl bg-[#131E36] border border-white/10">
                <p className="text-xs font-mono text-sky-300">{doc.domain}</p>
                <p className="text-sm font-bold text-white">{doc.title}</p>
              </div>
            ))}
          </div>

          {!feedback && (
            <button
              type="button"
              onClick={() =>
                handleChoice(
                  siteOperatorOn,
                  siteOperatorOn
                    ? 'Bravo ! L’opérateur site:lumni.fr restreint instantanément les résultats à un seul domaine fiable.'
                    : 'Il fallait activer l’opérateur site:lumni.fr pour éliminer le site touristique.'
                )
              }
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
            >
              Valider la recherche ciblée
            </button>
          )}
        </div>
      )}

      {idx === 2 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                true,
                'Parfait ! Les onglets comparent deux pages en parallèle et un dossier de marque-pages conserve toutes les sources pour la bibliographie.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Comparer plusieurs sources côte à côte dans des onglets et archiver ses liens fiables par thème
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                false,
                'En réalité, les onglets et marque-pages servent surtout à organiser ta veille et garder tes sources à portée de main.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Accélérer la vitesse du Wi-Fi de la salle informatique
          </button>
        </div>
      )}

      {idx === 3 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                true,
                'Bien vu ! Un lien raccourci cache l’URL finale : on vérifie d’abord le contexte ou le domaine cible avant d’ouvrir.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Vérifier qui l’a publié et inspecter sa vraie destination avant de l’ouvrir
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleChoice(
                false,
                'Prudence : un lien raccourci peut mener vers un site publicitaire ou piégé, même s’il semble court.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Cliquer sans regarder car les liens courts sont toujours officiels
          </button>
        </div>
      )}

      {idx === 4 && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2.5">
            {WEBOGRAPHY_TOKENS.map((token) => {
              const selected = citationParts.includes(token);
              return (
                <button
                  key={token}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleToggleToken(token)}
                  className={`px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                    selected
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-[#1A2947] text-slate-100 border-white/15 hover:border-amber-400'
                  }`}
                >
                  {token}
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 min-h-[3.5rem] flex flex-wrap items-center gap-2 text-sm text-sky-200">
            <Compass className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              {citationParts.length > 0
                ? citationParts.join(' · ')
                : 'Ordre attendu : Auteur → Titre → Adresse URL → Date de consultation'}
            </span>
          </div>

          {!feedback && (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={citationParts.length === 0}
                onClick={() => setCitationParts([])}
                className="px-4 py-2 text-sm font-medium text-slate-300 bg-white/10 hover:bg-white/15 disabled:opacity-40 rounded-xl"
              >
                Effacer
              </button>
              <button
                type="button"
                disabled={citationParts.length !== EXPECTED_WEBOGRAPHY.length}
                onClick={handleValidateCitation}
                className="px-5 py-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 rounded-xl"
              >
                Vérifier la webographie
              </button>
            </div>
          )}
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
            <span>{idx + 1 >= totalSteps ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
