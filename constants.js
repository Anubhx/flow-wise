/**
 * constants.js — FlowWise Design System Tokens
 *
 * THIS IS THE SINGLE SOURCE OF TRUTH FOR ALL DESIGN VALUES.
 *
 * Rules:
 * - Never hardcode a color, font size, spacing, or radius in a component.
 * - Always import from this file.
 * - If you change a value here, it updates everywhere in the app.
 * - All monetary amounts in the app are stored in PAISE. Use CURRENCY utils to display.
 *
 * Usage:
 *   import { COLORS, FONTS, SPACING, RADIUS } from '@/constants';
 */

// ─────────────────────────────────────────────
// APP INFO
// ─────────────────────────────────────────────
export const APP = {
  name: 'FlowWise',
  tagline: 'Money for real life',
  version: '1.0.0',
  currency: 'INR',
  currencySymbol: '₹',
  locale: 'en-IN',
  supportEmail: 'support@flowwise.app',
};

// ─────────────────────────────────────────────
// COLORS
// ─────────────────────────────────────────────

/**
 * Base palette — raw hex values.
 * Use COLORS semantic aliases in components, not these directly.
 */
const PALETTE = {
  // Brand
  mint: '#2AFFD6',
  amber: '#FFB547',
  coral: '#FF6B6B',
  blue: '#5B9BFF',
  purple: '#A78BFF',
  slate: '#8B8FA8',

  // Surfaces (dark theme — OLED safe)
  surface00: '#0D0F14',  // Page background (pure base)
  surface01: '#161920',  // Card background
  surface02: '#1E222C',  // Input background, nested card
  surface03: '#252A36',  // Hover state, pressed state bg
  surface04: '#2E3444',  // Active pressed state

  // Text
  text100: '#F0F2F7',    // Primary text (white)
  text70: '#A9ADC1',     // Secondary text, 7.2:1 on surface02
  text55: '#8B8FA8',     // Hints and inactive tabs, 5.0:1 on surface02

  // Borders
  border07: 'rgba(255,255,255,0.07)',   // Default border
  border12: 'rgba(255,255,255,0.12)',   // Emphasized border
  border18: 'rgba(255,255,255,0.18)',   // Strong border

  // Pure
  black: '#000000',
  white: '#FFFFFF',
  transparent: 'transparent',
};

/**
 * Semantic color aliases — USE THESE in components.
 * Named by meaning, not by visual appearance.
 */
