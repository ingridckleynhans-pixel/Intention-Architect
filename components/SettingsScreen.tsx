import React, { useState } from 'react';
import { useAppStore } from '../store';
import { PERSONA_DATA } from '../constants';
import LensSelectionScreen from './LensSelectionScreen';
import BackupPanel from './BackupPanel';
import PhoneAppPanel from './PhoneAppPanel';
import { Card, H3, PageHeader, RowLink } from './ui';

interface SettingsScreenProps {
  onNavigate: (view: string) => void;
  onOpenNotifications: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate, onOpenNotifications }) => {
  const store = useAppStore();
  const { user, activePersonaId, handleSetPersona, darkMode, toggleDarkMode, customPersonas, handleSignOut } = store;
  const [showLens, setShowLens] = useState(false);
  const unread = user?.notifications?.filter(n => !n.isRead).length || 0;
  const persona = [...PERSONA_DATA, ...customPersonas].find(p => p.id === activePersonaId);

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-500">
      {showLens && (
        <LensSelectionScreen
          activePersonaId={activePersonaId}
          onSelect={(id) => { handleSetPersona(id); setShowLens(false); }}
          onClose={() => setShowLens(false)}
        />
      )}

      <PageHeader title="Settings" />

      <Card>
        <div className="mb-5"><H3>You</H3></div>
        <div className="space-y-2">
          <RowLink icon="bolt" title="Profile" text="Name, photo and personal details" onClick={() => onNavigate('profile')} />
          <RowLink icon="settings" title="Life areas" text="Rename, add or hide the areas of your life you work on" onClick={() => onNavigate('settings')} />
          <RowLink icon="target" title={`Coaching style${persona ? `: ${persona.name}` : ''}`} text="Choose how you want to show up and be spoken to" onClick={() => setShowLens(true)} />
          <RowLink icon="info" title="Notifications" text="Messages from the app" badge={unread} onClick={onOpenNotifications} />
          <RowLink icon="star" title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} text="Change how the app looks" onClick={toggleDarkMode} />
        </div>
      </Card>

      <PhoneAppPanel />

      <BackupPanel />

      <Card>
        <div className="mb-2"><H3>Classic screens</H3></div>
        <p className="text-sm text-text-sage/60 dark:text-stone-light/60 mb-5">The original detailed screens are still here if you want them.</p>
        <div className="space-y-2">
          <RowLink icon="dashboard" title="Dashboard and daily log" text="Coherence score, nervous-system log and career metrics" onClick={() => onNavigate('dashboard')} />
          <RowLink icon="rocket" title="Life audit" text="Momentum and focus across your life areas" onClick={() => onNavigate('life-audit')} />
          <RowLink icon="calendar" title="Coherence map" text="The original consistency calendar" onClick={() => onNavigate('coherence-map')} />
          <RowLink icon="book" title="Blueprint" text="Your full system overview" onClick={() => onNavigate('blueprint')} />
        </div>
      </Card>

      <div className="text-center">
        <button type="button" onClick={handleSignOut} className="text-xs font-black uppercase tracking-widest text-text-sage/40 hover:text-accent-coral">Sign out</button>
      </div>
    </div>
  );
};

export default SettingsScreen;
