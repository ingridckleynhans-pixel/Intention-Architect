
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GratitudeEntry, NotificationSettings } from '../types';
import { getGratitudeReflection } from '../services/geminiService';
import { EMOTION_DICTIONARY } from '../constants';
import MinimalIcon from './MinimalIcon';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0 to 1
  size: number;
  color: string;
}

interface GratitudeJournalProps {
  entries: GratitudeEntry[];
  onAddEntry: (content: string, date: string, feelingIcon?: string) => void;
  onUpdateEntry: (id: string, content: string, date: string, feelingIcon?: string) => void;
  onDeleteEntry: (id: string) => void;
  notificationSettings: NotificationSettings;
  onUpdateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
}

const FEELING_ICON_MAP: Record<string, string> = {
  'RADIANT': 'star',
  'GROWTH': 'sprout',
  'LOVED': 'feeling',
  'FLOW': 'spiritual',
  'INSPIRED': 'bolt',
  'WORTHY': 'diamond',
  'ABUNDANT': 'diamond',
  'TRANSFORMED': 'rocket',
  'JOYFUL': 'star',
  'PEACEFUL': 'spiritual',
  'NEUTRAL': 'target'
};

const QUICK_SELECT_FEELINGS = ['RADIANT', 'GROWTH', 'LOVED', 'FLOW', 'INSPIRED', 'WORTHY', 'ABUNDANT', 'TRANSFORMED', 'NEUTRAL'];
const PARTICLE_COLORS = ['#7B8C7E', '#D4AF37', '#E76F51', '#FFFFFF'];

