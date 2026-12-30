import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  calculateBayesianScore,
  calculateCombinedScore,
  normalizeFeeToScore,
  scoreUniversities,
  tierFromFees,
  type ScoringUniversity,
} from '../src/lib/ranking.ts';
import { academicYearFor, hashReview, pseudonymFor, statusForReview, type HashedReview } from '../src/lib/review-rules.ts';
import {
  confirmCode,
  emailMatchesDomains,
  normalizeEmail,
  requestCode,
  type PendingCode,
  type VerificationDeps,
} from '../src/lib/verification.ts';
import { sendCode } from '../src/lib/mail.ts';
import { RESET_LIFETIME_MS, resetToken, resetTokenUser, resetTokenValid } from '../src/lib/reset.ts';
import { screenComment } from '../src/lib/screening.ts';
import { rateWindow } from '../src/lib/rate-limit.ts';
import { supabaseStorage } from '../src/lib/supabase-storage.ts';
import { applyDatabaseEnv, authSecret, pseudonymSecret, supabaseKey } from '../src/lib/server-env.ts';
import { detectType, sanitizeEvidence, MAX_EVIDENCE_BYTES } from '../src/lib/evidence-files.ts';
import { passwordProblems } from '../src/lib/password.ts';
import { safeCallbackPath } from '../src/lib/safe-redirect.ts';
import { filterOptions, filterUniversities, parseFilters, type FilterableUniversity } from '../src/lib/filters.ts';
import { loadDirectory } from '../prisma/directory.ts';
import { loadDepartments } from '../prisma/departments.ts';
import { loadPrograms } from '../prisma/programs.ts';
import { compactPkr, monogram, shortName } from '../src/lib/labels.ts';
import { parseShortlist, SHORTLIST_MAX, withSaved } from '../src/lib/shortlist.ts';
import { findUniversities, type SearchEntry } from '../src/lib/search-entry.ts';
import { siteUrl } from '../src/lib/site.ts';
import { studyWords } from '../src/lib/study-words.ts';

const uni = (id: string, fee: number, stars: number[], program = 'BS Computer Science'): ScoringUniversity => ({
  id,
  fees: [{ programName: program, amount: fee }],
  scholarshipCount: 2,
  ratings: stars.map((overall, i) => ({ reviewerId: `${id}-${i}`, overall, facilities: overall })),
});

test('Bayesian average pulls small samples toward the site mean', () => {
  assert.equal(calculateBayesianScore(0, 5, 3), 0);
  assert.equal(calculateBayesianScore(5, 5, 3), 4);
  assert.ok(calculateBayesianScore(100, 5, 3) >= 4.9);
});

test('combined score uses the 30/35/15/20 weights', () => {
  assert.equal(
    calculateCombinedScore({ costScore: 100, reviewScore: 0, scholarshipScore: 0, infraScore: 0 }),
    30
  );
  assert.equal(
    calculateCombinedScore({ costScore: 100, reviewScore: 100, scholarshipScore: 100, infraScore: 100 }),
    100
  );
});

test('cheaper fees score higher', () => {
  assert.equal(normalizeFeeToScore(100, 100, 500), 100);
  assert.equal(normalizeFeeToScore(500, 100, 500), 0);
  assert.equal(normalizeFeeToScore(300, 300, 300), 100);
});

test('no score below five published reviews', () => {
  const result = scoreUniversities([uni('a', 100, [5, 5, 5, 5])]).get('a')!;
  assert.equal(result.score, null);
  assert.equal(result.breakdown, null);
  assert.equal(result.reviewCount, 4);
});

test('several reviews by one student count as one voice', () => {
  const oneStudent = uni('a', 100, [5, 5, 5, 5, 5, 5]);
  oneStudent.ratings = oneStudent.ratings.map((r) => ({ ...r, reviewerId: 'same' }));
  const result = scoreUniversities([oneStudent]).get('a')!;
  assert.equal(result.score, null);
  assert.equal(result.reviewCount, 6);
});

test('no score without a fee, because cost cannot be judged', () => {
  const noFee = { ...uni('a', 100, [4, 4, 4, 4, 4]), fees: [] };
  const result = scoreUniversities([noFee]).get('a')!;
  assert.equal(result.score, null);
  assert.equal(result.tier, null);
});

