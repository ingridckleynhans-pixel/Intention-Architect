
import React, { useState, useEffect, useRef } from 'react';
import { PERSONA_DATA } from '../constants';
import MinimalIcon from './MinimalIcon';

interface VoiceCalibrationProps {
  onConfirm: () => void;
}

const VoiceCalibration: React.FC<VoiceCalibrationProps> = ({ onConfirm }) => {
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  const findBestVoiceForPersona = (persona: typeof PERSONA_DATA[0]) => {
    const voices = synthRef.current.getVoices();
    const { keywords, lang } = persona.vocal_profile;
    
    let filtered = voices.filter(v => 
      keywords.some(k => v.name.toLowerCase().includes(k.toLowerCase())) || 
      v.name.toLowerCase().includes('neural') || 
      v.name.toLowerCase().includes('natural')
    );

    // Filter by language if possible
    const langFiltered = filtered.filter(v => v.lang.startsWith(lang));
    if (langFiltered.length > 0) return langFiltered[0];

    return filtered[0] || voices.find(v => v.lang.startsWith('en')) || voices[0];
  };

  const handleListen = (persona: typeof PERSONA_DATA[0]) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    // Use first_voice_script instead of calibration_script as it is not defined in constants
    const utterance = new SpeechSynthesisUtterance(persona.first_voice_script);
    const voice = findBestVoiceForPersona(persona);
    if (voice) utterance.voice = voice;
    
    utterance.pitch = persona.vocal_profile.pitch;
    utterance.rate = persona.vocal_profile.rate;
    
    utterance.onstart = () => setIsPlaying(persona.id);
    utterance.onend = () => setIsPlaying(null);
    utterance.onerror = () => setIsPlaying(null);

    synthRef.current.speak(utterance);
  };

  useEffect(() => {
    // Prime voices
    const loadVoices = () => synthRef.current.getVoices();
    loadVoices();
    if (synthRef.current.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = loadVoices;
    }
  }, []);

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 sm:p-12 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-stone-dark/95 backdrop-blur-2xl"></div>
      
      <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-secondary-sage/20 overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
        <header className="p-10 sm:p-14 border-b border-secondary-sage/10 text-center">
           <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-accent-sage/10 rounded-3xl flex items-center justify-center shadow-inner">
                 <MinimalIcon icon="bolt" size={32} color="text-accent-sage" />
              </div>
              <div className="space-y-1">
                 <h2 className="text-2xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Vocal Calibration</h2>
                 <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em]">Neural Frequency Integration</p>
              </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 sm:p-12 custom-scrollbar">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {PERSONA_DATA.map((persona) => (
                <div key={persona.id} className="p-8 rounded-[40px] bg-primary-sage/30 dark:bg-white/5 border border-secondary-sage/20 flex flex-col items-center text-center space-y-6">
                   <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md" style={{ backgroundColor: `${persona.color}20`, color: persona.color }}>
                      <MinimalIcon icon={persona.id === 'architect' ? 'suit' : persona.id === 'visionary' ? 'futureself' : 'spiritual'} size={24} color="inherit" />
                   </div>
                   <div>
                      <p className="text-[11px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{persona.name}</p>
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest mt-1" style={{ color: persona.color }}>{persona.vocal_profile.lang} Neural</p>
                   </div>
                   <button 
                      onClick={() => handleListen(persona)}
                      className={`w-full py-4 rounded-2xl border-2 font-black text-[9px] uppercase tracking-widest transition-all
                        ${isPlaying === persona.id 
                          ? 'bg-accent-sage text-white border-accent-sage animate-pulse' 
                          : 'border-secondary-sage/40 text-text-sage/60 hover:border-accent-sage hover:text-accent-sage'}`}
                   >
                      {isPlaying === persona.id ? 'TESTING...' : 'LISTEN'}
                   </button>
                </div>
              ))}
           </div>
        </div>

        <footer className="p-10 bg-primary-sage/30 dark:bg-black/20 text-center border-t border-secondary-sage/10">
           <button 
             onClick={onConfirm}
             className="group flex flex-col items-center space-y-4 mx-auto hover:scale-105 transition-all active:scale-95"
           >
              <div className="w-20 h-20 bg-white dark:bg-stone-dark rounded-full border-2 border-accent-gold flex items-center justify-center shadow-xl animate-gold-glow">
                 <MinimalIcon icon="star" size={32} color="text-accent-gold" className="group-hover:rotate-12 transition-transform" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.5em] text-text-sage dark:text-stone-light">CONFIRM & LOCK PROTOCOLS</span>
           </button>
        </footer>
      </div>
    </div>
  );
};

export default VoiceCalibration;
