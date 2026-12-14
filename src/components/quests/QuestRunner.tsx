import { useState } from 'react';
import { ALL_QUESTS } from '../../data/curriculum';
import type { QuestDefinition, QuestId } from '../../types/quests';
import { Ce1BureauQuest, Ce1ClavierQuest } from './Ce1Quests';
import { Ce2CartableQuest, Ce2TouchesQuest } from './Ce2Quests';
import { Cm1ExtensionsQuest, Cm1SessionQuest } from './Cm1Quests';
import { Cm2DepannageQuest, Cm2RaccourcisQuest } from './Cm2Quests';
import { QuestShell } from './QuestShell';
import { SixiemeCheminsQuest, SixiemeReseauQuest } from './SixiemeQuests';
import { W2Ce1GentilQuest, W2Ce1SoinQuest } from './W2Ce1Quests';
import { W2Ce2MdpQuest, W2Ce2PriveQuest } from './W2Ce2Quests';
import { W2Cm1PiegesQuest, W2Cm1RespectQuest } from './W2Cm1Quests';
import { W2Cm2CyberQuest, W2Cm2DroitsQuest } from './W2Cm2Quests';
import { W2SixiemeDonneesQuest, W2SixiemeVeriteQuest } from './W2SixiemeQuests';
import { W3Ce1AfficheQuest, W3Ce1HistoireQuest } from './W3Ce1Quests';
import { W3Ce2ImageQuest, W3Ce2TexteQuest } from './W3Ce2Quests';
import { W3Cm1DiapoQuest, W3Cm1TableauQuest } from './W3Cm1Quests';
import { W3Cm2FormulesQuest, W3Cm2MiseEnPageQuest } from './W3Cm2Quests';
import { W3SixiemeMultimediaQuest, W3SixiemeTableurQuest } from './W3SixiemeQuests';
import { W4Ce1BoussoleQuest, W4Ce1TriQuest } from './W4Ce1Quests';
import { W4Ce2FavorisQuest, W4Ce2MotsclesQuest } from './W4Ce2Quests';
import { W4Cm1AdressesQuest, W4Cm1ResultatsQuest } from './W4Cm1Quests';
import { W4Cm2FiabiliteQuest, W4Cm2OperateursQuest } from './W4Cm2Quests';
import { W4SixiemeEnqueteQuest, W4SixiemeVeilleQuest } from './W4SixiemeQuests';
import { W5Ce1CarteQuest, W5Ce1PoliQuest } from './W5Ce1Quests';
import { W5Ce2ColisQuest, W5Ce2MessageQuest } from './W5Ce2Quests';
import { W5Cm1PoidsQuest, W5Cm1RepondreQuest } from './W5Cm1Quests';
import { W5Cm2EntraideQuest, W5Cm2NetiquetteQuest } from './W5Cm2Quests';
import { W5SixiemeCollabQuest, W5SixiemeMessagerieQuest } from './W5SixiemeQuests';

interface QuestRunnerProps {
  quest: QuestDefinition;
  onExit: () => void;
  onSelectQuest: (questId: QuestId) => void;
  onRecordResult: (
    questId: QuestId,
    score: number,
    maxScore: number,
    difficultyRank: number
  ) => { starsEarned: 0 | 1 | 2 | 3; xpAdded: number };
}

