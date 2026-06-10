export type Phase = 'setup' | 'spin' | 'play' | 'results';

export interface Settings {
  p1Name: string;
  p2Name: string;
  rangeMin: number;
  rangeMax: number;
  rounds: number;
  timerSeconds: number;
  avoidRepeats: boolean;
}

export interface PlayerStats {
  score: number;
  totalIncorrect: number;
}

export interface GameState {
  phase: Phase;
  settings: Settings;
  p1: PlayerStats;
  p2: PlayerStats;
  /** false = Player 1 is describing (P1 always describes first). */
  isP1Guesser: boolean;
  /** 0-based round counter; a round = both players have described once. */
  roundIndex: number;
  /** 0 = first half of the round, 1 = second half. */
  halfTurn: 0 | 1;
  currentNumber: number | null;
  seenNumbers: number[];
  guessesThisRound: number;
}

export type Action =
  | { type: 'START_MATCH'; settings: Settings }
  | { type: 'SPIN'; number: number; resetSeen: boolean }
  | { type: 'LOCK_IN' }
  | { type: 'INCORRECT_GUESS' }
  | { type: 'FINISH_ROUND'; correct: boolean }
  | { type: 'PLAY_AGAIN' }
  | { type: 'TO_SETUP' };

export const DEFAULT_SETTINGS: Settings = {
  p1Name: '',
  p2Name: '',
  rangeMin: 1,
  rangeMax: 10,
  rounds: 5,
  timerSeconds: 180,
  avoidRepeats: false,
};
