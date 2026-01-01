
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
      <div className="absolute inset-0 bg-stone-dark/60 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative w-full max-w-4xl h-[85vh] bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-secondary-sage/30 overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95">
        <div className="w-full md:w-80 border-r border-secondary-sage/10 flex flex-col h-full bg-primary-sage/30 dark:bg-black/10">
          <header className="p-8 border-b border-secondary-sage/10">
            <h3 className="text-xs font-header font-black uppercase tracking-[0.4em]">Notifications</h3>
            <p className="text-[8px] font-black text-accent-sage/60 uppercase tracking-widest mt-1">Guide Flow</p>
          </header>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {notifications.length === 0 ? <p className="py-12 text-center text-[10px] font-black opacity-20 uppercase">No Alerts</p> :
              notifications.map(n => (
                <button key={n.id} onClick={() => { setSelectedId(n.id); onRead(n.id); }} className={`w-full p-6 rounded-3xl border text-left transition-all ${selectedId === n.id ? 'bg-white dark:bg-stone-dark border-accent-sage shadow-md' : 'border-transparent hover:bg-white/40'}`}>
                  <span className={`text-[7px] font-black uppercase tracking-widest ${n.isRead ? 'opacity-20' : 'text-accent-coral animate-pulse'}`}>{n.isRead ? 'Archived' : 'Priority'}</span>
                  <h4 className={`text-[11px] font-black uppercase tracking-widest mt-2 ${n.isRead ? 'opacity-40' : ''}`}>{n.subject}</h4>
                </button>
              ))
            }
          </div>
        </div>
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-stone-dark relative">
           <button onClick={onClose} className="absolute top-8 right-8 p-3 opacity-20 hover:opacity-100 transition-all z-10"><MinimalIcon icon="close" size={24} /></button>
           {selectedNotification ? (
             <div className="flex-1 overflow-y-auto p-10 sm:p-20 animate-in slide-in-from-bottom-4">
                <div className="max-w-xl mx-auto space-y-12">
                   <header className="space-y-4">
                      <div className="w-12 h-[1.5px] bg-accent-sage/30"></div>
                      <h2 className="text-2xl font-header font-black uppercase tracking-tight">{selectedNotification.subject}</h2>
                      <div className="flex items-center space-x-3">
                         <div className="p-2 bg-accent-sage/10 rounded-lg"><MinimalIcon icon="book" size={16} /></div>
                         <span className="text-[9px] font-black text-accent-sage/60 uppercase tracking-[0.3em]">Notification</span>
                      </div>
                   </header>
                   <p className="text-base font-medium opacity-70 leading-relaxed whitespace-pre-wrap">{selectedNotification.body}</p>
                   <button onClick={() => { onNavigate(selectedNotification.ctaAction); onClose(); }} className="px-12 py-6 bg-accent-sage text-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:scale-105 transition-all">{selectedNotification.ctaLabel}</button>
                </div>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-20 text-center opacity-20">
                <MinimalIcon icon="star" size={48} /><p className="text-[9px] font-black uppercase tracking-widest mt-6">Select Transmission</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ArchitectInbox;
