import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPrefilledSession, createV1Result, PROFILE_OPTIONS } from '../dev/prefill';
import { TestResults, TestSession } from '../types';
import { calculateAllScores, validateResponses } from './scoring';
import {
  clearAllData,
  hasOutdatedSession,
  loadResults,
  loadSession,
  saveResults,
  saveSession,
} from './storage';

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
});

const score = (session: TestSession) =>
  calculateAllScores(session.responses, session.id, session.normGroup);

describe('sessions', () => {
  it('come back as saved', () => {
    const session = createPrefilledSession('average');
    saveSession(session);
    expect(loadSession()).toEqual(session);
    expect(hasOutdatedSession()).toBe(false);
  });

  it('from the old questionnaire are not resumed', () => {
    const old: Partial<TestSession> = createPrefilledSession('average');
    delete old.version;
    saveSession(old as TestSession);
    expect(loadSession()).toBeNull();
    expect(hasOutdatedSession()).toBe(true);
  });

  it('survive corrupt storage', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    store.set('big5_current_session', '{oops');
    expect(loadSession()).toBeNull();
  });
});

describe('results', () => {
  it('come back as saved, and enter the history once', () => {
    const results = score(createPrefilledSession('leader'));
    saveResults(results);
    saveResults(results);
    expect(loadResults()).toEqual(results);
    expect(JSON.parse(store.get('big5_session_history')!)).toHaveLength(1);
  });

  it('from version 1 keep their scores and old ranges', () => {
    saveResults(createV1Result() as TestResults);
    const results = loadResults()!;
    expect(results.version).toBe(1);
    expect(results.quality).toBeNull();
    const [openness, , extraversion] = results.traits;
    expect(openness).toMatchObject({
      percentScore: 72,
      percentile: null,
      range: 'high',
    });
    expect(extraversion.range).toBe('low');
    expect(openness.facets[0].range).toBe('moderate');
  });

  it('can be deleted', () => {
    saveResults(score(createPrefilledSession('leader')));
    clearAllData();
    expect(store.size).toBe(0);
  });
});

describe('dev prefill', () => {
  it.each(PROFILE_OPTIONS)('$label answers every question', ({ id }) => {
    const session = createPrefilledSession(id);
    expect(validateResponses(session.responses).isValid).toBe(true);
    const { issues } = score(session).quality!;
    if (id === 'careless') {
      expect(issues).toEqual(expect.arrayContaining(['same_answer', 'fast']));
    } else if (id !== 'random') {
      expect(issues).toEqual([]);
    }
  });

  it('lands near the requested scores', () => {
    const traits = score(createPrefilledSession('creative')).traits;
    const range = (name: string) => traits.find((t) => t.trait === name)!.range;
    expect(range('openness')).toBe('high');
    expect(range('conscientiousness')).toBe('low');
    expect(range('neuroticism')).toBe('low');
  });
});
