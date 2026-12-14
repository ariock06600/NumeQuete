import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStars,
  calculateXpGain,
  createInitialProgress,
  getGradeStats,
  getPlayerRankLabel,
  getWorldMasteryStats,
  recordQuestAttempt,
} from './progression';
import {
  evaluatePasswordStrength,
  isAccessibleSlideConfig,
  isBalancedAudioMix,
  isCleanFilename,
  isSafePrivacyConfig,
  isStrictlyAscendingSizes,
  isValidCitationOrder,
  isValidSpreadsheetFormula,
  matchesShortcutCombo,
  preservesAspectRatio,
} from './gameLogic';
import type { QuestDefinition } from '../types/quests';

const sampleQuests: QuestDefinition[] = [
  {
    id: 'ce1-bureau',
    worldId: 1,
    grade: 'CE1',
    orderInGrade: 1,
    title: 'Le Bureau du Détective',
    shortGoal: 'Identifier les parties de l’ordinateur',
    mechanicLabel: 'Exploration visuelle',
    estimatedMinutes: 3,
    difficultyRank: 1,
    skillsValidated: ['Reconnaître les composants'],
  },
  {
    id: 'ce1-clavier',
    worldId: 1,
    grade: 'CE1',
    orderInGrade: 2,
    title: 'Clavier & Souris',
    shortGoal: 'Maîtriser les touches',
    mechanicLabel: 'Défi interactif',
    estimatedMinutes: 3,
    difficultyRank: 1,
    skillsValidated: ['Utiliser les touches clés'],
  },
  {
    id: '6e-reseau',
    worldId: 1,
    grade: '6ème',
    orderInGrade: 1,
    title: 'Architecte Réseau',
    shortGoal: 'Comprendre le réseau scolaire',
    mechanicLabel: 'Carte réseau',
    estimatedMinutes: 5,
    difficultyRank: 5,
    skillsValidated: ['Identifier un serveur'],
  },
];

test('calculateStars assigns 0 to 3 stars accurately', () => {
  assert.equal(calculateStars(0, 10), 0);
  assert.equal(calculateStars(4, 10), 0);
  assert.equal(calculateStars(5, 10), 1);
  assert.equal(calculateStars(7, 10), 2);
  assert.equal(calculateStars(9, 10), 3);
  assert.equal(calculateStars(10, 10), 3);
});

test('calculateXpGain scales with difficulty rank and rewards improvements', () => {
  const firstCe1 = calculateXpGain(3, 1, 0);
  const firstSixieme = calculateXpGain(3, 5, 0);
  assert.equal(firstCe1, 75);
  assert.equal(firstSixieme, 375);
  assert.equal(calculateXpGain(2, 1, 2), 15);
  assert.equal(calculateXpGain(3, 2, 1), 80);
});

test('recordQuestAttempt preserves best score and stars across replays', () => {
  const initial = createInitialProgress('CE1');
  const run1 = recordQuestAttempt(initial, 'ce1-bureau', 6, 6, 1, '2026-12-14T10:00:00Z');
  assert.equal(run1.starsEarned, 3);
  assert.equal(run1.xpAdded, 75);
  assert.equal(run1.next.results['ce1-bureau']?.attempts, 1);

  const run2 = recordQuestAttempt(run1.next, 'ce1-bureau', 3, 6, 1, '2026-12-14T10:05:00Z');
  assert.equal(run2.starsEarned, 1);
  assert.equal(run2.next.results['ce1-bureau']?.bestScore, 6);
  assert.equal(run2.next.results['ce1-bureau']?.stars, 3);
  assert.equal(run2.next.results['ce1-bureau']?.attempts, 2);
});

test('world and grade stats compute totals properly', () => {
  let progress = createInitialProgress('CE1');
  progress = recordQuestAttempt(progress, 'ce1-bureau', 6, 6, 1).next;
  progress = recordQuestAttempt(progress, '6e-reseau', 7, 10, 5).next;

  const worldStats = getWorldMasteryStats(progress, sampleQuests);
  assert.equal(worldStats.completedCount, 2);
  assert.equal(worldStats.totalCount, 3);
  assert.equal(worldStats.totalStars, 5);
  assert.equal(worldStats.maxStars, 9);

  const ce1Stats = getGradeStats(progress, 'CE1', sampleQuests);
  assert.equal(ce1Stats.completedCount, 1);
  assert.equal(ce1Stats.totalStars, 3);
});

test('player rank evolves with XP', () => {
  assert.equal(getPlayerRankLabel(0), 'Nouveau Voyageur');
  assert.equal(getPlayerRankLabel(150), 'Apprenti Curieux');
  assert.equal(getPlayerRankLabel(400), 'Explorateur Agile');
  assert.equal(getPlayerRankLabel(1300), 'Architecte du Numérique');
});

test('gameLogic verifies storage unit ordering, clean filenames, and shortcuts', () => {
  assert.equal(
    isStrictlyAscendingSizes([
      { value: 500, unit: 'Ko' },
      { value: 12, unit: 'Mo' },
      { value: 4, unit: 'Go' },
      { value: 1, unit: 'To' },
    ]),
    true
  );
  assert.equal(
    isStrictlyAscendingSizes([
      { value: 2, unit: 'Go' },
      { value: 500, unit: 'Mo' },
    ]),
    false
  );

  assert.equal(isCleanFilename('expose_volcans_cm1.pdf'), true);
  assert.equal(isCleanFilename('mon exposé final.pdf'), false);
  assert.equal(isCleanFilename('fichier_sans_extension'), false);

  assert.equal(matchesShortcutCombo({ ctrlOrMeta: true, key: 'c' }, 'c'), true);
  assert.equal(matchesShortcutCombo({ ctrlOrMeta: false, key: 'c' }, 'c'), false);
});

