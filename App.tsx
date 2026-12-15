// @ts-nocheck
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import IntentionForm from './components/IntentionForm';
import GratitudeJournal from './components/GratitudeJournal';
import AreaSettings from './components/AreaSettings';
import FutureSelfTracker from './components/FutureSelfTracker';
import ConsistencyCalendar from './components/ConsistencyCalendar';
import ProfileSetup from './components/ProfileSetup';
import ProfileEdit from './components/ProfileEdit';
import ArchitectInbox from './components/ArchitectInbox';
import BlueprintScreen from './components/BlueprintScreen';
import LifeAudit from './components/LifeAudit';
import EvidenceVault from './components/EvidenceVault';
import TodayScreen from './components/TodayScreen';
import PlanScreen from './components/PlanScreen';
import ProgressScreen from './components/ProgressScreen';
import JournalScreen from './components/JournalScreen';
import SettingsScreen from './components/SettingsScreen';
import AreaScreen from './components/AreaScreen';
import { useAppStore } from './store';
import { checkReminders } from './services/reminders';

const App: React.FC = () => {
  const store = useAppStore();
  const [activeView, setActiveView] = useState<string>('today');
  const [showNotifications, setShowNotifications] = useState(false);

  // Still maintaining persona in localStorage for initialization checks outside React if needed
  useEffect(() => {
    localStorage.setItem('active-persona', store.activePersonaId);
  }, [store.activePersonaId]);

  // Periodic system checks (Notifications)
  useEffect(() => {
    const tick = () => {
      store.checkSystems();
      checkReminders(useAppStore.getState().dailyCheckIns);
    };
    const interval = setInterval(tick, 30000);
    tick();
    return () => clearInterval(interval);
  }, [store.checkSystems]);

  // Dark mode side effect
  useEffect(() => {
    if (store.darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [store.darkMode]);

  // Data lives only on this device, so there is no email check. Earlier setups left some users unverified.
  useEffect(() => {
    if (store.user && !store.user.isVerified) store.handleVerify();
  }, [store.user]);

  // Pre-onboarding overrides
  if (!store.user) return <ProfileSetup onComplete={store.handleProfileComplete} />;

  const activeAreaData = store.areas[activeView];
  const unreadCount = store.user.notifications?.filter(n => !n.isRead).length || 0;

  return (
    <Layout
      activeId={activeView}
      onNavigate={setActiveView}
      onOpenNotifications={() => setShowNotifications(true)}
    >
      {showNotifications && (
        <ArchitectInbox
          notifications={store.user.notifications || []}
          onRead={store.handleReadNotification}
          onNavigate={setActiveView}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {activeView === 'today' ? (
        <TodayScreen onNavigate={setActiveView} />
      ) : activeView === 'plan' ? (
        <PlanScreen />
      ) : activeView === 'progress' ? (
        <ProgressScreen onNavigate={setActiveView} />
      ) : activeView === 'journal' ? (
        <JournalScreen />
      ) : activeView === 'app-settings' ? (
        <SettingsScreen onNavigate={setActiveView} onOpenNotifications={() => setShowNotifications(true)} />
      ) : activeView === 'dashboard' ? (
        <Dashboard
          onNavigate={setActiveView}
        />
      ) : activeView === 'evidence-vault' ? (
        <EvidenceVault />
      ) : activeView === 'gratitude' ? (
        <GratitudeJournal />
      ) : activeView === 'future-self' ? (
        <FutureSelfTracker />
      ) : activeView === 'coherence-map' ? (
        <ConsistencyCalendar />
      ) : activeView === 'settings' ? (
        <AreaSettings />
      ) : activeView === 'profile' ? (
        <ProfileEdit onNavigate={setActiveView} />
      ) : activeView === 'blueprint' ? (
        <BlueprintScreen />
      ) : activeView === 'life-audit' ? (
        <LifeAudit />
      ) : activeAreaData ? (
        <AreaScreen key={activeView} areaId={activeView} onNavigate={setActiveView} />
      ) : null}
    </Layout>
  );
};

export default App;
