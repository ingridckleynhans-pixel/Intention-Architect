import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_AREAS } from './constants';
import {
    AppState,
    UserProfile,
    IntentionArea,
    IntentionItem,
    ArchitectureLog,
    NotificationSettings,
    FutureSelfVision,
    FutureSelfLetter,
    VaultNote,
    TimeHorizon,
    GratitudeEntry,
    MorningCheckIn,
    EveningCheckIn,
    Goal,
    WeeklyPlan,
    WeeklyReview,
    LifeWheel
} from './types';

interface AppActions {
    setDarkMode: (isDark: boolean) => void;
    toggleDarkMode: () => void;
    handleProfileComplete: (user: UserProfile) => void;
    handleVerify: () => void;
    handleReadNotification: (id: string) => void;
    handleUpdateProfile: (user: UserProfile) => void;
    handleSignOut: () => void;
    updateArea: (updatedArea: IntentionArea) => void;
    addGratitudeEntry: (content: string, date: string, feelingIcon?: string) => void;
    updateGratitudeEntry: (id: string, content: string, date: string, feelingIcon?: string) => void;
    deleteGratitudeEntry: (id: string) => void;
    handleBatchDailyCommit: (areaIds: string[], itemIds: string[]) => void;
    handleAddIntention: (areaId: string, item: Partial<IntentionItem>) => void;
    handleIntegrateIntervention: (areaId: string, itemId: string, text: string) => void;
    handleSaveArchitectureLog: (log: ArchitectureLog, gratitudeContent?: string) => void;
    updateAreaPartial: (id: string, updates: Partial<IntentionArea>) => void;
    addArea: (title: string, icon: string) => void;
    deleteArea: (id: string) => void;
    updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
    updateVision: (vision: Partial<FutureSelfVision>) => void;
    addFutureSelfLetter: (content: string, deliveryDate: string) => void;
    handleSetPersona: (id: string) => void;
    handleIncrementStreak: () => void;
    handleMarkIntroSeen: (id: string) => void;
    handleSaveVaultNote: (note: VaultNote) => void;
    handleDeleteVaultNote: (id: string) => void;
    handleReorderIntentions: (orderedIds: string[]) => void;
    handleAddCustomPersona: (persona: any) => void;
    handleDeleteCustomPersona: (id: string) => void;
    checkSystems: () => void; // Called periodically to check notification schedules
    saveMorningCheckIn: (date: string, morning: MorningCheckIn) => void;
    saveEveningCheckIn: (date: string, evening: EveningCheckIn) => void;
    toggleItemCompletion: (areaId: string, itemId: string, date: string) => void;
    saveGoal: (goal: Goal) => void;
    toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
    setGoalStatus: (goalId: string, status: Goal['status']) => void;
    saveWeeklyPlan: (plan: WeeklyPlan) => void;
    togglePriorityDone: (weekStart: string, priorityId: string) => void;
    togglePriorityTick: (date: string, priorityId: string) => void;
    saveWeeklyReview: (weekStart: string, review: WeeklyReview) => void;
    saveLifeWheel: (wheel: LifeWheel) => void;
    setFocusAreas: (quarter: string, areaIds: string[]) => void;
}

export type AppStore = AppState & AppActions & { darkMode: boolean };

const defaultNotificationSettings: NotificationSettings = {
    reminderEnabled: false,
    reminderTime: '20:00',
    lastReminderSentDate: null,
    showStatusOverlay: true,
};

const defaultVision: FutureSelfVision = {
    areaVisions: {}
};

