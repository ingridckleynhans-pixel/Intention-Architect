// Focus areas: the 3 to 5 life areas pinned for the current quarter.
import { AppState } from '../types';
import { quarterOf } from './dates';

export const MAX_FOCUS = 5;

type Slice = Pick<AppState, 'areas' | 'focusAreas'>;

export const focusIds = (s: Slice, quarter = quarterOf()): string[] =>
  (s.focusAreas?.[quarter] || []).filter(id => s.areas[id]?.visible);

// The most recent earlier quarter that had focus areas, to offer carrying them over.
export const previousFocus = (s: Slice, quarter = quarterOf()): { quarter: string; ids: string[] } | null => {
  const earlier = Object.keys(s.focusAreas || {}).filter(q => q < quarter && (s.focusAreas[q] || []).length).sort();
  const q = earlier[earlier.length - 1];
  return q ? { quarter: q, ids: s.focusAreas[q].filter(id => s.areas[id]?.visible) } : null;
};

export const toggleFocus = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter(x => x !== id) : ids.length >= MAX_FOCUS ? ids : [...ids, id];
