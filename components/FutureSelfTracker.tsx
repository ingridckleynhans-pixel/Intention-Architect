
import React, { useState, useMemo } from 'react';
import { FutureSelfVision, FutureSelfLetter, IntentionArea, TimeHorizon, IntentionItem, ItemStatus } from '../types';
import MinimalIcon from './MinimalIcon';

interface FutureSelfTrackerProps {
  vision: FutureSelfVision;
  onUpdateVision: (vision: Partial<FutureSelfVision>) => void;
  letters: FutureSelfLetter[];
  onAddLetter: (content: string, deliveryDate: string) => void;
  areas: Record<string, IntentionArea>;
  onAddIntention: (areaId: string, item: Partial<IntentionItem>) => void;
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
  onAddIntention
}) => {
  const [activeTab, setActiveTab] = useState<'blueprint' | 'horizons' | 'letters'>('blueprint');
  const [newLetterContent, setNewLetterContent] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [readingLetter, setReadingLetter] = useState<FutureSelfLetter | null>(null);
  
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

  const handleSaveLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLetterContent.trim() && deliveryDate) {
      onAddLetter(newLetterContent, deliveryDate);
      setNewLetterContent('');
      setDeliveryDate('');
      setShowWriteModal(false);
    }
  };

  const horizons = [
    { id: 'proximity' as TimeHorizon, title: 'Proximity Self', sub: 'Foundation & Momentum', period: '0 - 2 Years', icon: 'sprout' },
    { id: 'emerging' as TimeHorizon, title: 'Emerging Self', sub: 'Strategic Expansion', period: '3 - 5 Years', icon: 'rocket' },
    { id: 'ultimate' as TimeHorizon, title: 'Ultimate Self', sub: 'Legacy & Mastery', period: '10+ Years', icon: 'star' }
  ];

  const sortedLetters = [...letters].sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());

  return (
    <div className="space-y-16 pb-32 animate-in fade-in duration-700">
      <header className="px-4">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-accent-gold/10 rounded-[28px] flex items-center justify-center mb-8 shadow-2xl animate-gold-glow border border-accent-gold/20">
             <MinimalIcon icon="futureself" size={32} color="text-accent-gold" />
          </div>
          <h2 className="text-4xl sm:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none mb-4">Identity Architect</h2>
          <p className="text-accent-gold font-black uppercase tracking-[0.6em] text-[10px] sm:text-[12px] opacity-60">Mapping the Evolution of Your Higher Self</p>
        </div>
      </header>

      <div className="flex justify-center px-4">
        <div className="bg-white/50 dark:bg-stone-dark/50 backdrop-blur-md p-1.5 rounded-[32px] border border-accent-gold/10 shadow-xl inline-flex">
          {[
            { id: 'blueprint', label: 'Core Identities' },
            { id: 'horizons', label: 'Timeline View' },
            { id: 'letters', label: 'Time Vault' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-10 py-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.3em] transition-all ${activeTab === tab.id ? 'bg-white dark:bg-stone-dark text-accent-gold shadow-lg border border-accent-gold/20' : 'text-text-sage/40 hover:text-accent-gold'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'blueprint' && (
        <div className="space-y-24 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          {visibleAreas.map(area => {
            const currentVisions = vision.areaVisions[area.id] || { proximity: '', emerging: '', ultimate: '' };
            return (
              <div key={area.id} className="relative group">
                <div className="absolute inset-0 bg-accent-gold/[0.02] rounded-[64px] blur-3xl group-hover:bg-accent-gold/[0.04] transition-all duration-1000"></div>
                <div className="relative bg-white dark:bg-stone-dark rounded-[64px] p-10 sm:p-20 border border-accent-gold/10 shadow-sm transition-all hover:shadow-[0_64px_128px_rgba(212,175,55,0.08)] hover:border-accent-gold/30">
                  <header className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
                    <div className="flex items-center space-x-8">
                      <div className="p-6 bg-accent-gold/5 rounded-[32px] shadow-inner group-hover:scale-110 transition-transform duration-700">
                        <MinimalIcon icon={area.icon} size={40} color="text-accent-gold" />
                      </div>
                      <div>
                        <h4 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-tight">{area.title} Transformation</h4>
                        <p className="text-[11px] font-black text-accent-gold/60 uppercase tracking-[0.4em] mt-2">Trajectory Alignment Module</p>
                      </div>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 sm:gap-20">
                    {horizons.map((horizon) => {
                      const activeLinkedProtocols = area.items.filter(item => item.targetHorizon === horizon.id);
                      const syncKey = `${area.id}-${horizon.id}`;
                      
                      return (
                        <div key={horizon.id} className="flex flex-col h-full space-y-10">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className={`w-3 h-3 rounded-full bg-accent-gold ${horizon.id === 'ultimate' ? 'animate-pulse' : 'opacity-40'}`}></div>
                              <span className="text-[12px] font-black uppercase tracking-[0.3em] text-accent-gold">{horizon.title}</span>
                            </div>
                            <span className="text-[10px] font-bold text-text-sage/20 dark:text-stone-light/20 uppercase tracking-widest">{horizon.period}</span>
                          </div>
                          
                          <div className="flex-1 flex flex-col space-y-10">
                             <div className="relative group/field">
                                <div className="absolute -inset-1 bg-gradient-to-b from-accent-gold/20 to-transparent rounded-[44px] opacity-0 group-hover/field:opacity-100 transition-opacity blur-[2px]"></div>
                                <textarea 
                                  value={currentVisions[horizon.id] || ''}
                                  onChange={(e) => handleUpdateAreaVision(area.id, horizon.id, e.target.value)}
                                  placeholder={`Describe your ${horizon.title.toLowerCase()}...`}
                                  className="relative w-full h-56 p-10 rounded-[40px] bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/10 focus:border-accent-gold/40 text-base font-medium focus:bg-white dark:focus:bg-stone-dark outline-none resize-none leading-relaxed transition-all shadow-inner text-text-sage dark:text-stone-light"
                                />
                             </div>
                            
                             <div className="space-y-6">
                                <div className="flex items-center justify-between px-2">
                                   <div className="flex items-center space-x-3">
                                      <div className="w-1.5 h-[1px] bg-accent-gold/40"></div>
                                      <p className="text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em]">Protocol Pipeline</p>
                                   </div>
                                   <button 
                                     onClick={() => {
                                       setIsSyncing(syncKey);
                                       setSyncForm({ areaId: area.id, horizon: horizon.id, result: '', action: '' });
                                     }}
                                     className="text-[10px] font-black text-accent-gold hover:text-text-sage uppercase tracking-widest transition-colors flex items-center gap-2"
                                   >
                                     <span className="text-base">+</span> ANCHOR PRESENT
                                   </button>
                                </div>

                                {isSyncing === syncKey && syncForm && (
                                  <div className="p-8 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 rounded-[40px] shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
                                     <div className="space-y-4">
                                        <input 
                                          autoFocus
                                          value={syncForm.result}
                                          onChange={e => setSyncForm({...syncForm, result: e.target.value})}
                                          placeholder="Present Intention Label..."
                                          className="w-full bg-primary-sage dark:bg-black/20 p-5 rounded-2xl text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                        />
                                        <input 
                                          value={syncForm.action}
                                          onChange={e => setSyncForm({...syncForm, action: e.target.value})}
                                          placeholder="The Kinetic Action Protocol..."
                                          className="w-full bg-primary-sage dark:bg-black/20 p-5 rounded-2xl text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                        />
                                     </div>
                                     <div className="flex gap-4">
                                        <button onClick={handleAnchorProtocol} className="flex-1 bg-accent-gold text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Anchor to Trajectory</button>
                                        <button onClick={() => setIsSyncing(null)} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                                     </div>
                                  </div>
                                )}

                                {activeLinkedProtocols.length > 0 ? (
                                   <div className="space-y-3">
                                      {activeLinkedProtocols.map(prot => (
                                         <div key={prot.id} className="p-5 bg-white dark:bg-black/30 rounded-3xl border border-secondary-sage/10 flex items-center justify-between shadow-sm hover:border-accent-gold/20 transition-colors group/sync-item">
                                            <div className="flex items-center space-x-4">
                                               <div className={`w-1.5 h-1.5 rounded-full ${getRAGStatusColor(prot.status)}`}></div>
                                               <span className="text-[11px] font-black text-text-sage dark:text-stone-light/70 uppercase tracking-wide truncate max-w-[140px]">{prot.result}</span>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                               <MinimalIcon icon="bolt" size={12} color="text-accent-gold/40" />
                                               <MinimalIcon icon="check" size={14} className="opacity-0 group-hover/sync-item:opacity-40 transition-opacity" />
                                            </div>
                                         </div>
                                      ))}
                                   </div>
                                ) : (
                                   <div className="py-10 border-2 border-dashed border-secondary-sage/10 rounded-[40px] text-center bg-primary-sage/20">
                                      <p className="text-[10px] font-bold text-text-sage/20 uppercase tracking-[0.4em]">Trajectory Clear</p>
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

      {activeTab === 'horizons' && (
        <div className="space-y-16 sm:space-y-24 animate-in fade-in duration-1000 max-w-[1400px] mx-auto px-4 pt-12">
           <div className="text-center space-y-6 max-w-4xl mx-auto mb-20">
              <h3 className="text-5xl sm:text-8xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">
                The Life<br/>Architecture Map
              </h3>
              <p className="text-[12px] sm:text-[14px] font-black text-accent-gold uppercase tracking-[0.6em] pt-6 opacity-70">
                A Serialized View of Your Identity Evolution
              </p>
           </div>
           
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 items-start relative pb-40">
              <div className="hidden lg:block absolute top-40 bottom-0 left-[33.33%] w-[1.5px] bg-gradient-to-b from-secondary-sage/40 dark:from-white/10 via-secondary-sage/20 dark:via-white/5 to-transparent"></div>
              <div className="hidden lg:block absolute top-40 bottom-0 left-[66.66%] w-[1.5px] bg-gradient-to-b from-secondary-sage/40 dark:from-white/10 via-secondary-sage/20 dark:via-white/5 to-transparent"></div>

              {horizons.map((horizon) => (
                <div key={horizon.id} className="space-y-24 relative px-8 flex flex-col items-center">
                  <div className="flex flex-col items-center text-center space-y-8 animate-in slide-in-from-top-4 duration-700">
                    <div className="relative">
                      <div className="absolute inset-0 bg-accent-gold/25 rounded-[44px] blur-3xl animate-gold-glow"></div>
                      <div className="relative w-32 h-32 rounded-[44px] gold-gradient-bg border-2 border-accent-gold flex items-center justify-center shadow-[0_32px_64px_rgba(212,175,55,0.2)] transform transition-all hover:scale-110 hover:-rotate-3 overflow-hidden">
                        <div className="absolute inset-0 bg-white/10 opacity-40"></div>
                        <div className="z-10 text-accent-gold">
                           <MinimalIcon icon={horizon.icon} size={64} color="inherit" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-[15px] sm:text-[18px] font-header font-black uppercase tracking-[0.4em] text-accent-gold">
                        {horizon.title}
                      </h4>
                      <p className="text-[11px] font-black text-text-sage dark:text-stone-light/60 uppercase tracking-[0.3em]">
                        {horizon.sub}
                      </p>
                      <div className="inline-block px-10 py-3 bg-accent-gold/5 dark:bg-accent-gold/10 rounded-full border border-accent-gold/20 mt-4 shadow-sm">
                        <span className="text-[11px] font-black text-accent-gold tracking-[0.4em]">
                          {horizon.period}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-12 w-full">
                    {visibleAreas.map((area) => {
                      const visionText = vision.areaVisions[area.id]?.[horizon.id];
                      const horizonIntentions = area.items.filter(item => item.targetHorizon === horizon.id);
                      
                      if (!visionText && horizonIntentions.length === 0) return null;
                      
                      return (
                        <div key={`${area.id}-${horizon.id}`} className="group relative">
                          <div className="absolute -inset-2 bg-accent-gold/5 rounded-[56px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-2xl"></div>
                          <div className="relative bg-white dark:bg-stone-dark p-10 sm:p-12 rounded-[56px] border border-secondary-sage/30 dark:border-white/5 shadow-sm hover:shadow-2xl transition-all overflow-hidden">
                             <div className="flex items-center justify-between mb-10 relative z-10">
                               <div className="flex items-center space-x-5">
                                  <div className="p-4 bg-accent-gold/5 rounded-[24px] group-hover:bg-accent-gold/10 transition-colors">
                                    <MinimalIcon icon={area.icon} size={20} color="text-accent-gold" />
                                  </div>
                                  <span className="text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em]">{area.title.toUpperCase()}</span>
                               </div>
                               <div className="w-2.5 h-2.5 rounded-full bg-accent-gold opacity-20"></div>
                             </div>
                             
                             {visionText && (
                               <div className="mb-10 relative z-10">
                                  <p className="text-[16px] sm:text-[18px] font-medium text-text-sage dark:text-stone-light leading-relaxed italic border-l-4 border-accent-gold/30 pl-8 py-1">
                                    "{visionText}"
                                  </p>
                               </div>
                             )}

                             {horizonIntentions.length > 0 && (
                               <div className="space-y-6 relative z-10">
                                  <div className="flex items-center gap-4">
                                     <div className="h-[1px] flex-1 bg-accent-gold/15"></div>
                                     <p className="text-[9px] font-black text-accent-gold/40 uppercase tracking-widest">Protocol RAG Status</p>
                                     <div className="h-[1px] flex-1 bg-accent-gold/15"></div>
                                  </div>
                                  <div className="space-y-4">
                                    {horizonIntentions.map(item => (
                                      <div key={item.id} className="flex items-start space-x-5 p-6 bg-primary-sage/60 dark:bg-black/30 rounded-[32px] border border-secondary-sage/10 hover:border-accent-gold/30 transition-all group/item relative overflow-hidden">
                                        <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${getRAGStatusColor(item.status)}`}></div>
                                        <div className="mt-1.5 shrink-0 transform group-hover/item:rotate-12 transition-transform">
                                          <MinimalIcon icon="bolt" size={14} color="text-accent-gold/60" />
                                        </div>
                                        <div className="space-y-2">
                                          <div className="flex items-center gap-3">
                                            <p className="text-[12px] font-black text-text-sage dark:text-stone-light leading-snug uppercase tracking-wide">{item.result}</p>
                                          </div>
                                          <p className="text-[10px] font-bold text-text-sage/30 dark:text-stone-light/30 italic">{item.action}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                               </div>
                             )}
                             
                             <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity duration-1000 rotate-12">
                               <MinimalIcon icon={area.icon} size={180} color="text-accent-gold" />
                             </div>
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
        <div className="space-y-16 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 px-4">
            <div className="space-y-4">
              <h3 className="text-4xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">The Time Vault</h3>
              <p className="text-[12px] font-black text-accent-gold uppercase tracking-[0.6em] opacity-60">Manifestations Sealed Across the Temporal Plane</p>
            </div>
            <button 
              onClick={() => setShowWriteModal(true)}
              className="bg-[#2E332E] text-white px-12 py-7 rounded-[40px] text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl hover:scale-105 hover:bg-accent-gold transition-all group"
            >
              <span className="flex items-center gap-4">
                Seal New Message <span className="text-base group-hover:translate-x-2 transition-transform">→</span>
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-16">
            {sortedLetters.length === 0 ? (
              <div className="col-span-full py-32 text-center bg-white dark:bg-stone-dark/40 rounded-[64px] border-4 border-dashed border-accent-gold/10">
                <div className="w-20 h-20 bg-accent-gold/5 rounded-full flex items-center justify-center mx-auto mb-10 opacity-20">
                  <MinimalIcon icon="gratitude" size={40} color="text-accent-gold" />
                </div>
                <p className="text-xl font-bold text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.6em]">The temporal vault is silent</p>
                <button 
                  onClick={() => setShowWriteModal(true)}
                  className="mt-10 text-accent-gold text-[12px] font-black uppercase tracking-[0.4em] hover:text-text-sage transition-colors underline decoration-2 underline-offset-8"
                >
                  Anchor Your First Archival Transmission
                </button>
              </div>
            ) : (
              sortedLetters.map((letter) => {
                const isLocked = new Date(letter.deliveryDate) > new Date();
                return (
                  <div key={letter.id} className="relative group">
                    <div className={`absolute -inset-1 bg-accent-gold/${isLocked ? '5' : '20'} rounded-[56px] blur-2xl group-hover:opacity-100 transition-opacity duration-1000 ${isLocked ? 'opacity-0' : 'opacity-40'}`}></div>
                    <div className={`relative bg-white dark:bg-stone-dark p-12 rounded-[56px] border shadow-sm transition-all flex flex-col justify-between min-h-[420px] overflow-hidden
                      ${isLocked ? 'border-secondary-sage/30 opacity-80 grayscale-[0.5]' : 'border-accent-gold shadow-2xl ring-1 ring-accent-gold/40'}
                    `}>
                      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-accent-gold/40 to-transparent"></div>
                      
                      <div className="space-y-10">
                        <div className="flex justify-between items-start">
                          <div className={`p-5 rounded-[24px] ${isLocked ? 'bg-secondary-sage/10' : 'bg-accent-gold/10 animate-gold-glow'}`}>
                            <MinimalIcon icon={isLocked ? 'close' : 'futureself'} size={28} color={isLocked ? 'text-text-sage/20' : 'text-accent-gold'} />
                          </div>
                          <div className="text-right">
                             <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isLocked ? 'text-text-sage/30' : 'text-accent-gold'}`}>
                               {isLocked ? 'Temporal Lock Active' : 'Access Authorized'}
                             </p>
                             <span className="text-[10px] font-bold text-text-sage/20 uppercase tracking-widest mt-1">LID: {letter.id.slice(-6)}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <p className="text-[10px] text-accent-gold font-black uppercase tracking-[0.5em]">Release Horizon</p>
                          <h4 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">
                            {new Date(letter.deliveryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase()}
                          </h4>
                          <p className="text-[11px] text-text-sage/40 font-bold uppercase tracking-[0.3em]">Anchored: {new Date(letter.dateCreated).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {!isLocked ? (
                        <div className="mt-12 space-y-6">
                          <div className="p-8 bg-primary-sage/80 dark:bg-black/30 rounded-[40px] border border-accent-gold/20 shadow-inner">
                             <p className="text-sm font-medium text-text-sage dark:text-stone-light/80 italic leading-relaxed line-clamp-3">"{letter.content}"</p>
                          </div>
                          <button 
                            onClick={() => setReadingLetter(letter)}
                            className="w-full py-6 bg-accent-gold text-white rounded-[32px] text-[11px] font-black uppercase tracking-[0.5em] shadow-xl hover:bg-text-sage transition-all transform hover:scale-[1.02] active:scale-95"
                          >
                            Unseal Transmission
                          </button>
                        </div>
                      ) : (
                        <div className="mt-12 space-y-4">
                           <div className="py-14 border-4 border-dashed border-secondary-sage/10 rounded-[40px] bg-primary-sage/20 flex flex-col items-center justify-center gap-4 group-hover:border-accent-gold/20 transition-all">
                              <MinimalIcon icon="calendar" size={32} className="opacity-10 group-hover:opacity-30 transition-opacity" />
                              <span className="text-[11px] font-black text-text-sage/20 uppercase tracking-[0.6em]">Patience Architect</span>
                           </div>
                        </div>
                      )}

                      {isLocked && (
                        <div className="absolute inset-0 bg-white/20 dark:bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-center justify-center">
                           <div className="px-10 py-4 bg-white dark:bg-stone-dark rounded-full shadow-2xl border border-accent-gold/30 flex items-center gap-4 scale-90 group-hover:scale-100 transition-transform duration-500">
                             <MinimalIcon icon="info" size={16} color="text-accent-gold" />
                             <span className="text-[11px] font-black uppercase tracking-[0.4em] text-accent-gold">Sealed Transmission</span>
                           </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {readingLetter && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
               <div className="absolute inset-0 bg-text-sage/80 dark:bg-black/95 backdrop-blur-2xl" onClick={() => setReadingLetter(null)}></div>
               <div className="relative w-full max-w-3xl bg-white dark:bg-[#151410] rounded-[72px] shadow-[0_64px_128px_rgba(212,175,55,0.2)] border-2 border-accent-gold/30 overflow-hidden animate-in zoom-in-95 duration-700">
                  <div className="absolute top-0 left-0 w-full h-2 bg-accent-gold animate-gold-glow"></div>
                  <div className="p-12 sm:p-24 space-y-16">
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-[1px] bg-accent-gold"></div>
                           <p className="text-[11px] font-black text-accent-gold uppercase tracking-[0.8em]">Archival Retrieval</p>
                        </div>
                        <button onClick={() => setReadingLetter(null)} className="p-5 rounded-3xl bg-accent-gold/5 text-accent-gold hover:bg-accent-gold hover:text-white transition-all transform hover:scale-110">
                           <MinimalIcon icon="close" size={24} color="inherit" />
                        </button>
                     </div>
                     
                     <div className="space-y-12 text-center">
                        <div className="space-y-4">
                          <p className="text-[12px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em]">Message delivered to the present</p>
                          <h3 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-tight">
                            Identity Shift: {new Date(readingLetter.dateCreated).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                          </h3>
                        </div>
                        
                        <div className="bg-primary-sage/20 dark:bg-white/5 p-12 rounded-[56px] border border-accent-gold/10">
                           <p className="text-xl sm:text-3xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light whitespace-pre-wrap leading-loose">
                             "{readingLetter.content}"
                           </p>
                        </div>
                     </div>
                     
                     <div className="pt-12 border-t border-accent-gold/10 text-center">
                        <p className="text-[10px] font-black text-accent-gold/40 uppercase tracking-[0.8em] mb-12">Transmission Terminal</p>
                        <button 
                          onClick={() => setReadingLetter(null)}
                          className="px-20 py-8 bg-text-sage dark:bg-accent-gold text-white dark:text-black rounded-full text-[13px] font-black uppercase tracking-[0.6em] shadow-[0_32px_64px_rgba(0,0,0,0.3)] hover:scale-110 active:scale-95 transition-all"
                        >
                          Re-Seal Identity Archive
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {showWriteModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <div className="absolute inset-0 bg-text-sage/60 dark:bg-black/90 backdrop-blur-xl" onClick={() => setShowWriteModal(false)}></div>
              <div className="relative w-full max-w-3xl bg-white dark:bg-[#1a1c1a] rounded-[64px] shadow-[0_64px_128px_rgba(0,0,0,0.5)] border border-accent-gold/20 overflow-hidden animate-in zoom-in-95 duration-500">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-accent-gold"></div>
                <form onSubmit={handleSaveLetter} className="p-12 sm:p-20 space-y-16">
                  <header className="flex justify-between items-center">
                    <div>
                      <h3 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Temporal Linkage</h3>
                      <p className="text-[11px] font-black text-accent-gold uppercase tracking-[0.4em] mt-2">Manifesting Content Across The Horizon</p>
                    </div>
                    <button type="button" onClick={() => setShowWriteModal(false)} className="p-5 rounded-3xl hover:bg-rose-50 text-text-sage/20 hover:text-rose-500 transition-all">
                      <MinimalIcon icon="close" size={28} />
                    </button>
                  </header>

                  <div className="space-y-10">
                    <div className="space-y-4">
                      <label className="text-[11px] font-black text-accent-gold uppercase tracking-[0.4em] ml-6">Manifestation Content</label>
                      <textarea 
                        value={newLetterContent}
                        onChange={(e) => setNewLetterContent(e.target.value)}
                        required
                        placeholder="Write to your future self... Speak with the authority of your vision."
                        className="w-full h-72 p-10 rounded-[48px] bg-primary-sage/60 dark:bg-black/40 border-2 border-transparent focus:border-accent-gold/40 focus:bg-white dark:focus:bg-stone-dark text-lg font-medium outline-none resize-none shadow-inner leading-relaxed text-text-sage dark:text-stone-light"
                      />
                    </div>

                    <div className="space-y-4">
                      <label className="text-[11px] font-black text-accent-gold uppercase tracking-[0.4em] ml-6">Archival Delivery Date</label>
                      <div className="relative">
                        <input 
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          required
                          min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                          className="w-full bg-primary-sage/60 dark:bg-black/40 border-2 border-transparent focus:border-accent-gold/40 focus:bg-white dark:focus:bg-stone-dark rounded-[32px] px-10 py-7 text-xl font-black text-accent-gold outline-none shadow-inner uppercase tracking-widest cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 flex flex-col items-center gap-10">
                    <button 
                      type="submit"
                      className="w-full py-10 bg-[#2E332E] dark:bg-accent-gold text-white dark:text-black rounded-full text-[14px] font-black uppercase tracking-[0.6em] shadow-[0_32px_64px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 transition-all"
                    >
                      Seal Manifestation in Vault
                    </button>
                    <p className="text-[10px] font-black text-text-sage/20 uppercase tracking-[0.8em]">End of Archive Initiation</p>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FutureSelfTracker;
