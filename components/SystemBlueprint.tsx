import React from 'react';
import MinimalIcon from './MinimalIcon';

const SystemBlueprint: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-16 pb-32 animate-in fade-in duration-700">
      <header className="text-center space-y-4">
        <div className="flex justify-center mb-6">
          <div className="p-5 bg-white dark:bg-stone-dark rounded-[24px] border border-accent-sage/20 shadow-xl">
            <MinimalIcon icon="🚀" size={48} color="text-accent-sage" />
          </div>
        </div>
        <h2 className="text-4xl sm:text-6xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">Master Specification</h2>
        <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.6em]">High-Performance Architectural Ledger</p>
      </header>

      <section className="bg-white dark:bg-stone-dark rounded-[56px] border border-secondary-sage/50 dark:border-white/5 p-10 sm:p-16 shadow-2xl space-y-16">
        {/* PHILOSOPHY */}
        <div className="space-y-8">
          <div className="flex items-center space-x-6">
            <div className="w-12 h-[1px] bg-accent-sage/40"></div>
            <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">1. The Triad of Alignment</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 ml-6">
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Protocol</p>
              <p className="text-xs font-medium text-text-sage/70 dark:text-stone-light/60 leading-relaxed italic">The kinetic execution of daily habits and professional assets.</p>
            </div>
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Emotion</p>
              <p className="text-xs font-medium text-text-sage/70 dark:text-stone-light/60 leading-relaxed italic">Vibrational resonance and internal presence during execution.</p>
            </div>
            <div className="space-y-3 p-6 bg-primary-sage/50 dark:bg-white/5 rounded-3xl border border-secondary-sage/20">
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Identity</p>
              <p className="text-xs font-medium text-text-sage/70 dark:text-stone-light/60 leading-relaxed italic">The linguistic shift from Scarcity to Future Self Abundance.</p>
            </div>
          </div>
        </div>

        {/* FEATURE LEDGER */}
        <div className="space-y-8">
          <div className="flex items-center space-x-6">
            <div className="w-12 h-[1px] bg-accent-sage/40"></div>
            <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">2. Feature Ledger</h3>
          </div>
          
          <div className="space-y-10 ml-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage">Blueprint Structure</h4>
                  <ul className="space-y-3 text-[13px] font-medium text-text-sage/60 dark:text-stone-light/50">
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>4-Quadrant manifestation logic (Vision/Protocol/Mindset/Emotion)</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Temporal Horizon Mapping: Linked Intentions across time scales</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Integrated Milestone Architecture for kinetic anchoring</span></li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage">Identity Architecture</h4>
                  <ul className="space-y-3 text-[13px] font-medium text-text-sage/60 dark:text-stone-light/50">
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Protocol Pipeline: Auto-cross reference of active intentions</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Bi-Directional Bridge: Anchor kinetic protocols from visionary state</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Time Vault: Temporal manifest sealing and delivery protocols</span></li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage">Career Portfolio</h4>
                  <ul className="space-y-3 text-[13px] font-medium text-text-sage/60 dark:text-stone-light/50">
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Direct Result Metrics: Wins, Income, Skills, and Network</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Visual Stagnancy Logic: Deep Coral (#E28B85) after 7 days</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Growth Forge: Unified goal setting for Businesses and Jobs</span></li>
                  </ul>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage">Strategic Intelligence</h4>
                  <ul className="space-y-3 text-[13px] font-medium text-text-sage/60 dark:text-stone-light/50">
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>AI Gap Analysis between Daily Protocol and Ultimate Vision</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Breakthrough Strategic Protocols generated from delayed items</span></li>
                    <li className="flex items-start gap-2"><span className="text-accent-sage mt-1">•</span> <span>Master Coherence: Mathematical sum of Protocol/Emotion/Identity</span></li>
                  </ul>
               </div>
            </div>
          </div>
        </div>

        {/* TECHNICAL STACK */}
        <div className="space-y-8">
          <div className="flex items-center space-x-6">
            <div className="w-12 h-[1px] bg-accent-sage/40"></div>
            <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">3. Technical Integration</h3>
          </div>
          <div className="ml-6 space-y-6">
             <div className="p-8 bg-secondary-sage/10 dark:bg-white/5 rounded-[32px] border border-secondary-sage/30">
                <p className="text-[11px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.2em] mb-4">Core Stack & Intelligence</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <p className="text-sm font-bold text-accent-sage">AI Architecture</p>
                      <p className="text-xs text-text-sage/60 dark:text-stone-light/50 font-medium">Gemini 3 Flash integration for Strategic Intervention and Sentiment tracking.</p>
                   </div>
                   <div className="space-y-2">
                      <p className="text-sm font-bold text-accent-sage">Bi-Directional Sync</p>
                      <p className="text-xs text-text-sage/60 dark:text-stone-light/50 font-medium">Push visionary state into Life Dimension protocols via handleAddIntention.</p>
                   </div>
                   <div className="space-y-2">
                      <p className="text-sm font-bold text-accent-sage">Temporal Sync</p>
                      <p className="text-xs text-text-sage/60 dark:text-stone-light/50 font-medium">State-level cross-referencing between manifestation ledgers and visionary timelines.</p>
                   </div>
                   <div className="space-y-2">
                      <p className="text-sm font-bold text-accent-sage">UI Logic</p>
                      <p className="text-xs text-text-sage/60 dark:text-stone-light/50 font-medium">Design System: Sage Moss (#889689), Deep Coral (#E28B85), and Stone palette.</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <footer className="pt-16 border-t border-secondary-sage/20 text-center">
           <p className="text-[10px] font-black text-text-sage/20 dark:text-stone-light/10 uppercase tracking-[1em]">END OF MANIFEST</p>
        </footer>
      </section>
    </div>
  );
};

export default SystemBlueprint;