import React, { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { IntentionArea, CategoryId, ProfessionalMode } from '../types';
import MinimalIcon from './MinimalIcon';
import { PERSONA_DATA } from '../constants';
import LensSelectionScreen from './LensSelectionScreen';
import { useAppStore } from '../store';

interface LayoutProps {
  children: React.ReactNode;
  activeId: string;
  onNavigate: (id: string) => void;
  onOpenNotifications?: () => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  activeId,
  onNavigate,
  onOpenNotifications,
}) => {
  const store = useAppStore();
  const { user, areas, activePersonaId, handleSetPersona: onSetPersona, handleSignOut: onSignOut, darkMode: isDarkMode, toggleDarkMode: onToggleDarkMode } = store;
  const unreadNotifications = user?.notifications?.filter(n => !n.isRead).length || 0;

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMindsetSelector, setShowMindsetSelector] = useState(false);

  const coreDimensions = (Object.values(areas)).filter(area => area.visible);
  const allPersonas = [...PERSONA_DATA, ...store.customPersonas];
  const activePersona = allPersonas.find(p => p.id === activePersonaId) || allPersonas[0];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const handleNavigation = (id: string) => {
    if (id === 'notifications') {
      onOpenNotifications?.();
    } else {
      onNavigate(id);
    }
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || 'A';

  const strategicNavItems = [
    { id: 'today', label: 'Today', icon: 'star', tip: 'Morning & Evening Ritual' },
    { id: 'plan', label: 'Plan', icon: 'target', tip: 'Goals, Week & Review' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', tip: 'Performance Overview' },
    { id: 'life-audit', label: 'Life Audit', icon: 'rocket', tip: 'System Diagnosis' },
    { id: 'evidence-vault', label: 'Evidence Vault', icon: 'suit', tip: 'Identity Architecture' },
    { id: 'coherence-map', label: 'Coherence Map', icon: 'calendar', tip: 'Continuity Ledger' },
    { id: 'gratitude', label: 'Gratitude Vault', icon: 'gratitude', tip: 'Abundance Archiving' },
    { id: 'future-self', label: 'Future Self Tracker', icon: 'star', tip: 'Identity Architecture' }
  ];

  const foundationNavItems = [
    { id: 'notifications', label: 'Notifications', icon: 'info', tip: 'System Transmissions' },
    { id: 'profile', label: 'Identity Profile', icon: 'bolt', tip: 'Core Calibration' },
    { id: 'settings', label: 'Area Settings', icon: 'settings', tip: 'Dimension Config' }
  ];

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-500 relative watermark-circles ${isDarkMode ? 'gold-gradient-bg' : 'bg-primary-sage'}`}>

      {showMindsetSelector && (
        <LensSelectionScreen
          activePersonaId={activePersonaId}
          onSelect={(id) => { onSetPersona(id); setShowMindsetSelector(false); }}
          onClose={() => setShowMindsetSelector(false)}
        />
      )}

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white dark:bg-stone-dark border-r border-secondary-sage/30 dark:border-white/10
        flex flex-col transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
        lg:translate-x-0 lg:static
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="relative flex-shrink-0 pt-12 sm:pt-20 px-8 pb-10">
          <div className="flex flex-col items-start relative pl-6">
            <div className="absolute left-[-20px] top-[14px] w-12 h-[1.5px] bg-accent-sage/60"></div>
            <h1 className="text-2xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-[0.9]">
              Intention<br />Architect
            </h1>
            <p className="text-[9px] font-black text-accent-sage/60 uppercase tracking-[0.6em] mt-6">
              Blueprint for Growth
            </p>
          </div>
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={() => setShowMindsetSelector(true)}
            className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 hover:border-accent-sage transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: activePersona.color }}></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">Lens: {activePersona.id}</span>
            </div>
            <MinimalIcon icon="info" size={14} color="text-text-sage/30" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 custom-scrollbar space-y-10 pb-6">
          <nav className="space-y-1">
            {strategicNavItems.map((item) => {
              const isActive = activeId === item.id;
              const isVisionary = item.id === 'future-self';
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 group ${isActive ? 'bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 dark:border-white/10 shadow-sm' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                    }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className={isVisionary ? 'animate-gold-glow p-0.5 rounded-md' : ''}>
                      <MinimalIcon icon={item.icon} size={18} color={isVisionary ? "text-[var(--accent-gold)]" : undefined} title={item.tip} />
                    </div>
                    <span className={`text-[12px] font-bold tracking-tight truncate ${isActive ? 'text-text-sage dark:text-white' : 'text-text-sage/40 dark:text-stone-light/40 group-hover:text-text-sage dark:group-hover:text-stone-light'}`}>
                      {item.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="space-y-4">
            <div className="px-5 text-[10px] font-black text-accent-sage/40 dark:text-accent-sage/50 uppercase tracking-[0.5em]">Dimensions</div>
            <nav className="space-y-1">
              {coreDimensions.map((area) => {
                const isActive = activeId === area.id;
                return (
                  <div key={area.id} className="space-y-1">
                    <button
                      onClick={() => handleNavigation(area.id)}
                      className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 group ${isActive ? 'bg-accent-sage/10 dark:bg-accent-sage/20 border border-accent-sage/20 dark:border-accent-sage/40' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                        }`}
                    >
                      <div className="flex items-center space-x-4 min-w-0">
                        <MinimalIcon icon={area.icon} size={18} title={`Dimension: ${area.title}`} />
                        <span className={`text-[12px] font-bold truncate ${isActive ? 'text-text-sage dark:text-white' : 'text-text-sage/40 dark:text-stone-light/40 group-hover:text-text-sage dark:group-hover:text-stone-light'}`}>
                          {area.title}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-secondary-sage/20 dark:border-white/5 bg-transparent">
          <nav className="space-y-1">
            {foundationNavItems.map((item) => {
              const isNotifications = item.id === 'notifications';
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 group ${isActive ? 'bg-secondary-sage/20 dark:bg-white/5' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                    }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="relative">
                      <MinimalIcon icon={item.icon} size={18} title={item.tip} />
                      {isNotifications && unreadNotifications > 0 && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-accent-coral rounded-full ring-2 ring-white dark:ring-stone-dark"></span>}
                    </div>
                    <span className={`text-[12px] font-bold tracking-tight truncate ${isActive ? 'text-text-sage dark:text-white' : 'text-text-sage/40 dark:text-stone-light/40 group-hover:text-text-sage dark:group-hover:text-stone-light'}`}>
                      {item.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-8 border-t border-secondary-sage/20 dark:border-white/10 bg-white dark:bg-stone-dark">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => handleNavigation('profile')} className="flex items-center space-x-3 text-left group">
              <div className="w-10 h-10 rounded-xl bg-accent-sage/10 dark:bg-accent-sage/20 flex items-center justify-center text-accent-sage text-xs font-black border border-accent-sage/20 group-hover:bg-accent-sage group-hover:text-white transition-all">{userInitial}</div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[11px] font-black text-text-sage dark:text-stone-light truncate uppercase tracking-widest">{user?.name?.split(' ')[0]}</h2>
                <p className="text-[8px] font-black text-accent-sage/40 uppercase tracking-widest">Architect</p>
              </div>
            </button>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleNavigation('blueprint')} 
                className="flex items-center gap-2 p-3 rounded-2xl border border-secondary-sage/20 text-text-sage/40 hover:bg-accent-sage hover:text-white transition-all group/rocket"
                title="Open Master Blueprint"
              >
                <MinimalIcon icon="rocket" size={14} color="inherit" />
                <span className="text-[9px] font-black uppercase tracking-widest hidden lg:group-hover/rocket:block animate-in fade-in slide-in-from-right-1">Blueprint</span>
              </button>
            </div>
          </div>
          <button onClick={onSignOut} className="w-full py-4 border border-secondary-sage/40 dark:border-white/10 rounded-xl text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em] hover:bg-stone-50 dark:hover:bg-white/5 transition-all shadow-sm">Sign Out</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-6 lg:hidden bg-white/90 dark:bg-stone-dark/90 backdrop-blur-xl border-b border-secondary-sage/20 dark:border-white/10 shrink-0 z-30">
          <button onClick={toggleSidebar} className="p-2 -ml-2 text-text-sage/60 dark:text-stone-light/40 hover:text-accent-sage transition-colors p-2.5">
            <MinimalIcon icon="menu" size={24} />
          </button>

          <button
            onClick={() => setShowMindsetSelector(true)}
            className="flex items-center space-x-3 px-4 py-2 rounded-full hover:bg-primary-sage dark:hover:bg-white/5 active:scale-95 transition-all border border-transparent active:border-secondary-sage/20"
          >
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: activePersona.color }}></div>
            <div className="flex flex-col items-center">
              <h2 className="text-[9px] font-header font-black uppercase tracking-[0.4em] text-accent-sage leading-none mb-0.5">{activePersona.id}</h2>
              <p className="text-[7px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.2em]">Switch Lens</p>
            </div>
          </button>

          <button 
            onClick={onToggleDarkMode} 
            className="p-2.5 rounded-full bg-white dark:bg-white/10 border border-secondary-sage/20 hover:border-accent-sage transition-colors"
          >
            {isDarkMode ? <Sun size={18} className="text-stone-light hover:text-white" /> : <Moon size={18} className="text-text-sage hover:text-accent-sage" />}
          </button>
        </header>

        {/* Global Theme Toggle (Desktop Only Fixed Position) */}
        <div className="hidden lg:block absolute top-6 right-8 z-50">
          <button 
            onClick={onToggleDarkMode} 
            className="p-3 rounded-full bg-white/80 dark:bg-stone-dark/80 backdrop-blur-md border border-secondary-sage/20 dark:border-white/10 hover:border-accent-coral shadow-sm hover:shadow transition-all"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} className="text-stone-light hover:text-white" /> : <Moon size={20} className="text-text-sage hover:text-accent-coral" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-8 lg:p-12 xl:p-16">
          <div className="max-w-7xl mx-auto pb-32">{children}</div>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-20 bg-white/80 dark:bg-stone-dark/80 backdrop-blur-2xl rounded-[32px] border border-secondary-sage/20 dark:border-white/10 shadow-2xl flex items-center justify-around px-4 z-[40]">
           {[
             { id: 'today', icon: 'star', label: 'Today' },
             { id: 'plan', icon: 'target', label: 'Plan' },
             { id: 'dashboard', icon: 'dashboard', label: 'Home' },
             { id: 'evidence-vault', icon: 'suit', label: 'Vault' },
             { id: 'profile', icon: 'bolt', label: 'Identity' }
           ].map((item) => {
             const isActive = activeId === item.id;
             return (
               <button 
                 key={item.id}
                 onClick={() => handleNavigation(item.id)}
                 className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${isActive ? 'scale-110' : 'opacity-40'}`}
               >
                 <div className={`p-3 rounded-2xl transition-colors ${isActive ? 'bg-primary-sage dark:bg-white/10' : ''}`}>
                    <MinimalIcon icon={item.icon} size={20} color={isActive ? 'text-accent-sage' : 'text-text-sage'} />
                 </div>
                 <span className={`text-[8px] font-black uppercase tracking-widest ${isActive ? 'text-text-sage dark:text-stone-light' : 'hidden'}`}>
                   {item.label}
                 </span>
               </button>
             );
           })}
        </nav>
      </main>
    </div>
  );
};

export default Layout;