test('with equal reviews the cheaper university ranks higher and tiers differ', () => {
  const stars = [4, 4, 4, 4, 4];
  const results = scoreUniversities([uni('cheap', 100_000, stars), uni('mid', 400_000, stars), uni('dear', 900_000, stars)]);
  assert.ok(results.get('cheap')!.score! > results.get('dear')!.score!);
  assert.equal(results.get('cheap')!.tier, 'Budget-friendly');
  assert.equal(results.get('mid')!.tier, 'Mid-range');
  assert.equal(results.get('dear')!.tier, 'Premium');
});

test('price labels follow the fee, so a dearer university never looks cheaper', () => {
  assert.equal(tierFromFees([95_000]), 'Budget-friendly');
  assert.equal(tierFromFees([380_000, 380_000]), 'Mid-range');
  assert.equal(tierFromFees([420_000, 420_000]), 'Mid-range');
  assert.equal(tierFromFees([600_000]), 'Premium');
  assert.equal(tierFromFees([]), null);
});

test('short names and tile letters come from the university name', () => {
  assert.equal(shortName('National University of Sciences & Technology (NUST)'), 'NUST');
  assert.equal(shortName('FAST-NUCES'), 'FAST');
  assert.equal(shortName('University of Engineering and Technology, Lahore (UET Lahore)'), 'UET Lahore');
  assert.equal(shortName('University of the Punjab'), 'Uni of Punjab');
  assert.equal(shortName('Air University'), 'Air University');
  assert.equal(monogram('National University of Computer and Emerging Sciences (FAST-NUCES)'), 'FAST');
  assert.equal(shortName('COMSATS University Islamabad'), 'COMSATS');
  assert.equal(monogram('COMSATS University Islamabad'), 'CUI');
  assert.equal(monogram('GIKI - Ghulam Ishaq Khan Institute'), 'GIKI');
  assert.equal(compactPkr(1_200_000), '1.2M');
  assert.equal(compactPkr(95_000), '95k');
});

test('fees are compared within a program', () => {
  const stars = [4, 4, 4, 4, 4];
  const results = scoreUniversities([
    uni('cs1', 500, stars),
    uni('cs2', 900, stars),
    uni('bba1', 50, stars, 'BBA'),
    uni('bba2', 100, stars, 'BBA'),
  ]);
  assert.equal(results.get('cs1')!.breakdown!.cost, 100);
  assert.equal(results.get('bba2')!.breakdown!.cost, 0);
});

test('academic year turns over in August', () => {
  assert.equal(academicYearFor(new Date('2026-07-31T00:00:00Z')), '2025-26');
  assert.equal(academicYearFor(new Date('2026-08-01T00:00:00Z')), '2026-27');
});

test('review hash is repeatable and changes with any edit', () => {
  const review: HashedReview = {
    userId: 'u1',
    universityId: 'x',
    departmentId: null,
    courseId: null,
    program: 'BS CS',
    enrollmentYear: 2023,
    ratings: { overall: 4 },
    comment: 'Good labs',
    isAnonymous: true,
  };
  const at = new Date('2026-12-01T00:00:00Z');
  assert.equal(hashReview(review, at), hashReview({ ...review }, at));
  assert.notEqual(hashReview(review, at), hashReview({ ...review, comment: 'Good labs.' }, at));
  assert.notEqual(hashReview(review, at), hashReview({ ...review, ratings: { overall: 5 } }, at));
});

test('pseudonym is stable per university and differs between them', () => {
  assert.equal(pseudonymFor('u1', 'a', 's'), pseudonymFor('u1', 'a', 's'));
  assert.notEqual(pseudonymFor('u1', 'a', 's'), pseudonymFor('u1', 'b', 's'));
});

test('only the university domain and its subdomains verify', () => {
  const domains = ['nust.edu.pk', 'seecs.edu.pk'];
  assert.ok(emailMatchesDomains('a@nust.edu.pk', domains));
  assert.ok(emailMatchesDomains('A@Student.NUST.edu.pk', domains));
  assert.ok(!emailMatchesDomains('a@evilnust.edu.pk', domains));
  assert.ok(!emailMatchesDomains('a@nust.edu.pk.evil.com', domains));
  assert.ok(!emailMatchesDomains('a@b@nust.edu.pk', domains));
  assert.ok(!emailMatchesDomains('a@gmail.com', []));
});

