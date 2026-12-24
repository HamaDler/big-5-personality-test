import { CSSProperties, useState } from 'react';
import { TraitScore, TRAIT_SHORT_LABELS } from '../types';
import {
  describePercentile,
  getScore,
  getScoreRangeLabel,
  ordinal,
} from '../lib/format';
import { TRAIT_STYLES } from '../lib/traitStyles';
import ScoreTrack from './ScoreTrack';

interface TraitChartProps {
  traits: TraitScore[];
  /** Static charts (PDF, sample) have no tooltips. */
  interactive?: boolean;
}

/** All five traits on one scale, each with its likely range. */
export function TraitChart({ traits, interactive = true }: TraitChartProps) {
  const [active, setActive] = useState<string | null>(null);
  const hasNorms = traits.every((t) => t.percentile !== null);

  return (
    <div>
      <ul className="space-y-6">
        {traits.map((t) => (
          <li
            key={t.trait}
            className="relative"
            tabIndex={interactive && t.percentile !== null ? 0 : undefined}
            onPointerEnter={() => setActive(t.trait)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(t.trait)}
            onBlur={() => setActive(null)}
          >
            <div className="mb-2.5 flex items-baseline justify-between gap-4">
              <span className="font-semibold">
                {TRAIT_SHORT_LABELS[t.trait]}
              </span>
              <span className="text-body-sm text-muted">
                {getScoreRangeLabel(t.range)}
                <span className="ml-3 font-display text-body-lg font-bold tabular-nums text-ink">
                  {hasNorms ? ordinal(t.percentile!) : `${t.percentScore}%`}
                </span>
              </span>
            </div>
            <ScoreTrack score={t} color={TRAIT_STYLES[t.trait].bg} />
            {interactive && active === t.trait && t.interval && (
              <div
                role="tooltip"
                className="pointer-events-none absolute bottom-full z-10 mb-1 w-max max-w-[260px] -translate-x-1/2 rounded-sm bg-charcoal px-4 py-3 text-body-sm text-white"
                style={{
                  left: `clamp(130px, ${getScore(t)}%, calc(100% - 130px))`,
                }}
              >
                <strong className="block">
                  {describePercentile(t.percentile!)}
                </strong>
                Likely range: {ordinal(t.interval[0])} to{' '}
                {ordinal(t.interval[1])}
              </div>
            )}
          </li>
        ))}
      </ul>
      {hasNorms ? (
        <div
          aria-hidden="true"
          className="mt-4 flex text-caption font-medium text-muted"
        >
          <span className="w-[30%]">Lower 30%</span>
          <span className="w-[40%] text-center">Middle 40%</span>
          <span className="w-[30%] text-right">Higher 30%</span>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="mt-4 flex justify-between text-caption font-medium text-muted"
        >
          <span>0%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
}

const SIZE = 320;
const CENTER = SIZE / 2;
const RADIUS = 88;

/** Clear of the shape at any score: above the top three corners, below the rest. */
const LABEL_POSITIONS: CSSProperties[] = [
  { left: '50%', top: '14%', transform: 'translateX(-50%)' },
  { right: 0, top: '29%' },
  { left: '66%', top: '76%', transform: 'translateX(-50%)' },
  { left: '34%', top: '76%', transform: 'translateX(-50%)' },
  { left: 0, top: '29%' },
];

function point(index: number, count: number, value: number) {
  const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
  const r = (value / 100) * RADIUS;
  return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)] as const;
}

/** The profile as a shape: outside the dashed line is above average. */
export function TraitRadar({ traits }: { traits: TraitScore[] }) {
  const ring = (value: number) =>
    traits.map((_, i) => point(i, traits.length, value).join(',')).join(' ');
  const shape = traits
    .map((t, i) => point(i, traits.length, getScore(t)).join(','))
    .join(' ');

  return (
    <figure
      className="relative mx-auto aspect-square w-full"
      style={{ maxWidth: SIZE }}
      aria-label={`Profile shape: ${traits
        .map((t) => `${TRAIT_SHORT_LABELS[t.trait]} ${getScore(t)}`)
        .join(', ')}`}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full"
        aria-hidden="true"
      >
        {[25, 75, 100].map((value) => (
          <polygon key={value} points={ring(value)} fill="none" stroke="#e4e2e7" />
        ))}
        {traits.map((t, i) => {
          const [x, y] = point(i, traits.length, 100);
          return (
            <line key={t.trait} x1={CENTER} y1={CENTER} x2={x} y2={y} stroke="#e4e2e7" />
          );
        })}
        <polygon points={ring(50)} fill="none" stroke="#8c8f97" strokeDasharray="4 4" />
        <polygon
          points={shape}
          fill="#292a2e"
          fillOpacity="0.08"
          stroke="#292a2e"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {traits.map((t, i) => {
          const [x, y] = point(i, traits.length, getScore(t));
          return (
            <circle
              key={t.trait}
              cx={x}
              cy={y}
              r="7"
              fill={TRAIT_STYLES[t.trait].hex}
              stroke="#ffffff"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      {/* Labels are HTML so that they keep the web font in the PDF. */}
      {traits.map((t, i) => (
        <span
          key={t.trait}
          aria-hidden="true"
          className="absolute whitespace-nowrap text-[12px] font-semibold leading-none"
          style={LABEL_POSITIONS[i]}
        >
          {TRAIT_SHORT_LABELS[t.trait]}
        </span>
      ))}
    </figure>
  );
}
