import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store';
import { IntentionArea, IntentionItem, DailyCheckIn } from '../types';
import { getThoughtReframe } from '../services/geminiService';
import { AI_OFFLINE_MESSAGE, AI_ENABLED } from '../services/aiClient';
import { daysSinceLastBackup } from '../services/backup';
import MinimalIcon from './MinimalIcon';
import { localDate, addDays, weekStartOf, parseLocal } from '../services/dates';

// ---------- helpers ----------


// Classic cognitive-reframing questions. They work with no AI and nothing leaves the device.
const GUIDED_QUESTIONS = [
  'What is the evidence that this thought is completely true? What is the evidence against it?',
  'If a close friend told me this thought, what would I say to them?',
  'What is one small thing within my control right now?',
];

const FEELINGS = ['Calm', 'Confident', 'Grateful', 'Focused', 'Joyful', 'Loving', 'Brave', 'Peaceful'];

type FocusOption = { key: string; areaId: string; areaTitle: string; item: IntentionItem };

const isDoneToday = (item: IntentionItem, date: string) => (item.dailyCompletions || []).includes(date);

export const computeStreak = (checkIns: Record<string, DailyCheckIn>) => {
  const did = (d: Date) => {
    const c = checkIns[localDate(d)];
    return !!(c?.morning || c?.evening);
  };
  let day = new Date();
  if (!did(day)) day = addDays(day, -1); // today not done yet doesn't break the streak
  let streak = 0;
  while (did(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
};

// ---------- small UI pieces ----------

const Card: React.FC<{ children: React.ReactNode; highlight?: boolean }> = ({ children, highlight }) => (
  <section
    className={`rounded-[32px] p-6 sm:p-10 shadow-sm ${highlight ? 'bg-brand-midnight' : 'bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10'}`}
  >
    {children}
  </section>
);

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[11px] font-black uppercase tracking-[0.25em] text-accent-sage mb-3">{children}</p>
);

const inputClass =
  'w-full bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/40 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-text-sage dark:text-stone-light outline-none focus:border-accent-sage';

const MoodPicker: React.FC<{ value: number; onChange: (n: number) => void }> = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
      <button
        key={n}
        type="button"
        onClick={() => onChange(n)}
        className={`w-10 h-10 rounded-full text-sm font-black transition-all ${
          value === n
            ? 'bg-accent-coral text-white scale-110'
            : 'bg-primary-sage/60 dark:bg-white/5 text-text-sage/70 dark:text-stone-light/70 hover:bg-secondary-sage/40'
        }`}
      >
        {n}
      </button>
    ))}
  </div>
);

const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button
    {...props}
    className={`px-8 py-4 rounded-2xl bg-text-sage dark:bg-stone-light text-white dark:text-text-sage text-xs font-black uppercase tracking-widest hover:bg-accent-sage transition-colors disabled:opacity-40 ${className}`}
  />
);

// ---------- main screen ----------

interface TodayScreenProps {
  onNavigate: (view: string) => void;
}

