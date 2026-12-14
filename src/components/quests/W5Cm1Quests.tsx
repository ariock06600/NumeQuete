import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Forward,
  Inbox,
  Reply,
  ReplyAll,
  Scale,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import {
  chooseReplyMode,
  isSafeAttachment,
  type ReplyMode,
} from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

interface ReplyScenario {
  from: string;
  toList: string;
  message: string;
  goal: string;
  needsWholeGroup: boolean;
  newExternalRecipient: boolean;
  explanation: string;
}

const REPLY_SCENARIOS: ReplyScenario[] = [
  {
    from: 'Mme Dupont (Professeure CM1)',
    toList: 'À : toute-la-classe-cm1@ecole.fr (25 élèves)',
    message: '« Merci de me confirmer si votre enfant prendra le repas froid pour la sortie. »',
    goal: 'Tu veux répondre uniquement à la maîtresse pour dire que tu apportes ton pique-nique.',
    needsWholeGroup: false,
    newExternalRecipient: false,
    explanation: 'Exact ! Clique sur Répondre pour n’écrire qu’à Mme Dupont et éviter d’envoyer 25 messages inutiles à toute la classe.',
  },
  {
    from: 'Lucas (Groupe exposé Sciences)',
    toList: 'À : sarah@ecole.fr, noah@ecole.fr, toi@ecole.fr',
    message: '« Les amis, on se retrouve au CDI jeudi à 13h ou vendredi ? »',
    goal: 'Tout le groupe d’exposé doit connaître ta disponibilité pour décider ensemble.',
    needsWholeGroup: true,
    newExternalRecipient: false,
    explanation: 'Bravo ! Ici toute l’équipe du projet a besoin de lire ta réponse : utilise Répondre à tous.',
  },
  {
    from: 'Directeur de l’école',
    toList: 'À : delegues-cm1@ecole.fr',
    message: '« Voici le règlement et les horaires du tournoi sportif de samedi. »',
    goal: 'Ton oncle (qui n’était pas dans les destinataires) aimerait recevoir ces horaires pour venir t’encourager.',
    needsWholeGroup: false,
    newExternalRecipient: true,
    explanation: 'Super ! Pour envoyer un message reçu à une nouvelle personne absente de la liste, on clique sur Transférer.',
  },
  {
    from: 'Bibliothécaire',
    toList: 'À : club-lecture@ecole.fr (18 membres)',
    message: '« Qui veut emprunter le dernier tome d’aventure ? Répondez-moi en privé. »',
    goal: 'Tu veux réserver le livre juste auprès de la bibliothécaire.',
    needsWholeGroup: false,
    newExternalRecipient: false,
    explanation: 'Bien vu ! Répondre à tous dérangerait les 17 autres élèves pour une demande personnelle.',
  },
  {
    from: 'Animatrice Théâtre',
    toList: 'À : troupe-cm1@ecole.fr (6 acteurs)',
    message: '« Qui peut apporter un chapeau rouge pour la répétition commune ? »',
    goal: 'Chacun des 6 acteurs doit savoir que tu l’apportes pour ne pas en amener six identiques !',
    needsWholeGroup: true,
    newExternalRecipient: false,
    explanation: 'Génial ! Répondre à tous informe toute l’équipe d’un seul coup.',
  },
];

