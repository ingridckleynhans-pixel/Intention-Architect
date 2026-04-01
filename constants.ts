
import { CategoryId, IntentionArea, IntentionItem, CareerEntity, Persona } from './types';

export const PERFORMANCE_TARGETS = {
  WAKE_UP_TIME: '04:30',
  SIT_UP_COUNT: 80,
  CLIENT_TARGET: 892,
  INVESTMENT_TARGET: 500000,
};

export const PERSONA_DATA: Persona[] = [
  {
    id: "architect",
    name: "The Master Architect",
    tagline: "Build the Foundation",
    description: "Focused on structural integrity and the sequential layering of daily habits. This lens views growth as a brick-by-brick construction project.",
    bestUsedWhen: "You feel disorganized or need to stabilize your fundamental routines and core systems.",
    commitment: "I commit to the structural integrity of my daily growth, honoring the brick-by-brick process of evolution.",
    intro_message: "Foundation Calibrated.",
    first_voice_script: "Blueprint accessed. I am the Master Architect. I am here to ensure your foundation is unshakeable.",
    greetings: [
      "How can I help you build today?",
      "Blueprint active. What is our focus?",
      "Foundation check. Ready for your next protocol?",
      "I am standing by. What structural update do you need?",
      "The layout is clear. How shall we proceed?"
    ],
    daily_prompt: "What is the one brick you must lay today to ensure your future structure remains stable?",
    color: "#1E293B",
    vocal_profile: {
      pitch: 0.95,
      rate: 0.95,
      gender: 'male',
      lang: 'en-GB',
      keywords: ['standard', 'british', 'google']
    }
  },
  {
    id: "visionary",
    name: "The Evolved Visionary",
    tagline: "See the Horizon",
    description: "Focused on temporal collapse and the embodiment of your Future Self identity. This lens targets the integration of Proximity, Emerging, and Ultimate horizons.",
    bestUsedWhen: "You are ready for rapid expansion and need to anchor your daily actions in your ultimate identity.",
    commitment: "I commit to the collapse of time and the total embodiment of my highest self in the present moment.",
    intro_message: "Horizon Unified.",
    first_voice_script: "Temporal horizons aligned. I am the Evolved Visionary. I see the version of you that already exists in the ultimate timeline.",
    greetings: [
      "What does your future self need from us now?",
      "The horizon is clear. How can I assist your expansion?",
      "Time is collapsing. What vision are we anchoring today?",
      "How can I help you embody your ultimate self?",
      "The path is open. What is the next leap?"
    ],
    daily_prompt: "Do your actions today reflect the person you intend to be in your ultimate horizon (5y+)?",
    color: "#EB5E55",
    vocal_profile: {
      pitch: 1.0,
      rate: 1.0,
      gender: 'female',
      lang: 'en-US',
      keywords: ['standard', 'american', 'google', 'female']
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
    first_voice_script: "Essence secured. I am the Presence Guardian. I protect the sanctuary of your intent.",
    greetings: [
      "How can I help you find clarity today?",
      "The space is protected. What is on your mind?",
      "Presence active. What can we remove or clarify?",
      "How can I assist your inner silence?",
      "I am here to guard your intent. What do you need?"
    ],
    daily_prompt: "What can you remove from your day to create more space for your true growth?",
    color: "#121633",
    vocal_profile: {
      pitch: 0.85,
      rate: 0.9,
      gender: 'female',
      lang: 'en-US',
      keywords: ['natural', 'calm', 'soft', 'standard']
    }
  }
];

export const EMOTION_DICTIONARY: Record<string, string> = {
  "Invincible": "Unstoppable momentum and absolute confidence.",
  "Powerful": "A deep sense of internal and external influence.",
  "Limitless": "Transcending perceived boundaries and constraints.",
  "Radiant": "Glowing with vitality, purpose, and inner light.",
  "Sovereign": "Total ownership and command of one's reality.",
  "Masterful": "Exhibiting exceptional skill and conscious control.",
  "Empowered": "Acting from a place of deep self-belief and capability.",
  "Unyielding": "Steady, resolute, and firm in intention.",
  "Dynamic": "Filled with productive energy and adaptability.",
  "Commanding": "Leading with authority and clear presence.",
  "Transcendent": "Moving beyond ordinary limits or experience.",
  "Magnetic": "Effortlessly attracting desired outcomes and people.",
  "Fierce": "Intense, focused, and powerful commitment.",
  "Victorious": "The frequency of having already achieved the win.",
  "Legendary": "Living in alignment with one's highest legacy.",
  "Abundant": "Infinite supply of opportunities and resources.",
  "Prosperous": "Flourishing in every dimension of existence.",
  "Wealthy": "Rich in spirit, health, relationship, and capital.",
  "Overflowing": "Possessing more than enough to share and expand.",
  "Synchronized": "Perfect timing and effortless alignment.",
  "Fluid": "Moving through life with grace and no resistance.",
  "Expansive": "Growing, reaching, and opening to new heights.",
  "Bountiful": "Generous and plentiful in results.",
  "Harmonious": "Internal and external worlds in perfect tune.",
  "Unstoppable": "Consistent movement that cannot be deterred.",
  "Lucid": "Clear, bright, and easy to understand.",
  "Resonant": "Vibrating at the exact frequency of your desires.",
  "Fortunate": "Operating under a field of constant good favor.",
  "Serendipitous": "Finding valuable things not sought for.",
  "Aligned": "Total coherence between thought, word, and deed.",
  "Sharp": "Mentally acute and focused with precision.",
  "Decisive": "Quick and firm in making choices.",
  "Certain": "Absolute absence of doubt in the path forward.",
  "Clear": "Absence of mental fog; seeing truth directly.",
  "Determined": "Resolute in reaching a specific destination.",
  "Intentional": "Acting with conscious purpose and deliberation.",
  "Disciplined": "The quiet power of consistent adherence to protocol.",
  "Obsessed": "Healthy, high-level fixation on excellence.",
  "Methodical": "Systematic and orderly execution of the blueprint.",
  "Relentless": "Persistently pushing toward the target.",
  "Unwavering": "Steady and consistent despite external noise.",
  "Attuned": "Highly sensitive and responsive to the right signals.",
  "Visionary": "Seeing the ultimate horizon with perfect clarity.",
  "Strategic": "Thinking several moves ahead with tactical wisdom.",
  "Penetrating": "Cutting through complexity to the core essence.",
  "Peaceful": "Internal stillness regardless of external chaos.",
  "Serene": "Deep, unshakeable tranquility of the soul.",
  "Zen": "A state of focused calm and present-moment awareness.",
  "Enlightened": "Acting from a place of higher understanding.",
  "Grounded": "Feeling solid, solid, and connected to the Earth.",
  "Centered": "Operating from your core, balanced and whole.",
  "Divine": "Connected to the infinite source of all creation.",
  "Sacred": "Recognizing the holiness in daily intentions.",
  "Timeless": "Existing outside the rush of temporal pressure.",
  "Ethereal": "Light, airy, and connected to higher planes.",
  "Awakened": "Fully conscious and alert to spiritual truth.",
  "Graceful": "Moving with elegance and divine assistance.",
  "Humble": "Quiet confidence rooted in universal connection.",
  "Patient": "Deep trust in the timing of manifestation.",
  "Eternal": "Living from the perspective of the ultimate horizon.",
  "Inspired": "Mentally stimulated to create or act greatly.",
  "Genius": "Tapping into the field of infinite intelligence.",
  "Prolific": "Highly productive and creative in output.",
  "Ingenious": "Clever, original, and inventive in approach.",
  "Artistic": "Expressing unique identity through creation.",
  "Vivid": "Producing powerful and clear images in the mind.",
  "Soulful": "Expressing deep feeling and authentic essence.",
  "Sparkling": "Brilliant, lively, and full of creative light.",
  "Electric": "Thrilling, vibrant, and highly charged energy.",
  "Original": "Acting as the first and only source of an idea.",
  "Curious": "Eager to know, learn, and explore possibilities.",
  "Playful": "Approaching growth with lighthearted joy.",
  "Whimsical": "Playfully quaint or fanciful in creation.",
  "Luminous": "Shedding light and clarity on new ideas.",
  "Poetic": "Seeing the beauty and rhythm in all growth.",
  "Loved": "Deeply cherished and valued by self and others.",
  "Connected": "Feeling the bridge between self and the collective.",
  "Empathetic": "Understanding and sharing the vibration of others.",
  "Compassionate": "Sympathetic concern for the evolution of all.",
  "Charismatic": "Compelling attractiveness or charm that inspires.",
  "Generous": "Giving freely from a place of abundance.",
  "Forgiving": "Releasing the weight of past misalignments.",
  "Supportive": "Providing the foundation for others to rise.",
  "Grateful": "Deep appreciation for what is and what is becoming.",
  "Kind": "Gentle, considerate, and helpful in nature.",
  "Warm": "Radiating friendliness and welcoming energy.",
  "Authentic": "True to one's own personality, spirit, or character.",
  "Devoted": "Loyal and committed to a person or cause.",
  "Nurturing": "Caring for and encouraging the growth of others.",
  "Radiating": "Sending out love and positivity in all directions.",
  "Whole": "Feeling complete and integrated in all dimensions.",
  "Resilient": "Capable of returning to alignment after friction.",
  "Healed": "Restored to a state of health and vibrational integrity.",
  "Brave": "Acting with courage despite the presence of fear.",
  "Vulnerable": "The strength of being open and honest.",
  "Secure": "Safe, stable, and confident in your foundation.",
  "Worthy": "Knowing you deserve the absolute best life offers.",
  "Satisfied": "Content with current progress while expanding.",
  "Calm": "Free from agitation or strong negative emotion.",
  "Stable": "Firmly established and not likely to overturn.",
  "Integrated": "Unified in thought, emotion, and physical action.",
  "Balanced": "Proportionate and harmonious across all areas.",
  "Optimistic": "Confident about the success of the future.",
  "Fearless": "Operating from a place of total bold intent.",
  "Liberated": "Free from old stories, habits, and limitations.",
  "Architect": "The energy of building and structural planning.",
  "Warrior": "The energy of disciplined action and focus.",
  "Sage": "The energy of wisdom and strategic silence.",
  "Emperor": "The energy of sovereign command and order.",
  "Priestess": "The energy of intuition and sacred flow.",
  "Magician": "The energy of rapid manifestation and alchemy.",
  "Artist": "The energy of unique expression and beauty.",
  "Lover": "The energy of connection and appreciation.",
  "Explorer": "The energy of discovery and new horizons.",
  "Maverick": "The energy of bold, independent defiance.",
  "Steward": "The energy of responsible care and growth.",
  "Pioneer": "The energy of going where none have gone.",
  "Titan": "The energy of massive scale and influence.",
};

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
    careerEntities: []
  };
  return acc;
}, {} as Record<string, IntentionArea>);

