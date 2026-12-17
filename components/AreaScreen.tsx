// Life area overview: vision, 90-day goals, this week's priorities and intentions on one screen.
// New intentions are added through a short step-by-step flow instead of the long form.
import React, { useState } from 'react';
import { useAppStore } from '../store';
import { IntentionItem } from '../types';
import { localDate, addDays, weekStartOf, weekDates } from '../services/dates';
import { goalProgress } from './PlanScreen';
import { Card, Label, H3, inputClass, PrimaryButton, LinkButton, ProgressBar } from './ui';
import MinimalIcon from './MinimalIcon';
import IntentionForm from './IntentionForm';
import AreaTrendCard from './AreaTrendCard';
import { focusIds, toggleFocus, MAX_FOCUS } from '../services/focus';
import { quarterOf } from '../services/dates';

const Check: React.FC<{ on: boolean }> = ({ on }) => (
  <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${on ? 'bg-accent-sage border-accent-sage' : 'border-secondary-sage'}`}>
    {on && <MinimalIcon icon="check" size={14} color="text-white" />}
  </span>
);

const FEELINGS = ['Calm', 'Confident', 'Grateful', 'Energised', 'Proud', 'Loved', 'Free', 'Focused'];

const starterAffirmations = (result: string, action: string, feeling: string) => {
  const clean = (t: string) => t.trim().replace(/^i (intend to|will|want to)\s+/i, '').replace(/[.!]+$/, '');
  const r = clean(result), a = clean(action), f = feeling.trim().replace(/[.!]+$/, '').toLowerCase();
  return [
    r ? (/^i\s/i.test(r) ? `I${r.slice(1)}.` : `I am becoming someone who ${r.charAt(0).toLowerCase() + r.slice(1)}.`) : '',
    a ? `Every day I show up: ${a.charAt(0).toLowerCase() + a.slice(1)}.` : '',
    f ? `I allow myself to feel ${f}.` : 'I am worthy of what I am building.',
  ];
};

// ---------- step-by-step intention flow ----------
const IntentionWizard: React.FC<{ areaId: string; initial?: IntentionItem; onDone: () => void }> = ({ areaId, initial, onDone }) => {
  const { areas, goals, updateArea, user } = useAppStore();
  const area = areas[areaId];
  const areaGoals = goals.filter(g => g.areaId === areaId && (g.status === 'active' || g.id === initial?.goalId));
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(initial?.result || '');
  const [action, setAction] = useState(initial?.action || '');
  const [daily, setDaily] = useState(initial ? initial.goalDate === 'Daily' : true);
  const [date, setDate] = useState(initial && initial.goalDate !== 'Daily' ? initial.goalDate : localDate(addDays(new Date(), 30)));
  const [feeling, setFeeling] = useState(initial?.feeling || '');
  const [thought, setThought] = useState(initial?.thought || '');
  const [goalId, setGoalId] = useState(initial?.goalId || (areaGoals.length === 1 ? areaGoals[0].id : ''));
  const [affirmations, setAffirmations] = useState<string[]>(initial?.affirmations?.length ? [...initial.affirmations, '', '', ''].slice(0, 3) : ['', '', '']);

  const steps = ['What you want', 'Your small action', 'How you want to feel', 'Link and affirm'];
  const canNext = [result.trim(), action.trim(), true, true][step];

  const save = () => {
    const base: IntentionItem = initial || {
      id: `item-${Date.now()}`, userId: user?.id || '', result: '', thought: '', feeling: '', action: '',
      status: 'on-track', goalDate: 'Daily', dailyCompletions: [], milestones: [],
    } as IntentionItem;
    const item: IntentionItem = {
      ...base, result: result.trim(), action: action.trim(), feeling: feeling.trim(), thought: thought.trim(),
      goalDate: daily ? 'Daily' : date, goalId: goalId || undefined, affirmations: affirmations.map(a => a.trim()),
    };
    const items = initial ? area.items.map(i => (i.id === initial.id ? item : i)) : [...area.items, item];
    updateArea({ ...area, items });
    onDone();
  };

  return (
    <Card className="border-accent-sage/40">
      <div className="flex items-center justify-between mb-2">
        <Label>{initial ? 'Edit intention' : 'New intention'} · step {step + 1} of {steps.length}</Label>
        <LinkButton onClick={onDone}>Cancel</LinkButton>
      </div>
      <div className="flex gap-1.5 mb-6">{steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-accent-sage' : 'bg-primary-sage dark:bg-white/10'}`} />)}</div>
      <H3>{steps[step]}</H3>

      <div className="mt-5 space-y-4">
        {step === 0 && (
          <>
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">Describe it as if it's already true, in a sentence.</p>
            <textarea autoFocus rows={3} className={inputClass} value={result} onChange={e => setResult(e.target.value)} placeholder="e.g. I feel strong and run 5 km easily" aria-label="What you want" />
          </>
        )}
        {step === 1 && (
          <>
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">One small, repeatable step that moves you toward it.</p>
            <textarea autoFocus rows={2} className={inputClass} value={action} onChange={e => setAction(e.target.value)} placeholder="e.g. A 20-minute walk after lunch" aria-label="Your small action" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setDaily(true)} className={`px-4 py-2 rounded-full text-sm ${daily ? 'bg-text-sage text-white dark:bg-stone-light dark:text-text-sage' : 'border border-secondary-sage/40 text-text-sage dark:text-stone-light'}`}>Daily habit</button>
              <button type="button" onClick={() => setDaily(false)} className={`px-4 py-2 rounded-full text-sm ${!daily ? 'bg-text-sage text-white dark:bg-stone-light dark:text-text-sage' : 'border border-secondary-sage/40 text-text-sage dark:text-stone-light'}`}>By a date</button>
            </div>
            {!daily && <input type="date" className={inputClass} value={date} onChange={e => setDate(e.target.value)} aria-label="Target date" />}
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">Pick a feeling or type your own. Optional.</p>
            <div className="flex flex-wrap gap-2">
              {FEELINGS.map(f => (
                <button key={f} type="button" onClick={() => setFeeling(feeling === f ? '' : f)} className={`px-4 py-2 rounded-full text-sm ${feeling === f ? 'bg-accent-sage text-white' : 'border border-secondary-sage/40 text-text-sage dark:text-stone-light'}`}>{f}</button>
              ))}
            </div>
            <input className={inputClass} value={feeling} onChange={e => setFeeling(e.target.value)} placeholder="Or your own word" aria-label="Feeling" />
            <label className="block space-y-2">
              <span className="text-sm text-text-sage/70 dark:text-stone-light/70">A belief that helps (optional)</span>
              <input className={inputClass} value={thought} onChange={e => setThought(e.target.value)} placeholder="e.g. I am someone who keeps promises to myself" />
            </label>
          </>
        )}
        {step === 3 && (
          <>
            <label className="block space-y-2">
              <span className="text-sm text-text-sage/70 dark:text-stone-light/70">Which 90-day goal does this support?</span>
              {areaGoals.length ? (
                <select className={inputClass} value={goalId} onChange={e => setGoalId(e.target.value)} aria-label="Linked goal">
                  <option value="">Not linked to a goal</option>
                  {areaGoals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
                </select>
              ) : (
                <p className="text-sm text-text-sage/60 dark:text-stone-light/60">No 90-day goal for {area.title} yet. You can add one on the Plan page later.</p>
              )}
            </label>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-sage/70 dark:text-stone-light/70">Affirmations to read each morning (optional)</span>
                <LinkButton onClick={() => { const s = starterAffirmations(result, action, feeling); setAffirmations(a => a.map((x, i) => x.trim() ? x : s[i])); }}>Suggest</LinkButton>
              </div>
              {affirmations.map((a, i) => (
                <input key={i} className={inputClass} value={a} onChange={e => setAffirmations(arr => arr.map((x, j) => (j === i ? e.target.value : x)))} placeholder={`Affirmation ${i + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-4 mt-8">
        {step > 0 && <LinkButton onClick={() => setStep(s => s - 1)}>Back</LinkButton>}
        <div className="flex-1" />
        {step < steps.length - 1
          ? <PrimaryButton disabled={!canNext} onClick={() => setStep(s => s + 1)}>Next</PrimaryButton>
          : <PrimaryButton onClick={save}>{initial ? 'Save changes' : 'Save intention'}</PrimaryButton>}
      </div>
    </Card>
  );
};

// ---------- overview ----------
const AreaScreen: React.FC<{ areaId: string; onNavigate: (id: string) => void }> = ({ areaId, onNavigate }) => {
  const { areas, goals, weeklyPlans, futureSelfVision, dailyCheckIns, toggleItemCompletion, toggleGoalMilestone, togglePriorityTick, updateArea, updateVision, setFocusAreas } = useAppStore();
  const focus = focusIds(useAppStore.getState());
  const isFocus = focus.includes(areaId);
  const area = areas[areaId];
  const [editing, setEditing] = useState<IntentionItem | 'new' | null>(null);
  const [detailed, setDetailed] = useState(false);
  const [visionDraft, setVisionDraft] = useState<string | null>(null);
  const today = localDate();
  const week = weekStartOf();
  const days = weekDates(week);

  if (detailed) {
    return (
      <div className="space-y-6">
        <button type="button" onClick={() => setDetailed(false)} className="text-xs font-black uppercase tracking-widest text-accent-sage">← Back to {area.title} overview</button>
        <IntentionForm areaId={areaId} />
      </div>
    );
  }

  const v = futureSelfVision?.areaVisions?.[areaId];
  const vision = v?.ultimate || v?.emerging || v?.proximity || '';
  const areaGoals = goals.filter(g => g.areaId === areaId && g.status === 'active');
  const saveVision = () => {
    const current = futureSelfVision?.areaVisions?.[areaId] || {};
    const key = v?.ultimate || !(v?.emerging || v?.proximity) ? 'ultimate' : v?.emerging ? 'emerging' : 'proximity';
    updateVision({ areaVisions: { ...(futureSelfVision?.areaVisions || {}), [areaId]: { ...current, [key]: (visionDraft || '').trim() } } });
    setVisionDraft(null);
  };
  const goalIds = new Set(areaGoals.map(g => g.id));
  const priorities = (weeklyPlans[week]?.priorities || []).filter(p => p.goalId && goalIds.has(p.goalId));
  const ticks = dailyCheckIns[today]?.priorityTicks || [];
  const daily = area.items.filter(i => i.goalDate === 'Daily');
  const dated = area.items.filter(i => i.goalDate !== 'Daily');
  const weekCount = (i: IntentionItem) => (i.dailyCompletions || []).filter(d => days.includes(d)).length;
  const goalTitle = (id?: string) => goals.find(g => g.id === id)?.title;

  const remove = (i: IntentionItem) => {
    if (!window.confirm(`Delete "${i.result}"?`)) return;
    updateArea({ ...area, items: area.items.filter(x => x.id !== i.id) });
  };

  const IntentionCard: React.FC<{ i: IntentionItem }> = ({ i }) => {
    const done = (i.dailyCompletions || []).includes(today);
    const isDaily = i.goalDate === 'Daily';
    return (
      <div className="p-5 rounded-3xl border border-secondary-sage/30 dark:border-white/10 space-y-3">
        <div className="flex items-start gap-4">
          {isDaily && (
            <button type="button" onClick={() => toggleItemCompletion(areaId, i.id, today)} aria-pressed={done} aria-label={done ? 'Done today' : 'Mark done today'} className="mt-0.5">
              <Check on={done} />
            </button>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-text-sage dark:text-stone-light">{i.result}</p>
            {i.action && <p className="text-sm text-text-sage/70 dark:text-stone-light/70 mt-1">{i.action}</p>}
            <div className="flex flex-wrap gap-2 mt-2 text-[11px]">
              {isDaily
                ? <span className="px-3 py-1 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/70 dark:text-stone-light/70">Daily · {weekCount(i)}/7 this week</span>
                : <span className="px-3 py-1 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/70 dark:text-stone-light/70">By {i.goalDate}</span>}
              {i.feeling && <span className="px-3 py-1 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/70 dark:text-stone-light/70">Feel {i.feeling}</span>}
              {goalTitle(i.goalId) && <span className="px-3 py-1 rounded-full bg-accent-sage/15 text-accent-sage font-semibold">Goal: {goalTitle(i.goalId)}</span>}
            </div>
          </div>
        </div>
        {!!i.affirmations?.filter(a => a.trim()).length && (
          <div className="pl-10 space-y-1">{i.affirmations.filter(a => a.trim()).map((a, k) => <p key={k} className="text-sm italic text-text-sage/60 dark:text-stone-light/60">“{a}”</p>)}</div>
        )}
        <div className="flex gap-4 pl-10">
          <LinkButton onClick={() => setEditing(i)}>Edit</LinkButton>
          <LinkButton className="text-text-sage/40" onClick={() => remove(i)}>Delete</LinkButton>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-24 animate-in fade-in duration-500">
      <header className="flex items-center gap-5">
        <span className="w-16 h-16 rounded-3xl bg-white dark:bg-stone-dark border border-secondary-sage/30 flex items-center justify-center shrink-0">
          <MinimalIcon icon={area.icon} size={28} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-accent-sage">{isFocus ? 'Focus area this quarter' : 'Life area'}</p>
          <h2 className="text-3xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light tracking-tight">{area.title}</h2>
        </div>
        <button
          type="button"
          onClick={() => setFocusAreas(quarterOf(), toggleFocus(focus, areaId))}
          disabled={!isFocus && focus.length >= MAX_FOCUS}
          aria-pressed={isFocus}
          title={!isFocus && focus.length >= MAX_FOCUS ? `You already have ${MAX_FOCUS} focus areas. Remove one on the Plan page first.` : undefined}
          className={`shrink-0 px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all disabled:opacity-40 ${isFocus ? 'bg-text-sage text-white dark:bg-stone-light dark:text-text-sage' : 'border border-secondary-sage/50 text-text-sage dark:text-stone-light'}`}
        >
          {isFocus ? '★ Focus area' : '☆ Make focus area'}
        </button>
      </header>

      <Card className="!bg-brand-midnight !border-transparent">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-white/60 mb-3">My vision</p>
        {visionDraft !== null ? (
          <div className="space-y-3">
            <textarea autoFocus rows={3} value={visionDraft} onChange={e => setVisionDraft(e.target.value)} aria-label="My vision" placeholder="Who are you in this area when you're at your best?" className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-white placeholder:text-white/40 outline-none" />
            <div className="flex gap-4">
              <button type="button" onClick={saveVision} className="px-5 py-2.5 rounded-2xl bg-white text-text-sage text-xs font-black uppercase tracking-widest">Save vision</button>
              <button type="button" onClick={() => setVisionDraft(null)} className="text-xs font-black uppercase tracking-widest text-white/70">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            {vision
              ? <p className="text-lg font-medium text-white leading-relaxed">“{vision}”</p>
              : <p className="text-sm text-white/70">Who are you in {area.title} when you're at your best? Write it in a sentence or two.</p>}
            <button type="button" onClick={() => setVisionDraft(vision)} className="mt-4 text-xs font-black uppercase tracking-widest text-white/80">{vision ? 'Edit vision' : 'Write my vision'}</button>
          </>
        )}
      </Card>

      <AreaTrendCard areaId={areaId} />

      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <Label>90-day goal{areaGoals.length === 1 ? '' : 's'}</Label>
          <LinkButton onClick={() => onNavigate('plan')}>{areaGoals.length ? 'Open Plan' : 'Set a goal'}</LinkButton>
        </div>
        {areaGoals.length === 0 ? (
          <p className="text-sm text-text-sage/60 dark:text-stone-light/60">No goal for this area this quarter. A goal gives your intentions a clear direction.</p>
        ) : (
          <div className="space-y-6">
            {areaGoals.map(g => (
              <div key={g.id} className="space-y-2">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold text-text-sage dark:text-stone-light">{g.title}</p>
                  <span className="text-sm font-black text-accent-sage">{Math.round(goalProgress(g) * 100)}%</span>
                </div>
                <ProgressBar value={goalProgress(g)} />
                {g.milestones.map(m => (
                  <button key={m.id} type="button" onClick={() => toggleGoalMilestone(g.id, m.id)} className="w-full flex items-center gap-3 text-left py-1">
                    <Check on={m.done} />
                    <span className={`text-sm text-text-sage dark:text-stone-light ${m.done ? 'line-through opacity-60' : ''}`}>{m.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </Card>

      {priorities.length > 0 && (
        <Card>
          <Label>This week's priorities</Label>
          <div className="space-y-2">
            {priorities.map(p => (
              <button key={p.id} type="button" onClick={() => togglePriorityTick(today, p.id)} className="w-full flex items-center gap-3 text-left py-1">
                <Check on={ticks.includes(p.id) || p.done} />
                <span className="text-sm text-text-sage dark:text-stone-light">{p.text}{p.done ? ' (done)' : ticks.includes(p.id) ? ' · worked on today' : ''}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {editing && <IntentionWizard key={editing === 'new' ? 'new' : editing.id} areaId={areaId} initial={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}

      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <Label>My intentions</Label>
          {!editing && <PrimaryButton onClick={() => setEditing('new')}>Add intention</PrimaryButton>}
        </div>
        {area.items.length === 0 ? (
          <p className="text-sm text-text-sage/60 dark:text-stone-light/60">Nothing here yet. Add one small intention to start.</p>
        ) : (
          <div className="space-y-6">
            {daily.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-black uppercase tracking-widest text-text-sage/50 dark:text-stone-light/50">Daily habits · tick when done today</p>
                {daily.map(i => <IntentionCard key={i.id} i={i} />)}
              </div>
            )}
            {dated.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-black uppercase tracking-widest text-text-sage/50 dark:text-stone-light/50">With a target date</p>
                {dated.map(i => <IntentionCard key={i.id} i={i} />)}
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="text-center">
        <LinkButton className="text-text-sage/50" onClick={() => setDetailed(true)}>
          Open the detailed editor{area.careerEntities !== undefined || areaId === 'career' ? ' (milestones, business and income tracking)' : ' (milestones and alignment score)'}
        </LinkButton>
      </div>
    </div>
  );
};

export default AreaScreen;
