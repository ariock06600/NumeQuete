import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Film,
  LineChart,
  Sliders,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { isBalancedAudioMix } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const DATA_CHALLENGES = [
  {
    prompt: 'La cellule D6 affiche #VALEUR! quand tu tapes =B2+B3+B4. En regardant la ligne 3, la cellule B3 contient « 12 € » tapé avec des lettres au lieu du nombre 12. Que fais-tu ?',
    options: [
      { id: 'num', label: 'Saisir uniquement le nombre 12 et appliquer le format Monétaire (€) à la cellule' },
      { id: 'color', label: 'Changer la couleur du texte en vert pour cacher #VALEUR!' },
    ],
    correctId: 'num',
    explanation: 'Exact ! Un tableur n’additionne que des nombres purs : les unités (€, km, kg) se gèrent via le format de cellule.',
  },
  {
    prompt: 'Tu veux calculer la moyenne des 4 notes rangées de C2 à C5 en C6. Quelle formule est juste ?',
    options: [
      { id: 'avg', label: '=MOYENNE(C2:C5)' },
      { id: 'sum', label: '=SOMME(C2:C5)' },
      { id: 'noeq', label: 'MOYENNE(C2:C5)' },
    ],
    correctId: 'avg',
    explanation: 'Bravo ! =MOYENNE(C2:C5) additionne les 4 valeurs et divise par 4 automatiquement.',
  },
  {
    prompt: 'Tu mesures la température de la cour du collège chaque matin de septembre à juin. Quel graphique montre le mieux cette évolution dans le temps ?',
    options: [
      { id: 'line', label: 'Un graphique en courbe (lignes reliées dans le temps)' },
      { id: 'pie', label: 'Un graphique en secteurs (camembert)' },
    ],
    correctId: 'line',
    explanation: 'Parfait ! Les courbes représentent idéalement une évolution chronologique (jours, mois, années).',
  },
  {
    prompt: 'Tu recopies vers le bas la formule =B2*C2 et le tableur la transforme en =B3*C3, =B4*C4... Pourquoi la case $E$1 avec le dollar ($) reste-t-elle fixe ?',
    options: [
      { id: 'abs', label: 'Le signe $ bloque la référence (référence absolue) lors de la recopie' },
      { id: 'usd', label: 'Le signe $ sert uniquement à convertir le prix en dollars' },
    ],
    correctId: 'abs',
    explanation: 'Bien vu ! Le $ verrouille la colonne ou la ligne ($E$1) pour pointer toujours vers la même cellule fixe.',
  },
  {
    prompt: 'Tu dois transmettre tes données brutes de relevés météo à un autre logiciel de sciences qui fonctionne partout. Quel format léger choisis-tu ?',
    options: [
      { id: 'csv', label: '.csv (valeurs séparées par des points-virgules ou virgules)' },
      { id: 'mp4', label: '.mp4 (vidéo animée)' },
    ],
    correctId: 'csv',
    explanation: 'Excellent ! Le format ouvert .csv échange des tableaux de données brutes entre n’importe quels logiciels.',
  },
];

