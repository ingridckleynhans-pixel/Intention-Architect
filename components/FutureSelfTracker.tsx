
import React, { useState, useMemo } from 'react';
import { FutureSelfVision, FutureSelfLetter, IntentionArea, TimeHorizon, IntentionItem, ItemStatus, VaultNote } from '../types';
import MinimalIcon from './MinimalIcon';

interface FutureSelfTrackerProps {
  vision: FutureSelfVision;
  onUpdateVision: (vision: Partial<FutureSelfVision>) => void;
  letters: FutureSelfLetter[];
  onAddLetter: (content: string, deliveryDate: string) => void;
  areas: Record<string, IntentionArea>;
  onAddIntention: (areaId: string, item: Partial<IntentionItem>) => void;
  vaultNotes?: VaultNote[];
  onSaveVaultNote?: (note: VaultNote) => void;
  onDeleteVaultNote?: (id: string) => void;
}

const getRAGStatusColor = (status?: ItemStatus) => {
  switch (status) {
    case 'on-track': return 'bg-emerald-500';
    case 'not-started': return 'bg-stone-300';
    case 'delayed': return 'bg-accent-coral';
    case 'completed': return 'bg-sky-500';
    default: return 'bg-amber-400';
  }
};

const FutureSelfTracker: React.FC<FutureSelfTrackerProps> = ({ 
  vision, 
  onUpdateVision, 
  letters, 
  onAddLetter,
  areas,
  onAddIntention,
  vaultNotes = [],
  onSaveVaultNote,
  onDeleteVaultNote
}) => {
  const [activeTab, setActiveTab] = useState<'blueprint' | 'horizons' | 'letters' | 'vault'>('blueprint');
  const [newLetterContent, setNewLetterContent] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [readingLetter, setReadingLetter] = useState<FutureSelfLetter | null>(null);
  
  // Vault Note State
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteForm, setNoteForm] = useState({ title: '', content: '', category: 'General' });

  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const [syncForm, setSyncForm] = useState<{ areaId: string; horizon: TimeHorizon; result: string; action: string } | null>(null);

  const visibleAreas = useMemo(() => 
    (Object.values(areas) as IntentionArea[]).filter(a => a.visible),
    [areas]
  );

  const handleUpdateAreaVision = (areaId: string, horizon: TimeHorizon, value: string) => {
    const currentAreaVisions = vision.areaVisions[areaId] || { proximity: '', emerging: '', ultimate: '' };
    const newAreaVisions = { 
      ...vision.areaVisions, 
      [areaId]: { ...currentAreaVisions, [horizon]: value } 
    };
    onUpdateVision({ areaVisions: newAreaVisions });
  };

  const handleAnchorProtocol = () => {
    if (syncForm && syncForm.result.trim()) {
      onAddIntention(syncForm.areaId, {
        result: syncForm.result,
        action: syncForm.action,
        targetHorizon: syncForm.horizon,
        goalDate: 'Daily'
      });
      setIsSyncing(null);
      setSyncForm(null);
    }
  };

  const handleSaveNote = () => {
    if (noteForm.title.trim() && onSaveVaultNote) {
      onSaveVaultNote({
        id: Date.now().toString(),
        ...noteForm,
        dateAdded: new Date().toISOString()
      });
      setNoteForm({ title: '', content: '', category: 'General' });
      setIsAddingNote(false);
    }
  };

  const horizons = [
    { id: 'proximity' as TimeHorizon, title: 'Proximity Self', sub: 'Foundation', period: '0-2y', icon: 'sprout' },
    { id: 'emerging' as TimeHorizon, title: 'Emerging Self', sub: 'Expansion', period: '3-5y', icon: 'rocket' },
    { id: 'ultimate' as TimeHorizon, title: 'Ultimate Self', sub: 'Mastery', period: '10y+', icon: 'star' }
  ];

  const sortedLetters = [...letters].sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());

  return (
    <div className="space-y-12 sm:space-y-16 pb-32 animate-in fade-in duration-700">
      <header className="px-4">
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-accent-gold/10 rounded-2xl sm:rounded-[28px] flex items-center justify-center mb-6 sm:mb-8 shadow-2xl animate-gold-glow border border-accent-gold/20">
             <MinimalIcon icon="futureself" size={32} color="text-accent-gold" title="Identity Architecture Icon" />
          </div>
          <h2 className="text-3xl sm:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none mb-3 sm:mb-4">Identity Hub</h2>
          <div className="flex items-center gap-2">
            <p className="text-accent-gold font-black uppercase tracking-[0.4em] sm:tracking-[0.6em] text-[9px] sm:text-[12px] opacity-60">Mapping the Evolution of Your Higher Self</p>
          </div>
        </div>
      </header>

      <div className="flex justify-center px-4">
        <div className="bg-white/50 dark:bg-stone-dark/50 backdrop-blur-md p-1 sm:p-1.5 rounded-full sm:rounded-[32px] border border-accent-gold/10 shadow-xl inline-flex flex-wrap justify-center sm:flex-nowrap">
          {[
            { id: 'blueprint', label: 'Identities' },
            { id: 'horizons', label: 'Timeline' },
            { id: 'letters', label: 'Vault' },
            { id: 'vault', label: 'Knowledge' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 sm:px-10 py-3 sm:py-4 rounded-full sm:rounded-[24px] text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] transition-all ${activeTab === tab.id ? 'bg-white dark:bg-stone-dark text-accent-gold shadow-lg border border-accent-gold/20' : 'text-text-sage/40 hover:text-accent-gold'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'blueprint' && (
        <div className="space-y-12 sm:space-y-24 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          {visibleAreas.map(area => {
            const currentVisions = vision.areaVisions[area.id] || { proximity: '', emerging: '', ultimate: '' };
            return (
              <div key={area.id} className="relative group">
                <div className="absolute inset-0 bg-accent-gold/[0.02] rounded-[32px] sm:rounded-[64px] blur-3xl group-hover:bg-accent-gold/[0.04] transition-all duration-1000"></div>
                <div className="relative bg-white dark:bg-stone-dark rounded-[32px] sm:rounded-[64px] p-6 sm:p-16 lg:p-20 border border-accent-gold/10 shadow-sm transition-all hover:shadow-[0_48px_96px_rgba(212,175,55,0.06)] hover:border-accent-gold/30">
                  <header className="flex flex-col md:flex-row items-center justify-between mb-10 sm:mb-16 gap-6 sm:gap-8">
                    <div className="flex items-center space-x-5 sm:space-x-8 w-full md:w-auto">
                      <div className="p-4 sm:p-6 bg-accent-gold/5 rounded-2xl sm:rounded-[32px] shadow-inner group-hover:scale-110 transition-transform duration-700">
                        <MinimalIcon icon={area.icon} size={32} color="text-accent-gold" title={`${area.title} symbol`} />
                      </div>
                      <div>
                        <h4 className="text-xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-tight">{area.title} Evolution</h4>
                        <p className="text-[9px] sm:text-[11px] font-black text-accent-gold/60 uppercase tracking-[0.3em] sm:tracking-[0.4em] mt-1">Trajectory Alignment</p>
                      </div>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-16">
                    {horizons.map((horizon) => {
                      const activeLinkedProtocols = area.items.filter(item => item.targetHorizon === horizon.id);
                      const syncKey = `${area.id}-${horizon.id}`;
                      
                      return (
                        <div key={horizon.id} className="flex flex-col h-full space-y-6 sm:space-y-8">
                          <div className="flex items-center justify-between px-2">
                            <div className="flex items-center space-x-3">
                              <div className={`w-2.5 h-2.5 rounded-full bg-accent-gold ${horizon.id === 'ultimate' ? 'animate-pulse' : 'opacity-40'}`}></div>
                              <span className="text-[10px] sm:text-[12px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-accent-gold">{horizon.title}</span>
                            </div>
                            <span className="text-[9px] font-bold text-text-sage/20 dark:text-stone-light/20 uppercase tracking-widest">{horizon.period}</span>
                          </div>
                          
                          <div className="flex-1 flex flex-col space-y-8">
                             <div className="relative group/field">
                                <div className="absolute -inset-1 bg-gradient-to-b from-accent-gold/15 to-transparent rounded-[32px] opacity-0 group-hover/field:opacity-100 transition-opacity blur-[1px]"></div>
                                <textarea 
                                  value={currentVisions[horizon.id] || ''}
                                  onChange={(e) => handleUpdateAreaVision(area.id, horizon.id, e.target.value)}
                                  placeholder={`The ${horizon.title.toLowerCase()} vision...`}
                                  className="relative w-full h-48 sm:h-56 p-6 sm:p-8 rounded-[28px] sm:rounded-[40px] bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/10 focus:border-accent-gold/30 text-sm sm:text-base font-medium focus:bg-white dark:focus:bg-stone-dark outline-none resize-none leading-relaxed transition-all shadow-inner text-text-sage dark:text-stone-light"
                                />
                             </div>
                            
                             <div className="space-y-4 sm:space-y-6">
                                <div className="flex items-center justify-between px-2">
                                   <div className="flex items-center space-x-2">
                                      <p className="text-[8px] sm:text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em]">Protocol Pipeline</p>
                                   </div>
                                   <button 
                                     onClick={() => {
                                       setIsSyncing(syncKey);
                                       setSyncForm({ areaId: area.id, horizon: horizon.id, result: '', action: '' });
                                     }}
                                     className="text-[9px] sm:text-[10px] font-black text-accent-gold hover:text-text-sage uppercase tracking-widest transition-colors flex items-center gap-1.5"
                                   >
                                     <span className="text-sm">+</span> ANCHOR
                                   </button>
                                </div>

                                {isSyncing === syncKey && syncForm && (
                                  <div className="p-5 sm:p-8 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 rounded-[28px] sm:rounded-[40px] shadow-2xl space-y-4 sm:space-y-6 animate-in zoom-in-95 duration-300">
                                     <div className="space-y-3 sm:space-y-4">
                                        <input 
                                          autoFocus
                                          value={syncForm.result}
                                          onChange={e => setSyncForm({...syncForm, result: e.target.value})}
                                          placeholder="Intention Label..."
                                          className="w-full bg-primary-sage dark:bg-black/20 p-4 sm:p-5 rounded-xl sm:rounded-2xl text-[10px] sm:text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                        />
                                        <input 
                                          value={syncForm.action}
                                          onChange={e => setSyncForm({...syncForm, action: e.target.value})}
                                          placeholder="Kinetic Action..."
                                          className="w-full bg-primary-sage dark:bg-black/20 p-4 sm:p-5 rounded-xl sm:rounded-2xl text-[10px] sm:text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                        />
                                     </div>
                                     <div className="flex flex-col sm:flex-row gap-3">
                                        <button onClick={handleAnchorProtocol} className="flex-1 bg-accent-gold text-white py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-xl">Anchor</button>
                                        <button onClick={() => setIsSyncing(null)} className="px-4 py-3 sm:py-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                                     </div>
                                  </div>
                                )}

                                {activeLinkedProtocols.length > 0 ? (
                                   <div className="space-y-2.5 sm:space-y-3">
                                      {activeLinkedProtocols.map(prot => (
                                         <div key={prot.id} className="p-4 sm:p-5 bg-white dark:bg-black/30 rounded-2xl sm:rounded-3xl border border-secondary-sage/10 flex items-center justify-between shadow-sm hover:border-accent-gold/20 transition-colors group/sync-item">
                                            <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
                                               <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${getRAGStatusColor(prot.status)}`}></div>
                                               <span className="text-[10px] sm:text-[11px] font-black text-text-sage dark:text-stone-light/70 uppercase tracking-wide truncate">{prot.result}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 shrink-0">
                                               <MinimalIcon icon="bolt" size={10} color="text-accent-gold/40" />
                                               <MinimalIcon icon="check" size={12} className="opacity-0 group-hover/sync-item:opacity-40 transition-opacity" />
                                            </div>
                                         </div>
                                      ))}
                                   </div>
                                ) : (
                                   <div className="py-8 sm:py-10 border-2 border-dashed border-secondary-sage/10 rounded-[28px] sm:rounded-[40px] text-center bg-primary-sage/20">
                                      <p className="text-[9px] sm:text-[10px] font-bold text-text-sage/10 uppercase tracking-[0.4em]">Ready to Anchor</p>
                                   </div>
                                )}
                             </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'vault' && (
        <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
            <div className="space-y-3 sm:space-y-4 text-center md:text-left">
              <h3 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Knowledge Vault</h3>
              <p className="text-[10px] sm:text-[12px] font-black text-accent-gold uppercase tracking-[0.4em] opacity-60">Factual Repository for AI Awareness</p>
            </div>
            <button 
              onClick={() => setIsAddingNote(true)}
              className="bg-accent-sage text-white px-8 py-5 sm:px-12 sm:py-6 rounded-full sm:rounded-[40px] text-[10px] sm:text-[12px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] shadow-2xl hover:scale-105 transition-all group w-full md:w-auto"
            >
              Anchor New Fact
            </button>
          </div>

          {isAddingNote && (
            <div className="bg-white dark:bg-stone-dark p-8 sm:p-12 rounded-[40px] border-2 border-accent-sage/20 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Title</label>
                     <input value={noteForm.title} onChange={e => setNoteForm({...noteForm, title: e.target.value})} className="w-full bg-primary-sage dark:bg-black/20 p-4 rounded-2xl outline-none font-bold" placeholder="e.g. Flight to Fiji" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Category</label>
                     <select value={noteForm.category} onChange={e => setNoteForm({...noteForm, category: e.target.value})} className="w-full bg-primary-sage dark:bg-black/20 p-4 rounded-2xl outline-none font-bold">
                        <option>Travel</option>
                        <option>Templates</option>
                        <option>General</option>
                        <option>Commercial</option>
                     </select>
                  </div>
               </div>
               <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Content (Available to Bot)</label>
                  <textarea value={noteForm.content} onChange={e => setNoteForm({...noteForm, content: e.target.value})} className="w-full h-32 bg-primary-sage dark:bg-black/20 p-6 rounded-2xl outline-none font-medium resize-none" placeholder="Enter details..." />
               </div>
               <div className="flex gap-4">
                  <button onClick={() => setIsAddingNote(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-text-sage/40">Discard</button>
                  <button onClick={handleSaveNote} className="flex-2 py-4 bg-accent-sage text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg">Save to Vault</button>
               </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vaultNotes.length === 0 && !isAddingNote ? (
              <div className="col-span-full py-20 text-center bg-white dark:bg-stone-dark/40 rounded-[48px] border-2 border-dashed border-secondary-sage/30">
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20">The vault of knowledge is empty.</p>
              </div>
            ) : (
              vaultNotes.map(note => (
                <div key={note.id} className="bg-white dark:bg-stone-dark p-10 rounded-[48px] border border-secondary-sage/20 shadow-sm hover:shadow-xl transition-all relative group overflow-hidden">
                   <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onDeleteVaultNote?.(note.id)} className="p-2 text-rose-300 hover:text-rose-500 transition-colors"><MinimalIcon icon="trash" size={16} /></button>
                   </div>
                   <div className="space-y-6">
                      <div className="flex items-center gap-3">
                         <div className="w-2 h-2 rounded-full bg-accent-sage"></div>
                         <span className="text-[8px] font-black uppercase tracking-widest text-accent-sage">{note.category}</span>
                      </div>
                      <div>
                         <h4 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{note.title}</h4>
                         <p className="text-[8px] font-bold text-text-sage/20 uppercase tracking-widest mt-1">Saved: {new Date(note.dateAdded).toLocaleDateString()}</p>
                      </div>
                      <p className="text-sm font-medium text-text-sage/60 dark:text-stone-light/60 leading-relaxed italic border-l-2 border-secondary-sage/20 pl-4 line-clamp-3">
                         "{note.content}"
                      </p>
                   </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'horizons' && (
        <div className="space-y-12 sm:space-y-24 animate-in fade-in duration-1000 max-w-[1400px] mx-auto px-4 pt-8 sm:pt-12">
           <div className="text-center space-y-4 sm:space-y-6 max-w-4xl mx-auto mb-16 sm:mb-20">
              <h3 className="text-3xl sm:text-8xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">
                The Life<br/>Map
              </h3>
              <div className="flex items-center justify-center gap-2 pt-2 sm:pt-6">
                <p className="text-[10px] sm:text-[14px] font-black text-accent-gold uppercase tracking-[0.4em] sm:tracking-[0.6em] opacity-70">
                  Serialized Identity Evolution
                </p>
              </div>
           </div>
           
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 sm:gap-0 items-start relative pb-40">
              <div className="hidden lg:block absolute top-40 bottom-0 left-[33.33%] w-[1px] bg-gradient-to-b from-secondary-sage/30 dark:from-white/10 via-secondary-sage/10 to-transparent"></div>
              <div className="hidden lg:block absolute top-40 bottom-0 left-[66.66%] w-[1px] bg-gradient-to-b from-secondary-sage/30 dark:from-white/10 via-secondary-sage/10 to-transparent"></div>

              {horizons.map((horizon) => (
                <div key={horizon.id} className="space-y-12 sm:space-y-24 relative px-4 sm:px-8 flex flex-col items-center">
                  <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8 animate-in slide-in-from-top-4 duration-700">
                    <div className="relative">
                      <div className="absolute inset-0 bg-accent-gold/20 rounded-3xl sm:rounded-[44px] blur-3xl animate-gold-glow"></div>
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-3xl sm:rounded-[44px] gold-gradient-bg border-2 border-accent-gold flex items-center justify-center shadow-xl sm:shadow-[0_32px_64px_rgba(212,175,55,0.2)] transform transition-all hover:scale-110">
                        <div className="z-10 text-accent-gold">
                           <MinimalIcon icon={horizon.icon} size={48} color="inherit" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3 sm:space-y-4">
                      <h4 className="text-[13px] sm:text-[18px] font-header font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] text-accent-gold">
                        {horizon.title}
                      </h4>
                      <p className="text-[9px] sm:text-[11px] font-black text-text-sage/40 dark:text-stone-light/60 uppercase tracking-[0.2em] sm:tracking-[0.3em]">
                        {horizon.sub}
                      </p>
                      <div className="inline-block px-6 sm:px-10 py-2 sm:py-3 bg-accent-gold/5 dark:bg-accent-gold/10 rounded-full border border-accent-gold/20 mt-2 shadow-sm">
                        <span className="text-[9px] sm:text-[11px] font-black text-accent-gold tracking-[0.3em]">
                          {horizon.period}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 sm:space-y-12 w-full">
                    {visibleAreas.map((area) => {
                      const visionText = vision.areaVisions[area.id]?.[horizon.id];
                      const horizonIntentions = area.items.filter(item => item.targetHorizon === horizon.id);
                      
                      if (!visionText && horizonIntentions.length === 0) return null;
                      
                      return (
                        <div key={`${area.id}-${horizon.id}`} className="group relative w-full">
                          <div className="relative bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] sm:rounded-[56px] border border-secondary-sage/20 dark:border-white/5 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                             <div className="flex items-center justify-between mb-6 sm:mb-10 relative z-10">
                               <div className="flex items-center space-x-4">
                                  <div className="p-3 bg-accent-gold/5 rounded-xl group-hover:bg-accent-gold/10 transition-colors">
                                    <MinimalIcon icon={area.icon} size={16} color="text-accent-gold" />
                                  </div>
                                  <span className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/30 uppercase tracking-[0.3em] truncate max-w-[100px]">{area.title}</span>
                               </div>
                               <div className="w-2 h-2 rounded-full bg-accent-gold opacity-10"></div>
                             </div>
                             
                             {visionText && (
                               <div className="mb-6 sm:mb-10 relative z-10">
                                  <p className="text-sm sm:text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed italic border-l-3 border-accent-gold/20 pl-5 py-0.5">
                                    "{visionText}"
                                  </p>
                               </div>
                             )}

                             {horizonIntentions.length > 0 && (
                               <div className="space-y-4 relative z-10">
                                  <div className="flex items-center gap-3">
                                     <div className="h-[1px] flex-1 bg-accent-gold/10"></div>
                                     <p className="text-[8px] font-black text-accent-gold/30 uppercase tracking-widest">Active Protocols</p>
                                     <div className="h-[1px] flex-1 bg-accent-gold/10"></div>
                                  </div>
                                  <div className="space-y-3">
                                    {horizonIntentions.map(item => (
                                      <div key={item.id} className="flex items-start space-x-4 p-4 bg-primary-sage/40 dark:bg-black/20 rounded-2xl sm:rounded-[32px] border border-secondary-sage/10 group/item relative overflow-hidden">
                                        <div className={`absolute top-0 left-0 bottom-0 w-1 ${getRAGStatusColor(item.status)}`}></div>
                                        <div className="mt-1 shrink-0">
                                          <MinimalIcon icon="bolt" size={12} color="text-accent-gold/50" />
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                          <p className="text-[11px] font-black text-text-sage dark:text-stone-light leading-snug uppercase tracking-tight truncate">{item.result}</p>
                                          <p className="text-[9px] font-bold text-text-sage/30 dark:text-stone-light/30 italic truncate">{item.action}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                               </div>
                             )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'letters' && (
        <div className="space-y-12 sm:space-y-16 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
            <div className="space-y-3 sm:space-y-4 text-center md:text-left">
              <h3 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">The Time Vault</h3>
              <p className="text-[10px] sm:text-[12px] font-black text-accent-gold uppercase tracking-[0.4em] opacity-60">Temporal Archiving</p>
            </div>
            <button 
              onClick={() => setShowWriteModal(true)}
              className="bg-[#2E332E] dark:bg-stone-light dark:text-text-sage text-white px-8 py-5 sm:px-12 sm:py-7 rounded-full sm:rounded-[40px] text-[10px] sm:text-[12px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] shadow-2xl hover:bg-accent-gold transition-all group w-full md:w-auto"
            >
              Seal New Message
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-16">
            {sortedLetters.length === 0 ? (
              <div className="col-span-full py-20 sm:py-32 text-center bg-white dark:bg-stone-dark/40 rounded-[32px] sm:rounded-[64px] border-3 border-dashed border-accent-gold/10 px-6">
                <div className="w-16 h-16 bg-accent-gold/5 rounded-full flex items-center justify-center mx-auto mb-8 opacity-20">
                  <MinimalIcon icon="gratitude" size={32} color="text-accent-gold" />
                </div>
                <p className="text-base sm:text-xl font-bold text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em]">The vault is silent</p>
              </div>
            ) : (
              sortedLetters.map((letter) => {
                const isLocked = new Date(letter.deliveryDate) > new Date();
                return (
                  <div key={letter.id} className="relative group">
                    <div className={`absolute -inset-1 bg-accent-gold/${isLocked ? '5' : '15'} rounded-[32px] sm:rounded-[56px] blur-xl group-hover:opacity-100 transition-opacity duration-1000 ${isLocked ? 'opacity-0' : 'opacity-30'}`}></div>
                    <div className={`relative bg-white dark:bg-stone-dark p-8 sm:p-12 rounded-[32px] sm:rounded-[56px] border shadow-sm transition-all flex flex-col justify-between min-h-[360px] sm:min-h-[420px] overflow-hidden
                      ${isLocked ? 'border-secondary-sage/20 opacity-90' : 'border-accent-gold shadow-2xl'}
                    `}>
                      <div className="space-y-8 sm:space-y-10">
                        <div className="flex justify-between items-start">
                          <div className={`p-4 rounded-2xl ${isLocked ? 'bg-secondary-sage/10' : 'bg-accent-gold/10'}`}>
                            <MinimalIcon icon={isLocked ? 'close' : 'futureself'} size={24} color={isLocked ? 'text-text-sage/10' : 'text-accent-gold'} />
                          </div>
                          <div className="text-right">
                             <p className={`text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] ${isLocked ? 'text-text-sage/20' : 'text-accent-gold'}`}>
                               {isLocked ? 'Locked' : 'Authorized'}
                             </p>
                          </div>
                        </div>
                        
                        <div className="space-y-2 sm:space-y-3">
                          <p className="text-[9px] text-accent-gold/40 font-black uppercase tracking-[0.4em]">Target Date</p>
                          <h4 className="text-xl sm:text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">
                            {new Date(letter.deliveryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }).toUpperCase()}
                          </h4>
                        </div>
                      </div>

                      {!isLocked ? (
                        <div className="mt-8 space-y-4">
                          <div className="p-5 bg-primary-sage/50 dark:bg-black/20 rounded-[24px] border border-accent-gold/10">
                             <p className="text-xs font-medium text-text-sage/60 dark:text-stone-light/60 italic leading-relaxed line-clamp-2">"{letter.content}"</p>
                          </div>
                          <button 
                            onClick={() => setReadingLetter(letter)}
                            className="w-full py-4 sm:py-5 bg-accent-gold text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg"
                          >
                            Unseal
                          </button>
                        </div>
                      ) : (
                        <div className="mt-8">
                           <div className="py-10 border-2 border-dashed border-secondary-sage/10 rounded-[32px] bg-primary-sage/10 flex flex-col items-center justify-center gap-3">
                              <MinimalIcon icon="calendar" size={24} className="opacity-10" />
                              <span className="text-[9px] font-black text-text-sage/10 uppercase tracking-[0.4em]">Patience</span>
                           </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FutureSelfTracker;
