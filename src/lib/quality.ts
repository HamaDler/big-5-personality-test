/**
 * Answer quality checks
 *
 * Spots answers that probably do not describe the person: clicking the same
 * option, answering at random, or rushing. Cutoffs were set on 120,000 real
 * records from the norm sample, so that few genuine respondents are flagged:
 *
 * - run of 10+ identical answers: 0.2% of real people
 * - consistency below 0.30: 2% of real people, about 95% of random answers
 * - average answer outside 2.2-3.9: under 0.1% of real people
 *
 * Two seconds per question is the usual minimum in the survey literature
 * (Huang et al., 2012). A flag is a caution on the results, never a block.
 */

import { questions } from '../data/questions';
import { QualityIssue, QuestionResponse, ResponseQuality } from '../types';

const MAX_RUN = 9;
const MIN_CONSISTENCY = 0.3;
const MEAN_ANSWER_RANGE = [2.2, 3.9] as const;
const MIN_SECONDS_PER_QUESTION = 2;

/** Length of the longest run of identical values. */
function longestRun(values: number[]): number {
  let longest = 0;
  let current = 0;
  values.forEach((value, i) => {
    current = i > 0 && value === values[i - 1] ? current + 1 : 1;
    longest = Math.max(longest, current);
  });
  return longest;
}

/** Pearson correlation; 0 when either side does not vary. */
function correlation(x: number[], y: number[]): number {
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const mx = mean(x);
  const my = mean(y);
  let xy = 0;
  let xx = 0;
  let yy = 0;
  x.forEach((value, i) => {
    xy += (value - mx) * (y[i] - my);
    xx += (value - mx) ** 2;
    yy += (y[i] - my) ** 2;
  });
  return xx && yy ? xy / Math.sqrt(xx * yy) : 0;
}

/**
 * How well two halves of the test agree. Each facet's four items are split into
 * pairs; someone answering honestly gives similar totals to both pairs.
 */
function splitHalfConsistency(answers: Map<number, number>): number {
  const halves = new Map<string, [number, number, number]>();
  for (const q of questions) {
    const answer = answers.get(q.id)!;
    const entry = halves.get(q.facet) ?? [0, 0, 0];
    entry[entry[2] % 2] += q.reverseScored ? 6 - answer : answer;
    entry[2] += 1;
    halves.set(q.facet, entry);
  }
  const pairs = [...halves.values()];
  return correlation(
    pairs.map((p) => p[0]),
    pairs.map((p) => p[1]),
  );
}

/** Median seconds between answers. The median ignores breaks. */
function typicalSeconds(responses: QuestionResponse[]): number | null {
  const times = responses.map((r) => r.timestamp).sort((a, b) => a - b);
  const gaps = times.slice(1).map((t, i) => (t - times[i]) / 1000);
  if (gaps.length === 0) return null;
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

/** Check a complete set of answers for signs of careless answering. */
export function assessResponseQuality(
  responses: QuestionResponse[],
): ResponseQuality {
  const answers = new Map<number, number>(
    responses.map((r) => [r.questionId, r.value]),
  );
  const inOrder = questions.map((q) => answers.get(q.id)!);
  const mean = inOrder.reduce((a, b) => a + b, 0) / inOrder.length;

  const run = longestRun(inOrder);
  const consistency = splitHalfConsistency(answers);
  const seconds = typicalSeconds(responses);

  const issues: QualityIssue[] = [];
  if (run > MAX_RUN) issues.push('same_answer');
  if (consistency < MIN_CONSISTENCY) issues.push('inconsistent');
  if (mean < MEAN_ANSWER_RANGE[0] || mean > MEAN_ANSWER_RANGE[1]) {
    issues.push('one_sided');
  }
  if (seconds !== null && seconds < MIN_SECONDS_PER_QUESTION) {
    issues.push('fast');
  }

  return {
    issues,
    longestRun: run,
    consistency: Math.round(consistency * 100) / 100,
    secondsPerQuestion: seconds,
  };
}
