
export enum CategoryId {
  IMMEDIATE = 'immediate',
  HEALTH = 'health',
  RELATIONSHIPS = 'relationships',
  FRIENDSHIP = 'friendship',
  PARENTING = 'parenting',
  CAREER = 'career',
  SPIRITUAL = 'spiritual',
  ENVIRONMENT = 'environment',
  FINANCIAL = 'financial',
  FUN = 'fun'
}

export type ItemStatus = 'not-started' | 'on-track' | 'delayed' | 'completed';
export type TimeHorizon = 'proximity' | 'emerging' | 'ultimate';
export type MilestoneStatus = 'on-track' | 'attention' | 'delayed' | 'completed';
export type VagalState = 'ventral' | 'sympathetic' | 'dorsal';

export interface Persona {
  id: string;
  name: string;
  tagline: string;
  description: string;
  bestUsedWhen: string;
  commitment: string;
  intro_message: string;
  first_voice_script: string;
  greetings: string[];
  daily_prompt: string;
  color: string;
  vocal_profile: {
    pitch: number;
    rate: number;
    gender: 'male' | 'female';
    lang: string;
    keywords: string[];
  };
}

export enum ProfessionalMode {
  SOLO_CAREER = 'SOLO_CAREER',
  BUSINESS_OWNER = 'BUSINESS_OWNER',
  HYBRID_ARCHITECT = 'HYBRID_ARCHITECT',
  VENTURE_ARCHITECT = 'VENTURE_ARCHITECT'
}

export interface Milestone {
  id: string;
  label: string;
  targetDate: string;
  status: MilestoneStatus;
  achievements?: string;
  emotions?: string;
}

export interface CoherenceWeights {
  protocol: number;
  emotion: number;
  identity: number;
}

export interface NotificationMessage {
  id: string;
  subject: string;
  body: string;
  ctaLabel: string;
  ctaAction: string;
  dateSent: string;
  isRead: boolean;
  type: 'onboarding' | 'system' | 'coaching';
}

export interface UserProfile {
  id: string;
  name: string;
  dob: string;
  email?: string;
  isVerified?: boolean;
  registeredAt: string;
  onboardingStep: number;
  notifications: NotificationMessage[];
  profilePicture: string | null;
  profilePictureTransform?: {
    scale: number;
    x: number;
    y: number;
  };
  themePreference: 'light' | 'dark';
  coherenceWeights?: CoherenceWeights;
  professionalMode?: ProfessionalMode;
}

export interface PhysicalActivity {
  id: string;
  label: string;
  value: number;
  unit: string;
}

export interface ArchitectureLog {
  id: string;
  userId: string;
  date: string;
  wakeUpTime: string;
  physicalActivities: PhysicalActivity[];
  meditationMinutes: number;
  financials: {
    investmentContribution: number;
    debtReduction: number;
    currentBalance: number;
  };
  business: {
    attorneyCount: number;
    activeClients: number;
    feeCollectionRate: number;
  };
  emotionalState: {
    intended: string;
    actual: string;
    intensity: number;
    vagalState: VagalState;
  };
  brainDump: string;
  sentimentScore: number;
  coherenceScore: number;
}

export type CareerEntityType = 'Employment' | 'Business' | 'Project';
export type CareerEntityStatus = 'Active' | 'Building' | 'Planned';
export type MetricType = 'fixed' | 'percentage';
export type DisplayMode = 'counter' | 'slider' | 'input';

export interface MetricGauge {
  id: string;
  label: string;
  enabled: boolean;
  type: MetricType;
  displayMode: DisplayMode;
  value: number;
  target: number;
  baseline?: number;
  unit: string;
  isHighImpact?: boolean;
  lastUpdated: string;
}

export interface CareerEntity {
  id: string;
  name: string;
  type: CareerEntityType;
  status: CareerEntityStatus;
  isPrimaryStream: boolean;
  isPriority: boolean;
  metrics: {
    alignmentScore: number;
    growthGoals: MetricGauge[];
  };
}

