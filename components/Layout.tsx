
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
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeId, 
  onNavigate, 
  areas, 
  user, 
  onSignOut,
  unreadNotifications = 0,
  onOpenNotifications
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Include all visible areas, including Career Path
  const visibleAreas = (Object.values(areas) as IntentionArea[]).filter(area => area.visible);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const handleNavigation = (id: string) => {
    onNavigate(id);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const transform = user?.profilePictureTransform || { scale: 1, x: 0, y: 0 };

  return (
    <div className="flex h-screen bg-primary-sage dark:bg-[#1a1c1a] overflow-hidden transition-colors duration-300 relative">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-text-sage/40 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-[#222422] border-r border-secondary-sage dark:border-white/5
        flex flex-col shadow-xl lg:shadow-none transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:block
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Abstract Geometric Heading */}
        <div className="p-8 group cursor-default animate-in slide-in-from-left-4 duration-700">
          <div className="flex items-center mb-1">
            <div className="w-8 h-[1px] bg-accent-sage/40 mr-4 group-hover:w-12 transition-all duration-500"></div>
            <h1 className="text-base font-header uppercase leading-none tracking-[0.25em]">
              <span className="font-light text-text-sage/60 dark:text-stone-light/60">Intention</span>{' '}
              <span className="font-black bg-gradient-to-r from-accent-sage to-text-sage dark:to-stone-light bg-clip-text text-transparent">Architect</span>
            </h1>
          </div>
          <div className="ml-12">
            <div className="h-[2px] w-12 bg-accent-sage/10 rounded-full mb-2"></div>
            <p className="text-[8px] text-accent-sage/40 dark:text-stone-light/40 uppercase tracking-[0.4em] font-bold">Align Your Purpose</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-4 space-y-1 custom-scrollbar">
          <button
            type="button"
            onClick={() => handleNavigation('dashboard')}
            className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all ${
              activeId === 'dashboard'
                ? 'bg-secondary-sage/40 dark:bg-white/10 text-text-sage dark:text-white font-bold'
                : 'text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="📊" size={20} color={activeId === 'dashboard' ? 'text-accent-sage dark:text-white' : undefined} />
            <span className="text-sm font-semibold">Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('gratitude')}
            className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all ${
              activeId === 'gratitude'
                ? 'bg-secondary-sage/40 dark:bg-white/10 text-text-sage dark:text-white font-bold'
                : 'text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="🌱" size={20} color={activeId === 'gratitude' ? 'text-accent-sage dark:text-white' : undefined} />
            <span className="text-sm font-semibold">Gratitude Journal</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('future-self')}
            className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all ${
              activeId === 'future-self'
                ? 'bg-secondary-sage/40 dark:bg-white/10 text-text-sage dark:text-white font-bold'
                : 'text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="✨" size={20} color={activeId === 'future-self' ? 'text-amber-500' : 'text-amber-500/60'} />
            <span className="text-sm font-semibold">Future Self Tracker</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigation('settings')}
            className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all ${
              activeId === 'settings'
                ? 'bg-secondary-sage/40 dark:bg-white/10 text-text-sage dark:text-white font-bold'
                : 'text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5'
            }`}
          >
            <MinimalIcon icon="⚙️" size={20} color={activeId === 'settings' ? 'text-accent-sage dark:text-white' : undefined} />
            <span className="text-sm font-semibold">Area Settings</span>
          </button>
          
          <div className="mt-8 mb-2 px-3 text-[10px] font-header font-bold text-accent-sage/40 dark:text-stone-light/30 uppercase tracking-widest">
            Life Dimensions
          </div>

          {visibleAreas.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => handleNavigation(area.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all group/nav ${
                activeId === area.id
                  ? 'bg-secondary-sage/40 dark:bg-white/10 text-text-sage dark:text-white font-bold'
                  : 'text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5'
              }`}
            >
              <MinimalIcon icon={area.icon} size={20} color={activeId === area.id ? 'text-accent-sage dark:text-white' : undefined} />
              <span className="text-sm truncate font-medium group-hover/nav:translate-x-1 transition-transform">{area.title}</span>
            </button>
          ))}

          <div className="mt-4 pt-4 border-t border-secondary-sage/10">
            <button
              type="button"
              onClick={onOpenNotifications}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all text-text-sage/70 dark:text-stone-light/60 hover:bg-secondary-sage/30 dark:hover:bg-white/5`}
            >
              <div className="flex items-center space-x-3">
                <MinimalIcon icon="📔" size={20} />
                <span className="text-sm font-semibold">Notifications</span>
              </div>
              {unreadNotifications > 0 && (
                <span className="bg-accent-coral text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* Profile Section */}
        <div className="p-6 border-t border-secondary-sage dark:border-white/10 bg-primary-sage/50 dark:bg-white/5 space-y-6">
          <div className="flex items-center space-x-5 px-1">
            <button 
              type="button"
              onClick={() => handleNavigation('profile')}
              className="relative w-14 h-14 rounded-full bg-accent-sage dark:bg-stone-light overflow-hidden flex items-center justify-center text-white dark:text-text-sage font-black text-lg shadow-inner shrink-0 transition-transform hover:scale-105 active:scale-95"
            >
              {user?.profilePicture ? (
                <img 
                  src={user.profilePicture} 
                  alt="Profile" 
                  className="w-full h-full object-cover" 
                  style={{ 
                    transform: `scale(${transform.scale}) translate(${transform.x}%, ${transform.y}%)` 
                  }}
                />
              ) : (
                user?.name?.[0].toUpperCase() || 'A'
              )}
            </button>
            <div className="flex-1 min-w-0 pr-2">
              <div className="flex items-center justify-between">
                <p className="font-bold text-[15px] text-text-sage dark:text-stone-light truncate leading-tight">
                  {user?.name || 'Architect'}
                </p>
                <button 
                  type="button"
                  onClick={() => handleNavigation('profile')}
                  className="p-1.5 text-text-sage/30 hover:text-accent-sage transition-colors ml-2 shrink-0"
                >
                  <MinimalIcon icon="edit" size={16} color="inherit" />
                </button>
              </div>
              <p className="text-[9px] text-text-sage/40 dark:text-stone-light/30 uppercase font-black tracking-[0.25em] mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">MASTER MODE</p>
            </div>
          </div>
          
          <button 
            type="button"
            onClick={onSignOut}
            className="w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] text-text-sage/60 dark:text-stone-light/40 border border-secondary-sage/60 dark:border-white/10 bg-white/50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 hover:text-accent-coral hover:border-accent-coral/30 transition-all active:scale-95 shadow-sm"
          >
            SIGN OUT
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative transition-colors duration-300 flex flex-col">
        {/* Top bar for mobile */}
        <div className="lg:hidden p-4 border-b border-secondary-sage dark:border-white/10 bg-white/80 dark:bg-[#222422]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">
          <button 
            type="button"
            onClick={toggleSidebar}
            className="p-2 -ml-2 text-text-sage dark:text-stone-light hover:bg-secondary-sage dark:hover:bg-white/10 rounded-lg transition-colors"
          >
            <MinimalIcon icon="menu" size={24} />
          </button>
          <div className="flex items-center">
            <div className="w-4 h-[1px] bg-accent-sage/60 mr-2"></div>
            <span className="font-header font-black text-text-sage dark:text-stone-light uppercase text-xs tracking-widest">
              Intention <span className="text-accent-sage">Architect</span>
            </span>
          </div>
          <button 
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2"
          >
            <MinimalIcon icon="📔" size={20} />
            {unreadNotifications > 0 && (
              <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent-coral rounded-full border-2 border-white dark:border-stone-dark animate-pulse"></div>
            )}
          </button>
        </div>

        <div className="max-w-6xl mx-auto w-full p-6 md:p-12">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