export const COLORS = {
  // Backgrounds
  background: PALETTE.surface00,
  surface: PALETTE.surface01,
  surfaceElevated: PALETTE.surface02,
  surfaceHover: PALETTE.surface03,
  surfacePressed: PALETTE.surface04,

  // Text
  textPrimary: PALETTE.text100,
  textSecondary: PALETTE.text70,
  textTertiary: PALETTE.text55,

  // Borders
  border: PALETTE.border07,
  borderEmphasized: PALETTE.border12,
  borderStrong: PALETTE.border18,
  borderControl: '#747991',       // Outline of inputs and buttons, 3:1 or better

  // Brand semantic
  primary: PALETTE.mint,          // Primary CTA, positive values, income
  warning: PALETTE.amber,         // Budget alerts, caution states
  danger: PALETTE.coral,          // Expenses, errors, delete actions
  info: PALETTE.blue,             // Goals, insights, informational
  special: PALETTE.purple,        // Money Mood, premium features
  neutral: PALETTE.slate,         // Labels, disabled, neutral states

  // Home and new work (see DESIGN.md, section 4)
  scrim: 'rgba(0,0,0,0.6)',       // Behind sheets
  onFill: PALETTE.surface00,      // Text and icons on a primary, warning or danger fill
  onFillMuted: '#0B4A40',         // Placeholder on a primary fill
  onFillLine: 'rgba(13,15,20,0.35)', // Divider on a fill

  // Tinted backgrounds (for badges, chips, cards)
  primaryBg: 'rgba(42,255,214,0.10)',
  primaryBorder: 'rgba(42,255,214,0.22)',
  warningBg: 'rgba(255,181,71,0.10)',
  warningBorder: 'rgba(255,181,71,0.22)',
  dangerBg: 'rgba(255,107,107,0.10)',
  dangerBorder: 'rgba(255,107,107,0.22)',
  infoBg: 'rgba(91,155,255,0.10)',
  infoBorder: 'rgba(91,155,255,0.22)',
  specialBg: 'rgba(167,139,255,0.10)',
  specialBorder: 'rgba(167,139,255,0.22)',

  // One colour per category, all 4.5:1 or better on raised surfaces
  category: {
    housing: '#FFB547',
    food: '#FF8A5B',
    transport: '#5B9BFF',
    leisure: '#A78BFF',
    health: '#FF7EB6',
    learning: '#4CC9F0',
    groceries: '#4ADE80',
    fuel: '#E8D44D',
    bills: '#C4A484',
    other: '#A9ADC1',
    salary: '#2AFFD6',
    savings: '#2AFFD6',
    freelance: '#5B9BFF',
    gift: '#FF7EB6',
  },

  // The same, as a wash for selected cards and icon boxes
  categoryBg: {
    housing: 'rgba(255,181,71,0.14)',
    food: 'rgba(255,138,91,0.14)',
    transport: 'rgba(91,155,255,0.14)',
    leisure: 'rgba(167,139,255,0.14)',
    health: 'rgba(255,126,182,0.14)',
    learning: 'rgba(76,201,240,0.14)',
    groceries: 'rgba(74,222,128,0.14)',
    fuel: 'rgba(232,212,77,0.14)',
    bills: 'rgba(196,164,132,0.14)',
    other: 'rgba(169,173,193,0.14)',
    salary: 'rgba(42,255,214,0.14)',
    savings: 'rgba(42,255,214,0.14)',
    freelance: 'rgba(91,155,255,0.14)',
    gift: 'rgba(255,126,182,0.14)',
  },

  // Chart colors (used in donut and bar charts)
  chart: [
    PALETTE.amber,    // Housing — always first (usually largest)
    PALETTE.blue,     // Food
    PALETTE.mint,     // Transport
    PALETTE.coral,    // Leisure
    PALETTE.purple,   // Health
    PALETTE.slate,    // Other
  ],

  // Mood colours (for Money Mood day indicators)
  mood: {
    great: PALETTE.mint,          // Great day
    good: PALETTE.blue,           // Good day
    okay: PALETTE.amber,          // Okay day
    rough: PALETTE.coral,         // Rough day
    greatBg: 'rgba(42,255,214,0.15)',
    goodBg: 'rgba(91,155,255,0.15)',
    okayBg: 'rgba(255,181,71,0.15)',
    roughBg: 'rgba(255,107,107,0.15)',
  },

  // Status badge colors
  status: {
    onTrack: PALETTE.mint,
    onTrackBg: 'rgba(42,255,214,0.10)',
    onTrackBorder: 'rgba(42,255,214,0.22)',
    inProgress: PALETTE.blue,
    inProgressBg: 'rgba(91,155,255,0.10)',
    inProgressBorder: 'rgba(91,155,255,0.22)',
    priority: PALETTE.amber,
    priorityBg: 'rgba(255,181,71,0.10)',
    priorityBorder: 'rgba(255,181,71,0.22)',
    atRisk: PALETTE.coral,
    atRiskBg: 'rgba(255,107,107,0.10)',
    atRiskBorder: 'rgba(255,107,107,0.22)',
  },

  // Navigation tab
  tabActive: PALETTE.mint,
  tabActiveBg: 'rgba(42,255,214,0.10)',
  navBar: '#4A4C52',              // Tab bar pill (design/nav.svg)
  white: PALETTE.white,
};

// ─────────────────────────────────────────────
// TYPOGRAPHY
// ─────────────────────────────────────────────

/**
 * Font families — loaded via expo-google-fonts
 * Display: Syne — for headings, numbers, high-impact text
 * Body: DM Sans — for all body text, labels, descriptions
 */
