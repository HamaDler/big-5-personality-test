/**
 * Development panel: fill in the test with one click to check results, charts
 * and the PDF. Only imported when import.meta.env.DEV is true (see App.tsx).
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import { questions } from '../data/questions';
import { AGE_BAND_LABELS, SEX_LABELS } from '../lib/format';
import { NormAgeBand, NormSex, TestResults } from '../types';
import { saveResults } from '../lib/storage';
import {
  createPrefilledSession,
  createV1Result,
  PROFILE_OPTIONS,
  ProfileId,
} from './prefill';

const LEFT_BLANK = 2;

export default function DevTools() {
  const { loadTest, submitTest, deleteAllData } = useTest();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<ProfileId>('random');
  const [sex, setSex] = useState<NormSex>('any');
  const [ageBand, setAgeBand] = useState<NormAgeBand>('any');

  const create = () => createPrefilledSession(profile, { sex, ageBand });

  const showResults = () => {
    submitTest(create());
    setOpen(false);
    navigate('/results');
  };

  const fillAlmostAll = () => {
    const session = create();
    loadTest({
      ...session,
      responses: session.responses.slice(0, -LEFT_BLANK),
      currentQuestionIndex: questions.length - LEFT_BLANK,
    });
    setOpen(false);
    navigate('/test');
  };

  const showOldResult = () => {
    saveResults(createV1Result() as TestResults);
    // Reload, so the result goes through the same upgrade as a real one.
    window.location.assign('/results');
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-50 rounded-full bg-charcoal px-4 py-2 text-caption text-white"
      >
        Dev: prefill
      </button>
    );
  }

  const button =
    'w-full rounded-full px-4 py-2 text-caption active:scale-[0.97]';

  return (
    <section
      aria-label="Development tools"
      className="fixed bottom-4 left-4 z-50 w-64 space-y-3 rounded-md bg-charcoal p-5 text-body-sm text-white"
    >
      <div className="flex items-center justify-between">
        <strong>Prefill answers</strong>
        <button type="button" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>
      <Select
        label="Profile"
        value={profile}
        options={PROFILE_OPTIONS.map((p) => [p.id, p.label])}
        onChange={(v) => setProfile(v as ProfileId)}
      />
      <Select
        label="Sex"
        value={sex}
        options={Object.entries(SEX_LABELS)}
        onChange={(v) => setSex(v as NormSex)}
      />
      <Select
        label="Age"
        value={ageBand}
        options={Object.entries(AGE_BAND_LABELS)}
        onChange={(v) => setAgeBand(v as NormAgeBand)}
      />
      <button
        type="button"
        onClick={showResults}
        className={`${button} bg-primary`}
      >
        Fill and see results
      </button>
      <button
        type="button"
        onClick={fillAlmostAll}
        className={`${button} bg-charcoal-overlay`}
      >
        Fill all but the last {LEFT_BLANK}
      </button>
      <button
        type="button"
        onClick={showOldResult}
        className={`${button} bg-charcoal-overlay`}
      >
        Show an old (v1) result
      </button>
      <button
        type="button"
        onClick={() => {
          deleteAllData();
          navigate('/');
        }}
        className={`${button} bg-charcoal-overlay`}
      >
        Clear saved data
      </button>
    </section>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-40 rounded-sm bg-charcoal-overlay px-3 py-1.5"
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
