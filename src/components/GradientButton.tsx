import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, font, glow, gradients, radius, sp } from '../theme';
import PressableScale from './PressableScale';

type Variant = 'accent' | 'mint' | 'coral' | 'amber' | 'ghost' | 'danger-ghost';
type Size = 'lg' | 'md' | 'sm';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const GRADIENTS: Record<string, readonly [string, string]> = {
  accent: gradients.accent,
  mint: gradients.mint,
  coral: gradients.coral,
  amber: gradients.amber,
};

const GLOW_COLOR: Record<string, string> = {
  accent: colors.indigo,
  mint: colors.mint,
  coral: colors.coral,
  amber: colors.amber,
};

const HEIGHTS: Record<Size, number> = { lg: 60, md: 52, sm: 42 };
const FONT_SIZES: Record<Size, number> = { lg: 18, md: 16, sm: 14 };

export default function GradientButton({
  label,
  onPress,
  variant = 'accent',
  size = 'md',
  disabled = false,
  icon,
  style,
}: Props) {
  const isFilled = variant !== 'ghost' && variant !== 'danger-ghost';
  const height = HEIGHTS[size];

  const labelStyle: TextStyle = {
    fontFamily: font.bold,
    fontSize: FONT_SIZES[size],
    letterSpacing: 0.6,
    color: isFilled
      ? '#061018'
      : variant === 'danger-ghost'
        ? colors.coral
        : colors.text,
  };

  const inner = (
    <View style={[styles.inner, { height }]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={labelStyle} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.shell,
        isFilled && !disabled ? glow(GLOW_COLOR[variant], 0.5, 16) : undefined,
        disabled ? styles.disabled : undefined,
        style,
      ]}
    >
      {isFilled ? (
        <LinearGradient
          colors={GRADIENTS[variant]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fill}
        >
          {inner}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.fill,
            styles.ghost,
            variant === 'danger-ghost' && { borderColor: 'rgba(255, 93, 115, 0.45)' },
          ]}
        >
          {inner}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: radius.control,
  },
  fill: {
    borderRadius: radius.control,
    overflow: 'hidden',
  },
  ghost: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: sp(6),
    gap: sp(2),
  },
  icon: {
    marginRight: sp(1),
  },
  disabled: {
    opacity: 0.35,
  },
});
