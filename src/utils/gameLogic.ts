export type StorageUnit = 'Ko' | 'Mo' | 'Go' | 'To';

const UNIT_MULTIPLIER: Record<StorageUnit, number> = {
  Ko: 1,
  Mo: 1024,
  Go: 1024 * 1024,
  To: 1024 * 1024 * 1024,
};

export function toKilobytes(value: number, unit: StorageUnit): number {
  return value * UNIT_MULTIPLIER[unit];
}

export function isStrictlyAscendingSizes(
  items: Array<{ value: number; unit: StorageUnit }>
): boolean {
  for (let i = 1; i < items.length; i += 1) {
    const prev = toKilobytes(items[i - 1].value, items[i - 1].unit);
    const curr = toKilobytes(items[i].value, items[i].unit);
    if (curr <= prev) {
      return false;
    }
  }
  return true;
}

export function isCleanFilename(filename: string): boolean {
  if (!filename || !filename.includes('.')) return false;
  const trimmed = filename.trim();
  if (trimmed.includes(' ') || /[éèêàùçîïôû]/i.test(trimmed)) return false;
  const parts = trimmed.split('.');
  if (parts.length !== 2) return false;
  const [stem, ext] = parts;
  if (stem.length < 3 || ext.length < 2) return false;
  return /^[a-z0-9_-]+$/i.test(stem) && /^[a-z0-9]+$/i.test(ext);
}

export function matchesShortcutCombo(
  pressedKeys: { ctrlOrMeta: boolean; key: string },
  expectedKey: string
): boolean {
  if (!pressedKeys.ctrlOrMeta) return false;
  return pressedKeys.key.toLowerCase() === expectedKey.toLowerCase();
}

export interface PasswordEvaluation {
  hasMinLength: boolean;
  hasLettersAndDigits: boolean;
  hasNoEasyPattern: boolean;
  score: number;
  isStrong: boolean;
}

export function evaluatePasswordStrength(raw: string): PasswordEvaluation {
  const value = raw.trim();
  const hasMinLength = value.length >= 8;
  const hasLettersAndDigits = /[a-z]/i.test(value) && /[0-9]/.test(value);
  const lower = value.toLowerCase();
  const easyPatterns = ['1234', 'azerty', 'qwerty', 'password', 'motdepasse', 'lucas', 'emma', '0000'];
  const hasNoEasyPattern = value.length > 0 && !easyPatterns.some((p) => lower.includes(p));

  const score =
    (hasMinLength ? 1 : 0) +
    (hasLettersAndDigits ? 1 : 0) +
    (hasNoEasyPattern ? 1 : 0);

  return {
    hasMinLength,
    hasLettersAndDigits,
    hasNoEasyPattern,
    score,
    isStrong: score === 3,
  };
}

export interface PrivacySettingsState {
  essentialCookies: boolean;
  analyticsCookies: boolean;
  adCookies: boolean;
  preciseLocation: boolean;
}

export function isSafePrivacyConfig(settings: PrivacySettingsState): boolean {
  return (
    settings.essentialCookies &&
    !settings.analyticsCookies &&
    !settings.adCookies &&
    !settings.preciseLocation
  );
}

export function isValidCitationOrder(selected: string[], expected: string[]): boolean {
  if (selected.length !== expected.length) return false;
  return expected.every((item, index) => selected[index] === item);
}

export function isValidSpreadsheetFormula(
  formula: string,
  acceptedNormalizedFormulas: string[]
): boolean {
  const normalized = formula.replace(/\s+/g, '').toUpperCase();
  if (!normalized.startsWith('=')) return false;
  return acceptedNormalizedFormulas
    .map((f) => f.replace(/\s+/g, '').toUpperCase())
    .includes(normalized);
}

export function preservesAspectRatio(
  origWidth: number,
  origHeight: number,
  nextWidth: number,
  nextHeight: number,
  tolerance = 0.03
): boolean {
  if (origWidth <= 0 || origHeight <= 0 || nextWidth <= 0 || nextHeight <= 0) {
    return false;
  }
  const origRatio = origWidth / origHeight;
  const nextRatio = nextWidth / nextHeight;
  return Math.abs(origRatio - nextRatio) / origRatio <= tolerance;
}

export interface SlideQualityConfig {
  bulletCount: number;
  maxWordsPerBullet: number;
  hasHighContrast: boolean;
  hasRelevantVisual: boolean;
}

export function isAccessibleSlideConfig(config: SlideQualityConfig): boolean {
  return (
    config.bulletCount >= 1 &&
    config.bulletCount <= 4 &&
    config.maxWordsPerBullet <= 12 &&
    config.hasHighContrast &&
    config.hasRelevantVisual
  );
}