export function W3SixiemeTableurQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = DATA_CHALLENGES[idx];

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
    if (nextIdx >= DATA_CHALLENGES.length) {
      onComplete(score, DATA_CHALLENGES.length);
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
          <LineChart className="w-4 h-4" aria-hidden="true" />
          <span>Analyse {idx + 1} sur {DATA_CHALLENGES.length}</span>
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
            <span>{idx + 1 >= DATA_CHALLENGES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function W3SixiemeMultimediaQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [narrationVol, setNarrationVol] = useState(60);
  const [musicVol, setMusicVol] = useState(75);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const prompts = [
    'Régie audio : ajuste les deux curseurs pour que la voix du narrateur soit bien claire (≥ 70 %) et que la musique reste douce en fond (≤ 35 % avec au moins 40 % d’écart).',
    'Tu intègres un logo de club scolaire sur un fond bleu nuit et tu ne veux aucun carré blanc autour. Quel format d’image supporte la transparence ?',
    'Une vignette trouvée sur le web mesure 120 × 90 pixels. Que se passe-t-il si tu l’étires en plein écran pour une présentation vidéo HD ?',
    'Pour rendre ton diaporama accessible aux élèves malvoyants qui utilisent un lecteur d’écran, que dois-tu remplir sur chaque image ?',
    'Tu as fini ta capsule vidéo commentée de 2 minutes avec images et son. Quel format final exportes-tu pour la diffuser ?',
  ];

  const answer = (ok: boolean, message: string) => {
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
    const nextStep = step + 1;
    if (nextStep >= 5) {
      onComplete(score, 5);
      return;
    }
    setFeedback(null);
    setStep(nextStep);
    onStepAdvance(nextStep, score);
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <Film className="w-4 h-4" aria-hidden="true" />
          <span>Production {step + 1} sur 5</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {prompts[step]}
        </h2>
      </div>

      {step === 0 ? (
        <div className="grid md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 rounded-2xl overflow-hidden border border-white/15 aspect-[16/9]">
            <IllustratedImage
              src={ASSETS.w3SixiemeMultimedia}
              alt="Poste de montage audio-vidéo et diaporama"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:col-span-7 p-5 rounded-2xl bg-[#0B1221] border border-white/15 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Sliders className="w-4 h-4" aria-hidden="true" />
              <span>Table de mixage audio</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="narration-range" className="font-semibold text-white">
                  Piste 1 · Voix du narrateur
                </label>
                <span className="font-mono tabular-nums text-amber-300">{narrationVol}%</span>
              </div>
              <input
                id="narration-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={narrationVol}
                disabled={Boolean(feedback)}
                onChange={(e) => setNarrationVol(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="music-range" className="font-semibold text-white">
                  Piste 2 · Musique de fond
                </label>
                <span className="font-mono tabular-nums text-emerald-300">{musicVol}%</span>
              </div>
              <input
                id="music-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={musicVol}
                disabled={Boolean(feedback)}
                onChange={(e) => setMusicVol(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            {!feedback && (
              <button
                type="button"
                onClick={() => {
                  const ok = isBalancedAudioMix(narrationVol, musicVol);
                  answer(
                    ok,
                    ok
                      ? 'Mixage parfait ! La narration ressort nettement sans être couverte par la musique.'
                      : 'Règle la voix à au moins 70 % et baisse la musique à 35 % ou moins (écart ≥ 40 %).'
                  );
                }}
                className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
              >
                Tester le mixage audio
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {step === 1 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    true,
                    'Exact ! Le format .png (ou .svg) gère un fond transparent, contrairement au .jpg qui ajoute toujours un rectangle opaque.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                .png (ou .svg vectoriel)
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Le format .jpg ne gère pas la transparence : un logo sur fond coloré garde un bloc blanc autour.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                .jpg uniquement
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    true,
                    'Bravo ! Une image trop petite en pixels devient floue et crénelée (« pixelisée ») lorsqu’on l’agrandit.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Elle devient floue et pixelisée car elle manque de définition
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Non ! Agrandir une vignette basse définition n’invente pas de nouveaux détails : l’image perd sa netteté.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Elle devient automatiquement ultra nette en 4K
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    true,
                    'Parfait ! Le texte alternatif décrit brièvement l’image aux lecteurs d’écran.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Ajouter un texte alternatif (description courte de l’image)
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Le texte alternatif décrit le sens de l’image pour qu’un logiciel de lecture vocale puisse l’expliquer.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Supprimer toutes les couleurs de la diapositive
              </button>
            </>
          )}

          {step === 4 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    true,
                    'Oui ! Le .mp4 rassemble vidéo et son dans un fichier lisible sur presque tous les appareils.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                .mp4 (vidéo + son combinés)
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Un fichier projet de montage seul ou .mp3 (audio seul) ne montre pas la vidéo aux spectateurs.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                .mp3 (piste audio seule sans image)
              </button>
            </>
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