/** The verification flow with an in-memory database and a sender that only records. */
function fakeVerification() {
  const codes = new Map<string, PendingCode & { attempts: number }>();
  const addresses = new Map<string, string>();
  const verified = new Set<string>();
  const counts = new Map<string, number>();
  const outbox: { email: string; code: string }[] = [];
  const world = { clock: new Date('2026-12-23T10:00:00Z'), mailWorks: true, codes, verified, outbox, counts };
  const deps: VerificationDeps = {
    store: {
      async saveCode(user, uni, code) {
        codes.set(`${user}/${uni}`, { ...code, attempts: 0 });
      },
      async getCode(user, uni) {
        return codes.get(`${user}/${uni}`) ?? null;
      },
      async useTry(user, uni, max) {
        const row = codes.get(`${user}/${uni}`);
        if (!row || row.attempts >= max) return false;
        row.attempts += 1;
        return true;
      },
      async dropCode(user, uni) {
        codes.delete(`${user}/${uni}`);
      },
      async claim(user, uni, emailHash) {
        if (addresses.has(emailHash) && addresses.get(emailHash) !== user) return false;
        addresses.set(emailHash, user);
        verified.add(`${user}/${uni}`);
        codes.delete(`${user}/${uni}`);
        return true;
      },
    },
    async allow(scope, caller, limit) {
      const count = (counts.get(`${scope}/${caller}`) ?? 0) + 1;
      counts.set(`${scope}/${caller}`, count);
      return count <= limit;
    },
    async send(email, code) {
      if (world.mailWorks) outbox.push({ email, code });
      return world.mailWorks;
    },
    secret: 'test-secret',
    now: () => world.clock,
  };
  const ask = (userId: string, email: string) =>
    requestCode(deps, { userId, ip: '10.0.0.1', universityId: 'nust', domains: ['nust.edu.pk'], email });
  const type = (userId: string, code: string) => confirmCode(deps, { userId, universityId: 'nust', code });
  /** Moves past the one-minute gap between sends. */
  const later = () => {
    for (const key of counts.keys()) if (key.startsWith('code-gap/')) counts.delete(key);
  };
  const wrong = (code: string) => (code === '000000' ? '111111' : '000000');
  return { ...world, world, ask, type, later, wrong };
}

test('one spelling per mailbox', () => {
  assert.equal(normalizeEmail(' Ali.Khan+spam@NUST.edu.pk '), 'ali.khan@nust.edu.pk');
  assert.equal(normalizeEmail('a@b@nust.edu.pk'), null);
  assert.equal(normalizeEmail('x@nust.edu.pk, y@evil.com'), null);
  assert.equal(normalizeEmail('+x@nust.edu.pk'), null);
});

test('the emailed code verifies the account, and only hashes are kept', async () => {
  const v = fakeVerification();
  assert.equal(await v.ask('u1', 'Ali+a@nust.edu.pk'), null);
  const { email, code } = v.outbox[0];
  assert.equal(email, 'ali@nust.edu.pk');
  assert.match(code, /^\d{6}$/);
  const stored = JSON.stringify([...v.codes.values()]);
  assert.ok(!stored.includes(code) && !stored.includes('ali'));
  assert.equal(await v.type('u1', code), null);
  assert.ok(v.verified.has('u1/nust'));
  assert.equal((await v.type('u1', code))?.status, 400, 'a code works once');
});

test('no code goes to an address outside the university', async () => {
  const v = fakeVerification();
  for (const email of ['a@gmail.com', 'a@evilnust.edu.pk', 'a@nust.edu.pk.evil.com', 'nonsense']) {
    assert.equal((await v.ask('u1', email))?.status, 400, email);
  }
  assert.equal(v.outbox.length, 0);
});

test('a code expires after ten minutes and after five wrong tries', async () => {
  const v = fakeVerification();
  await v.ask('u1', 'a@nust.edu.pk');
  v.world.clock = new Date('2026-12-23T10:10:00Z');
  assert.match((await v.type('u1', v.outbox[0].code))!.error, /expired/);

  v.later();
  await v.ask('u1', 'a@nust.edu.pk');
  const { code } = v.outbox[1];
  for (let i = 0; i < 5; i++) assert.match((await v.type('u1', v.wrong(code)))!.error, /not right/);
  assert.match((await v.type('u1', code))!.error, /Too many/);
  assert.ok(!v.verified.has('u1/nust'));
});