export const FONTS = {
  // Titles and the wordmark only. Never amounts: Syne has no ₹ and uneven digits.
  display: 'Syne_600SemiBold',
  displayBold: 'Syne_600SemiBold',
  displayMedium: 'Syne_600SemiBold',// Sub-headings
  body: 'DMSans_400Regular',        // Body text, descriptions
  bodyMedium: 'DMSans_500Medium',   // Emphasized body, labels
};

/**
 * Font sizes — 8-step scale
 * All values in pixels for React Native StyleSheet
 */
export const FONT_SIZE = {
  display: 36,   // Hero numbers (balance, large amounts)
  h1: 28,        // Page titles, onboarding headlines
  h2: 22,        // Section titles, screen headings
  h3: 18,        // Sub-section headings, card titles
  h4: 16,        // Card sub-headings, emphasized text
  body: 16,      // Default body text
  bodySmall: 14, // Secondary body, list items
  caption: 12,   // Timestamps, meta info
  label: 12,     // Section labels, badges
};

/**
 * Line heights — paired with font sizes
 */
export const LINE_HEIGHT = {
  display: 40,
  h1: 34,
  h2: 28,
  h3: 24,
  h4: 20,
  body: 22,
  bodySmall: 20,
  caption: 16,
  label: 14,
};

/**
 * Type styles from DESIGN.md, section 3. Use these for new and rebuilt screens.
 * Amounts are always DM Sans: Syne has no ₹ glyph and its digits are uneven.
 */
export const TYPE = {
  amountHero: { fontFamily: FONTS.bodyMedium, fontSize: 88, lineHeight: 88 },
  amountLarge: { fontFamily: FONTS.bodyMedium, fontSize: 32, lineHeight: 38 },
  title: { fontFamily: FONTS.displayMedium, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: FONTS.bodyMedium, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: FONTS.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: FONTS.bodyMedium, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: FONTS.bodyMedium, fontSize: 14, lineHeight: 20 },
  micro: { fontFamily: FONTS.bodyMedium, fontSize: 12, lineHeight: 16 },
};

/**
 * Letter spacing — for labels and tags
 */
export const LETTER_SPACING = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1.0,
};

// ─────────────────────────────────────────────
// SPACING — 4pt base grid
// ─────────────────────────────────────────────

/**
 * All spacing must be a multiple of 4.
 * Never use raw pixel values for margins/padding in components.
 */
export const SPACING = {
  xxs: 4,    // Micro — icon-to-label gap
  xs: 8,     // Extra small — internal component gap
  sm: 12,    // Small — tight row gaps
  md: 16,    // Base — standard component padding
  lg: 20,    // Large — screen horizontal padding
  xl: 24,    // Extra large — section spacing
  xxl: 32,   // 2X large — major section gaps
  xxxl: 40,  // 3X large — screen vertical padding top
  huge: 48,  // Status bar + header clearance
  massive: 56, // Large decorative spacing

  // Semantic spacing aliases
  screenHorizontal: 20,  // Left/right padding for all screens
  cardPadding: 18,       // Internal card padding
  rowGap: 10,            // Gap between list rows
  sectionGap: 24,        // Gap between major sections
  componentGap: 12,      // Gap between related components
  iconToText: 10,        // Gap between icon and label
  chipPadding: 9,        // Internal chip horizontal padding
};

// ─────────────────────────────────────────────
// BORDER RADIUS
// ─────────────────────────────────────────────

export const RADIUS = {
  xs: 4,    // Tags, small badges
  sm: 8,    // Small buttons
  md: 12,   // Inputs, standard components
  lg: 14,   // Chips, medium buttons
  xl: 16,   // Large buttons, CTA
  xxl: 20,  // Cards
  xxxl: 24, // Hero cards, onboarding cards
  card: 20, // Standard card radius
  hero: 24, // Hero/feature card radius
  pill: 999, // Fully rounded (badges, pills)
  circle: 999, // Avatars, icon circles
};

// ─────────────────────────────────────────────
// SHADOWS (for iOS — Android uses elevation)
// ─────────────────────────────────────────────

export const SHADOWS = {
  none: {},
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  card: {
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 5,
  },
};

