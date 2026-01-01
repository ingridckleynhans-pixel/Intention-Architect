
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
    { id: 'proximity' as TimeHorizon, title: 'Proximity Self', sub: 'Foundation', period: '0-2 Years', icon: 'sprout' },
    { id: 'emerging' as TimeHorizon, title: 'Emerging Self', sub: 'Expansion', period: '3-5 Years', icon: 'rocket' },
    { id: 'ultimate' as TimeHorizon, title: 'Ultimate Self', sub: 'Mastery', period: '10+ Years', icon: 'star' }
  ];

  const sortedLetters = [...letters].sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());

  return (
    <div className="space-y-10 sm:space-y-16 pb-32 animate-in fade-in duration-700">
      <header className="px-2">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-accent-gold/10 rounded-[22px] sm:rounded-[28px] flex items-center justify-center mb-6 sm:mb-8 shadow-2xl animate-gold-glow border border-accent-gold/20">
             <MinimalIcon icon="futureself" size={28} color="text-accent-gold" />
          </div>
          <h2 className="text-3xl sm:text-6xl lg:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none mb-3">Future Self</h2>
          <div className="flex items-center gap-2">
            <p className="text-accent-gold font-black uppercase tracking-[0.4em] sm:tracking-[0.6em] text-[8px] sm:text-[12px] opacity-60">Identity Evolution Map</p>
          </div>
        </div>
      </header>

      <div className="flex justify-center px-2">
        <div className="bg-white/50 dark:bg-stone-dark/50 backdrop-blur-md p-1 rounded-full border border-secondary-sage/30 dark:border-white/10 shadow-lg inline-flex overflow-x-auto max-w-full scrollbar-hide">
          {[
            { id: 'blueprint', label: 'Identities' },
            { id: 'horizons', label: 'Timeline' },
            { id: 'letters', label: 'Vault' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 sm:px-10 py-3 rounded-full text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === tab.id ? 'bg-white dark:bg-stone-dark text-accent-gold shadow-md border border-accent-gold/20' : 'text-text-sage/40 hover:text-accent-gold'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'blueprint' && (
        <div className="space-y-16 sm:space-y-24 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-2 sm:px-4">
          {visibleAreas.map(area => {
            const currentVisions = vision.areaVisions[area.id] || { proximity: '', emerging: '', ultimate: '' };
            return (
              <div key={area.id} className="relative group">
                <div className="absolute inset-0 bg-accent-gold/[0.01] rounded-[48px] sm:rounded-[64px] blur-3xl group-hover:bg-accent-gold/[0.03] transition-all duration-1000"></div>
                <div className="relative bg-white dark:bg-stone-dark rounded-[40px] sm:rounded-[64px] p-6 sm:p-12 lg:p-20 border border-secondary-sage/20 dark:border-white/5 shadow-sm transition-all hover:shadow-[0_40px_80px_rgba(0,0,0,0.04)]">
                  <header className="flex flex-col sm:flex-row items-center sm:items-start justify-between mb-10 sm:mb-16 gap-6">
                    <div className="flex items-center space-x-5 sm:space-x-8">
                      <div className="p-4 sm:p-6 bg-accent-gold/5 rounded-3xl shadow-inner group-hover:scale-105 transition-transform duration-700 shrink-0">
                        <MinimalIcon icon={area.icon} size={32} color="text-accent-gold" />
                      </div>
                      <div className="text-center sm:text-left">
                        <h4 className="text-xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{area.title} Transformation</h4>
                        <p className="text-[9px] font-black text-accent-gold/60 uppercase tracking-[0.3em] mt-1 sm:mt-2">Trajectory Alignment Module</p>
                      </div>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">
                    {horizons.map((horizon) => {
                      const activeLinkedProtocols = area.items.filter(item => item.targetHorizon === horizon.id);
                      const syncKey = `${area.id}-${horizon.id}`;
                      
                      return (
                        <div key={horizon.id} className="flex flex-col h-full space-y-6 sm:space-y-8">
                          <div className="flex items-center justify-between px-1">
                            <div className="flex items-center space-x-3">
                              <div className={`w-2 h-2 rounded-full bg-accent-gold ${horizon.id === 'ultimate' ? 'animate-pulse' : 'opacity-40'}`}></div>
                              <span className="text-[11px] font-black uppercase tracking-widest text-accent-gold">{horizon.title}</span>
                            </div>
                            <span className="text-[9px] font-bold text-text-sage/20 dark:text-stone-light/20 uppercase tracking-widest">{horizon.period}</span>
                          </div>
                          
                          <div className="flex-1 flex flex-col space-y-8">
                             <div className="relative group/field">
                                <textarea 
                                  value={currentVisions[horizon.id] || ''}
                                  onChange={(e) => handleUpdateAreaVision(area.id, horizon.id, e.target.value)}
                                  placeholder={`Describe your ${horizon.title.toLowerCase()}...`}
                                  className="relative w-full h-40 sm:h-56 p-6 sm:p-10 rounded-[32px] sm:rounded-[40px] bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/30 dark:border-white/5 focus:border-accent-gold/40 text-sm font-medium focus:bg-white dark:focus:bg-stone-dark outline-none resize-none leading-relaxed transition-all shadow-inner text-text-sage dark:text-stone-light"
                                />
                             </div>
                            
                             <div className="space-y-5">
                                <div className="flex items-center justify-between px-2">
                                   <div className="flex items-center space-x-2">
                                      <p className="text-[9px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em]">Protocols</p>
                                   </div>
                                   <button 
                                     onClick={() => {
                                       setIsSyncing(syncKey);
                                       setSyncForm({ areaId: area.id, horizon: horizon.id, result: '', action: '' });
                                     }}
                                     className="text-[9px] font-black text-accent-gold hover:text-text-sage uppercase tracking-widest transition-colors flex items-center gap-1"
                                   >
                                     <span className="text-sm">+</span> ANCHOR
                                   </button>
                                </div>

                                {isSyncing === syncKey && syncForm && (
                                  <div className="p-6 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 rounded-[32px] shadow-2xl space-y-4 animate-in zoom-in-95 duration-300">
                                     <input 
                                       autoFocus
                                       value={syncForm.result}
                                       onChange={e => setSyncForm({...syncForm, result: e.target.value})}
                                       placeholder="Protocol Label..."
                                       className="w-full bg-primary-sage dark:bg-black/20 p-4 rounded-xl text-[10px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                     />
                                     <input 
                                       value={syncForm.action}
                                       onChange={e => setSyncForm({...syncForm, action: e.target.value})}
                                       placeholder="Kinetic Action..."
                                       className="w-full bg-primary-sage dark:bg-black/20 p-4 rounded-xl text-[10px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                                     />
                                     <div className="flex gap-2">
                                        <button onClick={handleAnchorProtocol} className="flex-1 bg-accent-gold text-white py-3 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl">Anchor</button>
                                        <button onClick={() => setIsSyncing(null)} className="px-4 py-3 text-[9px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                                     </div>
                                  </div>
                                )}

                                {activeLinkedProtocols.length > 0 ? (
                                   <div className="space-y-2">
                                      {activeLinkedProtocols.map(prot => (
                                         <div key={prot.id} className="p-4 bg-white/50 dark:bg-black/30 rounded-2xl border border-secondary-sage/10 flex items-center justify-between shadow-sm hover:border-accent-gold/20 transition-colors group/sync-item">
                                            <div className="flex items-center space-x-3">
                                               <div className={`w-1.5 h-1.5 rounded-full ${getRAGStatusColor(prot.status)}`}></div>
                                               <span className="text-[10px] font-black text-text-sage dark:text-stone-light/70 uppercase tracking-wide truncate max-w-[120px]">{prot.result}</span>
                                            </div>
                                            <MinimalIcon icon="bolt" size={10} color="text-accent-gold/40" />
                                         </div>
                                      ))}
                                   </div>
                                ) : null}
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
        <div className="space-y-12 sm:space-y-20 animate-in fade-in duration-1000 max-w-[1400px] mx-auto px-2 sm:px-4 pt-4 sm:pt-12">
           <div className="text-center space-y-4 sm:space-y-6 max-w-4xl mx-auto mb-10 sm:mb-20 px-2">
              <h3 className="text-4xl sm:text-7xl lg:text-8xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.85]">
                Architecture<br/>Map
              </h3>
              <div className="flex items-center justify-center pt-4">
                <p className="text-[10px] sm:text-[13px] font-black text-accent-gold uppercase tracking-[0.3em] sm:tracking-[0.5em] opacity-70">
                  Serialized Identity Evolution
                </p>
              </div>
           </div>
           
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-0 items-start relative pb-40">
              <div className="hidden lg:block absolute top-40 bottom-0 left-[33.33%] w-[1px] bg-gradient-to-b from-secondary-sage/40 dark:from-white/10 via-secondary-sage/20 dark:via-white/5 to-transparent"></div>
              <div className="hidden lg:block absolute top-40 bottom-0 left-[66.66%] w-[1px] bg-gradient-to-b from-secondary-sage/40 dark:from-white/10 via-secondary-sage/20 dark:via-white/5 to-transparent"></div>

              {horizons.map((horizon) => (
                <div key={horizon.id} className="space-y-12 sm:space-y-20 relative px-2 sm:px-8 flex flex-col items-center">
                  <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8 animate-in slide-in-from-top-4 duration-700">
                    <div className="relative">
                      <div className="absolute inset-0 bg-accent-gold/20 rounded-[36px] blur-3xl animate-gold-glow"></div>
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-[36px] sm:rounded-[44px] gold-gradient-bg border border-accent-gold/40 flex items-center justify-center shadow-2xl transform transition-all hover:scale-105 overflow-hidden">
                        <div className="z-10 text-accent-gold">
                           <MinimalIcon icon={horizon.icon} size={48} color="inherit" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-[13px] sm:text-[16px] font-header font-black uppercase tracking-[0.3em] text-accent-gold">
                        {horizon.title}
                      </h4>
                      <p className="text-[9px] sm:text-[11px] font-black text-text-sage dark:text-stone-light/60 uppercase tracking-[0.2em]">
                        {horizon.sub}
                      </p>
                      <div className="inline-block px-8 py-2 bg-accent-gold/5 rounded-full border border-accent-gold/20 mt-2">
                        <span className="text-[9px] font-black text-accent-gold tracking-widest">
                          {horizon.period}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 w-full">
                    {visibleAreas.map((area) => {
                      const visionText = vision.areaVisions[area.id]?.[horizon.id];
                      const horizonIntentions = area.items.filter(item => item.targetHorizon === horizon.id);
                      
                      if (!visionText && horizonIntentions.length === 0) return null;
                      
                      return (
                        <div key={`${area.id}-${horizon.id}`} className="group relative w-full">
                          <div className="relative bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] sm:rounded-[48px] border border-secondary-sage/30 dark:border-white/5 shadow-sm transition-all hover:shadow-xl">
                             <div className="flex items-center space-x-4 mb-6 relative z-10">
                               <div className="p-3 bg-accent-gold/5 rounded-2xl">
                                  <MinimalIcon icon={area.icon} size={16} color="text-accent-gold" />
                               </div>
                               <span className="text-[8px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-widest">{area.title}</span>
                             </div>
                             
                             {visionText && (
                               <div className="mb-6 relative z-10 px-2">
                                  <p className="text-sm sm:text-base font-medium text-text-sage dark:text-stone-light leading-relaxed italic border-l-2 border-accent-gold/30 pl-4 py-0.5">
                                    "{visionText}"
                                  </p>
                               </div>
                             )}

                             {horizonIntentions.length > 0 && (
                               <div className="space-y-3 relative z-10">
                                  {horizonIntentions.map(item => (
                                    <div key={item.id} className="flex items-start space-x-4 p-4 bg-primary-sage/60 dark:bg-black/30 rounded-2xl border border-secondary-sage/10 relative overflow-hidden">
                                      <div className={`absolute top-0 left-0 bottom-0 w-1 ${getRAGStatusColor(item.status)}`}></div>
                                      <div className="mt-1 shrink-0"><MinimalIcon icon="bolt" size={12} color="text-accent-gold/40" /></div>
                                      <p className="text-[10px] font-black text-text-sage dark:text-stone-light leading-tight uppercase truncate">{item.result}</p>
                                    </div>
                                  ))}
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
        <div className="space-y-12 sm:space-y-16 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-2 sm:px-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-8 px-2">
            <div className="space-y-3 text-center sm:text-left">
              <h3 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Time Vault</h3>
              <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.3em] opacity-60">Temporal Manifestation Seal</p>
            </div>
            <button 
              onClick={() => setShowWriteModal(true)}
              className="w-full sm:w-auto bg-[#2E332E] text-white px-10 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:scale-105 hover:bg-accent-gold transition-all"
            >
              Seal New Message
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10">
            {sortedLetters.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white dark:bg-stone-dark/40 rounded-[48px] border-2 border-dashed border-accent-gold/10">
                <p className="text-xs font-bold text-text-sage/40 dark:text-stone-light/30 uppercase tracking-widest">Vault Empty</p>
              </div>
            ) : (
              sortedLetters.map((letter) => {
                const isLocked = new Date(letter.deliveryDate) > new Date();
                return (
                  <div key={letter.id} className="relative group h-full">
                    <div className={`relative h-full bg-white dark:bg-stone-dark p-8 sm:p-10 rounded-[40px] sm:rounded-[48px] border shadow-sm transition-all flex flex-col justify-between min-h-[340px] overflow-hidden
                      ${isLocked ? 'border-secondary-sage/30 opacity-80' : 'border-accent-gold shadow-xl'}
                    `}>
                      <div className="space-y-8">
                        <div className="flex justify-between items-start">
                          <div className={`p-4 rounded-2xl ${isLocked ? 'bg-secondary-sage/10' : 'bg-accent-gold/10'}`}>
                            <MinimalIcon icon={isLocked ? 'close' : 'futureself'} size={24} color={isLocked ? 'text-text-sage/20' : 'text-accent-gold'} />
                          </div>
                          <div className="text-right">
                             <p className={`text-[9px] font-black uppercase tracking-widest ${isLocked ? 'text-text-sage/30' : 'text-accent-gold'}`}>
                               {isLocked ? 'LOCKED' : 'READY'}
                             </p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <p className="text-[9px] text-accent-gold font-black uppercase tracking-widest">Horizon</p>
                          <h4 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">
                            {new Date(letter.deliveryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase()}
                          </h4>
                          <p className="text-[10px] text-text-sage/40 font-bold uppercase tracking-widest">Stored: {new Date(letter.dateCreated).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {!isLocked ? (
                        <div className="mt-8 space-y-4">
                          <button 
                            onClick={() => setReadingLetter(letter)}
                            className="w-full py-5 bg-accent-gold text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-text-sage transition-all transform active:scale-95"
                          >
                            Unseal
                          </button>
                        </div>
                      ) : (
                        <div className="mt-8 pt-6 border-t border-secondary-sage/10 flex items-center justify-center gap-3">
                           <MinimalIcon icon="calendar" size={16} className="opacity-10" />
                           <span className="text-[9px] font-black text-text-sage/20 uppercase tracking-widest">Sealed Transmission</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Letter Modals refined for mobile */}
          {readingLetter && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
               <div className="absolute inset-0 bg-text-sage/60 dark:bg-black/90 backdrop-blur-xl" onClick={() => setReadingLetter(null)}></div>
               <div className="relative w-full max-w-2xl bg-white dark:bg-[#151410] rounded-[48px] shadow-2xl border border-accent-gold/20 overflow-hidden animate-in zoom-in-95 duration-500">
                  <div className="p-8 sm:p-16 space-y-10">
                     <div className="flex justify-between items-center">
                        <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.4em]">Vault Transmission</p>
                        <button onClick={() => setReadingLetter(null)} className="p-3 rounded-xl bg-primary-sage dark:bg-white/5 text-text-sage/30 hover:text-rose-500"><MinimalIcon icon="close" size={20} /></button>
                     </div>
                     <div className="space-y-8 text-center sm:text-left">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-text-sage/30 uppercase tracking-widest">Identity Shift Coordinate</p>
                          <h3 className="text-2xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase leading-tight">
                            {new Date(readingLetter.dateCreated).toLocaleDateString()}
                          </h3>
                        </div>
                        <div className="bg-primary-sage/30 dark:bg-white/5 p-8 rounded-[32px] border border-accent-gold/10">
                           <p className="text-lg sm:text-2xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light whitespace-pre-wrap">
                             "{readingLetter.content}"
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {showWriteModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-text-sage/60 dark:bg-black/90 backdrop-blur-xl" onClick={() => setShowWriteModal(false)}></div>
              <div className="relative w-full max-w-2xl bg-white dark:bg-stone-dark rounded-[48px] shadow-2xl border border-secondary-sage/30 animate-in zoom-in-95">
                <form onSubmit={handleSaveLetter} className="p-8 sm:p-12 space-y-8">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-header font-black uppercase tracking-tight">Archive Transmission</h3>
                    <button type="button" onClick={() => setShowWriteModal(false)} className="p-3 text-text-sage/20 hover:text-rose-500"><MinimalIcon icon="close" size={20} /></button>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 ml-2">Release Coordinate</label>
                      <input 
                        type="date" required value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} 
                        className="w-full bg-primary-sage dark:bg-black/20 p-5 rounded-2xl font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 ml-2">Manifestation Content</label>
                      <textarea 
                        required value={newLetterContent} onChange={e => setNewLetterContent(e.target.value)}
                        placeholder="Write to your future self..."
                        className="w-full h-48 bg-primary-sage dark:bg-black/20 p-8 rounded-3xl font-medium outline-none border border-secondary-sage/20 focus:border-accent-gold/20 resize-none italic shadow-inner"
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-[#2E332E] text-white py-6 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-accent-gold transition-all">Seal Transmission</button>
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
