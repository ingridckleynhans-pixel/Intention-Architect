// Small shared building blocks for the simplified screens (Today, Plan, Progress, Journal, Settings).
import React from 'react';
import MinimalIcon from './MinimalIcon';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <section className={`rounded-[32px] p-6 sm:p-10 shadow-sm bg-white dark:bg-stone-dark border border-secondary-sage/30 dark:border-white/10 ${className}`}>
    {children}
  </section>
);

export const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[11px] font-black uppercase tracking-[0.25em] text-accent-sage mb-3">{children}</p>
);

export const H3: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light">{children}</h3>
);

export const PageHeader: React.FC<{ kicker?: string; title: string; intro?: string }> = ({ kicker, title, intro }) => (
  <header className="space-y-3">
    {kicker && <p className="text-xs font-black uppercase tracking-[0.3em] text-accent-sage">{kicker}</p>}
    <h2 className="text-3xl sm:text-5xl font-header font-black text-text-sage dark:text-stone-light tracking-tight">{title}</h2>
    {intro && <p className="text-sm text-text-sage/70 dark:text-stone-light/70">{intro}</p>}
  </header>
);

export const inputClass =
  'w-full bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/40 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-text-sage dark:text-stone-light outline-none focus:border-accent-sage';

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button
    type="button"
    {...props}
    className={`px-6 py-3 rounded-2xl bg-text-sage dark:bg-stone-light text-white dark:text-text-sage text-xs font-black uppercase tracking-widest hover:bg-accent-sage transition-colors disabled:opacity-40 ${className}`}
  />
);

export const LinkButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button type="button" {...props} className={`text-xs font-black uppercase tracking-widest text-accent-sage disabled:opacity-40 ${className}`} />
);

export const ProgressBar: React.FC<{ value: number }> = ({ value }) => (
  <div className="h-2 rounded-full bg-primary-sage dark:bg-white/10 overflow-hidden">
    <div className="h-full bg-accent-sage rounded-full transition-all" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
  </div>
);

export const Stat: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="p-4 rounded-2xl bg-primary-sage/60 dark:bg-white/5">
    <p className="text-2xl font-header font-black text-text-sage dark:text-stone-light">{value}</p>
    <p className="text-xs text-text-sage/60 dark:text-stone-light/60">{label}</p>
  </div>
);

export const Tabs: React.FC<{ tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }> = ({ tabs, active, onChange }) => (
  <div className="flex flex-wrap gap-2" role="tablist">
    {tabs.map(t => (
      <button
        key={t.id}
        type="button"
        role="tab"
        aria-selected={active === t.id}
        onClick={() => onChange(t.id)}
        className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${active === t.id ? 'bg-text-sage text-white dark:bg-stone-light dark:text-text-sage' : 'bg-white dark:bg-stone-dark text-text-sage/60 dark:text-stone-light/60 border border-secondary-sage/30 dark:border-white/10'}`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export const RowLink: React.FC<{ icon: string; title: string; text: string; onClick: () => void; badge?: number }> = ({ icon, title, text, onClick, badge }) => (
  <button type="button" onClick={onClick} className="w-full flex items-center gap-4 text-left p-4 rounded-2xl border border-secondary-sage/30 dark:border-white/10 hover:border-accent-sage/50 transition-all">
    <span className="w-10 h-10 rounded-xl bg-primary-sage dark:bg-white/5 flex items-center justify-center flex-shrink-0">
      <MinimalIcon icon={icon} size={18} />
    </span>
    <span className="flex-1 min-w-0">
      <span className="block text-sm font-semibold text-text-sage dark:text-stone-light">{title}{badge ? <span className="ml-2 px-2 py-0.5 rounded-full bg-accent-coral text-white text-[10px]">{badge}</span> : null}</span>
      <span className="block text-xs text-text-sage/50 dark:text-stone-light/50 mt-0.5">{text}</span>
    </span>
  </button>
);
