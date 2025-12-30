
import React, { useState } from 'react';
import { NotificationMessage } from '../types';
import MinimalIcon from './MinimalIcon';

interface ArchitectInboxProps {
  notifications: NotificationMessage[];
  onRead: (id: string) => void;
  onNavigate: (viewId: string) => void;
  onClose: () => void;
}

const ArchitectInbox: React.FC<ArchitectInboxProps> = ({ notifications, onRead, onNavigate, onClose }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedNotification = notifications.find(n => n.id === selectedId);

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 sm:p-12 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-text-sage/40 backdrop-blur-xl" onClick={onClose}></div>
      
      <div className="relative w-full max-w-4xl h-[85vh] bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-secondary-sage/30 overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-500">
        
        {/* Sidebar - Message List */}
        <div className="w-full md:w-80 border-r border-secondary-sage/10 flex flex-col h-full bg-primary-sage/30 dark:bg-black/10">
          <header className="p-8 border-b border-secondary-sage/10">
            <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Notifications</h3>
            <p className="text-[8px] font-black text-accent-sage/60 uppercase tracking-widest mt-1">Architectural Guide Flow</p>
          </header>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
            {notifications.length === 0 ? (
              <div className="py-12 text-center">
                 <p className="text-[10px] font-black text-text-sage/20 uppercase tracking-widest">No Active Alerts</p>
              </div>
            ) : (
              notifications.map(n => (
                <button
                  key={n.id}
                  onClick={() => { setSelectedId(n.id); onRead(n.id); }}
                  className={`w-full p-6 rounded-3xl border text-left transition-all ${
                    selectedId === n.id 
                      ? 'bg-white dark:bg-stone-dark border-accent-sage shadow-md' 
                      : 'border-transparent hover:bg-white/40 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[7px] font-black uppercase tracking-widest ${n.isRead ? 'text-text-sage/20' : 'text-accent-coral animate-pulse'}`}>
                      {n.isRead ? 'Protocol Archived' : 'New Priority'}
                    </span>
                    <span className="text-[7px] font-black text-text-sage/20 uppercase tracking-widest">
                      {new Date(n.dateSent).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h4 className={`text-[11px] font-black uppercase tracking-widest leading-tight ${n.isRead ? 'text-text-sage/60 dark:text-stone-light/40' : 'text-text-sage dark:text-stone-light'}`}>
                    {n.subject}
                  </h4>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-stone-dark relative">
           <button onClick={onClose} className="absolute top-8 right-8 p-3 text-text-sage/20 hover:text-accent-sage transition-all z-10">
              <MinimalIcon icon="close" size={24} />
           </button>

           {selectedNotification ? (
             <div className="flex-1 overflow-y-auto p-10 sm:p-20 custom-scrollbar animate-in slide-in-from-bottom-4 duration-500">
                <div className="max-w-xl mx-auto space-y-12">
                   <header className="space-y-4">
                      <div className="w-12 h-[1.5px] bg-accent-sage/30"></div>
                      <h2 className="text-2xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-tight">
                         {selectedNotification.subject}
                      </h2>
                      <div className="flex items-center space-x-3">
                         <div className="p-2 bg-accent-sage/10 rounded-lg">
                           <MinimalIcon icon="📔" size={16} color="text-accent-sage" />
                         </div>
                         <span className="text-[9px] font-black text-accent-sage/60 uppercase tracking-[0.3em]">Architectural Notification</span>
                      </div>
                   </header>

                   <div className="prose prose-sm dark:prose-invert">
                      <p className="text-base font-medium text-text-sage/70 dark:text-stone-light/60 leading-relaxed whitespace-pre-wrap">
                        {selectedNotification.body}
                      </p>
                   </div>

                   <div className="pt-12">
                      <button 
                        onClick={() => { onNavigate(selectedNotification.ctaAction); onClose(); }}
                        className="w-full sm:w-auto px-12 py-6 bg-accent-sage text-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:scale-105 active:scale-95 transition-all"
                      >
                         {selectedNotification.ctaLabel}
                      </button>
                   </div>
                </div>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-6">
                <div className="w-24 h-24 bg-primary-sage dark:bg-white/5 rounded-full flex items-center justify-center opacity-20">
                   <MinimalIcon icon="✨" size={48} />
                </div>
                <div>
                   <h3 className="text-xs font-header font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-[0.5em]">Select Notification</h3>
                   <p className="text-[9px] font-black text-accent-sage/20 uppercase tracking-widest mt-2">Accessing Secure Architecture Log...</p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ArchitectInbox;
