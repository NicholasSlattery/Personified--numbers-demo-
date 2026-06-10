import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, sp } from '../theme';
import GlassCard from './GlassCard';
import PressableScale from './PressableScale';

const RULES: { title: string; body: string }[] = [
  {
    title: 'Spin a secret number',
    body: 'The describer spins the reel and quietly locks in a number. Guesser — eyes elsewhere.',
  },
  {
    title: 'Describe it like a person',
    body: 'Personality, vibe, reputation, aesthetic. "It’s the kind of number that shows up early and brings snacks." No math clues, ever.',
  },
  {
    title: 'Guess before the clock dies',
    body: 'The guesser fires off guesses. Every miss is tallied — misses break ties at the end.',
  },
  {
    title: 'Swap and repeat',
    body: 'Roles flip every turn. Most points wins; ties go to whoever guessed with fewer misses. Still even? Sudden death.',
  },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function RulesSheet({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheetWrap, { paddingBottom: insets.bottom + sp(4) }]}>
          <GlassCard style={styles.sheet} intensity={44}>
            <View style={styles.header}>
              <Text style={styles.title}>How to play</Text>
              <PressableScale onPress={onClose} style={styles.close} accessibilityLabel="Close rules">
                <Ionicons name="close" size={18} color={colors.textDim} />
              </PressableScale>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
              {RULES.map((rule, i) => (
                <View key={i} style={styles.rule}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{i + 1}</Text>
                  </View>
                  <View style={styles.ruleText}>
                    <Text style={styles.ruleTitle}>{rule.title}</Text>
                    <Text style={styles.ruleBody}>{rule.body}</Text>
                  </View>
                </View>
              ))}
              <Text style={styles.footnote}>
                One phone, two players, zero mercy.
              </Text>
            </ScrollView>
          </GlassCard>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 4, 10, 0.7)',
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    paddingHorizontal: sp(3),
  },
  sheet: {
    maxHeight: 560,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: sp(4),
  },
  title: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 22,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  rule: {
    flexDirection: 'row',
    gap: sp(3.5),
    marginBottom: sp(4.5),
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: radius.control - 4,
    backgroundColor: 'rgba(62, 230, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(62, 230, 255, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.cyan,
    fontFamily: font.bold,
    fontSize: 15,
  },
  ruleText: {
    flex: 1,
  },
  ruleTitle: {
    color: colors.text,
    fontFamily: font.semibold,
    fontSize: 16,
    marginBottom: 3,
  },
  ruleBody: {
    color: colors.textDim,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  footnote: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: sp(2),
    letterSpacing: 0.4,
  },
});
