import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { evaluateEmailDraft } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const EXPERT_MAIL_STEPS = [
  {
    prompt: 'Tu es délégué de 6ème et dois envoyer le compte-rendu aux 28 parents sans divulguer leurs adresses. Comment règles-tu la diffusion ?',
    options: [
      { id: 'cci', label: 'Mettre les 28 adresses en Cci (Copie cachée) et ton professeur principal en Cc' },
      { id: 'all', label: 'Mettre les 28 adresses dans À pour que tout le monde voie les adresses des autres' },
    ],
    correctId: 'cci',
    explanation: 'Exact ! Utiliser Cci protège les données personnelles des familles lors d’un envoi groupé.',
  },
  {
    prompt: 'Observe l’expéditeur réel d’un mail urgent : « Principal Collège <admin@cadeau-college-vite.xyz> ». Quelle conclusion tires-tu ?',
    options: [
      { id: 'spoof', label: 'Le nom affiché est imité, mais le domaine après @ est suspect : c’est une usurpation' },
      { id: 'legit', label: 'Puisqu’il est écrit « Principal Collège », c’est forcément authentique' },
    ],
    correctId: 'spoof',
    explanation: 'Bravo ! On vérifie toujours le vrai domaine après @, jamais seulement le nom affiché.',
  },
  {
    prompt: 'Que faut-il vérifier avant de transférer un courriel reçu d’un camarade à un tiers ?',
    options: [
      { id: 'consent', label: 'S’assurer qu’il ne contient aucune information privée ou moquerie et avoir son accord si besoin' },
      { id: 'never', label: 'On peut transférer n’importe quel message privé sans réfléchir' },
    ],
    correctId: 'consent',
    explanation: 'Parfait ! Transférer un message personnel sans autorisation porte atteinte à la confiance et à la vie privée.',
  },
  {
    prompt: 'Un camarade reçoit 4 mails identiques intitulés « URGENT REPONDS VITE » alors qu’il a seulement besoin d’un fichier mardi prochain. Quelle est l’erreur ?',
    options: [
      { id: 'etiquette', label: 'Un faux objet « URGENT » en majuscules fatigue les destinataires et masque la vraie priorité' },
      { id: 'ok', label: 'Il faut toujours écrire URGENT pour passer en haut de la boîte' },
    ],
    correctId: 'etiquette',
    explanation: 'Très juste ! Un objet factuel avec la date limite (« Fiche techno pour mardi 18 ») est bien plus efficace.',
  },
];

