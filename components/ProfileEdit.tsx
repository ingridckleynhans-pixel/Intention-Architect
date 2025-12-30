
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, CoherenceWeights, ProfessionalMode } from '../types';
import MinimalIcon from './MinimalIcon';

interface ProfileEditProps {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
  onCancel: () => void;
}

const ProfileEdit: React.FC<ProfileEditProps> = ({ user, onUpdate, onCancel }) => {
  const [name, setName] = useState(user.name);
  const [dob, setDob] = useState(user.dob);
  const [pic, setPic] = useState<string | null>(user.profilePicture);
  const [scale, setScale] = useState(user.profilePictureTransform?.scale || 1);
  const [posX, setPosX] = useState(user.profilePictureTransform?.x || 0);
  const [posY, setPosY] = useState(user.profilePictureTransform?.y || 0);
  const [weights, setWeights] = useState<CoherenceWeights>(user.coherenceWeights || { protocol: 0.4, emotion: 0.4, identity: 0.2 });
  const [profMode, setProfMode] = useState<ProfessionalMode>(user.professionalMode || ProfessionalMode.SOLO_CAREER);
  
  const [activeInfo, setActiveInfo] = useState<string | null>(null);
  const [isNormalised, setIsNormalised] = useState(() => {
    const sum = weights.protocol + weights.emotion + weights.identity;
    return Math.abs(sum - 1) < 0.01;
  });
  
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: posX, y: posY });
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleWeightChange = (key: keyof CoherenceWeights, val: number) => {
    const newWeights = { ...weights, [key]: val };
    setWeights(newWeights);
    const sum = newWeights.protocol + newWeights.emotion + newWeights.identity;
    setIsNormalised(Math.abs(sum - 1) < 0.01);
  };

  const normalizeWeights = () => {
    const sum = weights.protocol + weights.emotion + weights.identity;
    if (sum === 0) return;
    setWeights({
      protocol: Number((weights.protocol / sum).toFixed(2)),
      emotion: Number((weights.emotion / sum).toFixed(2)),
      identity: Number((weights.identity / sum).toFixed(2))
    });
    setIsNormalised(true);
    // Trigger visual flash
    setActiveInfo('hud-aligned');
    setTimeout(() => setActiveInfo(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPic(reader.result as string);
        setScale(1);
        setPosX(0);
        setPosY(0);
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
    localStorage.setItem('last-known-architect', name);
    
    const sum = weights.protocol + weights.emotion + weights.identity;
    const finalWeights = sum === 0 ? { protocol: 0.4, emotion: 0.4, identity: 0.2 } : {
      protocol: weights.protocol / sum,
      emotion: weights.emotion / sum,
      identity: weights.identity / sum
    };

    onUpdate({
      ...user,
      name,
      dob,
      profilePicture: pic,
      profilePictureTransform: { scale, x: posX, y: posY },
      coherenceWeights: finalWeights,
      professionalMode: profMode
    });
  };

  const professionalModes = [
    { id: ProfessionalMode.SOLO_CAREER, title: 'SOLO CAREER', sub: 'EMPLOYED PROFESSIONAL', icon: 'suit' },
    { id: ProfessionalMode.BUSINESS_OWNER, title: 'OWNER', sub: 'SINGLE VENTURE FOCUS', icon: 'briefcase' },
    { id: ProfessionalMode.HYBRID_ARCHITECT, title: 'HYBRID', sub: 'EMPLOYED + BUSINESS', icon: 'action' },
    { id: ProfessionalMode.VENTURE_ARCHITECT, title: 'ARCHITECT', sub: 'MULTIPLE BUSINESSES', icon: 'crown' },
  ];

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-24">
      <header className="mb-12 px-4">
        <h2 className="text-3xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">Identity Architecture</h2>
        <p className="text-text-sage/40 dark:text-stone-light/40 mt-2 font-bold uppercase tracking-widest text-[10px]">Adjust your temporal and visual anchors.</p>
      </header>

      <div className="space-y-12">
        <div className="bg-white dark:bg-stone-dark rounded-[64px] border border-secondary-sage/50 dark:border-white/5 shadow-2xl p-8 sm:p-16">
          <form onSubmit={handleSubmit} className="space-y-20">
            
            {/* PORTRAIT BLOCK */}
            <section className="flex flex-col items-center">
              <div 
                ref={containerRef}
                onMouseDown={handleMouseDown}
                className={`w-52 h-52 rounded-full bg-primary-sage dark:bg-black/20 border-2 border-dashed border-accent-sage/30 flex items-center justify-center overflow-hidden transition-all shadow-inner relative group ${pic ? 'cursor-grab' : 'cursor-pointer'}`}
                onClick={() => !pic && fileInputRef.current?.click()}
              >
                {pic ? (
                  <img 
                    src={pic} 
                    draggable={false} 
                    className="w-full h-full object-cover pointer-events-none select-none" 
                    alt="Profile" 
                    style={{ transform: `scale(${scale}) translate(${posX}%, ${posY}%)` }} 
                  />
                ) : (
                  <MinimalIcon icon="✨" size={48} color="text-accent-sage/20" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Adjust Framing</span>
                </div>
              </div>
              
              <div className="mt-10 flex flex-col items-center space-y-6 w-full max-w-xs">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()} 
                  className="text-[11px] font-black uppercase tracking-[0.3em] text-accent-sage bg-accent-sage/5 px-10 py-4 rounded-full border border-accent-sage/20 hover:bg-accent-sage/10 transition-all"
                >
                  Change Portrait
                </button>
                
                {pic && (
                  <div className="w-full space-y-3">
                    <div className="flex justify-between px-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Scale Calibration</label>
                      <span className="text-[9px] font-black text-accent-sage">{Math.round(scale * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="3" 
                      step="0.01" 
                      value={scale} 
                      onChange={(e) => setScale(parseFloat(e.target.value))} 
                      className="w-full h-1.5 bg-secondary-sage/30 rounded-full appearance-none cursor-pointer accent-accent-sage"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* IDENTITY METADATA */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 dark:text-stone-light/40 ml-6">Identity Name</label>
                <input 
                  type="text" 
                  required 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-primary-sage dark:bg-black/20 border-2 border-secondary-sage/40 dark:border-white/5 rounded-[32px] px-10 py-6 text-base font-bold text-text-sage dark:text-stone-light focus:border-accent-sage/50 outline-none transition-all"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 dark:text-stone-light/40 ml-6">Temporal Anchor (Birth)</label>
                <input 
                  type="date" 
                  required 
                  value={dob} 
                  onChange={(e) => setDob(e.target.value)} 
                  className="w-full bg-primary-sage dark:bg-black/20 border-2 border-secondary-sage/40 dark:border-white/5 rounded-[32px] px-10 py-6 text-base font-bold text-text-sage dark:text-stone-light focus:border-accent-sage/50 outline-none transition-all"
                />
              </div>
            </section>

            {/* PROFESSIONAL CONFIGURATION */}
            <section className="space-y-10">
               <div className="px-2">
                  <h3 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.6em]">Professional Configuration</h3>
                  <p className="text-[10px] font-black text-accent-sage/60 uppercase tracking-widest mt-2">Define your core income architecture.</p>
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {professionalModes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setProfMode(mode.id)}
                      className={`p-10 rounded-[48px] border-2 transition-all flex flex-col items-center space-y-6 relative overflow-hidden group/card ${
                        profMode === mode.id 
                          ? 'bg-accent-coral/[0.03] border-accent-coral shadow-[0_32px_64px_rgba(226,139,133,0.15)] scale-105 z-10' 
                          : 'bg-primary-sage/40 dark:bg-white/5 border-secondary-sage/20 hover:border-accent-sage/40'
                      }`}
                    >
                       <div className={`p-6 rounded-[28px] transition-all duration-500 shadow-sm ${profMode === mode.id ? 'bg-accent-coral text-white scale-110' : 'bg-white dark:bg-stone-dark text-accent-sage group-hover/card:scale-110'}`}>
                         <MinimalIcon icon={mode.icon} size={32} color="inherit" />
                       </div>
                       <div className="text-center space-y-2">
                          <p className={`text-[12px] font-black uppercase tracking-[0.3em] ${profMode === mode.id ? 'text-accent-coral' : 'text-text-sage dark:text-stone-light'}`}>{mode.title}</p>
                          <p className="text-[9px] font-bold text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.2em]">{mode.sub}</p>
                       </div>
                       {profMode === mode.id && <div className="absolute inset-0 blueprint-grid opacity-[0.05] pointer-events-none"></div>}
                    </button>
                  ))}
               </div>
            </section>

            {/* COHERENCE CALIBRATION */}
            <section className="space-y-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-2">
                <div>
                  <h3 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.6em]">Coherence Calibration</h3>
                  <p className="text-[10px] font-black text-accent-sage/60 uppercase tracking-widest mt-2">Determine your Future Self trajectory focus.</p>
                </div>
                
                <div className="flex items-center space-x-4 relative">
                  <div className="flex flex-col items-end">
                    <button 
                      type="button" 
                      onClick={normalizeWeights}
                      className={`px-12 py-4 rounded-full text-[11px] font-black uppercase tracking-[0.4em] transition-all flex items-center space-x-3 shadow-md ${
                        isNormalised 
                          ? 'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-none ring-4 ring-emerald-500/10' 
                          : 'bg-white dark:bg-white/5 border-2 border-secondary-sage/60 text-text-sage/40 dark:text-stone-light/40 hover:border-accent-sage hover:text-accent-sage'
                      }`}
                    >
                      {isNormalised ? <MinimalIcon icon="check" size={14} color="text-white" /> : null}
                      <span>{isNormalised ? 'HUD Balanced' : 'Normalise HUD'}</span>
                    </button>
                    {!isNormalised && <span className="text-[8px] font-black text-rose-400 uppercase tracking-widest mt-2 animate-pulse">Action Required: Calibration Drift</span>}
                  </div>
                  
                  <div className="relative group/info">
                    <button 
                      type="button" 
                      onMouseEnter={() => setActiveInfo('normalise')}
                      onMouseLeave={() => setActiveInfo(null)}
                      className="p-3 bg-primary-sage dark:bg-white/5 rounded-full text-accent-sage/40 hover:text-accent-sage transition-colors border border-secondary-sage/30"
                    >
                      <MinimalIcon icon="info" size={18} color="inherit" />
                    </button>
                    {activeInfo === 'normalise' && (
                      <div className="absolute bottom-full right-0 mb-4 w-80 p-8 bg-text-sage text-white text-[11px] font-medium leading-relaxed rounded-[32px] shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-2 border border-accent-sage/20">
                        <div className="flex items-center space-x-3 mb-3">
                           <MinimalIcon icon="sparkle" size={16} color="text-accent-sage" />
                           <p className="font-black uppercase tracking-[0.2em] text-accent-sage">Mathematical Balancing</p>
                        </div>
                        Your Coherence Score is a weighted average. For the math to be accurate, the total weights must sum to exactly 100%. This button recalculates your current slider ratios to snap them to a perfect 1.0 (100%) balance while preserving your intent.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-16 px-4">
                {/* Protocol Discipline */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center relative">
                    <div className="flex items-center space-x-4">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
                      <span className="text-[12px] font-black text-text-sage/70 dark:text-stone-light/70 uppercase tracking-[0.4em]">Protocol Discipline</span>
                      <div className="relative group/pinfo">
                        <button type="button" onMouseEnter={() => setActiveInfo('protocol')} onMouseLeave={() => setActiveInfo(null)} className="text-accent-sage/40 hover:text-accent-sage transition-colors">
                          <MinimalIcon icon="info" size={14} color="inherit" />
                        </button>
                        {activeInfo === 'protocol' && (
                          <div className="absolute left-0 top-full mt-2 w-64 p-5 bg-text-sage text-white text-[9px] font-medium rounded-2xl shadow-xl z-40 border border-accent-sage/10">
                            Measures kinetic execution: Habit completion, daily commitments, and high-impact task adherence.
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-black text-text-sage/60 dark:text-stone-light/60 font-mono tracking-widest">{Math.round((weights.protocol / (weights.protocol + weights.emotion + weights.identity || 1)) * 100)}%</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.01" value={weights.protocol} onChange={(e) => handleWeightChange('protocol', parseFloat(e.target.value))} className="w-full h-2 bg-secondary-sage/30 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-emerald-500" />
                </div>

                {/* Emotional Resonance */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center relative">
                    <div className="flex items-center space-x-4">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.3)]" />
                      <span className="text-[12px] font-black text-text-sage/70 dark:text-stone-light/70 uppercase tracking-[0.4em]">Emotional Resonance</span>
                      <div className="relative group/einfo">
                        <button type="button" onMouseEnter={() => setActiveInfo('emotion')} onMouseLeave={() => setActiveInfo(null)} className="text-accent-sage/40 hover:text-accent-sage transition-colors">
                          <MinimalIcon icon="info" size={14} color="inherit" />
                        </button>
                        {activeInfo === 'emotion' && (
                          <div className="absolute left-0 top-full mt-2 w-64 p-5 bg-text-sage text-white text-[9px] font-medium rounded-2xl shadow-xl z-40 border border-accent-sage/10">
                            Measures vibrational alignment: Match between intended emotional frequency and your logged reality.
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-black text-text-sage/60 dark:text-stone-light/60 font-mono tracking-widest">{Math.round((weights.emotion / (weights.protocol + weights.emotion + weights.identity || 1)) * 100)}%</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.01" value={weights.emotion} onChange={(e) => handleWeightChange('emotion', parseFloat(e.target.value))} className="w-full h-2 bg-secondary-sage/30 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-amber-500" />
                </div>

                {/* Identity Archetype */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center relative">
                    <div className="flex items-center space-x-4">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                      <span className="text-[12px] font-black text-text-sage/70 dark:text-stone-light/70 uppercase tracking-[0.4em]">Identity Archetype</span>
                      <div className="relative group/iinfo">
                        <button type="button" onMouseEnter={() => setActiveInfo('identity')} onMouseLeave={() => setActiveInfo(null)} className="text-accent-sage/40 hover:text-accent-sage transition-colors">
                          <MinimalIcon icon="info" size={14} color="inherit" />
                        </button>
                        {activeInfo === 'identity' && (
                          <div className="absolute left-0 top-full mt-2 w-64 p-5 bg-text-sage text-white text-[9px] font-medium rounded-2xl shadow-xl z-40 border border-accent-sage/10">
                            Linguistic shift analysis: AI detects the evolution of your self-talk from scarcity into abundance.
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-black text-text-sage/60 dark:text-stone-light/60 font-mono tracking-widest">{Math.round((weights.identity / (weights.protocol + weights.emotion + weights.identity || 1)) * 100)}%</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.01" value={weights.identity} onChange={(e) => handleWeightChange('identity', parseFloat(e.target.value))} className="w-full h-2 bg-secondary-sage/30 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-indigo-500" />
                </div>
              </div>
            </section>

            {/* ACTION FOOTER */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-12 border-t border-secondary-sage/10">
              <button type="button" onClick={onCancel} className="w-full sm:w-auto px-12 py-5 text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 dark:text-stone-light/30 hover:text-rose-500 transition-all">Discard Changes</button>
              <button type="submit" className="w-full sm:w-auto px-16 py-7 bg-text-sage dark:bg-stone-light text-white dark:text-text-sage rounded-[32px] text-[12px] font-black uppercase tracking-[0.5em] shadow-[0_32px_64px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all">Verify & Re-Anchor Profile</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileEdit;
