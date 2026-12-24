/**
 * How scores are put into words.
 */

import {
  NormAgeBand,
  NormGroup,
  NormSex,
  ScaleScore,
  ScoreRange,
} from '../types';

/** The number to show and rank by (0-100): percentile, or scale % for v1. */
export function getScore(score: ScaleScore): number {
  return score.percentile ?? score.percentScore;
}

/** How far a score is from the middle (0-50). */
export function getProminence(score: ScaleScore): number {
  return Math.abs(getScore(score) - 50);
}

/** 1 -> "1st", 72 -> "72nd", 13 -> "13th". */
export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

/** "72nd percentile", or "72%" for v1 results. */
export function formatScore(score: ScaleScore): string {
  return score.percentile === null
    ? `${score.percentScore}%`
    : `${ordinal(score.percentile)} percentile`;
}

/** Plain-language reading of a percentile. */
export function describePercentile(percentile: number): string {
  return percentile >= 50
    ? `Higher than about ${percentile} in 100 people`
    : `Lower than about ${100 - percentile} in 100 people`;
}

const RANGE_LABELS: Record<ScoreRange, string> = {
  low: 'Lower',
  moderate: 'Middle',
  high: 'Higher',
};

/** Short label for a score range. */
export function getScoreRangeLabel(range: ScoreRange): string {
  return RANGE_LABELS[range];
}

export const SEX_LABELS: Record<NormSex, string> = {
  any: 'Prefer not to say',
  male: 'Male',
  female: 'Female',
};

export const AGE_BAND_LABELS: Record<NormAgeBand, string> = {
  any: 'Prefer not to say',
  under21: 'Under 21',
  '21to40': '21 to 40',
  '41to60': '41 to 60',
  over60: 'Over 60',
};

/** Describe a comparison group, e.g. "women aged 21 to 40". */
export function describeNormGroup({ sex, ageBand }: NormGroup): string {
  const people = { any: 'people', male: 'men', female: 'women' }[sex];
  if (ageBand === 'any') return `${people} of all ages`;
  if (ageBand === 'under21') return `${people} under 21`;
  if (ageBand === 'over60') return `${people} over 60`;
  return `${people} aged ${AGE_BAND_LABELS[ageBand]}`;
}