// ─────────────────────────────────────────────
// ANIMATION / MOTION
// ─────────────────────────────────────────────

export const ANIMATION = {
  // Durations in milliseconds
  duration: {
    micro: 120,       // Button press, toggle, chip select
    reveal: 240,      // Card appear, badge show, toast
    screen: 320,      // Screen transition
    data: 600,        // Progress bar fill, chart draw
    ambient: 3000,    // Pulse animations, breathing
    move: 280,        // Sheets and screens (DESIGN.md)
    change: 200,      // Value swap, status colour change (DESIGN.md)
  },

  // Easing curves
  easing: {
    default: 'ease-out',
    screen: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    data: 'ease-in-out',
    spring: { damping: 15, stiffness: 150 },
  },

  // Stagger delay for list animations
  stagger: 80, // ms per item
};

// ─────────────────────────────────────────────
// CATEGORIES
// ─────────────────────────────────────────────

export const CATEGORIES = [
  { id: 'housing',    label: 'Housing',   color: COLORS.category.housing,   bgColor: COLORS.categoryBg.housing   },
  { id: 'food',       label: 'Food',      color: COLORS.category.food,      bgColor: COLORS.categoryBg.food      },
  { id: 'transport',  label: 'Transport', color: COLORS.category.transport,  bgColor: COLORS.categoryBg.transport  },
  { id: 'leisure',    label: 'Leisure',   color: COLORS.category.leisure,   bgColor: COLORS.categoryBg.leisure   },
  { id: 'health',     label: 'Health',    color: COLORS.category.health,    bgColor: COLORS.categoryBg.health    },
  { id: 'learning',   label: 'Learning',  color: COLORS.category.learning,  bgColor: COLORS.categoryBg.learning  },
  { id: 'groceries',  label: 'Groceries', color: COLORS.category.groceries, bgColor: COLORS.categoryBg.groceries },
  { id: 'salary',     label: 'Salary',    color: COLORS.category.salary,    bgColor: COLORS.categoryBg.salary    },
  { id: 'fuel',       label: 'Fuel',      color: COLORS.category.fuel,      bgColor: COLORS.categoryBg.fuel      },
  { id: 'bills',      label: 'Bills',     color: COLORS.category.bills,     bgColor: COLORS.categoryBg.bills     },
  { id: 'savings',    label: 'Savings',   color: COLORS.category.savings,   bgColor: COLORS.categoryBg.savings   },
  { id: 'other',      label: 'Other',     color: COLORS.category.other,     bgColor: COLORS.categoryBg.other     },
  { id: 'freelance',  label: 'Freelance', color: COLORS.category.freelance,    bgColor: COLORS.categoryBg.freelance    },
  { id: 'gift',       label: 'Gift',      color: COLORS.category.gift,     bgColor: COLORS.categoryBg.gift     },
];

// Income categories (shown in income flow)
export const INCOME_CATEGORIES = ['salary', 'freelance', 'gift', 'other'];

// Expense categories (shown in add expense)
export const EXPENSE_CATEGORIES = CATEGORIES.filter(c =>
  !['salary', 'savings', 'freelance', 'gift'].includes(c.id)
);

// ─────────────────────────────────────────────
// BUDGET
// ─────────────────────────────────────────────

export const BUDGET = {
  // Suggested allocation percentages (of monthly income)
  suggestedAllocation: {
    housing: 0.30,    // 30%
    food: 0.15,       // 15%
    transport: 0.10,  // 10%
    leisure: 0.10,    // 10%
    health: 0.05,     // 5%
    savings: 0.30,    // 30%
  },

  // Alert thresholds
  alertThresholds: {
    caution: 0.50,    // 50% — show amber indicator
    warning: 0.75,    // 75% — send notification
    danger: 1.00,     // 100% — send urgent notification
  },

  // Status labels based on usage
  statusLabel: {
    onTrack: 'On track',
    watchOut: 'Watch out',
    overBudget: 'Over budget',
  },

  // Default monthly budget (used if user skips budget setup)
  defaultMonthlyBudget: 2000000, // ₹20,000 in paise

  // Max single transaction amount (₹10 lakh)
  maxTransactionAmount: 100000000, // in paise
};

