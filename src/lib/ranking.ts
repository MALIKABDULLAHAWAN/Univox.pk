/**
 * UniVox PK Bayesian Ranking Formula
 * 
 * S = ( (v * r) + (m * C) ) / (v + m)
 * 
 * Where:
 * S = Bayesian score
 * v = Number of reviews for the university
 * r = Average rating of the university
 * m = Minimum reviews required to be listed (Threshold = 5)
 * C = Mean rating across the entire site
 */

const MIN_REVIEWS_THRESHOLD = 5;

export function calculateBayesianScore(
  numReviews: number,
  avgRating: number,
  globalMeanRating: number,
  minReviews: number = MIN_REVIEWS_THRESHOLD
): number {
  if (numReviews === 0) return 0;
  
  const score = (numReviews * avgRating + minReviews * globalMeanRating) / (numReviews + minReviews);
  return parseFloat(score.toFixed(2));
}

/**
 * UniVox PK Combined Score Formula
 * S = 0.30C + 0.35R + 0.15H + 0.20I
 * 
 * C = Cost Score (1-100, where lower fee = higher score)
 * R = Bayesian Review Score (normalized to 1-100)
 * H = Scholarship Score (1-100)
 * I = Infrastructure Score (1-100)
 */

interface CombinedScoreInput {
  costScore: number;
  reviewScore: number;
  scholarshipScore: number;
  infraScore: number;
}

export function calculateCombinedScore(input: CombinedScoreInput): number {
  const { costScore, reviewScore, scholarshipScore, infraScore } = input;
  
  const combined = (0.30 * costScore) + (0.35 * reviewScore) + (0.15 * scholarshipScore) + (0.20 * infraScore);
  return parseFloat(combined.toFixed(2));
}

/**
 * Normalizes a fee amount to a 1-100 score relative to a range
 */
export function normalizeFeeToScore(fee: number, minFee: number, maxFee: number): number {
  if (maxFee === minFee) return 100;
  
  // Lower fee should give higher score
  const normalized = 100 - ((fee - minFee) / (maxFee - minFee)) * 100;
  return Math.max(0, Math.min(100, normalized));
}
