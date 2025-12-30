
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
              <div className="flex items-center space-x-3">
                <div className="w-6 h-[1px] bg-accent-sage"></div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white dark:text-text-sage">Architectural Weights</h4>
              </div>
              <button onClick={() => setShowExplanation(false)} className="text-white/40 dark:text-text-sage/40 hover:text-white dark:hover:text-text-sage transition-colors">
                <MinimalIcon icon="close" size={14} color="inherit" />
              </button>
            </div>
            
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-emerald-400 dark:text-emerald-600 uppercase tracking-widest">Protocol</span>
                  <span className="text-[10px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.protocol * 100)}%</span>
                </div>
                <p className="text-[11px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">Habit integrity & execution metrics.</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-amber-400 dark:text-amber-600 uppercase tracking-widest">Emotion</span>
                  <span className="text-[10px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.emotion * 100)}%</span>
                </div>
                <p className="text-[11px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">Vibrational alignment with intended states.</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-indigo-400 dark:text-indigo-600 uppercase tracking-widest">Identity</span>
                  <span className="text-[10px] font-black text-white/40 dark:text-text-sage/40">{Math.round(weights.identity * 100)}%</span>
                </div>
                <p className="text-[11px] text-white/70 dark:text-text-sage/70 font-medium leading-relaxed">AI Linguistic shift towards Future Self abundance.</p>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/10 dark:border-text-sage/10 text-center">
              <p className="text-[9px] font-black text-accent-sage uppercase tracking-[0.3em]">Trajectory Calibration HUD</p>
            </div>
          </div>
        </div>
      )}

      <div className={`relative bg-white dark:bg-stone-dark p-10 sm:p-12 rounded-[48px] border transition-all duration-700 overflow-hidden ${isAccelerating ? 'border-accent-sage ring-8 ring-accent-sage/5 shadow-2xl' : 'border-secondary-sage/50 dark:border-white/5 shadow-sm'}`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1 space-y-4">
             <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-xl ${isAccelerating ? 'bg-accent-sage text-white' : 'bg-secondary-sage/20 text-accent-sage'}`}>
                   <MinimalIcon icon="✨" size={20} color="inherit" />
                </div>
                <div className="flex items-center space-x-2 relative">
                  <h3 className="text-[12px] font-header font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.4em]">Master Coherence</h3>
                  <button 
                    onMouseEnter={() => setShowExplanation(true)}
                    onClick={() => setShowExplanation(!showExplanation)}
                    className="text-accent-sage/40 hover:text-accent-sage transition-colors p-1"
                  >
                    <MinimalIcon icon="info" size={14} color="inherit" />
                  </button>
                  <span className="px-3 py-1 bg-primary-sage dark:bg-white/5 border border-secondary-sage/30 rounded-full text-[8px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-widest ml-2">
                    {hasCustomWeights ? 'User Calibrated' : 'System Default'}
                  </span>
                </div>
             </div>
             
             <div className="flex items-end space-x-4">
                <span className={`text-6xl sm:text-8xl font-header font-black leading-none ${isAccelerating ? 'text-accent-sage' : 'text-text-sage dark:text-stone-light'}`}>
                   {score}%
                </span>
                <div className="pb-2 space-y-1.5">
                   <p className={`text-[10px] font-black uppercase tracking-widest ${isAccelerating ? 'text-accent-sage' : 'text-text-sage/40'}`}>
                      {isAccelerating ? 'Quantum Leap Active' : 'Architecture Aligned'}
                   </p>
                   <div className="flex space-x-1 items-center">
                     <span className="text-[8px] font-black text-text-sage/20 uppercase">Math:</span>
                     <span className="text-[8px] font-black text-accent-sage uppercase">{Math.round(weights.protocol*100)}/{Math.round(weights.emotion*100)}/{Math.round(weights.identity*100)}</span>
                   </div>
                   <div className="w-24 h-1.5 bg-secondary-sage/20 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${isAccelerating ? 'bg-accent-sage' : 'bg-text-sage'}`} style={{ width: `${score}%` }}></div>
                   </div>
                </div>
             </div>
          </div>

          <div className="w-full md:w-auto flex flex-col items-center justify-center min-w-[260px] max-w-[300px]">
             {isAccelerating ? (
               <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-2 p-8 bg-primary-sage/50 dark:bg-white/5 rounded-[40px] border border-secondary-sage/10 w-full overflow-hidden">
                  <div className="text-3xl animate-bounce">🚀</div>
                  <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.3em]">Timeline Acceleration</p>
                  <p className="text-[11px] font-medium text-text-sage/60 dark:text-stone-light/40 leading-relaxed px-2">Merging present execution with future potential.</p>
               </div>
             ) : needsGuidance ? (
               <div className="space-y-4 animate-in fade-in p-8 bg-primary-sage/50 dark:bg-white/5 rounded-[40px] border border-secondary-sage/10 w-full overflow-hidden">
                  <div className="flex items-center space-x-2 text-accent-coral">
                    <MinimalIcon icon="info" size={16} color="inherit" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Corrective Protocol</span>
                  </div>
                  <p className="text-[12px] font-bold text-text-sage dark:text-stone-light italic leading-relaxed border-l-2 border-accent-coral/20 pl-4 py-1">
                    "{lastAffirmation || 'Anchor your vibration. Return to core protocol.'}"
                  </p>
               </div>
             ) : (
               <button 
                 onClick={handleIntegrityClick}
                 className="w-full text-center py-10 px-6 bg-primary-sage/60 dark:bg-white/5 rounded-[40px] border border-secondary-sage/30 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:border-accent-sage/40 transition-all group/integrity shadow-inner active:scale-95 overflow-hidden"
               >
                  <div className="flex justify-center transition-transform duration-500 group-hover/integrity:scale-110 mb-5">
                    <div className="w-14 h-14 rounded-full border-2 border-accent-sage/20 flex items-center justify-center group-hover/integrity:border-accent-sage transition-colors">
                      <MinimalIcon icon="target" size={32} className="opacity-40 group-hover/integrity:opacity-100 transition-all" />
                    </div>
                  </div>
                  <div className="space-y-1.5 px-2">
                    <p className="text-[11px] font-black uppercase tracking-[0.45em] text-text-sage/50 dark:text-stone-light/40 group-hover/integrity:text-accent-sage transition-colors">MAINTAIN INTEGRITY</p>
                    <div className="h-[1px] w-8 bg-accent-sage/20 mx-auto transition-all group-hover/integrity:w-16"></div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-text-sage/20 dark:text-stone-light/10 group-hover/integrity:text-text-sage/50 transition-colors pt-1">USER-ARCHITECTED MATH</p>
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
