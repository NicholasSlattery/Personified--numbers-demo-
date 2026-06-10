import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, font, sp } from '../theme';
import * as haptics from '../feedback/haptics';

interface Props {
  value: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}

const TRACK_W = 52;
const KNOB = 24;

export default function PillToggle({ value, onChange, label, hint }: Props) {
  const t = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    t.value = withSpring(value ? 1 : 0, { damping: 16, stiffness: 220 });
  }, [value, t]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      t.value,
      [0, 1],
      ['rgba(140, 165, 255, 0.12)', 'rgba(62, 230, 255, 0.35)'],
    ),
    borderColor: interpolateColor(t.value, [0, 1], [colors.hairline, 'rgba(62, 230, 255, 0.7)']),
  }));

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(t.value * (TRACK_W - KNOB - 6), { duration: 160 }) }],
    backgroundColor: interpolateColor(t.value, [0, 1], ['#8FA3CC', '#EAFBFF']),
  }));

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onChange(!value);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={styles.row}
    >
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: sp(3),
  },
  labels: {
    flex: 1,
  },
  label: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 15,
  },
  hint: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 12,
    marginTop: 2,
  },
  track: {
    width: TRACK_W,
    height: KNOB + 6,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: 999,
  },
});
