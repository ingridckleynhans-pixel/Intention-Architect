
// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import IntentionForm from './components/IntentionForm';
import GratitudeJournal from './components/GratitudeJournal';
import AreaSettings from './components/AreaSettings';
import FutureSelfTracker from './components/FutureSelfTracker';
import ConsistencyCalendar from './components/ConsistencyCalendar';
import ProfileSetup from './components/ProfileSetup';
import ProfileEdit from './components/ProfileEdit';
import VerificationScreen from './components/VerificationScreen';
import ArchitectInbox from './components/ArchitectInbox';
import VoiceCalibration from './components/VoiceCalibration';
import { AppState, CategoryId, IntentionArea, GratitudeEntry, NotificationSettings, FutureSelfVision, FutureSelfLetter, UserProfile, IntentionItem, ArchitectureLog, NotificationMessage, TimeHorizon, VaultNote } from './types';
import { INITIAL_AREAS } from './constants';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('intention-architect-state');
    const defaultNotificationSettings: NotificationSettings = {
      reminderEnabled: false,
      reminderTime: '20:00',
      lastReminderSentDate: null,
      showStatusOverlay: true,
    };
    
    const defaultVision: FutureSelfVision = {
      areaVisions: {}
    };

    const initialPersona = localStorage.getItem('active-persona') || 'architect';

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        const mergedAreas = { ...INITIAL_AREAS };
        if (parsed.areas) {
          Object.keys(parsed.areas).forEach(id => {
            mergedAreas[id] = {
              ...INITIAL_AREAS[id], 
              ...parsed.areas[id], 
              careerEntities: id === CategoryId.CAREER 
                ? (parsed.areas[id].careerEntities || INITIAL_AREAS[id].careerEntities || []) 
                : parsed.areas[id].careerEntities
            };
          });
        }

        return {
          ...parsed,
          user: parsed.user || null,
          areas: mergedAreas,
          gratitudeEntries: Array.isArray(parsed.gratitudeEntries) ? parsed.gratitudeEntries : [],
          architectureLogs: Array.isArray(parsed.architectureLogs) ? parsed.architectureLogs : [],
          futureSelfVision: parsed.futureSelfVision || defaultVision,
          futureSelfLetters: Array.isArray(parsed.futureSelfLetters) ? parsed.futureSelfLetters : [],
          vaultNotes: Array.isArray(parsed.vaultNotes) ? parsed.vaultNotes : [],
          notificationSettings: {
            ...defaultNotificationSettings,
            ...(parsed.notificationSettings || {})
          },
          activePersonaId: parsed.activePersonaId || initialPersona,
          alignmentStreak: parsed.alignmentStreak || 0,
          coherentDates: parsed.coherentDates || [],
          voiceIntroductionsSeen: parsed.voiceIntroductionsSeen || [],
          isVoiceCalibrated: parsed.isVoiceCalibrated || false
        };
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return {
      user: null,
      areas: INITIAL_AREAS,
      gratitudeEntries: [],
      architectureLogs: [],
      futureSelfVision: defaultVision,
      futureSelfLetters: [],
      vaultNotes: [],
      lastUpdated: new Date().toISOString(),
      notificationSettings: defaultNotificationSettings,
      activePersonaId: initialPersona,
      alignmentStreak: 0,
      coherentDates: [],
      voiceIntroductionsSeen: [],
      isVoiceCalibrated: false
    };
  });

  const [activeView, setActiveView] = useState<string>('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    localStorage.setItem('active-persona', state.activePersonaId);
  }, [state.activePersonaId]);

  useEffect(() => {
    const checkSystems = () => {
      const { reminderEnabled, reminderTime, lastReminderSentDate } = state.notificationSettings;
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentTimeStr = now.toTimeString().slice(0, 5);

      if (reminderEnabled && lastReminderSentDate !== today && currentTimeStr >= reminderTime) {
        if (Notification.permission === 'granted') {
          new Notification('Gratitude Check! ✨', {
            body: 'Pause for a moment of thanks. Anchor your wins in the Intention Architect.',
            icon: '/favicon.ico'
          });
          updateNotificationSettings({ lastReminderSentDate: today });
        }
      }

      if (state.user && state.user.isVerified) {
        const currentNotifications = [...(state.user.notifications || [])];
        let updated = false;

        if (!currentNotifications.some(n => n.id === 'welcome-blueprint')) {
          currentNotifications.push({
            id: 'welcome-blueprint',
            subject: 'Welcome to Your Workspace',
            body: `Your journey is personal. Whether you are building an empire or finding inner peace, you define the math.`,
            ctaLabel: 'Set Your Weights',
            ctaAction: 'profile',
            dateSent: now.toISOString(),
            isRead: false,
            type: 'onboarding'
          });
          updated = true;
        }

        if (updated) {
          setState(prev => ({
            ...prev,
            user: prev.user ? { ...prev.user, notifications: currentNotifications } : null
          }));
        }
      }
    };

    const interval = setInterval(checkSystems, 60000);
    checkSystems();
    return () => clearInterval(interval);
  }, [state.notificationSettings, state.user]);

  useEffect(() => {
    localStorage.setItem('intention-architect-state', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const handleProfileComplete = (user: UserProfile) => {
    setState(prev => ({ ...prev, user }));
  };

  const handleVerify = () => {
    if (state.user) {
      const updatedUser = { 
        ...state.user, 
        isVerified: true, 
        registeredAt: new Date().toISOString()
      };
      setState(prev => ({ ...prev, user: updatedUser }));
      setActiveView('dashboard');
    }
  };

  const handleReadNotification = (id: string) => {
    if (state.user) {
      const updatedNotifications = state.user.notifications.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      );
      setState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, notifications: updatedNotifications } : null
      }));
    }
  };

  const handleUpdateProfile = (user: UserProfile) => {
    setState(prev => ({ ...prev, user }));
    setActiveView('dashboard');
  };

  const handleSignOut = () => {
    setState(prev => ({ ...prev, user: null }));
    setActiveView('dashboard');
  };

  const updateArea = (updatedArea: IntentionArea) => {
    setState(prev => ({
      ...prev,
      areas: { ...prev.areas, [updatedArea.id]: updatedArea },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const addGratitudeEntry = (content: string, date: string, feelingIcon?: string) => {
    const newEntry: GratitudeEntry = { 
      id: Date.now().toString(), 
      userId: state.user?.id || '',
      date, content, feelingIcon
    };
    setState(prev => ({
      ...prev,
      gratitudeEntries: [newEntry, ...prev.gratitudeEntries],
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleBatchDailyCommit = (areaIds: string[], itemIds: string[]) => {
    const today = new Date().toISOString().split('T')[0];
    const newAreas = { ...state.areas };
    
    itemIds.forEach((itemId, idx) => {
      const areaId = areaIds[idx];
      const area = newAreas[areaId];
      if (!area) return;
      const updatedItems = area.items.map(i => {
        if (i.id !== itemId) return i;
        const currentCompletions = i.dailyCompletions || [];
        if (!currentCompletions.includes(today)) {
          return { ...i, dailyCompletions: [...currentCompletions, today] } as IntentionItem;
        }
        return i;
      });
      newAreas[areaId] = { ...area, items: updatedItems };
    });

    setState(prev => ({ ...prev, areas: newAreas, lastUpdated: new Date().toISOString() }));
  };

  const handleAddIntention = (areaId: string, item: Partial<IntentionItem>) => {
    const area = state.areas[areaId];
    if (!area) return;
    
    const newItem: IntentionItem = {
      id: `sync-${Date.now()}`,
      userId: state.user?.id || '',
      result: item.result || '',
      action: item.action || '',
      thought: item.thought || 'Integrated from Visionary Blueprint',
      feeling: item.feeling || 'Inspired',
      status: 'on-track',
      goalDate: item.goalDate || 'Daily',
      targetHorizon: item.targetHorizon as TimeHorizon,
      isHighImpact: item.isHighImpact || false
    };

    updateArea({
      ...area,
      items: [...area.items, newItem]
    });
  };

  const handleIntegrateIntervention = (areaId: string, itemId: string, text: string) => {
    const area = state.areas[areaId];
    if (!area) return;

    const newProtocol: IntentionItem = {
      id: `ai-${Date.now()}`,
      userId: state.user?.id || '',
      result: text,
      action: "AI Integrated Protocol",
      thought: "I am responding to strategic guidance.",
      feeling: "Focused, Adaptive",
      status: 'on-track',
      goalDate: 'Daily',
      isHighImpact: true
    };

    const updatedItems = area.items.map(item => 
      item.id === itemId ? { ...item, status: 'on-track' as const } : item
    );

    updateArea({
      ...area,
      items: [...updatedItems, newProtocol]
    });
  };

  const handleSaveArchitectureLog = (log: ArchitectureLog, gratitudeContent?: string) => {
    if (gratitudeContent && gratitudeContent.trim()) {
      addGratitudeEntry(gratitudeContent, new Date().toISOString(), '✨');
    }

    setState(prev => ({
      ...prev,
      architectureLogs: [...prev.architectureLogs, log],
      lastUpdated: new Date().toISOString()
    }));
  };

  const updateAreaPartial = (id: string, updates: Partial<IntentionArea>) => {
    setState(prev => ({
      ...prev,
      areas: { ...prev.areas, [id]: { ...prev.areas[id], ...updates } },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const addArea = (title: string, icon: string) => {
    const id = `custom-${Date.now()}`;
    const newArea: IntentionArea = {
      id, title, icon, items: [], affirmations: '', alignmentScore: 50, visible: true, isCustom: true
    };
    setState(prev => ({
      ...prev,
      areas: { ...prev.areas, [id]: newArea },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const deleteArea = (id: string) => {
    setState(prev => {
      const newAreas = { ...prev.areas };
      delete newAreas[id];
      return { ...prev, areas: newAreas, lastUpdated: new Date().toISOString() };
    });
    if (activeView === id) setActiveView('dashboard');
  };

  const updateNotificationSettings = (settings: Partial<NotificationSettings>) => {
    setState(prev => ({
      ...prev,
      notificationSettings: { ...prev.notificationSettings, ...settings },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const updateVision = (vision: Partial<FutureSelfVision>) => {
    setState(prev => ({
      ...prev,
      futureSelfVision: { ...prev.futureSelfVision, ...vision },
      lastUpdated: new Date().toISOString()
    }));
  };

  const addFutureSelfLetter = (content: string, deliveryDate: string) => {
    const newLetter: FutureSelfLetter = {
      id: Date.now().toString(),
      userId: state.user?.id || '',
      dateCreated: new Date().toISOString(),
      deliveryDate, content, isDelivered: false
    };
    setState(prev => ({
      ...prev,
      futureSelfLetters: [...prev.futureSelfLetters, newLetter],
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleSetPersona = (id: string) => {
    setState(prev => ({ ...prev, activePersonaId: id }));
  };

  const handleIncrementStreak = () => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => {
      const alreadyCoherent = prev.coherentDates.includes(today);
      if (alreadyCoherent) return prev;
      return { 
        ...prev, 
        alignmentStreak: prev.alignmentStreak + 1,
        coherentDates: [...prev.coherentDates, today]
      };
    });
  };

  const handleMarkIntroSeen = (id: string) => {
    setState(prev => ({
      ...prev,
      voiceIntroductionsSeen: [...new Set([...prev.voiceIntroductionsSeen, id])]
    }));
  };

  const handleConfirmCalibration = () => {
    setState(prev => ({ ...prev, isVoiceCalibrated: true }));
  };

  const handleSaveVaultNote = (note: VaultNote) => {
    setState(prev => {
      const exists = prev.vaultNotes.find(n => n.id === note.id);
      const newNotes = exists 
        ? prev.vaultNotes.map(n => n.id === note.id ? note : n)
        : [...prev.vaultNotes, note];
      return { ...prev, vaultNotes: newNotes, lastUpdated: new Date().toISOString() };
    });
  };

  const handleDeleteVaultNote = (id: string) => {
    setState(prev => ({ ...prev, vaultNotes: prev.vaultNotes.filter(n => n.id !== id) }));
  };

  if (!state.user) return <ProfileSetup onComplete={handleProfileComplete} />;
  if (!state.user.isVerified) return <VerificationScreen email={state.user.email || ''} onVerify={handleVerify} onSignOut={handleSignOut} />;

  const activeAreaData = state.areas[activeView];
  const unreadCount = state.user.notifications?.filter(n => !n.isRead).length || 0;

  return (
    <Layout 
      activeId={activeView} 
      onNavigate={setActiveView} 
      areas={state.areas} 
      user={state.user} 
      activePersonaId={state.activePersonaId}
      onSetPersona={handleSetPersona}
      onSignOut={handleSignOut}
      unreadNotifications={unreadCount} 
      onOpenNotifications={() => setShowNotifications(true)}
      isDarkMode={darkMode}
      onToggleDarkMode={toggleDarkMode}
    >
      {!state.isVoiceCalibrated && <VoiceCalibration onConfirm={handleConfirmCalibration} />}
      {showNotifications && <ArchitectInbox notifications={state.user.notifications || []} onRead={handleReadNotification} onNavigate={setActiveView} onClose={() => setShowNotifications(false)} />}
      {activeView === 'dashboard' ? (
        <Dashboard state={state} onNavigate={setActiveView} onToggleDarkMode={toggleDarkMode} isDarkMode={darkMode} onSaveLog={handleSaveArchitectureLog} onBatchDailyCommit={handleBatchDailyCommit} onIntegrateIntervention={handleIntegrateIntervention} onIncrementStreak={handleIncrementStreak} onMarkIntroSeen={handleMarkIntroSeen} />
      ) : activeView === 'gratitude' ? (
        <GratitudeJournal entries={state.gratitudeEntries} onAddEntry={addGratitudeEntry} onUpdateEntry={(id, c, d, i) => setState(prev => ({ ...prev, gratitudeEntries: prev.gratitudeEntries.map(e => e.id === id ? { ...e, content: c, date: d, feelingIcon: i } : e) }))} onDeleteEntry={(id) => setState(prev => ({ ...prev, gratitudeEntries: prev.gratitudeEntries.filter(e => e.id !== id) }))} notificationSettings={state.notificationSettings} onUpdateNotificationSettings={updateNotificationSettings} />
      ) : activeView === 'future-self' ? (
        <FutureSelfTracker vision={state.futureSelfVision} onUpdateVision={updateVision} letters={state.futureSelfLetters} onAddLetter={addFutureSelfLetter} areas={state.areas} onAddIntention={handleAddIntention} vaultNotes={state.vaultNotes} onSaveVaultNote={handleSaveVaultNote} onDeleteVaultNote={handleDeleteVaultNote} />
      ) : activeView === 'coherence-map' ? (
        <ConsistencyCalendar coherentDates={state.coherentDates} areas={state.areas} alignmentStreak={state.alignmentStreak} />
      ) : activeView === 'settings' ? (
        <AreaSettings areas={state.areas} onUpdateArea={updateAreaPartial} onAddArea={addArea} onDeleteArea={deleteArea} />
      ) : activeView === 'profile' ? (
        <ProfileEdit user={state.user} onUpdate={handleUpdateProfile} onCancel={() => setActiveView('dashboard')} />
      ) : activeAreaData ? (
        <IntentionForm area={activeAreaData} onUpdate={updateArea} userId={state.user.id} />
      ) : null}
    </Layout>
  );
};

export default App;