// ─────────────────────────────────────────────
// MONEY MOOD SCORE
// ─────────────────────────────────────────────

export const MOOD = {
  // Score calculation weights (must sum to 100)
  weights: {
    daysInBudget: 70,   // 10 points per day under budget (7 days max)
    goalDeposit: 10,    // Bonus for making any goal deposit this week
    noSpikeDay: 10,     // Bonus for no day being > 2x daily average
    selfReport: 10,     // User's own rating adjusts ±10
  },

  // Self-report options
  selfReportOptions: [
    { id: 'rough', label: 'Rough', scoreModifier: -10 },
    { id: 'okay',  label: 'Ok-ish', scoreModifier: 0   },
    { id: 'good',  label: 'Good', scoreModifier: 5   },
    { id: 'great', label: 'Great', scoreModifier: 10  },
  ],

  // Score ranges and labels
  scoreRanges: [
    { min: 0,  max: 39, label: 'A tough week', color: COLORS.danger   },
    { min: 40, max: 59, label: 'A mixed week',   color: COLORS.warning  },
    { min: 60, max: 79, label: 'A good week',      color: COLORS.info     },
    { min: 80, max: 100,label: 'A great week',        color: COLORS.primary  },
  ],

  // Spike day definition
  spikeDayMultiplier: 2.0, // A day is a "spike" if spend > 2x daily average

  // Check-in day (0 = Sunday, 1 = Monday...)
  checkInDay: 0, // Sunday
};

// ─────────────────────────────────────────────
// ONBOARDING
// ─────────────────────────────────────────────

export const ONBOARDING = {
  totalSteps: 3,      // Profile, Bank, Budget (not counting welcome/features/done)
  steps: [
    { id: 'profile', label: 'Profile', stepNumber: 1 },
    { id: 'bank',    label: 'Bank',    stepNumber: 2 },
    { id: 'budget',  label: 'Budget',  stepNumber: 3 },
  ],
  banks: [
    { id: 'sbi',   name: 'SBI',   fullName: 'State Bank of India' },
    { id: 'hdfc',  name: 'HDFC',  fullName: 'HDFC Bank' },
    { id: 'icici', name: 'ICICI', fullName: 'ICICI Bank' },
    { id: 'axis',  name: 'Axis',  fullName: 'Axis Bank' },
    { id: 'kotak', name: 'Kotak', fullName: 'Kotak Mahindra Bank' },
    { id: 'pnb',   name: 'PNB',   fullName: 'Punjab National Bank' },
  ],
  personas: [
    { id: 'first_jobber', label: 'First jobber' },
    { id: 'freelancer',   label: 'Freelancer'   },
    { id: 'student',      label: 'Student'      },
  ],
};

// ─────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────

export const TABS = [
  { name: 'index',    label: 'Home',     icon: 'home'     },
  { name: 'spend',    label: 'Spend',    icon: 'wallet'   },
  { name: 'goals',    label: 'Goals',    icon: 'target'   },
  { name: 'insights', label: 'Insights', icon: 'trending' },
];

export const TAB_BAR = {
  height: 72,
  paddingBottom: 16,
  borderTopWidth: 0.5,
};

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────

export const NOTIFICATION = {
  types: {
    BUDGET_WARNING:   'budget_warning',
    BUDGET_EXCEEDED:  'budget_exceeded',
    GOAL_MILESTONE:   'goal_milestone',
    GOAL_COMPLETE:    'goal_complete',
    WEEKLY_MOOD:      'weekly_mood',
    SALARY_REMINDER:  'salary_reminder',
  },

  // Quiet hours (no notifications sent during these hours)
  quietHours: {
    start: 22, // 10 PM
    end: 8,    // 8 AM
  },

  // Default notification preferences
  defaults: {
    spendingAlerts: true,
    goalMilestones: true,
    weeklyInsight: true,
    billReminders: false,
    quietHours: true,
  },
};

