/**
 * Test state
 *
 * Holds the session in progress and the latest results, and keeps both in
 * localStorage so that nothing is lost on a refresh.
 */

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  LikertValue,
  NormGroup,
  QuestionResponse,
  TestResults,
  TestSession,
} from '../types';
import { questions, QUESTIONNAIRE_VERSION } from '../data/questions';
import { calculateAllScores, validateResponses } from '../lib/scoring';
import {
  clearAllData,
  clearSession,
  loadResults,
  loadSession,
  saveResults,
  saveSession,
} from '../lib/storage';

interface TestState {
  session: TestSession | null;
  results: TestResults | null;
}

type TestAction =
  | { type: 'START_TEST'; normGroup: NormGroup }
  | { type: 'RESUME_TEST'; session: TestSession }
  | { type: 'DISCARD_TEST' }
  | { type: 'ANSWER_QUESTION'; questionId: number; value: LikertValue }
  | { type: 'GO_TO_QUESTION'; index: number }
  | { type: 'COMPLETE_TEST'; results: TestResults }
  | { type: 'RESET_TEST' };

/** Restore whatever was saved, so a refresh changes nothing. */
function loadInitialState(): TestState {
  return { session: loadSession(), results: loadResults() };
}

function testReducer(state: TestState, action: TestAction): TestState {
  switch (action.type) {
    case 'START_TEST':
      return {
        ...state,
        session: {
          id: uuidv4(),
          version: QUESTIONNAIRE_VERSION,
          startedAt: Date.now(),
          currentQuestionIndex: 0,
          normGroup: action.normGroup,
          responses: [],
        },
      };

    case 'RESUME_TEST':
      return { ...state, session: action.session };

    case 'DISCARD_TEST':
      return { ...state, session: null };

    case 'ANSWER_QUESTION': {
      if (!state.session) return state;
      const response: QuestionResponse = {
        questionId: action.questionId,
        value: action.value,
        timestamp: Date.now(),
      };
      return {
        ...state,
        session: {
          ...state.session,
          responses: [
            ...state.session.responses.filter(
              (r) => r.questionId !== action.questionId,
            ),
            response,
          ],
        },
      };
    }

    case 'GO_TO_QUESTION':
      if (!state.session) return state;
      return {
        ...state,
        session: {
          ...state.session,
          // One past the last question is the "all done" screen.
          currentQuestionIndex: Math.max(
            0,
            Math.min(action.index, questions.length),
          ),
        },
      };

    case 'COMPLETE_TEST':
      return { session: null, results: action.results };

    case 'RESET_TEST':
      return { session: null, results: null };
  }
}

interface TestContextValue {
  state: TestState;
  /** Start an empty session, compared with the given group. */
  startTest: (normGroup: NormGroup) => void;
  /** Drop the session in progress. */
  discardTest: () => void;
  answerQuestion: (questionId: number, value: LikertValue) => void;
  goToQuestion: (index: number) => void;
  /** Replace the session in progress. */
  loadTest: (session: TestSession) => void;
  /** Score a complete session. Returns false if questions are missing. */
  submitTest: (session: TestSession) => boolean;
  /** Forget everything, including what is stored in the browser. */
  deleteAllData: () => void;
}

const TestContext = createContext<TestContextValue | null>(null);

export function TestProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(testReducer, null, loadInitialState);

  useEffect(() => {
    if (state.session) saveSession(state.session);
  }, [state.session]);

  const startTest = useCallback(
    (normGroup: NormGroup) => dispatch({ type: 'START_TEST', normGroup }),
    [],
  );

  const discardTest = useCallback(() => {
    clearSession();
    dispatch({ type: 'DISCARD_TEST' });
  }, []);

  const answerQuestion = useCallback(
    (questionId: number, value: LikertValue) =>
      dispatch({ type: 'ANSWER_QUESTION', questionId, value }),
    [],
  );

  const goToQuestion = useCallback(
    (index: number) => dispatch({ type: 'GO_TO_QUESTION', index }),
    [],
  );

  const loadTest = useCallback(
    (session: TestSession) => dispatch({ type: 'RESUME_TEST', session }),
    [],
  );

  const submitTest = useCallback((session: TestSession) => {
    if (!validateResponses(session.responses).isValid) return false;
    const results = calculateAllScores(
      session.responses,
      session.id,
      session.normGroup,
    );
    saveResults(results);
    clearSession();
    dispatch({ type: 'COMPLETE_TEST', results });
    return true;
  }, []);

  const deleteAllData = useCallback(() => {
    clearAllData();
    dispatch({ type: 'RESET_TEST' });
  }, []);

  const value = useMemo(
    () => ({
      state,
      startTest,
      discardTest,
      answerQuestion,
      goToQuestion,
      loadTest,
      submitTest,
      deleteAllData,
    }),
    [
      state,
      startTest,
      discardTest,
      answerQuestion,
      goToQuestion,
      loadTest,
      submitTest,
      deleteAllData,
    ],
  );

  return <TestContext.Provider value={value}>{children}</TestContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTest() {
  const context = useContext(TestContext);
  if (!context) {
    throw new Error('useTest must be used within a TestProvider');
  }
  return context;
}
