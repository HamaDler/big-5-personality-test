/**
 * Norms: how a score compares with other people's.
 *
 * norms.json holds a percentile for every possible sum score, for each trait
 * and facet in 15 comparison groups. It is computed from real answers by
 * scripts/build_norms.py; do not edit it by hand.
 */

import normsData from '../data/norms.json';
import { BigFiveTrait, Facet, NormGroup } from '../types';

export type ScaleId = BigFiveTrait | Facet;

interface NormsFile {
  source: string;
  n: number;
  reliability: Record<ScaleId, { alpha: number; sem: number }>;
  groups: Record<string, { n: number; scales: Record<ScaleId, number[]> }>;
}

const norms = normsData as unknown as NormsFile;

/** z-value that covers the middle 80% of a normal distribution. */
const Z_80 = 1.2816;

/** Number of people the norms are based on. */
export const NORM_SAMPLE_SIZE = norms.n;

/** Number of people in one comparison group. */
export function getGroupSize(group: NormGroup): number {
  return norms.groups[`${group.sex}:${group.ageBand}`].n;
}

/** Lowest possible sum score: every item answered 1. */
function lowestSum(table: number[]): number {
  // A table runs from k items x 1 to k items x 5, so it has 4k + 1 entries.
  return (table.length - 1) / 4;
}

/**
 * Percentile (0.5-99.5) of a sum score within a comparison group.
 * Fractional and out-of-range scores are interpolated and clamped.
 */
export function getPercentile(
  scale: ScaleId,
  sum: number,
  group: NormGroup,
): number {
  const table =
    norms.groups[`${group.sex}:${group.ageBand}`].scales[scale];
  const position = Math.min(
    Math.max(sum - lowestSum(table), 0),
    table.length - 1,
  );
  const below = Math.floor(position);
  const above = Math.ceil(position);
  return table[below] + (table[above] - table[below]) * (position - below);
}

/**
 * 80% likely range of a score, in percentiles, from the scale's standard error
 * of measurement. Short scales are less precise, so facets get wider ranges.
 * This is the range of the true score. A second test has measurement error of
 * its own, so do not present it as the range of a retake.
 */
export function getLikelyRange(
  scale: ScaleId,
  sum: number,
  group: NormGroup,
): [number, number] {
  const margin = Z_80 * norms.reliability[scale].sem;
  return [
    getPercentile(scale, sum - margin, group),
    getPercentile(scale, sum + margin, group),
  ];
}
