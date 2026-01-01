
import { CategoryId, IntentionArea, IntentionItem, CareerEntity } from './types';

export const PERFORMANCE_TARGETS = {
  WAKE_UP_TIME: '04:30',
  SIT_UP_COUNT: 80,
  CLIENT_TARGET: 892,
  INVESTMENT_TARGET: 500000,
};

export const PERSONA_DATA = [
  {
    id: "architect",
    name: "The Master Architect",
    tagline: "Build the Foundation",
    description: "Focused on structural integrity and the sequential layering of daily habits. This lens views growth as a brick-by-brick construction project.",
    bestUsedWhen: "You feel disorganized or need to stabilize your fundamental routines and core systems.",
    commitment: "I commit to the structural integrity of my daily growth, honoring the brick-by-brick process of evolution.",
    intro_message: "Foundation Calibrated.",
    first_voice_script: "Blueprint accessed. I am the Master Architect. I am here to ensure your foundation is unshakeable. What brick shall we lay today?",
    calibration_script: "Architectural frequency test. I am the Master Architect. Vocal parameters are set to British Neural Ryan. Foundation secured.",
    daily_prompt: "What is the one brick you must lay today to ensure your future structure remains stable?",
    color: "#7B8C7E",
    vocal_profile: { 
      pitch: 0.9, 
      rate: 1.0, 
      gender: 'male', 
      lang: 'en-GB', 
      keywords: ['ryan', 'british', 'google', 'neural'] 
    }
  },
  {
    id: "visionary",
    name: "The Evolved Visionary",
    tagline: "See the Horizon",
    description: "Focused on temporal collapse and the embodiment of your Future Self identity. This lens targets the integration of Immediate, Emergent, and Legacy horizons.",
    bestUsedWhen: "You are ready for rapid expansion and need to anchor your daily actions in your ultimate identity.",
    commitment: "I commit to the collapse of time and the total embodiment of my highest self in the present moment.",
    intro_message: "Horizon Unified.",
    first_voice_script: "Temporal horizons aligned. I am the Evolved Visionary. I see the version of you that already exists in the ultimate timeline. Let us collapse the distance.",
    calibration_script: "Temporal frequency test. I am the Evolved Visionary. Vocal parameters are set to US Neural Aria. Horizon unified.",
    daily_prompt: "Do your actions today reflect the person you intend to be in your ultimate horizon?",
    color: "#D4AF37",
    vocal_profile: { 
      pitch: 1.1, 
      rate: 1.0, 
      gender: 'female', 
      lang: 'en-US', 
      keywords: ['aria', 'expressive', 'warm', 'neural', 'google'] 
    }
  },
  {
    id: "guardian",
    name: "The Presence Guardian",
    tagline: "Protect the Intent",
    description: "Focused on energetic protection and the removal of non-essential friction. This lens prioritizes essence and clarity over pure volume.",
    bestUsedWhen: "You feel overwhelmed by external noise and need to return to your core intentional frequency.",
    commitment: "I commit to the protection of my essence and the radical removal of all friction that delays my true growth.",
    intro_message: "Presence Secured.",
    first_voice_script: "Essence secured. I am the Presence Guardian. I protect the sanctuary of your intent. Let us find the silence.",
    calibration_script: "Essence frequency test. I am the Presence Guardian. Vocal parameters are set to AU Neural Natasha. Presence secured.",
    daily_prompt: "What can you remove from your day to create more space for your true growth?",
    color: "#E76F51",
    vocal_profile: { 
      pitch: 0.8, 
      rate: 1.0, 
      gender: 'female', 
      lang: 'en-AU', 
      keywords: ['natasha', 'calm', 'soft', 'natural', 'neural'] 
    }
  }
];

export interface Emotion {
  name: string;
  description: string;
}

export interface EmotionCategory {
  title: string;
  icon: string;
  emotions: Emotion[];
}

