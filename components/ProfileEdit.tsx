
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, CoherenceWeights, ProfessionalMode, IntentionArea } from '../types';
import MinimalIcon from './MinimalIcon';
import { useAppStore } from '../store';
import BackupPanel from './BackupPanel';

interface ProfileEditProps {
  onNavigate: (view: string) => void;
}

const ProfileEdit: React.FC<ProfileEditProps> = ({ onNavigate }) => {
  const store = useAppStore();
  const user = store.user;

  const [name, setName] = useState(user?.name || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [pic, setPic] = useState<string | null>(user?.profilePicture || null);
  const [scale, setScale] = useState(user?.profilePictureTransform?.scale || 1);
  const [posX, setPosX] = useState(user?.profilePictureTransform?.x || 0);
  const [posY, setPosY] = useState(user?.profilePictureTransform?.y || 0);
  const [weights, setWeights] = useState<CoherenceWeights>(user?.coherenceWeights || { protocol: 0.33, emotion: 0.33, identity: 0.34 });
  const [profMode, setProfMode] = useState<ProfessionalMode>(user?.professionalMode || ProfessionalMode.SOLO_CAREER);
  const [tempAreas, setTempAreas] = useState<Record<string, IntentionArea>>({ ...store.areas });
  const [newDimensionTitle, setNewDimensionTitle] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: posX, y: posY });
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBalanced = weights.protocol === 0.33 && weights.emotion === 0.33 && weights.identity === 0.34;
  const sum = weights.protocol + weights.emotion + weights.identity;

  const handleWeightChange = (key: keyof CoherenceWeights, val: number) => {
    setWeights(prev => ({ ...prev, [key]: val }));
  };

  const normalizeWeights = () => {
    setWeights({ protocol: 0.33, emotion: 0.33, identity: 0.34 });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPic(reader.result as string);
        setScale(1); setPosX(0); setPosY(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!pic) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    startPos.current = { x: posX, y: posY };
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const deltaX = e.clientX - dragStart.current.x;
      const deltaY = e.clientY - dragStart.current.y;
      const rect = containerRef.current.getBoundingClientRect();
      setPosX(Math.max(-150, Math.min(150, startPos.current.x + (deltaX / rect.width) * 100)));
      setPosY(Math.max(-150, Math.min(150, startPos.current.y + (deltaY / rect.height) * 100)));
    };
    const handleMouseUp = () => setIsDragging(false);
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      store.handleUpdateProfile({
        ...user,
        name, dob,
        profilePicture: pic,
        profilePictureTransform: { scale, x: posX, y: posY },
        coherenceWeights: weights,
        professionalMode: profMode
      });

      // Update areas visibility
      (Object.values(tempAreas) as IntentionArea[]).forEach(area => {
        store.updateArea({ ...area });
      });

      onNavigate('dashboard');
    }
  };

  const professionalModes = [
    { id: ProfessionalMode.SOLO_CAREER, title: 'SOLO CAREER', sub: 'EMPLOYED', icon: 'gratitude', tip: 'Career Focused' },
    { id: ProfessionalMode.BUSINESS_OWNER, title: 'OWNER', sub: 'SINGLE VENTURE', icon: 'career', tip: 'Commercial Lead' },
    { id: ProfessionalMode.HYBRID_ARCHITECT, title: 'HYBRID', sub: 'CAREER + VENTURE', icon: 'bolt', tip: 'Multi-Stream' },
    { id: ProfessionalMode.VENTURE_ARCHITECT, title: 'ARCHITECT', sub: 'MULTI-VENTURE', icon: 'target', tip: 'Empire Builder' },
  ];

  const getWeightPercentage = (val: number) => Math.round((val / (sum || 1)) * 100);

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-500 pb-32 pt-8">
      <div className="mb-12 px-4">
        <h2 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Identity Architecture</h2>
        <p className="text-[10px] font-bold text-accent-sage/40 dark:text-stone-light/40 uppercase tracking-[0.2em] mt-1">Refine your core identity and temporal anchors.</p>
      </div>

      <div className="bg-white dark:bg-stone-dark rounded-[64px] shadow-2xl border border-secondary-sage/40 dark:border-white/5 p-12 sm:p-20 relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
        <form onSubmit={handleSubmit} className="space-y-20 relative z-10">

          {/* Portrait Selection */}
          <section className="flex flex-col items-center">
            <div
              ref={containerRef}
              onMouseDown={handleMouseDown}
              title="Drag to position portrait"
              className="w-48 h-48 rounded-full border-2 border-dashed border-secondary-sage/60 flex items-center justify-center overflow-hidden relative cursor-pointer group"
              onClick={() => !pic && fileInputRef.current?.click()}
            >
              {pic ? (
                <img
                  src={pic}
                  draggable={false}
                  className="w-full h-full object-cover select-none"
                  style={{ transform: `scale(${scale}) translate(${posX}%, ${posY}%)` }}
                />
              ) : (
                <div className="opacity-40 group-hover:opacity-100 transition-opacity">
                  <MinimalIcon icon="star" size={48} color="text-secondary-sage" title="Identity portrait placeholder" />
                </div>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-8 px-10 py-3 rounded-full border-2 border-secondary-sage/40 text-[10px] font-black uppercase tracking-[0.2em] text-accent-sage/60 hover:bg-primary-sage hover:border-accent-sage transition-all"
            >
              Update Portrait
            </button>
          </section>

          {/* Identity Info */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-10">
            <div className="space-y-3">
              <label className="text-[9px] font-black text-accent-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em] ml-6 flex items-center gap-2">
                Identity Name
                <MinimalIcon icon="info" size={10} color="text-accent-sage/40" title="Your core manifestation identifier." />
              </label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-primary-sage/50 dark:bg-black/20 border-2 border-transparent focus:border-accent-sage/40 rounded-[28px] px-8 py-5 text-sm font-bold text-text-sage dark:text-stone-light outline-none transition-all shadow-inner"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[9px] font-black text-accent-sage/30 dark:text-stone-light/30 uppercase tracking-[0.3em] ml-6 flex items-center gap-2">
                Temporal Anchor
                <MinimalIcon icon="info" size={10} color="text-accent-sage/40" title="Date of initialization (Birth)." />
              </label>
              <input
                type="date" value={dob} onChange={e => setDob(e.target.value)}
                className="w-full bg-primary-sage/50 dark:bg-black/20 border-2 border-transparent focus:border-accent-sage/40 rounded-[28px] px-8 py-5 text-sm font-bold text-text-sage dark:text-stone-light outline-none transition-all shadow-inner"
              />
            </div>
          </section>

          {/* Professional Configuration */}
          <section className="space-y-10">
            <div className="px-2">
              <h3 className="text-[12px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.3em] flex items-center gap-3">
                Professional Configuration
                <MinimalIcon icon="info" size={12} color="text-accent-sage/40" title="Define the scope of your professional income architecture." />
              </h3>
              <p className="text-[9px] font-bold text-accent-sage/40 dark:text-stone-light/40 uppercase tracking-[0.1em] mt-1 ml-1">Define your income framework.</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {professionalModes.map((mode) => {
                const isActive = profMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setProfMode(mode.id)}
                    className={`p-10 rounded-[40px] border-2 transition-all flex flex-col items-center justify-center space-y-6 relative overflow-hidden ${isActive
                      ? 'bg-white dark:bg-stone-dark border-accent-sage shadow-2xl scale-105'
                      : 'bg-white dark:bg-stone-dark border-secondary-sage/10 hover:border-accent-sage/40 opacity-40 grayscale hover:grayscale-0 hover:opacity-100'
                      }`}
                  >
                    <div className={`p-4 rounded-3xl ${isActive ? 'bg-accent-sage text-white' : 'bg-primary-sage dark:bg-white/5 text-accent-sage/20'}`}>
                      <MinimalIcon icon={mode.icon} size={32} color="inherit" title={mode.tip} />
                    </div>
                    <div className="text-center">
                      <p className={`text-[11px] font-black uppercase tracking-widest leading-none ${isActive ? 'text-accent-sage' : 'text-text-sage'}`}>{mode.title}</p>
                      <p className="text-[8px] font-bold text-accent-sage/20 uppercase tracking-tight mt-2">{mode.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Dimension Architect */}
          <section className="space-y-10">
            <div className="px-2">
              <h3 className="text-[12px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.3em] flex items-center gap-3">
                Dimension Architect
                <MinimalIcon icon="info" size={12} color="text-accent-sage/40" title="Activate or deactivate life dimensions. Deactivated dimensions are excluded from coherence calculations." />
              </h3>
              <p className="text-[9px] font-bold text-accent-sage/40 dark:text-stone-light/40 uppercase tracking-[0.1em] mt-1 ml-1">Manage your identity pillars.</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {(Object.values(tempAreas) as IntentionArea[]).map((area) => (
                <div key={area.id} className="relative group/area">
                  <button
                    type="button"
                    onClick={() => setTempAreas(prev => ({
                      ...prev,
                      [area.id]: { ...prev[area.id], visible: !prev[area.id].visible }
                    }))}
                    className={`w-full p-6 rounded-[32px] border-2 transition-all flex items-center space-x-5 ${area.visible
                      ? 'bg-primary-sage/10 border-accent-sage/40'
                      : 'bg-white border-secondary-sage/5 opacity-40 grayscale'}`}
                  >
                    <div className={`p-3 rounded-2xl ${area.visible ? 'bg-accent-sage text-white' : 'bg-secondary-sage/10 text-text-sage/20'}`}>
                      <MinimalIcon icon={area.icon} size={20} color="inherit" />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${area.visible ? 'text-text-sage' : 'text-text-sage/20'}`}>{area.title}</span>
                  </button>
                  {area.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        store.deleteArea(area.id);
                        const { [area.id]: _, ...rest } = tempAreas;
                        setTempAreas(rest);
                      }}
                      className="absolute -top-2 -right-2 p-2 bg-rose-500 text-white rounded-full opacity-0 group-hover/area:opacity-100 transition-opacity shadow-lg"
                    >
                      <MinimalIcon icon="close" size={10} />
                    </button>
                  )}
                </div>
              ))}

              {/* Add Custom Area */}
              <div className="flex items-center gap-3 p-4 bg-primary-sage/5 rounded-[32px] border-2 border-dashed border-secondary-sage/20 focus-within:border-accent-gold transition-all col-span-2">
                <input
                  value={newDimensionTitle}
                  onChange={e => setNewDimensionTitle(e.target.value)}
                  placeholder="NEW DIMENSION..."
                  className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest flex-1 px-4 text-text-sage"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newDimensionTitle.trim()) {
                      store.addArea(newDimensionTitle, 'star');
                      setNewDimensionTitle('');
                      // Wait for store update or manually sync
                      setTimeout(() => setTempAreas({ ...store.areas }), 50);
                    }
                  }}
                  className="p-3 bg-accent-gold text-white rounded-2xl"
                >
                  <MinimalIcon icon="plus" size={16} />
                </button>
              </div>
            </div>
          </section>

          {/* Coherence Calibration */}
          <section className="space-y-12">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-2">
              <div className="flex flex-col">
                <h3 className="text-[12px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.3em] flex items-center gap-3">
                  Coherence Calibration
                  <MinimalIcon icon="info" size={12} color="text-accent-sage/40" title="Balance the mathematical weight of your alignment pillars." />
                </h3>
                <p className="text-[9px] font-bold text-accent-sage/40 dark:text-stone-light/40 uppercase tracking-[0.1em] mt-1">Adjust pillar weighting.</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={normalizeWeights}
                  className={`px-10 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.3em] flex items-center space-x-4 transition-all duration-500 ${isBalanced
                    ? 'bg-accent-sage text-white shadow-[0_0_25px_rgba(136,150,137,0.4)] scale-105'
                    : 'bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 text-accent-sage hover:bg-secondary-sage/20'
                    }`}
                >
                  <MinimalIcon icon="check" size={14} color={isBalanced ? "text-white" : "inherit"} />
                  <span>{isBalanced ? 'RECALIBRATED' : 'HUB BALANCED'}</span>
                </button>
                <div className="p-2.5 bg-primary-sage dark:bg-white/5 rounded-full text-accent-sage/20" title="System info: HUB balance is the recommended standard for stable growth."><MinimalIcon icon="info" size={16} /></div>
              </div>
            </div>

            <div className="space-y-20 px-4">
              {/* Protocol Discipline */}
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="w-3 h-3 rounded-full bg-accent-sage" />
                    <span className="text-[11px] font-black text-accent-sage/60 dark:text-stone-light/70 uppercase tracking-[0.4em]">Protocol Discipline</span>
                    <MinimalIcon icon="info" size={12} color="text-accent-sage/20" title="The weight of kinetic habit execution in your coherence score." />
                  </div>
                  <span className="text-[11px] font-black text-accent-sage/40">{getWeightPercentage(weights.protocol)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.01" value={weights.protocol}
                  onChange={e => handleWeightChange('protocol', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-secondary-sage/30 rounded-full appearance-none cursor-pointer accent-accent-sage"
                />
              </div>

              {/* Emotional Resonance */}
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="w-3 h-3 rounded-full bg-accent-sage opacity-60" />
                    <span className="text-[11px] font-black text-accent-sage/60 dark:text-stone-light/70 uppercase tracking-[0.4em]">Emotional Resonance</span>
                    <MinimalIcon icon="info" size={12} color="text-accent-sage/20" title="The weight of internal feeling states in your coherence score." />
                  </div>
                  <span className="text-[11px] font-black text-accent-sage/40">{getWeightPercentage(weights.emotion)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.01" value={weights.emotion}
                  onChange={e => handleWeightChange('emotion', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-secondary-sage/30 rounded-full appearance-none cursor-pointer accent-accent-sage"
                />
              </div>

              {/* Identity Archetype */}
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="w-3 h-3 rounded-full bg-accent-sage opacity-30" />
                    <span className="text-[11px] font-black text-accent-sage/60 dark:text-stone-light/70 uppercase tracking-[0.4em]">Identity Archetype</span>
                    <MinimalIcon icon="info" size={12} color="text-accent-sage/20" title="The weight of Future Self language and mindset in your coherence score." />
                  </div>
                  <span className="text-[11px] font-black text-accent-sage/40">{getWeightPercentage(weights.identity)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.01" value={weights.identity}
                  onChange={e => handleWeightChange('identity', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-secondary-sage/30 rounded-full appearance-none cursor-pointer accent-accent-sage"
                />
              </div>
            </div>
          </section>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between pt-20 border-t border-secondary-sage/10">
            <button type="button" onClick={() => onNavigate('dashboard')} className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage/30 hover:text-rose-400 transition-colors">Discard Refinements</button>
            <button
              type="submit"
              className="px-28 py-9 bg-text-sage dark:bg-stone-light dark:text-text-sage text-white rounded-[32px] text-[13px] font-black uppercase tracking-[0.4em] shadow-[0_32px_64px_rgba(0,0,0,0.2)] hover:bg-accent-sage transition-all"
            >
              Verify & Re-Anchor Profile
            </button>
          </div>
        </form>
        <div className="mt-16">
          <BackupPanel />
        </div>
      </div>
    </div>
  );
};

export default ProfileEdit;
