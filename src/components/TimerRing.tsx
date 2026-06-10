import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, font } from '../theme';
import { formatMMSS } from '../game/logic';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  secondsLeft: number;
  totalSeconds: number;
  size?: number;
}

/**
 * Circular countdown: ring drains and shifts mint -> amber -> coral,
 * pulsing on every second under 10.
 */
export default function TimerRing({ secondsLeft, totalSeconds, size = 210 }: Props) {
  const stroke = 11;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;

  const progress = useSharedValue(1); // fraction remaining
  const pulse = useSharedValue(1);

  useEffect(() => {
    const fraction = Math.max(0, Math.min(1, secondsLeft / Math.max(1, totalSeconds)));
    progress.value = withTiming(fraction, { duration: 260, easing: Easing.linear });
    if (secondsLeft <= 10 && secondsLeft > 0) {
      pulse.value = withSequence(
        withTiming(1.05, { duration: 110, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 9, stiffness: 220 }),
      );
    }
  }, [secondsLeft, totalSeconds, progress, pulse]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: C * (1 - progress.value),
    stroke: interpolateColor(
      progress.value,
      [0, 0.12, 0.35, 1],
      [colors.coral, colors.coral, colors.amber, colors.mint],
    ),
  }));

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const low = secondsLeft <= 10;

  return (
    <Animated.View style={[{ width: size, height: size }, pulseStyle]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.hairline}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${C} ${C}`}
          animatedProps={ringProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text
          style={[styles.time, low && styles.timeLow]}
          accessibilityLabel={`${secondsLeft} seconds left`}
        >
          {formatMMSS(Math.max(0, secondsLeft))}
        </Text>
        <Text style={styles.caption}>{low ? 'HURRY!' : 'ON THE CLOCK'}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 52,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(62, 230, 255, 0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  timeLow: {
    color: colors.coral,
    textShadowColor: 'rgba(255, 93, 115, 0.5)',
  },
  caption: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 11,
    letterSpacing: 2.2,
    marginTop: 2,
  },
});
