
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../types';
import MinimalIcon from './MinimalIcon';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pic, setPic] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (isLoginMode) {
      if (email && password) {
        let recoveredName = localStorage.getItem('last-known-architect');
        let recoveredDob = "1990-01-01";
        let recoveredPic = null;
        let recoveredVerified = false;
        let recoveredRegDate = new Date().toISOString();
        // Corrected property name from 'transmissions' to 'notifications'
        let recoveredNotifications = [];
        
        try {
          const saved = localStorage.getItem('intention-architect-state');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.user) {
              recoveredName = recoveredName || parsed.user.name;
              recoveredDob = parsed.user.dob;
              recoveredPic = parsed.user.profilePicture;
              recoveredVerified = parsed.user.isVerified;
              recoveredRegDate = parsed.user.registeredAt;
              // Corrected access from '.transmissions' to '.notifications'
              recoveredNotifications = parsed.user.notifications || [];
            }
          }
        } catch (err) {
          console.error("Failed to recover user profile", err);
        }

        onComplete({
          id: Date.now().toString(),
          name: recoveredName || "Architect",
          dob: recoveredDob,
          email,
          isVerified: recoveredVerified,
          registeredAt: recoveredRegDate,
          onboardingStep: 0,
          // Corrected property name from 'transmissions' to 'notifications'
          notifications: recoveredNotifications,
          profilePicture: recoveredPic,
          themePreference: 'light'
        });
      }
    } else if (name && dob) {
      localStorage.setItem('last-known-architect', name);
      
      onComplete({
        id: Date.now().toString(),
        name,
        dob,
        email,
        isVerified: false,
        registeredAt: new Date().toISOString(),
        onboardingStep: 0,
        // Corrected property name from 'transmissions' to 'notifications'
        notifications: [],
        profilePicture: pic,
        profilePictureTransform: { scale, x: posX, y: posY },
        themePreference: 'light'
      });
    }
  };

  return (
    <div className="min-h-screen bg-primary-sage flex items-center justify-center p-6 sm:p-12 font-sans overflow-y-auto">
      <div className="max-w-md w-full bg-white rounded-[48px] p-10 sm:p-14 shadow-2xl border border-secondary-sage animate-in zoom-in-95 duration-700 my-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-12 h-[1px] bg-accent-sage/40 mb-6"></div>
          <h1 className="text-xl font-header uppercase tracking-[0.3em] mb-2 text-text-sage">
            {isLoginMode ? 'Access' : 'Initialize'} <span className="font-black">Identity</span>
          </h1>
          <p className="text-[10px] text-accent-sage/60 uppercase tracking-widest font-bold">Authentication Protocol</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLoginMode && (
            <div className="flex flex-col items-center mb-4">
              <div 
                ref={containerRef}
                onMouseDown={handleMouseDown}
                className={`w-32 h-32 rounded-full bg-primary-sage border-2 border-dashed border-accent-sage/30 flex items-center justify-center overflow-hidden transition-all shadow-inner relative ${pic ? 'cursor-grab' : 'cursor-pointer'}`}
                onClick={() => !pic && fileInputRef.current?.click()}
              >
                {pic ? (
                  <img src={pic} draggable={false} className="w-full h-full object-cover pointer-events-none select-none" alt="Preview" style={{ transform: `scale(${scale}) translate(${posX}%, ${posY}%)` }} />
                ) : (
                  <MinimalIcon icon="✨" size={24} color="text-accent-sage/40" />
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[8px] font-black uppercase tracking-widest text-accent-sage mt-4">{pic ? 'Change Portrait' : 'Upload Portrait'}</button>
            </div>
          )}

          <div className="space-y-4">
            {!isLoginMode && (
              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-text-sage/40 ml-4">Full Identity Name</label>
                <input type="text" required placeholder="Architect Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-primary-sage border border-secondary-sage rounded-2xl px-6 py-3.5 text-sm font-bold focus:ring-1 focus:ring-accent-sage outline-none" />
              </div>
            )}
            
            <div className="space-y-1">
              <label className="text-[8px] font-black uppercase tracking-[0.2em] text-text-sage/40 ml-4">Authorized Email</label>
              <input type="email" required placeholder="email@nexus.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-primary-sage border border-secondary-sage rounded-2xl px-6 py-3.5 text-sm font-bold focus:ring-1 focus:ring-accent-sage outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-[8px] font-black uppercase tracking-[0.2em] text-text-sage/40 ml-4">{isLoginMode ? 'Access Key' : 'Security Pin'}</label>
              <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-primary-sage border border-secondary-sage rounded-2xl px-6 py-3.5 text-sm font-bold focus:ring-1 focus:ring-accent-sage outline-none" />
            </div>

            {!isLoginMode && (
              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-text-sage/40 ml-4">Birth Date</label>
                <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full bg-primary-sage border border-secondary-sage rounded-2xl px-6 py-3.5 text-sm font-bold focus:ring-1 focus:ring-accent-sage outline-none" />
              </div>
            )}
          </div>

          <button type="submit" className="w-full bg-accent-sage text-white py-5 rounded-[24px] font-black uppercase tracking-[0.3em] text-[10px] shadow-xl hover:scale-102 active:scale-95 transition-all mt-4">
            {isLoginMode ? 'Verify Identity' : 'ENTER MANIFESTATION SPACE'}
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-secondary-sage/40"></div></div>
            <div className="relative flex justify-center text-[8px] font-black uppercase tracking-widest"><span className="bg-white px-4 text-text-sage/30">OAuth Bridges</span></div>
          </div>

          <button type="button" onClick={() => {
            const googleName = "Google Architect";
            localStorage.setItem('last-known-architect', googleName);
            // Corrected property name from 'transmissions' to 'notifications'
            onComplete({ id: 'google-user', name: googleName, dob: "1990-01-01", email: "google@nexus.com", isVerified: true, registeredAt: new Date().toISOString(), notifications: [], onboardingStep: 0, profilePicture: null, themePreference: 'light' });
          }} className="w-full border border-secondary-sage py-4 rounded-[24px] font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center space-x-3 hover:bg-primary-sage transition-all">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            <span>Sign In with Google</span>
          </button>

          <button type="button" onClick={() => setIsLoginMode(!isLoginMode)} className="w-full text-[9px] font-black uppercase tracking-widest text-accent-sage/60 hover:text-accent-sage transition-colors text-center mt-2">
            {isLoginMode ? 'Register New Identity' : 'Existing Architect Access'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
