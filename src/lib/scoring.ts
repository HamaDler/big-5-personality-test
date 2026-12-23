/**
 * IPIP-NEO-120 scoring
 *
 * 1. Reverse-key the 55 negatively worded items (score = 6 - answer).
 * 2. Add up the 4 items of each facet and the 24 items of each trait.
 * 3. Look up how each sum compares with the person's comparison group.
 * 4. Give each score a likely range, based on how precise its scale is.
 *
 * Neuroticism is presented as Emotional Stability, so its scores (and those of
 * its facets) are inverted here, once. Everything downstream can rely on
 * "high" meaning calm.
 */

import {
  BIG_FIVE_TRAITS,
  BigFiveTrait,
  Facet,
  FACETS_BY_TRAIT,
  NormGroup,
  QuestionResponse,
  ScaleScore,
  ScoreRange,
  TestResults,
  TraitScore,
} from '../types';
import { questions, QUESTIONNAIRE_VERSION } from '../data/questions';
import { getLikelyRange, getPercentile, ScaleId } from './norms';
import { assessResponseQuality } from './quality';

/** Percentiles up to LOW_MAX are "low"; from HIGH_MIN up they are "high". */
export const LOW_MAX = 30;
export const HIGH_MIN = 70;

/** Range of a percentile: lowest 30%, middle 40% or highest 30%. */
export function getScoreRange(percentile: number): ScoreRange {
  if (percentile <= LOW_MAX) return 'low';
  if (percentile >= HIGH_MIN) return 'high';
  return 'moderate';
}

/** Whole percentile between 1 and 99; nobody is above or below everyone. */
function toDisplayPercentile(percentile: number): number {
  return Math.min(99, Math.max(1, Math.round(percentile)));
}

/** Score one trait or facet from its reverse-keyed answers. */
function scoreScale(
  scale: ScaleId,
  scores: number[],
  group: NormGroup,
  inverted: boolean,
): ScaleScore {
  const sum = scores.reduce((total, score) => total + score, 0);
  const mean = sum / scores.length;
  const rawScore = inverted ? 6 - mean : mean;

  const orient = (p: number) => toDisplayPercentile(inverted ? 100 - p : p);
  const percentile = orient(getPercentile(scale, sum, group));
  const [a, b] = getLikelyRange(scale, sum, group).map(orient);

  return {
    rawScore: Math.round(rawScore * 100) / 100,
    percentScore: Math.round(((rawScore - 1) / 4) * 100),
    percentile,
    interval: [Math.min(a, b), Math.max(a, b)],
    range: getScoreRange(percentile),
  };
}

/**
 * Score a complete set of answers.
 * Call validateResponses first: every question must have an answer.
 */
export function calculateAllScores(
  responses: QuestionResponse[],
  sessionId: string,
  normGroup: NormGroup,
): TestResults {
  const answers = new Map(responses.map((r) => [r.questionId, r.value]));
  const scoresByFacet = new Map<Facet, number[]>();
  for (const q of questions) {
    const answer = answers.get(q.id);
    if (answer === undefined) {
      throw new Error(`Question ${q.id} has no answer`);
    }
    const scores = scoresByFacet.get(q.facet) ?? [];
    scores.push(q.reverseScored ? 6 - answer : answer);
    scoresByFacet.set(q.facet, scores);
  }

  const scoreTrait = (trait: BigFiveTrait): TraitScore => {
    const inverted = trait === 'neuroticism';
    const facets = FACETS_BY_TRAIT[trait];
    return {
      trait,
      ...scoreScale(
        trait,
        facets.flatMap((f) => scoresByFacet.get(f)!),
        normGroup,
        inverted,
      ),
      facets: facets.map((facet) => ({
        facet,
        ...scoreScale(facet, scoresByFacet.get(facet)!, normGroup, inverted),
      })),
    };
  };

  return {
    version: QUESTIONNAIRE_VERSION,
    sessionId,
    completedAt: Date.now(),
    normGroup,
    quality: assessResponseQuality(responses),
    traits: BIG_FIVE_TRAITS.map(scoreTrait),
  };
}

/** Check that every question has been answered. */
export function validateResponses(responses: QuestionResponse[]): {
  isValid: boolean;
  missingQuestions: number[];
} {
  const answered = new Set(responses.map((r) => r.questionId));
  const missingQuestions = questions
    .filter((q) => !answered.has(q.id))
    .map((q) => q.id);
  return { isValid: missingQuestions.length === 0, missingQuestions };
}
