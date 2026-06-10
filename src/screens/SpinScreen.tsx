import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, sp } from '../theme';
import { useGame } from '../state/GameContext';
import { describerName, guesserName, pickNumber } from '../game/logic';
import TopBar from '../components/TopBar';
import SlotReel, { SlotReelHandle } from '../components/SlotReel';
import GradientButton from '../components/GradientButton';
import * as sounds from '../audio/sounds';
import * as haptics from '../feedback/haptics';

export default function SpinScreen() {
  const { state, dispatch } = useGame();
  const insets = useSafeAreaInsets();
  const reelRef = useRef<SlotReelHandle>(null);

  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState(false);

  const { settings, roundIndex } = state;
  const describer = describerName(state);
  const guesser = guesserName(state);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setLanded(false);
    const { number, resetSeen } = pickNumber(settings, state.seenNumbers);
    dispatch({ type: 'SPIN', number, resetSeen });
    reelRef.current?.spin(number);
  };

  const lockIn = () => {
    if (!landed || state.currentNumber === null) return;
    sounds.play('lock');
    haptics.thud();
    dispatch({ type: 'LOCK_IN' });
  };

  return (
    <View style={styles.flex}>
      <TopBar />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + sp(8) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>
            ROUND {Math.min(roundIndex + 1, settings.rounds)} OF {settings.rounds}
          </Text>
          <Text style={styles.title}>
            <Text style={styles.titleName}>{describer}</Text>, spin your number
          </Text>
          <View style={styles.peekRow}>
            <Ionicons name="eye-off-outline" size={14} color={colors.amber} />
            <Text style={styles.peekText}>{guesser} — no peeking!</Text>
          </View>
        </View>

        <SlotReel
          ref={reelRef}
          min={settings.rangeMin}
          max={settings.rangeMax}
          onSettled={() => {
            setSpinning(false);
            setLanded(true);
          }}
        />

        <View style={styles.actions}>
          {landed ? (
            <>
              <GradientButton label="Lock it in" variant="mint" size="lg" onPress={lockIn} />
              <GradientButton
                label="Spin again"
                variant="ghost"
                size="md"
                onPress={spin}
                disabled={spinning}
              />
              <Text style={styles.hint}>Hate its vibe? Respin before you lock in.</Text>
            </>
          ) : (
            <>
              <GradientButton
                label={spinning ? 'Spinning…' : 'Spin'}
                size="lg"
                onPress={spin}
                disabled={spinning}
              />
              <Text style={styles.hint}>
                {spinning ? 'Fate is deciding…' : 'Your secret number awaits.'}
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: sp(6),
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: sp(6),
    marginBottom: sp(8),
  },
  eyebrow: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 11,
    letterSpacing: 3,
    marginBottom: sp(2.5),
  },
  title: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 26,
    textAlign: 'center',
    lineHeight: 34,
  },
  titleName: {
    color: colors.cyan,
    textShadowColor: 'rgba(62, 230, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  peekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp(1.5),
    marginTop: sp(2.5),
    paddingHorizontal: sp(3.5),
    paddingVertical: sp(1.5),
    borderRadius: 999,
    backgroundColor: 'rgba(255, 194, 75, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 75, 0.35)',
  },
  peekText: {
    color: colors.amber,
    fontFamily: font.medium,
    fontSize: 13,
  },
  actions: {
    paddingHorizontal: sp(6),
    marginTop: sp(9),
    gap: sp(3),
  },
  hint: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 13,
    textAlign: 'center',
    marginTop: sp(1),
  },
});
