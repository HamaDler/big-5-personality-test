import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TraitChart } from '../components/TraitChart';
import { useTest } from '../context/TestContext';
import { questions } from '../data/questions';
import { NORM_SAMPLE_SIZE } from '../lib/norms';
import { TRAIT_STYLES } from '../lib/traitStyles';
import {
  BIG_FIVE_TRAITS,
  BigFiveTrait,
  TRAIT_LABELS,
  TraitScore,
} from '../types';

const SAMPLE_SIZE = NORM_SAMPLE_SIZE.toLocaleString('en-US');

/** An invented profile, labelled as an example on the page. */
const SAMPLE_TRAITS: TraitScore[] = (
  [
    ['openness', 84, [71, 92], 'high'],
    ['conscientiousness', 46, [33, 60], 'moderate'],
    ['extraversion', 27, [16, 41], 'low'],
    ['agreeableness', 73, [58, 85], 'high'],
    ['neuroticism', 58, [44, 71], 'moderate'],
  ] as const
).map(([trait, percentile, [low, high], range]) => ({
  trait,
  percentile,
  interval: [low, high],
  range,
  rawScore: 0,
  percentScore: 0,
  facets: [],
}));

const TRAIT_BLURBS: Record<BigFiveTrait, string> = {
  openness: 'How much you seek out new ideas, art and experiences.',
  conscientiousness: 'How organized, careful and persistent you are.',
  extraversion: 'How much energy you get from people and activity.',
  agreeableness: 'How much you trust, help and give way to others.',
  neuroticism: 'How calmly you handle stress and setbacks.',
};

export default function HomePage() {
  const navigate = useNavigate();
  const { state, discardTest } = useTest();
  const { session, results } = state;

  return (
    <>
      <section className="container-content animate-rise pb-16 pt-12 text-center sm:pt-20">
        <h1 className="mx-auto max-w-4xl text-display-md md:text-display-lg">
          Find out what makes you you
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lead">
          A free personality test used in research. Answer 120 short statements
          and see how you compare with {SAMPLE_SIZE} other people.
        </p>
        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link to="/test" className="btn-primary">
            {session
              ? `Continue at question ${Math.min(session.currentQuestionIndex + 1, questions.length)}`
              : 'Take the test'}
          </Link>
          {session && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                discardTest();
                navigate('/test');
              }}
            >
              Start over
            </button>
          )}
          {results ? (
            <Link to="/results" className="btn-secondary">
              See my results
            </Link>
          ) : (
            !session && (
              <Link to="/about" className="btn-secondary">
                How it works
              </Link>
            )
          )}
        </div>
        <p className="mt-5 text-body-sm text-muted">
          About 15 minutes. No account. Your answers stay on your device.
        </p>

        <figure className="mx-auto mt-14 max-w-3xl rounded-lg bg-canvas p-7 text-left shadow-float sm:p-12">
          <figcaption className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-heading-md">
              Five traits, one clear picture
            </span>
            <span className="badge">Example result</span>
          </figcaption>
          <TraitChart traits={SAMPLE_TRAITS} interactive={false} />
        </figure>
      </section>

      <section className="container-content py-8">
        <div className="band bg-primary text-white">
          <h2 className="max-w-2xl text-heading-lg md:text-display-md">
            The five traits psychologists agree on most
          </h2>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {BIG_FIVE_TRAITS.map((trait) => (
              <li key={trait}>
                <h3 className="text-body-lg">{TRAIT_LABELS[trait]}</h3>
                <p className="mt-1">{TRAIT_BLURBS[trait]}</p>
              </li>
            ))}
          </ul>
          <Link to="/about" className="btn-dark mt-10">
            How the test works
          </Link>
        </div>
      </section>

      <section className="container-content grid gap-6 py-8 lg:grid-cols-2">
        <div className="tile flex flex-col justify-between gap-10 bg-lavender">
          <div>
            <h2 className="text-heading-lg">Compared with real people</h2>
            <p className="mt-4 text-lead">
              &ldquo;High&rdquo; should mean higher than others, not that you
              agreed a lot. You see where you stand among people of your sex and
              age, if you choose to share them.
            </p>
          </div>
          <ComparisonFigure />
        </div>
        <div className="tile flex flex-col justify-between gap-10 bg-primary-soft">
          <div>
            <h2 className="text-heading-lg">Honest about what it knows</h2>
            <p className="mt-4 text-lead">
              No test is exact. Every score comes with a likely range, and you
              are told if your answers look too rushed or mixed to rely on.
            </p>
          </div>
          <RangeFigure />
        </div>
      </section>

      <section className="container-content py-8">
        <div className="band flex flex-col items-start justify-between gap-8 bg-charcoal text-white md:flex-row md:items-center">
          <div>
            <h2 className="text-heading-lg">Keep a copy of your report</h2>
            <p className="mt-3 max-w-xl">
              Download a PDF with your scores on all five traits and 30 facets,
              and what each one means.
            </p>
          </div>
          <Link to="/test" className="btn-primary flex-shrink-0">
            {session ? 'Continue the test' : 'Take the test'}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

/** Ten people in a row, seven of them passed: the 70th percentile. */
function ComparisonFigure() {
  return (
    <figure>
      <div aria-hidden="true" className="flex items-end gap-1.5 sm:gap-2.5">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`flex-1 rounded-full ${i === 7 ? 'h-24 bg-openness' : 'h-16 bg-[#dcc6ea]'}`}
          />
        ))}
      </div>
      <figcaption className="mt-4 text-body-sm">
        70th percentile: higher than 7 in 10 people.
      </figcaption>
    </figure>
  );
}

/** The same score on a long and a short scale. */
function RangeFigure() {
  const rows = [
    { label: 'Trait, 24 questions', left: 57, width: 25 },
    { label: 'Facet, 4 questions', left: 42, width: 47 },
  ];
  return (
    <figure className="space-y-5">
      {rows.map(({ label, left, width }) => (
        <div key={label}>
          <span className="text-body-sm">{label}</span>
          <div aria-hidden="true" className="relative mt-2 h-3 rounded-full bg-canvas">
            <span
              className={`absolute inset-y-0 rounded-full opacity-40 ${TRAIT_STYLES.agreeableness.bg}`}
              style={{ left: `${left}%`, width: `${width}%` }}
            />
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${TRAIT_STYLES.agreeableness.bg}`}
              style={{ left: '70%' }}
            />
          </div>
        </div>
      ))}
      <figcaption className="text-body-sm">
        More questions give a narrower range.
      </figcaption>
    </figure>
  );
}
