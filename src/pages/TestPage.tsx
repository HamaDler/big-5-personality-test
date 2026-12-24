import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Notice from '../components/Notice';
import { useTest } from '../context/TestContext';
import { questions } from '../data/questions';
import { AGE_BAND_LABELS, SEX_LABELS } from '../lib/format';
import { hasOutdatedSession } from '../lib/storage';
import {
  LIKERT_SCALE,
  LikertValue,
  NormAgeBand,
  NormGroup,
  NormSex,
  TestSession,
} from '../types';

/** Long enough to see the choice register, short enough not to wait. */
const ADVANCE_DELAY_MS = 220;
const SECONDS_PER_QUESTION = 7;

export default function TestPage() {
  const { state, startTest } = useTest();
  const index = state.session?.currentQuestionIndex;

  // The path stays /test between questions, so ScrollToTop does not run. On
  // small screens the next question would otherwise start out of view.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [index]);

  if (!state.session) return <Intro onStart={startTest} />;
  if (state.session.currentQuestionIndex >= questions.length) {
    return <Finish session={state.session} />;
  }
  return <Questionnaire session={state.session} />;
}

function Intro({ onStart }: { onStart: (group: NormGroup) => void }) {
  const [sex, setSex] = useState<NormSex>('any');
  const [ageBand, setAgeBand] = useState<NormAgeBand>('any');
  const [outdated] = useState(hasOutdatedSession);

  return (
    <div className="mx-auto max-w-reading animate-rise px-5 py-10 sm:py-16">
      <h1 className="text-heading-lg sm:text-display-md">Before you start</h1>
      <p className="mt-5 text-lead">
        You will see 120 short statements. Say how accurately each one describes
        you. It takes about 15 minutes, and you can stop and come back.
      </p>
      <ul className="mt-6 list-disc space-y-2 pl-5">
        <li>Answer as you are now, not as you would like to be.</li>
        <li>
          Compare yourself with people you know of the same sex and about your
          age.
        </li>
        <li>Go with your first reaction. There are no right answers.</li>
      </ul>

      {outdated && (
        <div className="mt-8">
          <Notice title="Your earlier test needs a fresh start">
            We replaced the questions with the published version, so answers to
            the old ones no longer apply.
          </Notice>
        </div>
      )}

      <section className="mt-10 rounded-lg bg-lavender p-7 sm:p-10">
        <h2 className="text-heading-md">Who should we compare you with?</h2>
        <p className="mt-2">
          Your scores show where you stand among people like you. Both answers
          are optional and stay on this device.
        </p>
        <PillGroup
          legend="Sex"
          options={SEX_LABELS}
          order={['female', 'male', 'any']}
          value={sex}
          onChange={setSex}
        />
        <PillGroup
          legend="Age"
          options={AGE_BAND_LABELS}
          order={['under21', '21to40', '41to60', 'over60', 'any']}
          value={ageBand}
          onChange={setAgeBand}
        />
      </section>

      <button
        type="button"
        className="btn-primary mt-10 w-full sm:w-auto"
        onClick={() => onStart({ sex, ageBand })}
      >
        Start the test
      </button>
    </div>
  );
}

interface PillGroupProps<T extends string> {
  legend: string;
  options: Record<T, string>;
  order: T[];
  value: T;
  onChange: (value: T) => void;
}

