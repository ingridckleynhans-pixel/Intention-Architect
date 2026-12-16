// How each life area is moving: activity over the last 4 weeks and its life-wheel score.
import { AppState } from '../types';
import { localDate, addDays, parseLocal, weekStartOf, weekDates, quarterOf } from './dates';

export type TrendDirection = 'growing' | 'steady' | 'slipping' | 'quiet';

export interface AreaTrend {
  weeks: { weekStart: string; count: number }[]; // oldest first, 4 weeks ending this week
  direction: TrendDirection;
  score?: number;          // latest life-wheel score
  scoreChange?: number;    // vs the wheel before it
  scoredThisQuarter: boolean;
}

type Slice = Pick<AppState, 'areas' | 'goals' | 'weeklyPlans' | 'dailyCheckIns' | 'lifeWheels'>;

// Counts one point per: daily habit ticked, priority worked on (linked to this area's goal),
// focus picked in the morning check-in, goal milestone isn't dated so it is not counted.
export const areaTrend = (s: Slice, areaId: string): AreaTrend => {
  const area = s.areas[areaId];
  const thisWeek = weekStartOf();
  const weekStarts = [3, 2, 1, 0].map(n => localDate(addDays(parseLocal(thisWeek), -7 * n)));
  const goalIds = new Set(s.goals.filter(g => g.areaId === areaId).map(g => g.id));

  const priorityIds = new Set<string>();
  Object.values(s.weeklyPlans || {}).forEach(p => p.priorities.forEach(x => x.goalId && goalIds.has(x.goalId) && priorityIds.add(x.id)));

  const countDay = (d: string) => {
    let n = 0;
    area?.items.forEach(i => { if (i.dailyCompletions?.includes(d)) n++; });
    const c = s.dailyCheckIns?.[d];
    c?.priorityTicks?.forEach(id => { if (priorityIds.has(id)) n++; });
    c?.morning?.focusItemIds?.forEach(f => { if (f.split('::')[0] === areaId) n++; });
    return n;
  };

  const today = localDate();
  const weeks = weekStarts.map(ws => ({
    weekStart: ws,
    count: weekDates(ws).filter(d => d <= today).reduce((n, d) => n + countDay(d), 0),
  }));

  // Compare the last two weeks with the two before. This week is partial, so scale it up.
  const daysIntoWeek = weekDates(thisWeek).filter(d => d <= today).length;
  const recent = weeks[2].count + weeks[3].count * (7 / Math.max(daysIntoWeek, 1));
  const earlier = weeks[0].count + weeks[1].count;
  let direction: TrendDirection;
  if (recent === 0 && earlier === 0) direction = 'quiet';
  else if (recent >= earlier * 1.25 + 1) direction = 'growing';
  else if (recent <= earlier * 0.75 - 1) direction = 'slipping';
  else direction = 'steady';

  const wheels = (s.lifeWheels || []).filter(w => w.scores[areaId] !== undefined);
  const latest = wheels[wheels.length - 1];
  const prev = wheels[wheels.length - 2];
  return {
    weeks,
    direction,
    score: latest?.scores[areaId],
    scoreChange: latest && prev ? latest.scores[areaId] - prev.scores[areaId] : undefined,
    scoredThisQuarter: !!latest && quarterOf(parseLocal(latest.date)) === quarterOf(),
  };
};

export const TREND_LABEL: Record<TrendDirection, { text: string; tone: string; arrow: string }> = {
  growing: { text: 'Growing', tone: 'text-accent-sage', arrow: '▲' },
  steady: { text: 'Steady', tone: 'text-text-sage/70 dark:text-stone-light/70', arrow: '▶' },
  slipping: { text: 'Slipping', tone: 'text-accent-coral', arrow: '▼' },
  quiet: { text: 'Quiet', tone: 'text-text-sage/50 dark:text-stone-light/50', arrow: '•' },
};
