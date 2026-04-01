
import React, { useState, useMemo } from 'react';
import { FutureSelfVision, FutureSelfLetter, IntentionArea, TimeHorizon, IntentionItem, ItemStatus, VaultNote } from '../types';
import MinimalIcon from './MinimalIcon';
import { EMOTION_DICTIONARY } from '../constants';
import { useAppStore } from '../store';
import TemporalAnalytics from './TemporalAnalytics';
import InfoTooltip from './InfoTooltip';

interface FutureSelfTrackerProps { }

const getRAGStatusColor = (status?: ItemStatus) => {
  switch (status) {
    case 'on-track': return 'bg-emerald-500';
    case 'not-started': return 'bg-stone-300';
    case 'delayed': return 'bg-accent-coral';
    case 'completed': return 'bg-sky-500';
    default: return 'bg-amber-400';
  }
};

const FutureSelfTracker: React.FC<FutureSelfTrackerProps> = () => {
  const store = useAppStore();
  const {
    futureSelfVision: vision,
    updateVision: onUpdateVision,
    futureSelfLetters: letters,
    addFutureSelfLetter: onAddLetter,
    areas,
    handleAddIntention: onAddIntention,
    vaultNotes = [],
    handleSaveVaultNote: onSaveVaultNote,
    handleDeleteVaultNote: onDeleteVaultNote
  } = store;
  const [activeTab, setActiveTab] = useState<'blueprint' | 'horizons' | 'letters' | 'vault' | 'analysis'>('blueprint');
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
      onSaveVaultNote({ id: Date.now().toString(), ...noteForm, dateAdded: new Date().toISOString() });
      setNoteForm({ title: '', content: '', category: 'General' });
      setIsAddingNote(false);
    }
  };

  const renderFeelingTooltipTags = (feelingStr: string) => {
    if (!feelingStr) return null;
    return feelingStr.split(',').map((f, idx) => {
      const trimmed = f.trim();
      const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
      const def = EMOTION_DICTIONARY[capitalized] || EMOTION_DICTIONARY[trimmed] || 'Architectural resonance.';
      return (
        <span key={idx} title={def} className="cursor-help hover:text-accent-gold underline decoration-dotted decoration-accent-gold/30">
          {trimmed}{idx < feelingStr.split(',').length - 1 ? ', ' : ''}
        </span>
      );
    });
  };

  const horizons = [
    { id: 'proximity' as TimeHorizon, title: 'Proximity Self', sub: 'Foundation', period: '0-2y', icon: 'sprout' },
    { id: 'emerging' as TimeHorizon, title: 'Emerging Self', sub: 'Expansion', period: '2-5y', icon: 'rocket' },
    { id: 'ultimate' as TimeHorizon, title: 'Ultimate Self', sub: 'Mastery', period: '5y+', icon: 'star' }
  ];

  const sortedLetters = [...letters].sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());

  return (
    <div className="space-y-16 sm:space-y-24 pb-32 animate-in fade-in duration-700">
      <header className="px-4">
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-accent-gold/10 rounded-[28px] flex items-center justify-center mb-8 shadow-2xl animate-gold-glow border border-accent-gold/20">
            <MinimalIcon icon="futureself" size={32} color="text-accent-gold" title="Identity Architecture Icon" />
          </div>
          <h2 className="text-4xl sm:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none mb-4">Identity Hub</h2>
          <p className="text-accent-gold font-black uppercase tracking-[0.6em] text-[12px] opacity-60">Mapping the Evolution of Your Higher Self</p>
        </div>
      </header>

      <div className="flex justify-center px-4">
        <div className="bg-white/50 dark:bg-stone-dark/50 backdrop-blur-md p-1.5 rounded-[32px] border border-accent-gold/10 shadow-xl inline-flex flex-wrap justify-center sm:flex-nowrap">
          {[
            { id: 'blueprint', label: 'Identities' },
            { id: 'horizons', label: 'Timeline' },
            { id: 'analysis', label: 'Analysis' },
            { id: 'letters', label: 'Vault' },
            { id: 'vault', label: 'Knowledge' }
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
                <div className="relative bg-white dark:bg-stone-dark rounded-[64px] p-10 sm:p-20 border border-accent-gold/10 shadow-sm transition-all hover:shadow-[0_48px_96px_rgba(212,175,55,0.06)] hover:border-accent-gold/30">
                  <header className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
                    <div className="flex items-center space-x-8 w-full md:w-auto">
                      <div className="p-6 bg-accent-gold/5 rounded-[32px] shadow-inner group-hover:scale-110 transition-transform duration-700">
                        <MinimalIcon icon={area.icon} size={32} color="text-accent-gold" title={`${area.title} symbol`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-4">
                            <h4 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-tight">{area.title} Evolution</h4>
                            <InfoTooltip content="The long-range vision for this life dimension. Shift your identity by mapping your trajectory from current foundation (Proximity) to ultimate mastery." />
                        </div>
                        <p className="text-[11px] font-black text-accent-gold/60 uppercase tracking-[0.4em] mt-1">Trajectory Alignment</p>
                      </div>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 lg:gap-16">
                    {horizons.map((horizon) => {
                      const activeLinkedProtocols = area.items.filter(item => item.targetHorizon === horizon.id);
                      const syncKey = `${area.id}-${horizon.id}`;

                      return (
                        <div key={horizon.id} className="flex flex-col h-full space-y-8">
                          <div className="flex items-center justify-between px-2">
                            <div className="flex items-center space-x-3">
                              <div className={`w-2.5 h-2.5 rounded-full bg-accent-gold ${horizon.id === 'ultimate' ? 'animate-pulse' : 'opacity-40'}`}></div>
                              <span className="text-[12px] font-black uppercase tracking-[0.3em] text-accent-gold">{horizon.title}</span>
                            </div>
                            <span className="text-[9px] font-bold text-text-sage/20 dark:text-stone-light/20 uppercase tracking-widest">{horizon.period}</span>
                          </div>

                          <div className="flex-1 flex flex-col space-y-10">
                            <div className="relative group/field">
                              <div className="absolute -inset-1 bg-gradient-to-b from-accent-gold/15 to-transparent rounded-[40px] opacity-0 group-hover/field:opacity-100 transition-opacity blur-[1px]"></div>
                              <textarea
                                value={currentVisions[horizon.id] || ''}
                                onChange={(e) => handleUpdateAreaVision(area.id, horizon.id, e.target.value)}
                                placeholder={`The ${horizon.title.toLowerCase()} vision...`}
                                className="relative w-full h-40 sm:h-56 p-6 sm:p-8 rounded-[40px] bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/10 focus:border-accent-gold/30 text-base font-medium focus:bg-white dark:focus:bg-stone-dark outline-none resize-none leading-relaxed transition-all shadow-inner text-text-sage dark:text-stone-light"
                              />
                            </div>

                            <div className="space-y-6">
                              <div className="flex items-center justify-between px-2">
                                <div className="flex items-center gap-4">
                                    <p className="text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em]">Protocol Pipeline</p>
                                    <InfoTooltip content="Specific commitments linked to this temporal horizon. Anchoring these ensures your daily protocols are directly pulling you toward this future version of yourself." />
                                </div>
                                <button
                                  onClick={() => {
                                    setIsSyncing(syncKey);
                                    setSyncForm({ areaId: area.id, horizon: horizon.id, result: '', action: '' });
                                  }}
                                  className="text-[10px] font-black text-accent-gold hover:text-text-sage uppercase tracking-widest transition-colors flex items-center gap-1.5"
                                >
                                  <span className="text-sm">+</span> ANCHOR
                                </button>
                              </div>

                              {isSyncing === syncKey && syncForm && (
                                <div className="p-8 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 rounded-[40px] shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
                                  <div className="space-y-4">
                                    <input autoFocus value={syncForm.result} onChange={e => setSyncForm({ ...syncForm, result: e.target.value })} placeholder="Intention Label..." className="w-full bg-primary-sage dark:bg-black/20 p-5 rounded-2xl text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20" />
                                    <input value={syncForm.action} onChange={e => setSyncForm({ ...syncForm, action: e.target.value })} placeholder="Kinetic Action..." className="w-full bg-primary-sage dark:bg-black/20 p-5 rounded-2xl text-[11px] font-bold outline-none border border-secondary-sage/20 focus:border-accent-gold/20" />
                                  </div>
                                  <div className="flex flex-col sm:flex-row gap-3">
                                    <button onClick={handleAnchorProtocol} className="flex-1 bg-accent-gold text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">Anchor</button>
                                    <button onClick={() => setIsSyncing(null)} className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                                  </div>
                                </div>
                              )}

                              <div className="space-y-3">
                                {activeLinkedProtocols.map(prot => (
                                  <div key={prot.id} className="p-5 bg-white dark:bg-black/30 rounded-3xl border border-secondary-sage/10 flex items-center justify-between shadow-sm hover:border-accent-gold/20 transition-colors group/sync-item">
                                    <div className="flex items-center space-x-4 min-w-0">
                                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${getRAGStatusColor(prot.status)}`}></div>
                                      <span className="text-[11px] font-black text-text-sage dark:text-stone-light/70 uppercase tracking-wide truncate">{prot.result}</span>
                                    </div>
                                  </div>
                                ))}
                                {activeLinkedProtocols.length === 0 && !isSyncing && (
                                  <div className="py-10 border-2 border-dashed border-secondary-sage/10 rounded-[40px] text-center bg-primary-sage/20">
                                    <p className="text-[10px] font-bold text-text-sage/10 uppercase tracking-[0.4em]">Ready to Anchor</p>
                                  </div>
                                )}
                              </div>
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

      {activeTab === 'analysis' && <TemporalAnalytics />}

      {activeTab === 'horizons' && (
        <div className="space-y-24 animate-in fade-in duration-1000 max-w-[1400px] mx-auto px-4 pt-12">
          <div className="text-center space-y-6 max-w-4xl mx-auto mb-20">
            <div className="flex items-center justify-center gap-6">
                <h3 className="text-5xl sm:text-8xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">
                The Life<br />Map
                </h3>
                <InfoTooltip content="A serialized view of your identity evolution. This map shows how your visions collapse into reality across Proximity, Emerging, and Ultimate horizons." />
            </div>
            <p className="text-[14px] font-black text-accent-gold uppercase tracking-[0.6em] opacity-70">Serialized Identity Evolution</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 sm:gap-10 items-start relative pb-40">
            <div className="hidden lg:block absolute top-40 bottom-0 left-[33.33%] w-[1px] bg-gradient-to-b from-secondary-sage/30 dark:from-white/10 via-secondary-sage/10 to-transparent"></div>
            <div className="hidden lg:block absolute top-40 bottom-0 left-[66.66%] w-[1px] bg-gradient-to-b from-secondary-sage/30 dark:from-white/10 via-secondary-sage/10 to-transparent"></div>

            {horizons.map((horizon) => (
              <div key={horizon.id} className="space-y-24 relative px-8 flex flex-col items-center">
                <div className="flex flex-col items-center text-center space-y-8 animate-in slide-in-from-top-4 duration-700">
                  <div className="relative">
                    <div className="absolute inset-0 bg-accent-gold/20 rounded-[44px] blur-3xl animate-gold-glow"></div>
                    <div className="relative w-32 h-32 rounded-[44px] gold-gradient-bg border-2 border-accent-gold flex items-center justify-center shadow-[0_32px_64px_rgba(212,175,55,0.2)] transform transition-all hover:scale-110">
                      <MinimalIcon icon={horizon.icon} size={48} color="text-accent-gold" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[18px] font-header font-black uppercase tracking-[0.4em] text-accent-gold">{horizon.title}</h4>
                    <div className="inline-block px-10 py-3 bg-accent-gold/5 dark:bg-accent-gold/10 rounded-full border border-accent-gold/20 mt-2 shadow-sm">
                      <span className="text-[11px] font-black text-accent-gold tracking-[0.3em]">{horizon.period}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-12 w-full">
                  {visibleAreas.map((area) => {
                    const visionText = vision.areaVisions[area.id]?.[horizon.id];
                    const horizonIntentions = area.items.filter(item => item.targetHorizon === horizon.id);
                    if (!visionText && horizonIntentions.length === 0) return null;
                    return (
                      <div key={`${area.id}-${horizon.id}`} className="group relative w-full">
                        <div className="relative bg-white dark:bg-stone-dark p-10 rounded-[56px] border border-secondary-sage/20 dark:border-white/5 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                          <div className="flex items-center justify-between mb-10 relative z-10">
                            <div className="flex items-center space-x-4">
                              <div className="p-3 bg-accent-gold/5 rounded-xl"><MinimalIcon icon={area.icon} size={16} color="text-accent-gold" /></div>
                              <span className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/30 uppercase tracking-[0.3em] truncate max-w-[100px]">{area.title}</span>
                            </div>
                            <div className="w-2 h-2 rounded-full bg-accent-gold opacity-10"></div>
                          </div>

                          {visionText && (
                            <div className="mb-10 relative z-10">
                              <p className="text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed italic border-l-3 border-accent-gold/20 pl-5 py-0.5">"{visionText}"</p>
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
                                  <div key={item.id} className="flex items-start space-x-4 p-5 bg-primary-sage/40 dark:bg-black/20 rounded-[32px] border border-secondary-sage/10 relative overflow-hidden">
                                    <div className={`absolute top-0 left-0 bottom-0 w-1 ${getRAGStatusColor(item.status)}`}></div>
                                    <div className="space-y-2 min-w-0">
                                      <p className="text-[11px] font-black text-text-sage dark:text-stone-light leading-snug uppercase tracking-tight truncate">{item.result}</p>
                                      <p className="text-[9px] font-bold text-text-sage/30 dark:text-stone-light/30 italic truncate">
                                        {renderFeelingTooltipTags(item.feeling)}
                                      </p>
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
        <div className="space-y-16 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
            <div className="space-y-4 text-center md:text-left">
              <div className="flex items-center gap-6 justify-center md:justify-start">
                <h3 className="text-4xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">The Time Vault</h3>
                <InfoTooltip content="Temporal archiving. Write letters to your future self to be unlocked on specific dates. These messages anchor your perspective across time." />
              </div>
              <p className="text-[12px] font-black text-accent-gold uppercase tracking-[0.4em] opacity-60">Temporal Archiving</p>
            </div>
            <button onClick={() => setShowWriteModal(true)} className="bg-[#2E332E] dark:bg-stone-light dark:text-text-sage text-white px-12 py-7 rounded-[40px] text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-accent-gold transition-all w-full md:w-auto">Seal New Message</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-16">
            {sortedLetters.length === 0 ? (
              <div className="col-span-full py-32 text-center bg-white dark:bg-stone-dark/40 rounded-[64px] border-3 border-dashed border-accent-gold/10 px-6">
                <p className="text-xl font-bold text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em]">The vault is silent</p>
              </div>
            ) : (
              sortedLetters.map((letter) => {
                const isLocked = new Date(letter.deliveryDate) > new Date();
                return (
                  <div key={letter.id} className="relative group">
                    <div className={`relative bg-white dark:bg-stone-dark p-12 rounded-[56px] border shadow-sm transition-all flex flex-col justify-between min-h-[420px] overflow-hidden ${isLocked ? 'border-secondary-sage/20 opacity-90' : 'border-accent-gold shadow-2xl'}`}>
                      <div className="space-y-10">
                        <div className="flex justify-between items-start">
                          <div className={`p-4 rounded-2xl ${isLocked ? 'bg-secondary-sage/10' : 'bg-accent-gold/10'}`}>
                            <MinimalIcon icon={isLocked ? 'close' : 'futureself'} size={24} color={isLocked ? 'text-text-sage/10' : 'text-accent-gold'} />
                          </div>
                          <p className={`text-[9px] font-black uppercase tracking-[0.3em] ${isLocked ? 'text-text-sage/20' : 'text-accent-gold'}`}>{isLocked ? 'Locked' : 'Authorized'}</p>
                        </div>
                        <div className="space-y-3">
                          <p className="text-[9px] text-accent-gold/40 font-black uppercase tracking-[0.4em]">Target Date</p>
                          <h4 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">{new Date(letter.deliveryDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }).toUpperCase()}</h4>
                        </div>
                      </div>
                      {!isLocked ? (
                        <div className="mt-8 space-y-4">
                          <button onClick={() => setReadingLetter(letter)} className="w-full py-5 bg-accent-gold text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg">Unseal</button>
                        </div>
                      ) : (
                        <div className="mt-8 py-10 border-2 border-dashed border-secondary-sage/10 rounded-[32px] bg-primary-sage/10 flex flex-col items-center justify-center gap-3">
                          <MinimalIcon icon="calendar" size={24} className="opacity-10" />
                          <span className="text-[9px] font-black text-text-sage/10 uppercase tracking-[0.4em]">Patience</span>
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

      {activeTab === 'vault' && (
        <div className="space-y-16 animate-in slide-in-from-bottom-8 duration-500 max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
            <div className="space-y-4 text-center md:text-left">
              <div className="flex items-center gap-6 justify-center md:justify-start">
                 <h3 className="text-4xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Knowledge Vault</h3>
                 <InfoTooltip content="Identity philosophy and manuals. Store the 'source code' of your new operating system here: limiting beliefs, mental models, and strategic protocols." />
              </div>
              <p className="text-[12px] font-black text-accent-gold uppercase tracking-[0.4em] opacity-60">Identity Philosophy & Manuals</p>
            </div>
            <button onClick={() => setIsAddingNote(true)} className="bg-[#2E332E] dark:bg-stone-light dark:text-text-sage text-white px-12 py-7 rounded-[40px] text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-accent-gold transition-all w-full md:w-auto">+ New Insight</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vaultNotes.length === 0 && (
              <div className="col-span-full py-20 text-center bg-primary-sage/10 rounded-[48px] border-2 border-dashed border-accent-gold/20">
                <p className="text-[10px] font-black text-accent-gold/40 uppercase tracking-[0.5em]">No insights recorded yet.</p>
              </div>
            )}
            {vaultNotes.map((note) => (
              <div key={note.id} className="bg-white dark:bg-stone-dark p-10 rounded-[48px] border border-secondary-sage/10 shadow-sm hover:shadow-xl transition-all group">
                <div className="flex justify-between items-start mb-8">
                  <div className="px-5 py-2 bg-accent-gold/5 rounded-full border border-accent-gold/10">
                    <span className="text-[8px] font-black text-accent-gold uppercase tracking-widest">{note.category}</span>
                  </div>
                  <button onClick={() => onDeleteVaultNote && onDeleteVaultNote(note.id)} className="opacity-0 group-hover:opacity-100 p-2 text-text-sage/20 hover:text-rose-500 transition-all">
                    <MinimalIcon icon="trash" size={14} />
                  </button>
                </div>
                <h4 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase mb-4">{note.title}</h4>
                <p className="text-sm text-text-sage/60 dark:text-stone-light/50 line-clamp-4 leading-relaxed italic">"{note.content}"</p>
                <div className="mt-10 pt-6 border-t border-secondary-sage/5 flex justify-between items-center">
                  <span className="text-[8px] font-bold text-text-sage/20 uppercase tracking-widest">{new Date(note.dateAdded).toLocaleDateString()}</span>
                  <button className="text-[9px] font-black text-accent-gold uppercase tracking-widest">Read More →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {showWriteModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowWriteModal(false)}></div>
          <div className="relative w-full max-w-2xl bg-white dark:bg-stone-dark rounded-[48px] sm:rounded-[56px] shadow-2xl border border-accent-gold/20 p-8 sm:p-20 space-y-10 sm:space-y-12 animate-in zoom-in-95">
            <header className="space-y-4">
              <h3 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Seal a Letter</h3>
              <p className="text-[10px] font-black text-accent-gold/60 uppercase tracking-[0.4em]">To be opened by your Future Self.</p>
            </header>
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/30 ml-4">Delivery Date (Initial Unlock)</label>
                <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/10 outline-none text-text-sage dark:text-stone-light font-bold" />
              </div>
              <textarea
                value={newLetterContent}
                onChange={e => setNewLetterContent(e.target.value)}
                placeholder="Dear Future Self..."
                className="w-full h-48 sm:h-64 bg-primary-sage/40 dark:bg-black/20 p-6 sm:p-10 rounded-[48px] border border-secondary-sage/10 outline-none resize-none text-base italic leading-relaxed text-text-sage dark:text-stone-light"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  if (newLetterContent.trim() && deliveryDate) {
                    onAddLetter(newLetterContent, deliveryDate);
                    setNewLetterContent('');
                    setDeliveryDate('');
                    setShowWriteModal(false);
                  }
                }}
                className="flex-1 bg-accent-gold text-white py-8 rounded-[40px] text-[12px] font-black uppercase tracking-[0.4em] shadow-xl hover:scale-[1.02] transition-all"
              >
                Seal Letter
              </button>
              <button onClick={() => setShowWriteModal(false)} className="px-10 py-8 text-[12px] font-black uppercase tracking-[0.4em] text-text-sage/30">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {readingLetter && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setReadingLetter(null)}></div>
          <div className="relative w-full max-w-3xl bg-[#FDFBF7] dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-gold/20 p-12 sm:p-20 space-y-12 animate-in zoom-in-95 overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-5">
              <MinimalIcon icon="futureself" size={200} />
            </div>
            <header className="space-y-4">
              <span className="text-[10px] font-black text-accent-gold uppercase tracking-[0.6em]">Message Unsealed</span>
              <h3 className="text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Voice of Your Past Self</h3>
            </header>
            <div className="bg-white/50 dark:bg-black/20 p-12 rounded-[48px] border border-accent-gold/10 relative">
              <p className="text-xl font-medium italic leading-relaxed text-text-magenta dark:text-stone-light/80">"{readingLetter.content}"</p>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black text-text-sage/30 uppercase tracking-widest">Origin: {new Date(readingLetter.dateSent).toLocaleDateString()}</span>
              <button onClick={() => setReadingLetter(null)} className="px-12 py-6 bg-[#2E332E] dark:bg-stone-light dark:text-text-sage text-white rounded-[32px] text-[10px] font-black uppercase tracking-[0.4em]">Reseal Vault</button>
            </div>
          </div>
        </div>
      )}

      {isAddingNote && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setIsAddingNote(false)}></div>
          <div className="relative w-full max-w-2xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-gold/20 p-12 sm:p-20 space-y-10 animate-in zoom-in-95">
            <h3 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Forge Insight</h3>
            <div className="space-y-6">
              <input value={noteForm.title} onChange={e => setNoteForm({ ...noteForm, title: e.target.value })} placeholder="Insight Title..." className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/10 outline-none text-text-sage dark:text-stone-light font-black uppercase tracking-widest text-sm" />
              <select value={noteForm.category} onChange={e => setNoteForm({ ...noteForm, category: e.target.value })} className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/10 outline-none text-text-sage dark:text-stone-light font-black uppercase tracking-widest text-xs">
                <option value="General">General Philosophy</option>
                <option value="Strategy">Strategy & Protocol</option>
                <option value="Somatic">Somatic Intelligence</option>
                <option value="Empire">Empire Architecture</option>
              </select>
              <textarea value={noteForm.content} onChange={e => setNoteForm({ ...noteForm, content: e.target.value })} placeholder="The insight is..." className="w-full h-56 bg-primary-sage/40 dark:bg-black/20 p-10 rounded-[48px] border border-secondary-sage/10 outline-none resize-none text-base italic leading-relaxed text-text-sage dark:text-stone-light" />
            </div>
            <div className="flex gap-4">
              <button onClick={handleSaveNote} className="flex-1 bg-accent-gold text-white py-8 rounded-[40px] text-[12px] font-black uppercase tracking-[0.4em]">Anchor Knowledge</button>
              <button onClick={() => setIsAddingNote(false)} className="px-10 py-8 text-[12px] font-black uppercase tracking-[0.4em] text-text-sage/30">Discard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FutureSelfTracker;
