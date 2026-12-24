/**
 * IPIP-NEO-120 Big Five Personality Test Type Definitions
 *
 * Based on the IPIP-NEO-120 (Johnson, 2014), a public domain inventory measuring
 * constructs similar to those in the NEO-PI-R™ (Costa & McCrae, 1992).
 */

// ============================================================================
// Big Five Traits (OCEAN Model)
// ============================================================================

export type BigFiveTrait =
  | 'openness'
  | 'conscientiousness'
  | 'extraversion'
  | 'agreeableness'
  | 'neuroticism';

export const BIG_FIVE_TRAITS: BigFiveTrait[] = [
  'openness',
  'conscientiousness',
  'extraversion',
  'agreeableness',
  'neuroticism',
];

export const TRAIT_LABELS: Record<BigFiveTrait, string> = {
  openness: 'Openness to Experience',
  conscientiousness: 'Conscientiousness',
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  neuroticism: 'Emotional Stability', // Framed positively
};

export const TRAIT_SHORT_LABELS: Record<BigFiveTrait, string> = {
  openness: 'Openness',
  conscientiousness: 'Conscientiousness',
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  neuroticism: 'Emotional Stability',
};

// ============================================================================
// Facets (6 per trait = 30 total)
// ============================================================================

export type OpennessFacet =
  | 'imagination'
  | 'artistic_interests'
  | 'emotionality'
  | 'adventurousness'
  | 'intellect'
  | 'liberalism';

export type ConscientiousnessFacet =
  | 'self_efficacy'
  | 'orderliness'
  | 'dutifulness'
  | 'achievement_striving'
  | 'self_discipline'
  | 'cautiousness';

export type ExtraversionFacet =
  | 'friendliness'
  | 'gregariousness'
  | 'assertiveness'
  | 'activity_level'
  | 'excitement_seeking'
  | 'cheerfulness';

export type AgreeablenessFacet =
  | 'trust'
  | 'morality'
  | 'altruism'
  | 'cooperation'
  | 'modesty'
  | 'sympathy';

export type NeuroticismFacet =
  | 'anxiety'
  | 'anger'
  | 'depression'
  | 'self_consciousness'
  | 'immoderation'
  | 'vulnerability';

export type Facet =
  | OpennessFacet
  | ConscientiousnessFacet
  | ExtraversionFacet
  | AgreeablenessFacet
  | NeuroticismFacet;

export const FACETS_BY_TRAIT: Record<BigFiveTrait, Facet[]> = {
  openness: [
    'imagination',
    'artistic_interests',
    'emotionality',
    'adventurousness',
    'intellect',
    'liberalism',
  ],
  conscientiousness: [
    'self_efficacy',
    'orderliness',
    'dutifulness',
    'achievement_striving',
    'self_discipline',
    'cautiousness',
  ],
  extraversion: [
    'friendliness',
    'gregariousness',
    'assertiveness',
    'activity_level',
    'excitement_seeking',
    'cheerfulness',
  ],
  agreeableness: [
    'trust',
    'morality',
    'altruism',
    'cooperation',
    'modesty',
    'sympathy',
  ],
  neuroticism: [
    'anxiety',
    'anger',
    'depression',
    'self_consciousness',
    'immoderation',
    'vulnerability',
  ],
};

export const FACET_LABELS: Record<Facet, string> = {
  // Openness
  imagination: 'Imagination',
  artistic_interests: 'Artistic Interests',
  emotionality: 'Emotionality',
  adventurousness: 'Adventurousness',
  intellect: 'Intellect',
  liberalism: 'Liberalism',
  // Conscientiousness
  self_efficacy: 'Self-Efficacy',
  orderliness: 'Orderliness',
  dutifulness: 'Dutifulness',
  achievement_striving: 'Achievement-Striving',
  self_discipline: 'Self-Discipline',
  cautiousness: 'Cautiousness',
  // Extraversion
  friendliness: 'Friendliness',
  gregariousness: 'Gregariousness',
  assertiveness: 'Assertiveness',
  activity_level: 'Activity Level',
  excitement_seeking: 'Excitement-Seeking',
  cheerfulness: 'Cheerfulness',
  // Agreeableness
  trust: 'Trust',
  morality: 'Morality',
  altruism: 'Altruism',
  cooperation: 'Cooperation',
  modesty: 'Modesty',
  sympathy: 'Sympathy',
  // Neuroticism, shown as Emotional Stability: scores are inverted, so each
  // facet is named for what a high score means.
  anxiety: 'Calmness',
  anger: 'Even Temper',
  depression: 'Contentment',
  self_consciousness: 'Social Ease',
  immoderation: 'Self-Control',
  vulnerability: 'Stress Resilience',
};