test('a code cannot be used by another account', async () => {
  const v = fakeVerification();
  await v.ask('u1', 'a@nust.edu.pk');
  assert.notEqual(await v.type('u2', v.outbox[0].code), null);
  assert.equal(v.verified.size, 0);
});

test('one university address verifies one account', async () => {
  const v = fakeVerification();
  await v.ask('u1', 'a@nust.edu.pk');
  await v.type('u1', v.outbox[0].code);
  v.later();
  assert.equal(await v.ask('u2', 'A+again@nust.edu.pk'), null, 'asking does not reveal that it is taken');
  assert.equal((await v.type('u2', v.outbox[1].code))?.status, 409);
  assert.ok(!v.verified.has('u2/nust'));
});

test('sends are limited per minute, per account and per address', async () => {
  const v = fakeVerification();
  await v.ask('u1', 'a@nust.edu.pk');
  assert.equal((await v.ask('u1', 'a@nust.edu.pk'))?.status, 429, 'a minute between codes');
  for (const userId of ['u2', 'u3']) assert.equal(await v.ask(userId, 'a@nust.edu.pk'), null);
  assert.equal((await v.ask('u4', 'a@nust.edu.pk'))?.status, 429, 'three an hour to one address');

  const results = [];
  for (let i = 0; i < 6; i++) {
    v.later();
    results.push((await v.ask('u5', `b${i}@nust.edu.pk`))?.status ?? 200);
  }
  assert.deepEqual(results, [200, 200, 200, 200, 200, 429], 'five a day for one account');
});

test('a code that could not be sent is not kept', async () => {
  const v = fakeVerification();
  v.world.mailWorks = false;
  assert.equal((await v.ask('u1', 'a@nust.edu.pk'))?.status, 503);
  assert.equal(v.codes.size, 0);
});

test('the Brevo sender posts the code with the key only in a header', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const before = { ...process.env };
  process.env.BREVO_API_KEY = 'test-key';
  process.env.MAIL_FROM = 'sender@example.com';
  try {
    const sent = await sendCode('a@nust.edu.pk', '123456', 'NUST', async (url, init) => {
      calls.push({ url, init });
      return { ok: true, status: 201 };
    });
    assert.ok(sent);
  } finally {
    process.env = before;
  }
  assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal((calls[0].init.headers as Record<string, string>)['api-key'], 'test-key');
  const body = JSON.parse(String(calls[0].init.body));
  assert.deepEqual(body.sender, { email: 'sender@example.com', name: 'UniVox PK' });
  assert.deepEqual(body.to, [{ email: 'a@nust.edu.pk' }]);
  assert.match(body.textContent, /123456/);
  assert.ok(!String(calls[0].init.body).includes('test-key'));
});

test('screening holds personal details and allegations, and asks to rephrase rudeness', () => {
  assert.equal(screenComment('Labs are well equipped and teachers answer questions.').outcome, 'clean');
  assert.equal(screenComment('Call me on 0300-1234567 for notes').outcome, 'hold');
  assert.equal(screenComment('CNIC 37405-1234567-1').outcome, 'hold');
  assert.equal(screenComment('The office takes rishwat for transcripts').outcome, 'hold');
  assert.equal(screenComment('The teacher is stupid').outcome, 'rephrase');
});

const outcomes = (texts: string[]) => texts.map((t) => [t, screenComment(t).outcome]);
const all = (texts: string[], outcome: string) => texts.map((t) => [t, outcome]);

test('ordinary reviews, criticism included, pass the filter', () => {
  const texts = [
    'Worst wifi ever, the hostel is expensive and the placement office is very disappointing.',
    'Lund University exchange is offered, and the drug design course is tough but fair.',
    'Ye idea chor do, fee bohot zyada hai aur washrooms gande hain.',
    'کتاب اچھی ہے اور کتنی فیس ہے',
    'Sir Syed University is near the Dr. Essa Lab Road.',
    'I miss Karachi but Sir Teaching is clear here.',
    'BS CS 2022-2026, fee was 185000 per semester, assessments are strict.',
  ];
  assert.deepEqual(outcomes(texts), all(texts, 'clean'));
});

test('insults and named people are turned back, disguised or not', () => {
  const texts = [
    'teachers are s t u p i d here', 'management is sh1t', 'f*ck this place', 'admin is bilkul bakwaaas',
    'ye log harami hain', 'انتظامیہ بالکل بکواس ہے', 'Sir Ahmed never comes to class', 'Dr. Sana marks unfairly',
  ];
  assert.deepEqual(outcomes(texts), all(texts, 'rephrase'));
});