const QUEST_TOTAL_STEPS: Record<QuestId, number> = {
  'ce1-bureau': 6,
  'ce1-clavier': 6,
  'ce2-cartable': 8,
  'ce2-touches': 5,
  'cm1-extensions': 5,
  'cm1-session': 4,
  'cm2-depannage': 4,
  'cm2-raccourcis': 5,
  '6e-reseau': 6,
  '6e-chemins': 4,
  'w2-ce1-soin': 5,
  'w2-ce1-gentil': 5,
  'w2-ce2-prive': 8,
  'w2-ce2-mdp': 4,
  'w2-cm1-pieges': 5,
  'w2-cm1-respect': 5,
  'w2-cm2-droits': 5,
  'w2-cm2-cyber': 5,
  'w2-6e-donnees': 4,
  'w2-6e-verite': 5,
  'w3-ce1-affiche': 5,
  'w3-ce1-histoire': 5,
  'w3-ce2-texte': 5,
  'w3-ce2-image': 5,
  'w3-cm1-tableau': 5,
  'w3-cm1-diapo': 5,
  'w3-cm2-formules': 5,
  'w3-cm2-mise-en-page': 5,
  'w3-6e-tableur': 5,
  'w3-6e-multimedia': 5,
  'w4-ce1-boussole': 5,
  'w4-ce1-tri': 5,
  'w4-ce2-motscles': 5,
  'w4-ce2-favoris': 6,
  'w4-cm1-adresses': 5,
  'w4-cm1-resultats': 5,
  'w4-cm2-operateurs': 5,
  'w4-cm2-fiabilite': 5,
  'w4-6e-enquete': 5,
  'w4-6e-veille': 5,
  'w5-ce1-carte': 5,
  'w5-ce1-poli': 5,
  'w5-ce2-message': 5,
  'w5-ce2-colis': 5,
  'w5-cm1-repondre': 5,
  'w5-cm1-poids': 5,
  'w5-cm2-netiquette': 5,
  'w5-cm2-entraide': 5,
  'w5-6e-messagerie': 5,
  'w5-6e-collab': 5,
};

