import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialState, reducer } from '../game/logic';
import { Action, GameState, Settings } from '../game/types';

const SETTINGS_KEY = 'personified.settings.v1';

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<Action>;
  /** Last-used settings, loaded from storage; used to prefill the setup form. */
  savedSettings: Settings | null;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [savedSettings, setSavedSettings] = React.useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((raw) => {
        if (raw) setSavedSettings({ ...initialState.settings, ...JSON.parse(raw) });
      })
      .catch(() => {});
  }, []);

  // Persist settings whenever a match starts with them.
  useEffect(() => {
    if (state.phase !== 'setup') {
      AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)).catch(() => {});
    }
  }, [state.settings, state.phase]);

  return (
    <GameContext.Provider value={{ state, dispatch, savedSettings }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
