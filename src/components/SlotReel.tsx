import React, {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, font, radius } from '../theme';
import { randomInt } from '../game/logic';
import * as sounds from '../audio/sounds';
import * as haptics from '../feedback/haptics';

export const TILE_W = 78;
export const TILE_H = 102;
const GAP = 10;
const STEP = TILE_W + GAP;
const PAD = 8;
const VIEWPORT_H = TILE_H + 34;

export interface SlotReelHandle {
  /** Spin the reel and land centered on `target`. */
  spin(target: number): void;
}

interface Props {
  min: number;
  max: number;
  onSettled: (value: number) => void;
}

/** Build the tile strip. Small ranges mirror the web game (3 ordered copies,
 *  land on the middle copy); huge ranges get a windowed strip so the reel
 *  never renders thousands of tiles. */
function buildReel(min: number, max: number, target: number | null) {
  const size = max - min + 1;
  if (size <= 36) {
    const seq = Array.from({ length: size }, (_, i) => min + i);
    return {
      tiles: [...seq, ...seq, ...seq],
      targetIndex: target === null ? null : size + (target - min),
    };
  }
  const COUNT = 30;
  const TARGET_AT = 26;
  const tiles = Array.from({ length: COUNT }, () => randomInt(min, max));
  if (target !== null) {
    tiles[TARGET_AT] = target;
    if (tiles[TARGET_AT - 1] === target) tiles[TARGET_AT - 1] = target === max ? min : target + 1;
    if (tiles[TARGET_AT + 1] === target) tiles[TARGET_AT + 1] = target === min ? max : target - 1;
  }
  return { tiles, targetIndex: target === null ? null : TARGET_AT };
}

const SlotReel = forwardRef<SlotReelHandle, Props>(function SlotReel(
  { min, max, onSettled },
  ref,
) {
  const [reel, setReel] = useState(() => buildReel(min, max, null));
  const [landedIndex, setLandedIndex] = useState<number | null>(null);

  const tx = useSharedValue(0);
  const vpW = useSharedValue(0);
  const spinningSV = useSharedValue(0);
  const vpWidthRef = useRef(0);

  const tickFeedback = useCallback(() => {
    sounds.play('tick');
    haptics.select();
  }, []);

  // Ticks fire whenever a new tile crosses the center line — they decelerate
  // naturally with the reel, like a real prize wheel.
  useAnimatedReaction(
    () => (spinningSV.value === 1 ? Math.round((-tx.value + vpW.value / 2) / STEP) : -1),
    (current, previous) => {
      if (current !== -1 && previous !== null && previous !== -1 && current !== previous) {
        runOnJS(tickFeedback)();
      }
    },
  );

  const handleLanded = useCallback(
    (target: number, index: number) => {
      setLandedIndex(index);
      haptics.slam();
      sounds.play('tick');
      onSettled(target);
    },
    [onSettled],
  );

  useImperativeHandle(ref, () => ({
    spin(target: number) {
      const next = buildReel(min, max, target);
      setLandedIndex(null);
      setReel(next);

      const idx = next.targetIndex ?? 0;
      const width = vpWidthRef.current || 360;
      const finalTx = width / 2 - (PAD + idx * STEP + TILE_W / 2);

      tx.value = 0;
      spinningSV.value = 1;

      // Let React commit the new tiles before motion starts.
      setTimeout(() => {
        tx.value = withSequence(
          withTiming(finalTx - STEP * 0.38, {
            duration: 1400,
            easing: Easing.bezier(0.12, 0.72, 0.18, 1),
          }),
          withSpring(finalTx, { damping: 13, stiffness: 120, mass: 0.9 }, (finished) => {
            spinningSV.value = 0;
            if (finished) runOnJS(handleLanded)(target, idx);
          }),
        );
      }, 60);
    },
  }));

  const reelStyle = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }] }));

  return (
    <View
      style={styles.viewport}
      onLayout={(e) => {
        vpWidthRef.current = e.nativeEvent.layout.width;
        vpW.value = e.nativeEvent.layout.width;
      }}
    >
      <Animated.View style={[styles.row, reelStyle]}>
        {reel.tiles.map((value, i) => (
          <Tile
            key={`${i}-${value}`}
            value={value}
            index={i}
            tx={tx}
            vpW={vpW}
            selected={landedIndex === i}
          />
        ))}
      </Animated.View>

      {/* Center target frame */}
      <View pointerEvents="none" style={styles.frameWrap}>
        <View style={styles.caret} />
        <View style={styles.frame} />
      </View>
    </View>
  );
});

interface TileProps {
  value: number;
  index: number;
  tx: SharedValue<number>;
  vpW: SharedValue<number>;
  selected: boolean;
}

/** A number tile that swells and lifts as it nears the center line. */
const Tile = memo(function Tile({ value, index, tx, vpW, selected }: TileProps) {
  const proximity = useAnimatedStyle(() => {
    const centerX = tx.value + PAD + index * STEP + TILE_W / 2;
    const d = Math.abs(centerX - vpW.value / 2);
    const k = Math.max(0, 1 - d / (STEP * 2.4));
    return {
      transform: [{ scale: 0.88 + 0.18 * k }, { translateY: -9 * k }],
      opacity: 0.38 + 0.62 * Math.min(1, k * 1.5),
    };
  });

  return (
    <Animated.View style={[styles.tile, proximity, selected && styles.tileSelected]}>
      <Text
        style={[styles.tileText, selected && styles.tileTextSelected]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  viewport: {
    height: VIEWPORT_H,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    gap: GAP,
  },
  tile: {
    width: TILE_W,
    height: TILE_H,
    borderRadius: radius.tile,
    backgroundColor: 'rgba(16, 24, 48, 0.72)',
    borderWidth: 1,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  tileSelected: {
    backgroundColor: 'rgba(62, 230, 255, 0.16)',
    borderColor: 'rgba(62, 230, 255, 0.85)',
    shadowColor: colors.cyan,
    shadowOpacity: 0.7,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  tileText: {
    color: colors.textDim,
    fontFamily: font.bold,
    fontSize: 34,
    fontVariant: ['tabular-nums'],
  },
  tileTextSelected: {
    color: '#EAFBFF',
    textShadowColor: 'rgba(62, 230, 255, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  frameWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caret: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.cyan,
  },
  frame: {
    width: TILE_W + 16,
    height: TILE_H + 16,
    borderRadius: radius.tile + 6,
    borderWidth: 1.5,
    borderColor: 'rgba(62, 230, 255, 0.4)',
  },
});

export default SlotReel;
