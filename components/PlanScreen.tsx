import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store';
import FocusAreasCard from './FocusAreasCard';
import { Goal, IntentionArea, WeeklyPriority } from '../types';
import {
  localDate, addDays, weekStartOf, weekDates, weekLabel, parseLocal,
  quarterOf, quarterLabel, weeksLeftInQuarter,
} from '../services/dates';
import MinimalIcon from './MinimalIcon';

// ---------- shared bits ----------

const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <section className="rounded-[32px] p-6 sm:p-10 shadow-sm bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10">
    {children}
  </section>
);

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[11px] font-black uppercase tracking-[0.25em] text-accent-sage mb-3">{children}</p>
);

const H3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light">{children}</h3>
);

const inputClass =
  'w-full bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/40 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-text-sage dark:text-stone-light outline-none focus:border-accent-sage';

const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button
    {...props}
    className={`px-6 py-3 rounded-2xl bg-text-sage dark:bg-stone-light text-white dark:text-text-sage text-xs font-black uppercase tracking-widest hover:bg-accent-sage transition-colors disabled:opacity-40 ${className}`}
  />
);

const LinkButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button {...props} type="button" className={`text-xs font-black uppercase tracking-widest text-accent-sage disabled:opacity-40 ${className}`} />
);

const Check: React.FC<{ on: boolean }> = ({ on }) => (
  <span className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${on ? 'bg-accent-sage border-accent-sage' : 'border-secondary-sage'}`}>
    {on && <MinimalIcon icon="check" size={14} color="text-white" />}
  </span>
);

const ProgressBar: React.FC<{ value: number }> = ({ value }) => (
  <div className="h-2 rounded-full bg-primary-sage dark:bg-white/10 overflow-hidden">
    <div className="h-full bg-accent-sage rounded-full transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
  </div>
);

const uid = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const goalProgress = (g: Goal) => (g.milestones.length ? g.milestones.filter(m => m.done).length / g.milestones.length : g.status === 'done' ? 1 : 0);

// ---------- goal editor ----------

const GoalEditor: React.FC<{ areas: IntentionArea[]; initial?: Goal; onDone: () => void }> = ({ areas, initial, onDone }) => {
  const { saveGoal, goals } = useAppStore();
  const [areaId, setAreaId] = useState(initial?.areaId || areas[0]?.id || '');
  const [title, setTitle] = useState(initial?.title || '');
  const [why, setWhy] = useState(initial?.why || '');
  const [milestones, setMilestones] = useState<string[]>(() => {
    const m = initial?.milestones.map(x => x.label) || [];
    return [...m, '', '', ''].slice(0, Math.max(3, m.length));
  });
  const activeInArea = goals.filter(g => g.areaId === areaId && g.status === 'active' && g.id !== initial?.id).length;

  const save = () => {
    const existing = initial?.milestones || [];
    saveGoal({
      id: initial?.id || uid('goal'),
      areaId,
      title: title.trim(),
      why: why.trim(),
      quarter: initial?.quarter || quarterOf(),
      milestones: milestones
        .map((label, i) => ({ label: label.trim(), i }))
        .filter(m => m.label)
        .map(({ label, i }) => ({ id: existing[i]?.id || uid('ms'), label, done: existing[i]?.label === label ? existing[i].done : false })),
      status: initial?.status || 'active',
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
    onDone();
  };

  return (
    <div className="space-y-4 p-5 rounded-3xl bg-primary-sage/50 dark:bg-white/5">
      <div>
        <Label>Life area</Label>
        <select className={inputClass} value={areaId} onChange={e => setAreaId(e.target.value)}>
          {areas.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
        </select>
        {activeInArea >= 2 && (
          <p className="text-xs text-accent-coral mt-2">You already have {activeInArea} goals here this quarter. Fewer goals usually means more progress.</p>
        )}
      </div>
      <div>
        <Label>Goal for the next 90 days</Label>
        <input className={inputClass} placeholder="e.g. Run 5 km without stopping" value={title} onChange={e => setTitle(e.target.value)} />
      </div>
      <div>
        <Label>Why it matters to me</Label>
        <textarea className={inputClass} rows={2} placeholder="How reaching this moves me toward my highest self" value={why} onChange={e => setWhy(e.target.value)} />
      </div>
      <div>
        <Label>Milestones along the way</Label>
        <div className="space-y-2">
          {milestones.map((m, i) => (
            <input key={i} className={inputClass} placeholder={`Milestone ${i + 1}`} value={m} onChange={e => setMilestones(prev => prev.map((x, j) => (j === i ? e.target.value : x)))} />
          ))}
        </div>
        <LinkButton className="mt-2" onClick={() => setMilestones(prev => [...prev, ''])}>+ Add milestone</LinkButton>
      </div>
      <div className="flex flex-wrap gap-4 items-center">
        <PrimaryButton type="button" onClick={save} disabled={!title.trim() || !areaId}>Save goal</PrimaryButton>
        <LinkButton className="text-text-sage/50" onClick={onDone}>Cancel</LinkButton>
      </div>
    </div>
  );
};

// ---------- week plan editor ----------

const WeekPlanEditor: React.FC<{ weekStart: string; goals: Goal[]; areaTitle: (id: string) => string; onDone: () => void }> = ({ weekStart, goals, areaTitle, onDone }) => {
  const { weeklyPlans, saveWeeklyPlan } = useAppStore();
  const existing = weeklyPlans[weekStart]?.priorities || [];
  const [rows, setRows] = useState<WeeklyPriority[]>(() =>
    [...existing, ...Array.from({ length: 3 }, () => ({ id: uid('pri'), text: '', goalId: '', done: false }))].slice(0, 3)
  );

  const update = (i: number, patch: Partial<WeeklyPriority>) => setRows(prev => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const save = () => {
    saveWeeklyPlan({
      weekStart,
      priorities: rows.filter(r => r.text.trim()).map(r => ({ ...r, text: r.text.trim(), goalId: r.goalId || undefined })),
      plannedAt: new Date().toISOString(),
    });
    onDone();
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-text-sage/70 dark:text-stone-light/70">
        Choose up to three things that would make this week a step toward your goals. Link each one to the goal it moves forward.
      </p>
      {rows.map((r, i) => (
        <div key={r.id} className="space-y-2">
          <input className={inputClass} placeholder={`Priority ${i + 1}`} value={r.text} onChange={e => update(i, { text: e.target.value })} />
          <select className={inputClass} value={r.goalId || ''} onChange={e => update(i, { goalId: e.target.value })}>
            <option value="">Not linked to a goal</option>
            {goals.map(g => <option key={g.id} value={g.id}>Moves forward: {g.title} ({areaTitle(g.areaId)})</option>)}
          </select>
        </div>
      ))}
      <div className="flex flex-wrap gap-4 items-center">
        <PrimaryButton type="button" onClick={save} disabled={!rows.some(r => r.text.trim())}>Save my week</PrimaryButton>
        <LinkButton className="text-text-sage/50" onClick={onDone}>Cancel</LinkButton>
      </div>
    </div>
  );
};

// ---------- weekly review ----------

const WeeklyReviewPanel: React.FC<{ weekStart: string; onDone: () => void }> = ({ weekStart, onDone }) => {
  const store = useAppStore();
  const { dailyCheckIns = {}, areas, weeklyPlans, goals, saveWeeklyReview } = store;
  const plan = weeklyPlans[weekStart];
  const days = weekDates(weekStart);

  const stats = useMemo(() => {
    const checkIns = days.map(d => dailyCheckIns[d]).filter(Boolean);
    const moods = checkIns.flatMap(c => [c?.morning?.mood, c?.evening?.mood]).filter((m): m is number => !!m);
    const avgMood = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null;
    const habitTicks = (Object.values(areas) as IntentionArea[]).flatMap(a => a.items).reduce(
      (n, i) => n + (i.dailyCompletions || []).filter(d => days.includes(d)).length, 0);
    const wins = checkIns.map(c => c?.evening?.win).filter((w): w is string => !!w && !!w.trim());
    const reframes = checkIns.filter(c => c?.evening?.reframe?.trim()).length;
    const daysCheckedIn = checkIns.filter(c => c?.morning || c?.evening).length;
    const pri = plan?.priorities || [];
    return { avgMood, habitTicks, wins, reframes, daysCheckedIn, priDone: pri.filter(p => p.done).length, priTotal: pri.length };
  }, [days, dailyCheckIns, areas, plan]);

  const [wentWell, setWentWell] = useState(plan?.review?.wentWell || '');
  const [learned, setLearned] = useState(plan?.review?.learned || '');
  const [adjust, setAdjust] = useState(plan?.review?.adjust || '');

  const save = () => {
    saveWeeklyReview(weekStart, { wentWell: wentWell.trim(), learned: learned.trim(), adjust: adjust.trim(), completedAt: new Date().toISOString() });
    onDone();
  };

  const Stat: React.FC<{ value: string; label: string }> = ({ value, label }) => (
    <div className="p-4 rounded-2xl bg-primary-sage/60 dark:bg-white/5">
      <p className="text-2xl font-header font-black text-text-sage dark:text-stone-light">{value}</p>
      <p className="text-xs text-text-sage/60 dark:text-stone-light/60">{label}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-text-sage/70 dark:text-stone-light/70">Week of {weekLabel(weekStart)}. Look back kindly, then choose one thing to adjust.</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat value={`${stats.daysCheckedIn}/7`} label="days checked in" />
        <Stat value={stats.avgMood ? stats.avgMood.toFixed(1) : '–'} label="average mood" />
        <Stat value={stats.priTotal ? `${stats.priDone}/${stats.priTotal}` : '–'} label="priorities done" />
        <Stat value={String(stats.habitTicks)} label="habits ticked" />
      </div>
      {plan?.priorities.length ? (
        <div>
          <Label>This week's priorities</Label>
          <ul className="space-y-1 text-sm text-text-sage dark:text-stone-light">
            {plan.priorities.map(p => {
              const g = goals.find(x => x.id === p.goalId);
              return <li key={p.id}>{p.done ? '✓' : '○'} {p.text}{g ? <span className="text-text-sage/50 dark:text-stone-light/50"> · {g.title}</span> : null}</li>;
            })}
          </ul>
        </div>
      ) : null}
      {stats.wins.length > 0 && (
        <div>
          <Label>Wins you recorded</Label>
          <ul className="space-y-1 text-sm text-text-sage dark:text-stone-light list-disc pl-5">
            {stats.wins.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}
      <div>
        <Label>What went well?</Label>
        <textarea className={inputClass} rows={2} value={wentWell} onChange={e => setWentWell(e.target.value)} />
      </div>
      <div>
        <Label>What did I learn about myself?</Label>
        <textarea className={inputClass} rows={2} value={learned} onChange={e => setLearned(e.target.value)} />
      </div>
      <div>
        <Label>One thing I'll adjust next week</Label>
        <textarea className={inputClass} rows={2} value={adjust} onChange={e => setAdjust(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-4 items-center">
        <PrimaryButton type="button" onClick={save}>Save review</PrimaryButton>
        <LinkButton className="text-text-sage/50" onClick={onDone}>Cancel</LinkButton>
      </div>
    </div>
  );
};

// ---------- main screen ----------

const PlanScreen: React.FC = () => {
  const store = useAppStore();
  const { areas, goals = [], weeklyPlans = {}, futureSelfVision, dailyCheckIns = {}, toggleGoalMilestone, setGoalStatus, togglePriorityDone } = store;

  const today = new Date();
  const thisWeek = weekStartOf(today);
  const lastWeek = weekStartOf(addDays(today, -7));
  const nextWeek = weekStartOf(addDays(today, 7));
  const isWeekend = today.getDay() === 0 || today.getDay() === 6;

  const visibleAreas = (Object.values(areas) as IntentionArea[]).filter(a => a.visible);
  const areaTitle = (id: string) => areas[id]?.title || 'Area';
  const activeGoals = goals.filter(g => g.status === 'active');

  // Which week should be reviewed (if any), and which week is being planned.
  const lastWeekHadActivity = !!weeklyPlans[lastWeek] || weekDates(lastWeek).some(d => dailyCheckIns[d]);
  const reviewWeek = isWeekend && !weeklyPlans[thisWeek]?.review
    ? thisWeek
    : lastWeekHadActivity && !weeklyPlans[lastWeek]?.review ? lastWeek : null;
  const planWeek = isWeekend && weeklyPlans[thisWeek]?.review ? nextWeek : thisWeek;
  const plan = weeklyPlans[planWeek];

  const [mode, setMode] = useState<'none' | 'review' | 'plan'>('none');
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | 'new' | null>(null);
  const [showPast, setShowPast] = useState(false);

  const pastReviews = Object.values(weeklyPlans)
    .filter(p => p.review && p.weekStart !== reviewing)
    .sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    .slice(0, 6);

  const vision = (areaId: string) => {
    const v = futureSelfVision?.areaVisions?.[areaId];
    return v?.ultimate || v?.emerging || v?.proximity || '';
  };

  const areasToShow = visibleAreas.filter(a => goals.some(g => g.areaId === a.id && g.status !== 'dropped'));

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-500">
      <header className="space-y-3">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-accent-sage">{quarterLabel(quarterOf(today))} · {weeksLeftInQuarter(today)} weeks left</p>
        <h2 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light tracking-tight">Plan</h2>
        <p className="text-sm text-text-sage/70 dark:text-stone-light/70">Your vision becomes 90-day goals, your goals become this week's priorities, and your priorities become today's actions.</p>
      </header>

      {/* Weekly review */}
      {reviewWeek && mode !== 'review' && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-3xl bg-accent-coral/10 border border-accent-coral/30">
          <div>
            <p className="font-semibold text-text-sage dark:text-stone-light">Time for your weekly review</p>
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">About 10 minutes. Week of {weekLabel(reviewWeek)}.</p>
          </div>
          <PrimaryButton type="button" onClick={() => { setReviewing(reviewWeek); setMode('review'); }}>Start review</PrimaryButton>
        </div>
      )}

      {mode === 'review' && reviewing && (
        <Card>
          <div className="mb-6"><H3>Weekly review</H3></div>
          <WeeklyReviewPanel weekStart={reviewing} onDone={() => { setMode('none'); setReviewing(null); }} />
        </Card>
      )}

      <FocusAreasCard />

      {/* This week */}
      <Card>
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <H3>{planWeek === thisWeek ? 'This week' : 'Next week'}</H3>
            <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">{weekLabel(planWeek)}</p>
          </div>
          {plan?.priorities.length && mode !== 'plan' ? <LinkButton onClick={() => setMode('plan')}>Edit</LinkButton> : null}
        </div>
        {mode === 'plan' || !plan?.priorities.length ? (
          mode === 'plan' ? (
            <WeekPlanEditor weekStart={planWeek} goals={activeGoals} areaTitle={areaTitle} onDone={() => setMode('none')} />
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-text-sage/70 dark:text-stone-light/70">You haven't chosen this week's priorities yet.</p>
              <PrimaryButton type="button" onClick={() => setMode('plan')}>Plan my week</PrimaryButton>
            </div>
          )
        ) : (
          <div className="space-y-2">
            {plan.priorities.map(p => {
              const g = goals.find(x => x.id === p.goalId);
              const daysWorked = weekDates(planWeek).filter(d => dailyCheckIns[d]?.priorityTicks?.includes(p.id)).length;
              return (
                <button key={p.id} type="button" onClick={() => togglePriorityDone(planWeek, p.id)}
                  className={`w-full flex items-start gap-4 text-left p-4 rounded-2xl border transition-all ${p.done ? 'bg-accent-sage/10 border-accent-sage/40' : 'border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50'}`}>
                  <Check on={p.done} />
                  <span>
                    <span className={`block text-sm font-semibold text-text-sage dark:text-stone-light ${p.done ? 'line-through opacity-60' : ''}`}>{p.text}</span>
                    <span className="block text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">
                      {g ? `Moves forward: ${g.title} · ${areaTitle(g.areaId)}` : 'Not linked to a goal'}
                      {daysWorked ? ` · worked on ${daysWorked} day${daysWorked === 1 ? '' : 's'}` : ''}
                    </span>
                  </span>
                </button>
              );
            })}
            <p className="text-xs text-text-sage/50 dark:text-stone-light/50 pt-2">Tick a priority when it's done for the week. On the Today screen you can mark the days you worked on it.</p>
          </div>
        )}
      </Card>

      {/* 90-day goals */}
      <Card>
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <H3>90-day goals</H3>
            <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">One or two per life area, each a step toward your vision.</p>
          </div>
          {!editingGoal && <LinkButton onClick={() => setEditingGoal('new')}>+ Add goal</LinkButton>}
        </div>

        {editingGoal === 'new' && <div className="mb-6"><GoalEditor areas={visibleAreas} onDone={() => setEditingGoal(null)} /></div>}

        {areasToShow.length === 0 && editingGoal !== 'new' ? (
          <div className="space-y-4">
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">No goals yet. Start with the one life area that matters most right now.</p>
            <PrimaryButton type="button" onClick={() => setEditingGoal('new')}>Set my first goal</PrimaryButton>
          </div>
        ) : (
          <div className="space-y-8">
            {areasToShow.map(a => (
              <div key={a.id} className="space-y-3">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-text-sage dark:text-stone-light">{a.title}</p>
                  {vision(a.id) && <p className="text-xs italic text-text-sage/60 dark:text-stone-light/60 mt-1">Vision: “{vision(a.id)}”</p>}
                </div>
                {goals.filter(g => g.areaId === a.id && g.status !== 'dropped').map(g => (
                  editingGoal !== 'new' && editingGoal?.id === g.id ? (
                    <GoalEditor key={g.id} areas={visibleAreas} initial={g} onDone={() => setEditingGoal(null)} />
                  ) : (
                    <div key={g.id} className={`p-5 rounded-3xl border ${g.status === 'done' ? 'border-accent-sage/40 bg-accent-sage/5' : 'border-secondary-sage/30 dark:border-white/10'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className={`font-semibold text-text-sage dark:text-stone-light ${g.status === 'done' ? 'line-through opacity-60' : ''}`}>{g.title}</p>
                          {g.why && <p className="text-xs text-text-sage/60 dark:text-stone-light/60 mt-1">Why: {g.why}</p>}
                          {g.quarter !== quarterOf(today) && <p className="text-[10px] uppercase tracking-widest text-accent-coral mt-1">Set in {g.quarter.replace('-', ' ')}</p>}
                        </div>
                        <span className="text-sm font-black text-accent-sage">{Math.round(goalProgress(g) * 100)}%</span>
                      </div>
                      <div className="my-3"><ProgressBar value={goalProgress(g)} /></div>
                      <div className="space-y-1">
                        {g.milestones.map(m => (
                          <button key={m.id} type="button" onClick={() => toggleGoalMilestone(g.id, m.id)} className="w-full flex items-start gap-3 text-left py-1.5">
                            <Check on={m.done} />
                            <span className={`text-sm text-text-sage dark:text-stone-light ${m.done ? 'line-through opacity-60' : ''}`}>{m.label}</span>
                          </button>
                        ))}
                      </div>
                      {a.items.some(i => i.goalId === g.id) && (
                        <div className="mt-3 pt-3 border-t border-secondary-sage/20 dark:border-white/10">
                          <p className="text-[10px] font-black uppercase tracking-widest text-text-sage/50 dark:text-stone-light/50 mb-1">Supporting intentions</p>
                          {a.items.filter(i => i.goalId === g.id).map(i => (
                            <p key={i.id} className="text-sm text-text-sage/80 dark:text-stone-light/80">• {i.result}{i.goalDate === 'Daily' ? ' (daily)' : ''}</p>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-4 mt-4">
                        <LinkButton onClick={() => setEditingGoal(g)}>Edit</LinkButton>
                        {g.status === 'active'
                          ? <LinkButton onClick={() => setGoalStatus(g.id, 'done')}>Mark achieved</LinkButton>
                          : <LinkButton onClick={() => setGoalStatus(g.id, 'active')}>Reopen</LinkButton>}
                        {g.status === 'active' && <LinkButton className="text-text-sage/40" onClick={() => setGoalStatus(g.id, 'dropped')}>Let it go</LinkButton>}
                      </div>
                    </div>
                  )
                ))}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Past reviews */}
      {pastReviews.length > 0 && (
        <Card>
          <div className="flex items-center justify-between">
            <H3>Past reviews</H3>
            <LinkButton onClick={() => setShowPast(s => !s)}>{showPast ? 'Hide' : 'Show'}</LinkButton>
          </div>
          {showPast && (
            <div className="space-y-5 mt-6">
              {pastReviews.map(p => (
                <div key={p.weekStart} className="text-sm text-text-sage dark:text-stone-light space-y-1">
                  <p className="text-xs font-black uppercase tracking-widest text-accent-sage">{weekLabel(p.weekStart)}</p>
                  {p.review?.wentWell && <p><span className="font-semibold">Went well:</span> {p.review.wentWell}</p>}
                  {p.review?.learned && <p><span className="font-semibold">Learned:</span> {p.review.learned}</p>}
                  {p.review?.adjust && <p><span className="font-semibold">Adjusting:</span> {p.review.adjust}</p>}
                  <LinkButton onClick={() => { setReviewing(p.weekStart); setMode('review'); window.scrollTo(0, 0); }}>Edit</LinkButton>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default PlanScreen;
