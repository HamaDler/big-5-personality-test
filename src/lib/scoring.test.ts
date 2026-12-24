import { describe, expect, it } from 'vitest';
import { questions } from '../data/questions';
import {
  FACETS_BY_TRAIT,
  LikertValue,
  NormGroup,
  QuestionResponse,
} from '../types';
import {
  calculateAllScores,
  getScoreRange,
  validateResponses,
} from './scoring';
import { getPercentile } from './norms';
import { assessResponseQuality } from './quality';

const ANYONE: NormGroup = { sex: 'any', ageBand: 'any' };

/** Answer every question using a function of the question. */
function answer(
  pick: (q: (typeof questions)[number], index: number) => number,
  secondsApart = 6,
): QuestionResponse[] {
  return questions.map((q, i) => ({
    questionId: q.id,
    value: pick(q, i) as LikertValue,
    timestamp: 1_700_000_000_000 + i * secondsApart * 1000,
  }));
}

/** Give every item the same score after reverse-keying. */
const scoredAs = (score: number) =>
  answer((q) => (q.reverseScored ? 6 - score : score));

const trait = (responses: QuestionResponse[], name: string, group = ANYONE) =>
  calculateAllScores(responses, 's', group).traits.find(
    (t) => t.trait === name,
  )!;

describe('question bank', () => {
  it('has 120 unique items in order', () => {
    expect(questions.map((q) => q.id)).toEqual(
      Array.from({ length: 120 }, (_, i) => i + 1),
    );
    expect(new Set(questions.map((q) => q.text)).size).toBe(120);
  });

  it('has four items per facet, filed under the right trait', () => {
    for (const [name, facets] of Object.entries(FACETS_BY_TRAIT)) {
      for (const facet of facets) {
        const items = questions.filter((q) => q.facet === facet);
        expect(items, facet).toHaveLength(4);
        expect(items.every((q) => q.trait === name)).toBe(true);
      }
    }
  });

  it('uses the published reverse keys', () => {
    expect(questions.filter((q) => q.reverseScored)).toHaveLength(55);
    const key = (text: string) =>
      questions.find((q) => q.text === text)?.reverseScored;
    expect(key('I worry about things.')).toBe(false);
    expect(key('I use others for my own ends.')).toBe(true);
    expect(key('I act without thinking.')).toBe(true);
  });

  it('never asks about the same trait twice in a row', () => {
    questions.slice(1).forEach((q, i) => {
      expect(q.trait).not.toBe(questions[i].trait);
    });
  });
});

describe('norms', () => {
  it('match the means published for the source data', () => {
    // Half the sample is at or below the median, so an average sum score sits
    // near the 50th percentile. Women 21-40 average 91.6 on agreeableness.
    const women: NormGroup = { sex: 'female', ageBand: '21to40' };
    expect(getPercentile('agreeableness', 91.61, women)).toBeGreaterThan(42);
    expect(getPercentile('agreeableness', 91.61, women)).toBeLessThan(54);
  });

  it('rise with the score, in every group and scale', () => {
    const scales = [
      ...Object.keys(FACETS_BY_TRAIT),
      ...Object.values(FACETS_BY_TRAIT).flat(),
    ] as Parameters<typeof getPercentile>[0][];
    for (const sex of ['any', 'male', 'female'] as const) {
      for (const ageBand of [
        'any',
        'under21',
        '21to40',
        '41to60',
        'over60',
      ] as const) {
        for (const scale of scales) {
          const [lo, hi] = scale in FACETS_BY_TRAIT ? [24, 120] : [4, 20];
          let previous = 0;
          for (let sum = lo; sum <= hi; sum++) {
            const p = getPercentile(scale, sum, { sex, ageBand });
            expect(p).toBeGreaterThanOrEqual(previous);
            previous = p;
          }
        }
      }
    }
  });

  it('interpolate between whole scores', () => {
    const at = (sum: number) => getPercentile('trust', sum, ANYONE);
    expect(at(12.5)).toBeCloseTo((at(12) + at(13)) / 2, 5);
  });
});

