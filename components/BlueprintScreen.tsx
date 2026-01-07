
import React, { useState, useEffect } from 'react';
import MinimalIcon from './MinimalIcon';

interface LedgerStep {
  id: number;
  label: string;
  desc: string;
}

interface LedgerPillar {
  id: string;
  label: string;
  desc: string;
}

interface SystemLedger {
  philosophy: {
    title: string;
    content: string;
    corePillars: LedgerPillar[];
  };
  userGuide: {
    title: string;
    steps: LedgerStep[];
  };
}

const BlueprintScreen: React.FC = () => {
  const [ledger, setLedger] = useState<SystemLedger | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/systemLedger.json')
      .then(res => res.json())
      .then(data => {
        setLedger(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Ledger acquisition failure:", err);
        setLoading(false);
      });
  }, []);

  if (loading || !ledger) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent-sage border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-24 pb-32 animate-in fade-in duration-700 max-w-5xl mx-auto px-4">
      {/* Header */}
      <header className="text-center space-y-6">
        <div className="flex justify-center mb-8">
          <div className="p-6 bg-white dark:bg-stone-dark rounded-[32px] border border-accent-sage/20 shadow-xl relative group">
            <div className="absolute inset-0 bg-accent-sage/5 rounded-[32px] animate-pulse"></div>
            <MinimalIcon icon="rocket" size={48} color="text-accent-sage" className="relative z-10" />
          </div>
        </div>
        <h2 className="text-4xl sm:text-6xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-none">
          Master Specification
        </h2>
        <p className="text-[11px] font-black text-accent-sage/60 uppercase tracking-[0.6em]">Core Architectural Manual</p>
      </header>

      {/* Philosophy Section */}
      <section className="bg-white dark:bg-stone-dark p-10 sm:p-20 rounded-[64px] border border-accent-gold/20 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
        <div className="relative z-10 space-y-12">
          <div className="flex items-center space-x-6">
            <div className="w-16 h-[1.2px] bg-accent-gold"></div>
            <h3 className="text-2xl font-header font-black text-accent-gold uppercase tracking-widest">{ledger.philosophy.title}</h3>
          </div>
          <p className="text-lg font-medium text-text-sage dark:text-stone-light/80 leading-relaxed italic max-w-3xl border-l-3 border-accent-gold/20 pl-8">
            {ledger.philosophy.content}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
            {ledger.philosophy.corePillars.map(pillar => (
              <div key={pillar.id} className="p-8 rounded-[40px] bg-primary-sage/40 dark:bg-white/5 border border-accent-gold/10 hover:border-accent-gold/40 transition-all">
                <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.3em] mb-4">{pillar.label}</p>
                <p className="text-xs font-bold text-text-sage/60 dark:text-stone-light/40 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Guide Section */}
      <section className="bg-white dark:bg-stone-dark p-10 sm:p-20 rounded-[64px] border border-accent-sage/20 shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-12">
          <div className="flex items-center space-x-6">
            <div className="w-16 h-[1.2px] bg-accent-sage"></div>
            <h3 className="text-2xl font-header font-black text-accent-sage uppercase tracking-widest">{ledger.userGuide.title}</h3>
          </div>
          <div className="space-y-10 max-w-4xl">
            {ledger.userGuide.steps.map(step => (
              <div key={step.id} className="flex gap-8 group">
                <div className="shrink-0 w-12 h-12 rounded-2xl bg-accent-sage/10 flex items-center justify-center text-accent-sage font-black text-sm border border-accent-sage/20 group-hover:bg-accent-sage group-hover:text-white transition-all">
                  {step.id}
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{step.label}</h4>
                  <p className="text-sm font-medium text-text-sage/60 dark:text-stone-light/40 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="pt-20 border-t border-secondary-sage/10 text-center">
        <p className="text-[9px] font-black text-text-sage/10 uppercase tracking-[0.5em] max-w-sm mx-auto">
          Protocol confirmed. Adherence to the Master Specification ensures system stability and maximum coherence output.
        </p>
      </footer>
    </div>
  );
};

export default BlueprintScreen;
