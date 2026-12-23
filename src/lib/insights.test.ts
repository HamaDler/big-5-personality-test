import { describe, expect, it } from 'vitest';
import {
  BIG_FIVE_TRAITS,
  BigFiveTrait,
  FACETS_BY_TRAIT,
  ScaleScore,
  ScoreRange,
  TraitScore,
} from '../types';
import {
  detectPersonalityBlends,
  generateProfileSummary,
  getStandoutFacets,
  personalityBlends,
} from './insights';
import {
  generateInterpretationReport,
  getDetailedDescription,
} from './interpretations';
import { describeNormGroup, formatScore, ordinal } from './format';
import { getScoreRange } from './scoring';

const scale = (percentile: number): ScaleScore => ({
  rawScore: 3,
  percentScore: 50,
  percentile,
  interval: [percentile, percentile],
  range: getScoreRange(percentile),
});

/** Build a profile from percentiles; unnamed traits sit in the middle. */
function profile(
  percentiles: Partial<Record<BigFiveTrait, number>>,
): TraitScore[] {
  return BIG_FIVE_TRAITS.map((trait) => {
    const score = scale(percentiles[trait] ?? 50);
    return {
      trait,
      ...score,
      facets: FACETS_BY_TRAIT[trait].map((facet) => ({ facet, ...score })),
    };
  });
}

describe('blends', () => {
  it('cover every pair of pronounced traits exactly once', () => {
    const key = (a: string, ra: string, b: string, rb: string) =>
      [`${a} ${ra}`, `${b} ${rb}`].sort().join(' + ');
    const covered = personalityBlends.map(({ traits: [a, ra, b, rb] }) =>
      key(a, ra, b, rb),
    );
    const expected: string[] = [];
    const ends: ScoreRange[] = ['low', 'high'];
    BIG_FIVE_TRAITS.forEach((a, i) =>
      BIG_FIVE_TRAITS.slice(i + 1).forEach((b) =>
        ends.forEach((ra) => ends.forEach((rb) => expected.push(key(a, ra, b, rb)))),
      ),
    );
    expect(covered.sort()).toEqual(expected.sort());
    expect(new Set(personalityBlends.map((b) => b.name)).size).toBe(40);
  });

  it('put the most pronounced combination first', () => {
    const blends = detectPersonalityBlends(
      profile({
        openness: 72,
        conscientiousness: 71,
        extraversion: 97,
        neuroticism: 95,
      }),
    );
    expect(blends).toHaveLength(3);
    expect(blends[0].name).toBe('The Calm Commander');
  });

  it('are empty for an even profile', () => {
    expect(detectPersonalityBlends(profile({}))).toEqual([]);
  });
});

describe('profile summary', () => {
  it('reads high emotional stability as calm, low as needing security', () => {
    const calm = generateProfileSummary(profile({ neuroticism: 95 }));
    const tense = generateProfileSummary(profile({ neuroticism: 5 }));
    expect(calm.stressResponse).toMatch(/stay calm/);
    expect(tense.stressResponse).toMatch(/stress strongly/);
    expect(calm.motivationDrivers).not.toContain('Security and reassurance');
    expect(tense.motivationDrivers).toContain('Security and reassurance');
  });

  it('treats a very low score as low, not as missing', () => {
    const quiet = generateProfileSummary(
      profile({ extraversion: 1, agreeableness: 1 }),
    );
    expect(quiet.communicationStyle).toMatch(/Reserved and analytical/);
  });

  it('picks the facets furthest from the middle', () => {
    const traits = profile({});
    traits[0].facets[2] = { ...traits[0].facets[2], ...scale(3) };
    traits[4].facets[1] = { ...traits[4].facets[1], ...scale(90) };
    expect(getStandoutFacets(traits).map((f) => f.facet)).toEqual([
      'emotionality',
      'anger',
    ]);
  });
});

describe('interpretations', () => {
  it('exist for every trait, facet and range', () => {
    for (const percentile of [5, 50, 95]) {
      const everything = Object.fromEntries(
        BIG_FIVE_TRAITS.map((t) => [t, percentile]),
      );
      for (const report of generateInterpretationReport(profile(everything))) {
        expect(report.traitInterpretation).toBeTruthy();
        expect(report.summary).toBeTruthy();
        expect(report.facets).toHaveLength(6);
        report.facets.forEach((f) => expect(f.interpretation).toBeTruthy());
      }
    }
  });

  it('lead with the part of the description that fits the score', () => {
    const heading = (trait: BigFiveTrait, range: ScoreRange) =>
      getDetailedDescription(trait, range).forYou.map((s) => s.heading);
    for (const trait of BIG_FIVE_TRAITS) {
      expect(heading(trait, 'low')).toHaveLength(1);
      expect(heading(trait, 'high')).toHaveLength(1);
      expect(heading(trait, 'moderate')).toHaveLength(0);
    }
    expect(heading('neuroticism', 'high')[0]).toMatch(/Low Neuroticism/);
    expect(heading('openness', 'high')[0]).toMatch(/High Openness/);
  });
});

describe('format', () => {
  it('writes ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 72, 93].map(ordinal)).toEqual(
      '1st 2nd 3rd 4th 11th 12th 13th 21st 72nd 93rd'.split(' '),
    );
  });

  it('marks v1 scores as percentages, not percentiles', () => {
    expect(formatScore(scale(72))).toBe('72nd percentile');
    expect(formatScore({ ...scale(72), percentile: null })).toBe('50%');
  });

  it('describes comparison groups', () => {
    expect(describeNormGroup({ sex: 'female', ageBand: '21to40' })).toBe(
      'women aged 21 to 40',
    );
    expect(describeNormGroup({ sex: 'any', ageBand: 'any' })).toBe(
      'people of all ages',
    );
  });
});
