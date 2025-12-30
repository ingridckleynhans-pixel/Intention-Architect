
import React, { useState } from 'react';
import { IntentionArea } from '../types';
import MinimalIcon from './MinimalIcon';

interface AreaSettingsProps {
  areas: Record<string, IntentionArea>;
  onUpdateArea: (id: string, updates: Partial<IntentionArea>) => void;
  onAddArea: (title: string, icon: string) => void;
  onDeleteArea: (id: string) => void;
}

const AreaSettings: React.FC<AreaSettingsProps> = ({ areas, onUpdateArea, onAddArea, onDeleteArea }) => {
  const [newTitle, setNewTitle] = useState('');
  const [newIcon, setNewIcon] = useState('✨');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddArea(newTitle.trim(), newIcon);
    setNewTitle('');
    setNewIcon('✨');
  };

  const startEditing = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditValue(currentTitle);
  };

  const saveEdit = (id: string) => {
    if (!editValue.trim()) return;
    onUpdateArea(id, { title: editValue.trim() });
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') {
      saveEdit(id);
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      <header>
        <h2 className="text-3xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Focus Architect</h2>
        <p className="text-text-sage/60 dark:text-stone-light/40 mt-2 font-medium">Define and rename the dimensions of your growth.</p>
      </header>

      {/* New Area Form */}
      <div className="bg-secondary-sage/30 dark:bg-stone-dark/40 p-10 rounded-[40px] border border-accent-sage/10 shadow-sm transition-all">
        <h3 className="text-[10px] font-header font-black text-text-sage/40 dark:text-stone-light/30 mb-8 flex items-center uppercase tracking-[0.4em]">
          <MinimalIcon icon="⚙️" size={18} className="mr-3" /> Initialize New Focus Dimension
        </h3>
        <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 space-y-3">
            <label className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest ml-4">Dimension Label</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Venture Alpha, Legacy Estate..."
              className="w-full bg-white dark:bg-stone-dark border border-accent-sage/10 rounded-3xl p-5 text-text-sage dark:text-stone-light font-bold focus:ring-2 focus:ring-accent-sage/20 outline-none shadow-inner"
            />
          </div>
          <div className="w-full md:w-32 space-y-3">
            <label className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest ml-4">Symbol</label>
            <input
              type="text"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              className="w-full bg-white dark:bg-stone-dark border border-accent-sage/10 rounded-3xl p-5 text-center text-xl focus:ring-2 focus:ring-accent-sage/20 outline-none shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="md:self-end bg-accent-sage dark:bg-stone-light dark:text-text-sage hover:scale-105 active:scale-95 text-white px-10 py-5 rounded-[24px] shadow-xl shadow-accent-sage/10 transition-all font-black disabled:opacity-50 uppercase tracking-[0.2em] text-[10px]"
          >
            Add Dimension
          </button>
        </form>
      </div>

      {/* Areas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {(Object.values(areas) as IntentionArea[]).map((area) => (
          <div key={area.id} className={`group relative p-8 rounded-[40px] border transition-all duration-500 ${area.visible ? 'bg-white dark:bg-stone-dark border-secondary-sage/50 dark:border-accent-sage/20 shadow-sm hover:shadow-2xl' : 'bg-primary-sage/50 dark:bg-stone-dark/20 border-transparent opacity-40'}`}>
            <div className="flex items-center justify-between mb-8">
              <div className="p-4 bg-secondary-sage/20 dark:bg-stone-light/5 rounded-2xl">
                <MinimalIcon icon={area.icon} size={28} />
              </div>
              <div className="flex items-center space-x-3">
                 <span className="text-[8px] font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-widest">{area.visible ? 'Active' : 'Dormant'}</span>
                 <button
                   onClick={() => onUpdateArea(area.id, { visible: !area.visible })}
                   className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${area.visible ? 'bg-accent-sage' : 'bg-secondary-sage'}`}
                 >
                   <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${area.visible ? 'translate-x-6' : 'translate-x-1'}`} />
                 </button>
              </div>
            </div>

            <div className="space-y-6">
              {editingId === area.id ? (
                <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, area.id)}
                      className="flex-1 bg-primary-sage dark:bg-black/20 border border-accent-sage rounded-2xl px-5 py-3 text-sm font-black focus:ring-4 focus:ring-accent-sage/10 outline-none text-text-sage dark:text-stone-light"
                      autoFocus
                    />
                    <button 
                      onClick={() => saveEdit(area.id)} 
                      className="p-3 bg-accent-sage text-white rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent-sage/20"
                      title="Save Label"
                    >
                      <MinimalIcon icon="check" size={16} color="text-white" />
                    </button>
                    <button 
                      onClick={cancelEdit} 
                      className="p-3 bg-secondary-sage/40 text-text-sage/40 rounded-2xl hover:bg-rose-50 hover:text-rose-500 transition-all"
                      title="Cancel"
                    >
                      <MinimalIcon icon="x" size={16} color="inherit" />
                    </button>
                  </div>
                  <p className="text-[8px] font-bold text-accent-sage uppercase tracking-widest ml-1">Press Enter to save architectural label</p>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-header font-black text-lg text-text-sage dark:text-stone-light truncate leading-none mb-1">{area.title}</h4>
                    <p className="text-[9px] font-bold text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.2em]">{area.items.length} Intentions Mapped</p>
                  </div>
                  <button
                    onClick={() => startEditing(area.id, area.title)}
                    className="ml-4 p-3 text-text-sage/20 hover:text-accent-sage hover:bg-accent-sage/5 rounded-2xl transition-all"
                    title="Rename Dimension"
                  >
                    <MinimalIcon icon="edit" size={18} />
                  </button>
                </div>
              )}
              
              <div className="pt-6 border-t border-secondary-sage/10 flex items-center justify-between">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-text-sage/10 dark:text-stone-light/10">ID: {area.id.slice(0, 8)}</span>
                {area.isCustom && (
                  <button
                    onClick={() => onDeleteArea(area.id)}
                    className="text-[9px] font-black uppercase tracking-widest text-rose-300 hover:text-rose-600 transition-colors px-3 py-1 hover:bg-rose-50 rounded-lg"
                  >
                    Delete Dimension
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AreaSettings;