/** Published names of the inverted facets, for anyone comparing with the source. */
export const PUBLISHED_FACET_NAMES: Partial<Record<Facet, string>> = {
  anxiety: 'Anxiety',
  anger: 'Anger',
  depression: 'Depression',
  self_consciousness: 'Self-Consciousness',
  immoderation: 'Immoderation',
  vulnerability: 'Vulnerability',
};

// ============================================================================
// Question Schema
// ============================================================================

export interface Question {
  id: number;
  text: string;
  trait: BigFiveTrait;
  facet: Facet;
  reverseScored: boolean;
}

// ============================================================================
// Likert Scale
// ============================================================================

export type LikertValue = 1 | 2 | 3 | 4 | 5;

export const LIKERT_SCALE: {
  value: LikertValue;
  label: string;
  shortLabel: string;
}[] = [
  { value: 1, label: 'Very Inaccurate', shortLabel: 'Very Inaccurate' },
  { value: 2, label: 'Moderately Inaccurate', shortLabel: 'Inaccurate' },
  { value: 3, label: 'Neither Accurate Nor Inaccurate', shortLabel: 'Neutral' },
  { value: 4, label: 'Moderately Accurate', shortLabel: 'Accurate' },
  { value: 5, label: 'Very Accurate', shortLabel: 'Very Accurate' },
];

// ============================================================================
// Comparison Group
// ============================================================================

export type NormSex = 'any' | 'male' | 'female';
export type NormAgeBand = 'any' | 'under21' | '21to40' | '41to60' | 'over60';

/** Who a person's answers are compared with. 'any' means not specified. */
export interface NormGroup {
  sex: NormSex;
  ageBand: NormAgeBand;
}

// ============================================================================
// Response and Results
// ============================================================================

export interface QuestionResponse {
  questionId: number;
  value: LikertValue;
  timestamp: number;
}

export interface TestSession {
  id: string;
  /** Questionnaire version the answers belong to. */
  version: number;
  startedAt: number;
  completedAt?: number;
  currentQuestionIndex: number;
  normGroup: NormGroup;
  responses: QuestionResponse[];
}

export type ScoreRange = 'low' | 'moderate' | 'high';

/** Scores shared by traits and facets. */
export interface ScaleScore {
  /** Mean of the scored answers (1-5). */
  rawScore: number;
  /** Position on the answer scale (0-100). Not a comparison with others. */
  percentScore: number;
  /** Share of the comparison group scoring lower (1-99). null for v1 results. */
  percentile: number | null;
  /** 80% likely range, in percentiles. null for v1 results. */
  interval: [number, number] | null;
  range: ScoreRange;
}

export interface FacetScore extends ScaleScore {
  facet: Facet;
}

export interface TraitScore extends ScaleScore {
  trait: BigFiveTrait;
  facets: FacetScore[];
}

export type QualityIssue = 'same_answer' | 'inconsistent' | 'one_sided' | 'fast';

export interface ResponseQuality {
  issues: QualityIssue[];
  /** Longest run of the same answer in a row. */
  longestRun: number;
  /** Correlation between two halves of the test (-1 to 1). */
  consistency: number;
  /** Typical seconds per question, or null if it could not be measured. */
  secondsPerQuestion: number | null;
}

export interface TestResults {
  /** 1 = results from before the published questions and norms were used. */
  version: number;
  sessionId: string;
  completedAt: number;
  normGroup: NormGroup;
  quality: ResponseQuality | null;
  traits: TraitScore[];
}

// ============================================================================
// Interpretation
// ============================================================================

export interface TraitInterpretation {
  trait: BigFiveTrait;
  interpretations: Record<ScoreRange, string>;
}

export interface FacetInterpretation {
  facet: Facet;
  trait: BigFiveTrait;
  interpretations: Record<ScoreRange, string>;
}