const TodayScreen: React.FC<TodayScreenProps> = ({ onNavigate }) => {
  const store = useAppStore();
  const { user, areas, futureSelfVision, dailyCheckIns = {}, saveMorningCheckIn, saveEveningCheckIn, toggleItemCompletion, weeklyPlans = {}, goals = [], togglePriorityTick } = store;

  const today = localDate();
  const todayCheckIn = dailyCheckIns[today];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // This week's priorities (from the Plan screen).
  const thisWeek = weekStartOf();
  const weekPlan = weeklyPlans[thisWeek];
  const priorities = weekPlan?.priorities || [];
  const todayTicks = todayCheckIn?.priorityTicks || [];
  const isSunday = new Date().getDay() === 0;
  const needsReview = isSunday && !weekPlan?.review;

  // All intentions, daily ones first.
  const focusOptions: FocusOption[] = useMemo(() => {
    const list = (Object.values(areas) as IntentionArea[])
      .filter(a => a.visible)
      .flatMap(a =>
        a.items
          .filter(i => i.status !== 'completed')
          .map(i => ({ key: `${a.id}::${i.id}`, areaId: a.id, areaTitle: a.title, item: i }))
      );
    return list.sort((x, y) => Number(y.item.goalDate === 'Daily') - Number(x.item.goalDate === 'Daily'));
  }, [areas]);

  // One future-self statement per day, rotating through the areas that have a vision.
  const visionOfTheDay = useMemo(() => {
    const entries = Object.entries(futureSelfVision?.areaVisions || {})
      .map(([areaId, v]) => ({ areaId, text: v?.ultimate || v?.emerging || v?.proximity || '' }))
      .filter(e => e.text.trim() && areas[e.areaId]);
    if (entries.length === 0) return null;
    const dayNumber = Math.floor(new Date(today).getTime() / 86400000);
    const pick = entries[dayNumber % entries.length];
    return { areaTitle: areas[pick.areaId].title, text: pick.text };
  }, [futureSelfVision, areas, today]);

  const streak = computeStreak(dailyCheckIns);
  const backupAge = daysSinceLastBackup();
  const needsBackupNudge = backupAge === null || backupAge >= 7;

  // ----- morning state -----
  const [editingMorning, setEditingMorning] = useState(!todayCheckIn?.morning);
  const [mMood, setMMood] = useState(todayCheckIn?.morning?.mood || 0);
  const [mMoodWord, setMMoodWord] = useState(todayCheckIn?.morning?.moodWord || '');
  const [mFeeling, setMFeeling] = useState(todayCheckIn?.morning?.intendedFeeling || '');
  const [mFocus, setMFocus] = useState<string[]>(todayCheckIn?.morning?.focusItemIds || []);

  const toggleFocus = (key: string) =>
    setMFocus(prev => (prev.includes(key) ? prev.filter(k => k !== key) : prev.length >= 3 ? prev : [...prev, key]));

  const saveMorning = () => {
    saveMorningCheckIn(today, {
      mood: mMood,
      moodWord: mMoodWord.trim(),
      intendedFeeling: mFeeling.trim(),
      focusItemIds: mFocus,
      completedAt: new Date().toISOString(),
    });
    setEditingMorning(false);
  };

  // ----- evening state -----
  const [editingEvening, setEditingEvening] = useState(!todayCheckIn?.evening);
  const [eMood, setEMood] = useState(todayCheckIn?.evening?.mood || 0);
  const [eGratitudes, setEGratitudes] = useState<string[]>(todayCheckIn?.evening?.gratitudes || ['', '', '']);
  const [eWin, setEWin] = useState(todayCheckIn?.evening?.win || '');
  const [eThought, setEThought] = useState(todayCheckIn?.evening?.thought || '');
  const [eThoughtFeeling, setEThoughtFeeling] = useState('');
  const [eReframe, setEReframe] = useState(todayCheckIn?.evening?.reframe || '');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [guideAnswers, setGuideAnswers] = useState<string[]>(GUIDED_QUESTIONS.map(() => ''));

  const askForReframe = async () => {
    setAiLoading(true);
    setAiSuggestion(null);
    const text = await getThoughtReframe(store, eThought, eThoughtFeeling);
    if (text === AI_OFFLINE_MESSAGE) {
      // AI unavailable: fall back to the guided questions so the reframe still works.
      setShowGuide(true);
    } else {
      setAiSuggestion(text);
    }
    setAiLoading(false);
  };

  const saveEvening = () => {
    saveEveningCheckIn(today, {
      mood: eMood,
      gratitudes: eGratitudes,
      win: eWin,
      thought: eThought,
      reframe: eReframe,
      completedAt: new Date().toISOString(),
    });
    setEditingEvening(false);
  };

  const focusSelected = (todayCheckIn?.morning?.focusItemIds || [])
    .map(k => focusOptions.find(o => o.key === k))
    .filter(Boolean) as FocusOption[];
  const otherDaily = focusOptions.filter(o => o.item.goalDate === 'Daily' && !focusSelected.some(f => f.key === o.key));

  const stepsDone = [todayCheckIn?.morning, focusSelected.length > 0 && focusSelected.every(f => isDoneToday(f.item, today)), todayCheckIn?.evening].filter(Boolean).length;

  // Last 7 days at a glance.
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6);
    const key = localDate(d);
    const c = dailyCheckIns[key];
    return {
      key,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2),
      morning: !!c?.morning,
      evening: !!c?.evening,
      mood: c?.evening?.mood || c?.morning?.mood || 0,
    };
  });

  const renderItemRow = (o: FocusOption) => {
    const done = isDoneToday(o.item, today);
    return (
      <button
        key={o.key}
        type="button"
        onClick={() => toggleItemCompletion(o.areaId, o.item.id, today)}
        className={`w-full flex items-start gap-4 text-left p-4 rounded-2xl border transition-all ${
          done ? 'bg-accent-sage/10 border-accent-sage/40' : 'border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50'
        }`}
      >
        <span className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${done ? 'bg-accent-sage border-accent-sage' : 'border-secondary-sage'}`}>
          {done && <MinimalIcon icon="check" size={14} color="text-white" />}
        </span>
        <span>
          <span className={`block text-sm font-semibold text-text-sage dark:text-stone-light ${done ? 'line-through opacity-60' : ''}`}>{o.item.result}</span>
          <span className="block text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">{o.areaTitle}{o.item.action ? ` · ${o.item.action}` : ''}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-500">
      {/* Header */}
      <header className="space-y-3">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-accent-sage">
          {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h2 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light tracking-tight">
          {greeting}{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-sm text-text-sage/70 dark:text-stone-light/70">
          <span className="px-4 py-2 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10">
            {stepsDone} of 3 steps today
          </span>
          <span className="px-4 py-2 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10">
            {streak > 0 ? `${streak}-day streak` : 'Start your streak today'}
          </span>
        </div>
      </header>

      {needsBackupNudge && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-accent-coral/10 border border-accent-coral/30 text-sm text-text-sage dark:text-stone-light">
          <span>{backupAge === null ? "You haven't backed up your data yet." : `Your last backup was ${backupAge} days ago.`} Your entries live only in this browser.</span>
          <button type="button" onClick={() => onNavigate('profile')} className="text-xs font-black uppercase tracking-widest text-accent-coral">Back up now</button>
        </div>
      )}

      {/* Future self */}
      <Card highlight>
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-white/60 mb-3">Your highest self{visionOfTheDay ? ` · ${visionOfTheDay.areaTitle}` : ''}</p>
        {visionOfTheDay ? (
          <p className="text-lg sm:text-2xl font-semibold leading-relaxed text-white">“{visionOfTheDay.text}”</p>
        ) : (
          <div className="space-y-4">
            <p className="text-white/80">Write a few lines about who you are becoming. They'll show here each morning, one life area at a time.</p>
            <button type="button" onClick={() => onNavigate('future-self')} className="text-xs font-black uppercase tracking-widest text-accent-coral">Write my vision</button>
          </div>
        )}
      </Card>

      {/* Weekly plan nudges and priorities */}
      {(priorities.length === 0 || needsReview) && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10 text-sm text-text-sage dark:text-stone-light">
          <span>{needsReview ? "It's Sunday. Take 10 minutes to review your week and plan the next one." : "You haven't chosen this week's priorities yet."}</span>
          <button type="button" onClick={() => onNavigate('plan')} className="text-xs font-black uppercase tracking-widest text-accent-coral">
            {needsReview ? 'Review my week' : 'Plan my week'}
          </button>
        </div>
      )}

      {priorities.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light">This week's priorities</h3>
            <button type="button" onClick={() => onNavigate('plan')} className="text-xs font-black uppercase tracking-widest text-accent-sage">Plan</button>
          </div>
          <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mb-4">Tick the ones you moved forward today.</p>
          <div className="space-y-2">
            {priorities.map(p => {
              const g = goals.find(x => x.id === p.goalId);
              const on = todayTicks.includes(p.id);
              return (
                <button key={p.id} type="button" onClick={() => togglePriorityTick(today, p.id)}
                  className={`w-full flex items-start gap-4 text-left p-4 rounded-2xl border transition-all ${on ? 'bg-accent-sage/10 border-accent-sage/40' : 'border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50'}`}>
                  <span className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${on ? 'bg-accent-sage border-accent-sage' : 'border-secondary-sage'}`}>
                    {on && <MinimalIcon icon="check" size={14} color="text-white" />}
                  </span>
                  <span>
                    <span className={`block text-sm font-semibold text-text-sage dark:text-stone-light ${p.done ? 'opacity-60' : ''}`}>{p.text}{p.done ? ' (done for the week)' : ''}</span>
                    {g && <span className="block text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">Moves forward: {g.title} · {areas[g.areaId]?.title}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Morning */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light">Morning check-in</h3>
          {todayCheckIn?.morning && !editingMorning && (
            <button type="button" onClick={() => setEditingMorning(true)} className="text-xs font-black uppercase tracking-widest text-accent-sage">Edit</button>
          )}
        </div>

        {editingMorning ? (
          <div className="space-y-8">
            <div>
              <Label>How do I feel right now? (1 to 10)</Label>
              <MoodPicker value={mMood} onChange={setMMood} />
              <input className={`${inputClass} mt-3`} placeholder="One word for it (optional)" value={mMoodWord} onChange={e => setMMoodWord(e.target.value)} />
            </div>

            <div>
              <Label>How do I choose to feel today?</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {FEELINGS.map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMFeeling(f)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${mFeeling === f ? 'bg-accent-sage text-white' : 'bg-primary-sage/60 dark:bg-white/5 text-text-sage/70 dark:text-stone-light/70'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <input className={inputClass} placeholder="Or write your own" value={mFeeling} onChange={e => setMFeeling(e.target.value)} />
            </div>

            <div>
              <Label>My focus for today (choose up to 3)</Label>
              {focusOptions.length === 0 ? (
                <p className="text-sm text-text-sage/60 dark:text-stone-light/60">
                  You have no intentions yet. Add some in a life area from the menu, then come back.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                  {focusOptions.map(o => {
                    const selected = mFocus.includes(o.key);
                    return (
                      <button
                        key={o.key}
                        type="button"
                        onClick={() => toggleFocus(o.key)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all ${selected ? 'border-accent-coral bg-accent-coral/5' : 'border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50'}`}
                      >
                        <span className="block text-sm font-semibold text-text-sage dark:text-stone-light">{o.item.result}</span>
                        <span className="block text-xs text-text-sage/50 dark:text-stone-light/50 mt-1">
                          {o.areaTitle}{o.item.goalDate === 'Daily' ? ' · daily' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <PrimaryButton type="button" onClick={saveMorning} disabled={!mMood}>Start my day</PrimaryButton>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-sm text-text-sage/70 dark:text-stone-light/70">
              Started the day at {todayCheckIn?.morning?.mood}/10{todayCheckIn?.morning?.moodWord ? ` (${todayCheckIn.morning.moodWord})` : ''}.
              {todayCheckIn?.morning?.intendedFeeling ? ` Choosing to feel ${todayCheckIn.morning.intendedFeeling.toLowerCase()} today.` : ''}
            </p>
            {focusSelected.length > 0 && (
              <div className="space-y-2">
                <Label>Today's focus</Label>
                {focusSelected.map(renderItemRow)}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Other daily habits */}
      {otherDaily.length > 0 && (
        <Card>
          <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light mb-6">Daily habits</h3>
          <div className="space-y-2">{otherDaily.map(renderItemRow)}</div>
        </Card>
      )}

      {/* Evening */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light">Evening reflection</h3>
          {todayCheckIn?.evening && !editingEvening && (
            <button type="button" onClick={() => setEditingEvening(true)} className="text-xs font-black uppercase tracking-widest text-accent-sage">Edit</button>
          )}
        </div>

        {editingEvening ? (
          <div className="space-y-8">
            {hour < 17 && !todayCheckIn?.evening && (
              <p className="text-sm text-text-sage/50 dark:text-stone-light/50">Come back tonight to close your day. It takes about five minutes.</p>
            )}
            <div>
              <Label>How do I feel now? (1 to 10)</Label>
              <MoodPicker value={eMood} onChange={setEMood} />
            </div>

            <div>
              <Label>Three things I'm grateful for</Label>
              <div className="space-y-2">
                {eGratitudes.map((g, i) => (
                  <input
                    key={i}
                    className={inputClass}
                    placeholder={`${i + 1}.`}
                    value={g}
                    onChange={e => setEGratitudes(prev => prev.map((p, j) => (j === i ? e.target.value : p)))}
                  />
                ))}
              </div>
            </div>

            <div>
              <Label>One win today (saved as evidence)</Label>
              <textarea className={inputClass} rows={2} placeholder="Something I did that my highest self would be proud of" value={eWin} onChange={e => setEWin(e.target.value)} />
            </div>

            <div>
              <Label>A thought to reframe</Label>
              <textarea className={inputClass} rows={2} placeholder="A thought that held me back today" value={eThought} onChange={e => setEThought(e.target.value)} />
              <input className={`${inputClass} mt-2`} placeholder="How did that thought make me feel?" value={eThoughtFeeling} onChange={e => setEThoughtFeeling(e.target.value)} />
              <div className="flex flex-wrap items-center gap-3 mt-3">
                {AI_ENABLED && <button
                  type="button"
                  onClick={askForReframe}
                  disabled={!eThought.trim() || aiLoading}
                  className="px-5 py-2.5 rounded-2xl border border-accent-sage/50 text-accent-sage text-xs font-black uppercase tracking-widest disabled:opacity-40"
                >
                  {aiLoading ? 'Thinking…' : 'Help me reframe it'}
                </button>}
                {!showGuide && (
                  <button
                    type="button"
                    onClick={() => setShowGuide(true)}
                    disabled={!eThought.trim()}
                    className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest disabled:opacity-40 ${AI_ENABLED ? 'text-text-sage/60 dark:text-stone-light/60' : 'border border-accent-sage/50 text-accent-sage'}`}
                  >
                    {AI_ENABLED ? 'Work through it myself' : 'Help me reframe it'}
                  </button>
                )}
              </div>
              {showGuide && (
                <div className="mt-3 p-4 rounded-2xl bg-primary-sage/60 dark:bg-white/5 space-y-4">
                  <p className="text-xs text-text-sage/60 dark:text-stone-light/60">Answer briefly. These are just for you, to loosen the thought's grip.</p>
                  {GUIDED_QUESTIONS.map((q, i) => (
                    <div key={i}>
                      <p className="text-sm font-semibold text-text-sage dark:text-stone-light mb-2">{q}</p>
                      <textarea
                        className={inputClass}
                        rows={2}
                        value={guideAnswers[i]}
                        onChange={e => setGuideAnswers(prev => prev.map((a, j) => (j === i ? e.target.value : a)))}
                      />
                    </div>
                  ))}
                  <p className="text-sm font-semibold text-text-sage dark:text-stone-light">Now, what would my highest self think instead? Write it below.</p>
                </div>
              )}
              {aiSuggestion && (
                <div className="mt-3 p-4 rounded-2xl bg-accent-sage/10 text-sm text-text-sage dark:text-stone-light space-y-2">
                  <p>{aiSuggestion}</p>
                  <button type="button" onClick={() => setEReframe(aiSuggestion)} className="text-xs font-black uppercase tracking-widest text-accent-sage">Use this</button>
                </div>
              )}
              <textarea className={`${inputClass} mt-3`} rows={2} placeholder="What my highest self would think instead" value={eReframe} onChange={e => setEReframe(e.target.value)} />
            </div>

            <PrimaryButton type="button" onClick={saveEvening} disabled={!eMood}>Close my day</PrimaryButton>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-text-sage/70 dark:text-stone-light/70">
            <p>Ended the day at {todayCheckIn?.evening?.mood}/10.</p>
            {todayCheckIn?.evening?.win && <p><span className="font-semibold text-text-sage dark:text-stone-light">Win:</span> {todayCheckIn.evening.win}</p>}
            {todayCheckIn?.evening?.reframe && <p><span className="font-semibold text-text-sage dark:text-stone-light">New thought:</span> {todayCheckIn.evening.reframe}</p>}
            <p className="text-xs">Your gratitudes, win and reframe are saved in the Gratitude and Evidence vaults.</p>
          </div>
        )}
      </Card>

      {/* Week at a glance */}
      <Card>
        <Label>The last 7 days</Label>
        <div className="grid grid-cols-7 gap-2 text-center">
          {week.map(d => (
            <div key={d.key} className="space-y-2">
              <p className="text-[10px] font-black uppercase text-text-sage/50 dark:text-stone-light/50">{d.label}</p>
              <div
                className={`mx-auto w-9 h-9 rounded-full flex items-center justify-center text-xs font-black ${
                  d.morning && d.evening ? 'bg-accent-sage text-white' : d.morning || d.evening ? 'bg-accent-sage/30 text-text-sage' : 'bg-primary-sage/60 dark:bg-white/5 text-text-sage/30'
                } ${d.key === today ? 'ring-2 ring-accent-coral' : ''}`}
                title={d.morning || d.evening ? `Morning: ${d.morning ? 'done' : 'no'} · Evening: ${d.evening ? 'done' : 'no'}` : 'No check-in'}
              >
                {d.mood || ''}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-text-sage/50 dark:text-stone-light/50 mt-4">Numbers show your mood. A full circle means morning and evening were both done.</p>
      </Card>
    </div>
  );
};

export default TodayScreen;
