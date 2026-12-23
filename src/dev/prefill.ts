/**
 * Made-up answers for testing (development only).
 *
 * Answers are built backwards from target percentiles, so a profile lands where
 * it says it will and passes the answer quality checks like a real person.
 */

import { questions, QUESTIONNAIRE_VERSION } from '../data/questions';
import { getPercentile } from '../lib/norms';
import {
  BIG_FIVE_TRAITS,
  BigFiveTrait,
  FACETS_BY_TRAIT,
  LikertValue,
  NormGroup,
  QuestionResponse,
  TestSession,
} from '../types';

/** Target percentiles as shown on screen (neuroticism = emotional stability). */
type Target = Record<BigFiveTrait, number>;

const target = (
  openness: number,
  conscientiousness: number,
  extraversion: number,
  agreeableness: number,
  neuroticism: number,
): Target => ({
  openness,
  conscientiousness,
  extraversion,
  agreeableness,
  neuroticism,
});

const PROFILES = {
  random: { label: 'Random person', target: null },
  leader: { label: 'Outgoing and calm', target: target(60, 85, 92, 55, 90) },
  creative: { label: 'Creative and sensitive', target: target(93, 25, 30, 70, 12) },
  average: { label: 'Average everywhere', target: target(50, 50, 50, 50, 50) },
  allHigh: { label: 'Everything high', target: target(95, 95, 95, 95, 95) },
  allLow: { label: 'Everything low', target: target(5, 5, 5, 5, 5) },
  careless: { label: 'Careless clicking', target: null },
} satisfies Record<string, { label: string; target: Target | null }>;

export type ProfileId = keyof typeof PROFILES;

export const PROFILE_OPTIONS = Object.entries(PROFILES).map(
  ([id, { label }]) => ({ id: id as ProfileId, label }),
);

const FACET_SPREAD = 12;
const SECONDS_PER_ANSWER = 6;

/** Random numbers from a seed, so named profiles are identical every time. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Sum of four 1-5 answers whose percentile is closest to the target. */
function sumForPercentile(
  facet: Parameters<typeof getPercentile>[0],
  percentile: number,
  group: NormGroup,
): number {
  let best = 4;
  for (let sum = 4; sum <= 20; sum++) {
    const gap = (s: number) => Math.abs(getPercentile(facet, s, group) - percentile);
    if (gap(sum) < gap(best)) best = sum;
  }
  return best;
}

function answersFor(
  goal: Target,
  group: NormGroup,
  random: () => number,
): Map<number, LikertValue> {
  const answers = new Map<number, LikertValue>();
  for (const trait of BIG_FIVE_TRAITS) {
    for (const facet of FACETS_BY_TRAIT[trait]) {
      const shown = goal[trait] + (random() * 2 - 1) * FACET_SPREAD;
      const wanted = trait === 'neuroticism' ? 100 - shown : shown;
      const sum = sumForPercentile(facet, wanted, group);
      // Spread the sum over the four items: some get the remainder.
      const base = Math.floor(sum / 4);
      const extra = sum % 4;
      questions
        .filter((q) => q.facet === facet)
        .forEach((q, i) => {
          const scored = base + (i < extra ? 1 : 0);
          answers.set(q.id, (q.reverseScored ? 6 - scored : scored) as LikertValue);
        });
    }
  }
  return answers;
}

/** Create a fully answered session for a test profile. */
export function createPrefilledSession(
  profile: ProfileId,
  group: NormGroup = { sex: 'any', ageBand: 'any' },
): TestSession {
  const isRandom = profile === 'random' || profile === 'careless';
  const random = isRandom
    ? Math.random
    : createRandom(PROFILE_OPTIONS.findIndex((p) => p.id === profile) + 1);
  const anywhere = () => 4 + random() * 92;

  const careless = profile === 'careless';
  const goal =
    PROFILES[profile].target ??
    target(anywhere(), anywhere(), anywhere(), anywhere(), anywhere());
  const answers = careless ? null : answersFor(goal, group, random);

  const secondsPerAnswer = careless ? 1 : SECONDS_PER_ANSWER;
  const startedAt = Date.now() - questions.length * secondsPerAnswer * 1000;
  const responses: QuestionResponse[] = questions.map((q, i) => ({
    questionId: q.id,
    // Careless: a long run of "3", then random clicks.
    value:
      answers?.get(q.id) ??
      ((i < 15 ? 3 : Math.floor(random() * 5) + 1) as LikertValue),
    timestamp: startedAt + i * secondsPerAnswer * 1000,
  }));

  return {
    id: `dev-${profile}-${startedAt}`,
    version: QUESTIONNAIRE_VERSION,
    startedAt,
    currentQuestionIndex: questions.length,
    normGroup: group,
    responses,
  };
}

/** A result as version 1 of the app stored it, to test the old-result view. */
export function createV1Result(): object {
  const score = (percentScore: number) => ({
    rawScore: 1 + percentScore / 25,
    percentScore,
  });
  return {
    sessionId: 'dev-v1-result',
    completedAt: new Date('2026-03-01T10:00:00').getTime(),
    traits: BIG_FIVE_TRAITS.map((trait, i) => ({
      trait,
      ...score([72, 58, 31, 80, 66][i]),
      facets: FACETS_BY_TRAIT[trait].map((facet, j) => ({
        facet,
        ...score([72, 58, 31, 80, 66][i] + (j - 3) * 4),
        itemCount: 4,
      })),
    })),
  };
}