describe('scoring', () => {
  it('reverse-keys items before averaging', () => {
    const high = trait(scoredAs(5), 'agreeableness');
    expect(high.rawScore).toBe(5);
    expect(high.percentScore).toBe(100);
    expect(high.range).toBe('high');
  });

  it('shows neuroticism as emotional stability, facets included', () => {
    // Scoring 1 on every neuroticism item is as calm as it gets.
    const calm = trait(scoredAs(1), 'neuroticism');
    expect(calm.rawScore).toBe(5);
    expect(calm.percentile).toBe(99);
    expect(calm.facets.every((f) => f.range === 'high')).toBe(true);
    expect(trait(scoredAs(5), 'neuroticism').percentile).toBe(1);
  });

  it('compares with other people, not with the answer scale', () => {
    // "Moderately accurate" throughout is 75 of 100 on the scale, but altruism
    // is common, so it is an ordinary score.
    const altruism = trait(scoredAs(4), 'agreeableness').facets.find(
      (f) => f.facet === 'altruism',
    )!;
    expect(altruism.percentScore).toBe(75);
    expect(altruism.range).toBe('moderate');
  });

  it('depends on the comparison group', () => {
    const men = trait(scoredAs(4), 'agreeableness', {
      sex: 'male',
      ageBand: 'under21',
    });
    const women = trait(scoredAs(4), 'agreeableness', {
      sex: 'female',
      ageBand: 'over60',
    });
    expect(men.rawScore).toBe(women.rawScore);
    expect(men.percentile!).toBeGreaterThan(women.percentile! + 20);
  });

  it('gives a likely range that contains the score, wider for facets', () => {
    for (const t of calculateAllScores(scoredAs(3), 's', ANYONE).traits) {
      for (const s of [t, ...t.facets]) {
        expect(s.interval![0]).toBeLessThanOrEqual(s.percentile!);
        expect(s.interval![1]).toBeGreaterThanOrEqual(s.percentile!);
        expect(s.interval![0]).toBeGreaterThanOrEqual(1);
        expect(s.interval![1]).toBeLessThanOrEqual(99);
      }
    }
    const o = trait(answer((_, i) => (i % 5) + 1), 'openness');
    const width = (r: [number, number] | null) => r![1] - r![0];
    const facetWidths = o.facets.map((f) => width(f.interval));
    expect(Math.max(...facetWidths)).toBeGreaterThan(width(o.interval));
  });

  it('splits ranges at the lowest and highest 30%', () => {
    expect([1, 30].map(getScoreRange)).toEqual(['low', 'low']);
    expect([31, 69].map(getScoreRange)).toEqual(['moderate', 'moderate']);
    expect([70, 99].map(getScoreRange)).toEqual(['high', 'high']);
  });

  it('reports unanswered questions', () => {
    expect(validateResponses(scoredAs(3)).isValid).toBe(true);
    const partial = scoredAs(3).filter((r) => r.questionId !== 7);
    expect(validateResponses(partial).missingQuestions).toEqual([7]);
  });
});

describe('answer quality', () => {
  // A believable person: facets differ, answers within a facet agree.
  const facets = Object.values(FACETS_BY_TRAIT).flat();
  const believable = (secondsApart?: number) =>
    answer((q) => {
      const level = 2 + (facets.indexOf(q.facet) % 3);
      return q.reverseScored ? 6 - level : level;
    }, secondsApart);

  it('accepts consistent answers', () => {
    expect(assessResponseQuality(believable()).issues).toEqual([]);
  });

  it('flags the same answer over and over', () => {
    const quality = assessResponseQuality(answer(() => 3));
    expect(quality.longestRun).toBe(120);
    expect(quality.issues).toContain('same_answer');
  });

  it('flags answers that contradict each other', () => {
    // Pseudo-random answers, unrelated to the questions.
    let seed = 7;
    const random = answer(() => {
      seed = (seed * 16807) % 2147483647;
      return (seed % 5) + 1;
    });
    expect(assessResponseQuality(random).issues).toContain('inconsistent');
  });

  it('flags agreeing with nearly everything', () => {
    const yes = answer((_, i) => (i % 7 === 0 ? 3 : i % 2 ? 4 : 5));
    expect(assessResponseQuality(yes).issues).toContain('one_sided');
  });

  it('flags rushing, but not a pause in the middle', () => {
    expect(assessResponseQuality(believable(1)).issues).toEqual(['fast']);
    const paused = believable(6).map((r, i) =>
      i > 60 ? { ...r, timestamp: r.timestamp + 86_400_000 } : r,
    );
    expect(assessResponseQuality(paused).issues).toEqual([]);
  });
});
