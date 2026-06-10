import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts,
} from '@expo-google-fonts/space-grotesk';
import { colors } from './src/theme';
import { GameProvider, useGame } from './src/state/GameContext';
import { initAudio } from './src/audio/sounds';
import AppBackground from './src/components/AppBackground';
import SetupScreen from './src/screens/SetupScreen';
import SpinScreen from './src/screens/SpinScreen';
import PlayScreen from './src/screens/PlayScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import { Phase } from './src/game/types';

const SCREENS: Record<Phase, React.ComponentType> = {
  setup: SetupScreen,
  spin: SpinScreen,
  play: PlayScreen,
  results: ResultsScreen,
};

function Root() {
  const { state } = useGame();
  const Screen = SCREENS[state.phase];

  return (
    <View style={styles.flex}>
      <AppBackground />
      <Animated.View
        key={state.phase}
        entering={FadeInDown.duration(320)}
        exiting={FadeOut.duration(140)}
        style={styles.flex}
      >
        <Screen />
      </Animated.View>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    initAudio();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {fontsLoaded ? (
        <GameProvider>
          <Root />
        </GameProvider>
      ) : (
        <View style={[styles.flex, { backgroundColor: colors.bg }]} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
