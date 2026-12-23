/**
 * UniVox PK ranking maths. Pure functions, no database access.
 *
 * Combined score:   S = 0.30 C + 0.35 R + 0.15 H + 0.20 I   (each 0-100)
 * Bayesian average: (v * r + m * C) / (v + m)
 *
 * No score is returned until a university has MIN_REVIEWS_THRESHOLD published
 * verified reviews.
 */

export const MIN_REVIEWS_THRESHOLD = 5;
export const WEIGHTS = { cost: 0.3, reviews: 0.35, scholarships: 0.15, infrastructure: 0.2 } as const;

/** Each listed scholarship adds this much to H, capped at 100. A starting assumption to tune. */
const POINTS_PER_SCHOLARSHIP = 34;

export type Tier = 'Budget-friendly' | 'Mid-range' | 'Premium';

export function calculateBayesianScore(
  numReviews: number,
  avgRating: number,
  globalMeanRating: number,
  minReviews: number = MIN_REVIEWS_THRESHOLD
): number {
  if (numReviews === 0) return 0;
  const score = (numReviews * avgRating + minReviews * globalMeanRating) / (numReviews + minReviews);
  return round(score);
}

export function calculateCombinedScore(input: {
  costScore: number;
  reviewScore: number;
  scholarshipScore: number;
  infraScore: number;
}): number {
  return round(
    WEIGHTS.cost * input.costScore +
      WEIGHTS.reviews * input.reviewScore +
      WEIGHTS.scholarships * input.scholarshipScore +
      WEIGHTS.infrastructure * input.infraScore
  );
}

/** Lower fee gives a higher score, relative to the range of comparable fees. */
export function normalizeFeeToScore(fee: number, minFee: number, maxFee: number): number {
  if (maxFee === minFee) return 100;
  const normalized = 100 - ((fee - minFee) / (maxFee - minFee)) * 100;
  return Math.max(0, Math.min(100, normalized));
}

/** Maps a 1-5 star average onto 0-100. */
export function ratingToScore(rating: number): number {
  return Math.max(0, Math.min(100, ((rating - 1) / 4) * 100));
}

export function programKey(programName: string): string {
  return programName.toLowerCase().replace(/\s+/g, ' ').trim();
}

export type ScoringFee = { programName: string; amount: number };

export type ScoringUniversity = {
  id: string;
  fees: ScoringFee[];
  scholarshipCount: number;
  /** Published reviews only. */
  ratings: { reviewerId: string; overall: number; facilities: number | null }[];
};

export type ScoreBreakdown = {
  cost: number;
  reviews: number;
  scholarships: number;
  infrastructure: number;
};

export type ScoreResult = {
  score: number | null;
  breakdown: ScoreBreakdown | null;
  reviewCount: number;
  tier: Tier | null;
};

/** Fee ranges per program, across every university that lists it. */
function feeRangesByProgram(universities: ScoringUniversity[]) {
  const ranges = new Map<string, { min: number; max: number; universities: Set<string> }>();
  for (const uni of universities) {
    for (const fee of uni.fees) {
      const key = programKey(fee.programName);
      const range = ranges.get(key) ?? { min: fee.amount, max: fee.amount, universities: new Set<string>() };
      range.min = Math.min(range.min, fee.amount);
      range.max = Math.max(range.max, fee.amount);
      range.universities.add(uni.id);
      ranges.set(key, range);
    }
  }
  return ranges;
}

/**
 * Fees are compared per program. A program offered by only one listed university
 * has nothing to compare with, so it is compared against all fees instead.
 */
function costScore(uni: ScoringUniversity, all: ScoringUniversity[]): number | null {
  if (uni.fees.length === 0) return null;
  const ranges = feeRangesByProgram(all);
  const allAmounts = all.flatMap((u) => u.fees.map((f) => f.amount));
  const overall = { min: Math.min(...allAmounts), max: Math.max(...allAmounts) };
  const scores = uni.fees.map((fee) => {
    const range = ranges.get(programKey(fee.programName))!;
    const comparable = range.universities.size > 1 ? range : overall;
    return normalizeFeeToScore(fee.amount, comparable.min, comparable.max);
  });
  return average(scores);
}