test('accusations, personal details and religion are held', () => {
  const texts = [
    'call 0300 123 4567', '۰۳۰۰۱۲۳۴۵۶۷ پر کال کریں', 'CNIC 3740512345671', 'see facebook.com/someone', 'follow @ahmed_k',
    'Staff harass female students', 'this university is a scam', 'paisay le kar number dete hain', 'office walay chor hain',
    'یہاں رشوت چلتی ہے', 'gustakhi hoti hai', 'r i s h w a t lete hain',
  ];
  assert.deepEqual(outcomes(texts), all(texts, 'hold'));
});

test('only a verified, clean review that nothing has stopped is published at once', () => {
  assert.equal(statusForReview({ verified: true, outcome: 'clean' }), 'PUBLISHED');
  assert.equal(statusForReview({ verified: false, outcome: 'clean' }), 'PENDING');
  assert.equal(statusForReview({ verified: true, outcome: 'hold' }), 'PENDING');
  assert.equal(statusForReview({ verified: true, outcome: 'clean', heldBack: true }), 'PENDING');
});

test('every admin page and admin route checks for an admin', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const root = new URL('../src/app', import.meta.url).pathname;
  const pages = files(`${root}/admin`);
  const routes = [...files(`${root}/api/admin`), ...files(`${root}/api/moderation`), `${root}/api/evidence/[id]/route.ts`];
  assert.ok(pages.length >= 5 && routes.length >= 4);
  for (const file of pages) assert.match(readFileSync(file, 'utf8'), /await requireAdminPage\(\)/, file);
  for (const file of routes) assert.match(readFileSync(file, 'utf8'), /await requireAdmin\(\)/, file);
});

test('rate limit windows are per caller and hide who the caller is', () => {
  const first = rateWindow('sign-in', 'a@nust.edu.pk', 1000, 5200);
  assert.equal(first.key, rateWindow('sign-in', 'a@nust.edu.pk', 1000, 5900).key);
  assert.notEqual(first.key, rateWindow('sign-in', 'a@nust.edu.pk', 1000, 6000).key);
  assert.notEqual(first.key, rateWindow('sign-in', 'b@nust.edu.pk', 1000, 5200).key);
  assert.notEqual(first.key, rateWindow('write', 'a@nust.edu.pk', 1000, 5200).key);
  assert.ok(!first.key.includes('nust'));
  assert.equal(first.expiresAt.getTime(), 6000);
});

test('storage calls go to the private bucket with the key only in a header', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const fake = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response('bytes', { status: init.method === 'DELETE' ? 403 : 200 });
  }) as typeof fetch;
  const store = supabaseStorage({ url: 'https://x.supabase.co/', key: 'sb_secret_test', bucket: 'evidence' }, fake);

  await store.put('a.jpg', Buffer.from('abc'), 'image/jpeg');
  assert.equal((await store.get('a.jpg')).toString(), 'bytes');
  await assert.rejects(store.remove('a.jpg'), /403/);

  assert.deepEqual(calls.map((c) => [c.init.method, c.url]), [
    ['POST', 'https://x.supabase.co/storage/v1/object/evidence/a.jpg'],
    ['GET', 'https://x.supabase.co/storage/v1/object/evidence/a.jpg'],
    ['DELETE', 'https://x.supabase.co/storage/v1/object/evidence'],
  ]);
  for (const call of calls) {
    const headers = call.init.headers as Record<string, string>;
    assert.equal(headers.apikey, 'sb_secret_test');
    assert.equal(headers.Authorization, undefined);
    assert.ok(!call.url.includes('sb_secret'));
  }
});

const segment = (marker: number, body: string) => {
  const data = Buffer.from(body, 'latin1');
  const head = Buffer.alloc(4);
  head[0] = 0xff;
  head[1] = marker;
  head.writeUInt16BE(data.length + 2, 2);
  return Buffer.concat([head, data]);
};

test('JPEG location metadata is removed', () => {
  const jpeg = Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    segment(0xe0, 'JFIF'),
    segment(0xe1, 'Exif GPS-33.6844'),
    segment(0xfe, 'comment'),
    segment(0xda, 'scan'),
    Buffer.from([0x12, 0x34, 0xff, 0xd9]),
    Buffer.from('trailing secret'),
  ]);
  const result = sanitizeEvidence(jpeg)!;
  assert.equal(result.mimeType, 'image/jpeg');
  const text = result.data.toString('latin1');
  assert.ok(text.includes('JFIF') && text.includes('scan'));
  assert.ok(!text.includes('GPS') && !text.includes('comment') && !text.includes('secret'));
});

