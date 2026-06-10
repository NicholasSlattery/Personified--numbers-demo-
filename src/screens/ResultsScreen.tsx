import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { colors, font, sp } from '../theme';
import { useGame } from '../state/GameContext';
import { computeVerdict } from '../game/logic';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import Confetti from '../components/Confetti';
import * as sounds from '../audio/sounds';
import * as haptics from '../feedback/haptics';

export default function ResultsScreen() {
  const { state, dispatch } = useGame();
  const insets = useSafeAreaInsets();

  const { settings, p1, p2 } = state;
  const verdict = useMemo(() => computeVerdict(p1, p2), [p1, p2]);
  const winnerName =
    verdict.winner === 'p1' ? settings.p1Name : verdict.winner === 'p2' ? settings.p2Name : null;

  useEffect(() => {
    if (verdict.winner) {
      sounds.play('win');
      haptics.success();
    } else {
      haptics.warning();
    }
  }, [verdict.winner]);

  const subtitle =
    verdict.winner === null
      ? 'Sudden death: run one more round — first correct guess takes it all.'
      : verdict.decidedBy === 'fewerMisses'
        ? `Tied on points — ${winnerName} guessed cleaner.`
        : 'Victory by points. No notes.';

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + sp(12), paddingBottom: insets.bottom + sp(8) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.trophyWrap}>
          <View style={[styles.trophyHalo, verdict.winner === null && styles.trophyHaloTie]}>
            <Ionicons
              name={verdict.winner ? 'trophy' : 'flash'}
              size={54}
              color={verdict.winner ? colors.amber : colors.coral}
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(420)}>
          <Text style={styles.title}>
            {winnerName ? `${winnerName} takes the crown` : 'Dead heat!'}
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </Animated.View>

        <View style={styles.rows}>
          <PlayerRow
            name={settings.p1Name}
            score={p1.score}
            misses={p1.totalIncorrect}
            winner={verdict.winner === 'p1'}
            delay={240}
          />
          <PlayerRow
            name={settings.p2Name}
            score={p2.score}
            misses={p2.totalIncorrect}
            winner={verdict.winner === 'p2'}
            delay={340}
          />
        </View>

        <Animated.View entering={FadeInDown.delay(460).duration(420)} style={styles.actions}>
          <GradientButton
            label={verdict.winner === null ? 'Sudden death — go!' : 'Run it back'}
            size="lg"
            onPress={() => dispatch({ type: 'PLAY_AGAIN' })}
          />
          <GradientButton
            label="Change setup"
            variant="ghost"
            size="md"
            onPress={() => dispatch({ type: 'TO_SETUP' })}
          />
        </Animated.View>
      </ScrollView>

      {verdict.winner && <Confetti />}
    </View>
  );
}

function PlayerRow({
  name,
  score,
  misses,
  winner,
  delay,
}: {
  name: string;
  score: number;
  misses: number;
  winner: boolean;
  delay: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(420)}>
      <GlassCard style={winner ? styles.rowWinner : styles.row} padded={false}>
        <View style={styles.rowInner}>
          <View style={styles.rowLeft}>
            <View style={styles.nameRow}>
              {winner && <Ionicons name="ribbon" size={15} color={colors.cyan} />}
              <Text style={[styles.rowName, winner && styles.rowNameWinner]} numberOfLines={1}>
                {name}
              </Text>
            </View>
            <Text style={styles.rowMisses}>
              {misses} wrong {misses === 1 ? 'guess' : 'guesses'}
            </Text>
          </View>
          <Text style={[styles.rowScore, winner && styles.rowScoreWinner]}>{score}</Text>
        </View>
      </GlassCard>
    </Animated.View>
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
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  trophyWrap: {
    alignItems: 'center',
    marginBottom: sp(5),
  },
  trophyHalo: {
    width: 110,
    height: 110,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 194, 75, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 75, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.amber,
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  trophyHaloTie: {
    backgroundColor: 'rgba(255, 93, 115, 0.1)',
    borderColor: 'rgba(255, 93, 115, 0.4)',
    shadowColor: colors.coral,
  },
  title: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 30,
    textAlign: 'center',
    textShadowColor: 'rgba(62, 230, 255, 0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    color: colors.textDim,
    fontFamily: font.regular,
    fontSize: 15,
    textAlign: 'center',
    marginTop: sp(2),
    lineHeight: 21,
  },
  rows: {
    gap: sp(3),
    marginTop: sp(7),
  },
  row: {},
  rowWinner: {
    borderColor: 'rgba(62, 230, 255, 0.6)',
    shadowColor: colors.cyan,
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: sp(5),
    paddingVertical: sp(4),
  },
  rowLeft: {
    flex: 1,
    marginRight: sp(3),
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sp(1.5),
  },
  rowName: {
    color: colors.text,
    fontFamily: font.semibold,
    fontSize: 18,
  },
  rowNameWinner: {
    color: colors.cyan,
  },
  rowMisses: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 13,
    marginTop: 2,
  },
  rowScore: {
    color: colors.textDim,
    fontFamily: font.bold,
    fontSize: 40,
    fontVariant: ['tabular-nums'],
  },
  rowScoreWinner: {
    color: colors.text,
    textShadowColor: 'rgba(62, 230, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  actions: {
    marginTop: sp(8),
    gap: sp(3),
  },
});