export function W5SixiemeMessagerieQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [recipient, setRecipient] = useState('prof.histoire@college-archipel.fr');
  const [subject, setSubject] = useState('Dossier Rome antique groupe B');
  const [greeting, setGreeting] = useState(false);
  const [signature, setSignature] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const totalSteps = EXPERT_MAIL_STEPS.length + 1;
  const draftCheck = evaluateEmailDraft({
    recipient,
    subject,
    hasGreeting: greeting,
    hasSignature: signature,
  });

  const handleChoose = (optId: string) => {
    if (feedback || idx >= EXPERT_MAIL_STEPS.length) return;
    const current = EXPERT_MAIL_STEPS[idx];
    const ok = optId === current.correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.explanation });
  };

  const handleValidateFinalDraft = () => {
    if (feedback) return;
    const ok = draftCheck.isReady;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: ok,
      message: ok
        ? 'Parfait ! Adresse valide, objet clair, formule de politesse et signature complète : ton message de 6ème est exemplaire.'
        : 'Vérifie que l’adresse contient @, que l’objet est précis et que politesse + signature sont cochées.',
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
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  const current = idx < EXPERT_MAIL_STEPS.length ? EXPERT_MAIL_STEPS[idx] : null;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Audit {idx + 1} sur {totalSteps}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {current
            ? current.prompt
            : 'Dernier contrôle : finalise cet envoi officiel au professeur d’histoire avant expédition :'}
        </h2>
      </div>

      {current ? (
        <div className="grid gap-3">
          {current.options.map((opt) => {
            const isTarget = feedback && opt.id === current.correctId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleChoose(opt.id)}
                className={`p-4 sm:p-5 rounded-2xl border text-left text-base font-semibold transition-colors ${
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
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-3">
            <div>
              <label htmlFor="w5-6e-recipient" className="block text-xs text-slate-300 mb-1">
                Destinataire (À) :
              </label>
              <input
                id="w5-6e-recipient"
                type="email"
                disabled={Boolean(feedback)}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#131E36] border border-white/15 text-sm font-mono text-white"
              />
            </div>

            <div>
              <label htmlFor="w5-6e-subject" className="block text-xs text-slate-300 mb-1">
                Objet précis :
              </label>
              <input
                id="w5-6e-subject"
                type="text"
                disabled={Boolean(feedback)}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#131E36] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                disabled={Boolean(feedback)}
                aria-pressed={greeting}
                onClick={() => {
                  playClick();
                  setGreeting((v) => !v);
                }}
                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                  greeting
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-[#1A2947] text-white border-white/15'
                }`}
              >
                Inclure « Bonjour Madame/Monsieur, »
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                aria-pressed={signature}
                onClick={() => {
                  playClick();
                  setSignature((v) => !v);
                }}
                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                  signature
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-[#1A2947] text-white border-white/15'
                }`}
              >
                Signer « Cordialement, Nadia (6ème B) »
              </button>
            </div>
          </div>

          {!feedback && (
            <button
              type="button"
              onClick={handleValidateFinalDraft}
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
            >
              Expédier le courrier
            </button>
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

const COLLAB_ROLES_STEPS = [
  {
    prompt: 'Tu partages ton dossier d’exposé sur l’espace numérique du collège. Quel droit donnes-tu à ton binôme qui rédige avec toi ?',
    options: [
      { id: 'editor', label: 'Éditeur (peut modifier le texte et ajouter des images)' },
      { id: 'viewer', label: 'Lecteur seul (ne peut que regarder sans rien taper)' },
    ],
    correctId: 'editor',
    explanation: 'Exact ! Ton binôme a besoin du rôle Éditeur pour co-rédiger le document.',
  },
  {
    prompt: 'Tu veux montrer le diaporama terminé à toute la classe pour qu’ils le lisent, sans qu’on puisse modifier les phrases :',
    options: [
      { id: 'viewer', label: 'Lecteur (consultation uniquement)' },
      { id: 'editor', label: 'Éditeur pour toute l’école' },
    ],
    correctId: 'viewer',
    explanation: 'Bravo ! Le mode Lecteur protège la version finale contre toute modification accidentelle.',
  },
  {
    prompt: 'Un professeur doit relire votre brouillon et noter des remarques dans la marge sans changer vos phrases :',
    options: [
      { id: 'commenter', label: 'Commentateur (peut suggérer et annoter sans réécrire le texte)' },
      { id: 'public', label: 'Accès public ouvert sans compte à tout Internet' },
    ],
    correctId: 'commenter',
    explanation: 'Parfait ! Le rôle Commentateur est idéal pour la relecture et les conseils.',
  },
  {
    prompt: 'Quel outil illustré par l’horloge dorée sauve un groupe quand un schéma important vient d’être effacé ?',
    options: [
      { id: 'history', label: 'L’historique des versions pour restaurer la copie d’il y a 10 minutes' },
      { id: 'restart', label: 'Tout recommencer depuis zéro sur une page blanche' },
    ],
    correctId: 'history',
    explanation: 'Bien vu ! L’historique des versions conserve toutes les étapes du projet.',
  },
  {
    prompt: 'En 6ème, pourquoi vaut-il mieux travailler sur un fichier partagé unique plutôt que d’envoyer « expose_v1_v2_final_FINAL2.odt » par mail ?',
    options: [
      { id: 'single', label: 'Tout le monde travaille sur la même version à jour sans doublons ni conflits' },
      { id: 'copies', label: 'Envoyer dix copies différentes évite d’avoir Internet' },
    ],
    correctId: 'single',
    explanation: 'Génial ! Tu maîtrises désormais la messagerie et le travail collaboratif sur les 5 Îles !',
  },
];

export function W5SixiemeCollabQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = COLLAB_ROLES_STEPS[idx];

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
    if (nextIdx >= COLLAB_ROLES_STEPS.length) {
      onComplete(score, COLLAB_ROLES_STEPS.length);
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
              src={ASSETS.w5SixiemeCollab}
              alt="Table collaborative avec curseurs d'équipe, horloge historique des versions et trois clés de permissions"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Les 3 clés de partage : Lecteur (œil), Commentateur (bulle) et Éditeur (crayon).
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
              <FolderGit2 className="w-4 h-4" aria-hidden="true" />
              <span>Mission {idx + 1} sur {COLLAB_ROLES_STEPS.length}</span>
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
              {current.prompt}
            </h2>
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
            <span>{idx + 1 >= COLLAB_ROLES_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
