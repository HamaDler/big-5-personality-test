import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Download } from 'lucide-react';
import Dialog from '../components/Dialog';
import Notice from '../components/Notice';
import ScoreTrack from '../components/ScoreTrack';
import { TraitChart, TraitRadar } from '../components/TraitChart';
import { useTest } from '../context/TestContext';
import {
  describeNormGroup,
  describePercentile,
  formatScore,
  getScoreRangeLabel,
} from '../lib/format';
import { generateProfileSummary, ProfileSummary } from '../lib/insights';
import {
  generateInterpretationReport,
  InterpretationReport,
} from '../lib/interpretations';
import { TRAIT_STYLES } from '../lib/traitStyles';
import {
  BIG_FIVE_TRAITS,
  BigFiveTrait,
  FACET_LABELS,
  FACETS_BY_TRAIT,
  FacetScore,
  PUBLISHED_FACET_NAMES,
  QualityIssue,
  TestResults,
} from '../types';

const PDFReport = lazy(() => import('../components/PDFReport'));

const QUALITY_MESSAGES: Record<QualityIssue, string> = {
  same_answer: 'You gave the same answer many times in a row.',
  inconsistent: 'Questions about the same thing got quite different answers.',
  one_sided: 'You agreed, or disagreed, with nearly every statement.',
  fast: 'You answered faster than most people can read the statements.',
};

export default function ResultsPage() {
  const { state } = useTest();
  return state.results ? <Results results={state.results} /> : <NoResults />;
}

function NoResults() {
  const { state } = useTest();
  return (
    <div className="mx-auto flex max-w-reading flex-col items-center px-5 py-24 text-center">
      <h1 className="text-heading-lg sm:text-display-md">No results yet</h1>
      <p className="mt-5 text-lead">
        Your profile appears here once you have answered all 120 questions.
      </p>
      <Link to="/test" className="btn-primary mt-9">
        {state.session ? 'Continue the test' : 'Take the test'}
      </Link>
    </div>
  );
}