test('gameLogic evaluates Island 2 password strength, privacy settings, and citations', () => {
  assert.equal(evaluatePasswordStrength('123456').isStrong, false);
  assert.equal(evaluatePasswordStrength('lucas99').isStrong, false);
  assert.equal(evaluatePasswordStrength('PhareBleu42').isStrong, true);

  assert.equal(
    isSafePrivacyConfig({
      essentialCookies: true,
      analyticsCookies: false,
      adCookies: false,
      preciseLocation: false,
    }),
    true
  );
  assert.equal(
    isSafePrivacyConfig({
      essentialCookies: true,
      analyticsCookies: true,
      adCookies: false,
      preciseLocation: false,
    }),
    false
  );

  assert.equal(
    isValidCitationOrder(['Léo Martin', 'Les volcans', 'Vikidia', 'CC BY-SA'], [
      'Léo Martin',
      'Les volcans',
      'Vikidia',
      'CC BY-SA',
    ]),
    true
  );
});

test('gameLogic evaluates Island 3 formulas, image ratios, slide clarity, and audio balance', () => {
  assert.equal(isValidSpreadsheetFormula('=SOMME(B2:B5)', ['=SOMME(B2:B5)']), true);
  assert.equal(isValidSpreadsheetFormula('SOMME(B2:B5)', ['=SOMME(B2:B5)']), false);
  assert.equal(isValidSpreadsheetFormula('= somme( b2 : b5 )', ['=SOMME(B2:B5)']), true);

  assert.equal(preservesAspectRatio(400, 300, 200, 150), true);
  assert.equal(preservesAspectRatio(400, 300, 400, 150), false);

  assert.equal(
    isAccessibleSlideConfig({
      bulletCount: 3,
      maxWordsPerBullet: 7,
      hasHighContrast: true,
      hasRelevantVisual: true,
    }),
    true
  );
  assert.equal(
    isAccessibleSlideConfig({
      bulletCount: 8,
      maxWordsPerBullet: 18,
      hasHighContrast: false,
      hasRelevantVisual: true,
    }),
    false
  );

  assert.equal(isBalancedAudioMix(85, 25), true);
  assert.equal(isBalancedAudioMix(50, 75), false);
});

import {
  evaluateSearchQuerySelection,
  inspectWebAddress,
  matchesSearchOperators,
} from './gameLogic';

test('gameLogic evaluates Island 4 search queries, URLs, and operators', () => {
  assert.deepEqual(
    evaluateSearchQuerySelection(['manchot', 'empereur', 'alimentation'], ['manchot', 'empereur'], ['bonjour', 'comment']),
    { isExactMatch: true, hasNoise: false, missingCount: 0 }
  );
  assert.deepEqual(
    evaluateSearchQuerySelection(['bonjour', 'manchot'], ['manchot', 'empereur'], ['bonjour']),
    { isExactMatch: false, hasNoise: true, missingCount: 1 }
  );

  const safeUrl = inspectWebAddress('https://fr.vikidia.org/wiki/Volcan');
  assert.equal(safeUrl.usesHttps, true);
  assert.equal(safeUrl.isTrustedDomain, true);
  assert.equal(safeUrl.isSuspicious, false);

  const trapUrl = inspectWebAddress('http://cadeau-gratuit-vite.xyz/promo');
  assert.equal(trapUrl.usesHttps, false);
  assert.equal(trapUrl.isTrustedDomain, false);
  assert.equal(trapUrl.isSuspicious, true);

  assert.equal(
    matchesSearchOperators(
      {
        title: 'Le renard polaire en hiver',
        snippet: 'Mammifère arctique au pelage blanc.',
        domain: 'fr.vikidia.org',
      },
      'renard polaire',
      'film',
      'vikidia.org'
    ),
    true
  );
  assert.equal(
    matchesSearchOperators(
      {
        title: 'Le renard polaire : bande-annonce du film',
        snippet: 'Sortie au cinéma mercredi.',
        domain: 'cinema-blog.example',
      },
      'renard polaire',
      'film',
      'vikidia.org'
    ),
    false
  );
});

import {
  chooseReplyMode,
  evaluateEmailDraft,
  isSafeAttachment,
} from './gameLogic';

test('gameLogic evaluates Island 5 email drafts, reply modes, and safe attachments', () => {
  assert.deepEqual(
    evaluateEmailDraft({
      recipient: 'classe.cm2@ecole.fr',
      subject: 'Exposé volcans mardi matin',
      hasGreeting: true,
      hasSignature: true,
    }),
    { validRecipient: true, clearSubject: true, isReady: true }
  );
  assert.equal(
    evaluateEmailDraft({
      recipient: 'sans-arobase',
      subject: 'coucou',
      hasGreeting: true,
      hasSignature: false,
    }).isReady,
    false
  );

  assert.equal(chooseReplyMode({ needsWholeGroup: false, newExternalRecipient: false }), 'reply');
  assert.equal(chooseReplyMode({ needsWholeGroup: true, newExternalRecipient: false }), 'replyAll');
  assert.equal(chooseReplyMode({ needsWholeGroup: false, newExternalRecipient: true }), 'forward');

  assert.equal(isSafeAttachment({ filename: 'poeme_ce2.pdf', sizeMb: 2.4 }), true);
  assert.equal(isSafeAttachment({ filename: 'jeu_cadeau.exe', sizeMb: 1.5 }), false);
  assert.equal(isSafeAttachment({ filename: 'video_brute.mp4', sizeMb: 42 }), false);
});