test('PNG text chunks are removed', () => {
  const chunk = (type: string, body: string) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(body.length, 0);
    head.write(type, 4, 'latin1');
    return Buffer.concat([head, Buffer.from(body, 'latin1'), Buffer.alloc(4)]);
  };
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', 'header'),
    chunk('tEXt', 'Author Ali'),
    chunk('IDAT', 'pixels'),
    chunk('IEND', ''),
  ]);
  const text = sanitizeEvidence(png)!.data.toString('latin1');
  assert.ok(text.includes('pixels') && !text.includes('Author'));
});

test('other file types, oversized and broken files are refused', () => {
  assert.equal(detectType(Buffer.from('%PDF-1.7 ....')), null);
  assert.equal(sanitizeEvidence(Buffer.from('<svg onload=alert(1)>')), null);
  assert.equal(sanitizeEvidence(Buffer.alloc(MAX_EVIDENCE_BYTES + 1, 0xff)), null);
  assert.equal(sanitizeEvidence(Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0xff, 0xff])), null);
});

test('password rules', () => {
  assert.deepEqual(passwordProblems('abcdefg1'), []);
  assert.equal(passwordProblems('short').length, 2);
  assert.ok(passwordProblems('1'.repeat(80)).length > 0);
});

test('sign-in only redirects within this site', () => {
  assert.equal(safeCallbackPath('/review/new?university=x'), '/review/new?university=x');
  for (const bad of [undefined, 'https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com']) {
    assert.equal(safeCallbackPath(bad), '/dashboard');
  }
});

const listed = (name: string, extra: Partial<FilterableUniversity>): FilterableUniversity => ({
  name,
  city: 'Lahore',
  province: 'Punjab',
  tier: 'Mid-range',
  score: null,
  reviewCount: 0,
  minFee: null,
  programs: ['BS Computer Science'],
  departments: ['Department of Computer Science'],
  ...extra,
});

test('a budget hides dearer universities and ones with no fee on record', () => {
  const list = [listed('A', { minFee: 100 }), listed('B', { minFee: 900 }), listed('C', {})];
  assert.deepEqual(filterUniversities(list, parseFilters({ budget: '500' })).map((u) => u.name), ['A']);
});

test('search matches every word, and bad query values are ignored', () => {
  const list = [listed('NUST', { city: 'Islamabad' }), listed('LUMS', {})];
  assert.deepEqual(filterUniversities(list, parseFilters({ q: 'computer islamabad' })).map((u) => u.name), ['NUST']);
  const filters = parseFilters({ tier: 'cheap', sort: 'x', budget: '-1' });
  assert.deepEqual([filters.tier, filters.sort, filters.budget], ['', 'score', null]);
});

test('search puts the university people mean first', () => {
  const list = [
    listed('Punjab Tianjin University of Technology (PTUT)', {}),
    listed('University of the Punjab', {}),
    listed('Sukkur IBA University', { city: 'Sukkur', province: 'Sindh' }),
    listed('Institute of Business Administration, Karachi (IBA)', { city: 'Karachi', province: 'Sindh' }),
  ];
  const first = (q: string) => filterUniversities(list, parseFilters({ q }))[0].name;
  assert.equal(first('punjab university'), 'University of the Punjab');
  assert.equal(first('iba'), 'Institute of Business Administration, Karachi (IBA)');
});

test('city, province and type filters, with campus cities', () => {
  const list = [
    listed('A', { city: 'Islamabad', province: 'Islamabad', sector: 'Private', campusCities: ['Lahore'] }),
    listed('B', { sector: 'Public' }),
    listed('C', { city: 'Swat', province: 'Khyber Pakhtunkhwa', sector: 'Public' }),
  ];
  const names = (params: Record<string, string>) => filterUniversities(list, parseFilters(params)).map((u) => u.name);
  assert.deepEqual(names({ city: 'Lahore' }), ['A', 'B']);
  assert.deepEqual(names({ province: 'Khyber Pakhtunkhwa' }), ['C']);
  assert.deepEqual(names({ q: 'kpk' }), ['C']);
  assert.deepEqual(names({ sector: 'Public' }), ['B', 'C']);
  assert.deepEqual(names({ sector: 'other' }), ['A', 'B', 'C']);
  assert.deepEqual(filterOptions(list).cities, ['Islamabad', 'Lahore', 'Swat']);
});

