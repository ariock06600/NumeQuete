import { useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Camera,
  CheckCircle2,
  MailWarning,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const PHISHING_MESSAGES = [
  {
    sender: 'cadeau-gratuit@jeux-rapides123.biz',
    subject: 'BRAVO ! Vous avez gagné une console gratuite !',
    body: 'Cliquez vite et entrez le numéro de carte bancaire de vos parents avant minuit !',
    link: 'http://recompense-cadeau-vite.biz/gain',
    isTrap: true,
    explanation: 'Piège classique ! Adresse inconnue, promesse de cadeau trop belle et demande de carte bancaire : c’est une arnaque.',
  },
  {
    sender: 'ecole.jean.moulin@ac-academie.fr',
    subject: 'Information sortie musée de jeudi',
    body: 'Bonjour aux élèves de CM1. Pensez à apporter votre pique-nique dans un sac à dos.',
    link: 'https://ent.ecole-jean-moulin.fr/sortie',
    isTrap: false,
    explanation: 'Message fiable ! L’expéditeur est l’adresse officielle de l’école et aucune donnée secrète n’est demandée.',
  },
  {
    sender: 'securite-urgent@suppression-compte.net',
    subject: 'URGENT : Compte supprimé dans 5 minutes !',
    body: 'Votre compte va être effacé. Envoyez votre mot de passe par réponse immédiatement.',
    link: 'http://compte-verif-urgent.net',
    isTrap: true,
    explanation: 'Arnaque (hameçonnage) ! Un vrai service ne te demande jamais ton mot de passe et n’utilise pas la panique pour te faire cliquer.',
  },
  {
    sender: 'bibliotheque@ville-montclair.fr',
    subject: 'Rappel : retour du livre sur l’espace',
    body: 'Le livre emprunté avec ta carte de bibliothèque est à rendre avant samedi.',
    link: 'https://mediatheque.ville-montclair.fr',
    isTrap: false,
    explanation: 'Message normal et clair provenant de la médiathèque officielle en HTTPS.',
  },
  {
    sender: 'inconnu_gamer99@chat-promo.xyz',
    subject: 'Astuce secrète : 10 000 pièces d’or',
    body: 'Télécharge ce fichier « super_bonus.exe » et tape ton mot de passe dedans.',
    link: 'http://telecharge-bonus.xyz/super_bonus.exe',
    isTrap: true,
    explanation: 'Danger ! Télécharger un fichier inconnu (.exe) d’un inconnu risque d’installer un virus ou de voler ton compte.',
  },
];

export function W2Cm1PiegesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = PHISHING_MESSAGES[idx];

  const handleVerdict = (verdictIsTrap: boolean) => {
    if (feedback) return;
    const ok = verdictIsTrap === current.isTrap;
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
    if (nextIdx >= PHISHING_MESSAGES.length) {
      onComplete(score, PHISHING_MESSAGES.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-lg aspect-[16/9]">
          <IllustratedImage
            src={ASSETS.cm1PhishingScroll}
            alt="Tablette montrant une enveloppe suspecte, un faux trophée et une loupe sur le lien"
            className="w-full h-full object-cover rounded-xl"
          />
        </div>

        <div className="md:col-span-7 space-y-3">
          <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <MailWarning className="w-4 h-4" aria-hidden="true" />
            <span>Message {idx + 1} sur {PHISHING_MESSAGES.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Ce message est-il fiable ou est-ce un piège ?
          </h2>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-1.5">
            <p className="text-xs font-mono text-sky-300 break-all">
              De : {current.sender}
            </p>
            <p className="text-sm font-bold text-white">{current.subject}</p>
            <p className="text-sm text-slate-300 leading-relaxed">{current.body}</p>
            <p className="text-xs font-mono text-amber-300/90 pt-1 break-all">
              Lien : {current.link}
            </p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 max-w-2xl mx-auto pt-1">
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => handleVerdict(false)}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#1A2947] border border-emerald-400/40 hover:border-emerald-400 hover:bg-emerald-500/15 font-bold text-white transition-colors"
        >
          <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>Message sûr</span>
        </button>
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => handleVerdict(true)}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#1A2947] border border-amber-400/40 hover:border-amber-400 hover:bg-amber-500/15 font-bold text-white transition-colors"
        >
          <AlertOctagon className="w-5 h-5 text-amber-300" aria-hidden="true" />
          <span>Piège / Arnaque !</span>
        </button>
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
            <span>{idx + 1 >= PHISHING_MESSAGES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const RESPECT_SCENARIOS = [
  {
    prompt: 'Tu as pris une photo drôle de ton ami Inès pendant la kermesse. Peux-tu la publier sur un site sans lui demander ?',
    options: [
      { id: 'no', label: 'Non, il faut toujours son accord (et celui de ses parents)' },
      { id: 'yes', label: 'Oui, comme j’ai pris la photo moi-même, j’en fais ce que je veux' },
    ],
    correctId: 'no',
    explanation: 'C’est le droit à l’image : personne n’a le droit de diffuser la photo de quelqu’un sans son autorisation.',
  },
  {
    prompt: 'Pour ton exposé sur les dauphins, tu copies-colles 3 paragraphes trouvés sur Internet et tu écris ton nom en bas.',
    options: [
      { id: 'plagiat', label: 'Ce n’est pas honnête : il faut reformuler avec ses mots ou citer l’auteur' },
      { id: 'ok', label: 'C’est autorisé si le texte vient d’une encyclopédie gratuite' },
    ],
    correctId: 'plagiat',
    explanation: 'Copier le travail d’un autre en le signant à sa place est interdit : on écrit avec ses mots et on cite sa source.',
  },
  {
    prompt: 'Tu trouves une belle illustration marquée « Libre de réutilisation — Auteur : Claire Dubreuil ». Que fais-tu pour ton affiche ?',
    options: [
      { id: 'credit', label: 'Je l’utilise en ajoutant le nom de l’autrice « Image : Claire Dubreuil »' },
      { id: 'crop', label: 'Je coupe la signature en bas pour que l’affiche soit plus jolie' },
    ],
    correctId: 'credit',
    explanation: 'Exact ! Même quand une image est librement réutilisable, on respecte son auteur en indiquant son nom.',
  },
  {
    prompt: 'Pendant un atelier vidéo, tu filmes les réponses d’un élève qui bafouille et il est gêné.',
    options: [
      { id: 'delete', label: 'On efface la prise ratée à sa demande et on recommence calmement' },
      { id: 'send', label: 'On l’envoie sur le groupe de classe pour faire rire' },
    ],
    correctId: 'delete',
    explanation: 'Bien sûr ! On ne diffuse jamais une vidéo embarrassante d’un camarade : on respecte sa dignité.',
  },
  {
    prompt: 'Avant d’enregistrer une histoire audio à plusieurs voix pour la classe, quel est le bon réflexe ?',
    options: [
      { id: 'agree', label: 'Demander à chaque élève s’il est d’accord pour être enregistré' },
      { id: 'secret', label: 'Enregistrer en cachette pour que ce soit plus naturel' },
    ],
    correctId: 'agree',
    explanation: 'La voix fait aussi partie de l’identité : on demande toujours l’accord avant d’enregistrer quelqu’un.',
  },
];

export function W2Cm1RespectQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = RESPECT_SCENARIOS[idx];

  const handlePick = (optId: string) => {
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
    if (nextIdx >= RESPECT_SCENARIOS.length) {
      onComplete(score, RESPECT_SCENARIOS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
        <Camera className="w-4 h-4" aria-hidden="true" />
        <span>Situation {idx + 1} sur {RESPECT_SCENARIOS.length}</span>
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
              onClick={() => handlePick(opt.id)}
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
            <span>{idx + 1 >= RESPECT_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