export function W5Cm1RepondreQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = REPLY_SCENARIOS[idx];
  const expectedMode = chooseReplyMode({
    needsWholeGroup: current.needsWholeGroup,
    newExternalRecipient: current.newExternalRecipient,
  });

  const handleAction = (chosen: ReplyMode) => {
    if (feedback) return;
    const ok = chosen === expectedMode;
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
    if (nextIdx >= REPLY_SCENARIOS.length) {
      onComplete(score, REPLY_SCENARIOS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  const actions: Array<{ id: ReplyMode; label: string; icon: typeof Reply }> = [
    { id: 'reply', label: 'Répondre (à l’expéditeur seul)', icon: Reply },
    { id: 'replyAll', label: 'Répondre à tous (au groupe)', icon: ReplyAll },
    { id: 'forward', label: 'Transférer (à quelqu’un d’autre)', icon: Forward },
  ];

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5">
          <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 shadow-lg bg-[#0B1221]">
            <IllustratedImage
              src={ASSETS.w5Cm1Mailbox}
              alt="Bureau du Port des Messagers avec tablette Répondre, Répondre à tous, Transférer et balance des pièces jointes"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-slate-300 mt-2">
            Choisis toujours la bonne flèche avant d’écrire pour protéger la tranquillité et les adresses de chacun.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
              <Inbox className="w-4 h-4" aria-hidden="true" />
              <span>Message {idx + 1} sur {REPLY_SCENARIOS.length}</span>
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
              {current.goal}
            </h2>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-1.5">
            <p className="text-xs font-semibold text-amber-300">{current.from}</p>
            <p className="text-xs font-mono text-sky-300">{current.toList}</p>
            <p className="text-sm text-slate-100 pt-1">{current.message}</p>
          </div>

          <div className="grid gap-2.5">
            {actions.map((act) => {
              const Icon = act.icon;
              const isTarget = feedback && act.id === expectedMode;
              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleAction(act.id)}
                  className={`p-3.5 rounded-2xl border text-left text-sm sm:text-base font-semibold transition-colors flex items-center gap-3 ${
                    isTarget
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{act.label}</span>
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
            <span>{idx + 1 >= REPLY_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const ATTACHMENT_INSPECT_STEPS = [
  {
    prompt: 'La messagerie limite les pièces jointes à 10 Mo. Quel colis passe sans bloquer la boîte ?',
    candidates: [
      { filename: 'expose_volcans_compresse.pdf', sizeMb: 2.8, note: 'PDF optimisé pour envoi' },
      { filename: 'film_vacances_4k.mp4', sizeMb: 48, note: 'Vidéo brute très lourde' },
    ],
    explanation: 'Exact ! 2,8 Mo en PDF passe facilement sous la limite de 10 Mo ; une vidéo de 48 Mo serait refusée.',
  },
  {
    prompt: 'Tu reçois deux fichiers de la part d’un correspondant. Lequel peut être un programme piège dangereux ?',
    candidates: [
      { filename: 'carte_port_cm1.png', sizeMb: 1.4, note: 'Image classique' },
      { filename: 'bonus_surprise.exe', sizeMb: 3.1, note: 'Programme exécutable suspect' },
    ],
    pickUnsafeMode: true,
    explanation: 'Bravo ! Un fichier .exe est un programme exécutable : on ne le lance jamais depuis un courrier.',
  },
  {
    prompt: 'Tu veux envoyer un document que tout le monde pourra lire sur tablette sans que la mise en page bouge :',
    candidates: [
      { filename: 'reglement_tournoi.pdf', sizeMb: 0.9, note: 'Mise en page figée universelle' },
      { filename: 'affiche_lourde_brute.tiff', sizeMb: 24, note: 'Image non compressée trop lourde' },
    ],
    explanation: 'Parfait ! Un PDF léger (< 10 Mo) s’affiche proprement sur n’importe quel appareil.',
  },
  {
    prompt: 'Tu dois envoyer 15 photos de sortie scolaire (3 Mo chacune = 45 Mo). Quelle méthode évite le blocage ?',
    customOptions: [
      { id: 'safe', label: 'Compresser/réduire les images ou déposer un dossier partagé sécurisé (lien)' },
      { id: 'force', label: 'Envoyer les 45 Mo d’un coup même si la messagerie affiche « Trop volumineux »' },
    ],
    correctCustomId: 'safe',
    explanation: 'Très juste ! Réduire les photos ou partager un lien de dépôt évite d’encombrer les boîtes mail.',
  },
  {
    prompt: 'Vérifie sur la balance lequel de ces deux fichiers respecte à la fois le format sûr et la limite de 10 Mo :',
    candidates: [
      { filename: 'recit_equipage_cm1.odt', sizeMb: 1.2, note: 'Texte classe léger' },
      { filename: 'sauvegarde_totale.zip', sizeMb: 18, note: 'Archive de 18 Mo' },
    ],
    explanation: 'Génial ! Le fichier .odt de 1,2 Mo respecte la limite et le format autorisé.',
  },
];

export function W5Cm1PoidsQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = ATTACHMENT_INSPECT_STEPS[idx];

  const handlePickCandidate = (filename: string, sizeMb: number) => {
    if (feedback) return;
    const isSafe = isSafeAttachment({ filename, sizeMb, maxMb: 10 });
    const ok = current.pickUnsafeMode ? !isSafe : isSafe;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.explanation });
  };

  const handlePickCustom = (id: string) => {
    if (feedback) return;
    const ok = id === current.correctCustomId;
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
    if (nextIdx >= ATTACHMENT_INSPECT_STEPS.length) {
      onComplete(score, ATTACHMENT_INSPECT_STEPS.length);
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
          <Scale className="w-4 h-4" aria-hidden="true" />
          <span>Contrôle {idx + 1} sur {ATTACHMENT_INSPECT_STEPS.length} · Limite : 10 Mo</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {current.prompt}
        </h2>
      </div>

      {current.candidates ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {current.candidates.map((file) => {
            const safe = isSafeAttachment({ filename: file.filename, sizeMb: file.sizeMb, maxMb: 10 });
            const isTarget = feedback && (current.pickUnsafeMode ? !safe : safe);
            return (
              <button
                key={file.filename}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handlePickCandidate(file.filename, file.sizeMb)}
                className={`p-5 rounded-2xl border text-left transition-colors space-y-1.5 ${
                  isTarget
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                }`}
              >
                <p className="font-mono text-sm sm:text-base font-bold break-all text-sky-200">
                  {file.filename}
                </p>
                <p className="text-xs font-semibold text-amber-300 tabular-nums">
                  Poids : {file.sizeMb} Mo
                </p>
                <p className="text-xs text-slate-300">{file.note}</p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3">
          {current.customOptions?.map((opt) => {
            const isTarget = feedback && opt.id === current.correctCustomId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handlePickCustom(opt.id)}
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
            <span>{idx + 1 >= ATTACHMENT_INSPECT_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
