// Progress: one place to see how you're growing.
// Goals, check-in streak, mood trend, a 12-week calendar, and a quarterly life wheel.
import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store';
import { DailyCheckIn, LifeWheel } from '../types';
import { localDate, addDays, parseLocal, weekStartOf, quarterOf, quarterLabel } from '../services/dates';
import { computeStreak } from './TodayScreen';
import { goalProgress } from './PlanScreen';
import { areaTrend, TREND_LABEL } from '../services/areaTrends';
import { focusIds } from '../services/focus';
import { MiniBars } from './AreaTrendCard';
import { Card, Label, H3, PageHeader, PrimaryButton, LinkButton, ProgressBar, Stat } from './ui';

const dayMood = (c?: DailyCheckIn) => {
  const m = [c?.morning?.mood, c?.evening?.mood].filter((x): x is number => typeof x === 'number');
  return m.length ? m.reduce((a, b) => a + b, 0) / m.length : null;
};

// ---------- mood line ----------
const MoodTrend: React.FC<{ checkIns: Record<string, DailyCheckIn> }> = ({ checkIns }) => {
  const days = Array.from({ length: 30 }, (_, i) => localDate(addDays(new Date(), i - 29)));
  const pts = days.map((d, i) => ({ i, d, m: dayMood(checkIns[d]) }));
  const known = pts.filter(p => p.m !== null) as { i: number; d: string; m: number }[];
  const W = 600, H = 160, pad = 12;
  const x = (i: number) => pad + (i / 29) * (W - pad * 2);
  const y = (m: number) => H - pad - ((m - 1) / 9) * (H - pad * 2);
  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const last7 = avg(known.filter(p => p.i >= 23).map(p => p.m));
  const prev7 = avg(known.filter(p => p.i >= 16 && p.i < 23).map(p => p.m));
  const path = known.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.m).toFixed(1)}`).join(' ');

  return (
    <Card>
      <Label>Mood, last 30 days</Label>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 mb-4">
        <H3>{last7 !== null ? `${last7.toFixed(1)} / 10 this week` : 'No mood logged this week'}</H3>
        {last7 !== null && prev7 !== null && (
          <span className={`text-sm font-semibold ${last7 >= prev7 ? 'text-accent-sage' : 'text-accent-coral'}`}>
            {last7 >= prev7 ? '▲' : '▼'} {Math.abs(last7 - prev7).toFixed(1)} vs last week
          </span>
        )}
      </div>
      {known.length < 2 ? (
        <p className="text-sm text-text-sage/60 dark:text-stone-light/60">Log your mood on Today for a few days and your trend will appear here.</p>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40" role="img" aria-label="Mood trend over the last 30 days">
          {[1, 5, 10].map(v => (
            <g key={v}>
              <line x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} className="stroke-secondary-sage/40 dark:stroke-white/10" strokeDasharray="4 6" />
              <text x={W - pad} y={y(v) - 4} textAnchor="end" className="fill-text-sage/40 dark:fill-stone-light/40" fontSize="11">{v}</text>
            </g>
          ))}
          <path d={path} fill="none" className="stroke-accent-sage" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          {known.map(p => (
            <circle key={p.d} cx={x(p.i)} cy={y(p.m)} r="4" className="fill-accent-sage">
              <title>{`${parseLocal(p.d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}: ${p.m.toFixed(1)}`}</title>
            </circle>
          ))}
        </svg>
      )}
    </Card>
  );
};

// ---------- 12-week calendar ----------
const CheckInCalendar: React.FC<{ checkIns: Record<string, DailyCheckIn> }> = ({ checkIns }) => {
  const [picked, setPicked] = useState<string | null>(null);
  const start = addDays(parseLocal(weekStartOf()), -7 * 11);
  const today = localDate();
  const weeks = Array.from({ length: 12 }, (_, w) => Array.from({ length: 7 }, (_, d) => localDate(addDays(start, w * 7 + d))));
  const level = (d: string) => {
    const c = checkIns[d];
    return (c?.morning ? 1 : 0) + (c?.evening ? 1 : 0);
  };
  // accent-sage is a CSS variable, so Tailwind's /40 opacity has no effect; use opacity instead.
  const cls = ['bg-primary-sage dark:bg-white/5', 'bg-accent-sage opacity-40', 'bg-accent-sage'];
  const sel = picked ? checkIns[picked] : undefined;

  return (
    <Card>
      <Label>Check-ins, last 12 weeks</Label>
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        <div className="flex flex-col gap-1.5 pr-1 text-[10px] text-text-sage/40 dark:text-stone-light/40">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => <span key={i} className="h-5 leading-5">{l}</span>)}
        </div>
        {weeks.map((wk, w) => (
          <div key={w} className="flex flex-col gap-1.5">
            {wk.map(d => (
              <button
                key={d}
                type="button"
                disabled={d > today}
                onClick={() => setPicked(picked === d ? null : d)}
                title={parseLocal(d).toLocaleDateString()}
                aria-label={`${parseLocal(d).toLocaleDateString()}: ${['no check-in', 'one check-in', 'morning and evening'][level(d)]}`}
                className={`w-5 h-5 rounded-md ${d > today ? 'opacity-0' : cls[level(d)]} ${picked === d ? 'ring-2 ring-text-sage dark:ring-stone-light' : ''} ${d === today ? 'outline outline-1 outline-accent-sage' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 mt-3 text-[11px] text-text-sage/50 dark:text-stone-light/50">
        <span className={`w-3 h-3 rounded ${cls[0]}`} /> none
        <span className={`w-3 h-3 rounded ${cls[1]}`} /> morning or evening
        <span className={`w-3 h-3 rounded ${cls[2]}`} /> both
      </div>
      {picked && (
        <div className="mt-5 p-5 rounded-2xl bg-primary-sage/50 dark:bg-white/5 space-y-2 text-sm text-text-sage dark:text-stone-light">
          <p className="font-black">{parseLocal(picked).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {!sel?.morning && !sel?.evening && <p className="opacity-60">No check-in this day.</p>}
          {sel?.morning && <p>Morning: mood {sel.morning.mood}/10{sel.morning.moodWord ? ` (${sel.morning.moodWord})` : ''}{sel.morning.intendedFeeling ? `, wanted to feel ${sel.morning.intendedFeeling}` : ''}</p>}
          {sel?.evening && <p>Evening: mood {sel.evening.mood}/10</p>}
          {sel?.evening?.win && <p>Win: {sel.evening.win}</p>}
          {!!sel?.evening?.gratitudes?.filter(Boolean).length && <p>Grateful for: {sel.evening.gratitudes.filter(Boolean).join(', ')}</p>}
          {sel?.evening?.reframe && <p>Reframe: {sel.evening.reframe}</p>}
        </div>
      )}
    </Card>
  );
};

// ---------- life wheel ----------
const LifeWheelCard: React.FC = () => {
  const { areas, lifeWheels, saveLifeWheel } = useAppStore();
  const visible = Object.values(areas).filter(a => a.visible);
  const q = quarterOf();
  const current = lifeWheels.find(w => quarterOf(parseLocal(w.date)) === q);
  const previous = [...lifeWheels].filter(w => w !== current && w.date < (current?.date || '9999')).pop();
  const [editing, setEditing] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});

  const start = () => {
    const base = current?.scores || previous?.scores || {};
    setScores(Object.fromEntries(visible.map(a => [a.id, base[a.id] ?? 5])));
    setEditing(true);
  };
  const save = () => {
    const wheel: LifeWheel = { id: current?.id || `wheel-${Date.now()}`, date: current?.date || localDate(), scores };
    saveLifeWheel(wheel);
    setEditing(false);
  };

  return (
    <Card>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <Label>Life wheel, {quarterLabel(q)}</Label>
          <p className="text-sm text-text-sage/60 dark:text-stone-light/60">How satisfied are you with each area, from 1 to 10? Take it once a quarter to see what's shifting.</p>
        </div>
        {!editing && <LinkButton onClick={start}>{current ? 'Update' : 'Rate now'}</LinkButton>}
      </div>

      {editing ? (
        <div className="space-y-5">
          {visible.map(a => (
            <label key={a.id} className="block">
              <span className="flex justify-between text-sm font-semibold text-text-sage dark:text-stone-light mb-1">
                <span>{a.title}</span><span>{scores[a.id]}</span>
              </span>
              <input type="range" min={1} max={10} value={scores[a.id]} onChange={e => setScores(s => ({ ...s, [a.id]: Number(e.target.value) }))} className="w-full accent-accent-sage" aria-label={`${a.title} score`} />
            </label>
          ))}
          <div className="flex gap-4 items-center">
            <PrimaryButton onClick={save}>Save ratings</PrimaryButton>
            <LinkButton onClick={() => setEditing(false)}>Cancel</LinkButton>
          </div>
        </div>
      ) : current ? (
        <div className="space-y-3">
          {visible.map(a => {
            const s = current.scores[a.id];
            const p = previous?.scores[a.id];
            if (s === undefined) return null;
            return (
              <div key={a.id}>
                <div className="flex justify-between text-sm text-text-sage dark:text-stone-light mb-1">
                  <span className="font-semibold">{a.title}</span>
                  <span>
                    {s}/10
                    {p !== undefined && p !== s && <span className={`ml-2 text-xs font-semibold ${s > p ? 'text-accent-sage' : 'text-accent-coral'}`}>{s > p ? '+' : ''}{s - p}</span>}
                  </span>
                </div>
                <ProgressBar value={s / 10} />
              </div>
            );
          })}
          {previous && <p className="text-xs text-text-sage/50 dark:text-stone-light/50 pt-2">Changes compared with {parseLocal(previous.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}.</p>}
        </div>
      ) : (
        <p className="text-sm text-text-sage/60 dark:text-stone-light/60">Not rated yet this quarter.</p>
      )}
    </Card>
  );
};

