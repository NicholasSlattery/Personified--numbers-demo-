// Haptic vocabulary for the game. Wrapped so unsupported platforms (web,
// simulators) silently no-op.
import * as Haptics from 'expo-haptics';

const safe = (run: () => Promise<unknown>) => {
  try {
    run().catch(() => {});
  } catch {}
};

/** Light tap — generic button press. */
export const tap = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));

/** Selection blip — reel ticks, steppers, toggles. */
export const select = () => safe(() => Haptics.selectionAsync());

/** Medium thunk — locking in a number. */
export const thud = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));

/** Heavy hit — reel landing. */
export const slam = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));

export const success = () =>
  safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));

export const warning = () =>
  safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));

export const failure = () =>
  safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