/** Budget tier from the fee percentile: bottom third, middle third, top third. */
export function tierFromScore(feeScore: number | null): Tier | null {
  if (feeScore === null) return null;
  if (feeScore >= 200 / 3) return 'Budget-friendly';
  if (feeScore >= 100 / 3) return 'Mid-range';
  return 'Premium';
}

/** Share of comparable fees strictly cheaper than this one, 0-100. */
function percentile(amount: number, amounts: number[]): number {
  if (amounts.length < 2) return 50;
  const below = amounts.filter((a) => a < amount).length;
  return (below / (amounts.length - 1)) * 100;
}

function budgetTier(uni: ScoringUniversity, all: ScoringUniversity[]): Tier | null {
  if (uni.fees.length === 0) return null;
  const allAmounts = all.flatMap((u) => u.fees.map((f) => f.amount));
  const places = uni.fees.map((fee) => {
    const same = all.flatMap((u) =>
      u.fees.filter((f) => programKey(f.programName) === programKey(fee.programName)).map((f) => f.amount)
    );
    return percentile(fee.amount, same.length > 1 ? same : allAmounts);
  });
  return tierFromScore(100 - average(places));
}

/**
 * One voice per student: someone who reviews a university and several of its
 * courses counts once, so one person cannot unlock or swing a score.
 */
function perReviewer(ratings: ScoringUniversity['ratings']) {
  const byPerson = new Map<string, ScoringUniversity['ratings']>();
  for (const r of ratings) byPerson.set(r.reviewerId, [...(byPerson.get(r.reviewerId) ?? []), r]);
  return [...byPerson.values()].map((own) => {
    const facilities = own.flatMap((r) => (r.facilities === null ? [] : [r.facilities]));
    return {
      overall: average(own.map((r) => r.overall)),
      facilities: facilities.length ? average(facilities) : null,
    };
  });
}

export function scoreUniversities(universities: ScoringUniversity[]): Map<string, ScoreResult> {
  const voices = new Map(universities.map((u) => [u.id, perReviewer(u.ratings)]));
  const all = [...voices.values()].flat();
  const allOverall = all.map((r) => r.overall);
  const allFacilities = all.flatMap((r) => (r.facilities === null ? [] : [r.facilities]));
  const meanOverall = allOverall.length ? average(allOverall) : 3;
  const meanFacilities = allFacilities.length ? average(allFacilities) : 3;

  const results = new Map<string, ScoreResult>();
  for (const uni of universities) {
    const reviewCount = uni.ratings.length;
    const ratings = voices.get(uni.id)!;
    const students = ratings.length;
    const tier = budgetTier(uni, universities);
    const cost = costScore(uni, universities);

    if (students < MIN_REVIEWS_THRESHOLD || cost === null) {
      results.set(uni.id, { score: null, breakdown: null, reviewCount, tier });
      continue;
    }

    const facilities = ratings.flatMap((r) => (r.facilities === null ? [] : [r.facilities]));
    const breakdown: ScoreBreakdown = {
      cost: Math.round(cost),
      reviews: Math.round(
        ratingToScore(calculateBayesianScore(students, average(ratings.map((r) => r.overall)), meanOverall))
      ),
      scholarships: Math.min(100, uni.scholarshipCount * POINTS_PER_SCHOLARSHIP),
      infrastructure: Math.round(
        ratingToScore(
          facilities.length
            ? calculateBayesianScore(facilities.length, average(facilities), meanFacilities)
            : meanFacilities
        )
      ),
    };
    const score = Math.round(
      calculateCombinedScore({
        costScore: breakdown.cost,
        reviewScore: breakdown.reviews,
        scholarshipScore: breakdown.scholarships,
        infraScore: breakdown.infrastructure,
      })
    );
    results.set(uni.id, { score, breakdown, reviewCount, tier });
  }
  return results;
}

export function average(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function round(n: number): number {
  return parseFloat(n.toFixed(2));
}
