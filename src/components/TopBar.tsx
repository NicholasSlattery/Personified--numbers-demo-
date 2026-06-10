import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, sp } from '../theme';
import { useGame } from '../state/GameContext';
import PressableScale from './PressableScale';
import ConfirmDialog from './ConfirmDialog';
import * as sounds from '../audio/sounds';

/** Floating glass scoreboard shown during spin & play phases. */
export default function TopBar() {
  const { state, dispatch } = useGame();
  const insets = useSafeAreaInsets();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [muted, setMutedState] = useState(sounds.isMuted());

  useEffect(() => sounds.onMuteChange(setMutedState), []);

  const { settings, p1, p2, isP1Guesser, roundIndex } = state;
  const displayRound = Math.min(roundIndex + 1, settings.rounds);

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + sp(2) }]}>
      <View style={styles.bar}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10, 15, 31, 0.55)' }]} />

        <PressableScale
          onPress={() => setConfirmLeave(true)}
          style={styles.iconBtn}
          accessibilityLabel="End match and return to setup"
        >
          <Ionicons name="home-outline" size={17} color={colors.textDim} />
        </PressableScale>

        <View style={styles.center}>
          <View style={styles.scoreRow}>
            <PlayerChip name={settings.p1Name} describing={!isP1Guesser} align="right" />
            <Text style={styles.score}>
              {p1.score}
              <Text style={styles.scoreDash}>{'  –  '}</Text>
              {p2.score}
            </Text>
            <PlayerChip name={settings.p2Name} describing={isP1Guesser} align="left" />
          </View>
          <Text style={styles.round}>
            ROUND {displayRound} OF {settings.rounds}
          </Text>
        </View>

        <PressableScale
          onPress={() => sounds.setMuted(!muted)}
          style={styles.iconBtn}
          accessibilityLabel={muted ? 'Unmute sounds' : 'Mute sounds'}
        >
          <Ionicons
            name={muted ? 'volume-mute-outline' : 'volume-high-outline'}
            size={17}
            color={colors.textDim}
          />
        </PressableScale>
      </View>

      <ConfirmDialog
        visible={confirmLeave}
        title="Leave the match?"
        message="Current scores will be lost."
        confirmLabel="Leave"
        cancelLabel="Keep playing"
        destructive
        onConfirm={() => {
          setConfirmLeave(false);
          dispatch({ type: 'TO_SETUP' });
        }}
        onCancel={() => setConfirmLeave(false)}
      />
    </View>
  );
}

function PlayerChip({
  name,
  describing,
  align,
}: {
  name: string;
  describing: boolean;
  align: 'left' | 'right';
}) {
  return (
    <View
      style={[styles.chip, { alignItems: align === 'right' ? 'flex-end' : 'flex-start' }]}
    >
      <Text style={[styles.chipName, describing && styles.chipNameActive]} numberOfLines={1}>
        {name}
      </Text>
      <Text style={[styles.chipRole, describing && styles.chipRoleActive]}>
        {describing ? 'describing' : 'guessing'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: sp(4),
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.hairline,
    overflow: 'hidden',
    paddingHorizontal: sp(2.5),
    paddingVertical: sp(2),
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: sp(2.5),
  },
  score: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  scoreDash: {
    color: colors.textFaint,
    fontSize: 14,
  },
  chip: {
    maxWidth: 92,
  },
  chipName: {
    color: colors.textDim,
    fontFamily: font.semibold,
    fontSize: 13,
  },
  chipNameActive: {
    color: colors.cyan,
  },
  chipRole: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  chipRoleActive: {
    color: 'rgba(62, 230, 255, 0.7)',
  },
  round: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 10,
    letterSpacing: 1.6,
  },
});