export function QuestRunner({
  quest,
  onExit,
  onSelectQuest,
  onRecordResult,
}: QuestRunnerProps) {
  const [runKey, setRunKey] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [completionState, setCompletionState] = useState<{
    finished: boolean;
    maxScore: number;
    starsEarned: 0 | 1 | 2 | 3;
    xpAdded: number;
  }>({
    finished: false,
    maxScore: QUEST_TOTAL_STEPS[quest.id],
    starsEarned: 0,
    xpAdded: 0,
  });

  const totalSteps = QUEST_TOTAL_STEPS[quest.id];
  const worldQuests = ALL_QUESTS.filter((q) => q.worldId === quest.worldId);
  const currentIdx = worldQuests.findIndex((q) => q.id === quest.id);
  const nextQuest =
    currentIdx >= 0 && currentIdx + 1 < worldQuests.length
      ? worldQuests[currentIdx + 1]
      : null;

  const handleStepAdvance = (nextStep: number, nextScore: number) => {
    setStepIndex(nextStep);
    setScore(nextScore);
  };

  const handleComplete = (finalScore: number, maxScore: number) => {
    const outcome = onRecordResult(quest.id, finalScore, maxScore, quest.difficultyRank);
    setScore(finalScore);
    setCompletionState({
      finished: true,
      maxScore,
      starsEarned: outcome.starsEarned,
      xpAdded: outcome.xpAdded,
    });
    document.body.dataset.state = 'gameover';
  };

  const handleReplay = () => {
    setRunKey((k) => k + 1);
    setStepIndex(0);
    setScore(0);
    setCompletionState({
      finished: false,
      maxScore: totalSteps,
      starsEarned: 0,
      xpAdded: 0,
    });
    document.body.dataset.state = 'playing';
  };

  const handleNextQuest = () => {
    if (!nextQuest) return;
    setRunKey((k) => k + 1);
    setStepIndex(0);
    setScore(0);
    setCompletionState({
      finished: false,
      maxScore: QUEST_TOTAL_STEPS[nextQuest.id],
      starsEarned: 0,
      xpAdded: 0,
    });
    document.body.dataset.state = 'playing';
    onSelectQuest(nextQuest.id);
  };

  const renderQuestBody = () => {
    const props = {
      onStepAdvance: handleStepAdvance,
      onComplete: handleComplete,
    };

    switch (quest.id) {
      case 'ce1-bureau':
        return <Ce1BureauQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'ce1-clavier':
        return <Ce1ClavierQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'ce2-cartable':
        return <Ce2CartableQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'ce2-touches':
        return <Ce2TouchesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'cm1-extensions':
        return <Cm1ExtensionsQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'cm1-session':
        return <Cm1SessionQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'cm2-depannage':
        return <Cm2DepannageQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'cm2-raccourcis':
        return <Cm2RaccourcisQuest key={`${quest.id}-${runKey}`} {...props} />;
      case '6e-reseau':
        return <SixiemeReseauQuest key={`${quest.id}-${runKey}`} {...props} />;
      case '6e-chemins':
        return <SixiemeCheminsQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-ce1-soin':
        return <W2Ce1SoinQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-ce1-gentil':
        return <W2Ce1GentilQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-ce2-prive':
        return <W2Ce2PriveQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-ce2-mdp':
        return <W2Ce2MdpQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-cm1-pieges':
        return <W2Cm1PiegesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-cm1-respect':
        return <W2Cm1RespectQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-cm2-droits':
        return <W2Cm2DroitsQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-cm2-cyber':
        return <W2Cm2CyberQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-6e-donnees':
        return <W2SixiemeDonneesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w2-6e-verite':
        return <W2SixiemeVeriteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-ce1-affiche':
        return <W3Ce1AfficheQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-ce1-histoire':
        return <W3Ce1HistoireQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-ce2-texte':
        return <W3Ce2TexteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-ce2-image':
        return <W3Ce2ImageQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-cm1-tableau':
        return <W3Cm1TableauQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-cm1-diapo':
        return <W3Cm1DiapoQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-cm2-formules':
        return <W3Cm2FormulesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-cm2-mise-en-page':
        return <W3Cm2MiseEnPageQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-6e-tableur':
        return <W3SixiemeTableurQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w3-6e-multimedia':
        return <W3SixiemeMultimediaQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-ce1-boussole':
        return <W4Ce1BoussoleQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-ce1-tri':
        return <W4Ce1TriQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-ce2-motscles':
        return <W4Ce2MotsclesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-ce2-favoris':
        return <W4Ce2FavorisQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-cm1-adresses':
        return <W4Cm1AdressesQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-cm1-resultats':
        return <W4Cm1ResultatsQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-cm2-operateurs':
        return <W4Cm2OperateursQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-cm2-fiabilite':
        return <W4Cm2FiabiliteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-6e-enquete':
        return <W4SixiemeEnqueteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w4-6e-veille':
        return <W4SixiemeVeilleQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-ce1-carte':
        return <W5Ce1CarteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-ce1-poli':
        return <W5Ce1PoliQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-ce2-message':
        return <W5Ce2MessageQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-ce2-colis':
        return <W5Ce2ColisQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-cm1-repondre':
        return <W5Cm1RepondreQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-cm1-poids':
        return <W5Cm1PoidsQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-cm2-netiquette':
        return <W5Cm2NetiquetteQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-cm2-entraide':
        return <W5Cm2EntraideQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-6e-messagerie':
        return <W5SixiemeMessagerieQuest key={`${quest.id}-${runKey}`} {...props} />;
      case 'w5-6e-collab':
        return <W5SixiemeCollabQuest key={`${quest.id}-${runKey}`} {...props} />;
    }
  };

  return (
    <QuestShell
      quest={quest}
      stepIndex={stepIndex}
      totalSteps={totalSteps}
      score={score}
      maxScore={completionState.maxScore}
      finished={completionState.finished}
      starsEarned={completionState.starsEarned}
      xpAdded={completionState.xpAdded}
      hasNextQuest={Boolean(nextQuest)}
      onExit={onExit}
      onReplay={handleReplay}
      onNextQuest={handleNextQuest}
    >
      {renderQuestBody()}
    </QuestShell>
  );
}
