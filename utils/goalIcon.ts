import type { IconName } from '@/components/ui/Icon';

/** Icons offered when creating a goal. The id is what goals.icon stores. */
export const GOAL_ICONS: { id: IconName; label: string }[] = [
  { id: 'target', label: 'Target' },
  { id: 'trip', label: 'Trip' },
  { id: 'laptop', label: 'Laptop' },
  { id: 'phone', label: 'Phone' },
  { id: 'home', label: 'Home' },
  { id: 'car', label: 'Car' },
  { id: 'study', label: 'Studies' },
  { id: 'camera', label: 'Camera' },
  { id: 'gift', label: 'Gift' },
  { id: 'ring', label: 'Ring' },
  { id: 'health', label: 'Health' },
  { id: 'safety', label: 'Safety net' },
];

/** Goals made before icons were introduced stored an emoji. Keyed by first code point. */
const LEGACY: Record<number, IconName> = {
  0x1f3d6: 'trip', 0x2708: 'trip', 0x1f334: 'trip', 0x1f9f3: 'trip',
  0x1f4bb: 'laptop', 0x1f4f1: 'phone',
  0x1f3e0: 'home', 0x1f3e1: 'home',
  0x1f697: 'car', 0x1f3cd: 'car',
  0x1f393: 'study', 0x1f4da: 'study',
  0x1f4f7: 'camera', 0x1f4f8: 'camera',
  0x1f381: 'gift', 0x1f48d: 'ring', 0x1f48a: 'health', 0x1f6df: 'safety',
};

/** The icon for a stored value, including old emoji values. */
export function goalIcon(stored: string | null | undefined): IconName {
  if (!stored) return 'target';
  const known = GOAL_ICONS.find(i => i.id === stored);
  return known?.id ?? LEGACY[stored.codePointAt(0) ?? 0] ?? 'target';
}