export const EMOTION_DICTIONARY: Record<string, string> = {
  "Able": "Possessing the power, skill, and resources to achieve your desires.",
  "Abundant": "A deep recognition of the infinite supply of opportunities and goodness available.",
  "Achieving": "The dynamic energy of being in the process of reaching your milestones.",
  "Authentic": "The freedom of acting in total alignment with your true self.",
  "Aware": "A conscious state of observing your thoughts and environment.",
  "Balanced": "A centered feeling where all areas of life are in harmony.",
  "Brave": "Acting with courage even when fear is present.",
  "Capable": "The inner knowing that you have what it takes to succeed.",
  "Certain": "Absolute clarity and absence of doubt regarding your path.",
  "Clear": "Absence of mental fog; seeing exactly what needs to be done.",
  "Committed": "The iron-willed dedication to follow through on your intentions.",
  "Confident": "Self-assurance arising from an appreciation of your own qualities.",
  "Decisive": "The power to choose your path quickly and with conviction.",
  "Disciplined": "The quiet power of consistent action toward your goals.",
  "Empowered": "A deep sense of being in control of your own destiny.",
  "Focused": "Laser-like attention on what truly matters.",
  "Free": "Total liberation from internal and external constraints.",
  "Grounded": "Feeling solid, stable, and connected to the Earth.",
  "Inspired": "Feeling mentally stimulated to do something great.",
  "Invincible": "The high-vibe belief that nothing can stop your spirit.",
  "Joyful": "An intense, radiant feeling of delight and safety.",
  "Liberated": "Set free from old stories, habits, and fears.",
  "Masterful": "Acting with great skill and commanding authority.",
  "Mindful": "Total awareness of the present moment.",
  "Motivated": "A strong inner drive to take massive action.",
  "Powerful": "The capacity to exert great force and effect change.",
  "Present": "Fully inhabiting this exact moment in time.",
  "Radiant": "Glowing with inner light, health, and happiness.",
  "Resolute": "Admirably purposeful, determined, and unwavering.",
  "Successful": "Accomplishing your desired aims and results.",
  "Wealthy": "A mindset of having more than enough of enough of everything.",
  "Wise": "Having the experience and knowledge to act rightly.",
  "Worthy": "Knowing deep in your soul that you deserve the best."
};

export const FEELINGS_LIBRARY: EmotionCategory[] = [
  {
    title: "Core Alignments",
    icon: "star",
    emotions: [
      { name: "Radiant", description: "Glowing with internal mastery." },
      { name: "Worthy", description: "Deserving of absolute abundance." },
      { name: "Empowered", description: "Total control over results." }
    ]
  },
  {
    title: "Vibrational States",
    icon: "spiritual",
    emotions: [
      { name: "Serene", description: "Unshakeable internal peace." },
      { name: "Inspired", description: "Moving with divine speed." },
      { name: "Abundant", description: "Infinite flow of resources." }
    ]
  }
];

export const CATEGORY_CONFIG = [
  { id: CategoryId.IMMEDIATE, title: 'Immediate Focus', icon: 'bolt' },
  { id: CategoryId.HEALTH, title: 'Health & Vitality', icon: 'sprout' },
  { id: CategoryId.RELATIONSHIPS, title: 'Primary Relationship', icon: 'feeling' },
  { id: CategoryId.FRIENDSHIP, title: 'Friendship & Social', icon: 'friendship' },
  { id: CategoryId.PARENTING, title: 'Parenting & Legacy', icon: 'parenting' },
  { id: CategoryId.CAREER, title: 'Career Path', icon: 'career' },
  { id: CategoryId.SPIRITUAL, title: 'Spiritual Growth', icon: 'spiritual' },
  { id: CategoryId.ENVIRONMENT, title: 'Home & Environment', icon: 'home' },
  { id: CategoryId.FINANCIAL, title: 'Financial Freedom', icon: 'diamond' },
  { id: CategoryId.FUN, title: 'Fun & Recreation', icon: 'target' },
];

const createImmediateItems = (): IntentionItem[] => [
  {
    id: '1',
    userId: 'system',
    result: 'I intend to live every day, present in the moment, fully aware of myself.',
    thought: 'I am in control of my thoughts.',
    feeling: 'Content, Empowered',
    action: 'Focus on the task at hand.',
    status: 'on-track',
    goalDate: 'Daily'
  }
];

const createDefaultCareerEntities = (): CareerEntity[] => [
  { 
    id: 'business-a', 
    name: 'Business A', 
    type: 'Business', 
    isPriority: true,
    metrics: { 
      alignmentScore: 50, 
      growthGoals: []
    }
  },
  { 
    id: 'business-b', 
    name: 'Business B', 
    type: 'Business', 
    isPriority: false,
    metrics: { 
      alignmentScore: 50, 
      growthGoals: []
    }
  }
];

export const INITIAL_AREAS: Record<string, IntentionArea> = CATEGORY_CONFIG.reduce((acc, cat) => {
  acc[cat.id] = {
    id: cat.id,
    title: cat.title,
    icon: cat.icon,
    items: cat.id === CategoryId.IMMEDIATE ? createImmediateItems() : [],
    affirmations: '',
    alignmentScore: 50,
    visible: true,
    subCategories: [],
    careerEntities: cat.id === CategoryId.CAREER ? createDefaultCareerEntities() : undefined
  };
  return acc;
}, {} as Record<string, IntentionArea>);
