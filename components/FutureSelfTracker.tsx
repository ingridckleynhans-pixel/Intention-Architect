
import React, { useState, useMemo } from 'react';
import { FutureSelfVision, FutureSelfLetter, IntentionArea, TimeHorizon, IntentionItem } from '../types';
import MinimalIcon from './MinimalIcon';

interface FutureSelfTrackerProps {
  vision: FutureSelfVision;
  onUpdateVision: (vision: Partial<FutureSelfVision>) => void;
  letters: FutureSelfLetter[];
  onAddLetter: (content: string, deliveryDate: string) => void;
  areas: Record<string, IntentionArea>;
  onAddIntention: (areaId: string, item: Partial<IntentionItem>) => void;
}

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
  
  // Bi-directional Sync UI State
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
    { id: 'proximity' as TimeHorizon, title: 'Proximity Self', sub: 'Foundation & Momentum', period: '0 - 2 Years', color: 'text-accent-sage', bg: 'bg-emerald-50 dark:bg-emerald-900/10', border: 'border-emerald-100 dark:border-emerald-900/30', icon: '🌱' },
    { id: 'emerging' as TimeHorizon, title: 'Emerging Self', sub: 'Strategic Expansion', period: '3 - 5 Years', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/10', border: 'border-amber-100 dark:border-amber-900/30', icon: '🚀' },
    { id: 'ultimate' as TimeHorizon, title: 'Ultimate Self', sub: 'Legacy & Mastery', period: '10+ Years', color: 'text-text-sage dark:text-stone-light', bg: 'bg-stone-100 dark:bg-stone-dark', border: 'border-stone-200 dark:border-white/10', icon: '✨' }
  ];

  const sortedLetters = [...letters].sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-700">
      <header className="px-2">
        <div className="flex items-center mb-2">
          <div className="w-12 h-[1px] bg-accent-sage/40 mr-4"></div>
          <h2 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">Identity Architect</h2>
        </div>
        <p className="text-text-sage/50 dark:text-stone-light/40 font-bold uppercase tracking-widest text-[10px] ml-16">Mapping the evolution of your higher self.</p>
      </header>

      <div className="flex space-x-10 border-b border-secondary-sage/30 px-4 overflow-x-auto whitespace-nowrap scrollbar-hide">
        {['blueprint', 'horizons', 'letters'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`pb-4 text-[10px] font-black uppercase tracking-[0.3em] transition-all border-b-2 ${activeTab === tab ? 'border-accent-sage text-text-sage dark:text-stone-light' : 'border-transparent text-text-sage/30 hover:text-text-sage/60'}`}
          >
            {tab === 'blueprint' ? 'Core Identities' : tab === 'horizons' ? 'Timeline View' : 'Time Vault'}
          </button>
        ))}
      </div>

      {activeTab === 'blueprint' && (
        <div className="space-y-16 animate-in slide-in-from-bottom-4 duration-500">
          {visibleAreas.map(area => {
            const currentVisions = vision.areaVisions[area.id] || { proximity: '', emerging: '', ultimate: '' };
            return (
              <div key={area.id} className="bg-white dark:bg-stone-dark rounded-[48px] p-8 sm:p-14 border border-secondary-sage/30 shadow-sm transition-all hover:shadow-xl group">
                <div className="flex items-center space-x-6 mb-12">
                  <div className="p-5 bg-secondary-sage/20 dark:bg-stone-light/5 rounded-[24px] shadow-inner group-hover:scale-110 transition-transform">
                    <MinimalIcon icon={area.icon} size={32} color="text-accent-sage" />
                  </div>
                  <div>
                    <h4 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{area.title} Transformation</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="w-8 h-[1px] bg-accent-sage/40"></div>
                      <span className="text-[9px] font-black text-accent-sage uppercase tracking-widest">Multi-Horizon Visioning</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {horizons.map((horizon) => {
                    const activeLinkedProtocols = area.items.filter(item => item.targetHorizon === horizon.id);
                    const syncKey = `${area.id}-${horizon.id}`;
                    
                    return (
                      <div key={horizon.id} className="space-y-6">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-xl ${horizon.bg} ${horizon.border} border`}>
                              <MinimalIcon icon="✨" size={12} color={horizon.color} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${horizon.color}`}>{horizon.title}</span>
                          </div>
                          <span className="text-[8px] font-black text-text-sage/20 uppercase tracking-widest">{horizon.period}</span>
                        </div>
                        
                        <div className="space-y-4">
                           <textarea 
                            value={currentVisions[horizon.id] || ''}
                            onChange={(e) => handleUpdateAreaVision(area.id, horizon.id, e.target.value)}
                            placeholder={`Describe your ${horizon.title.toLowerCase()}...`}
                            className={`w-full h-48 p-8 rounded-[32px] bg-primary-sage/60 dark:bg-[#1a1c1a]/60 border border-transparent focus:border-accent-sage/30 text-sm font-medium focus:bg-white dark:focus:bg-stone-dark outline-none resize-none leading-relaxed transition-all shadow-inner custom-scrollbar text-text-sage dark:text-stone-light`}
                          />
                          
                          {/* Protocol Pipeline - AUTOMATIC CROSS REFERENCE */}
                          <div className="px-4 space-y-4">
                             <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center space-x-2">
                                   <div className="w-1 h-1 rounded-full bg-accent-sage/40"></div>
                                   <p className="text-[8px] font-black text-text-sage/30 uppercase tracking-[0.3em]">Protocol Pipeline</p>
                                </div>
                                <button 
                                  onClick={() => {
                                    setIsSyncing(syncKey);
                                    setSyncForm({ areaId: area.id, horizon: horizon.id, result: '', action: '' });
                                  }}
                                  className="text-[8px] font-black text-accent-sage hover:text-text-sage uppercase tracking-widest transition-colors"
                                >
                                  + Anchor Present
                                </button>
                             </div>

                             {isSyncing === syncKey && syncForm && (
                               <div className="p-5 bg-white dark:bg-stone-dark border-2 border-accent-sage/20 rounded-3xl shadow-xl space-y-4 animate-in zoom-in-95 duration-300">
                                  <div className="space-y-2">
                                     <input 
                                       autoFocus
                                       value={syncForm.result}
                                       onChange={e => setSyncForm({...syncForm, result: e.target.value})}
                                       placeholder="Present Intention..."
                                       className="w-full bg-primary-sage dark:bg-black/20 p-3 rounded-xl text-[10px] font-bold outline-none border border-secondary-sage/20"
                                     />
                                     <input 
                                       value={syncForm.action}
                                       onChange={e => setSyncForm({...syncForm, action: e.target.value})}
                                       placeholder="Kinetic Action..."
                                       className="w-full bg-primary-sage dark:bg-black/20 p-3 rounded-xl text-[10px] font-bold outline-none border border-secondary-sage/20"
                                     />
                                  </div>
                                  <div className="flex gap-2">
                                     <button onClick={handleAnchorProtocol} className="flex-1 bg-accent-sage text-white py-2 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg">Anchor</button>
                                     <button onClick={() => setIsSyncing(null)} className="px-4 py-2 text-[8px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                                  </div>
                               </div>
                             )}

                             {activeLinkedProtocols.length > 0 ? (
                                <div className="space-y-2">
                                   {activeLinkedProtocols.map(prot => (
                                      <div key={prot.id} className="p-3 bg-white dark:bg-black/20 rounded-2xl border border-secondary-sage/10 flex items-center justify-between shadow-sm group/sync-item">
                                         <span className="text-[9px] font-black text-text-sage dark:text-stone-light/60 uppercase truncate">{prot.result}</span>
                                         <div className="flex items-center space-x-2">
                                            {prot.goalDate === 'Daily' && <MinimalIcon icon="sparkle" size={10} color="text-accent-sage/40" />}
                                            <MinimalIcon icon="check" size={10} className="opacity-0 group-hover/sync-item:opacity-40 transition-opacity" />
                                         </div>
                                      </div>
                                   ))}
                                </div>
                             ) : (
                                <div className="py-4 border border-dashed border-secondary-sage/20 rounded-2xl text-center">
                                   <p className="text-[8px] font-bold text-text-sage/20 uppercase tracking-widest">No Linked Intentions</p>
                                </div>
                             )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'horizons' && (
        <div className="space-y-12 animate-in fade-in duration-500">
           <div className="flex flex-col space-y-2 px-4 mb-12">
              <h3 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">The Life Architecture Map</h3>
              <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.3em]">A serialized view of your identity over time</p>
           </div>
           
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 items-start relative px-4">
              <div className="hidden lg:block absolute top-0 bottom-0 left-[33.33%] w-[1px] bg-gradient-to-b from-transparent via-secondary-sage/40 to-transparent"></div>
              <div className="hidden lg:block absolute top-0 bottom-0 left-[66.66%] w-[1px] bg-gradient-to-b from-transparent via-secondary-sage/40 to-transparent"></div>

              {horizons.map((horizon) => (
                <div key={horizon.id} className="space-y-12">
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className={`w-20 h-20 rounded-full ${horizon.bg} ${horizon.border} border-2 flex items-center justify-center text-3xl shadow-md transition-transform hover:scale-110`}>
                      <span className="opacity-80 grayscale group-hover:grayscale-0 transition-all">{horizon.icon}</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className={`text-sm font-black uppercase tracking-[0.4em] ${horizon.color}`}>{horizon.title}</h4>
                      <p className="text-[10px] font-black text-text-sage dark:text-stone-light/80 uppercase tracking-[0.2em]">{horizon.sub}</p>
                      <p className="text-[11px] font-bold text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em] mt-1">{horizon.period}</p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    {visibleAreas.map((area) => {
                      const visionText = vision.areaVisions[area.id]?.[horizon.id];
                      const horizonIntentions = area.items.filter(item => item.targetHorizon === horizon.id);
                      
                      if (!visionText && horizonIntentions.length === 0) return null;
                      
                      return (
                        <div key={`${area.id}-${horizon.id}`} className="bg-white dark:bg-stone-dark p-8 rounded-[40px] border border-secondary-sage/30 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                           <div className="flex items-center space-x-4 mb-6 relative z-10">
                             <div className="p-3 bg-secondary-sage/20 dark:bg-white/5 rounded-2xl group-hover:bg-accent-sage/10 transition-colors">
                               <MinimalIcon icon={area.icon} size={18} color="text-accent-sage" />
                             </div>
                             <span className="text-[10px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.3em]">{area.title}</span>
                           </div>
                           
                           {visionText && (
                             <div className="mb-8 relative z-10">
                                <p className="text-[13px] font-medium text-text-sage dark:text-stone-light leading-relaxed italic border-l-2 border-accent-sage/20 pl-4">
                                  "{visionText}"
                                </p>
                             </div>
                           )}

                           {horizonIntentions.length > 0 && (
                             <div className="space-y-4 relative z-10">
                                <p className="text-[9px] font-black text-accent-sage/60 uppercase tracking-widest mb-2 flex items-center">
                                  <span className="w-4 h-[1px] bg-accent-sage/30 mr-2"></span>
                                  Aligned Intentions
                                </p>
                                <div className="space-y-3">
                                  {horizonIntentions.map(item => (
                                    <div key={item.id} className="flex items-start space-x-3 p-4 bg-primary-sage/60 dark:bg-white/5 rounded-2xl border border-secondary-sage/10 hover:border-accent-sage/40 transition-colors group/item">
                                      <div className="mt-1 shrink-0">
                                        <MinimalIcon icon="target" size={12} color="text-accent-sage/60" />
                                      </div>
                                      <div className="space-y-1">
                                        <p className="text-[11px] font-black text-text-sage dark:text-stone-light leading-snug uppercase tracking-wider">{item.result}</p>
                                        <p className="text-[9px] font-bold text-text-sage/40 dark:text-stone-light/40 italic">{item.action}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                             </div>
                           )}
                           
                           <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                             <MinimalIcon icon={area.icon} size={120} color="text-text-sage" />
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
        <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between px-4">
            <div>
              <h3 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">The Time Vault</h3>
              <p className="text-[10px] font-black text-accent-sage/60 uppercase tracking-widest mt-1">Manifestations sealed for the future</p>
            </div>
            <button 
              onClick={() => setShowWriteModal(true)}
              className="bg-accent-sage dark:bg-stone-light text-white dark:text-text-sage px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              Write to Future Self
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
            {sortedLetters.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white dark:bg-stone-dark/40 rounded-[48px] border border-dashed border-secondary-sage/50">
                <MinimalIcon icon="📔" size={48} className="opacity-20 mb-6" />
                <p className="text-sm font-bold text-text-sage/40 uppercase tracking-widest">The vault is currently empty</p>
                <button 
                  onClick={() => setShowWriteModal(true)}
                  className="mt-6 text-accent-sage text-[10px] font-black uppercase tracking-widest underline decoration-2 underline-offset-4"
                >
                  Seal your first manifestation
                </button>
              </div>
            ) : (
              sortedLetters.map((letter) => {
                const isLocked = new Date(letter.deliveryDate) > new Date();
                return (
                  <div 
                    key={letter.id} 
                    className={`bg-white dark:bg-stone-dark p-10 rounded-[48px] border shadow-sm transition-all flex flex-col justify-between min-h-[320px] relative overflow-hidden group
                      ${isLocked ? 'border-secondary-sage/30 opacity-80 grayscale-[0.5]' : 'border-accent-sage shadow-xl ring-8 ring-accent-sage/5'}
                    `}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-8">
                        <div className={`p-4 rounded-2xl ${isLocked ? 'bg-secondary-sage/20' : 'bg-accent-sage/10'}`}>
                          <MinimalIcon icon={isLocked ? 'close' : '✨'} size={24} color={isLocked ? 'text-text-sage/40' : 'text-accent-sage'} />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${isLocked ? 'text-text-sage/30' : 'text-accent-sage'}`}>
                          {isLocked ? 'Locked until' : 'Delivered'}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-black text-text-sage dark:text-stone-light uppercase tracking-widest mb-2">
                        {new Date(letter.deliveryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </h4>
                      <p className="text-[10px] text-text-sage/40 dark:text-stone-light/40 font-bold uppercase tracking-widest">
                        Created: {new Date(letter.dateCreated).toLocaleDateString()}
                      </p>
                    </div>

                    {!isLocked ? (
                      <div className="mt-8 space-y-4">
                        <div className="p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
                           <p className="text-xs font-medium text-text-sage dark:text-stone-light italic line-clamp-4">"{letter.content}"</p>
                        </div>
                        <button 
                          onClick={() => setReadingLetter(letter)}
                          className="w-full py-4 bg-accent-sage text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-text-sage transition-colors"
                        >
                          Read Full Letter
                        </button>
                      </div>
                    ) : (
                      <div className="mt-8 flex items-center justify-center p-8 border-2 border-dashed border-secondary-sage/30 rounded-[32px] bg-primary-sage/20">
                         <span className="text-[10px] font-black text-text-sage/20 uppercase tracking-[0.3em]">Temporal Seal Active</span>
                      </div>
                    )}

                    {isLocked && (
                      <div className="absolute inset-0 bg-white/40 dark:bg-stone-dark/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <div className="bg-white dark:bg-stone-dark px-6 py-3 rounded-full shadow-2xl border border-secondary-sage/50 flex items-center space-x-3">
                           <MinimalIcon icon="close" size={14} />
                           <span className="text-[9px] font-black uppercase tracking-widest">Patience Architect</span>
                         </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {readingLetter && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
               <div className="absolute inset-0 bg-text-sage/60 backdrop-blur-xl" onClick={() => setReadingLetter(null)}></div>
               <div className="relative w-full max-w-2xl bg-white dark:bg-[#1a1c1a] rounded-[56px] shadow-2xl border border-accent-sage/20 overflow-hidden animate-in zoom-in-95 duration-500">
                  <div className="p-12 sm:p-20 space-y-12">
                     <div className="flex justify-between items-center">
                        <div className="w-16 h-[1px] bg-accent-sage/40"></div>
                        <button onClick={() => setReadingLetter(null)} className="p-4 rounded-2xl bg-secondary-sage/20 text-text-sage/40 hover:text-accent-sage transition-all">
                           <MinimalIcon icon="close" size={20} />
                        </button>
                     </div>
                     
                     <div className="space-y-8">
                        <div className="text-center">
                          <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em] mb-4">Letter delivered to present self</p>
                          <h3 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">
                            Message from {new Date(readingLetter.dateCreated).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                          </h3>
                        </div>
                        
                        <div className="prose prose-sm dark:prose-invert mx-auto">
                           <p className="text-lg sm:text-xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light whitespace-pre-wrap text-center">
                             "{readingLetter.content}"
                           </p>
                        </div>
                     </div>
                     
                     <div className="pt-12 border-t border-secondary-sage/20 text-center">
                        <p className="text-[9px] font-black text-text-sage/20 uppercase tracking-widest mb-6">End of Transmission</p>
                        <button 
                          onClick={() => setReadingLetter(null)}
                          className="px-12 py-5 bg-text-sage dark:bg-stone-light text-white dark:text-text-sage rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:scale-105 active:scale-95 transition-all"
                        >
                          Seal Again
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {showWriteModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <div className="absolute inset-0 bg-text-sage/40 backdrop-blur-md" onClick={() => setShowWriteModal(false)}></div>
              <div className="relative w-full max-w-2xl bg-white dark:bg-[#222422] rounded-[48px] shadow-2xl border border-secondary-sage/30 overflow-hidden animate-in zoom-in-95 duration-300">
                <form onSubmit={handleSaveLetter} className="p-10 sm:p-14 space-y-10">
                  <header className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Temporal Communication</h3>
                      <p className="text-[9px] font-black text-accent-sage uppercase tracking-widest mt-1">Sending a message across time</p>
                    </div>
                    <button type="button" onClick={() => setShowWriteModal(false)} className="p-3 text-text-sage/20 hover:text-rose-500 transition-colors">
                      <MinimalIcon icon="close" size={24} />
                    </button>
                  </header>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest ml-4">Manifestation Content</label>
                      <textarea 
                        value={newLetterContent}
                        onChange={(e) => setNewLetterContent(e.target.value)}
                        required
                        placeholder="Write to your future self... What are you proud of? What do you wish for them to know?"
                        className="w-full h-64 p-8 rounded-[32px] bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 focus:ring-1 focus:ring-accent-sage text-sm font-medium outline-none resize-none shadow-inner leading-relaxed"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest ml-4">Delivery Horizon</label>
                      <input 
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        required
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} // Min delivery: Tomorrow
                        className="w-full bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-8 py-5 text-sm font-bold focus:ring-1 focus:ring-accent-sage outline-none shadow-inner text-accent-sage"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-6 bg-accent-sage text-white rounded-[24px] text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-accent-sage/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Seal Manifestation in Vault
                  </button>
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
