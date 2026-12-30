/**
 * Rule-based filter for review text, in English, Roman Urdu and Urdu. A verified
 * student's review is published at once when it comes out clean, so this is the
 * only check before the public sees it.
 *
 * - rephrase: insults, or a named person. The student is asked to change it.
 * - hold: personal details, accusations, religion or family. It waits for an admin.
 *
 * It matches words and shapes, not meaning. It cannot tell whether a claim is
 * true, and it misses sarcasm, new spellings and accusations made indirectly.
 * Reports and takedown requests cover what gets through.
 */

export type Screening = { outcome: 'clean' | 'rephrase' | 'hold'; reasons: string[] };

export const INSULT = 'Contains insulting language';
export const NAMES_PERSON = 'Names a person';

/** One spelling for text typed on Urdu and Arabic keyboards, and ASCII digits. */
function fold(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u2060\uFEFF]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0647\u06BE]/g, '\u06C1')
    .replace(/\u0643/g, '\u06A9')
    .replace(/[\u064A\u0649]/g, '\u06CC')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Lower case with the usual disguises undone: "s t u p i d", "stuuupid", "sh1t". */
function latinSpellings(text: string): string[] {
  const plain = text
    .toLowerCase()
    .replace(/(?<=[a-z])[@4]|[@4](?=[a-z])/g, 'a')
    .replace(/(?<=[a-z])\$|\$(?=[a-z])/g, 's')
    .replace(/(?<=[a-z])!(?=[a-z])/g, 'i')
    .replace(/(?<=[a-z])0(?=[a-z])/g, 'o')
    .replace(/(?<=[a-z])1(?=[a-z])/g, 'i')
    .replace(/(?<=[a-z])3(?=[a-z])/g, 'e')
    .replace(/(?<![a-z])(?:[a-z][ .\-_*]){2,}[a-z](?![a-z])/g, (spaced) => spaced.replace(/[ .\-_*]/g, ''));
  return [plain, plain.replace(/([a-z])\1{2,}/g, '$1$1'), plain.replace(/([a-z])\1{2,}/g, '$1')];
}