// ---------- page ----------
const ProgressScreen: React.FC<{ onNavigate: (id: string) => void }> = ({ onNavigate }) => {
  const store = useAppStore();
  const { dailyCheckIns, goals, weeklyPlans, areas, lifeWheels } = store;
  const q = quarterOf();

  const stats = useMemo(() => {
    const last30 = Array.from({ length: 30 }, (_, i) => localDate(addDays(new Date(), -i)));
    const checked = last30.filter(d => dailyCheckIns[d]?.morning || dailyCheckIns[d]?.evening).length;
    const qPlans = Object.values(weeklyPlans).filter(p => quarterOf(parseLocal(p.weekStart)) === q);
    const prDone = qPlans.reduce((n, p) => n + p.priorities.filter(x => x.done).length, 0);
    const prAll = qPlans.reduce((n, p) => n + p.priorities.length, 0);
    return { streak: computeStreak(dailyCheckIns), checked, prDone, prAll, goalsDone: goals.filter(g => g.status === 'done').length };
  }, [dailyCheckIns, weeklyPlans, goals, q]);

  const active = goals.filter(g => g.status === 'active');

  // Areas that may need attention: lowest life-wheel score, or no goals and no recent activity.
  const attention = useMemo(() => {
    const visible = Object.values(areas).filter(a => a.visible);
    const latest = lifeWheels[lifeWheels.length - 1];
    const cutoff = localDate(addDays(new Date(), -14));
    const recent = new Set<string>();
    Object.entries(dailyCheckIns).forEach(([d, c]) => {
      if (d >= cutoff) c.morning?.focusItemIds?.forEach(f => recent.add(f.split('::')[0]));
    });
    visible.forEach(a => a.items.forEach(i => i.dailyCompletions?.some(d => d >= cutoff) && recent.add(a.id)));
    const withGoals = new Set(active.map(g => g.areaId));
    return visible
      .map(a => {
        const reasons: string[] = [];
        const score = latest?.scores[a.id];
        if (score !== undefined && score <= 5) reasons.push(`rated ${score}/10`);
        if (!withGoals.has(a.id)) reasons.push('no active goal');
        if (!recent.has(a.id)) reasons.push('no activity in 2 weeks');
        return { a, reasons, score: score ?? 11 };
      })
      .filter(x => x.reasons.length >= 2 || x.score <= 4)
      .sort((x, y) => x.score - y.score || y.reasons.length - x.reasons.length)
      .slice(0, 3);
  }, [areas, lifeWheels, dailyCheckIns, active]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24">
      <PageHeader kicker="Progress" title="How you're growing" intro="Your goals, mood and habits over time. Tap a day on the calendar to see what you wrote." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat value={`${stats.streak}`} label="day check-in streak" />
        <Stat value={`${stats.checked}/30`} label="days checked in" />
        <Stat value={stats.prAll ? `${stats.prDone}/${stats.prAll}` : '0'} label={`priorities done, ${quarterLabel(q)}`} />
        <Stat value={`${stats.goalsDone}`} label="goals achieved" />
      </div>

      <Card>
        <div className="flex items-start justify-between gap-4 mb-5">
          <Label>90-day goals</Label>
          <LinkButton onClick={() => onNavigate('plan')}>Open Plan</LinkButton>
        </div>
        {active.length === 0 ? (
          <p className="text-sm text-text-sage/60 dark:text-stone-light/60">No active goals yet. Set one or two on the Plan page.</p>
        ) : (
          <div className="space-y-5">
            {active.map(g => (
              <div key={g.id}>
                <div className="flex justify-between text-sm text-text-sage dark:text-stone-light mb-1">
                  <span className="font-semibold">{g.title}</span>
                  <span className="text-xs opacity-60">{areas[g.areaId]?.title} · {Math.round(goalProgress(g) * 100)}%</span>
                </div>
                <ProgressBar value={goalProgress(g)} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <Label>Life areas at a glance</Label>
        <p className="text-xs text-text-sage/60 dark:text-stone-light/60 mb-4">Activity over the last 4 weeks and your latest life-wheel score. Tap an area to open it.</p>
        <div className="divide-y divide-secondary-sage/20 dark:divide-white/10">
          {(() => { const f = focusIds(store); return Object.values(areas).filter(a => a.visible).sort((x, y) => Number(f.includes(y.id)) - Number(f.includes(x.id))); })().map(a => {
            const t = areaTrend(store, a.id);
            const isFocus = focusIds(store).includes(a.id);
            const l = TREND_LABEL[t.direction];
            return (
              <button key={a.id} type="button" onClick={() => onNavigate(a.id)} className="w-full flex items-center gap-4 py-3 text-left">
                <span className="flex-1 min-w-0 text-sm font-semibold text-text-sage dark:text-stone-light truncate">{isFocus ? '★ ' : ''}{a.title}</span>
                <MiniBars counts={t.weeks.map(w => w.count)} />
                <span className={`w-24 text-xs font-semibold ${l.tone}`}>{l.arrow} {l.text}</span>
                <span className="w-12 text-right text-xs text-text-sage/70 dark:text-stone-light/70">{t.score !== undefined ? `${t.score}/10` : '–'}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {attention.length > 0 && (
        <Card>
          <Label>Might need some attention</Label>
          <div className="space-y-3">
            {attention.map(({ a, reasons }) => (
              <button key={a.id} type="button" onClick={() => onNavigate(a.id)} className="w-full text-left p-4 rounded-2xl border border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50">
                <span className="block text-sm font-semibold text-text-sage dark:text-stone-light">{a.title}</span>
                <span className="block text-xs text-text-sage/60 dark:text-stone-light/60 mt-0.5">{reasons.join(', ')}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      <MoodTrend checkIns={dailyCheckIns} />
      <CheckInCalendar checkIns={dailyCheckIns} />
      <LifeWheelCard />
    </div>
  );
};

export default ProgressScreen;