export interface IntentionItem {
  id: string;
  userId: string;
  result: string;
  thought: string;
  feeling: string;
  action: string;
  affirmations?: string[];
  subType?: string;
  targetHorizon?: TimeHorizon;
  status: ItemStatus;
  goalDate: string;
  completedDate?: string;
  dailyCompletions?: string[];
  milestones?: Milestone[];
  isHighImpact?: boolean;
  linkedEntityId?: string;
  revenueTarget?: number;
  sortOrder?: number;
  goalId?: string;          // linked 90-day goal
}

export interface VaultNote {
  id: string;
  title: string;
  content: string;
  category: string;
  dateAdded: string;
}

export interface AppState {
  user: UserProfile | null;
  areas: Record<string, IntentionArea>;
  gratitudeEntries: GratitudeEntry[];
  architectureLogs: ArchitectureLog[];
  futureSelfVision: FutureSelfVision;
  futureSelfLetters: FutureSelfLetter[];
  vaultNotes: VaultNote[];
  lastUpdated: string;
  notificationSettings: NotificationSettings;
  activePersonaId: string;
  alignmentStreak: number;
  coherentDates: string[];
  voiceIntroductionsSeen: string[];
  isVoiceCalibrated: boolean;
  customPersonas: Persona[];
  dailyCheckIns: Record<string, DailyCheckIn>;
  goals: Goal[];
  weeklyPlans: Record<string, WeeklyPlan>;
  lifeWheels: LifeWheel[];
  focusAreas: Record<string, string[]>;   // quarter (e.g. 2026-Q4) -> pinned area ids, 3 to 5
}

// A self-rating (1-10) of each life area, taken about once a quarter.
export interface LifeWheel {
  id: string;
  date: string;            // local YYYY-MM-DD
  scores: Record<string, number>;
}

export interface GoalMilestone {
  id: string;
  label: string;
  done: boolean;
}

// A 90-day goal inside one life area, stepping toward that area's future-self vision.
export interface Goal {
  id: string;
  areaId: string;
  title: string;
  why: string;
  quarter: string;         // e.g. "2027-Q1"
  milestones: GoalMilestone[];
  status: 'active' | 'done' | 'dropped';
  createdAt: string;
}

export interface WeeklyPriority {
  id: string;
  text: string;
  goalId?: string;
  done: boolean;
}

export interface WeeklyReview {
  wentWell: string;
  learned: string;
  adjust: string;
  completedAt: string;
}

export interface WeeklyPlan {
  weekStart: string;       // local YYYY-MM-DD of the Monday
  priorities: WeeklyPriority[];
  plannedAt?: string;
  review?: WeeklyReview;
}

export interface MorningCheckIn {
  mood: number;            // 1-10
  moodWord: string;
  intendedFeeling: string;
  focusItemIds: string[];  // "areaId::itemId", up to 3
  completedAt: string;
}

export interface EveningCheckIn {
  mood: number;            // 1-10
  gratitudes: string[];
  win: string;
  thought: string;
  reframe: string;
  completedAt: string;
}

export interface DailyCheckIn {
  date: string;            // local YYYY-MM-DD
  morning?: MorningCheckIn;
  evening?: EveningCheckIn;
  priorityTicks?: string[]; // weekly priority ids worked on this day
}

export interface IntentionArea {
  id: string;
  title: string;
  icon: string;
  items: IntentionItem[];
  affirmations: string;
  alignmentScore: number;
  visible: boolean;
  isCustom?: boolean;
  subCategories?: string[];
  careerEntities?: CareerEntity[];
}

export interface GratitudeEntry {
  id: string;
  userId: string;
  date: string;
  content: string;
  feelingIcon?: string;
}

export interface FutureSelfVision {
  areaVisions: Record<string, Record<string, string>>;
}

export interface FutureSelfLetter {
  id: string;
  userId: string;
  dateCreated: string;
  deliveryDate: string;
  content: string;
  isDelivered: boolean;
}

export interface NotificationSettings {
  reminderEnabled: boolean;
  reminderTime: string;
  lastReminderSentDate: string | null;
  showStatusOverlay?: boolean;
}

export interface GapAnalysis {
  areaId: string;
  areaTitle: string;
  misalignment: string;
  correctiveAction: string;
  severity: "low" | "medium" | "high";
}

export interface StrategicIntervention {
  itemId: string;
  areaId: string;
  areaTitle: string;
  originalResult: string;
  lens: string;
  intervention: string;
  insight: string;
}
