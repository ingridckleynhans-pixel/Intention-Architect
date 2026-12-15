// Simple welcome: everything stays on this device, so all we need is a name.
import React, { useRef, useState } from 'react';
import { UserProfile } from '../types';
import { importBackup } from '../services/backup';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const start = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onComplete({
      id: Date.now().toString(),
      name: name.trim(),
      dob: '',
      isVerified: true,
      registeredAt: new Date().toISOString(),
      onboardingStep: 0,
      notifications: [],
      profilePicture: null,
      themePreference: 'light',
    });
  };

  const restore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importBackup(file);
      window.location.reload();
    } catch (err: any) {
      setRestoreError(err?.message || 'That file could not be restored.');
    }
  };

  return (
    <div className="min-h-screen bg-primary-sage flex items-center justify-center p-6">
      <form onSubmit={start} className="max-w-md w-full bg-white rounded-[40px] p-10 sm:p-14 shadow-2xl border border-secondary-sage/50 space-y-8">
        <div className="space-y-3 text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-accent-sage">Welcome</p>
          <h1 className="text-3xl font-header font-black text-text-sage">Intention Architect</h1>
          <p className="text-sm text-text-sage/70">A daily space to plan, reflect and grow. Everything you write stays private on this device. No account or password needed.</p>
        </div>
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-text-sage">What should we call you?</span>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your first name"
            className="w-full bg-primary-sage/40 border border-secondary-sage/40 rounded-2xl px-5 py-4 text-base text-text-sage outline-none focus:border-accent-sage"
          />
        </label>
        <button type="submit" disabled={!name.trim()} className="w-full py-4 rounded-2xl bg-text-sage text-white text-sm font-black uppercase tracking-widest hover:bg-accent-sage transition-colors disabled:opacity-40">
          Start
        </button>
        <div className="text-center space-y-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="text-xs font-black uppercase tracking-widest text-accent-sage">
            Restore from a backup file
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={restore} />
          {restoreError && <p className="text-sm text-accent-coral">{restoreError}</p>}
        </div>
      </form>
    </div>
  );
};

export default ProfileSetup;