export const useAppStore = create<AppStore>()(
    persist(
        (set, get) => ({
            // Initial State
            darkMode: false,
            user: null,
            areas: INITIAL_AREAS,
            gratitudeEntries: [],
            architectureLogs: [],
            futureSelfVision: defaultVision,
            futureSelfLetters: [],
            vaultNotes: [
                {
                    id: 'manual-algorithms',
                    title: 'The Coherence Algorithm',
                    category: 'Strategy',
                    content: 'Coherence is calculated as a weighted average of three pillars: Protocol Discipline (Habits), Emotional Resonance (State), and Identity Archetype (Mindset). Your score is then modulated by your Vagal State: Sympathetic states incur a 20% stability penalty, while Dorsal states incur a 40% penalty, prioritizing regulation over execution.',
                    dateAdded: new Date().toISOString()
                },
                {
                    id: 'manual-somatic',
                    title: 'Somatic Intelligence Guide',
                    category: 'Somatic',
                    content: 'The app uses Polyvagal Theory to guide your protocol. Ventral (Safe) is for expansion; Sympathetic (Fight/Flight) is for focused release; Dorsal (Freeze) is for deep recovery. Always regulate your state before attempting high-impact professional intentions.',
                    dateAdded: new Date().toISOString()
                }
            ],
            lastUpdated: new Date().toISOString(),
            notificationSettings: defaultNotificationSettings,
            activePersonaId: 'architect',
            alignmentStreak: 0,
            coherentDates: [],
            voiceIntroductionsSeen: [],
            isVoiceCalibrated: true,
            customPersonas: [],
            dailyCheckIns: {},
            goals: [],
            weeklyPlans: {},
            lifeWheels: [],
            focusAreas: {},

            // Actions
            setDarkMode: (isDark) => set({ darkMode: isDark }),
            toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

            handleProfileComplete: (user) => set({ user }),

            handleVerify: () => set((state) => {
                if (!state.user) return state;
                return {
                    user: {
                        ...state.user,
                        isVerified: true,
                        registeredAt: new Date().toISOString()
                    }
                };
            }),

            handleReadNotification: (id) => set((state) => {
                if (!state.user) return state;
                const updatedNotifications = state.user.notifications.map(n =>
                    n.id === id ? { ...n, isRead: true } : n
                );
                return { user: { ...state.user, notifications: updatedNotifications } };
            }),

            handleUpdateProfile: (user) => set({ user }),

            handleSignOut: () => set({ user: null }),

            updateArea: (updatedArea) => set((state) => ({
                areas: { ...state.areas, [updatedArea.id]: updatedArea },
                lastUpdated: new Date().toISOString(),
            })),

            addGratitudeEntry: (content, date, feelingIcon) => set((state) => {
                const newEntry: GratitudeEntry = {
                    id: Date.now().toString(),
                    userId: state.user?.id || '',
                    date,
                    content,
                    feelingIcon
                };
                return {
                    gratitudeEntries: [newEntry, ...state.gratitudeEntries],
                    lastUpdated: new Date().toISOString(),
                };
            }),

            updateGratitudeEntry: (id, content, date, feelingIcon) => set((state) => ({
                gratitudeEntries: state.gratitudeEntries.map(e =>
                    e.id === id ? { ...e, content, date, feelingIcon } : e
                ),
                lastUpdated: new Date().toISOString()
            })),

            deleteGratitudeEntry: (id) => set((state) => ({
                gratitudeEntries: state.gratitudeEntries.filter(e => e.id !== id),
                lastUpdated: new Date().toISOString()
            })),

            handleBatchDailyCommit: (areaIds, itemIds) => set((state) => {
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

                return { areas: newAreas, lastUpdated: new Date().toISOString() };
            }),

            handleAddIntention: (areaId, item) => set((state) => {
                const area = state.areas[areaId];
                if (!area) return state;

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

                return {
                    areas: {
                        ...state.areas,
                        [areaId]: { ...area, items: [...area.items, newItem] }
                    },
                    lastUpdated: new Date().toISOString()
                };
            }),

            handleIntegrateIntervention: (areaId, itemId, text) => set((state) => {
                const area = state.areas[areaId];
                if (!area) return state;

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

                return {
                    areas: {
                        ...state.areas,
                        [areaId]: { ...area, items: [...updatedItems, newProtocol] }
                    },
                    lastUpdated: new Date().toISOString()
                };
            }),

            handleSaveArchitectureLog: (log, gratitudeContent) => set((state) => {
                const updates: Partial<AppState> = {
                    architectureLogs: [...state.architectureLogs, log],
                    lastUpdated: new Date().toISOString()
                };

                if (gratitudeContent && gratitudeContent.trim()) {
                    const newEntry: GratitudeEntry = {
                        id: Date.now().toString(),
                        userId: state.user?.id || '',
                        date: new Date().toISOString(),
                        content: gratitudeContent,
                        feelingIcon: '✨'
                    };
                    updates.gratitudeEntries = [newEntry, ...state.gratitudeEntries];
                }

                return updates;
            }),

            updateAreaPartial: (id, updates) => set((state) => ({
                areas: { ...state.areas, [id]: { ...state.areas[id], ...updates } },
                lastUpdated: new Date().toISOString(),
            })),

            addArea: (title, icon) => set((state) => {
                const id = `custom-${Date.now()}`;
                const newArea: IntentionArea = {
                    id, title, icon, items: [], affirmations: '', alignmentScore: 50, visible: true, isCustom: true
                };
                return {
                    areas: { ...state.areas, [id]: newArea },
                    lastUpdated: new Date().toISOString(),
                };
            }),

            deleteArea: (id) => set((state) => {
                const newAreas = { ...state.areas };
                delete newAreas[id];
                return { areas: newAreas, lastUpdated: new Date().toISOString() };
            }),

            updateNotificationSettings: (settings) => set((state) => ({
                notificationSettings: { ...state.notificationSettings, ...settings },
                lastUpdated: new Date().toISOString(),
            })),

            updateVision: (vision) => set((state) => ({
                futureSelfVision: { ...state.futureSelfVision, ...vision },
                lastUpdated: new Date().toISOString()
            })),

            addFutureSelfLetter: (content, deliveryDate) => set((state) => {
                const newLetter: FutureSelfLetter = {
                    id: Date.now().toString(),
                    userId: state.user?.id || '',
                    dateCreated: new Date().toISOString(),
                    deliveryDate, content, isDelivered: false
                };
                return {
                    futureSelfLetters: [...state.futureSelfLetters, newLetter],
                    lastUpdated: new Date().toISOString()
                };
            }),

            handleSetPersona: (id) => set({ activePersonaId: id }),

            handleIncrementStreak: () => set((state) => {
                const today = new Date().toISOString().split('T')[0];
                const alreadyCoherent = state.coherentDates.includes(today);
                if (alreadyCoherent) return state;
                return {
                    alignmentStreak: state.alignmentStreak + 1,
                    coherentDates: [...state.coherentDates, today],
                    lastUpdated: new Date().toISOString()
                };
            }),

            handleMarkIntroSeen: (id) => set((state) => ({
                voiceIntroductionsSeen: [...new Set([...state.voiceIntroductionsSeen, id])],
                lastUpdated: new Date().toISOString()
            })),

            handleSaveVaultNote: (note) => set((state) => {
                const exists = state.vaultNotes.find(n => n.id === note.id);
                const newNotes = exists
                    ? state.vaultNotes.map(n => n.id === note.id ? note : n)
                    : [...state.vaultNotes, note];
                return { vaultNotes: newNotes, lastUpdated: new Date().toISOString() };
            }),

            handleDeleteVaultNote: (id) => set((state) => ({
                vaultNotes: state.vaultNotes.filter(n => n.id !== id),
                lastUpdated: new Date().toISOString()
            })),

            handleReorderIntentions: (orderedIds) => set((state) => {
                const newAreas = { ...state.areas };
                orderedIds.forEach((id, index) => {
                    for (const areaId in newAreas) {
                        const area = newAreas[areaId];
                        const itemIdx = area.items.findIndex(i => i.id === id);
                        if (itemIdx !== -1) {
                            const updatedItems = [...area.items];
                            updatedItems[itemIdx] = { ...updatedItems[itemIdx], sortOrder: index };
                            newAreas[areaId] = { ...area, items: updatedItems };
                            break;
                        }
                    }
                });
                return { areas: newAreas, lastUpdated: new Date().toISOString() };
            }),

            handleAddCustomPersona: (persona) => set((state) => ({
                customPersonas: [...state.customPersonas, persona],
                lastUpdated: new Date().toISOString()
            })),

            handleDeleteCustomPersona: (id) => set((state) => ({
                customPersonas: state.customPersonas.filter(p => p.id !== id),
                lastUpdated: new Date().toISOString()
            })),

            saveMorningCheckIn: (date, morning) => set((state) => ({
                dailyCheckIns: {
                    ...state.dailyCheckIns,
                    [date]: { ...(state.dailyCheckIns[date] || { date }), date, morning }
                },
                lastUpdated: new Date().toISOString()
            })),

            saveEveningCheckIn: (date, evening) => set((state) => {
                const now = new Date().toISOString();
                const stamp = Date.now();
                const newGratitude: GratitudeEntry[] = evening.gratitudes
                    .map(g => g.trim())
                    .filter(Boolean)
                    .map((content, i) => ({
                        id: `${stamp}-g${i}`,
                        userId: state.user?.id || '',
                        date,
                        content,
                        feelingIcon: 'GROWTH'
                    }));
                const newNotes: VaultNote[] = [];
                if (evening.win.trim()) {
                    newNotes.push({ id: `win-${stamp}`, title: `Win: ${date}`, content: evening.win.trim(), category: 'Evidence', dateAdded: now });
                }
                if (evening.thought.trim() && evening.reframe.trim()) {
                    newNotes.push({
                        id: `reframe-${stamp}`,
                        title: `Reframe: ${date}`,
                        content: `Old thought: ${evening.thought.trim()}\nNew thought: ${evening.reframe.trim()}`,
                        category: 'Reframe',
                        dateAdded: now
                    });
                }
                return {
                    dailyCheckIns: {
                        ...state.dailyCheckIns,
                        [date]: { ...(state.dailyCheckIns[date] || { date }), date, evening }
                    },
                    gratitudeEntries: [...newGratitude, ...state.gratitudeEntries],
                    vaultNotes: [...state.vaultNotes, ...newNotes],
                    lastUpdated: now
                };
            }),

            toggleItemCompletion: (areaId, itemId, date) => set((state) => {
                const area = state.areas[areaId];
                if (!area) return state;
                const items = area.items.map(i => {
                    if (i.id !== itemId) return i;
                    const done = i.dailyCompletions || [];
                    return {
                        ...i,
                        dailyCompletions: done.includes(date) ? done.filter(d => d !== date) : [...done, date]
                    };
                });
                return { areas: { ...state.areas, [areaId]: { ...area, items } }, lastUpdated: new Date().toISOString() };
            }),

            saveGoal: (goal) => set((state) => ({
                goals: state.goals.some(g => g.id === goal.id)
                    ? state.goals.map(g => (g.id === goal.id ? goal : g))
                    : [...state.goals, goal],
                lastUpdated: new Date().toISOString()
            })),

            toggleGoalMilestone: (goalId, milestoneId) => set((state) => ({
                goals: state.goals.map(g => g.id !== goalId ? g : {
                    ...g,
                    milestones: g.milestones.map(m => (m.id === milestoneId ? { ...m, done: !m.done } : m))
                }),
                lastUpdated: new Date().toISOString()
            })),

            setGoalStatus: (goalId, status) => set((state) => ({
                goals: state.goals.map(g => (g.id === goalId ? { ...g, status } : g)),
                lastUpdated: new Date().toISOString()
            })),

            saveWeeklyPlan: (plan) => set((state) => ({
                weeklyPlans: {
                    ...state.weeklyPlans,
                    [plan.weekStart]: { ...(state.weeklyPlans[plan.weekStart] || {}), ...plan }
                },
                lastUpdated: new Date().toISOString()
            })),

            togglePriorityDone: (weekStart, priorityId) => set((state) => {
                const plan = state.weeklyPlans[weekStart];
                if (!plan) return state;
                return {
                    weeklyPlans: {
                        ...state.weeklyPlans,
                        [weekStart]: { ...plan, priorities: plan.priorities.map(p => (p.id === priorityId ? { ...p, done: !p.done } : p)) }
                    },
                    lastUpdated: new Date().toISOString()
                };
            }),

            togglePriorityTick: (date, priorityId) => set((state) => {
                const day = state.dailyCheckIns[date] || { date };
                const ticks = day.priorityTicks || [];
                return {
                    dailyCheckIns: {
                        ...state.dailyCheckIns,
                        [date]: { ...day, priorityTicks: ticks.includes(priorityId) ? ticks.filter(t => t !== priorityId) : [...ticks, priorityId] }
                    },
                    lastUpdated: new Date().toISOString()
                };
            }),

            saveWeeklyReview: (weekStart, review) => set((state) => ({
                weeklyPlans: {
                    ...state.weeklyPlans,
                    [weekStart]: { ...(state.weeklyPlans[weekStart] || { weekStart, priorities: [] }), review }
                },
                lastUpdated: new Date().toISOString()
            })),

            setFocusAreas: (quarter, areaIds) => set((state) => ({
                focusAreas: { ...(state.focusAreas || {}), [quarter]: areaIds.slice(0, 5) },
                lastUpdated: new Date().toISOString()
            })),

            saveLifeWheel: (wheel) => set((state) => ({
                lifeWheels: [...state.lifeWheels.filter(w => w.id !== wheel.id), wheel].sort((a, b) => a.date.localeCompare(b.date)),
                lastUpdated: new Date().toISOString()
            })),

            checkSystems: () => set((state) => {
                let updated = false;
                let updates: Partial<AppState> = {};

                const { reminderEnabled, reminderTime, lastReminderSentDate } = state.notificationSettings;
                const now = new Date();
                const today = now.toISOString().split('T')[0];
                const currentTimeStr = now.toTimeString().slice(0, 5);

                if (reminderEnabled && lastReminderSentDate !== today && currentTimeStr >= reminderTime) {
                    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
                        try {
                            new Notification('Gratitude Check! ✨', {
                                body: 'Pause for a moment of thanks. Anchor your wins in the Intention Architect.',
                                icon: '/icons/icon-192.png',
                                silent: false
                            });
                        } catch { /* phones only allow service-worker notifications */ }
                        updates.notificationSettings = { ...state.notificationSettings, lastReminderSentDate: today };
                        updated = true;
                    }
                }

                if (state.user && state.user.isVerified) {
                    const currentNotifications = [...(state.user.notifications || [])];

                    if (!currentNotifications.some(n => n.id === 'welcome-blueprint')) {
                        currentNotifications.push({
                            id: 'welcome-blueprint',
                            subject: 'Welcome to Your Workspace',
                            body: `Your journey is personal. All life dimensions are active for your review.`,
                            ctaLabel: 'Review Profile',
                            ctaAction: 'profile',
                            dateSent: now.toISOString(),
                            isRead: false,
                            type: 'onboarding'
                        });
                        updates.user = { ...state.user, notifications: currentNotifications };
                        updated = true;
                    }
                }

                if (updated) {
                    return updates;
                }
                return state;
            })

        }),
        {
            name: 'intention-architect-state',
            // Optional: Ensure areas are merged correctly with INITIAL_AREAS on hydration
            merge: (persistedState: any, currentState) => {
                if (!persistedState) return currentState;
                const mergedAreas = { ...INITIAL_AREAS };
                if (persistedState.areas) {
                    Object.keys(persistedState.areas).forEach(id => {
                        mergedAreas[id] = {
                            ...INITIAL_AREAS[id],
                            ...persistedState.areas[id]
                        };
                    });
                }
                return {
                    ...currentState,
                    ...persistedState,
                    areas: mergedAreas
                };
            }
        }
    )
);
