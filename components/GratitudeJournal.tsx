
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

const FEELING_MAP: Record<string, string> = {
  '✨': 'RADIANT',
  '🌸': 'BLOSSOM',
  '🌱': 'GROWTH',
  '❤️': 'LOVED',
  '🦋': 'TRANSFORMED',
  '🌊': 'FLOW',
  '☀️': 'ENLIGHTENED',
  '🔥': 'INSPIRED',
  '💎': 'WORTHY',
  '🌈': 'ABUNDANT',
  '🦁': 'BRAVE',
  '🧘': 'SERENE',
  '🔋': 'ENERGIZED',
  '🎯': 'FOCUSED',
  '🤝': 'CONNECTED',
  '🌟': 'JOYFUL',
  '🕊️': 'PEACEFUL',
  '🍀': 'LUCKY',
  '😐': 'NEUTRAL'
};

const QUICK_SELECT_ICONS = ['✨', '🌱', '❤️', '🌊', '🔥', '💎', '🌈', '🦋', '😐'];
const PARTICLE_COLORS = ['#889689', '#D1DCCF', '#FFFFFF', '#A2B1A3'];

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
  const [selectedIcon, setSelectedIcon] = useState('✨');
  const [viewingEntry, setViewingEntry] = useState<GratitudeEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [isSuccessfullyAdded, setIsSuccessfullyAdded] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'ledger'>('grid');
  
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasMode, setAtlasMode] = useState<'entry' | 'filter' | 'edit'>('entry');
  const [atlasSearch, setAtlasSearch] = useState('');
  const [hoveredAtlasEmotion, setHoveredAtlasEmotion] = useState<string | null>(null);

  const [particles, setParticles] = useState<Particle[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const vaultRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [reflection, setReflection] = useState<string | null>(null);
  const [isReflecting, setIsReflecting] = useState(false);
  const [showReminderSettings, setShowReminderSettings] = useState(false);

  const filteredEntries = useMemo(() => {
    return (entries || []).filter(entry => {
      const entryIcon = entry.feelingIcon || '✨';
      const entryMapName = FEELING_MAP[entryIcon] || entryIcon;
      const matchesFilter = selectedFilter === 'All' || entryIcon === selectedFilter || entryMapName === selectedFilter;
      const matchesSearch = !searchQuery.trim() || 
        entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entryIcon.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entryMapName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries, selectedFilter, searchQuery]);

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  const animate = (time: number) => {
    setParticles((prevParticles) => {
      const updated = prevParticles.map((p) => {
        const targetX = window.innerWidth / 2;
        const targetY = -100;
        const dx = targetX - p.x;
        const dy = targetY - p.y;
        const ax = dx * 0.001;
        const ay = dy * 0.001;
        return {
          ...p,
          vx: (p.vx + ax) * 0.98,
          vy: (p.vy + ay) * 0.98,
          x: p.x + p.vx,
          y: p.y + p.vy,
          life: p.life - 0.015,
        };
      }).filter((p) => p.life > 0);
      if (updated.length > 0) requestRef.current = requestAnimationFrame(animate);
      return updated;
    });
  };

  useEffect(() => {
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, []);

  const triggerBurst = () => {
    if (!textareaRef.current) return;
    const rect = textareaRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const newParticles: Particle[] = Array.from({ length: 60 }).map((_, i) => ({
      id: Date.now() + i,
      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 50,
      vx: (Math.random() - 0.5) * 15,
      vy: (Math.random() - 0.5) * 15 - 5,
      life: 1.0,
      size: 2 + Math.random() * 4,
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
    const entryDate = new Date(selectedDate).toISOString();
    onAddEntry(newEntry, entryDate, selectedIcon);
    setTimeout(() => {
      setIsSuccessfullyAdded(false);
      setNewEntry('');
      setSelectedDate(new Date().toISOString().split('T')[0]);
      setSelectedIcon('✨');
      vaultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 800);
  };

  const handleReflect = async () => {
    if (entries.length === 0) return;
    setIsReflecting(true);
    try {
      const result = await getGratitudeReflection(entries);
      setReflection(result);
    } catch (error) {
      console.error("Reflection error:", error);
    } finally {
      setIsReflecting(false);
    }
  };

  const handleOpenEntry = (entry: GratitudeEntry) => {
    setViewingEntry(entry);
    setIsEditing(false);
    setEditContent(entry.content);
    setEditDate(new Date(entry.date).toISOString().split('T')[0]);
    setEditIcon(entry.feelingIcon || '✨');
  };

  const handleStartEdit = (entry: GratitudeEntry, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setViewingEntry(entry);
    setIsEditing(true);
    setEditContent(entry.content);
    setEditDate(new Date(entry.date).toISOString().split('T')[0]);
    setEditIcon(entry.feelingIcon || '✨');
  };

  const handleSaveEdit = () => {
    if (!viewingEntry) return;
    onUpdateEntry(viewingEntry.id, editContent, new Date(editDate).toISOString(), editIcon);
    setIsEditing(false);
    setViewingEntry(null);
  };

  const initiateDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (window.confirm("ARE YOU SURE YOU WANT TO DE-MANIFEST THIS RECORD?")) {
      onDeleteEntry(id);
      if (viewingEntry?.id === id) setViewingEntry(null);
    }
  };

  const handleAtlasSelection = (name: string) => {
    if (atlasMode === 'entry') setSelectedIcon(name);
    else if (atlasMode === 'edit') setEditIcon(name);
    else setSelectedFilter(name);
    setShowAtlas(false);
    setAtlasSearch('');
  };

  const openAtlas = (mode: 'entry' | 'filter' | 'edit') => {
    setAtlasMode(mode);
    setShowAtlas(true);
  };

  const toggleReminder = () => {
    const willEnable = !notificationSettings.reminderEnabled;
    onUpdateNotificationSettings({ reminderEnabled: willEnable });
    if (willEnable) Notification.requestPermission();
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24 max-w-5xl mx-auto">
      {/* Particle Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[200]">
        {particles.map((p) => (
          <div key={p.id} className="absolute rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ left: p.x, top: p.y, width: p.size, height: p.size, backgroundColor: p.color, opacity: p.life, transform: `scale(${0.5 + p.life * 0.5})` }} />
        ))}
      </div>

      {/* Atlas Modal */}
      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-text-sage/60 dark:bg-black/90 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 overflow-hidden flex flex-col h-[85vh] animate-in zoom-in-95 duration-500">
              <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                   <h3 className="text-[12px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Emotional Atlas</h3>
                   <p className="text-[9px] font-black text-accent-sage uppercase tracking-widest mt-1">Analytical frequency library: {atlasEmotions.length} states</p>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="relative flex-1">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 opacity-20"><MinimalIcon icon="search" size={16} /></div>
                    <input 
                      type="text" 
                      placeholder="SEARCH FREQUENCIES..." 
                      value={atlasSearch} 
                      onChange={(e) => setAtlasSearch(e.target.value)} 
                      className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl pl-12 pr-6 py-3 text-[10px] font-black uppercase tracking-widest outline-none w-full sm:w-64 transition-all focus:border-accent-sage" 
                    />
                  </div>
                  <button onClick={() => setShowAtlas(false)} className="p-3 bg-primary-sage dark:bg-white/5 rounded-xl text-text-sage/20 hover:text-rose-500 transition-colors"><MinimalIcon icon="close" size={20} /></button>
                </div>
              </header>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {atlasEmotions.map(([name, desc]) => (
                  <button 
                    key={name} 
                    onMouseEnter={() => setHoveredAtlasEmotion(name)}
                    onMouseLeave={() => setHoveredAtlasEmotion(null)}
                    onClick={() => handleAtlasSelection(name)} 
                    className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage hover:bg-accent-sage/5 transition-all text-left group relative"
                  >
                    <span className="text-[11px] font-black text-text-sage dark:text-stone-light uppercase tracking-widest group-hover:text-accent-sage">{name}</span>
                    {hoveredAtlasEmotion === name && (
                      <div className="absolute left-full top-0 ml-4 w-48 p-4 bg-text-sage text-white text-[10px] font-medium leading-relaxed rounded-2xl shadow-2xl z-50 animate-in fade-in slide-in-from-left-2 hidden lg:block">
                        {desc}
                      </div>
                    )}
                  </button>
                ))}
              </div>
           </div>
        </div>
      )}

      {/* Reminder Drawer */}
      {showReminderSettings && (
        <div className="fixed inset-0 z-[600] flex items-center justify-end p-0 md:p-12 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-text-sage/40 dark:bg-black/80 backdrop-blur-sm" onClick={() => setShowReminderSettings(false)}></div>
          <div className="relative w-full max-w-md h-full md:h-auto bg-white dark:bg-stone-dark rounded-none md:rounded-[56px] shadow-2xl border-l md:border border-accent-sage/20 p-10 sm:p-14 space-y-10 animate-in slide-in-from-right-8 duration-500 overflow-y-auto">
            <header className="flex justify-between items-center">
               <div>
                  <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Temporal Alarm</h3>
                  <p className="text-[9px] font-black text-accent-sage uppercase tracking-widest mt-1">Gratitude Calibration Protocol</p>
               </div>
               <button onClick={() => setShowReminderSettings(false)} className="p-3 bg-primary-sage dark:bg-white/5 rounded-2xl text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={24} /></button>
            </header>

            <div className="space-y-8">
              <div className="p-8 bg-primary-sage/50 dark:bg-white/5 rounded-[40px] border border-secondary-sage/10 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-sage/40">Master Status</span>
                  <p className="text-sm font-black text-text-sage dark:text-stone-light uppercase">{notificationSettings.reminderEnabled ? 'Active' : 'Disabled'}</p>
                </div>
                <button 
                  onClick={toggleReminder} 
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300 ${notificationSettings.reminderEnabled ? 'bg-accent-sage shadow-lg shadow-accent-sage/20' : 'bg-secondary-sage/30'}`}
                >
                  <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 ${notificationSettings.reminderEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="p-8 bg-primary-sage/50 dark:bg-white/5 rounded-[40px] border border-secondary-sage/10 space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-sage/40 block">Daily Manifestation Time</label>
                <input 
                  type="time" 
                  value={notificationSettings.reminderTime} 
                  onChange={(e) => onUpdateNotificationSettings({ reminderTime: e.target.value })}
                  className="w-full bg-white dark:bg-black/20 border border-secondary-sage/40 rounded-3xl px-8 py-5 text-2xl font-black text-accent-sage outline-none shadow-inner"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 px-2 relative z-10">
        <div className="animate-in slide-in-from-left-4 duration-700">
          <h2 className="text-3xl sm:text-6xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">Gratitude Journal</h2>
          <p className="text-text-sage/40 dark:text-stone-light/40 mt-4 font-bold uppercase tracking-[0.2em] text-[10px]">Cultivate abundance through serialized awareness.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 relative">
          <div className="bg-white dark:bg-stone-dark border border-secondary-sage dark:border-white/10 px-8 py-5 rounded-[32px] flex items-center justify-between sm:justify-start sm:space-x-6 shadow-sm">
             <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/40 dark:text-stone-light/30">Vault Anchors</span>
             <span className="text-2xl font-black text-accent-sage">{entries.length}</span>
          </div>

          <button 
            onClick={() => setShowReminderSettings(true)} 
            className={`flex items-center justify-center space-x-4 px-10 py-5 rounded-[32px] border transition-all text-[11px] font-black uppercase tracking-[0.2em] shadow-sm active:scale-95 ${notificationSettings.reminderEnabled ? 'bg-accent-sage text-white border-accent-sage shadow-accent-sage/20' : 'bg-white dark:bg-stone-dark border-secondary-sage dark:border-white/10 text-text-sage/60 dark:text-stone-light/30 hover:border-accent-sage'}`}
          >
            <MinimalIcon icon="calendar" size={18} color="inherit" />
            <span>{notificationSettings.reminderEnabled ? `SET: ${notificationSettings.reminderTime}` : 'CONFIGURE REMINDERS'}</span>
          </button>
        </div>
      </header>

      {/* Entry Section */}
      <div id="seed-entry" className="bg-white dark:bg-stone-dark/60 p-8 sm:p-14 rounded-[56px] border border-accent-sage/20 shadow-2xl scroll-mt-24 transition-all relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-sage/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>
        <form onSubmit={handleSubmit} className="space-y-12 relative z-10">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-[1.5px] bg-accent-sage/30"></div>
              <h3 className="text-[16px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.6em]">Seed of Thanks</h3>
            </div>
            
            <div className="flex flex-wrap items-center justify-end gap-4 w-full xl:w-auto">
              {/* Icon Bar - Redesigned for better rendering */}
              <div className="flex bg-primary-sage/60 dark:bg-black/30 p-1.5 rounded-full border border-secondary-sage/40 shadow-inner max-w-full overflow-hidden">
                <div className="flex items-center space-x-0.5 overflow-x-auto scrollbar-hide px-1">
                  {QUICK_SELECT_ICONS.map(icon => (
                    <button 
                      key={icon} 
                      type="button" 
                      onClick={() => setSelectedIcon(icon)} 
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-xl sm:text-2xl transition-all hover:bg-accent-sage/10 ${selectedIcon === icon ? 'bg-accent-sage text-white shadow-xl scale-110' : 'opacity-40 grayscale hover:grayscale-0 hover:opacity-100'}`}
                    >
                      {icon}
                    </button>
                  ))}
                  <div className="w-[1.5px] h-6 bg-secondary-sage/30 mx-2 shrink-0"></div>
                  <button 
                    type="button" 
                    onClick={() => openAtlas('entry')} 
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-[9px] font-black transition-all hover:bg-accent-sage/10 shrink-0 ${!QUICK_SELECT_ICONS.includes(selectedIcon) ? 'bg-accent-sage text-white shadow-lg' : 'text-accent-sage/60'}`}
                  >
                    A-Z
                  </button>
                </div>
              </div>
              
              <div className="bg-primary-sage/60 dark:bg-black/30 px-6 sm:px-8 py-4 rounded-full border border-secondary-sage/40 shadow-inner flex items-center space-x-3 shrink-0">
                <MinimalIcon icon="calendar" size={14} className="opacity-30" />
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={(e) => setSelectedDate(e.target.value)} 
                  className="bg-transparent border-none focus:ring-0 text-accent-sage text-[11px] font-black uppercase tracking-widest cursor-pointer p-0" 
                />
              </div>
            </div>
          </div>
          
          <div className="relative group/field">
            <textarea 
              ref={textareaRef} 
              value={newEntry} 
              onChange={(e) => setNewEntry(e.target.value)} 
              disabled={isSuccessfullyAdded} 
              className={`w-full h-64 p-10 sm:p-14 rounded-[56px] border-2 border-primary-sage dark:border-white/5 focus:border-accent-sage/20 transition-all resize-none bg-primary-sage/30 dark:bg-black/20 text-text-sage dark:text-stone-light text-xl sm:text-2xl font-accent italic leading-relaxed shadow-inner placeholder:text-text-sage/20 ${isSuccessfullyAdded ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`} 
              placeholder="I am grateful for..." 
            />
            {isSuccessfullyAdded && (
              <div className="absolute inset-0 flex items-center justify-center animate-in zoom-in-95 duration-500">
                <div className="text-center space-y-4">
                  <div className="text-6xl animate-bounce">✨</div>
                  <p className="text-sm font-black uppercase tracking-[0.8em] text-accent-sage">ANCHORED</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-8">
            <div className="flex items-center space-x-3">
               {!QUICK_SELECT_ICONS.includes(selectedIcon) ? (
                 <span className="text-[10px] font-black uppercase tracking-widest text-accent-sage bg-accent-sage/10 px-8 py-3 rounded-full border border-accent-sage/20 shadow-sm animate-in fade-in slide-in-from-left-2">Vibration: {selectedIcon}</span>
               ) : (
                 <p className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/10 uppercase tracking-[0.4em] ml-2">Record your daily seed of thanks</p>
               )}
            </div>
            <button 
              type="submit" 
              disabled={!newEntry.trim() || isSuccessfullyAdded} 
              className="bg-text-sage dark:bg-stone-light text-white dark:text-text-sage px-16 sm:px-24 py-6 sm:py-8 rounded-[40px] shadow-[0_24px_48px_rgba(0,0,0,0.15)] transition-all font-black text-[12px] sm:text-[13px] disabled:opacity-30 uppercase tracking-[0.5em] hover:scale-105 active:scale-95 group w-full sm:w-auto"
            >
              Seed of Thanks <span className="ml-4 opacity-40 group-hover:opacity-100 transition-opacity">→</span>
            </button>
          </div>
        </form>
      </div>

      {/* FILTER HUD */}
      <div className="px-4 scroll-mt-24 pt-12" ref={vaultRef}>
        <div className="bg-white dark:bg-stone-dark p-6 sm:p-8 rounded-[56px] border border-secondary-sage/40 shadow-2xl flex flex-col xl:flex-row items-center justify-between gap-10">
          <div className="flex items-center space-x-6 shrink-0 w-full xl:w-auto">
             <button onClick={() => openAtlas('filter')} className={`flex-1 xl:flex-none px-12 py-5 rounded-[24px] text-[11px] font-black uppercase tracking-[0.25em] transition-all shadow-sm border-2 flex items-center justify-center xl:justify-start space-x-4 ${selectedFilter !== 'All' ? 'bg-accent-sage text-white border-accent-sage' : 'bg-white dark:bg-stone-dark border-secondary-sage/30 text-text-sage/60 dark:text-stone-light/40 hover:border-accent-sage'}`}>
                <MinimalIcon icon="star" size={16} color="inherit" />
                <span>{selectedFilter !== 'All' ? selectedFilter : 'Filter Frequencies'}</span>
             </button>
             <div className="h-12 w-[1px] bg-secondary-sage/30 hidden xl:block"></div>
             <div className="flex bg-primary-sage/60 dark:bg-black/20 p-2 rounded-[24px] border border-secondary-sage/20 shrink-0">
                <button onClick={() => setViewMode('grid')} className={`w-12 h-12 rounded-xl transition-all flex items-center justify-center ${viewMode === 'grid' ? 'bg-white dark:bg-stone-dark text-accent-sage shadow-lg' : 'text-text-sage/30'}`}><MinimalIcon icon="dashboard" size={18} color="inherit" /></button>
                <button onClick={() => setViewMode('ledger')} className={`w-12 h-12 rounded-xl transition-all flex items-center justify-center ${viewMode === 'ledger' ? 'bg-white dark:bg-stone-dark text-accent-sage shadow-lg' : 'text-text-sage/30'}`}><MinimalIcon icon="menu" size={18} color="inherit" /></button>
             </div>
          </div>
          <div className="relative flex-1 w-full group/search">
            <div className="absolute left-10 top-1/2 -translate-y-1/2 opacity-20 group-focus-within/search:opacity-60 transition-opacity"><MinimalIcon icon="search" size={20} /></div>
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="SEARCH THE VAULT ARCHIVES..." className="w-full bg-primary-sage/40 dark:bg-black/20 border-2 border-transparent focus:border-accent-sage/20 rounded-[32px] py-6 pl-20 pr-10 text-[12px] font-black text-text-sage dark:text-stone-light outline-none transition-all uppercase tracking-[0.4em] shadow-inner" />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between px-8 gap-6 pt-6">
        <div className="animate-in fade-in duration-1000">
           <h3 className="text-[13px] font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Vault</h3>
           <p className="text-[10px] font-black text-accent-sage/40 uppercase tracking-widest mt-2">Analytical matching: {filteredEntries.length} Records found</p>
        </div>
        <button onClick={handleReflect} disabled={entries.length === 0 || isReflecting} className="bg-accent-sage/10 text-accent-sage hover:bg-accent-sage hover:text-white px-10 py-4 rounded-full text-[11px] font-black uppercase tracking-[0.4em] transition-all flex items-center space-x-4 disabled:opacity-50 shadow-sm active:scale-95 group">
          <div className={isReflecting ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}>
             <MinimalIcon icon="✨" size={16} color="inherit" />
          </div>
          <span>{isReflecting ? 'SYNTHESIZING PATTERNS...' : 'EXTRACT FUTURE SELF WISDOM'}</span>
        </button>
      </div>

      {reflection && (
        <div className="bg-text-sage text-white dark:bg-stone-light dark:text-text-sage p-12 sm:p-16 rounded-[64px] shadow-2xl font-accent italic leading-relaxed animate-in slide-in-from-top-10 duration-700 mx-4 relative overflow-hidden group/ref">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-accent-sage"></div>
          <p className="text-2xl sm:text-4xl text-center leading-tight">"{reflection}"</p>
          <button onClick={() => setReflection(null)} className="absolute top-8 right-10 opacity-30 hover:opacity-100 transition-opacity p-4 hover:scale-110 active:scale-90"><MinimalIcon icon="close" size={24} color="inherit" /></button>
        </div>
      )}

      {/* Grid vs Ledger View */}
      <div className="px-4">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredEntries.length === 0 ? (
              <div className="col-span-full py-48 text-center bg-white dark:bg-stone-dark/20 rounded-[64px] border-2 border-dashed border-secondary-sage/30 text-text-sage/10 animate-pulse">
                <MinimalIcon icon="🌱" size={100} className="mb-10 opacity-5 mx-auto" />
                <p className="text-lg font-black uppercase tracking-[0.8em]">Vault Dimensions Clear</p>
                <p className="text-[10px] uppercase font-bold tracking-[0.3em] mt-4 opacity-40">No anchors match the current query</p>
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <div key={entry.id} className="group relative animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <button onClick={() => handleOpenEntry(entry)} className="w-full h-[360px] bg-white dark:bg-stone-dark p-12 rounded-[64px] border border-secondary-sage/20 dark:border-white/5 shadow-sm text-left transition-all hover:shadow-[0_48px_96px_rgba(0,0,0,0.06)] hover:-translate-y-2 flex flex-col justify-between group overflow-hidden relative">
                    <div className="absolute inset-0 blueprint-grid opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700"></div>
                    <div className="relative z-10 flex flex-col items-start w-full">
                      <span className="text-[14px] font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-[0.5em]">
                        {new Date(entry.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
                      </span>
                      <div className="w-10 h-[1.5px] bg-secondary-sage/40 mt-4"></div>
                    </div>
                    
                    <p className="text-text-sage/70 dark:text-stone-light/60 text-xl font-medium leading-relaxed line-clamp-4 relative z-10 px-1 mt-8 mb-auto">
                      {entry.content}
                    </p>
                    
                    <div className="pt-8 flex items-center justify-between relative z-10">
                      <div className="bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 rounded-full px-6 py-2.5 shadow-sm">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-text-sage/40 dark:text-stone-light/40">
                          {entry.feelingIcon && FEELING_MAP[entry.feelingIcon] ? FEELING_MAP[entry.feelingIcon] : entry.feelingIcon || '✨'}
                        </span>
                      </div>
                      <MinimalIcon icon="badge" size={18} className="opacity-10 group-hover:opacity-30 transition-opacity" />
                    </div>
                  </button>
                  <div className="absolute top-8 right-8 flex flex-col space-y-4 opacity-0 group-hover:opacity-100 transition-all duration-500 z-20 translate-x-4 group-hover:translate-x-0">
                    <button onClick={(e) => handleStartEdit(entry, e)} className="p-4 bg-white/95 dark:bg-stone-dark backdrop-blur rounded-2xl border border-secondary-sage/50 shadow-2xl text-text-sage/40 hover:text-accent-sage hover:scale-110 transition-all"><MinimalIcon icon="edit" size={18} /></button>
                    <button onClick={(e) => initiateDelete(entry.id, e)} className="p-4 bg-white/95 dark:bg-stone-dark backdrop-blur rounded-2xl border border-secondary-sage/50 shadow-2xl text-text-sage/40 hover:text-rose-500 hover:scale-110 transition-all"><MinimalIcon icon="trash" size={18} /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-700">
             {filteredEntries.map(entry => (
               <button key={entry.id} onClick={() => handleOpenEntry(entry)} className="w-full bg-white dark:bg-stone-dark p-8 rounded-[40px] border border-secondary-sage/30 flex items-center gap-10 text-left transition-all hover:shadow-xl hover:border-accent-sage/50 group relative overflow-hidden">
                  <div className="absolute inset-0 blueprint-grid opacity-[0.01] pointer-events-none"></div>
                  <div className="w-20 h-20 shrink-0 bg-primary-sage/60 dark:bg-white/5 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 overflow-hidden px-2 text-4xl">
                    {entry.feelingIcon || '✨'}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                     <div className="flex items-center space-x-4">
                        <span className="text-[11px] font-black text-accent-sage uppercase tracking-[0.3em]">{new Date(entry.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        <div className="w-1.5 h-1.5 bg-secondary-sage/40 rounded-full"></div>
                        <span className="text-[10px] font-black text-text-sage/30 uppercase tracking-[0.2em]">{entry.feelingIcon && FEELING_MAP[entry.feelingIcon] ? FEELING_MAP[entry.feelingIcon] : entry.feelingIcon}</span>
                     </div>
                     <p className="text-xl font-medium text-text-sage/80 dark:text-stone-light/80 truncate leading-relaxed">"{entry.content}"</p>
                  </div>
                  <div className="flex items-center space-x-6 opacity-0 group-hover:opacity-100 transition-all pr-6 shrink-0">
                    <div onClick={(e) => { e.stopPropagation(); handleStartEdit(entry); }} className="p-4 rounded-2xl hover:bg-primary-sage dark:hover:bg-white/5 text-text-sage/20 hover:text-accent-sage transition-colors"><MinimalIcon icon="edit" size={20} /></div>
                    <div onClick={(e) => { e.stopPropagation(); initiateDelete(entry.id); }} className="p-4 rounded-2xl hover:bg-rose-50 text-text-sage/20 hover:text-rose-500 transition-colors"><MinimalIcon icon="trash" size={20} /></div>
                  </div>
               </button>
             ))}
          </div>
        )}
      </div>

      {/* Entry Modal - Redesigned to match screenshot */}
      {viewingEntry && (
        <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-text-sage/70 dark:bg-black/90 backdrop-blur-xl" onClick={() => { setViewingEntry(null); setIsEditing(false); }}></div>
           <div className="relative w-full max-w-2xl bg-white dark:bg-stone-dark rounded-[72px] shadow-[0_64px_128px_rgba(0,0,0,0.3)] border border-accent-sage/10 overflow-hidden flex flex-col animate-in zoom-in-95 duration-500 min-h-[70vh]">
              <header className="px-10 py-10 sm:px-14 flex items-center justify-between">
                 <div className="flex items-center space-x-8">
                    <button 
                      onClick={() => isEditing && openAtlas('edit')} 
                      disabled={!isEditing} 
                      className={`w-16 h-16 sm:w-20 sm:h-20 bg-primary-sage/60 dark:bg-white/5 rounded-3xl flex items-center justify-center transition-all shadow-inner text-3xl sm:text-4xl ${isEditing ? 'hover:scale-110 cursor-pointer ring-8 ring-accent-sage/5 border-2 border-accent-sage/30' : ''}`}
                    >
                       {isEditing ? editIcon : viewingEntry.feelingIcon || '✨'}
                    </button>
                    <div className="space-y-1">
                       {isEditing ? (
                         <div className="space-y-1">
                           <p className="text-[11px] font-black uppercase tracking-[0.4em] text-accent-sage">Anchor Calibration</p>
                           <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="bg-transparent border-none p-0 focus:ring-0 text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest outline-none" />
                         </div>
                       ) : (
                         <>
                           <h3 className="text-xl sm:text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-none">
                             {new Date(viewingEntry.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
                           </h3>
                           <div className="flex items-center space-x-3 mt-2">
                             <div className="w-10 h-[1px] bg-secondary-sage/50"></div>
                             <p className="text-[11px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.5em]">Archival Record Manifested</p>
                           </div>
                         </>
                       )}
                    </div>
                 </div>
                 <button onClick={() => { setViewingEntry(null); setIsEditing(false); }} className="p-5 sm:p-6 rounded-full bg-primary-sage/60 dark:bg-white/5 text-text-sage/20 hover:text-rose-500 hover:scale-110 transition-all shadow-sm">
                   <MinimalIcon icon="close" size={24} />
                 </button>
              </header>

              <div className="flex-1 px-10 sm:px-24 py-12 flex flex-col items-center justify-center relative overflow-hidden">
                 <div className="absolute inset-0 blueprint-grid opacity-[0.01] pointer-events-none"></div>
                 {isEditing ? (
                    <textarea 
                      value={editContent} 
                      onChange={(e) => setEditContent(e.target.value)} 
                      className="w-full h-80 p-10 sm:p-14 rounded-[48px] border-2 border-accent-sage/10 bg-primary-sage/10 dark:bg-black/30 text-xl sm:text-2xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light text-center outline-none shadow-inner resize-none focus:border-accent-sage/40 transition-all" 
                    />
                 ) : (
                    <div className="space-y-16 text-center animate-in slide-in-from-bottom-8 duration-700 w-full relative z-10">
                       <p className="text-3xl sm:text-5xl font-accent italic leading-tight text-text-sage dark:text-stone-light px-4">
                         "{viewingEntry.content}"
                       </p>
                       <div className="flex justify-center opacity-[0.03]">
                         <MinimalIcon icon="trophy" size={64} />
                       </div>
                    </div>
                 )}
              </div>

              <footer className="px-10 py-12 sm:px-14 flex flex-col sm:flex-row items-center justify-center gap-10 w-full">
                 {!isEditing ? (
                   <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-6">
                      <button 
                        onClick={() => initiateDelete(viewingEntry.id)} 
                        className="px-8 py-4 text-[11px] font-black uppercase tracking-[0.4em] text-[#E28B85] hover:text-rose-600 transition-colors order-3 sm:order-1"
                      >
                        DE-MANIFEST RECORD
                      </button>
                      <div className="flex items-center gap-4 sm:gap-6 order-1 sm:order-2">
                        <button 
                          onClick={() => setIsEditing(true)} 
                          className="px-14 py-6 border-2 border-secondary-sage text-text-sage/60 rounded-[32px] text-[12px] font-black uppercase tracking-[0.5em] hover:bg-primary-sage transition-all"
                        >
                          REFINE ENTRY
                        </button>
                        <button 
                          onClick={() => setViewingEntry(null)} 
                          className="px-14 py-7 bg-stone-dark text-white rounded-[32px] text-[12px] font-black uppercase tracking-[0.5em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                        >
                          CLOSE VAULT
                        </button>
                      </div>
                   </div>
                 ) : (
                   <div className="flex items-center justify-end w-full gap-8">
                      <button onClick={() => setIsEditing(false)} className="text-[12px] font-black uppercase tracking-[0.4em] text-text-sage/40 hover:text-text-sage transition-colors">Discard</button>
                      <button onClick={handleSaveEdit} className="px-16 py-7 bg-accent-sage text-white rounded-[40px] text-[13px] font-black uppercase tracking-[0.5em] shadow-xl hover:scale-105 active:scale-95 transition-all">RE-SEAL ARCHIVE</button>
                   </div>
                 )}
              </footer>
           </div>
        </div>
      )}
    </div>
  );
};

export default GratitudeJournal;
