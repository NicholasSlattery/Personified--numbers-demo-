import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { colors, font, radius, sp } from '../theme';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  error?: boolean;
  accent?: string;
  style?: ViewStyle;
}

/** Labeled glass text input with a focus glow. */
export default function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  maxLength,
  error = false,
  accent = colors.cyan,
  style,
}: Props) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.coral
    : focused
      ? 'rgba(62, 230, 255, 0.65)'
      : colors.hairline;

  return (
    <View style={[styles.wrap, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCorrect={false}
        autoCapitalize="words"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={label}
        style={[
          styles.input,
          { borderColor },
          focused && {
            shadowColor: accent,
            shadowOpacity: 0.35,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 0 },
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: sp(1.5),
  },
  label: {
    color: colors.textDim,
    fontFamily: font.medium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  input: {
    height: 50,
    borderRadius: radius.control,
    borderWidth: 1,
    paddingHorizontal: sp(4),
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 16,
    backgroundColor: colors.glassInput,
  },
});