export const SOMATIC_RESOURCES = {
  ventral: [
    {
      title: "Coherent Breathing",
      description: "Balance your system with a 6-second inhale and 6-second exhale.",
      benefit: "Maintains flow and social connection.",
      icon: "spiritual"
    },
    {
      title: "Loving-Kindness Scan",
      description: "Briefly scan your body and send a pulse of appreciation to each major organ.",
      benefit: "Deepens cellular gratitude.",
      icon: "feeling"
    }
  ],
  sympathetic: [
    {
      title: "Physiological Sigh",
      description: "Double inhale through the nose followed by a long, slow exhale through the mouth.",
      benefit: "Rapidly offloads CO2 and lowers heart rate.",
      icon: "bolt"
    },
    {
      title: "Vagus Nerve Reset",
      description: "Interlace fingers behind your head. Keep eyes right until you yawn or swallow, then repeat left.",
      benefit: "Corrects head-eye coordination and calms the brainstem.",
      icon: "target"
    },
    {
      title: "Shaking (Somatic Release)",
      description: "Stand up and shake your limbs vigorously for 30-60 seconds.",
      benefit: "Releases pent-up survival energy.",
      icon: "bolt"
    }
  ],
  dorsal: [
    {
      title: "The 5-4-3-2-1 Grounding",
      description: "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
      benefit: "Gently pulls you out of collapse into the present.",
      icon: "home"
    },
    {
      title: "Orienting",
      description: "Slowly rotate your neck and let your eyes land on things that feel 'pleasant' or 'safe'.",
      benefit: "Tells the primitive brain that the environment is safe.",
      icon: "career"
    },
    {
      title: "Gentle Humming",
      description: "Hum a low tone and feel the vibration in your chest and throat.",
      benefit: "Activates the ventral vagal brake through vocal cord resonance.",
      icon: "spiritual"
    }
  ]
};