const latin = (words: string[]) => new RegExp(`(?<![a-z])(?:${words.join('|')})(?![a-z])`);
const urdu = (words: string[]) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${words.map(fold).join('|')})(?![\\p{L}\\p{M}])`, 'u');

const RUDE_LATIN = latin([
  // English
  'idiot\\w*', 'stupid\\w*', 'moron\\w*', 'dumb(?:ass\\w*)?', 'bastard\\w*', 'ass ?holes?', 'arseholes?', 'bullshit\\w*',
  '\\w*fuck\\w*', 'shit(?:ty|s|head\\w*)?', 'bitch\\w*', 'cunts?', 'sluts?', 'whores?', 'dick(?:head)?s?', 'pricks?',
  'scum(?:bags?)?', 'retard(?:ed|s)?', 'losers?', 'jerks?', 'douche\\w*', 'wankers?', 'wtf', 'stfu',
  'f[*#]+(?:c?k\\w*)?', 'sh[*#]+t', 'b[*#]+t?ch',
  // Roman Urdu and Punjabi
  'harami\\w*', 'haram ?(?:zad|khor)\\w*', 'kutt(?:a|e|ay|ey|i|iya|on)', 'kamee?n(?:a|e|ay|ey|i|on)', 'bakwaa?s\\w*',
  'jahil\\w*', 'chutiy\\w*', 'chutya\\w*', '(?:bh?en|behen|bahen|madar) ?chod\\w*', 'bsdk', 'bkl', 't?mkc', 'bhosd\\w*',
  'gaandu?', 'gandu', 'lun', 'lawd[ae]', 'lod[au]', 'tatti', 'randi', 'kanjar\\w*', 'kanjr[iy]', 'gashti\\w*',
  'zal(?:ee|i)l\\w*', 'laa?nat\\w*', 'laa?nti', 'ghatiy?a', 'bew[ae](?:q|k)oo?f\\w*', 'bev[ae]koof\\w*',
  'ulloo?(?: k[ae]y?)?', 'gadh(?:a|e|ay|ey|i|on)', 'su[aw]+r(?: ka)?', 'khabee?s\\w*', 'be ?ghairat\\w*',
  'be ?sharam\\w*', 'lafang\\w*', 'badmas?h\\w*', 'manhoos\\w*', 'paindu\\w*', 'chapri\\w*', 'khusr(?:a|e|ay)',
]);

const RUDE_URDU = urdu([
  'کتا', 'کتے', 'کتی', 'کتیا', 'کتوں', 'حرامی', 'حرام ?زادہ', 'حرام ?زادے', 'حرام ?زادی', 'حرام ?خور', 'کمینہ',
  'کمینے', 'کمینی', 'گدھا', 'گدھے', 'گدھی', 'گدھوں', 'الو', 'بکواس', 'جاہل', 'جاہلوں', 'بے ?غیرت', 'بے ?شرم',
  'چوتیا', 'چوتیے', 'بہن ?چود', 'مادر ?چود', 'گانڈو', 'رنڈی', 'کنجر', 'کنجری', 'ذلیل', 'لعنت', 'لعنتی', 'گھٹیا',
  'بے ?وقوف', 'خبیث', 'سور',
]);

const HOLD_LATIN: { reason: string; pattern: RegExp }[] = [
  {
    reason: 'Alleges misconduct, bribery or plagiarism',
    pattern: latin([
      'har+as+\\w*', 'hara+sa?\\w*', 'assault\\w*', 'molest\\w*', 'rap(?:e|es|ed|ing|ist|ists)', 'sexual\\w*',
      'brib\\w*', 'corrupt\\w*', 'plagiari\\w*', 'blackmail\\w*', 'fraud\\w*', 'scam\\w*', 'embezzl\\w*',
      'extort\\w*', 'theft', 'thie(?:f|ves)', 'steal(?:s|ing)?', 'stole(?:n)?', 'mafia', 'threaten\\w*', 'threats?',
      'fake degrees?', 'drugs? (?:dealers?|dealing|abuse|culture|mafia)',
      '(?:sells?|selling|sold|uses?|using|takes?|taking|does|doing) drugs',
      '(?:money|cash|pay|pays|paid) for (?:grades|marks)', '(?:sells?|selling|sold) (?:grades|marks|papers|degrees)',
      'beats? (?:students|us)', 'ris?h?[wv]at\\w*', 'rishwat\\w*', 'ghoo?s ?khor\\w*', 'ghoos', 'chori', 'choron',
      // "chor do" means "leave it".
      'chor(?! ?(?:do|diya|dia|de|dein|den|dena|kar|kr|ke)(?![a-z]))', 'dhamk\\w*', 'be ?imaa?n\\w*', 'baima+n\\w*',
      'pais(?:a|ay|e|ey) (?:le|lay|leta|lete|letay|leti|kha)\\w* .{0,20}?(?:number|marks|pass)',
    ]),
  },
  {
    reason: 'Mentions religion, sect or family',
    pattern: latin([
      'religio\\w*', 'sect', 'sectarian\\w*', 'caste', 'kaa?fir\\w*', 'blasphem\\w*', 'gustakh\\w*', 'toheen',
      'q[ai]dy?i?ani\\w*', 'qadiya+ni\\w*', 'mirzai\\w*', 'ahmadi(?:s|yya)?', 'shias?', 'sunnis?', 'wah+abi\\w*',
      'deobandi\\w*', 'barelvi\\w*', 'murtad', 'zindi?i?q', 'munafiq\\w*', 'his wife', 'her husband',
    ]),
  },
];

const HOLD_URDU: { reason: string; pattern: RegExp }[] = [
  {
    reason: 'Alleges misconduct, bribery or plagiarism',
    pattern: urdu(['رشوت', 'ہراساں', 'ہراسانی', 'ہراسمنٹ', 'کرپشن', 'کرپٹ', 'بدعنوان', 'بدعنوانی', 'فراڈ', 'چور', 'چوری', 'دھمکی', 'دھمکیاں', 'زنا', 'ریپ', 'بلیک ?میل', 'بے ?ایمان', 'بے ?ایمانی']),
  },
  {
    reason: 'Mentions religion, sect or family',
    pattern: urdu(['کافر', 'قادیانی', 'مرزائی', 'شیعہ', 'گستاخ', 'گستاخی', 'توہین', 'مذہب', 'مذہبی', 'فرقہ', 'مرتد']),
  },
];

/** Matched against the text as typed, so disguises in the word rules do not touch digits. */
const DETAILS: { reason: string; pattern: RegExp }[] = [
  { reason: 'Contains a phone number', pattern: /(?:\+92|0092|\b0)[\s.-]*3\d{2}(?:[\s.-]*\d){7}\b/ },
  { reason: 'Contains an email address', pattern: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { reason: 'Contains an ID card number', pattern: /\b\d{5}[- ]?\d{7}[- ]?\d\b/ },
  { reason: 'Contains a link', pattern: /(https?:\/\/|www\.)\S+|\b(?:[a-z0-9-]+\.)+(?:com|pk|net|org|me|ly|io|co)\/\S/i },
  { reason: 'Contains a social media handle', pattern: /(?<![\w.])@[a-z0-9_.]{3,}/i },
];

/**
 * A title followed by a capitalised name, such as "Sir Ahmed" or "Dr. Sana".
 * Names typed in lower case or without a title are not caught.
 */
const TITLED_NAME =
  /(?<![A-Za-z])(?:[Ss]ir|Miss|[Mm]adam|[Mm]a'am|[Mm]aam|[Mm]am|Dr|DR|[Pp]rof|[Pp]rofessor|Mr|Mrs|Engr)\.? +([A-Z][a-z]{2,})((?: +[A-Z][a-z.]+){0,2})/g;
const NOT_NAMES = new Set(
  ('The This That These Those There Then They Their Is Are Was Were And But So Also Very Good Bad Best Great Please ' +
    'Thank Thanks Our Your His Her For From With Not Has Have Had Who Which When Teaching Teaches Teacher Teachers ' +
    'Faculty Department Labs Lab Campus Syed Ganga').split(' ')
);
const PLACE = /\b(?:Institute|University|School|College|Hospital|Library|Block|Hall|Hostel|Auditorium|Centre|Center|Road)\b/;

const namesSomeone = (text: string) =>
  [...text.matchAll(TITLED_NAME)].some(([, name, rest]) => !NOT_NAMES.has(name) && !PLACE.test(`${name}${rest}`));

export function screenComment(text: string): Screening {
  const folded = fold(text);
  const spellings = latinSpellings(folded);
  const matches = (pattern: RegExp) => spellings.some((s) => pattern.test(s));

  const held = [
    ...DETAILS.filter((rule) => rule.pattern.test(folded)),
    ...HOLD_LATIN.filter((rule) => matches(rule.pattern)),
    ...HOLD_URDU.filter((rule) => rule.pattern.test(folded)),
  ].map((rule) => rule.reason);
  if (held.length) return { outcome: 'hold', reasons: [...new Set(held)] };

  const reasons = [
    ...(matches(RUDE_LATIN) || RUDE_URDU.test(folded) ? [INSULT] : []),
    ...(namesSomeone(folded) ? [NAMES_PERSON] : []),
  ];
  return reasons.length ? { outcome: 'rephrase', reasons } : { outcome: 'clean', reasons: [] };
}

/** What to tell a student whose text has to change. */
export function rephraseMessage({ reasons }: Screening): string {
  return reasons.includes(INSULT)
    ? 'Please rephrase: your review contains insulting language'
    : 'Please don\u2019t name people. Say \u201ca lecturer\u201d or \u201cthe coordinator\u201d instead';
}
