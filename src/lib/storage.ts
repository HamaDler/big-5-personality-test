/**
 * Local storage
 *
 * Keeps the session in progress and completed results in the browser. Stored
 * data may come from an older version of the app, so everything read back is
 * checked or upgraded here.
 */

import { QUESTIONNAIRE_VERSION } from '../data/questions';
import {
  ScaleScore,
  ScoreRange,
  TestResults,
  TestSession,
  TraitScore,
} from '../types';

const STORAGE_KEYS = {
  CURRENT_SESSION: 'big5_current_session',
  COMPLETED_RESULTS: 'big5_completed_results',
  SESSION_HISTORY: 'big5_session_history',
} as const;

function read<T>(key: string): T | null {
  try {
    const data = localStorage.getItem(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch (error) {
    console.error(`Failed to read ${key}:`, error);
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save ${key}:`, error);
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to clear ${key}:`, error);
  }
}

/** Save the session in progress, so it can be resumed. */
export function saveSession(session: TestSession): void {
  write(STORAGE_KEYS.CURRENT_SESSION, session);
}

/**
 * Load the session in progress. Sessions from an older questionnaire are
 * ignored: their answers belong to different questions.
 */
export function loadSession(): TestSession | null {
  const session = read<TestSession>(STORAGE_KEYS.CURRENT_SESSION);
  return session?.version === QUESTIONNAIRE_VERSION ? session : null;
}

/** Whether a started session was left behind by an older questionnaire. */
export function hasOutdatedSession(): boolean {
  const session = read<TestSession>(STORAGE_KEYS.CURRENT_SESSION);
  return (
    session !== null &&
    session.version !== QUESTIONNAIRE_VERSION &&
    session.responses?.length > 0
  );
}

/** Clear the session in progress. */
export function clearSession(): void {
  remove(STORAGE_KEYS.CURRENT_SESSION);
}

/** Save completed results, and add them to the history once. */
export function saveResults(results: TestResults): void {
  write(STORAGE_KEYS.COMPLETED_RESULTS, results);
  const history =
    read<TestResults[]>(STORAGE_KEYS.SESSION_HISTORY)?.filter(
      (r) => r.sessionId !== results.sessionId,
    ) ?? [];
  write(STORAGE_KEYS.SESSION_HISTORY, [...history, results]);
}

/** Load the most recent results, upgrading older ones for display. */
export function loadResults(): TestResults | null {
  const results = read<TestResults>(STORAGE_KEYS.COMPLETED_RESULTS);
  if (!results?.traits) return null;
  return results.version ? results : upgradeV1Results(results);
}

/** Delete everything the app has stored. */
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(remove);
}

/**
 * Version 1 used different questions and had no norms, so its scores can only
 * be shown as they were: a position on the answer scale, with its old ranges.
 */
function upgradeV1Results(results: TestResults): TestResults {
  const range = (percent: number): ScoreRange =>
    percent <= 35 ? 'low' : percent <= 65 ? 'moderate' : 'high';
  const upgrade = <T extends ScaleScore>(score: T): T => ({
    ...score,
    percentile: null,
    interval: null,
    range: range(score.percentScore),
  });
  return {
    ...results,
    version: 1,
    normGroup: { sex: 'any', ageBand: 'any' },
    quality: null,
    traits: results.traits.map(
      (t): TraitScore => ({ ...upgrade(t), facets: t.facets.map(upgrade) }),
    ),
  };
}