test('the university list is complete and every value is usable', () => {
  const all = loadDirectory();
  assert.ok(all.length >= 276);
  const provinces = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad', 'Azad Jammu & Kashmir', 'Gilgit-Baltistan'];
  assert.equal(new Set(all.map((u) => u.slug)).size, all.length);
  assert.equal(new Set(all.map((u) => u.name)).size, all.length);
  for (const u of all) {
    assert.match(u.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(u.city && provinces.includes(u.province) && ['Public', 'Private'].includes(u.sector), u.slug);
    if (u.websiteUrl) assert.match(u.websiteUrl, /^https?:\/\/[a-z0-9.-]+\//, u.slug);
    for (const domain of u.emailDomains ?? []) {
      assert.match(domain, /^([a-z0-9-]+\.)+(edu\.pk|edu|org\.pk)$/, u.slug);
    }
    for (const fee of u.fees ?? []) {
      assert.ok(Number.isInteger(fee.amount) && fee.amount > 0 && fee.year && fee.program, u.slug);
      assert.match(fee.source, /^https?:\/\//, u.slug);
      assert.ok(!Number.isNaN(Date.parse(fee.checked)), u.slug);
    }
  }
  // One mailbox domain must never prove enrolment at two universities.
  const domains = all.flatMap((u) => u.emailDomains ?? []);
  assert.equal(new Set(domains).size, domains.length);
});

test('every plan of study is complete and says where it came from', () => {
  const listed = new Set(loadDirectory().map((u) => u.slug));
  const all = loadPrograms();
  assert.equal(new Set(all.map((u) => u.university)).size, all.length);
  for (const { university, programs } of all) {
    assert.ok(listed.has(university), university);
    assert.equal(new Set(programs.map((p) => p.slug)).size, programs.length, university);
    for (const p of programs) {
      const name = `${university} ${p.slug}`;
      assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, name);
      assert.match(p.source, /^https?:\/\//, name);
      assert.ok(!Number.isNaN(Date.parse(p.checked)), name);
      assert.deepEqual(p.semesters.map((s) => s.semester), p.semesters.map((_, i) => i + 1), name);
      // None means the plan has not been read. Anything else must be whole.
      assert.ok(!p.semesters.length || p.semesters.length >= (p.level === 'Bachelor' ? 8 : 3), name);
      assert.ok(['Bachelor', 'Master', 'Doctorate'].includes(p.level), name);
      for (const s of p.semesters) {
        assert.ok(s.courses.length >= 1 && s.courses.every((c) => c.title.length > 2), `${name} semester ${s.semester}`);
      }
    }
  }
});

test('every department names its university and its source', () => {
  const listed = new Set(loadDirectory().map((u) => u.slug));
  const all = loadDepartments();
  assert.equal(new Set(all.map((u) => u.university)).size, all.length);
  for (const { university, checked, departments } of all) {
    assert.ok(listed.has(university), university);
    assert.ok(!Number.isNaN(Date.parse(checked)), university);
    assert.equal(new Set(departments.map((d) => d.slug)).size, departments.length, university);
    for (const d of departments) {
      assert.match(d.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${university} ${d.slug}`);
      assert.ok(d.name.length > 2, `${university} ${d.slug}`);
      assert.match(d.source, /^https?:\/\//, `${university} ${d.slug}`);
    }
  }
});

test('unscored universities sort after scored ones', () => {
  const list = [listed('A', {}), listed('B', { score: 40 }), listed('C', { score: 90 })];
  assert.deepEqual(filterUniversities(list, parseFilters({})).map((u) => u.name), ['C', 'B', 'A']);
});

test('database settings come from the integration unless set by hand', () => {
  const env: Record<string, string | undefined> = {
    POSTGRES_PRISMA_URL: 'postgres://user:p%40ss@pooler.example:6543/postgres?sslmode=require&pgbouncer=true',
    POSTGRES_URL_NON_POOLING: 'postgres://user:p%40ss@pooler.example:5432/postgres?sslmode=require',
  };
  applyDatabaseEnv(env);
  const pooled = new URL(env.DATABASE_URL!);
  assert.equal(pooled.password, 'p%40ss');
  assert.equal(pooled.searchParams.get('pgbouncer'), 'true');
  assert.equal(pooled.searchParams.get('connection_limit'), '1');
  assert.equal(pooled.searchParams.get('sslmode'), 'require');
  assert.equal(env.DIRECT_URL, env.POSTGRES_URL_NON_POOLING);

  const byHand: Record<string, string | undefined> = { ...env, DATABASE_URL: 'mine', DIRECT_URL: 'also mine' };
  applyDatabaseEnv(byHand);
  assert.equal(byHand.DATABASE_URL, 'mine');
  assert.equal(byHand.DIRECT_URL, 'also mine');
});

test('the sign-in secret is derived from the server key when none is set', () => {
  assert.equal(authSecret({ NEXTAUTH_SECRET: 'chosen', SUPABASE_SECRET_KEY: 'key' }), 'chosen');
  const derived = authSecret({ SUPABASE_SECRET_KEY: 'key' })!;
  assert.equal(derived, authSecret({ SUPABASE_SECRET_KEY: 'key' }));
  assert.notEqual(derived, 'key');
  assert.notEqual(derived, authSecret({ SUPABASE_SECRET_KEY: 'another' }));
  assert.equal(Buffer.from(derived, 'base64').length, 32);
  assert.equal(supabaseKey({ SUPABASE_SERVICE_ROLE_KEY: 'old' }), 'old');
  // Public values are never a source.
  assert.equal(authSecret({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'public' }), undefined);
  assert.throws(() => pseudonymSecret({ NODE_ENV: 'production' }));
  assert.equal(pseudonymSecret({ NODE_ENV: 'development' }), 'development-only');
});

test('a shortlist without an account survives odd cookies and stays small', () => {
  assert.deepEqual(parseShortlist(undefined), []);
  assert.deepEqual(parseShortlist('nust-islamabad.<script>..giki-topi.nust-islamabad'), ['nust-islamabad', 'giki-topi']);
  assert.deepEqual(withSaved(['a', 'b'], 'c', true), ['c', 'a', 'b']);
  assert.deepEqual(withSaved(['a', 'b'], 'a', false), ['b']);
  const full = Array.from({ length: SHORTLIST_MAX }, (_, i) => `u-${i}`);
  const next = withSaved(full, 'new', true);
  assert.equal(next.length, SHORTLIST_MAX);
  assert.equal(next[0], 'new');
  assert.ok(!next.includes(full.at(-1)!));
});

test('the search box finds universities the way the results page does', () => {
  const entries: SearchEntry[] = loadDirectory().map((u) => [u.slug, u.name, u.city, u.province, u.campusCities ?? []]);
  const first = (q: string) => findUniversities(entries, q)[0]?.slug;
  assert.equal(first('nust'), 'nust-islamabad');
  assert.equal(first('punjab university'), 'university-of-the-punjab');
  assert.equal(first('zzzz'), undefined);
});

test('course search looks up only real words', () => {
  assert.deepEqual(studyWords('  Data Structures & Algorithms '), ['data', 'structures', 'algorithms']);
  assert.deepEqual(studyWords('Introduction to the CS-201'), ['introduction', 'cs', '201']);
  assert.deepEqual(studyWords('%_ of a'), []);
});

test('shared links carry the address of the live site', () => {
  assert.equal(siteUrl({ NEXTAUTH_URL: 'https://a.pk/' }), 'https://a.pk');
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'b.vercel.app' }), 'https://b.vercel.app');
});

test('a password reset link works once, for 30 minutes, for its own account', () => {
  const token = resetToken('secret', 'user1', 'old-hash', 1000);
  assert.equal(resetTokenUser(token), 'user1');
  assert.equal(resetTokenValid('secret', token, 'old-hash', 1000), true);
  assert.equal(resetTokenValid('secret', token, 'new-hash', 1000), false);
  assert.equal(resetTokenValid('other', token, 'old-hash', 1000), false);
  assert.equal(resetTokenValid('secret', token, 'old-hash', 1000 + RESET_LIFETIME_MS), false);
  assert.equal(resetTokenValid('secret', token.replace('user1', 'user2'), 'old-hash', 1000), false);
  assert.equal(resetTokenValid('secret', `${token}.x`, 'old-hash', 1000), false);
});
