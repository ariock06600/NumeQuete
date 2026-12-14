import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Newspaper,
  XCircle,
} from 'lucide-react';
import { isValidSpreadsheetFormula } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const FORMULA_TOKENS = ['=', 'SOMME', 'MOYENNE', '(', 'B2', ':', 'B5', '+', 'B3', ')'];

export function W3Cm2FormulesQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [builtFormula, setBuiltFormula] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const prompts = [
    'Quel signe obligatoire tape-t-on toujours au tout début d’une cellule pour lancer un calcul dans un tableur ?',
    'Assemble la formule complète pour additionner toutes les dépenses de B2 jusqu’à B5 :',
    'Assemble la formule rapide pour calculer uniquement la somme de B2 et B3 :',
    'Si tu changes le prix dans B3 de 12 € à 18 €, que fait la cellule qui contient =SOMME(B2:B5) ?',
    'Comment trier les scores des équipes du plus grand au plus petit en un clic ?',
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
    setBuiltFormula([]);
    setStep(nextStep);
    onStepAdvance(nextStep, score);
  };

  const isBuilderStep = step === 1 || step === 2;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
          <Calculator className="w-4 h-4" aria-hidden="true" />
          <span>Calcul {step + 1} sur 5</span>
        </p>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {prompts[step]}
        </h2>
      </div>

      {/* Reference Mini Budget Table */}
      <div className="bg-[#0B1221] border border-white/15 rounded-2xl p-3 overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="text-amber-300 font-mono">
              <th className="p-2 border border-white/10 bg-[#131E36] text-left">Cellule</th>
              <th className="p-2 border border-white/10 bg-[#131E36] text-left">A · Sortie</th>
              <th className="p-2 border border-white/10 bg-[#131E36] text-right">B · Coût (€)</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            <tr>
              <td className="p-2 border border-white/10 font-mono text-slate-400">2</td>
              <td className="p-2 border border-white/10">Car scolaire</td>
              <td className="p-2 border border-white/10 text-right">120</td>
            </tr>
            <tr>
              <td className="p-2 border border-white/10 font-mono text-slate-400">3</td>
              <td className="p-2 border border-white/10">Entrées musée</td>
              <td className="p-2 border border-white/10 text-right">85</td>
            </tr>
            <tr>
              <td className="p-2 border border-white/10 font-mono text-slate-400">4</td>
              <td className="p-2 border border-white/10">Goûter classe</td>
              <td className="p-2 border border-white/10 text-right">40</td>
            </tr>
            <tr>
              <td className="p-2 border border-white/10 font-mono text-slate-400">5</td>
              <td className="p-2 border border-white/10">Carnets dessin</td>
              <td className="p-2 border border-white/10 text-right">35</td>
            </tr>
          </tbody>
        </table>
      </div>

      {isBuilderStep ? (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-[#0B1221] border border-amber-400/40 font-mono text-base sm:text-lg text-amber-200 flex items-center justify-between gap-3">
            <span>{builtFormula.length > 0 ? builtFormula.join('') : 'Clique les jetons ci-dessous...'}</span>
            {builtFormula.length > 0 && !feedback && (
              <button
                type="button"
                onClick={() => setBuiltFormula([])}
                className="text-xs font-sans font-semibold text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/10"
              >
                Effacer
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {FORMULA_TOKENS.map((tok) => (
              <button
                key={tok}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => {
                  playClick();
                  setBuiltFormula((prev) => [...prev, tok]);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#1A2947] border border-white/15 hover:border-amber-400 font-mono font-bold text-sm text-white"
              >
                {tok}
              </button>
            ))}
          </div>

          {!feedback && (
            <button
              type="button"
              disabled={builtFormula.length === 0}
              onClick={() => {
                const candidate = builtFormula.join('');
                const expected =
                  step === 1
                    ? ['=SOMME(B2:B5)']
                    : ['=B2+B3', '=B3+B2', '=SOMME(B2:B3)'];
                const ok = isValidSpreadsheetFormula(candidate, expected);
                answer(
                  ok,
                  ok
                    ? `Bravo ! La formule ${candidate} est tout à fait exacte.`
                    : `Presque ! Attendu : ${expected[0]}. Pense au signe = au début et aux parenthèses.`
                );
              }}
              className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 border-b-2 border-amber-600 rounded-xl"
            >
              Vérifier ma formule
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-2.5">
          {step === 0 && (
            <>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(true, 'Exact ! Sans le signe = devant, le tableur croit que tu écris juste du texte.')
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Le signe égal (=)
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(false, 'Non ! Toute formule de tableur doit commencer par le signe égal (=).')
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Le symbole dièse (#)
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
                    'Super ! C’est la magie des formules : dès qu’une donnée change, le total se recalcule automatiquement.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Le total se met à jour automatiquement tout seul
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Non ! Grâce aux références de cellules (B2:B5), le résultat s’actualise instantanément.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Il faut tout effacer et recalculer à la main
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
                    'Parfait ! Un tri décroissant (Z → A ou plus grand au plus petit) classe le tableau proprement sans tout retaper.'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Utiliser « Trier par ordre décroissant » sur la colonne des scores
              </button>
              <button
                type="button"
                disabled={Boolean(feedback)}
                onClick={() =>
                  answer(
                    false,
                    'Couper et coller chaque ligne à la main est long et risqué : utilise l’outil Trier !'
                  )
                }
                className="p-4 rounded-2xl bg-[#1A2947] border border-white/15 hover:border-amber-400 text-left font-semibold text-white"
              >
                Couper et recoller chaque ligne au hasard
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

const EDITION_SCENARIOS = [
  {
    prompt: 'Pour que ton traitement de texte fabrique tout seul un sommaire automatique, que dois-tu appliquer aux grands chapitres ?',
    options: [
      { id: 'styles', label: 'Les styles « Titre 1 » et « Titre 2 »' },
      { id: 'caps', label: 'Simplement écrire en majuscules rouges à la main' },
    ],
    correctId: 'styles',
    explanation: 'Exact ! Les styles de titres donnent une vraie structure au document et génèrent la table des matières en un clic.',
  },
  {
    prompt: 'Tu veux démarrer l’article « Le Match de Handball » tout en haut de la page 2. Quelle méthode est propre ?',
    options: [
      { id: 'break', label: 'Insérer un Saut de page (Ctrl + Entrée)' },
      { id: 'enters', label: 'Appuyer 25 fois de suite sur la touche Entrée' },
    ],
    correctId: 'break',
    explanation: 'Bravo ! Avec un saut de page, même si tu ajoutes du texte page 1, l’article page 2 ne se décale jamais.',
  },
  {
    prompt: 'Tu veux que le numéro de page apparaisse automatiquement en bas de toutes les feuilles du journal.',
    options: [
      { id: 'footer', label: 'Utiliser la zone « Pied de page » + Numéro de page' },
      { id: 'manual', label: 'Taper « Page 1 », « Page 2 » à la main entre les phrases' },
    ],
    correctId: 'footer',
    explanation: 'Oui ! L’en-tête et le pied de page répètent et mettent à jour la numérotation sur tout le document.',
  },
  {
    prompt: 'Tu dois envoyer le journal finalisé aux parents pour qu’il s’affiche partout pareil sans bouger ni être modifié.',
    options: [
      { id: 'pdf', label: 'Exporter en .pdf' },
      { id: 'txt', label: 'Enregistrer en .txt (texte brut sans images)' },
    ],
    correctId: 'pdf',
    explanation: 'Parfait ! Le format PDF fige polices, tableaux et images pour que tout le monde voie la même mise en page.',
  },
  {
    prompt: 'Un camarade va relire et corriger tes fautes avant l’impression. Quel format lui envoies-tu ?',
    options: [
      { id: 'editable', label: 'Un format modifiable (.odt ou .docx)' },
      { id: 'jpg', label: 'Une capture d’écran .jpg' },
    ],
    correctId: 'editable',
    explanation: 'Bien joué ! On garde .odt ou .docx pour collaborer et corriger le texte facilement.',
  },
];

export function W3Cm2MiseEnPageQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = EDITION_SCENARIOS[idx];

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
    if (nextIdx >= EDITION_SCENARIOS.length) {
      onComplete(score, EDITION_SCENARIOS.length);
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
          <Newspaper className="w-4 h-4" aria-hidden="true" />
          <span>Maquette {idx + 1} sur {EDITION_SCENARIOS.length}</span>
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
            <span>{idx + 1 >= EDITION_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
