
import React, { useState } from 'react';
import { IntentionArea, UserProfile, CategoryId } from '../types';
import MinimalIcon from './MinimalIcon';
import { PERSONA_DATA } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeId: string;
  onNavigate: (id: string) => void;
  areas: Record<string, IntentionArea>;
  user: UserProfile | null;
  activePersonaId: string;
  onSetPersona: (id: string) => void;
  onSignOut: () => void;
  unreadNotifications?: number;
  onOpenNotifications?: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeId, 
  onNavigate, 
  areas, 
  user, 
  activePersonaId,
  onSetPersona,
  onSignOut,
  unreadNotifications = 0,
  onOpenNotifications,
  isDarkMode,
  onToggleDarkMode
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMindsetMenu, setShowMindsetMenu] = useState(false);
  
  const coreDimensions = (Object.values(areas) as IntentionArea[]).filter(area => area.visible);
  const activePersona = PERSONA_DATA.find(p => p.id === activePersonaId) || PERSONA_DATA[0];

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
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', tip: 'Performance Overview' },
    { id: 'gratitude', label: 'Gratitude Vault', icon: 'gratitude', tip: 'Abundance Archiving' },
    { id: 'future-self', label: 'Future Self Tracker', icon: 'star', tip: 'Identity Architecture' }
  ];

  const foundationNavItems = [
    { id: 'notifications', label: 'Notifications', icon: 'info', tip: 'System Transmissions' },
    { id: 'profile', label: 'Identity Profile', icon: 'bolt', tip: 'Core Calibration' },
    { id: 'settings', label: 'Area Settings', icon: 'settings', tip: 'Dimension Config' }
  ];

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-500 relative ${isDarkMode ? 'bg-stone-dark' : 'bg-primary-sage'}`}>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white dark:bg-stone-dark border-r border-secondary-sage/30 dark:border-white/10
        flex flex-col transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
        lg:translate-x-0 lg:static lg:block
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="relative flex-shrink-0 pt-12 sm:pt-20 px-8 pb-10">
           <div className="flex flex-col items-start relative pl-6">
              <div className="absolute left-[-20px] top-[14px] w-12 h-[1.5px] bg-accent-sage/60"></div>
              <h1 className="text-2xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-[0.9]">
                 Intention<br/>Architect
              </h1>
              <p className="text-[9px] font-black text-accent-sage/60 uppercase tracking-[0.6em] mt-6">
                Blueprint for Growth
              </p>
           </div>
        </div>

        {/* Mindset Switcher (Internal Logic) */}
        <div className="px-6 pb-6">
          <div className="relative">
            <button 
              onClick={() => setShowMindsetMenu(!showMindsetMenu)}
              className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 hover:border-accent-sage transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activePersona.color }}></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">Lens: {activePersona.id}</span>
              </div>
              <MinimalIcon icon="info" size={14} color="text-text-sage/30" />
            </button>
            {showMindsetMenu && (
              <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-stone-dark border border-secondary-sage/40 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                {PERSONA_DATA.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { onSetPersona(p.id); setShowMindsetMenu(false); }}
                    className={`w-full flex items-center space-x-3 px-5 py-4 text-left hover:bg-primary-sage dark:hover:bg-white/5 transition-all ${activePersonaId === p.id ? 'bg-accent-sage/5' : ''}`}
                  >
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }}></div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{p.name}</p>
                      <p className="text-[8px] font-bold text-text-sage/40 uppercase truncate">{p.tagline}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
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
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 group ${
                    isActive ? 'bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 dark:border-white/10 shadow-sm' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className={isVisionary ? 'animate-gold-glow p-0.5 rounded-md' : ''}>
                      <MinimalIcon 
                        icon={item.icon} 
                        size={18} 
                        color={isVisionary ? "text-[var(--accent-gold)]" : undefined} 
                        title={item.tip} 
                      />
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
                const isSpiritual = area.id === CategoryId.SPIRITUAL;
                const isCareer = area.id === CategoryId.CAREER;
                
                return (
                  <div key={area.id} className="space-y-1">
                    <button
                      onClick={() => handleNavigation(area.id)}
                      className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 group ${
                        isActive ? 'bg-accent-sage/10 dark:bg-accent-sage/20 border border-accent-sage/20 dark:border-accent-sage/40' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center space-x-4 min-w-0">
                        <MinimalIcon 
                          icon={area.icon} 
                          size={18} 
                          color={isSpiritual ? 'text-[var(--accent-gold)]' : undefined} 
                          title={`Dimension: ${area.title}`} 
                        />
                        <span className={`text-[12px] font-bold truncate ${isActive ? 'text-text-sage dark:text-white' : 'text-text-sage/40 dark:text-stone-light/40 group-hover:text-text-sage dark:group-hover:text-stone-light'}`}>
                          {area.title}
                        </span>
                      </div>
                      {isCareer && area.careerEntities && area.careerEntities.length > 0 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-accent-sage/40 group-hover:bg-accent-sage"></div>
                      )}
                    </button>
                    
                    {/* Nested Career Entities */}
                    {isCareer && (isActive || activeId.includes('entity-')) && area.careerEntities && area.careerEntities.length > 0 && (
                      <div className="pl-14 space-y-1 animate-in slide-in-from-left-2 duration-300">
                        {area.careerEntities.map(entity => (
                          <button
                            key={entity.id}
                            onClick={() => handleNavigation(area.id)}
                            className="w-full text-left px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-text-sage/40 hover:text-accent-sage transition-colors truncate"
                          >
                            • {entity.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-secondary-sage/20 dark:border-white/5 bg-white dark:bg-stone-dark/50">
           <nav className="space-y-1">
            {foundationNavItems.map((item) => {
              const isNotifications = item.id === 'notifications';
              const isActive = activeId === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 group ${
                    isActive ? 'bg-secondary-sage/20 dark:bg-white/5' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="relative">
                      <MinimalIcon icon={item.icon} size={18} color={isNotifications ? "text-[var(--deep-coral)]" : undefined} title={item.tip} />
                      {isNotifications && unreadNotifications > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-accent-coral rounded-full ring-2 ring-white dark:ring-stone-dark"></span>
                      )}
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
            <button onClick={() => handleNavigation('profile')} className="flex items-center space-x-3 text-left group" title="Identify Profile">
              <div className="w-10 h-10 rounded-xl bg-accent-sage/10 dark:bg-accent-sage/20 flex items-center justify-center text-accent-sage text-xs font-black border border-accent-sage/20 group-hover:bg-accent-sage group-hover:text-white transition-all">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                 <h2 className="text-[11px] font-black text-text-sage dark:text-stone-light truncate uppercase tracking-widest">{user?.name?.split(' ')[0]}</h2>
                 <p className="text-[8px] font-black text-accent-sage/40 uppercase tracking-widest">Architect</p>
              </div>
            </button>
            <button onClick={onToggleDarkMode} className="p-2 text-text-sage/20 dark:text-stone-light/20 hover:text-accent-gold transition-colors" title="Toggle Darkness Protocol">
              <MinimalIcon icon="star" size={16} color="inherit" />
            </button>
          </div>
          <button
            onClick={onSignOut}
            className="w-full py-4 border border-secondary-sage/40 dark:border-white/10 rounded-xl text-[10px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em] hover:bg-stone-50 dark:hover:bg-white/5 transition-all shadow-sm active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-6 lg:hidden bg-white/90 dark:bg-stone-dark/90 backdrop-blur-xl border-b border-secondary-sage/20 dark:border-white/10 shrink-0 z-30">
          <button onClick={toggleSidebar} className="p-2 -ml-2 text-text-sage/60 dark:text-stone-light/40 hover:text-accent-sage transition-colors">
            <MinimalIcon icon="menu" size={24} />
          </button>
          <div className="flex flex-col items-center">
            <h2 className="text-[10px] font-header font-black uppercase tracking-[0.5em] text-accent-sage leading-none mb-1">Architect</h2>
            <p className="text-[7px] font-black uppercase text-text-sage/30 tracking-widest">Active Horizon</p>
          </div>
          <div className="w-8"></div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-10 lg:p-16">
          <div className="max-w-6xl mx-auto pb-20">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
