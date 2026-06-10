import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { colors, font, sp } from '../theme';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Cross-platform confirm modal (RN's Alert is iOS-only flavored; this matches the theme). */
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <GlassCard style={styles.card} intensity={40}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <GradientButton
              label={cancelLabel}
              variant="ghost"
              size="md"
              onPress={onCancel}
              style={styles.btn}
            />
            <GradientButton
              label={confirmLabel}
              variant={destructive ? 'coral' : 'accent'}
              size="md"
              onPress={onConfirm}
              style={styles.btn}
            />
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 4, 10, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: sp(6),
  },
  card: {
    width: '100%',
    maxWidth: 380,
  },
  title: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 20,
    marginBottom: sp(2),
  },
  message: {
    color: colors.textDim,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: sp(5),
  },
  row: {
    flexDirection: 'row',
    gap: sp(3),
  },
  btn: {
    flex: 1,
  },
});