const GratitudeJournal: React.FC<GratitudeJournalProps> = ({ 
  entries = [], 
  onAddEntry, 
  onUpdateEntry, 
  onDeleteEntry,
  notificationSettings,
  onUpdateNotificationSettings
}) => {
  const [newEntry, setNewEntry] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedFeeling, setSelectedFeeling] = useState('RADIANT');
  const [isSuccessfullyAdded, setIsSuccessfullyAdded] = useState(false);
  
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasMode, setAtlasMode] = useState<'entry' | 'filter' | 'edit'>('entry');
  const [atlasSearch, setAtlasSearch] = useState('');

  const [particles, setParticles] = useState<Particle[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const vaultRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReminderSettings, setShowReminderSettings] = useState(false);

  const filteredEntries = useMemo(() => {
    return (entries || []).filter(entry => {
      const entryFeeling = entry.feelingIcon || 'RADIANT';
      const matchesFilter = selectedFilter === 'All' || entryFeeling === selectedFilter;
      const matchesSearch = !searchQuery.trim() || 
        entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entryFeeling.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries, selectedFilter, searchQuery]);

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  const animate = () => {
    setParticles((prevParticles) => {
      const updated = prevParticles.map((p) => ({
        ...p,
        vx: (p.vx + (window.innerWidth / 2 - p.x) * 0.001) * 0.98,
        vy: (p.vy - 100 - p.y) * 0.001 * 0.98,
        x: p.x + p.vx,
        y: p.y + p.vy,
        life: p.life - 0.015,
      })).filter((p) => p.life > 0);
      if (updated.length > 0) requestRef.current = requestAnimationFrame(animate);
      return updated;
    });
  };

  const triggerBurst = () => {
    if (!textareaRef.current) return;
    const rect = textareaRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const newParticles: Particle[] = Array.from({ length: 40 }).map((_, i) => ({
      id: Date.now() + i,
      x: centerX,
      y: centerY,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.5) * 12 - 4,
      life: 1.0,
      size: 2 + Math.random() * 3,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
    }));
    setParticles(newParticles);
    requestRef.current = requestAnimationFrame(animate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.trim()) return;
    triggerBurst();
    setIsSuccessfullyAdded(true);
    onAddEntry(newEntry, new Date(selectedDate).toISOString(), selectedFeeling);
    setTimeout(() => {
      setIsSuccessfullyAdded(false);
      setNewEntry('');
      setSelectedFeeling('RADIANT');
    }, 800);
  };

  const handleAtlasSelection = (name: string) => {
    if (atlasMode === 'entry') setSelectedFeeling(name.toUpperCase());
    else setSelectedFilter(name.toUpperCase());
    setShowAtlas(false);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24 max-w-5xl mx-auto">
      <div className="fixed inset-0 pointer-events-none z-[200]">
        {particles.map((p) => (
          <div key={p.id} className="absolute rounded-full" style={{ left: p.x, top: p.y, width: p.size, height: p.size, backgroundColor: p.color, opacity: p.life }} />
        ))}
      </div>

      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95">
              <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em]">Emotional Atlas</h3>
                <input type="text" placeholder="SEARCH..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-6 py-2 text-[10px] outline-none" />
                <button onClick={() => setShowAtlas(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-4 gap-3">
                {atlasEmotions.map(([name, definition]) => (
                  <button key={name} title={definition} onClick={() => handleAtlasSelection(name)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage text-left text-[10px] font-black uppercase tracking-widest">{name}</button>
                ))}
              </div>
           </div>
        </div>
      )}

      <header className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 px-2">
        <div>
          <h2 className="text-3xl sm:text-6xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">Gratitude Journal</h2>
          <p className="text-text-sage/40 mt-4 font-bold uppercase tracking-[0.2em] text-[10px]">Cultivate abundance through serialized awareness.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white dark:bg-stone-dark border border-secondary-sage dark:border-white/10 px-8 py-5 rounded-[32px] flex items-center space-x-4">
             <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/40">Anchors</span>
             <span className="text-2xl font-black text-accent-sage">{entries.length}</span>
          </div>
          <button onClick={() => setShowReminderSettings(true)} className="px-10 py-5 bg-stone-dark text-white rounded-[32px] text-[10px] font-black uppercase tracking-widest">Reminders</button>
        </div>
      </header>

      <div className="bg-white dark:bg-stone-dark/60 p-8 sm:p-14 rounded-[56px] border border-accent-sage/20 shadow-2xl relative overflow-hidden">
        <form onSubmit={handleSubmit} className="space-y-12">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-[1.5px] bg-accent-sage/30"></div>
              <h3 className="text-[14px] font-header font-black uppercase tracking-[0.6em]">Seed of Thanks</h3>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center bg-primary-sage/60 dark:bg-black/30 p-1.5 rounded-full border border-secondary-sage/40 shadow-inner">
                {QUICK_SELECT_FEELINGS.map(f => (
                  <button key={f} type="button" title={EMOTION_DICTIONARY[f.charAt(0).toUpperCase() + f.slice(1).toLowerCase()] || f} onClick={() => setSelectedFeeling(f)} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${selectedFeeling === f ? 'bg-accent-sage text-white shadow-md' : 'text-text-sage/40 hover:text-accent-sage'}`}>
                    <MinimalIcon icon={FEELING_ICON_MAP[f] || 'target'} size={18} color="inherit" />
                  </button>
                ))}
                <div className="w-[1.2px] h-6 bg-secondary-sage/40 mx-2"></div>
                <button 
                  type="button" 
                  onClick={() => { setAtlasMode('entry'); setShowAtlas(true); }}
                  title="Open Emotional Atlas"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-accent-gold hover:bg-accent-gold/10 transition-all animate-discovery-pulse"
                >
                  <MinimalIcon icon="search" size={18} color="inherit" />
                </button>
              </div>
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-primary-sage dark:bg-black/30 px-6 py-4 rounded-full text-[10px] font-black outline-none border border-secondary-sage/40 h-12" />
            </div>
          </div>
          <textarea ref={textareaRef} value={newEntry} onChange={(e) => setNewEntry(e.target.value)} disabled={isSuccessfullyAdded} className="w-full h-64 p-10 rounded-[48px] bg-primary-sage/30 dark:bg-black/20 text-xl font-accent italic leading-relaxed shadow-inner outline-none focus:border-accent-sage/20 border-2 border-transparent" placeholder="I am grateful for..." />
          <div className="flex justify-between items-center px-4">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/30">Vibration:</span>
               <span className="text-[10px] font-black uppercase tracking-widest text-accent-sage bg-accent-sage/5 px-4 py-1.5 rounded-full border border-accent-sage/20" title={EMOTION_DICTIONARY[selectedFeeling.charAt(0).toUpperCase() + selectedFeeling.slice(1).toLowerCase()] || 'Selected Frequency'}>{selectedFeeling}</span>
            </div>
            <button type="submit" disabled={!newEntry.trim()} className="bg-accent-sage text-white px-16 py-6 rounded-[40px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl">ANCHOR THANKS</button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-4" ref={vaultRef}>
        {filteredEntries.map(entry => {
          const rawFeeling = entry.feelingIcon || 'RADIANT';
          const capitalized = rawFeeling.charAt(0).toUpperCase() + rawFeeling.slice(1).toLowerCase();
          const definition = EMOTION_DICTIONARY[capitalized] || EMOTION_DICTIONARY[rawFeeling] || 'Vibrational anchor.';
          
          return (
            <div key={entry.id} className="bg-white dark:bg-stone-dark p-12 rounded-[56px] border border-secondary-sage/20 shadow-sm flex flex-col justify-between h-[360px] relative group overflow-hidden">
               <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
               <div>
                  <span className="text-[12px] font-black text-text-sage/20 uppercase tracking-[0.5em]">{new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                  <p className="text-text-sage/80 dark:text-stone-light/80 text-lg font-medium leading-relaxed italic mt-6 line-clamp-4">"{entry.content}"</p>
               </div>
               <div className="flex items-center justify-between pt-8 border-t border-secondary-sage/10">
                  <div className="flex items-center gap-2 cursor-help" title={definition}>
                     <MinimalIcon icon={FEELING_ICON_MAP[rawFeeling] || 'target'} size={18} color="text-accent-sage/30" />
                     <span className="text-[8px] font-black uppercase tracking-widest text-text-sage/20">{rawFeeling}</span>
                  </div>
                  <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={() => onDeleteEntry(entry.id)} className="text-accent-coral/40 hover:text-accent-coral"><MinimalIcon icon="trash" size={16} color="inherit" /></button>
                  </div>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GratitudeJournal;
