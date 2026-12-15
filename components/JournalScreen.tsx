// Journal: everything you've written, in one place.
import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store';
import { parseLocal } from '../services/dates';
import { Card, PageHeader, Tabs, inputClass } from './ui';
import GratitudeJournal from './GratitudeJournal';
import EvidenceVault from './EvidenceVault';
import FutureSelfTracker from './FutureSelfTracker';

const Reflections: React.FC = () => {
  const { dailyCheckIns } = useAppStore();
  const [query, setQuery] = useState('');
  const days = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(dailyCheckIns)
      .filter(c => c.morning || c.evening)
      .filter(c => {
        if (!q) return true;
        const text = [c.morning?.moodWord, c.morning?.intendedFeeling, c.evening?.win, c.evening?.thought, c.evening?.reframe, ...(c.evening?.gratitudes || [])].join(' ').toLowerCase();
        return text.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [dailyCheckIns, query]);

  return (
    <div className="space-y-5">
      <input className={inputClass} placeholder="Search your reflections (a word, a feeling, a name)" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search reflections" />
      {days.length === 0 && (
        <Card><p className="text-sm text-text-sage/60 dark:text-stone-light/60">{query ? 'Nothing matches that search.' : 'Your morning and evening check-ins from Today will show up here.'}</p></Card>
      )}
      {days.map(c => (
        <Card key={c.date} className="!p-6">
          <div className="flex justify-between items-baseline mb-3">
            <p className="text-sm font-black text-text-sage dark:text-stone-light">{parseLocal(c.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="text-xs text-text-sage/50 dark:text-stone-light/50">
              {c.morning && `AM ${c.morning.mood}/10`}{c.morning && c.evening && ' · '}{c.evening && `PM ${c.evening.mood}/10`}
            </p>
          </div>
          <div className="space-y-2 text-sm text-text-sage/80 dark:text-stone-light/80">
            {c.morning?.moodWord && <p><b>Feeling:</b> {c.morning.moodWord}</p>}
            {c.morning?.intendedFeeling && <p><b>Wanted to feel:</b> {c.morning.intendedFeeling}</p>}
            {c.evening?.win && <p><b>Win:</b> {c.evening.win}</p>}
            {!!c.evening?.gratitudes?.filter(Boolean).length && <p><b>Grateful for:</b> {c.evening.gratitudes.filter(Boolean).join(' · ')}</p>}
            {c.evening?.thought && <p><b>Thought:</b> {c.evening.thought}</p>}
            {c.evening?.reframe && <p><b>Reframe:</b> {c.evening.reframe}</p>}
          </div>
        </Card>
      ))}
    </div>
  );
};

const TABS = [
  { id: 'reflections', label: 'Reflections' },
  { id: 'gratitude', label: 'Gratitude' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'future', label: 'Future self' },
];

const JournalScreen: React.FC = () => {
  const [tab, setTab] = useState('reflections');
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24">
      <PageHeader kicker="Journal" title="Your story so far" intro="Daily reflections, gratitude, proof of your progress, and letters to and from your future self." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'reflections' && <Reflections />}
      {tab === 'gratitude' && <GratitudeJournal />}
      {tab === 'evidence' && <EvidenceVault />}
      {tab === 'future' && <FutureSelfTracker />}
    </div>
  );
};

export default JournalScreen;