// ─────────────────────────────────────────────
// API / SERVICES
// ─────────────────────────────────────────────

export const API = {
  gemini: {
    model: 'gemini-2.5-flash',
    // NOTE: Gemini 2.5 Flash uses ~400-500 "thinking" tokens before output starts.
    // thinkingBudget: 0 disables this, but keep maxOutputTokens at 1024 as safety net.
    maxOutputTokens: 1024,
    temperature: 0.7,
    cacheDurationHours: 12,
    maxNudges: 3,
  },
  backend: {
    baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: 10000, // 10 seconds
  },
};

// ─────────────────────────────────────────────
// STORAGE KEYS (AsyncStorage + SecureStore)
// ─────────────────────────────────────────────

export const STORAGE_KEYS = {
  // AsyncStorage (non-sensitive)
  HAS_COMPLETED_ONBOARDING: '@flowwise/onboarding_complete',
  USER_PROFILE: '@flowwise/user_profile',
  NOTIFICATION_PREFS: '@flowwise/notification_prefs',
  GEMINI_NUDGES_CACHE: '@flowwise/gemini_nudges',
  GEMINI_NUDGES_TIMESTAMP: '@flowwise/gemini_nudges_ts',
  SELECTED_PERIOD: '@flowwise/selected_period',
  MOOD_CHECK_IN_SUBMITTED: '@flowwise/mood_checkin_',  // + week_start date

  // SecureStore (sensitive)
  GEMINI_API_KEY: 'flowwise_gemini_key',
};

// ─────────────────────────────────────────────
// STRINGS — UI copy (change once, updates everywhere)
// ─────────────────────────────────────────────

export const STRINGS = {
  app: {
    name: APP.name,
    tagline: APP.tagline,
  },
  onboarding: {
    welcomeTitle: 'Money that\nworks for you.',
    welcomeBody: 'Stop dreading your bank app. FlowWise makes personal finance feel like a conversation, not a spreadsheet.',
    getStarted: 'Get Started — It\'s Free',
    alreadyHaveAccount: 'I already have an account',
    featuresTitle: 'Smart goals\nthat adapt.',
    featuresBody: 'Set a goal — Goa trip, new laptop, emergency fund. FlowWise watches your spending and tells you if you\'re on track in real time.',
    profileTitle: 'Set up profile',
    profileSubtitle: 'Personalize your experience',
    bankTitle: 'Link your bank',
    bankSubtitle: 'Auto-sync transactions · 256-bit secure',
    bankSkip: 'Or enter manually — skip for now',
    budgetTitle: 'Set your budget',
    budgetSubtitle: 'Tell us your income and we\'ll suggest smart category limits.',
    doneTitle: 'You\'re all set,\n',  // + name appended
    doneSubtitle: 'FlowWise is ready to help you take control of your money.',
    takeToDashboard: 'Take me to my dashboard',
  },
  home: {
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
    },
    totalBalance: 'Total Balance',
    income: 'Income',
    spent: 'Spent',
    saved: 'Saved',
    budgetLabel: 'budget',
    recentLabel: 'Recent',
    seeAll: 'See all',
    quickActions: {
      addExpense: 'Add Expense',
      setGoal: 'Set Goal',
      report: 'Report',
      insights: 'Insights',
    },
  },
  expense: {
    addTitle: 'Add Expense',
    noteOptional: 'Note (optional)',
    dateTime: 'Date & time',
    addButton: 'Add Expense',
  },
  goals: {
    title: 'Goals',
    addGoal: 'Add New Goal',
    daysLeft: 'days left',
    ongoing: 'Ongoing',
    complete: 'Complete',
  },
  insights: {
    title: 'Insights',
    subtitle: 'Your money story this week',
    moodScore: 'Money Mood score',
    smartNudges: 'Suggestions',
    weeklyCheckIn: 'Weekly check-in',
    checkInQuestion: 'How did money feel this week?',
    checkInSubtitle: 'Takes 30 seconds. Helps us personalize your insights.',
    checkInButton: 'Submit Check-in',
    checkInDone: 'Saved! See you next week',
  },
  errors: {
    amountRequired: 'Please enter an amount',
    amountTooLow: 'Amount must be greater than ₹0',
    amountTooHigh: 'Amount cannot exceed ₹10,00,000',
    categoryRequired: 'Please select a category',
    nameRequired: 'Please enter your name',
    genericError: 'Something went wrong. Please try again.',
    offlineError: 'You\'re offline. This feature needs internet.',
  },
};

