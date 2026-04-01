
import React, { useState } from 'react';
import MinimalIcon from './MinimalIcon';
import { UserProfile, CategoryId } from '../types';
import InfoTooltip from './InfoTooltip';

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
    <div className="relative group w-full">
      {isAccelerating && (
        <div className="absolute inset-0 bg-accent-gold/5 rounded-[48px] animate-pulse pointer-events-none"></div>
      )}

      {showExplanation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-text-sage/40 backdrop-blur-md pointer-events-auto" onClick={() => setShowExplanation(false)}></div>
          <div className="relative w-full max-w-[420px] bg-white dark:bg-stone-dark p-10 rounded-[40px] shadow-2xl border border-accent-sage/20 animate-in zoom-in-95 duration-200 pointer-events-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-[1.5px] bg-accent-sage"></div>
                <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-text-sage dark:text-stone-light">Architectural Weights</h4>
              </div>
              <button onClick={() => setShowExplanation(false)} className="p-2 text-text-sage/20 hover:text-rose-500 transition-colors">
                <MinimalIcon icon="close" size={16} />
              </button>
            </div>
            
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-accent-sage uppercase tracking-widest">Protocol</span>
                  <span className="text-[10px] font-black text-text-sage/40">{Math.round(weights.protocol * 100)}%</span>
                </div>
                <p className="text-[11px] text-text-sage/60 font-medium leading-relaxed italic">Daily execution and habit integrity.</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-accent-gold uppercase tracking-widest">Emotion</span>
                  <span className="text-[10px] font-black text-text-sage/40">{Math.round(weights.emotion * 100)}%</span>
                </div>
                <p className="text-[11px] text-text-sage/60 font-medium leading-relaxed italic">Vibrational alignment with core intentions.</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-text-sage/40 uppercase tracking-widest">Identity</span>
                  <span className="text-[10px] font-black text-text-sage/40">{Math.round(weights.identity * 100)}%</span>
                </div>
                <p className="text-[11px] text-text-sage/60 font-medium leading-relaxed italic">Linguistic shift towards Future Self abundance.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`relative bg-white dark:bg-stone-dark p-6 sm:p-10 lg:p-12 rounded-[32px] border transition-all duration-1000 overflow-hidden ${isAccelerating ? 'border-accent-gold shadow-2xl ring-4 ring-accent-gold/5' : 'border-secondary-sage/30 dark:border-white/5 shadow-sm'}`}>
        <div className="flex flex-col md:flex-row items-center md:items-start lg:items-center justify-between gap-10">
          
          <div className="flex-1 w-full space-y-6">
             <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <div className={`p-2.5 rounded-xl ${isAccelerating ? 'bg-accent-gold text-white shadow-lg animate-gold-glow' : 'bg-primary-sage dark:bg-white/5 text-accent-sage'}`}>
                   <MinimalIcon icon="futureself" size={20} color="inherit" />
                </div>
                <div className="flex items-center space-x-3">
                  <h3 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.4em]">Master Coherence</h3>
                  <InfoTooltip content="Aggregate of your total system alignment across protocol consistency (40%), emotional resonance (40%), and identity shift (20%)." />
                  <button onClick={() => setShowExplanation(!showExplanation)} className="text-accent-sage/30 hover:text-accent-sage transition-colors p-1">
                    <MinimalIcon icon="settings" size={14} color="inherit" />
                  </button>
                  <div className="px-3 py-1 sm:px-4 sm:py-1.5 bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 rounded-full">
                    <span className="text-[7px] sm:text-[8px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.3em]">
                      {hasCustomWeights ? 'User Calibrated' : 'System Default'}
                    </span>
                  </div>
                </div>
             </div>
             
             <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 sm:gap-10">
                <div className="relative shrink-0 flex items-center justify-center">
                  <span className={`text-[min(24vw,140px)] sm:text-7xl lg:text-[140px] font-header font-black leading-none tracking-tighter ${isAccelerating ? 'text-accent-gold' : 'text-[#2E332E] dark:text-stone-light'}`}>
                    {score}%
                  </span>
                </div>
                <div className="space-y-4 text-center sm:text-left min-w-0">
                   <div className="space-y-1">
                      <p className={`text-[10px] sm:text-[12px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] ${isAccelerating ? 'text-accent-gold' : 'text-text-sage/60'}`}>
                         {isAccelerating ? 'Quantum Leap' : 'Architecture Aligned'}
                      </p>
                      <p className="text-[7px] sm:text-[8px] font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-[0.3em]">Math: {Math.round(weights.protocol*100)}/{Math.round(weights.emotion*100)}/{Math.round(weights.identity*100)}</p>
                   </div>
                   <div className="w-32 sm:w-48 h-1.5 sm:h-2 bg-secondary-sage/20 rounded-full overflow-hidden shadow-inner mx-auto sm:mx-0">
                      <div className={`h-full transition-all duration-1000 ${isAccelerating ? 'bg-accent-gold' : 'bg-[#2E332E]'}`} style={{ width: `${score}%` }}></div>
                   </div>
                </div>
             </div>
          </div>

           <div className="w-full md:w-auto shrink-0 flex items-center justify-center pt-4 md:pt-0">
             {isAccelerating ? (
               <div className="text-center space-y-4 sm:space-y-6 p-6 sm:p-8 bg-accent-gold/5 rounded-[24px] sm:rounded-[32px] border border-accent-gold/20 shadow-xl animate-gold-glow">
                  <div className="text-4xl sm:text-5xl animate-bounce">🚀</div>
                  <div className="space-y-1">
                    <p className="text-[10px] sm:text-[11px] font-black text-accent-gold uppercase tracking-[0.4em]">Acceleration Mode</p>
                    <p className="text-[8px] sm:text-[9px] font-bold text-text-sage/40 uppercase tracking-widest">Merging Vision with Reality</p>
                  </div>
               </div>
             ) : needsGuidance ? (
               <div className="space-y-4 sm:space-y-6 p-6 sm:p-8 bg-accent-coral/5 rounded-[24px] sm:rounded-[32px] border border-accent-coral/20 w-full sm:w-64">
                  <div className="flex items-center space-x-3 text-accent-coral">
                    <MinimalIcon icon="info" size={16} className="sm:scale-110" color="inherit" />
                    <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em]">Correction</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-text-sage dark:text-stone-light italic leading-relaxed border-l-2 sm:border-l-4 border-accent-coral/20 pl-4 sm:pl-6 py-1 sm:py-2">
                    "{lastAffirmation || 'Anchor your vibration. Return to core protocol.'}"
                  </p>
               </div>
             ) : (
               <button onClick={handleIntegrityClick} className="group/integrity relative cursor-pointer w-full sm:w-auto">
                  <div className="absolute inset-0 bg-accent-sage/5 rounded-[32px] blur-2xl opacity-0 group-hover/integrity:opacity-100 transition-opacity"></div>
                  <div className="relative text-center py-6 px-8 sm:py-10 sm:px-12 bg-white dark:bg-black/20 rounded-[24px] sm:rounded-[32px] border-2 border-secondary-sage/20 hover:border-accent-sage/40 transition-all shadow-sm active:scale-95">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-secondary-sage/10 flex items-center justify-center mx-auto mb-6 sm:mb-8 group-hover/integrity:scale-110 transition-transform duration-700">
                      <MinimalIcon icon="fun" size={28} className="sm:scale-125 opacity-20 group-hover/integrity:opacity-100 group-hover/integrity:rotate-12 transition-all duration-700" />
                    </div>
                    <div className="space-y-1 sm:space-y-2">
                      <p className="text-[10px] sm:text-[12px] font-black uppercase tracking-[0.4em] sm:tracking-[0.5em] text-text-sage/40 group-hover/integrity:text-accent-sage transition-colors">Maintain Integrity</p>
                      <p className="text-[8px] font-black uppercase tracking-[0.3em] text-text-sage/20 pt-1 sm:pt-2">User-Architected</p>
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