export function isBalancedAudioMix(narrationVol: number, musicVol: number): boolean {
  return narrationVol >= 70 && musicVol <= 35 && narrationVol - musicVol >= 40;
}

export interface SearchQueryEvaluation {
  isExactMatch: boolean;
  hasNoise: boolean;
  missingCount: number;
}

export function evaluateSearchQuerySelection(
  selectedWords: string[],
  requiredWords: string[],
  forbiddenWords: string[]
): SearchQueryEvaluation {
  const normalizedSelected = new Set(selectedWords.map((w) => w.trim().toLowerCase()));
  const missingCount = requiredWords.filter(
    (w) => !normalizedSelected.has(w.trim().toLowerCase())
  ).length;
  const hasNoise = forbiddenWords.some((w) =>
    normalizedSelected.has(w.trim().toLowerCase())
  );

  return {
    isExactMatch: missingCount === 0 && !hasNoise,
    hasNoise,
    missingCount,
  };
}

export interface WebAddressInspection {
  usesHttps: boolean;
  host: string;
  isTrustedDomain: boolean;
  isSuspicious: boolean;
}

export function inspectWebAddress(rawUrl: string): WebAddressInspection {
  const trimmed = rawUrl.trim().toLowerCase();
  const usesHttps = trimmed.startsWith('https://');
  const withoutProtocol = trimmed.replace(/^https?:\/\//, '');
  const host = withoutProtocol.split('/')[0] ?? '';

  const trustedSuffixes = [
    '.gouv.fr',
    '.edu',
    '.ac-paris.fr',
    'vikidia.org',
    'lumni.fr',
    'mnhn.fr',
    'cite-sciences.fr',
  ];
  const isTrustedDomain =
    usesHttps &&
    trustedSuffixes.some((suffix) => host === suffix || host.endsWith(suffix));

  const suspiciousMarkers = ['cadeau', 'gratuit', 'vite', '.xyz', '.top', 'gagner-vite'];
  const isSuspicious =
    !usesHttps || suspiciousMarkers.some((marker) => host.includes(marker));

  return {
    usesHttps,
    host,
    isTrustedDomain,
    isSuspicious,
  };
}

export function matchesSearchOperators(
  doc: { title: string; snippet: string; domain: string },
  requiredExactPhrase: string,
  excludedWord: string,
  siteFilter?: string
): boolean {
  const haystack = `${doc.title} ${doc.snippet}`.toLowerCase();
  const phraseOk = haystack.includes(requiredExactPhrase.trim().toLowerCase());
  const excludedOk = !haystack.includes(excludedWord.trim().toLowerCase());
  const siteOk = siteFilter
    ? doc.domain.toLowerCase().endsWith(siteFilter.trim().toLowerCase())
    : true;

  return phraseOk && excludedOk && siteOk;
}

export interface EmailDraftEvaluation {
  validRecipient: boolean;
  clearSubject: boolean;
  isReady: boolean;
}

export function evaluateEmailDraft(draft: {
  recipient: string;
  subject: string;
  hasGreeting: boolean;
  hasSignature: boolean;
}): EmailDraftEvaluation {
  const recipient = draft.recipient.trim();
  const validRecipient = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient);
  const subjectClean = draft.subject.trim().toLowerCase();
  const vagueSubjects = ['salut', 'coucou', 'bonjour', 'truc', 'urgent', 'info'];
  const clearSubject =
    subjectClean.length >= 6 && !vagueSubjects.includes(subjectClean);

  return {
    validRecipient,
    clearSubject,
    isReady:
      validRecipient &&
      clearSubject &&
      draft.hasGreeting &&
      draft.hasSignature,
  };
}

export type ReplyMode = 'reply' | 'replyAll' | 'forward';

export function chooseReplyMode(scenario: {
  needsWholeGroup: boolean;
  newExternalRecipient: boolean;
}): ReplyMode {
  if (scenario.newExternalRecipient) return 'forward';
  if (scenario.needsWholeGroup) return 'replyAll';
  return 'reply';
}

export function isSafeAttachment(file: {
  filename: string;
  sizeMb: number;
  maxMb?: number;
}): boolean {
  const maxMb = file.maxMb ?? 10;
  const lower = file.filename.trim().toLowerCase();
  const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.odt', '.docx', '.mp3'];
  const hasAllowedExt = allowedExts.some((ext) => lower.endsWith(ext));
  return hasAllowedExt && file.sizeMb > 0 && file.sizeMb <= maxMb;
}
