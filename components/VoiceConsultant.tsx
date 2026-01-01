
import React, { useState, useEffect, useRef } from 'react';
import { AppState } from '../types';
import { PERSONA_DATA } from '../constants';
import MinimalIcon from './MinimalIcon';
import { getVoiceConsultation } from '../services/geminiService';

interface VoiceConsultantProps {
  state: AppState;
  onSpeakingStateChange: (isSpeaking: boolean) => void;
  onMarkIntroSeen?: (id: string) => void;
}

const VoiceConsultant: React.FC<VoiceConsultantProps> = ({ state, onSpeakingStateChange, onMarkIntroSeen }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  // Anti-Repetition Speech Guard State
  const [hasIntroducedPersona, setHasIntroducedPersona] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const activePersonaId = state.activePersonaId || 'architect';
  const activePersona = PERSONA_DATA.find(p => p.id === activePersonaId) || PERSONA_DATA[0];

  // Reset Trigger: Reset intro guard if user switches to a different Lens
  useEffect(() => {
    setHasIntroducedPersona(false);
  }, [activePersonaId]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        handleProcessSpeech(result);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const findBestVoice = () => {
    const voices = synthRef.current.getVoices();
    if (!voices.length) return null;

    const { gender, keywords } = activePersona.vocal_profile;
    
    // Voice Filtering Logic
    let filtered = voices.filter(v => 
      keywords.some(k => v.name.toLowerCase().includes(k.toLowerCase())) || 
      v.name.toLowerCase().includes('neural') || 
      v.name.toLowerCase().includes('natural') ||
      v.name.toLowerCase().includes('google')
    );

    filtered = filtered.filter(v => v.lang.startsWith('en-'));

    if (gender === 'male') {
      const maleVoice = filtered.find(v => 
        ['david', 'mark', 'google uk english male', 'guy', 'andrew', 'brian', 'ryan'].some(n => v.name.toLowerCase().includes(n))
      );
      if (maleVoice) return maleVoice;
    } else {
      const femaleVoice = filtered.find(v => 
        ['samantha', 'zira', 'google us english female', 'victoria', 'aria', 'jenny', 'natasha'].some(n => v.name.toLowerCase().includes(n))
      );
      if (femaleVoice) return femaleVoice;
    }

    return filtered[0] || voices[0];
  };

  const handleProcessSpeech = async (text: string) => {
    setIsProcessing(true);
    try {
      const response = await getVoiceConsultation(state, text);
      speakResponse(response);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const speakResponse = (text: string, isIntro = false) => {
    if (!synthRef.current) return;
    
    synthRef.current.cancel();

    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;

      const voice = findBestVoice();
      if (voice) utterance.voice = voice;

      const { pitch, rate } = activePersona.vocal_profile;
      
      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = 1;

      utterance.onstart = () => {
        setIsSpeaking(true);
        onSpeakingStateChange(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onSpeakingStateChange(false);
        utteranceRef.current = null;

        if (isIntro) {
          setHasIntroducedPersona(true);
          setTimeout(() => {
            if (!isListening) startListeningProtocol();
          }, 800);
        }
      };

      utterance.onerror = (e) => {
        console.error('TTS Error:', e);
        setIsSpeaking(false);
        onSpeakingStateChange(false);
        utteranceRef.current = null;
      };

      synthRef.current.speak(utterance);
    }, 200);
  };

  const startListeningProtocol = () => {
    setTranscript('');
    try {
      recognitionRef.current?.start();
      setIsListening(true);
    } catch (e) {
      console.warn('Recognition start failed', e);
    }
  };

  const toggleListening = () => {
    if (isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      onSpeakingStateChange(false);
      startListeningProtocol();
      return;
    }

    if (!hasIntroducedPersona && !isProcessing) {
      onMarkIntroSeen?.(activePersona.id);
      speakResponse(activePersona.first_voice_script, true);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      startListeningProtocol();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 sm:bottom-10 sm:right-10 z-[100] flex flex-col items-end gap-4 sm:gap-6">
      {(isListening || isProcessing || isSpeaking) && (
        <div className="bg-white/90 dark:bg-stone-dark/90 backdrop-blur-xl p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] border border-secondary-sage/30 shadow-2xl max-w-[280px] sm:max-w-sm animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className={`w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full ${isListening ? 'animate-pulse' : ''}`} style={{ backgroundColor: activePersona.color }}></div>
              <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] text-text-sage/40">
                {isListening ? 'Listening' : isProcessing ? 'Architecting' : 'Persona Consulting'}
              </p>
           </div>
           <p className="text-xs sm:text-sm font-medium italic text-text-sage dark:text-stone-light/80 leading-relaxed">
             {isListening ? (transcript || 'Awaiting protocol...') : isProcessing ? 'Consulting horizons...' : 'Receiving calibration...'}
           </p>
           
           {isListening && (
             <div className="mt-4 sm:mt-6 flex items-center justify-center h-6 sm:h-8 gap-1">
               {[...Array(5)].map((_, i) => (
                 <div 
                   key={i} 
                   className="w-1 rounded-full animate-voice-bar" 
                   style={{ 
                     backgroundColor: activePersona.color, 
                     height: '20%',
                     animationDelay: `${i * 0.15}s` 
                   }} 
                 />
               ))}
             </div>
           )}
        </div>
      )}

      <button
        onClick={toggleListening}
        className={`w-16 h-16 sm:w-24 sm:h-24 rounded-full border-2 transition-all duration-500 flex items-center justify-center relative group shadow-2xl
          ${isListening ? 'scale-110' : 'hover:scale-105 active:scale-95'}
        `}
        style={{ 
          borderColor: isListening ? activePersona.color : 'transparent',
          backgroundColor: isListening ? `${activePersona.color}10` : 'white',
        }}
      >
        <div className="absolute inset-0 rounded-full blueprint-grid opacity-[0.05] pointer-events-none"></div>
        
        {isListening && (
          <div 
            className="absolute inset-[-4px] rounded-full border-[1.2px] animate-voice-ring"
            style={{ borderColor: activePersona.color }}
          ></div>
        )}

        <div className={isListening ? 'animate-pulse' : ''} style={{ color: activePersona.color }}>
           <MinimalIcon icon="bolt" size={isListening ? 36 : 28} color="inherit" className="sm:scale-125" />
        </div>
        
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-stone-dark text-white px-3 py-1.5 rounded-lg text-[7px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap hidden sm:block">
           {isSpeaking ? 'Silence Bot' : `${activePersona.name}`}
        </div>
      </button>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes voice-bar {
          0%, 100% { height: 20%; }
          50% { height: 100%; }
        }
        @keyframes voice-ring {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.2); opacity: 0; }
        }
        .animate-voice-bar { animation: voice-bar 0.8s ease-in-out infinite; }
        .animate-voice-ring { animation: voice-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}} />
    </div>
  );
};

export default VoiceConsultant;
