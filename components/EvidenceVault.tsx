
import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Zap, 
  ZapOff, 
  Layers, 
  Plus, 
  ChevronRight, 
  EyeOff, 
  Eye, 
  History,
  Target,
  Trophy,
  Brain,
  Quote
} from 'lucide-react';
import InfoTooltip from './InfoTooltip';

interface EvidenceEntry {
  id: string;
  title: string;
  date: string;
  type: 'Environmental' | 'Behavioral' | 'Decision-based';
  description: string;
  isStopNegotiating?: boolean;
}

const EvidenceVault: React.FC = () => {
  const [entries, setEntries] = useState<EvidenceEntry[]>([
    {
      id: '1',
      title: 'Workout completed',
      date: new Date().toISOString(),
      type: 'Behavioral',
      description: 'Did 45 minutes of strength training despite feeling tired.'
    },
    {
      id: '2',
      title: 'Refused late night snack',
      date: new Date().toISOString(),
      type: 'Decision-based',
      description: 'The old voice said "one won\'t hurt," but I acted as my future self.',
      isStopNegotiating: true
    },
    {
      id: '3',
      title: 'Clean Workspace',
      date: new Date().toISOString(),
      type: 'Environmental',
      description: 'Clearing the desk before starting work to maintain focus identity.'
    }
  ]);

  const [isQuietMode, setIsQuietMode] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntryTitle, setNewEntryTitle] = useState('');
  const [newEntryType, setNewEntryType] = useState<EvidenceEntry['type']>('Behavioral');
  
  const identityGoal = "I am a person who follows through";

  const addEntry = (isStopNegotiating = false) => {
    if (!newEntryTitle && !isStopNegotiating) return;
    
    const newEntry: EvidenceEntry = {
      id: Date.now().toString(),
      title: isStopNegotiating ? 'Silenced the Negotiator' : newEntryTitle,
      date: new Date().toISOString(),
      type: isStopNegotiating ? 'Decision-based' : newEntryType,
      description: isStopNegotiating ? 'I ignored my "Old Identity" voice and acted anyway.' : '',
      isStopNegotiating
    };

    setEntries([newEntry, ...entries]);
    setNewEntryTitle('');
    setShowAddForm(false);
  };

  const getProofColor = (type: EvidenceEntry['type']) => {
    switch (type) {
      case 'Environmental': return 'bg-[#121633]/10 dark:bg-slate-800/50 text-[#121633] dark:text-slate-200';
      case 'Behavioral': return 'bg-[#EB5E55]/10 dark:bg-[#EB5E55]/20 text-[#EB5E55] dark:text-[#FCA5A5]';
      case 'Decision-based': return 'bg-[#1E293B]/10 dark:bg-slate-700/50 text-[#1E293B] dark:text-slate-200';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-inter p-4 sm:p-6 md:p-12 
      ${isQuietMode ? 'bg-slate-50 dark:bg-[#121633]' : 'bg-slate-100 dark:bg-black'}`}>
      
      {/* Container */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:p-8 h-full">
        
        {/* Left Rail & Center - Main Studio (8 columns) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Identity Header */}
          <header className={`p-6 sm:p-8 rounded-[1.5rem] border border-slate-200 dark:border-white/10 transition-all duration-700
            ${isQuietMode ? 'bg-white/40 dark:bg-white/5 backdrop-blur-sm' : 'bg-white dark:bg-slate-900 shadow-sm'}`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#EB5E55]/20 text-[#EB5E55] dark:text-[#FCA5A5] rounded-full">
                  <ShieldCheck size={24} strokeWidth={1.75} />
                </div>
                <span className="text-xs font-outfit font-bold uppercase tracking-[0.2em] text-brand-coral">Current Identity Goal</span>
                <InfoTooltip content="The core belief system you are currently constructing. Every piece of proof logged below acts as a 'deposit' into this identity's validity." />
              </div>
              <button 
                onClick={() => setIsQuietMode(!isQuietMode)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors group"
                title={isQuietMode ? "Exit Quiet Mode" : "Quiet Reps Mode"}
              >
                {isQuietMode ? (
                  <Eye size={20} strokeWidth={1.75} className="text-slate-400 group-hover:text-[#EB5E55]" />
                ) : (
                  <EyeOff size={20} strokeWidth={1.75} className="text-slate-400 group-hover:text-[#EB5E55]" />
                )}
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-outfit font-black text-slate-800 dark:text-white tracking-tight leading-tight">
              "{identityGoal}"
            </h1>
          </header>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <button 
              onClick={() => setShowAddForm(true)}
              className="flex-1 min-w-[200px] flex items-center justify-center gap-3 bg-[#EB5E55] hover:opacity-90 text-white p-5 rounded-[1.5rem] font-outfit font-bold uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#EB5E55]/20"
            >
              <Plus size={20} strokeWidth={1.75} />
              Log Proof
            </button>
            <div className="flex items-center gap-4 flex-1 min-w-[200px]">
                <button 
                onClick={() => addEntry(true)}
                className="w-full flex items-center justify-center gap-3 bg-[#1E293B]/10 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:bg-[#1E293B]/20 dark:hover:bg-slate-700 p-5 rounded-[1.5rem] font-outfit font-bold uppercase tracking-widest transition-all hover:border-[#1E293B]/50 dark:hover:border-slate-500"
                >
                <ZapOff size={20} strokeWidth={1.75} />
                Stop Negotiating
                </button>
                <InfoTooltip content="Log this when you feel internal resistance or 'negotiation' from your old self, but choose to act as your Future Self anyway. This is the highest-leverage way to shift identity." />
            </div>
          </div>

          {/* Logic Area / Form (Optional/Floating) */}
          {showAddForm && (
            <div className="p-6 sm:p-8 rounded-[1.5rem] bg-white dark:bg-slate-900 border border-[#EB5E55]/30 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-outfit font-bold text-lg text-slate-800 dark:text-white uppercase tracking-widest">Archive Micro-Win</h3>
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white">✕</button>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">What happened?</label>
                  <input 
                    type="text" 
                    value={newEntryTitle}
                    onChange={(e) => setNewEntryTitle(e.target.value)}
                    placeholder="e.g., Followed my schedule..."
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 text-slate-800 dark:text-white focus:outline-none focus:border-[#EB5E55] transition-colors"
                  />
                </div>
                <div className="flex gap-4">
                  {(['Environmental', 'Behavioral', 'Decision-based'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setNewEntryType(type)}
                      className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border
                        ${newEntryType === type 
                          ? 'bg-[#EB5E55] border-[#EB5E55] text-white' 
                          : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-400 hover:border-slate-300'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => addEntry()}
                  className="w-full bg-brand-coral text-white p-4 rounded-xl font-bold uppercase tracking-widest hover:bg-brand-coral/80 transition-colors"
                >
                  Anchor Proof
                </button>
              </div>
            </div>
          )}

          {/* Receipt Log (Center) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="font-outfit font-bold uppercase tracking-[0.3em] text-slate-400 text-xs">The Receipt Log</h2>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <History size={14} strokeWidth={1.75} />
                {entries.length} Evidence Collected
              </div>
            </div>
            
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {entries.map((entry) => (
                <div 
                  key={entry.id} 
                  className={`group relative p-6 rounded-[1.5rem] border transition-all duration-300
                    ${entry.isStopNegotiating 
                      ? 'bg-[#1E293B]/5 dark:bg-slate-800/80 border-[#1E293B]/20 dark:border-slate-700 hpver:border-[#1E293B]/40 dark:hover:border-slate-600' 
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 hover:border-[#EB5E55]/30 shadow-sm'}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${getProofColor(entry.type)}`}>
                          {entry.type}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h3 className="text-lg font-outfit font-bold text-slate-800 dark:text-white group-hover:text-[#EB5E55] transition-colors">
                        {entry.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                        "{entry.description}"
                      </p>
                    </div>
                    {entry.isStopNegotiating && (
                      <div className="shrink-0 p-2 bg-[#1E293B]/20 dark:bg-slate-700 text-[#1E293B] dark:text-slate-300 rounded-lg">
                        <ZapOff size={18} strokeWidth={1.75} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Rail - Identity Shift Tracker (4 columns) */}
        <aside className="lg:col-span-4 space-y-8">
          
          <div className="sticky top-12 space-y-8">
            {/* Evidence Stack */}
            <div className="p-6 sm:p-8 rounded-[1.5rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden relative group">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 bg-[#1E293B]/20 dark:bg-slate-700 text-[#1E293B] dark:text-slate-300 rounded-full">
                  <Layers size={22} strokeWidth={1.75} />
                </div>
                <div>
                    <div className="flex items-center gap-4">
                        <h3 className="text-sm font-outfit font-bold text-slate-800 dark:text-white uppercase tracking-widest">Evidence Stack</h3>
                        <InfoTooltip content="Visualizing the cumulative structural integrity of your new identity. 12 repetitive proofs often mark a psychological 'tipping point' for a new belief." />
                    </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Identity Familiarity</p>
                </div>
              </div>

              {/* Stack Visual */}
              <div className="relative h-[400px] flex flex-col-reverse items-center justify-start gap-1 pb-4">
                {/* Simulated Stack of "Bricks" */}
                {Array.from({ length: Math.min(entries.length, 12) }).map((_, i) => (
                  <div 
                    key={i}
                    className="w-full h-8 rounded-lg bg-[#EB5E55]/20 border border-[#EB5E55]/40 flex items-center justify-center animate-in zoom-in-95 duration-500"
                    style={{ 
                      width: `${100 - i * 4}%`,
                      opacity: 1 - i * 0.05,
                      filter: `blur(${i * 0.2}px)`
                    }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-coral shadow-[0_0_10px_rgba(235,94,85,0.5)]"></div>
                  </div>
                ))}
                
                {/* Gradient Overlay for "Atmospheric" depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/80 dark:to-slate-900/80 pointer-events-none"></div>
                
                {entries.length > 12 && (
                  <div className="absolute top-0 text-[10px] font-black text-brand-coral uppercase tracking-widest bg-brand-coral/10 px-3 py-1 rounded-full border border-brand-coral/20">
                    +{entries.length - 12} more reps
                  </div>
                )}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/5 space-y-6">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Familiarity</p>
                    <p className="text-2xl font-outfit font-black text-slate-800 dark:text-white">{Math.min(entries.length * 8, 100)}%</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-bold text-brand-coral uppercase tracking-widest">Identity Threshold</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">12 / 100 Proofs</p>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-coral transition-all duration-1000 shadow-[0_0_15px_rgba(235,94,85,0.4)]"
                    style={{ width: `${Math.min(entries.length * 8, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Quick Stats/Insights */}
            <div className="p-6 sm:p-8 rounded-[1.5rem] bg-[#1E293B]/10 dark:bg-slate-800 border-[#1E293B]/20 dark:border-slate-700 space-y-6">
              <h4 className="flex items-center gap-2 text-xs font-outfit font-bold text-brand-slate uppercase tracking-[0.2em]">
                <Brain size={16} strokeWidth={1.75} />
                Identity Insight
              </h4>
              <p className="text-sm italic text-[#1E293B]/80 dark:text-slate-400 leading-relaxed font-inter">
                "Each 'Micro-Win' is a deposit into your new self-trust bank. The brain requires repetitive evidence, not intensity, to shift its belief system."
              </p>
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-[#1E293B]/60 dark:text-slate-500">
                <span className="flex items-center gap-1"><Target size={12} /> Repetitive</span>
                <span className="flex items-center gap-1"><Trophy size={12} /> Evidence-Based</span>
              </div>
            </div>
          </div>

        </aside>
      </div>

      {/* Global Theme Toggle / Style Helper */}
      <style>{`
        .font-outfit { font-family: 'Outfit', sans-serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(235, 94, 85, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(235, 94, 85, 0.4); }
        
        .dark .bg-brand-midnight { background-color: #121633; }
      `}</style>
    </div>
  );
};

export default EvidenceVault;
