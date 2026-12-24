import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  describeNormGroup,
  describePercentile,
  formatScore,
  getScoreRangeLabel,
} from '../lib/format';
import { getTraitInsights, ProfileSummary } from '../lib/insights';
import { InterpretationReport } from '../lib/interpretations';
import { NORM_SAMPLE_SIZE } from '../lib/norms';
import { TRAIT_STYLES } from '../lib/traitStyles';
import { TestResults } from '../types';
import Dialog from './Dialog';
import ScoreTrack from './ScoreTrack';
import { TraitChart, TraitRadar } from './TraitChart';

interface PDFReportProps {
  results: TestResults;
  reports: InterpretationReport[];
  summary: ProfileSummary;
  name: string;
  onClose: () => void;
}

// A4 at 96 dpi. Pages are laid out at this size and exported one by one.
const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const EXPORT_SCALE = 2;
// As many as fit on the page with the longest texts.
const MAX_STANDOUTS = 4;

/** Lay the report out off-screen, save it as a PDF, then close. */
export default function PDFReport({
  results,
  reports,
  summary,
  name,
  onClose,
}: PDFReportProps) {
  const pagesRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const generate = useCallback(
    async (isCancelled: () => boolean) => {
      try {
        await document.fonts.ready;
        const pdf = new jsPDF({
          unit: 'px',
          format: [PAGE_WIDTH, PAGE_HEIGHT],
          // Without this, jsPDF does not treat px as 1/96 inch and the pages
          // come out larger than A4.
          hotfixes: ['px_scaling'],
        });
        const pages = pagesRef.current!.querySelectorAll<HTMLElement>(
          '[data-pdf-page]',
        );
        for (const [i, page] of [...pages].entries()) {
          const canvas = await html2canvas(page, {
            scale: EXPORT_SCALE,
            logging: false,
          });
          if (isCancelled()) return;
          if (i > 0) pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
          pdf.addImage(
            canvas.toDataURL('image/jpeg', 0.92),
            'JPEG',
            0,
            0,
            pdf.internal.pageSize.getWidth(),
            pdf.internal.pageSize.getHeight(),
          );
        }
        const date = new Date(results.completedAt).toISOString().slice(0, 10);
        pdf.save(`big-five-report-${date}.pdf`);
        onClose();
      } catch (error) {
        console.error('Failed to create the PDF:', error);
        if (!isCancelled()) setFailed(true);
      }
    },
    [results.completedAt, onClose],
  );

  // Runs once per opening. The ref keeps later renders from restarting it.
  const generateRef = useRef(generate);
  useEffect(() => {
    let cancelled = false;
    // Wait a frame so the pages are laid out before they are captured.
    const frame = requestAnimationFrame(() =>
      generateRef.current(() => cancelled),
    );
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <Dialog
        title={failed ? 'The PDF could not be created' : 'Creating your PDF'}
        onClose={onClose}
      >
        <p>
          {failed
            ? 'Please try again. If it keeps failing, try another browser.'
            : 'This takes a few seconds.'}
        </p>
        <button type="button" className="btn-secondary mt-6" onClick={onClose}>
          {failed ? 'Close' : 'Cancel'}
        </button>
      </Dialog>
      <div
        ref={pagesRef}
        aria-hidden="true"
        className="fixed top-0"
        style={{ left: -9999, width: PAGE_WIDTH }}
      >
        <ReportPages
          results={results}
          reports={reports}
          summary={summary}
          name={name}
        />
      </div>
    </>
  );
}

function ReportPages({
  results,
  reports,
  summary,
  name,
}: Omit<PDFReportProps, 'onClose'>) {
  const hasNorms = results.version > 1;
  const date = new Date(results.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const standouts = summary.standoutFacets
    .slice(0, MAX_STANDOUTS)
    .flatMap(({ facet }) =>
      reports.flatMap((report) =>
        report.facets
          .filter((f) => f.facet === facet)
          .map((f) => ({ trait: report.trait, facet: f })),
      ),
    );
  const hasBlends = summary.personalityBlends.length > 0;
  const total = reports.length + (hasBlends ? 4 : 3);

  return (
    <>
      <Page number={1} total={total}>
        <h1 className="text-display-md">
          {name ? `${name}’s personality profile` : 'Your personality profile'}
        </h1>
        <p className="mt-3 text-muted">
          {date}
          {hasNorms && `, compared with ${describeNormGroup(results.normGroup)}`}
        </p>
        <div className="mt-9">
          <TraitChart traits={results.traits} interactive={false} />
        </div>
        <div className="mt-6 flex items-center gap-8">
          <div className="w-[320px] flex-shrink-0">
            <TraitRadar traits={results.traits} />
          </div>
          <div className="space-y-3 text-body-sm">
            {hasNorms ? (
              <>
                <p>
                  The dot is your percentile: at the 70th, you scored higher
                  than 70 in 100 people. The shaded band is the likely range of
                  your true score, since no test is exact.
                </p>
                <p>On the shape, the dashed line is the average.</p>
              </>
            ) : (
              <p>
                This result is from an earlier version of the test. Its
                percentages show how strongly you agreed, not how you compare
                with other people.
              </p>
            )}
            {results.quality && results.quality.issues.length > 0 && (
              <p>
                <strong>Read with care.</strong> Some answers looked rushed or
                inconsistent, so these scores may be less accurate.
              </p>
            )}
          </div>
        </div>
      </Page>

      <Page number={2} total={total}>
        <h2 className="text-heading-lg">At a glance</h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            ['How you communicate', summary.communicationStyle],
            ['Under stress', summary.stressResponse],
            ['What drives you', summary.motivationDrivers.join('. ')],
            ['Work that may suit you', summary.idealEnvironments.join('. ')],
          ].map(([title, text], i) => (
            <div
              key={title}
              className={`rounded-md p-5 ${i % 3 === 0 ? 'bg-lavender' : 'bg-primary-soft'}`}
            >
              <h3 className="text-body-lg">{title}</h3>
              <p className="mt-1 text-body-sm">{text}</p>
            </div>
          ))}
        </div>
        {standouts.length > 0 && (
          <>
            <h2 className="mt-9 text-heading-md">What sets you apart</h2>
            <ul className="mt-5 space-y-5">
              {standouts.map(({ trait, facet }) => (
                <li key={facet.facet} className="text-body-sm">
                  <div className="flex justify-between">
                    <strong>{facet.facetLabel}</strong>
                    <span>{formatScore(facet.score)}</span>
                  </div>
                  <div className="my-2">
                    <ScoreTrack
                      score={facet.score}
                      color={TRAIT_STYLES[trait].bg}
                      size="sm"
                    />
                  </div>
                  <p>{facet.interpretation}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </Page>

      {hasBlends && (
        <Page number={3} total={total}>
          <h2 className="text-heading-lg">How your traits combine</h2>
          <p className="mt-2 text-muted">
            Your most pronounced traits work together. The best fit comes first.
          </p>
          <div className="mt-6 space-y-5">
            {summary.personalityBlends.map((blend) => (
              <div key={blend.name} className="rounded-md bg-primary-soft p-6">
                <h3 className="text-heading-md">{blend.name}</h3>
                <p className="mt-1">{blend.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-6 text-body-sm">
                  {[
                    { title: 'Strengths', items: blend.strengths },
                    { title: 'Watch out for', items: blend.watchOuts },
                  ].map(({ title, items }) => (
                    <div key={title}>
                      <strong>{title}</strong>
                      <ul className="mt-1">
                        {items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Page>
      )}

      {reports.map((report, i) => (
        <Page
          key={report.trait}
          number={i + (hasBlends ? 4 : 3)}
          total={total}
        >
          <TraitPage report={report} />
        </Page>
      ))}

      <Page number={total} total={total}>
        <h2 className="text-heading-lg">Reading your report</h2>
        <ul className="mt-6 list-disc space-y-3 pl-5">
          <li>
            Traits are tendencies, not limits. They describe what comes
            naturally, not what you are capable of.
          </li>
          <li>
            No score is good or bad. Both ends of every trait have strengths.
          </li>
          <li>
            Personality shifts with time and situation. This is how you
            described yourself on one day.
          </li>
          <li>
            This is not a diagnosis. Do not use it for hiring, medical or legal
            decisions.
          </li>
        </ul>
        <h2 className="mt-12 text-heading-lg">About the test</h2>
        <p className="mt-5">
          {hasNorms
            ? `The IPIP-NEO-120 (Johnson, 2014) measures the Big Five traits and 30 facets with 120 public domain questions. Percentiles come from ${NORM_SAMPLE_SIZE.toLocaleString('en-US')} people who answered the same questions online. They chose to take part, 72% live in the United States and half are 21 or younger, so they do not stand for everyone.`
            : 'This result comes from an earlier version of the test, which used 120 public domain questions but not the published set. It has no comparison group.'}
        </p>
        <p className="mt-4">
          Questions: International Personality Item Pool, ipip.ori.org.
          {hasNorms && ' Comparison data: osf.io/tbmh5.'}
        </p>
      </Page>
    </>
  );
}

function TraitPage({ report }: { report: InterpretationReport }) {
  const { score } = report;
  const { bg, soft } = TRAIT_STYLES[report.trait];
  const insights = getTraitInsights(report.trait, score.range);
  const lists = [
    { title: 'Strengths', items: insights.strengths },
    { title: 'Watch out for', items: insights.challenges },
    { title: 'Ideas for growth', items: insights.growthTips },
  ];

  return (
    <>
      <div className={`rounded-md p-6 ${soft}`}>
        <div className="flex items-baseline justify-between">
          <h2 className="text-heading-lg">{report.traitLabel}</h2>
          <strong>{formatScore(score)}</strong>
        </div>
        <p className="mt-2 text-body-sm">
          {score.percentile !== null && (
            <strong>{describePercentile(score.percentile)}. </strong>
          )}
          {report.traitInterpretation}
        </p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-5">
        {report.facets.map((facet) => (
          <div key={facet.facet}>
            <div className="flex items-baseline justify-between text-body-sm">
              <strong>{facet.facetLabel}</strong>
              <span className="text-caption font-normal text-muted">
                {getScoreRangeLabel(facet.score.range)},{' '}
                {formatScore(facet.score)}
              </span>
            </div>
            <div className="my-3">
              <ScoreTrack score={facet.score} color={bg} size="sm" />
            </div>
            <p className="text-[13px] leading-normal">{facet.interpretation}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 grid grid-cols-3 gap-6 border-t border-hairline pt-5">
        {lists.map(({ title, items }) => (
          <div key={title}>
            <h3 className="text-body">{title}</h3>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-normal">
              {items.slice(0, 3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

function Page({
  number,
  total,
  children,
}: {
  number: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <div
      data-pdf-page
      className="relative overflow-hidden bg-canvas px-14 pt-12"
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}
    >
      {children}
      <p className="absolute inset-x-14 bottom-7 flex justify-between text-[13px] text-muted">
        <span>Big Five personality report</span>
        <span>
          {number} / {total}
        </span>
      </p>
    </div>
  );
}
