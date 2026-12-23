import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import ScoreTrack from '../components/ScoreTrack';
import { useTest } from '../context/TestContext';
import { formatScore, getScoreRangeLabel } from '../lib/format';
import { getTraitInsights } from '../lib/insights';
import {
  DescriptionSection,
  getDetailedDescription,
  getTraitInterpretation,
} from '../lib/interpretations';
import { TRAIT_STYLES } from '../lib/traitStyles';
import {
  BigFiveTrait,
  TRAIT_LABELS,
  TRAIT_SHORT_LABELS,
  TraitScore,
} from '../types';

export default function InsightsPage() {
  const { state } = useTest();
  const [selected, setSelected] = useState<BigFiveTrait>('openness');

  if (!state.results) return <Navigate to="/results" replace />;

  const { traits } = state.results;
  const score = traits.find((t) => t.trait === selected)!;

  return (
    <div className="container-content animate-rise pt-8">
      <Link to="/results" className="link-arrow min-h-[44px]">
        <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        Back to results
      </Link>
      <h1 className="mt-4 text-display-md lg:text-display-lg">
        Your traits up close
      </h1>

      <div
        role="group"
        aria-label="Choose a trait"
        className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 py-2 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {traits.map(({ trait }) => (
          <button
            key={trait}
            type="button"
            aria-pressed={trait === selected}
            onClick={() => setSelected(trait)}
            className={`min-h-[44px] flex-shrink-0 rounded-full px-5 font-semibold ${
              trait === selected ? 'bg-primary text-white' : 'bg-canvas-soft'
            }`}
          >
            {TRAIT_SHORT_LABELS[trait]}
          </button>
        ))}
      </div>

      <TraitView key={selected} score={score} />
    </div>
  );
}

function TraitView({ score }: { score: TraitScore }) {
  const { trait, range } = score;
  const { bg, soft } = TRAIT_STYLES[trait];
  const insights = getTraitInsights(trait, range);
  const description = getDetailedDescription(trait, range);

  const cards = [
    { title: 'Strengths', items: insights.strengths },
    { title: 'Watch out for', items: insights.challenges },
    { title: 'Ideas for growth', items: insights.growthTips },
    {
      title: 'Work that may suit you',
      items: insights.careerEnvironments.slice(0, 4),
    },
    {
      title: 'In relationships',
      items: [
        insights.relationshipInsight.style,
        insights.relationshipInsight.watchOut,
      ],
    },
    { title: 'From the research', items: insights.interestingFacts },
  ];

  return (
    <div className="animate-rise">
      <section className={`tile mt-6 ${soft}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-heading-lg md:text-display-md">
            {TRAIT_LABELS[trait]}
          </h2>
          <p className="font-semibold">
            {getScoreRangeLabel(range)}, {formatScore(score)}
          </p>
        </div>
        <div className="mt-8 rounded-full bg-canvas px-5 py-4">
          <ScoreTrack score={score} color={bg} />
        </div>
        <p className="mt-8 max-w-reading text-lead">
          {getTraitInterpretation(trait, range)}
        </p>
      </section>

      <section className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ title, items }) => (
          <div key={title}>
            <h3 className="text-heading-md">{title}</h3>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-2 h-2 w-2 flex-shrink-0 rounded-full ${bg}`}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {insights.famousFigures.length > 0 && (
        <section className="mt-12 rounded-md bg-canvas-soft p-8">
          <h3 className="text-heading-md">Often described in similar terms</h3>
          <p className="mt-1 text-body-sm text-muted">
            Based on public reputation. None of them took this test.
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {insights.famousFigures.map(({ name, reason }) => (
              <li key={name}>
                <strong>{name}.</strong> {reason}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16 max-w-reading">
        <h3 className="text-heading-lg">About this trait</h3>
        {description.intro.map((text) => (
          <p key={text} className="mt-4 text-body-lg">
            {text}
          </p>
        ))}
        {description.forYou.map((section) => (
          <div key={section.heading} className="mt-8">
            <h4 className="font-display text-heading-md">{section.heading}</h4>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-4">
                {text}
              </p>
            ))}
          </div>
        ))}
        <div className="mt-10 space-y-3">
          {description.more.map((section) => (
            <Accordion key={section.heading} section={section} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Accordion({ section }: { section: DescriptionSection }) {
  return (
    <details className="group rounded-sm bg-canvas-soft">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm p-6 text-body-lg font-semibold [&::-webkit-details-marker]:hidden">
        {section.heading}
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 flex-shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-4 px-6 pb-6">
        {section.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </details>
  );
}
