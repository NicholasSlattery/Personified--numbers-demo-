import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, radius, sp } from '../theme';
import { useGame } from '../state/GameContext';
import { formatMMSS } from '../game/logic';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import Field from '../components/Field';
import Stepper from '../components/Stepper';
import PillToggle from '../components/PillToggle';
import PressableScale from '../components/PressableScale';
import RulesSheet from '../components/RulesSheet';
import * as haptics from '../feedback/haptics';

const TIMER_PRESETS = [
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '90s', value: 90 },
  { label: '2m', value: 120 },
  { label: '3m', value: 180 },
  { label: '5m', value: 300 },
];

export default function SetupScreen() {
  const { dispatch, savedSettings } = useGame();
  const insets = useSafeAreaInsets();

  const [p1Name, setP1Name] = useState('');
  const [p2Name, setP2Name] = useState('');
  const [minText, setMinText] = useState('1');
  const [maxText, setMaxText] = useState('10');
  const [rounds, setRounds] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(180);
  const [avoidRepeats, setAvoidRepeats] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // Prefill from the last match once settings load (only if untouched).
  const touched = useRef(false);
  useEffect(() => {
    if (!savedSettings || touched.current) return;
    setP1Name(savedSettings.p1Name);
    setP2Name(savedSettings.p2Name);
    setMinText(String(savedSettings.rangeMin));
    setMaxText(String(savedSettings.rangeMax));
    setRounds(savedSettings.rounds);
    setTimerSeconds(savedSettings.timerSeconds);
    setAvoidRepeats(savedSettings.avoidRepeats);
  }, [savedSettings]);

  const markTouched = () => {
    touched.current = true;
  };

  const min = parseInt(minText, 10);
  const max = parseInt(maxText, 10);
  const minValid = !Number.isNaN(min) && min >= 1;
  const maxValid = !Number.isNaN(max) && max > (Number.isNaN(min) ? 0 : min) && max <= 999;
  const valid = minValid && maxValid;

  const rangeError = !minValid
    ? 'Minimum must be at least 1.'
    : !maxValid
      ? max > 999
        ? 'Keep the maximum at 999 or below.'
        : 'Maximum must be greater than the minimum.'
      : null;

  const start = () => {
    if (!valid) return;
    haptics.thud();
    dispatch({
      type: 'START_MATCH',
      settings: {
        p1Name: p1Name.trim() || 'Player 1',
        p2Name: p2Name.trim() || 'Player 2',
        rangeMin: min,
        rangeMax: max,
        rounds,
        timerSeconds,
        avoidRepeats,
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + sp(10), paddingBottom: insets.bottom + sp(8) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.kicker}>A GUESSING GAME FOR TWO</Text>
          <Text style={styles.title}>PERSONIFIED</Text>
          <Text style={styles.tagline}>Numbers have personalities. Prove you know them.</Text>
          <PressableScale onPress={() => setShowRules(true)} style={styles.rulesBtn}>
            <Text style={styles.rulesBtnText}>How to play</Text>
          </PressableScale>
        </View>

        {/* Players */}
        <GlassCard style={styles.card}>
          <Text style={styles.sectionLabel}>PLAYERS</Text>
          <View style={styles.playersRow}>
            <Field
              label="Player 1"
              value={p1Name}
              onChangeText={(t) => {
                markTouched();
                setP1Name(t);
              }}
              placeholder="Player 1"
              maxLength={12}
              accent={colors.cyan}
              style={styles.flex}
            />
            <View style={styles.vsBadge}>
              <Text style={styles.vsText}>VS</Text>
            </View>
            <Field
              label="Player 2"
              value={p2Name}
              onChangeText={(t) => {
                markTouched();
                setP2Name(t);
              }}
              placeholder="Player 2"
              maxLength={12}
              accent={colors.violet}
              style={styles.flex}
            />
          </View>
        </GlassCard>

        {/* Rules */}
        <GlassCard style={styles.card}>
          <Text style={styles.sectionLabel}>THE RULES</Text>

          <View style={styles.rangeRow}>
            <Field
              label="Range min"
              value={minText}
              onChangeText={(t) => {
                markTouched();
                setMinText(t.replace(/[^0-9]/g, ''));
              }}
              keyboardType="number-pad"
              maxLength={3}
              error={!minValid}
              style={styles.flex}
            />
            <Text style={styles.rangeDash}>—</Text>
            <Field
              label="Range max"
              value={maxText}
              onChangeText={(t) => {
                markTouched();
                setMaxText(t.replace(/[^0-9]/g, ''));
              }}
              keyboardType="number-pad"
              maxLength={3}
              error={!maxValid}
              style={styles.flex}
            />
          </View>
          {rangeError ? <Text style={styles.error}>{rangeError}</Text> : null}

          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={styles.settingLabel}>Rounds</Text>
              <Text style={styles.settingHint}>Both players describe once per round</Text>
            </View>
            <Stepper
              value={rounds}
              onChange={(v) => {
                markTouched();
                setRounds(v);
              }}
              min={1}
              max={20}
              width={64}
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.settingLabel}>Turn timer</Text>
          <View style={styles.chipsRow}>
            {TIMER_PRESETS.map((preset) => {
              const active = timerSeconds === preset.value;
              return (
                <PressableScale
                  key={preset.value}
                  haptic={false}
                  accessibilityRole="button"
                  accessibilityLabel={`Timer ${preset.label}`}
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    haptics.select();
                    markTouched();
                    setTimerSeconds(preset.value);
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {preset.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingHint}>Fine-tune (per turn)</Text>
            <Stepper
              value={timerSeconds}
              onChange={(v) => {
                markTouched();
                setTimerSeconds(v);
              }}
              min={15}
              max={600}
              step={15}
              format={formatMMSS}
              width={76}
            />
          </View>

          <View style={styles.divider} />

          <PillToggle
            value={avoidRepeats}
            onChange={(v) => {
              markTouched();
              setAvoidRepeats(v);
            }}
            label="No repeat numbers"
            hint="Each number appears only once per match"
          />
        </GlassCard>

        <GradientButton
          label="Start the match"
          size="lg"
          onPress={start}
          disabled={!valid}
          style={styles.startBtn}
        />
      </ScrollView>

      <RulesSheet visible={showRules} onClose={() => setShowRules(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: sp(5),
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: sp(7),
  },
  kicker: {
    color: colors.textFaint,
    fontFamily: font.medium,
    fontSize: 11,
    letterSpacing: 3.2,
    marginBottom: sp(2),
  },
  title: {
    color: colors.text,
    fontFamily: font.bold,
    fontSize: 40,
    letterSpacing: 7,
    textShadowColor: 'rgba(62, 230, 255, 0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  tagline: {
    color: colors.textDim,
    fontFamily: font.regular,
    fontSize: 14,
    marginTop: sp(2),
    textAlign: 'center',
  },
  rulesBtn: {
    marginTop: sp(4),
    paddingHorizontal: sp(4.5),
    paddingVertical: sp(2),
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairlineBright,
    backgroundColor: colors.glass,
  },
  rulesBtnText: {
    color: colors.text,
    fontFamily: font.semibold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  card: {
    marginBottom: sp(4),
  },
  sectionLabel: {
    color: colors.cyan,
    fontFamily: font.semibold,
    fontSize: 11,
    letterSpacing: 2.6,
    marginBottom: sp(4),
  },
  playersRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: sp(2.5),
  },
  vsBadge: {
    height: 50,
    justifyContent: 'center',
  },
  vsText: {
    color: colors.textFaint,
    fontFamily: font.bold,
    fontSize: 12,
    letterSpacing: 1,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: sp(2.5),
  },
  rangeDash: {
    color: colors.textFaint,
    fontSize: 16,
    paddingBottom: 14,
  },
  error: {
    color: colors.coral,
    fontFamily: font.medium,
    fontSize: 13,
    marginTop: sp(2),
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: sp(4),
    gap: sp(3),
  },
  settingLabel: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 15,
  },
  settingHint: {
    color: colors.textFaint,
    fontFamily: font.regular,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginVertical: sp(4.5),
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: sp(2),
    marginTop: sp(2.5),
  },
  chip: {
    paddingHorizontal: sp(3.5),
    paddingVertical: sp(2),
    borderRadius: radius.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  chipActive: {
    backgroundColor: 'rgba(62, 230, 255, 0.16)',
    borderColor: 'rgba(62, 230, 255, 0.7)',
  },
  chipText: {
    color: colors.textDim,
    fontFamily: font.semibold,
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.cyan,
  },
  startBtn: {
    marginTop: sp(2),
  },
});
