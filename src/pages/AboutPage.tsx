import { useState } from 'react';
import Dialog from '../components/Dialog';
import { useTest } from '../context/TestContext';
import { NORM_SAMPLE_SIZE } from '../lib/norms';
import { TRAIT_STYLES } from '../lib/traitStyles';
import { BIG_FIVE_TRAITS, BigFiveTrait, TRAIT_LABELS } from '../types';

const SAMPLE_SIZE = NORM_SAMPLE_SIZE.toLocaleString('en-US');

const TRAIT_DESCRIPTIONS: Record<BigFiveTrait, string> = {
  openness:
    'Imagination, curiosity and a taste for variety. People who score high tend to seek out new ideas; people who score low tend to prefer what is familiar and proven.',
  conscientiousness:
    'Organization, reliability and self-discipline. People who score high tend to plan and persist; people who score low tend to be flexible and spontaneous.',
  extraversion:
    'Sociability, assertiveness and energy. People who score high tend to seek company and excitement; people who score low tend to prefer quieter settings.',
  agreeableness:
    'Trust, kindness and cooperation. People who score high tend to put harmony first; people who score low tend to be direct and competitive.',
  neuroticism:
    'Calm and resilience under stress. People who score high tend to stay even-tempered; people who score low tend to feel emotions more strongly. Researchers usually report the reverse and call it neuroticism.',
};

const REFERENCES = [
  {
    title: 'Johnson, J. A. (2014)',
    text: 'Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. Journal of Research in Personality, 51, 78-89.',
    url: 'https://doi.org/10.1016/j.jrp.2014.05.003',
    link: 'Read the paper',
  },
  {
    title: "Johnson's IPIP-NEO data repository",
    text: 'The public answers our comparison groups are computed from.',
    url: 'https://osf.io/tbmh5/',
    link: 'Open the repository',
  },
  {
    title: 'International Personality Item Pool',
    text: 'The public domain source of the questions and their scoring key.',
    url: 'https://ipip.ori.org/30FacetNEO-PI-RItems.htm',
    link: 'See the questions',
  },
  {
    title: 'Costa, P. T., & McCrae, R. R. (1992)',
    text: 'Revised NEO Personality Inventory (NEO-PI-R) professional manual. The commercial test whose 30 facets the IPIP-NEO mirrors.',
  },
];

export default function AboutPage() {
  const { deleteAllData } = useTest();
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="animate-rise">
      <header className="container-content pb-14 pt-10 sm:pt-16">
        <h1 className="max-w-4xl text-display-md lg:text-display-lg">
          How the test works
        </h1>
        <p className="mt-6 max-w-reading text-lead">
          This is the IPIP-NEO-120, a public domain questionnaire that
          psychologists use to measure the Big Five personality traits and the
          30 narrower facets behind them.
        </p>
      </header>

      <section className="container-content">
        <h2 className="text-heading-lg">The five traits</h2>
        <dl className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BIG_FIVE_TRAITS.map((trait) => (
            <div
              key={trait}
              className={`rounded-md p-7 ${TRAIT_STYLES[trait].soft}`}
            >
              <dt className="flex items-center gap-3 font-display text-heading-md">
                <span
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 flex-shrink-0 rounded-full ${TRAIT_STYLES[trait].bg}`}
                />
                {TRAIT_LABELS[trait]}
              </dt>
              <dd className="mt-3">{TRAIT_DESCRIPTIONS[trait]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-content grid gap-x-16 gap-y-12 pt-20 lg:grid-cols-2">
        <div>
          <h2 className="text-heading-lg">How you are scored</h2>
          <ol className="mt-6 list-decimal space-y-4 pl-5 marker:font-bold">
            <li>
              Each facet has 4 questions and each trait has 24. Questions worded
              the opposite way are flipped before adding up.
            </li>
            <li>
              Your totals are compared with {SAMPLE_SIZE} people who took the
              same questions online. That gives a percentile: at the 70th, you
              scored higher than 70 in 100 people.
            </li>
            <li>
              The lowest 30% counts as lower, the middle 40% as middle and the
              highest 30% as higher.
            </li>
            <li>
              Each score has a likely range. Four times out of five, your true
              score should fall inside it.
            </li>
          </ol>
        </div>
        <div>
          <h2 className="text-heading-lg">What it cannot tell you</h2>
          <ul className="mt-6 list-disc space-y-4 pl-5">
            <li>
              It is not a diagnosis, and it should not be used for hiring,
              medical or legal decisions.
            </li>
            <li>
              The comparison group chose to take a personality test online. Most
              live in the United States (72%) and half are 21 or younger, so
              they do not stand for everyone.
            </li>
            <li>
              Results rest on how you see yourself today. Mood, culture and
              wishful thinking all play a part.
            </li>
            <li>
              Traits are tendencies. People act differently across situations,
              and personality shifts over a lifetime. No score is good or bad.
            </li>
          </ul>
        </div>
      </section>

      <section className="container-content pt-20">
        <div className="tile bg-lavender">
          <h2 className="text-heading-lg">Your privacy</h2>
          <p className="mt-4 max-w-reading text-lead">
            Your answers, results, sex and age are stored only in this browser
            and are never sent anywhere. The site counts page views anonymously
            to see how many people visit.
          </p>
          {deleted ? (
            <p role="status" className="mt-8 font-semibold">
              Your data has been deleted.
            </p>
          ) : (
            <button
              type="button"
              className="btn-secondary mt-8"
              onClick={() => setConfirming(true)}
            >
              Delete my data
            </button>
          )}
        </div>
      </section>

      <section className="container-content pt-20">
        <h2 className="text-heading-lg">Sources</h2>
        <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
          {REFERENCES.map(({ title, text, url, link }) => (
            <li
              key={title}
              className="flex flex-col justify-between gap-x-10 gap-y-3 py-6 md:flex-row"
            >
              <div className="max-w-reading">
                <h3 className="text-body-lg">{title}</h3>
                <p className="mt-1">{text}</p>
              </div>
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-arrow flex-shrink-0 self-start"
                >
                  {link}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      {confirming && (
        <Dialog title="Delete your data?" onClose={() => setConfirming(false)}>
          <p>
            This removes your results and any unfinished test from this browser.
            It cannot be undone.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-dark flex-1"
              onClick={() => {
                deleteAllData();
                setConfirming(false);
                setDeleted(true);
              }}
            >
              Delete my data
            </button>
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={() => setConfirming(false)}
            >
              Keep it
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
