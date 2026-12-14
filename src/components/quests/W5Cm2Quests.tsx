import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MailCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { evaluateEmailDraft } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

export function W5Cm2NetiquetteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [draftSubject, setDraftSubject] = useState('coucou');
  const [hasGreeting, setHasGreeting] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const totalSteps = 5;

  const draftCheck = evaluateEmailDraft({
    recipient: 'classe.cm2@ecole.fr',
    subject: draftSubject,
    hasGreeting,
    hasSignature,
  });

  const handleAnswer = (ok: boolean, message: string) => {
    if (feedback) return;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message });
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
          <MailCheck className="w-4 h-4" aria-hidden="true" />
          <span>Étape {idx + 1} sur {totalSteps}</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {idx === 0 && 'Prépare ce brouillon pour qu’il respecte toutes les règles d’un courrier soigné :'}
          {idx === 1 && 'Tu envoies l’invitation du spectacle à 25 familles. Dans quel champ mets-tu leurs adresses pour les garder secrètes entre elles ?'}
          {idx === 2 && 'À quoi sert le champ « Cc » (Copie carbone) dans un message ?'}
          {idx === 3 && 'Tu reçois un message agacé. Quelle attitude évite une dispute inutile par écrit ?'}
          {idx === 4 && 'Peut-on effacer les fautes d’orthographe ou relire facilement si on rédige tout d’un bloc sans paragraphes ?'}
        </h2>
      </div>

      {idx === 0 && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 space-y-3">
            <p className="text-xs font-mono text-sky-300">À : classe.cm2@ecole.fr</p>
            <div>
              <p className="text-xs text-slate-300 mb-2">Choisis l’objet du message :</p>
              <div className="flex flex-wrap gap-2">
                {['coucou', 'Diaporama exposé volcans CM2'].map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      playClick();
                      setDraftSubject(subj);
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                      draftSubject === subj
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-[#1A2947] text-white border-white/15'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                disabled={Boolean(feedback)}
                aria-pressed={hasGreeting}
                onClick={() => {
                  playClick();
                  setHasGreeting((v) => !v);
                }}
                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                  hasGreeting
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-[#1A2947] text-white border-white/15'
                }`}
              >
                Ajouter : « Bonjour à tous, »
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                aria-pressed={hasSignature}
                onClick={() => {
                  playClick();
                  setHasSignature((v) => !v);
                }}
                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                  hasSignature
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-[#1A2947] text-white border-white/15'
                }`}
              >
                Signer : « Bonne journée, Camil »
              </button>
            </div>
          </div>

          {!feedback && (
            <button
              type="button"
              onClick={() =>
                handleAnswer(
                  draftCheck.isReady,
                  draftCheck.isReady
                    ? 'Bravo ! Destinataire valide, objet clair, formule d’accueil et signature sont tous réunis.'
                    : 'Il faut sélectionner un objet clair (pas « coucou »), la formule « Bonjour » et la signature.'
                )
              }
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
            >
              Vérifier le brouillon
            </button>
          )}
        </div>
      )}

      {idx === 1 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                true,
                'Exact ! « Cci » (Copie carbone invisible) masque les adresses des autres destinataires : c’est indispensable pour la vie privée !'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Le champ « Cci » (Copie cachée / invisible)
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                false,
                'Attention : mettre 25 adresses dans « À » ou « Cc » révèle l’adresse de toutes les familles aux autres.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Le champ « À » avec toutes les adresses visibles
          </button>
        </div>
      )}

      {idx === 2 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                true,
                'Parfait ! On met en « Cc » une personne tenue informée pour information (ex : le maître en copie d’un message de groupe).'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Mettre une personne en copie pour l’informer sans qu’elle soit obligée d’agir
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                false,
                'Non : Cc veut dire « Copie carbone », cela sert à mettre quelqu’un en copie pour information.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Cacher complètement son nom pour envoyer un message anonyme
          </button>
        </div>
      )}

      {idx === 3 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                true,
                'Bien vu ! À l’écrit on ne voit ni le sourire ni le ton de la voix : rester calme et courtois règle les malentendus.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Rester respectueux, relire avec recul et privilégier le dialogue apaisé
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                false,
                'Au contraire, répondre en colère ou avec des points d’exclamation aggrave souvent les disputes à distance.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Répondre encore plus fort en majuscules avec « !!! »
          </button>
        </div>
      )}

      {idx === 4 && (
        <div className="grid gap-3">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                true,
                'Génial ! Sauter des lignes entre les idées et se relire rend ton message clair et agréable.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Non, il vaut mieux aérer en courts paragraphes et relire l’orthographe avant d’envoyer
          </button>
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={() =>
              handleAnswer(
                false,
                'Un pavé sans espace ni relecture est très difficile à lire pour le destinataire.'
              )
            }
            className="p-4 rounded-2xl border bg-[#1A2947] border-white/15 hover:border-amber-400 text-left text-white font-semibold"
          >
            Oui, tout écrire sur une seule ligne sans ponctuation est plus poli
          </button>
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

const TEAM_COLLAB_STEPS = [
  {
    prompt: 'Tu travailles en même temps que Lina sur un document partagé. Tu vois une petite erreur dans son paragraphe. Que fais-tu ?',
    options: [
      { id: 'comment', label: 'Je laisse un commentaire constructif pour lui proposer la correction' },
      { id: 'delete', label: 'J’efface tout son paragraphe sans la prévenir' },
    ],
    correctId: 'comment',
    explanation: 'Bravo ! Les commentaires respectent le travail du camarade et permettent de discuter calmement.',
  },
  {
    prompt: 'Votre équipe de 3 élèves doit rédiger un dossier d’histoire. Comment éviter que chacun efface la phrase du voisin ?',
    options: [
      { id: 'zones', label: 'Répartir clairement une partie ou une diapositive par élève dès le départ' },
      { id: 'chaos', label: 'Taper tous les trois dans la même phrase au même instant' },
    ],
    correctId: 'zones',
    explanation: 'Exact ! Se partager les sections avant de taper rend le travail d’équipe fluide et efficace.',
  },
  {
    prompt: 'Que signifient les petits curseurs colorés avec des prénoms sur la page partagée ?',
    options: [
      { id: 'live', label: 'Ils montrent en direct où chaque équipier est en train d’écrire' },
      { id: 'bug', label: 'C’est un virus qui abîme la souris' },
    ],
    correctId: 'live',
    explanation: 'Parfait ! C’est grâce aux curseurs colorés qu’on voit où travaillent nos camarades en direct.',
  },
  {
    prompt: 'Oups ! Quelqu’un a supprimé un tableau par accident sur le document partagé il y a 5 minutes. Est-il perdu ?',
    options: [
      { id: 'history', label: 'Non ! L’historique des versions permet de revenir à l’état d’avant' },
      { id: 'lost', label: 'Oui, impossible de retrouver quoi que ce soit' },
    ],
    correctId: 'history',
    explanation: 'Bien vu ! Les outils collaboratifs gardent l’historique des modifications pour restaurer une erreur.',
  },
  {
    prompt: 'Quelle règle garantit la réussite d’un exposé fait à plusieurs sur Internet ?',
    options: [
      { id: 'team', label: 'Respecter les idées des autres, harmoniser le style final et citer tous les prénoms' },
      { id: 'solo', label: 'Mettre uniquement son propre prénom sur la page de garde' },
    ],
    correctId: 'team',
    explanation: 'Génial ! Le travail collaboratif repose sur la confiance, l’écoute et le crédit partagé.',
  },
];

export function W5Cm2EntraideQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = TEAM_COLLAB_STEPS[idx];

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
    if (nextIdx >= TEAM_COLLAB_STEPS.length) {
      onComplete(score, TEAM_COLLAB_STEPS.length);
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
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Équipe {idx + 1} sur {TEAM_COLLAB_STEPS.length}</span>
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
              className={`p-5 rounded-2xl border text-left text-base font-semibold transition-colors ${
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
            <p className="text-sm sm:text-base font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= TEAM_COLLAB_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
