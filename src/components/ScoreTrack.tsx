import { ScaleScore } from '../types';
import { formatScore, getScore } from '../lib/format';

interface ScoreTrackProps {
  score: ScaleScore;
  /** Background class of the trait's colour. */
  color: string;
  size?: 'sm' | 'lg';
}

/**
 * A score on a 0-100 line: a dot for the score and a band for its likely
 * range. The darker middle of the track is where the average 40% of people are.
 */
export default function ScoreTrack({
  score,
  color,
  size = 'lg',
}: ScoreTrackProps) {
  const height = size === 'lg' ? 'h-3' : 'h-2';
  const dot = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div
      role="img"
      aria-label={
        score.interval
          ? `${formatScore(score)}, likely between ${score.interval[0]} and ${score.interval[1]}`
          : formatScore(score)
      }
      className={`relative ${height} rounded-full bg-canvas-soft`}
    >
      {score.interval && (
        <>
          <div
            className="absolute inset-y-0 bg-[#dddfe3]"
            style={{ left: '30%', width: '40%' }}
          />
          <div
            className={`absolute inset-y-0 rounded-full opacity-40 ${color}`}
            style={{
              left: `${score.interval[0]}%`,
              width: `${score.interval[1] - score.interval[0]}%`,
            }}
          />
        </>
      )}
      <div
        className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${dot} ${color}`}
        style={{ left: `${getScore(score)}%` }}
      />
    </div>
  );
}
