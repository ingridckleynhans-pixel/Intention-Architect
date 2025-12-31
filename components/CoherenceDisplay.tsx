
import React, { useState } from 'react';
import MinimalIcon from './MinimalIcon';
import { UserProfile, CategoryId } from '../types';

interface CoherenceDisplayProps {
  score: number;
  lastAffirmation?: string;
  user?: UserProfile | null;
  onNavigate?: (id: string) => void;
}

const CoherenceDisplay: React.FC<CoherenceDisplayProps> = ({ score, lastAffirmation, user, onNavigate }) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const isAccelerating = score >= 85;
  const needsGuidance = score <= 60 && score > 0;

  const weights = user?.coherenceWeights || { protocol: 0.4, emotion: 0.4, identity: 0.2 };
  const hasCustomWeights = !!user?.coherenceWeights;

  const handleIntegrityClick = () => {
    if (onNavigate) {
      onNavigate(CategoryId.IMMEDIATE);
    }
  };

  return (
    <div className="relative group">
      {isAccelerating && (
        <div className="absolute inset-0 bg-accent-sage/5 rounded-[48px] animate-pulse pointer-events-none"></div>
      )}

      {showExplanation && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none px-4">
          <div className="w-full max-w-[420px] bg-text-sage dark:bg-stone-light p-10 sm:p-12 rounded-[48px] shadow-[0_32px_128px_rgba(0,0,0,0.6)] border border-accent-sage/30 animate-in zoom-in-95 duration-200 backdrop-blur-xl pointer-events-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-[1px] bg-accent-sage"></div>
                <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white dark:text-text-sage">Architectural Weights</h4>
              </div>
              <button onClick={() => setShowExplanation(false)} className="p-2 text-white/40 dark:text-text-sage/40 hover:text-white dark:hover:text-text-sage transition-colors">
                <MinimalIcon icon="close" size={16} color="inherit" />
              </button>
            </div>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-black text-emerald-400 dark:text-emerald-600 uppercase tracking-widest">Protocol</span>
                  <span className="text-[11px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.protocol * 100)}%</span>
                </div>
                <p className="text-[12px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">Habit integrity & execution metrics.</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-black text-amber-400 dark:text-amber-600 uppercase tracking-widest">Emotion</span>
                  <span className="text-[11px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.emotion * 100)}%</span>
                </div>
                <p className="text-[12px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">Vibrational alignment with intended states.</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-black text-indigo-400 dark:text-indigo-600 uppercase tracking-widest">Identity</span>
                  <span className="text-[11px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.identity * 100)}%</span>
                </div>
                <p className="text-[12px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">AI Linguistic shift towards Future Self abundance.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`relative bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[64px] border transition-all duration-1000 overflow-hidden ${isAccelerating ? 'border-accent-gold ring-8 ring-accent-gold/5 shadow-2xl' : 'border-secondary-sage/30 dark:border-white/5 shadow-sm hover:shadow-2xl'}`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-16">
          <div className="flex-1 space-y-10">
             <div className="flex items-center space-x-5">
                <div className={`p-3 rounded-2xl ${isAccelerating ? 'bg-accent-gold text-white' : 'bg-primary-sage dark:bg-white/5 text-accent-sage'}`}>
                   <MinimalIcon icon="futureself" size={24} color="inherit" />
                </div>
                <div className="flex items-center space-x-4">
                  <h3 className="text-[13px] font-header font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.5em]">Master Coherence</h3>
                  <button 
                    onMouseEnter={() => setShowExplanation(true)}
                    onClick={() => setShowExplanation(!showExplanation)}
                    className="text-accent-sage/30 hover:text-accent-sage transition-colors p-1"
                  >
                    <MinimalIcon icon="info" size={16} color="inherit" />
                  </button>
                  <div className="px-5 py-1.5 bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 rounded-full">
                    <span className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.4em]">
                      {hasCustomWeights ? 'User Calibrated' : 'System Default'}
                    </span>
                  </div>
                </div>
             </div>
             
             <div className="flex items-center gap-10">
                <span className={`text-8xl sm:text-[140px] font-header font-black leading-none tracking-tighter ${isAccelerating ? 'text-accent-gold' : 'text-[#2E332E] dark:text-stone-light'}`}>
                   {score}%
                </span>
                <div className="space-y-4">
                   <div className="space-y-1">
                      <p className={`text-[12px] font-black uppercase tracking-[0.4em] ${isAccelerating ? 'text-accent-gold' : 'text-text-sage/60'}`}>
                         {isAccelerating ? 'Quantum Leap' : 'Architecture Aligned'}
                      </p>
                      <p className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-[0.3em]">Math: {Math.round(weights.protocol*100)}/{Math.round(weights.emotion*100)}/{Math.round(weights.identity*100)}</p>
                   </div>
                   <div className="w-48 h-2 bg-secondary-sage/20 rounded-full overflow-hidden shadow-inner">
                      <div className={`h-full transition-all duration-1000 ${isAccelerating ? 'bg-accent-gold' : 'bg-[#2E332E]'}`} style={{ width: `${score}%` }}></div>
                   </div>
                </div>
             </div>
          </div>

          <div className="w-full md:w-auto flex flex-col items-center justify-center">
             {isAccelerating ? (
               <div className="text-center space-y-6 p-10 bg-accent-gold/5 rounded-[56px] border border-accent-gold/20 shadow-xl animate-gold-glow">
                  <div className="text-5xl animate-bounce">🚀</div>
                  <div className="space-y-1">
                    <p className="text-[12px] font-black text-accent-gold uppercase tracking-[0.4em]">Acceleration Protocol</p>
                    <p className="text-[10px] font-bold text-text-sage/40 uppercase tracking-widest">Merging Vision with Reality</p>
                  </div>
               </div>
             ) : needsGuidance ? (
               <div className="space-y-6 p-10 bg-accent-coral/5 rounded-[56px] border border-accent-coral/20">
                  <div className="flex items-center space-x-3 text-accent-coral">
                    <MinimalIcon icon="info" size={20} color="inherit" />
                    <span className="text-[12px] font-black uppercase tracking-[0.4em]">Correction Protocol</span>
                  </div>
                  <p className="text-base font-bold text-[#2E332E] dark:text-stone-light italic leading-relaxed border-l-4 border-accent-coral/20 pl-6 py-2">
                    "{lastAffirmation || 'Anchor your vibration. Return to core protocol.'}"
                  </p>
               </div>
             ) : (
               <button 
                 onClick={handleIntegrityClick}
                 className="group/integrity relative"
               >
                  <div className="absolute inset-0 bg-accent-sage/5 rounded-[56px] blur-2xl opacity-0 group-hover/integrity:opacity-100 transition-opacity"></div>
                  <div className="relative text-center py-16 px-14 bg-white dark:bg-black/20 rounded-[56px] border-2 border-secondary-sage/20 hover:border-accent-sage/40 transition-all shadow-sm active:scale-95">
                    <div className="flex justify-center mb-8">
                      <div className="w-20 h-20 rounded-full border-2 border-secondary-sage/10 flex items-center justify-center group-hover/integrity:scale-110 group-hover/integrity:border-accent-sage/30 transition-all duration-700">
                        <MinimalIcon icon="fun" size={40} className="opacity-20 group-hover/integrity:opacity-100 group-hover/integrity:rotate-12 transition-all duration-700" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-[13px] font-black uppercase tracking-[0.6em] text-text-sage/40 group-hover/integrity:text-accent-sage transition-colors">Maintain Integrity</p>
                      <div className="h-[1px] w-12 bg-secondary-sage/40 mx-auto transition-all group-hover/integrity:w-24"></div>
                      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/20 group-hover/integrity:text-text-sage/40 pt-2 transition-colors">User-Architected Math</p>
                    </div>
                  </div>
               </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoherenceDisplay;
