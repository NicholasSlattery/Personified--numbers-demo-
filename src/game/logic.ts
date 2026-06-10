// Game rules, ported 1:1 from the original web version (legacy-web/script.js).
import { Action, GameState, PlayerStats, Settings } from './types';

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Pick the next secret number. With "avoid repeats" on, numbers already seen
 * this match are excluded; once the range is exhausted the seen list resets
 * (same behavior as the web game).
 */
export function pickNumber(
  settings: Settings,
  seen: number[],
): { number: number; resetSeen: boolean } {
  const { rangeMin, rangeMax, avoidRepeats } = settings;
  if (!avoidRepeats) return { number: randomInt(rangeMin, rangeMax), resetSeen: false };

  const available: number[] = [];
  for (let n = rangeMin; n <= rangeMax; n++) {
    if (!seen.includes(n)) available.push(n);
  }
  if (available.length === 0) {
    return { number: randomInt(rangeMin, rangeMax), resetSeen: true };
  }
  return { number: available[Math.floor(Math.random() * available.length)], resetSeen: false };
}

export interface Verdict {
  winner: 'p1' | 'p2' | null;
  /** How the match was decided. null = dead tie -> sudden death. */
  decidedBy: 'score' | 'fewerMisses' | null;
}

/** Winner = higher score; tie broken by fewer total incorrect guesses. */
export function computeVerdict(p1: PlayerStats, p2: PlayerStats): Verdict {
  if (p1.score !== p2.score) {
    return { winner: p1.score > p2.score ? 'p1' : 'p2', decidedBy: 'score' };
  }
  if (p1.totalIncorrect !== p2.totalIncorrect) {
    return { winner: p1.totalIncorrect < p2.totalIncorrect ? 'p1' : 'p2', decidedBy: 'fewerMisses' };
  }
  return { winner: null, decidedBy: null };
}

export const describerName = (s: GameState) =>
  s.isP1Guesser ? s.settings.p2Name : s.settings.p1Name;

export const guesserName = (s: GameState) =>
  s.isP1Guesser ? s.settings.p1Name : s.settings.p2Name;

export function formatMMSS(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const freshMatch = (settings: Settings): GameState => ({
  phase: 'spin',
  settings,
  p1: { score: 0, totalIncorrect: 0 },
  p2: { score: 0, totalIncorrect: 0 },
  isP1Guesser: false, // P1 describes first
  roundIndex: 0,
  halfTurn: 0,
  currentNumber: null,
  seenNumbers: [],
  guessesThisRound: 0,
});

export const initialState: GameState = {
  ...freshMatch({
    p1Name: '',
    p2Name: '',
    rangeMin: 1,
    rangeMax: 10,
    rounds: 5,
    timerSeconds: 180,
    avoidRepeats: false,
  }),
  phase: 'setup',
};

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_MATCH':
      return freshMatch(action.settings);

    case 'SPIN':
      return {
        ...state,
        currentNumber: action.number,
        seenNumbers: action.resetSeen ? [action.number] : [...state.seenNumbers, action.number],
      };

    case 'LOCK_IN':
      if (state.currentNumber === null) return state;
      return { ...state, phase: 'play', guessesThisRound: 0 };

    case 'INCORRECT_GUESS':
      return { ...state, guessesThisRound: state.guessesThisRound + 1 };

    case 'FINISH_ROUND': {
      const guesserKey = state.isP1Guesser ? 'p1' : 'p2';
      const guesser = state[guesserKey];
      const updated: PlayerStats = {
        score: guesser.score + (action.correct ? 1 : 0),
        totalIncorrect: guesser.totalIncorrect + state.guessesThisRound,
      };

      const halfTurn = ((state.halfTurn + 1) % 2) as 0 | 1;
      const roundIndex = halfTurn === 0 ? state.roundIndex + 1 : state.roundIndex;
      const matchOver = roundIndex >= state.settings.rounds;

      return {
        ...state,
        [guesserKey]: updated,
        isP1Guesser: !state.isP1Guesser,
        halfTurn,
        roundIndex,
        currentNumber: null,
        guessesThisRound: 0,
        phase: matchOver ? 'results' : 'spin',
      };
    }

    case 'PLAY_AGAIN':
      return freshMatch(state.settings);

    case 'TO_SETUP':
      return { ...initialState, settings: state.settings, phase: 'setup' };

    default:
      return state;
  }
}
