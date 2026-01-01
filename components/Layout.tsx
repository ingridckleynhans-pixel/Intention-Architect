
import React, { useState } from 'react';
import { IntentionArea, UserProfile, CategoryId } from '../types';
import MinimalIcon from './MinimalIcon';

interface LayoutProps {
  children: React.ReactNode;
  activeId: string;
  onNavigate: (id: string) => void;
  areas: Record<string, IntentionArea>;
  user: UserProfile | null;
  onSignOut: () => void;
  unreadNotifications?: number;
  onOpenNotifications?: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const ICON_COLOR_MAP: Record<string, string> = {
  'dashboard': 'text-accent-sage',
  'gratitude': 'text-accent-sage',
  'futureself': 'text-accent-gold', 
  'settings': 'text-accent-sage',
  'notifications': 'text-accent-coral',
  'profile': 'text-accent-sage',
  'immediate': 'text-accent-sage',
  'health': 'text-accent-sage',
  'relationships': 'text-accent-sage',
  'friendship': 'text-accent-sage',
  'parenting': 'text-accent-sage',
  'career': 'text-accent-sage',
  'spiritual': 'text-accent-gold',
  'environment': 'text-accent-sage',
  'financial': 'text-accent-sage',
  'fun': 'text-accent-sage'
};

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeId, 
  onNavigate, 
  areas, 
  user, 
  onSignOut,
  unreadNotifications = 0,
  onOpenNotifications,
  isDarkMode,
  onToggleDarkMode
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Refined Hierarchy Rule: Only show 'Core Dimensions'. Hide sub-components like Business entities.
  const visibleAreas = (Object.values(areas) as IntentionArea[]).filter(area => 
    area.visible && 
    !area.id.toLowerCase().includes('business') && 
    !area.id.toLowerCase().includes('custom-')
  );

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
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', tip: 'Overview' },
    { id: 'gratitude', label: 'Gratitude Vault', icon: 'gratitude', tip: 'Abundance' },
    { id: 'future-self', label: 'Future Self Tracker', icon: 'futureself', tip: 'Identity Architecture' }
  ];

  const foundationNavItems = [
    { id: 'notifications', label: 'Notifications', icon: 'info', tip: 'Priority Alerts' },
    { id: 'profile', label: 'Identity Profile', icon: 'bolt', tip: 'Core Alignment' },
    { id: 'settings', label: 'Area Settings', icon: 'settings', tip: 'Dimension Config' }
  ];

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-500 relative ${isDarkMode ? 'bg-stone-dark' : 'bg-primary-sage'}`}>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-text-sage/40 backdrop-blur-md z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white dark:bg-[#1A1C1A] border-r border-secondary-sage/20 dark:border-white/5
        flex flex-col transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
        lg:translate-x-0 lg:static lg:block
        ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="relative flex-shrink-0 pt-16 sm:pt-24 lg:pt-32 px-8 pb-10">
           <div className="flex flex-col items-start relative pl-6">
              <div className="absolute left-[-20px] top-[14px] w-12 h-[1.5px] bg-accent-sage/40"></div>
              <h1 className="text-2xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.05em] leading-[0.9]">
                 Intention<br/>Architect
              </h1>
              <p className="text-[9px] font-black text-accent-sage/60 uppercase tracking-[0.6em] mt-6">
                Blueprint for Growth
              </p>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 custom-scrollbar space-y-10 pb-6">
          <nav className="space-y-1">
            {strategicNavItems.map((item) => {
              const isActive = activeId === item.id;
              const isVisionary = item.id === 'future-self';
              const iconColor = isVisionary ? 'text-accent-gold' : ICON_COLOR_MAP[item.id] || 'text-accent-sage';
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  title={item.tip}
                  className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all duration-300 group ${
                    isActive ? 'bg-primary-sage dark:bg-white/5 border border-secondary-sage/30 shadow-sm' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className={isVisionary ? 'animate-gold-glow p-0.5 rounded-md' : ''}>
                      <MinimalIcon icon={item.icon} size={18} color={iconColor} title={item.tip} />
                    </div>
                    <span className={`text-[12px] font-bold tracking-tight truncate ${isActive ? 'text-text-sage' : 'text-text-sage/40 group-hover:text-text-sage'}`}>
                      {item.label}
                    </span>
                  </div>
                  <div className="opacity-20 group-hover:opacity-60 transition-opacity">
                    <MinimalIcon icon="info" size={10} color="text-accent-sage/40" title={item.tip} />
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="space-y-4">
            <div className="px-5 text-[10px] font-black text-accent-sage/40 uppercase tracking-[0.5em]">Dimensions</div>
            <nav className="space-y-1">
              {visibleAreas.map((area) => {
                const isActive = activeId === area.id;
                const isSpiritual = area.id === CategoryId.SPIRITUAL;
                return (
                  <button
                    key={area.id}
                    onClick={() => handleNavigation(area.id)}
                    title={area.title}
                    className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl transition-all duration-300 group ${
                      isActive ? 'bg-accent-sage/10 dark:bg-white/5 border border-accent-sage/20' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center space-x-4 min-w-0">
                      <MinimalIcon 
                        icon={area.icon} 
                        size={18} 
                        color={isSpiritual ? 'text-accent-gold' : 'text-accent-sage'} 
                        title={`Manifestation dimension: ${area.title}`} 
                      />
                      <span className={`text-[12px] font-bold truncate ${isActive ? 'text-text-sage' : 'text-text-sage/40 group-hover:text-text-sage'}`}>
                        {area.title}
                      </span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-40 transition-opacity">
                      <MinimalIcon icon="info" size={10} color="text-accent-sage/40" title="Dimension details" />
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-secondary-sage/20 dark:border-white/5 bg-white dark:bg-[#1A1C1A]">
           <nav className="space-y-1">
            {foundationNavItems.map((item) => {
              const isNotifications = item.id === 'notifications';
              const isActive = activeId === item.id;
              const iconColor = isNotifications ? 'text-accent-coral' : ICON_COLOR_MAP[item.id];
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  title={item.tip}
                  className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl transition-all duration-300 group ${
                    isActive ? 'bg-secondary-sage/20 dark:bg-white/5' : 'hover:bg-stone-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="relative">
                      <MinimalIcon icon={item.icon} size={18} color={iconColor} title={item.tip} />
                      {isNotifications && unreadNotifications > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-accent-coral rounded-full ring-2 ring-white dark:ring-[#1A1C1A]"></span>
                      )}
                    </div>
                    <span className={`text-[12px] font-bold tracking-tight truncate ${isActive ? 'text-text-sage' : 'text-text-sage/40 group-hover:text-text-sage'}`}>
                      {item.label}
                    </span>
                  </div>
                  <div className="opacity-20 group-hover:opacity-60 transition-opacity">
                    <MinimalIcon icon="info" size={10} color="text-accent-sage/40" title={item.tip} />
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-8 border-t border-secondary-sage/20 dark:border-white/5 bg-white dark:bg-[#1A1C1A]">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => handleNavigation('profile')} className="flex items-center space-x-3 text-left group" title="Identity Architecture">
              <div className="w-10 h-10 rounded-xl bg-accent-sage/10 flex items-center justify-center text-accent-sage text-xs font-black border border-accent-sage/20 group-hover:bg-accent-sage group-hover:text-white transition-all">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                 <h2 className="text-[11px] font-black text-text-sage dark:text-stone-light truncate uppercase tracking-widest">{user?.name?.split(' ')[0]}</h2>
                 <p className="text-[8px] font-black text-accent-sage/40 uppercase tracking-widest">Architect</p>
              </div>
            </button>
            <button onClick={onToggleDarkMode} className="p-2 text-accent-sage/30 hover:text-accent-gold transition-colors" title="Toggle Appearance Shell">
              <MinimalIcon icon="star" size={16} color="inherit" />
            </button>
          </div>
          <button
            onClick={onSignOut}
            className="w-full py-3.5 border border-secondary-sage/40 dark:border-white/10 rounded-xl text-[10px] font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.4em] hover:bg-stone-50 dark:hover:bg-white/5 transition-all shadow-sm active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-6 lg:hidden bg-white/90 dark:bg-[#1A1C1A]/90 backdrop-blur-xl border-b border-secondary-sage/20 dark:border-white/5 shrink-0 z-30">
          <button onClick={toggleSidebar} className="p-2 -ml-2 text-text-sage/60 dark:text-stone-light/40 hover:text-accent-sage transition-colors" title="Toggle Sidebar">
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
