import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, sp } from '../theme';
import PressableScale from './PressableScale';
import * as haptics from '../feedback/haptics';

interface Props {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Render the value (e.g. format seconds as m:ss). */
  format?: (value: number) => string;
  width?: number;
}

export default function Stepper({ value, onChange, min, max, step = 1, format, width = 88 }: Props) {
  const bump = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, value + dir * step));
    if (next !== value) {
      haptics.select();
      onChange(next);
    }
  };

  return (
    <View style={styles.row}>
      <PressableScale
        haptic={false}
        onPress={() => bump(-1)}
        disabled={value <= min}
        style={[styles.btn, value <= min && styles.btnDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Decrease"
      >
        <Text style={styles.btnText}>−</Text>
      </PressableScale>

      <View style={[styles.valueBox, { minWidth: width }]}>
        <Text style={styles.valueText}>{format ? format(value) : String(value)}</Text>
      </View>

      <PressableScale
        haptic={false}
        onPress={() => bump(1)}
        disabled={value >= max}
        style={[styles.btn, value >= max && styles.btnDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Increase"
      >
        <Text style={styles.btnText}>+</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp(2),
  },
  btn: {
    width: 44,
    height: 44,
    borderRadius: radius.control,
    backgroundColor: colors.glassStrong,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.3,
  },
  btnText: {
    color: colors.text,
    fontFamily: font.semibold,
    fontSize: 22,
    lineHeight: 26,
  },
  valueBox: {
    height: 44,
    paddingHorizontal: sp(3),
    borderRadius: radius.control,
    backgroundColor: colors.glassInput,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
});