// ─────────────────────────────────────────────
// CURRENCY — Formatting helpers
// ─────────────────────────────────────────────

export const CURRENCY = {
  symbol: APP.currencySymbol,
  locale: APP.locale,
  code: APP.currency,

  /**
   * Convert paise to rupees
   * @param {number} paise - Amount in paise
   * @returns {number} Amount in rupees
   */
  paiseToRupees: (paise) => paise / 100,

  /**
   * Convert rupees to paise
   * @param {number} rupees - Amount in rupees
   * @returns {number} Amount in paise
   */
  rupeesToPaise: (rupees) => Math.round(rupees * 100),

  /**
   * Format paise as INR display string
   * @param {number} paise - Amount in paise
   * @param {boolean} compact - Use compact format (₹1.2L instead of ₹1,20,000)
   * @returns {string} Formatted currency string
   */
  format: (paise, compact = false) => {
    const rupees = paise / 100;
    if (compact && rupees >= 100000) {
      return `₹${(rupees / 100000).toFixed(1)}L`;
    }
    if (compact && rupees >= 1000) {
      return `₹${(rupees / 1000).toFixed(1)}K`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(rupees);
  },

  /**
   * Format as signed amount (+ for income, - for expense)
   * @param {number} paise - Amount in paise
   * @param {'income'|'expense'} type - Transaction type
   * @returns {string} Signed formatted string
   */
  formatSigned: (paise, type) => {
    const formatted = CURRENCY.format(paise);
    return type === 'income' ? `+${formatted}` : `-${formatted}`;
  },
};

// ─────────────────────────────────────────────
// DATES
// ─────────────────────────────────────────────

export const DATE_FORMAT = {
  display: 'DD MMM YYYY',        // "15 Apr 2026"
  displayShort: 'DD MMM',        // "15 Apr"
  displayWithTime: 'DD MMM · HH:mm', // "15 Apr · 08:30"
  monthYear: 'MMMM YYYY',        // "April 2026"
  monthShort: 'MMM YYYY',        // "Apr 2026"
  iso: 'YYYY-MM-DD',             // ISO 8601 date
  isoDateTime: "YYYY-MM-DDTHH:mm:ss", // ISO 8601 datetime
};

export const PERIODS = [
  { id: 'week',    label: 'Week'    },
  { id: 'month',   label: 'Month'   },
  { id: 'quarter', label: 'Quarter' },
];

// ─────────────────────────────────────────────
// FEATURE FLAGS
// ─────────────────────────────────────────────

export const FEATURES = {
  aiNudges: true,          // Gemini-powered insights
  bankSync: false,         // V2 — auto bank sync
  voiceExpense: false,     // V2 — voice logging
  investmentTracking: false, // V2 — mutual funds / SIP
  sharedBudgets: false,    // V2 — partner budgets
  darkModeToggle: false,   // V2 — light mode option (dark is default)
  exportCSV: false,        // V2 — export transactions
  biometricAuth: false,    // V2 — Face ID / fingerprint
};

// ─────────────────────────────────────────────
// DEFAULT EXPORT (for convenience)
// ─────────────────────────────────────────────

const Constants = {
  APP,
  COLORS,
  FONTS,
  FONT_SIZE,
  LINE_HEIGHT,
  LETTER_SPACING,
  SPACING,
  RADIUS,
  SHADOWS,
  ANIMATION,
  CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  BUDGET,
  MOOD,
  ONBOARDING,
  TABS,
  TAB_BAR,
  NOTIFICATION,
  API,
  STORAGE_KEYS,
  STRINGS,
  CURRENCY,
  DATE_FORMAT,
  PERIODS,
  FEATURES,
};

export default Constants;