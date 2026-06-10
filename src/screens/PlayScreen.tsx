import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { colors, font, radius, sp } from '../theme';
import { useGame } from '../state/GameContext';
import { describerName } from '../game/logic';
import TopBar from '../components/TopBar';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import TimerRing from '../components/TimerRing';
import PressableScale from '../components/PressableScale';
import * as sounds from '../audio/sounds';
import * as haptics from '../feedback/haptics';

export default function PlayScreen() {
  useKeepAwake();
  const { state, dispatch } = useGame();
  const insets = useSafeAreaInsets();

  const total = Math.max(1, state.settings.timerSeconds);
  const [secondsLeft, setSecondsLeft] = useState(total);
  const [timedOut, setTimedOut] = useState(false);
  const [numberHidden, setNumberHidden] = useState(false);

  const endsAtRef = useRef(Date.now() + total * 1000);
  const lastSecondRef = useRef(total);
  const finishedRef = useRef(false);

  const wrongShake = useSharedValue(0);
  const wrongPop = useSharedValue(1);

  const finishRound = useCallback(
    (correct: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      dispatch({ type: 'FINISH_ROUND', correct });
    },
    [dispatch],
  );

  // Wall-clock countdown: immune to interval drift.
  useEffect(() => {
    const id = setInterval(() => {
      if (finishedRef.current) return;
      const remainMs = endsAtRef.current - Date.now();
      const s = Math.max(0, Math.ceil(remainMs / 1000));
      if (s !== lastSecondRef.current) {
        lastSecondRef.current = s;
        setSecondsLeft(s);
        if (s <= 10 && s > 0) {
          sounds.play('beep');
          haptics.tap();
        }
      }
      if (remainMs <= 0 && !finishedRef.current) {
        clearInterval(id);
        setTimedOut(true);
        sounds.play('timesup');
        haptics.failure();
        setTimeout(() => finishRound(false), 1300);
      }
    }, 200);
    return () => clearInterval(id);
  }, [finishRound]);

  const onCorrect = () => {
    if (timedOut) return;
    sounds.play('correct');
    haptics.success();
    finishRound(true);
  };

  const onWrong = () => {
    if (timedOut) return;
    sounds.play('wrong');
    haptics.warning();
    dispatch({ type: 'INCORRECT_GUESS' });
    wrongShake.value = withSequence(
      withTiming(-7, { duration: 45 }),
      withTiming(7, { duration: 45 }),
      withTiming(-4, { duration: 40 }),
      withTiming(0, { duration: 40 }),
    );
    wrongPop.value = withSequence(
      withTiming(1.25, { duration: 90 }),
      withSpring(1, { damping: 10, stiffness: 260 }),
    );
  };

  const onGiveUp = () => {
    if (timedOut) return;
    sounds.play('timesup');
    haptics.failure();
    finishRound(false);
  };

  const wrongStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: wrongShake.value }, { scale: wrongPop.value }],
  }));

  const describer = describerName(state);
  const num = state.currentNumber;
  const numStr = num === null ? '—' : String(num);
  const numberFontSize = numStr.length <= 2 ? 92 : numStr.length === 3 ? 76 : 60;

  return (
    <View style={styles.flex}>
      <TopBar />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + sp(6) }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>
          <Text style={styles.eyebrowName}>{describer.toUpperCase()}</Text> IS DESCRIBING
        </Text>

        {/* Secret number — describer's eyes only */}
        <GlassCard style={styles.numberCard} padded={false}>
          <View style={styles.numberInner}>
            <View style={styles.numberHeader}>
              <Text style={styles.numberLabel}>THE SECRET NUMBER</Text>
              <PressableScale
                haptic={false}
                onPress={() => {
                  haptics.select();
                  setNumberHidden((h) => !h);
                }}
                style={styles.eyeBtn}
                accessibilityLabel={numberHidden ? 'Reveal number' : 'Hide number'}
              >
                <Ionicons
                  name={numberHidden ? 'eye-outline' : 'eye-off-outline'}
                  size={16}
                  color={colors.textDim}
                />
              </PressableScale>
            </View>
            {numberHidden ? (
              <Text style={styles.numberHiddenDots}>• • •</Text>
            ) : (
              <Text
                style={[styles.numberText, { fontSize: numberFontSize }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {numStr}
              </Text>
            )}
            <Text style={styles.numberCaption}>
              {numberHidden ? 'hidden — tap the eye to peek' : `${describer}'s eyes only`}
            </Text>
          </View>
        </GlassCard>

        <View style={styles.ringWrap}>
          <TimerRing secondsLeft={secondsLeft} totalSeconds={total} />
        </View>

        <Animated.View style={[styles.wrongChip, wrongStyle]}>
          <Ionicons name="close-circle" size={15} color={colors.coral} />
          <Text style={styles.wrongText}>
            {state.guessesThisRound} wrong {state.guessesThisRound === 1 ? 'guess' : 'guesses'}
          </Text>
        </Animated.View>

        <View style={styles.actions}>
          <GradientButton label="They got it!" variant="mint" size="lg" onPress={onCorrect} />
          <GradientButton label="Wrong guess" variant="danger-ghost" size="md" onPress={onWrong} />
          <GradientButton label="They give up" variant="ghost" size="sm" onPress={onGiveUp} />
        </View>
      </ScrollView>

      {/* Time's up flash */}
      {timedOut && (
        <Animated.View entering={FadeIn.duration(180)} style={styles.timeoutOverlay}>
          <Animated.View entering={ZoomIn.springify().damping(11)}>
            <Text style={styles.timeoutText}>TIME'S UP!</Text>
            <Text style={styles.timeoutSub}>The number stays a mystery…</Text>
          </Animated.View>
        </Animated.View>
      )}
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
    paddingHorizontal: sp(6),
    paddingTop: sp(4),
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  eyebrow: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 12,
    letterSpacing: 2.6,
    textAlign: 'center',
    marginBottom: sp(4),
  },
  eyebrowName: {
    color: colors.cyan,
    fontFamily: font.semibold,
  },
  numberCard: {
    marginBottom: sp(5),
  },
  numberInner: {
    paddingVertical: sp(4),
    paddingHorizontal: sp(5),
    alignItems: 'center',
  },
  numberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
  },
  numberLabel: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 10,
    letterSpacing: 2.4,
  },
  eyeBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: '#F2FBFF',
    fontFamily: font.bold,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(62, 230, 255, 0.55)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 26,
    marginVertical: sp(1),
  },
  numberHiddenDots: {
    color: colors.textFaint,
    fontFamily: font.bold,
    fontSize: 46,
    marginVertical: sp(4),
  },
  numberCaption: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 12,
  },
  ringWrap: {
    alignItems: 'center',
    marginBottom: sp(4),
  },
  wrongChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: sp(1.5),
    paddingHorizontal: sp(3.5),
    paddingVertical: sp(1.5),
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 93, 115, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 93, 115, 0.35)',
    marginBottom: sp(5),
  },
  wrongText: {
    color: colors.coral,
    fontFamily: font.semibold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    gap: sp(2.5),
  },
  timeoutOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 7, 15, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeoutText: {
    color: colors.coral,
    fontFamily: font.bold,
    fontSize: 44,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 93, 115, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 26,
  },
  timeoutSub: {
    color: colors.textDim,
    fontFamily: font.regular,
    fontSize: 15,
    textAlign: 'center',
    marginTop: sp(2),
  },
});
