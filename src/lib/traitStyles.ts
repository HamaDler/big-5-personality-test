/**
 * Trait colours as Tailwind classes and hex values.
 * They identify a trait in charts and markers; they never mark an action.
 */

import { BigFiveTrait } from '../types';

export const TRAIT_STYLES: Record<
  BigFiveTrait,
  { bg: string; soft: string; hex: string }
> = {
  openness: { bg: 'bg-openness', soft: 'bg-openness-light', hex: '#964ac0' },
  conscientiousness: {
    bg: 'bg-conscientiousness',
    soft: 'bg-conscientiousness-light',
    hex: '#17734a',
  },
  extraversion: {
    bg: 'bg-extraversion',
    soft: 'bg-extraversion-light',
    hex: '#c97b00',
  },
  agreeableness: {
    bg: 'bg-agreeableness',
    soft: 'bg-agreeableness-light',
    hex: '#0f8aa3',
  },
  neuroticism: {
    bg: 'bg-neuroticism',
    soft: 'bg-neuroticism-light',
    hex: '#d1477a',
  },
};
