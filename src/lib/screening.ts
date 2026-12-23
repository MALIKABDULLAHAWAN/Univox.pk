/**
 * Rule-based pre-screen for review comments. It is NOT the AI screening in the
 * plan: it only catches obvious cases so moderators can see why something needs
 * care. Every review still waits for a human before it is published.
 */

export type Screening = { outcome: 'clean' | 'rephrase' | 'hold'; reasons: string[] };

const HOLD_RULES: { reason: string; pattern: RegExp }[] = [
  { reason: 'Contains a phone number', pattern: /(\+92|0092|\b0)[\s-]?3\d{2}[\s-]?\d{7}\b/ },
  { reason: 'Contains an email address', pattern: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { reason: 'Contains an ID card number', pattern: /\b\d{5}-\d{7}-\d\b/ },
  { reason: 'Contains a link', pattern: /(https?:\/\/|www\.)\S+/i },
  {
    reason: 'Alleges misconduct, bribery or plagiarism',
    pattern: /\b(harass\w*|assault\w*|brib\w*|rishwat|corrupt\w*|plagiari\w*|blackmail\w*|fraud\w*)\b/i,
  },
  { reason: 'Mentions religion, sect or family', pattern: /\b(religio\w*|sect|caste|kafir|his wife|her husband)\b/i },
];

const RUDE = /\b(idiot\w*|stupid|moron\w*|bastard\w*|asshole\w*|bullshit|fuck\w*|shit|harami|kutt[ae]y?|bakwas|jahil|chutiy\w*)\b/i;

export function screenComment(text: string): Screening {
  const reasons = HOLD_RULES.filter((rule) => rule.pattern.test(text)).map((rule) => rule.reason);
  if (reasons.length) return { outcome: 'hold', reasons };
  if (RUDE.test(text)) return { outcome: 'rephrase', reasons: ['Contains insulting language'] };
  return { outcome: 'clean', reasons: [] };
}