function PillGroup<T extends string>({
  legend,
  options,
  order,
  value,
  onChange,
}: PillGroupProps<T>) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {order.map((option) => (
          <label key={option} className="cursor-pointer">
            <input
              type="radio"
              name={legend}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span className="flex min-h-[44px] items-center rounded-full bg-canvas px-5 font-semibold peer-checked:bg-primary peer-checked:text-white peer-focus-visible:shadow-focus">
              {options[option]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Questionnaire({ session }: { session: TestSession }) {
  const { answerQuestion, goToQuestion } = useTest();
  const timer = useRef<number>();

  const index = session.currentQuestionIndex;
  const question = questions[index];
  const answer = session.responses.find(
    (r) => r.questionId === question.id,
  )?.value;
  const minutesLeft = Math.ceil(
    ((questions.length - session.responses.length) * SECONDS_PER_QUESTION) / 60,
  );

  const goTo = useCallback(
    (next: number) => {
      window.clearTimeout(timer.current);
      goToQuestion(next);
    },
    [goToQuestion],
  );

  const choose = useCallback(
    (value: LikertValue) => {
      window.clearTimeout(timer.current);
      answerQuestion(question.id, value);
      timer.current = window.setTimeout(
        () => goToQuestion(index + 1),
        ADVANCE_DELAY_MS,
      );
    },
    [answerQuestion, goToQuestion, question.id, index],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input, select')) {
        return;
      }
      if (/^[1-5]$/.test(e.key)) choose(Number(e.key) as LikertValue);
      if (e.key === 'ArrowLeft' && index > 0) goTo(index - 1);
      if (e.key === 'ArrowRight' && answer) goTo(index + 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choose, goTo, index, answer]);

  return (
    <div className="container-content flex min-h-[calc(100vh-5rem)] flex-col pb-10 pt-4">
      <div className="flex items-baseline justify-between gap-4 text-body-sm">
        <span className="font-semibold">
          Question {index + 1} of {questions.length}
        </span>
        <span className="text-muted">About {minutesLeft} min left</span>
      </div>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={session.responses.length}
        className="mt-3 h-2 overflow-hidden rounded-full bg-canvas-soft"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{
            width: `${(session.responses.length / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="flex flex-1 flex-col justify-center py-10">
        <div aria-live="polite" className="flex min-h-[8rem] items-end justify-center sm:min-h-[10rem]">
          <h1
            key={question.id}
            className="max-w-3xl animate-rise text-center text-heading-lg md:text-display-md"
          >
            {question.text}
          </h1>
        </div>
        <p id="scale-hint" className="mt-5 text-center text-muted">
          How accurately does this describe you?
        </p>

        <div
          role="group"
          aria-describedby="scale-hint"
          className="mt-8 grid gap-2.5 md:grid-cols-5 md:gap-4"
        >
          {LIKERT_SCALE.map(({ value, label }) => {
            const selected = answer === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => choose(value)}
                className={`flex min-h-[56px] items-center gap-4 rounded-md px-5 py-3 text-left font-semibold transition-transform duration-150 active:scale-[0.97] md:min-h-[128px] md:flex-col md:justify-center md:gap-3 md:text-center ${
                  selected
                    ? 'bg-primary text-white'
                    : 'bg-primary-soft hover:shadow-[inset_0_0_0_2px_#1868db]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-caption ${
                    selected ? 'bg-white text-primary' : 'bg-canvas'
                  }`}
                >
                  {value}
                </span>
                {label}
              </button>
            );
          })}
        </div>
        <p className="mt-6 hidden text-center text-body-sm text-muted md:block">
          Press 1 to 5 to answer, and the left arrow to go back.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          className="btn-secondary"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          Back
        </button>
        <Link to="/" className="flex min-h-[44px] items-center text-body-sm text-muted hover:underline">
          Save and exit
        </Link>
        <button
          type="button"
          className="btn-secondary"
          disabled={!answer}
          onClick={() => goTo(index + 1)}
        >
          Next
          <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function Finish({ session }: { session: TestSession }) {
  const { submitTest, goToQuestion } = useTest();
  const navigate = useNavigate();

  const answered = new Set(session.responses.map((r) => r.questionId));
  const firstMissing = questions.findIndex((q) => !answered.has(q.id));
  const missing = questions.length - answered.size;

  return (
    <div className="mx-auto flex max-w-reading animate-rise flex-col items-center px-5 py-20 text-center sm:py-28">
      <h1 className="text-heading-lg sm:text-display-md">
        {missing === 0 ? 'That was the last one' : 'Almost there'}
      </h1>
      <p className="mt-5 text-lead">
        {missing === 0
          ? 'All 120 answers are in. You can still go back and change any of them.'
          : `${missing} ${missing === 1 ? 'question has' : 'questions have'} no answer yet.`}
      </p>
      <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        {missing === 0 ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (submitTest(session)) navigate('/results');
            }}
          >
            See my results
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            onClick={() => goToQuestion(firstMissing)}
          >
            Answer the rest
          </button>
        )}
        <button
          type="button"
          className="btn-secondary"
          onClick={() => goToQuestion(questions.length - 1)}
        >
          Go back
        </button>
      </div>
    </div>
  );
}
