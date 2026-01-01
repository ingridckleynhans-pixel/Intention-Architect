
import React from 'react';
import MinimalIcon from './MinimalIcon';

const SystemBlueprint: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-16 pb-32 animate-in fade-in duration-700">
      <header className="text-center space-y-4">
        <div className="flex justify-center mb-6">
          <div className="p-5 bg-white dark:bg-stone-dark rounded-[24px] border border-accent-sage/20 shadow-xl">
            <MinimalIcon icon="rocket" size={48} color="text-accent-sage" />
          </div>
        </div>
        <h2 className="text-4xl sm:text-6xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">Master Specification</h2>
        <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.6em]">High-Performance Architectural Ledger</p>
      </header>

      <section className="bg-white dark:bg-stone-dark rounded-[56px] border border-secondary-sage/50 dark:border-white/5 p-10 sm:p-16 shadow-2xl space-y-16">
        <div className="space-y-8">
          <div className="flex items-center space-x-6">
            <div className="w-12 h-[1px] bg-accent-sage/40"></div>
            <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">1. The Triad of Alignment</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 ml-6">
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-accent-sage uppercase tracking-widest">Protocol</p>
              <p className="text-xs font-medium opacity-60 leading-relaxed italic">Kinetic execution of daily habits.</p>
            </div>
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-accent-gold uppercase tracking-widest">Emotion</p>
              <p className="text-xs font-medium opacity-60 leading-relaxed italic">Vibrational resonance during execution.</p>
            </div>
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-accent-sage uppercase tracking-widest opacity-60">Identity</p>
              <p className="text-xs font-medium opacity-60 leading-relaxed italic">Linguistic shift to Future Self Abundance.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SystemBlueprint;
