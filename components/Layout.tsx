
import React, { useState } from 'react';
import { IntentionArea, UserProfile, CategoryId, CareerEntity } from '../types';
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
  
  const visibleAreas = (Object.values(areas) as IntentionArea[]).filter(area => area.visible);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const handleNavigation = (id: string) => {
    onNavigate(id);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || 'A';

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-500 relative ${isDarkMode ? 'bg-[#121412]' : 'bg-[#F8F9F8]'}`}>
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-text-sage/40 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-[#1A1C1A] border-r border-secondary-sage/10 dark:border-white/5
        flex flex-col transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:block
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* LOGO AREA - REFINED PER SCREENSHOT */}
        <div className="p-10 pt-16 pb-12">
          <div className="flex flex-col items-center">
             <div className="flex items-center space-x-6 w-full px-2">
                <div className="w-12 h-[1.5px] bg-secondary-sage/60 dark:bg-accent-sage/30"></div>
                <h1 className="text-xl sm:text-2xl font-header font-black text-[#3A413A] dark:text-stone-light uppercase tracking-[0.35em] leading-[1.1]">
                   Intention<br/>Architect
                </h1>
             </div>
             <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.7em] mt-8 ml-12 self-start opacity-60">Align Your Purpose</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 pb-6 space-y-1.5 custom-scrollbar">
          <button
            type="button"
            onClick={() => handleNavigation('dashboard')}
            className={`w-full flex items-center space-x-5 px-5 py-4 rounded-[20px] transition-all group ${
              activeId === 'dashboard'
                ? 'bg-secondary-sage/20 dark:bg-white/5 text-[#3A413A] dark:text-white shadow-sm'
                : 'text-text-sage/60 dark:text-stone-light/40 hover:bg-secondary-sage/10 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="dashboard" size={20} color={activeId === 'dashboard' ? 'text-accent-sage' : 'text-accent-sage/40'} />
            <span className="text-sm font-bold tracking-tight">Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('gratitude')}
            className={`w-full flex items-center space-x-5 px-5 py-4 rounded-[20px] transition-all group ${
              activeId === 'gratitude'
                ? 'bg-secondary-sage/20 dark:bg-white/5 text-[#3A413A] dark:text-white shadow-sm'
                : 'text-text-sage/60 dark:text-stone-light/40 hover:bg-secondary-sage/10 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="gratitude" size={20} color={activeId === 'gratitude' ? 'text-accent-sage' : 'text-accent-sage/40'} />
            <span className="text-sm font-bold tracking-tight">Gratitude Journal</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('future-self')}
            className={`w-full flex items-center space-x-5 px-5 py-4 rounded-[20px] transition-all group ${
              activeId === 'future-self'
                ? 'bg-secondary-sage/20 dark:bg-white/5 text-[#3A413A] dark:text-white shadow-sm'
                : 'text-text-sage/60 dark:text-stone-light/40 hover:bg-secondary-sage/10 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="futureself" size={20} color={activeId === 'future-self' ? 'text-accent-gold' : 'text-accent-gold/40'} />
            <span className="text-sm font-bold tracking-tight">Future Self Tracker</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('settings')}
            className={`w-full flex items-center space-x-5 px-5 py-4 rounded-[20px] transition-all group ${
              activeId === 'settings'
                ? 'bg-secondary-sage/20 dark:bg-white/5 text-[#3A413A] dark:text-white shadow-sm'
                : 'text-text-sage/60 dark:text-stone-light/40 hover:bg-secondary-sage/10 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="settings" size={20} color={activeId === 'settings' ? 'text-accent-sage' : 'text-accent-sage/40'} />
            <span className="text-sm font-bold tracking-tight">Area Settings</span>
          </button>
          
          <div className="mt-10 mb-6 px-6 text-[11px] font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.4em]">
            Life Dimensions
          </div>

          {visibleAreas.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => handleNavigation(area.id)}
              className={`w-full flex items-center space-x-5 px-5 py-3.5 rounded-[20px] transition-all group/nav ${
                activeId === area.id
                  ? 'bg-secondary-sage/20 dark:bg-white/5 text-[#3A413A] dark:text-white shadow-sm'
                  : 'text-text-sage/60 dark:text-stone-light/40 hover:bg-secondary-sage/10 dark:hover:bg-white/5'
              }`}
            >
              <MinimalIcon icon={area.icon} size={20} color={activeId === area.id ? 'text-accent-sage' : 'text-accent-sage/30'} />
              <span className="text-sm font-bold tracking-tight truncate">{area.title}</span>
            </button>
          ))}

          <div className="mt-8 pt-6 border-t border-secondary-sage/10 dark:border-white/5">
            <button
              type="button"
              onClick={onOpenNotifications}
              className={`w-full flex items-center justify-between px-5 py-4 rounded-[20px] transition-all text-text-sage/60 dark:text-stone-light/60 hover:bg-secondary-sage/10 dark:hover:bg-white/5`}
            >
              <div className="flex items-center space-x-5">
                <MinimalIcon icon="notifications" size={20} color="text-accent-sage/30" />
                <span className="text-sm font-bold tracking-tight">Notifications</span>
              </div>
              {unreadNotifications > 0 && (
                <span className="bg-accent-sage text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-lg">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* User Snip */}
        <div className="p-10 border-t border-secondary-sage/10 dark:border-white/5">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-5">
              <div className="w-12 h-12 rounded-2xl bg-accent-sage/10 flex items-center justify-center text-accent-sage text-lg font-black shadow-inner border border-accent-sage/20">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                 <h2 className="text-[12px] font-black text-text-sage dark:text-stone-light truncate uppercase tracking-widest">{user?.name?.split(' ')[0]}</h2>
                 <p className="text-[9px] font-black text-accent-sage/40 dark:text-stone-light/30 uppercase tracking-[0.3em] mt-1">Master Mode</p>
              </div>
            </div>
            {/* Dark Mode Toggle */}
            <button 
              onClick={onToggleDarkMode}
              className="p-3 bg-primary-sage dark:bg-white/5 rounded-xl text-accent-sage/40 hover:text-accent-gold transition-all"
              title="Toggle Light/Dark Architecture"
            >
              <MinimalIcon icon={isDarkMode ? 'target' : 'futureself'} size={18} color="inherit" />
            </button>
          </div>
          <button
            onClick={onSignOut}
            className="w-full py-4 border border-secondary-sage/30 dark:border-white/10 rounded-[24px] text-[10px] font-black text-accent-sage/60 dark:text-stone-light/30 uppercase tracking-[0.5em] hover:bg-primary-sage dark:hover:bg-white/5 transition-all shadow-sm active:scale-95"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 flex items-center justify-between px-8 lg:hidden bg-white dark:bg-[#1A1C1A] border-b border-secondary-sage/10 dark:border-white/5 shrink-0">
          <button onClick={toggleSidebar} className="p-3 text-text-sage/60 dark:text-stone-light/40">
            <MinimalIcon icon="menu" size={24} />
          </button>
          <div className="flex items-center space-x-2 flex-1 justify-center">
            <h2 className="text-xs font-header font-black uppercase tracking-[0.6em] text-accent-sage">Blueprint</h2>
          </div>
          <button onClick={onToggleDarkMode} className="p-3 text-accent-sage/40">
             <MinimalIcon icon={isDarkMode ? 'target' : 'futureself'} size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-8 lg:p-20">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
