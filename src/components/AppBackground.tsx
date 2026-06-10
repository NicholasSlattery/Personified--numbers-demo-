import React, { memo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

/** Deterministic pseudo-random for the starfield so it never flickers. */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: rand(i, 1),
  y: rand(i, 2),
  r: 0.6 + rand(i, 3) * 1.3,
  o: 0.12 + rand(i, 4) * 0.4,
}));

/** Deep-space backdrop: navy base, two glow orbs, faint starfield. */
function AppBackground() {
  const { width, height } = useWindowDimensions();
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id="orbIndigo" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.indigo} stopOpacity={0.34} />
            <Stop offset="55%" stopColor={colors.indigo} stopOpacity={0.12} />
            <Stop offset="100%" stopColor={colors.indigo} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="orbCyan" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.cyan} stopOpacity={0.2} />
            <Stop offset="60%" stopColor={colors.cyan} stopOpacity={0.07} />
            <Stop offset="100%" stopColor={colors.cyan} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="orbViolet" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.violet} stopOpacity={0.16} />
            <Stop offset="100%" stopColor={colors.violet} stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <Rect x={0} y={0} width={width} height={height} fill={colors.bg} />
        <Circle cx={width * 0.18} cy={height * 0.12} r={width * 0.75} fill="url(#orbIndigo)" />
        <Circle cx={width * 0.92} cy={height * 0.78} r={width * 0.85} fill="url(#orbCyan)" />
        <Circle cx={width * 0.85} cy={height * 0.08} r={width * 0.5} fill="url(#orbViolet)" />

        {STARS.map((s, i) => (
          <Circle
            key={i}
            cx={s.x * width}
            cy={s.y * height}
            r={s.r}
            fill="#CFE2FF"
            opacity={s.o}
          />
        ))}
      </Svg>
    </View>
  );
}

export default memo(AppBackground);
