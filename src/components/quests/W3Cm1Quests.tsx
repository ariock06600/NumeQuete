import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Presentation,
  Table2,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import { isAccessibleSlideConfig } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const SPREADSHEET_ROWS = [
  ['Équipe', 'Étoiles', 'Missions'],
  ['Chouettes', '18', '6'],
  ['Renards', '24', '8'],
  ['Loutres', '15', '5'],
];

export function W3Cm1TableauQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const prompts = [
    'Clique directement sur la cellule B3 (colonne B, ligne 3) pour voir le nombre d’étoiles des Renards.',
    'Clique sur la cellule C4 pour connaître le nombre de missions réussies par les Loutres.',
    'Dans la colonne « Étoiles », un élève a tapé « vingt-quatre » en lettres au lieu de « 24 ». Que va-t-il se passer ?',
    'Tu veux comparer facilement qui a gagné le plus d’étoiles entre les 3 équipes. Quel graphique choisis-tu ?',
    'Tu veux montrer la part (en %) de chaque couleur dans un sachet de 100 bonbons. Quel graphique est le plus clair ?',
  ];

  const evaluate = (ok: boolean, message: string) => {
    if (feedback) return;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message });
  };

  const handleCellClick = (colLetter: string, rowNum: number) => {
    if (feedback || step > 1) return;
    const coord = `${colLetter}${rowNum}`;
    if (step === 0) {
      evaluate(
        coord === 'B3',
        coord === 'B3'
          ? 'Exact ! La colonne B (Étoiles) croisée avec la ligne 3 (Renards) donne bien B3 = 24.'
          : `Tu as cliqué sur ${coord}. Cherche la colonne B puis descends jusqu’à la ligne 3 !`
      );
    } else if (step === 1) {
      evaluate(
        coord === 'C4',
        coord === 'C4'
          ? 'Bravo ! La colonne C (Missions) à la ligne 4 (Loutres) correspond à C4 = 5.'
          : `Tu as cliqué sur ${coord}. Pour C4, prends la colonne C puis la ligne 4.`
      );
    }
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
          <Table2 className="w-4 h-4" aria-hidden="true" />
          <span>Grille {step + 1} sur 5</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {prompts[step]}
        </h2>
      </div>

      <div className="grid md:grid-cols-12 gap-4 items-center">
        {/* Interactive Spreadsheet Grid */}
        <div className="md:col-span-7 bg-[#0B1221] border border-white/15 rounded-2xl p-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="w-10 p-2 text-xs text-slate-500 font-mono" />
                {['A', 'B', 'C'].map((col) => (
                  <th
                    key={col}
                    className="p-2 text-xs font-mono font-bold text-amber-300 border border-white/10 bg-[#131E36]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPREADSHEET_ROWS.map((row, rIdx) => {
                const rowNumber = rIdx + 1;
                return (
                  <tr key={rowNumber}>
                    <th className="p-2 text-xs font-mono font-bold text-amber-300 border border-white/10 bg-[#131E36]">
                      {rowNumber}
                    </th>
                    {row.map((cell, cIdx) => {
                      const colLetter = ['A', 'B', 'C'][cIdx];
                      const coord = `${colLetter}${rowNumber}`;
                      const isInteractive = step <= 1;
                      const isCorrectHighlight =
                        feedback &&
                        ((step === 0 && coord === 'B3') || (step === 1 && coord === 'C4'));

                      return (
                        <td key={coord} className="border border-white/10 p-0">
                          {isInteractive ? (
                            <button
                              type="button"
                              disabled={Boolean(feedback)}
                              onClick={() => handleCellClick(colLetter, rowNumber)}
                              aria-label={`Cellule ${coord} : ${cell}`}
                              className={`w-full px-3 py-2.5 text-left transition-colors ${
                                isCorrectHighlight
                                  ? 'bg-emerald-500/30 text-emerald-100 font-bold'
                                  : rIdx === 0
                                    ? 'bg-[#1A2947] font-semibold text-slate-200 hover:bg-amber-400/20'
                                    : 'hover:bg-amber-400/20 text-slate-100 tabular-nums'
                              }`}
                            >
                              {cell}
                            </button>
                          ) : (
                            <div
                              className={`px-3 py-2.5 ${
                                rIdx === 0
                                  ? 'bg-[#1A2947] font-semibold text-slate-200'
                                  : 'text-slate-100 tabular-nums'
                              }`}
                            >
                              {cell}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right Side: Reference Image or Choices */}
        <div className="md:col-span-5 space-y-3">
          {step <= 1 ? (
            <div className="rounded-2xl overflow-hidden border border-white/15 aspect-[16/9]">
              <IllustratedImage
                src={ASSETS.w3Cm1Spreadsheet}
                alt="Tableau de données avec graphiques en barres et en secteurs"
                className="w-full h-full object-cover"
              />
            </div>
          ) : step === 2 ? (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    true,
                    'Exact ! Le tableur ne sait additionner que des nombres : il faut taper 24, jamais vingt-quatre.'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
              >
                Le tableur ne pourra pas additionner cette case car c’est du texte
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    false,
                    'Non, un tableur ne lit pas les mots en français comme des calculs : il attend des chiffres.'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
              >
                Le tableur devinera automatiquement que c’est 24
              </button>
            </>
          ) : step === 3 ? (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    true,
                    'Bravo ! Le graphique en barres (bâtons) montre tout de suite la plus grande colonne.'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white flex items-center gap-2.5"
              >
                <BarChart3 className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Un graphique en barres (bâtons)</span>
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    false,
                    'Un tableau brut reste moins visuel qu’un graphique en barres pour comparer d’un coup d’œil.'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
              >
                Un long paragraphe de texte sans chiffres
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    true,
                    'Parfait ! Le graphique en secteurs (camembert) sert à montrer les parts d’un total de 100 %.'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
              >
                Un graphique en secteurs (camembert)
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  evaluate(
                    false,
                    'Les nuages de mots sont faits pour du texte, pas pour comparer des pourcentages d’un total !'
                  )
                }
                className="w-full p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
              >
                Un nuage de mots aléatoires
              </button>
            </>
          )}
        </div>
      </div>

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

export function W3Cm1DiapoQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [bulletMode, setBulletMode] = useState<'wall' | 'short'>('wall');
  const [contrastMode, setContrastMode] = useState<'low' | 'high'>('low');
  const [hasVisual, setHasVisual] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const prompts = [
    'Cette diapositive contient un énorme pavé de texte illisible au tableau. Que faut-il garder ?',
    'Améliore la diapositive en direct : choisis des points courts, un bon contraste et une illustration !',
    'Sur un fond bleu très foncé, quelle couleur de texte permet aux élèves du fond de la classe de lire sans plisser les yeux ?',
    'Que faut-il éviter quand on anime une diapositive devant la classe ?',
    'Comment dois-tu parler pendant que ta diapositive est affichée au tableau ?',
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
          <Presentation className="w-4 h-4" aria-hidden="true" />
          <span>Diapositive {step + 1} sur 5</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {prompts[step]}
        </h2>
      </div>

      {step === 1 ? (
        <div className="grid md:grid-cols-12 gap-4 items-center">
          {/* Live Slide Preview */}
          <div
            className={`md:col-span-7 p-6 rounded-2xl border min-h-[195px] flex flex-col justify-between transition-colors ${
              contrastMode === 'high'
                ? 'bg-[#0E172A] border-amber-400/50 text-white'
                : 'bg-sky-200 border-sky-300 text-sky-400'
            }`}
          >
            <div>
              <h3 className="font-display text-xl font-bold mb-2">
                Les Volcans d’Auvergne
              </h3>
              {bulletMode === 'wall' ? (
                <p className="text-xs leading-relaxed">
                  Un volcan est une ouverture dans la croûte terrestre d’où sortent de la lave très chaude et des cendres pendant des éruptions parfois anciennes de plusieurs milliers d’années dans la chaîne des Puys en France...
                </p>
              ) : (
                <ul className="list-disc pl-5 space-y-1 text-sm font-medium">
                  <li>80 volcans alignés dans la chaîne des Puys</li>
                  <li>Dernière éruption il y a environ 8 000 ans</li>
                  <li>Sommet célèbre : le Puy de Dôme (1 465 m)</li>
                </ul>
              )}
            </div>
            {hasVisual && (
              <div className="mt-3 pt-2 border-t border-current/20 text-xs font-semibold">
                [Photo : Panorama du Puy de Dôme]
              </div>
            )}
          </div>

          <div className="md:col-span-5 space-y-2.5">
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => {
                playClick();
                setBulletMode((m) => (m === 'wall' ? 'short' : 'wall'));
              }}
              className="w-full p-3 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
            >
              Texte : {bulletMode === 'short' ? '3 points courts' : 'Long paragraphe (cliquer pour alléger)'}
            </button>
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => {
                playClick();
                setContrastMode((c) => (c === 'low' ? 'high' : 'low'));
              }}
              className="w-full p-3 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
            >
              Contraste : {contrastMode === 'high' ? 'Lisible (blanc sur nuit)' : 'Faible (bleu clair sur ciel)'}
            </button>
            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => {
                playClick();
                setHasVisual((v) => !v);
              }}
              className="w-full p-3 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-sm font-semibold text-white"
            >
              Illustration : {hasVisual ? 'Ajoutée' : 'Aucune (cliquer pour ajouter)'}
            </button>

            {!feedback && (
              <button
                type="button"
                onClick={() => {
                  const ok = isAccessibleSlideConfig({
                    bulletCount: bulletMode === 'short' ? 3 : 1,
                    maxWordsPerBullet: bulletMode === 'short' ? 8 : 35,
                    hasHighContrast: contrastMode === 'high',
                    hasRelevantVisual: hasVisual,
                  });
                  answer(
                    ok,
                    ok
                      ? 'Bravo ! Ta diapositive a 3 idées courtes, un contraste net et une photo qui appuie le propos.'
                      : 'Vérifie les 3 réglages : 3 points courts, contraste élevé et une illustration ajoutée !'
                  );
                }}
                className="w-full py-2.5 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl"
              >
                Tester ma diapositive
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {step === 0 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    true,
                    'Exact ! 3 ou 4 mots-clés courts suffisent sur l’écran : le reste, c’est toi qui le racontes à l’oral.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                3 idées courtes avec des mots-clés faciles à lire de loin
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Non ! Copier toute sa feuille sur une diapo rend l’écran minuscule et illisible pour la classe.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Tout le texte écrit en tout petit pour ne rien oublier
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
                    'Parfait ! Un texte blanc ou jaune clair sur fond sombre offre un fort contraste.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Lettres blanches bien contrastées
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Bleu moyen sur bleu foncé devient illisible dès qu’il y a du soleil dans la salle !'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Lettres bleu marine presque identiques au fond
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
                    'Oui ! Trop d’animations qui tournent dans tous les sens distraient le public.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Mettre des effets qui tourbillonnent et clignotent sur chaque mot
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Une apparition simple et discrète aide à suivre sans fatiguer les yeux.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Garder une transition simple et sobre entre deux diapositives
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
                    'Bravo ! La diapositive sert d’appui visuel pendant que tu expliques avec tes propres mots.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Regarder la classe et expliquer avec mes mots en m’appuyant sur l’image
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Tourner le dos à la classe pour lire mot à mot rend l’exposé moins vivant !'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left text-base font-semibold text-white"
              >
                Tourner le dos à la classe et lire mot à mot très vite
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