function Results({ results }: { results: TestResults }) {
  const { discardTest } = useTest();
  const navigate = useNavigate();
  const [askName, setAskName] = useState(false);
  const [name, setName] = useState('');
  const [exporting, setExporting] = useState(false);

  const hasNorms = results.version > 1;
  const reports = generateInterpretationReport(results.traits);
  const summary = generateProfileSummary(results.traits);
  const completed = new Date(results.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="animate-rise">
      <header className="container-content flex flex-col gap-8 pb-10 pt-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-display-md lg:text-display-lg">Your profile</h1>
          <p className="mt-4 text-lead text-muted">
            {completed}
            {hasNorms &&
              `, compared with ${describeNormGroup(results.normGroup)}`}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAskName(true)}
          >
            <Download aria-hidden="true" className="h-5 w-5" />
            Download PDF
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              discardTest();
              navigate('/test');
            }}
          >
            Retake the test
          </button>
        </div>
      </header>

      <div className="container-content space-y-6">
        {!hasNorms && (
          <Notice title="This result is from an earlier version">
            It used different questions, and its percentages show how strongly
            you agreed, not how you compare with others. Retake the test for a
            full comparison.
          </Notice>
        )}
        {results.quality && results.quality.issues.length > 0 && (
          <Notice title="Read these results with care">
            <ul className="list-disc pl-5">
              {results.quality.issues.map((issue) => (
                <li key={issue}>{QUALITY_MESSAGES[issue]}</li>
              ))}
            </ul>
            <p className="mt-2">
              If that does not sound like you, the scores may still be fine.
              Otherwise, consider retaking the test.
            </p>
          </Notice>
        )}

        <section
          aria-labelledby="overview"
          className="rounded-lg bg-canvas p-6 shadow-float sm:p-12"
        >
          <h2 id="overview" className="text-heading-lg">
            Your five traits
          </h2>
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1fr_320px]">
            <TraitChart traits={results.traits} />
            <TraitRadar traits={results.traits} />
          </div>
          {hasNorms && (
            <p className="mt-10 max-w-reading text-body-sm text-muted">
              The dot is your percentile: at the 70th, you scored higher than
              70 in 100 people. The shaded band is the likely range of
              your true score, since no test is exact. On the shape, the dashed
              line is the average.
            </p>
          )}
        </section>
      </div>

      <Glance summary={summary} />
      {summary.standoutFacets.length > 0 && (
        <Standouts facets={summary.standoutFacets} />
      )}
      {summary.personalityBlends.length > 0 && (
        <Blends blends={summary.personalityBlends} />
      )}
      <Details reports={reports} />

      <section className="container-content pt-20">
        <div className="band flex flex-col items-start justify-between gap-8 bg-charcoal text-white md:flex-row md:items-center">
          <div>
            <h2 className="text-heading-lg">See each trait up close</h2>
            <p className="mt-3 max-w-xl">
              Strengths, blind spots, work, relationships and ideas for growth,
              chosen for your scores.
            </p>
          </div>
          <Link to="/insights" className="btn-primary flex-shrink-0">
            Explore my traits
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {askName && (
        <Dialog title="Download your report" onClose={() => setAskName(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAskName(false);
              setExporting(true);
            }}
          >
            <label htmlFor="report-name" className="font-semibold">
              Name on the report (optional)
            </label>
            <input
              id="report-name"
              type="text"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-input border border-faint px-4 py-3"
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" className="btn-primary flex-1">
                Download PDF
              </button>
              <button
                type="button"
                className="btn-secondary flex-1"
                onClick={() => setAskName(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {exporting && (
        <Suspense fallback={null}>
          <PDFReport
            results={results}
            reports={reports}
            summary={summary}
            name={name.trim()}
            onClose={() => setExporting(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

function Glance({ summary }: { summary: ProfileSummary }) {
  const list = (items: string[]) => (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  const cards = [
    { title: 'How you communicate', body: summary.communicationStyle },
    { title: 'Under stress', body: summary.stressResponse },
    { title: 'What drives you', body: list(summary.motivationDrivers) },
    { title: 'Work that may suit you', body: list(summary.idealEnvironments) },
  ];
  return (
    <section className="container-content pt-20">
      <h2 className="text-heading-lg md:text-display-md">At a glance</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {cards.map(({ title, body }, i) => (
          <div
            key={title}
            className={`rounded-lg p-7 sm:p-10 ${i % 3 === 0 ? 'bg-lavender' : 'bg-primary-soft'}`}
          >
            <h3 className="text-heading-md">{title}</h3>
            <div className="mt-3 text-body-lg">{body}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

const traitOf = (facet: FacetScore): BigFiveTrait =>
  BIG_FIVE_TRAITS.find((t) => FACETS_BY_TRAIT[t].includes(facet.facet))!;

function Standouts({ facets }: { facets: FacetScore[] }) {
  return (
    <section className="container-content pt-20">
      <h2 className="text-heading-lg md:text-display-md">
        What sets you apart
      </h2>
      <p className="mt-4 max-w-reading text-lead">
        Of the 30 facets behind your traits, these are furthest from the
        middle.
      </p>
      <ul className="mt-8 divide-y divide-hairline border-y border-hairline">
        {facets.map((facet) => (
          <li
            key={facet.facet}
            className="grid items-center gap-x-8 gap-y-3 py-5 sm:grid-cols-[220px_1fr_170px]"
          >
            <h3 className="text-body-lg">{FACET_LABELS[facet.facet]}</h3>
            <ScoreTrack
              score={facet}
              color={TRAIT_STYLES[traitOf(facet)].bg}
              size="sm"
            />
            <span className="text-body-sm text-muted sm:text-right">
              {formatScore(facet)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Blends({ blends }: { blends: ProfileSummary['personalityBlends'] }) {
  return (
    <section className="container-content pt-20">
      <div className="band bg-primary">
        <h2 className="text-heading-lg text-white md:text-display-md">
          How your traits combine
        </h2>
        <p className="mt-4 max-w-reading text-lead text-white">
          Your most pronounced traits work together. The best fit comes first.
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {blends.map((blend) => (
            <article key={blend.name} className="rounded-md bg-canvas p-7">
              <h3 className="text-heading-md">{blend.name}</h3>
              <p className="mt-3">{blend.description}</p>
              <h4 className="mt-6 font-bold">Strengths</h4>
              <ul className="mt-1 text-body-sm">
                {blend.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h4 className="mt-5 font-bold">Watch out for</h4>
              <ul className="mt-1 text-body-sm">
                {blend.watchOuts.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Details({ reports }: { reports: InterpretationReport[] }) {
  const [open, setOpen] = useState<Set<BigFiveTrait>>(new Set());
  const allOpen = open.size === reports.length;

  const toggle = (trait: BigFiveTrait) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(trait)) next.add(trait);
      return next;
    });

  return (
    <section className="container-content pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-heading-lg md:text-display-md">
          All 30 facets
        </h2>
        <button
          type="button"
          className="link-arrow min-h-[44px]"
          onClick={() =>
            setOpen(new Set(allOpen ? [] : reports.map((r) => r.trait)))
          }
        >
          {allOpen ? 'Close all' : 'Open all'}
        </button>
      </div>
      <div className="mt-8 space-y-4">
        {reports.map((report) => {
          const isOpen = open.has(report.trait);
          const { bg, soft } = TRAIT_STYLES[report.trait];
          return (
            <article
              key={report.trait}
              className={`overflow-hidden rounded-md ${soft}`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`facets-${report.trait}`}
                  onClick={() => toggle(report.trait)}
                  className="flex w-full items-center gap-4 rounded-md p-6 text-left sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 flex-shrink-0 rounded-full ${bg}`}
                  />
                  <span className="flex-1">
                    <span className="block text-heading-md">
                      {report.traitLabel}
                    </span>
                    <span className="block font-sans text-body font-normal">
                      {report.summary}
                    </span>
                  </span>
                  <span className="hidden text-right font-sans text-body-sm font-semibold sm:block">
                    {formatScore(report.score)}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-6 w-6 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              </h3>
              {isOpen && (
                <div
                  id={`facets-${report.trait}`}
                  className="px-6 pb-8 sm:px-8"
                >
                  <p className="max-w-reading text-body-lg">
                    {report.score.percentile !== null && (
                      <strong>
                        {describePercentile(report.score.percentile)}.{' '}
                      </strong>
                    )}
                    {report.traitInterpretation}
                  </p>
                  <ul className="mt-8 grid gap-4 lg:grid-cols-2">
                    {report.facets.map((facet) => (
                      <li
                        key={facet.facet}
                        className="rounded-sm bg-canvas p-6"
                      >
                        <div className="flex items-baseline justify-between gap-4">
                          <h4 className="font-bold">{facet.facetLabel}</h4>
                          <span className="text-body-sm text-muted">
                            {getScoreRangeLabel(facet.score.range)},{' '}
                            {formatScore(facet.score)}
                          </span>
                        </div>
                        <div className="my-4">
                          <ScoreTrack score={facet.score} color={bg} size="sm" />
                        </div>
                        <p className="text-body-sm">{facet.interpretation}</p>
                        {PUBLISHED_FACET_NAMES[facet.facet] && (
                          <p className="mt-2 text-caption font-normal text-muted">
                            The reverse of the published facet{' '}
                            {PUBLISHED_FACET_NAMES[facet.facet]}.
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
