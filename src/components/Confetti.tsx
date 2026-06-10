import React, { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

const PALETTE = [colors.cyan, colors.indigo, colors.violet, colors.mint, colors.amber, '#FF7BD5'];

interface PieceConfig {
  startX: number;
  delay: number;
  duration: number;
  sway: number;
  amp: number;
  revolutions: number;
  w: number;
  h: number;
  color: string;
  round: boolean;
}

function Piece({ config, screenH }: { config: PieceConfig; screenH: number }) {
  const p = useSharedValue(0);

  React.useEffect(() => {
    p.value = withDelay(
      config.delay,
      withTiming(1, { duration: config.duration, easing: Easing.in(Easing.quad) }),
    );
  }, [config, p]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -90 + p.value * (screenH + 180) },
      { translateX: config.startX + Math.sin(p.value * config.sway * Math.PI * 2) * config.amp },
      { rotate: `${p.value * config.revolutions * 360}deg` },
      { rotateX: `${p.value * config.revolutions * 540}deg` },
    ],
    opacity: p.value > 0.82 ? (1 - p.value) / 0.18 : 1,
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        style,
        {
          width: config.w,
          height: config.h,
          backgroundColor: config.color,
          borderRadius: config.round ? 99 : 2,
        },
      ]}
    />
  );
}

/** One-shot celebratory confetti burst, rendered above everything. */
function Confetti({ count = 46 }: { count?: number }) {
  const { width, height } = useWindowDimensions();

  const pieces = useMemo<PieceConfig[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        startX: Math.random() * width,
        delay: Math.random() * 700,
        duration: 2400 + Math.random() * 1900,
        sway: 1.5 + Math.random() * 2.5,
        amp: 14 + Math.random() * 34,
        revolutions: 1 + Math.random() * 3,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 6,
        color: PALETTE[i % PALETTE.length],
        round: Math.random() < 0.25,
      })),
    [count, width],
  );

  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((cfg, i) => (
        <Piece key={i} config={cfg} screenH={height} />
      ))}
    </Animated.View>
  );
}

export default memo(Confetti);

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
