/**
 * Screen notes shown beside the phone. EDIT THIS FILE to change the copy.
 *   key   – expo-router segments of the screen, joined with "/"
 *   href  – where the "jump" list sends the phone
 *   flow  – group in the left navigator
 */
window.FLOWS = [
  { id: 'onboarding', label: 'Get started', blurb: 'From first launch to a working budget in under a minute.' },
  { id: 'core',       label: 'Daily money', blurb: 'The four tabs and the add-expense flow people use every day.' },
  { id: 'goals',      label: 'Goals',       blurb: 'Saving towards something, one deposit at a time.' },
  { id: 'profile',    label: 'Profile',     blurb: 'Everything you can change, and where your data lives.' },
];

window.SCREENS = [
  /* ───────────── ONBOARDING ───────────── */
  {
    key: '(auth)', href: '/(auth)', flow: 'onboarding', n: '01', title: 'Welcome',
    file: 'app/(auth)/index.tsx',
    what: 'The first thing a new user sees: the promise ("Money for real life") and a floating balance card that previews the product.',
    points: [
      'The hero card floats gently so the screen feels alive without any real data.',
      'Two clear paths: Get Started for new users, I have an account for returning ones.',
      'Dark base + mint accent is the whole brand; everything later reuses these tokens from constants.js.',
    ],
    tryIt: 'Tap Get Started to follow the new-user journey.',
  },
  {
    key: '(auth)/features', href: '/(auth)/features', flow: 'onboarding', n: '02', title: 'Feature tour',
    file: 'app/(auth)/features.tsx',
    what: 'A single screen that shows two things FlowWise does differently: goal cards that adapt, and a spending view that reads like a story.',
    points: [
      'Sample goal cards (Goa Trip "On track", MacBook Pro) show the finished UI before sign-up, so the value is clear first.',
      'No multi-page carousel. One screen, one decision: create an account.',
    ],
    tryIt: 'Continue to create an account.',
  },
  {
    key: '(auth)/sign-up', href: '/(auth)/sign-up', flow: 'onboarding', n: '03', title: 'Create account',
    file: 'app/(auth)/sign-up.tsx',
    what: 'Email + password sign-up, handled by Clerk in the real app.',
    points: [
      'Real app: Clerk creates the account and emails a 6-digit code.',
      'In this web demo, Clerk is replaced with a stand-in, so any email and password works.',
      'Errors from Clerk are shown inline, not in a generic alert.',
    ],
    tryIt: 'Type any email and a password, then continue.',
  },
  {
    key: '(auth)/verify', href: '/(auth)/verify', flow: 'onboarding', n: '04', title: 'Verify email',
    file: 'app/(auth)/verify.tsx',
    what: 'Confirms the email with a one-time code before the user can enter the app.',
    points: [
      'Real app: the code arrives by email; a wrong code shows an error and can be re-sent.',
      'Demo: any 6 digits are accepted.',
      'On success the session is activated and the auth gate moves the user to onboarding.',
    ],
    tryIt: 'Enter any code, e.g. 123456.',
  },
  {
    key: '(auth)/sign-in', href: '/(auth)/sign-in', flow: 'onboarding', n: '05', title: 'Sign in',
    file: 'app/(auth)/sign-in.tsx',
    what: 'The returning-user entry: email + password, plus Google sign-in.',
    points: [
      'The auth gate in app/_layout.tsx sends every signed-out user here.',
      'Forgot password? opens the reset flow (next screen).',
      'Returning users who finished onboarding go straight to Home; others resume onboarding.',
    ],
    tryIt: 'Sign in with anything. You land on Home with demo data.',
  },
  {
    key: '(auth)/forgot', href: '/(auth)/forgot', flow: 'onboarding', n: '06', title: 'Forgot password',
    file: 'app/(auth)/forgot.tsx',
    what: 'Three steps in one screen: enter email, enter the emailed code, set a new password.',
    points: [
      'Uses Clerk\'s reset_password_email_code strategy, then signs the user straight in.',
      'Resend code is available if the email is slow.',
    ],
    tryIt: 'Walk the three steps with any values.',
  },
  {
    key: '(auth)/profile', href: '/(auth)/profile', flow: 'onboarding', n: '07', title: 'Set up profile · 1 of 3',
    file: 'app/(auth)/profile.tsx',
    what: 'Name, optional photo and a persona (first jobber, freelancer, student) that tunes the experience.',
    points: [
      'The step counter ("Step 1 of 3") sets expectations, so onboarding feels short.',
      'Photo is optional. The email is locked when it came from the account.',
      'Persona is saved with your profile and can be changed later in Personal Info.',
    ],
    tryIt: 'Pick a persona and continue.',
  },
  {
    key: '(auth)/bank', href: '/(auth)/bank', flow: 'onboarding', n: '08', title: 'Link bank · 2 of 3',
    file: 'app/(auth)/bank.tsx',
    what: 'Choose your main bank (SBI, HDFC, ICICI, Axis).',
    points: [
      'Honest copy: it saves your choice; automatic bank sync is labelled "coming soon" instead of faked.',
      'Skip for now is always available. Nothing in the app depends on it.',
    ],
    tryIt: 'Pick a bank, or skip.',
  },
  {
    key: '(auth)/budget', href: '/(auth)/budget', flow: 'onboarding', n: '09', title: 'Set your budget · 3 of 3',
    file: 'app/(auth)/budget.tsx',
    what: 'Enter monthly take-home pay and get suggested category limits.',
    points: [
      'This number powers the whole app: Home\'s "Left this month", safe-to-spend today, and the Money Mood score.',
      'Suggested limits are a starting point, editable any time from Profile → Income & Budget.',
      'I\'ll set this later is allowed. Home then shows a "set up your month" card instead of wrong numbers.',
    ],
    tryIt: 'Type an income such as 42000 and continue.',
  },
  {
    key: '(auth)/done', href: '/(auth)/done', flow: 'onboarding', n: '10', title: 'You\'re all set',
    file: 'app/(auth)/done.tsx',
    what: 'A short confirmation that marks onboarding complete and drops the user into the app.',
    points: [
      'Sets hasCompletedOnboarding in the persisted store, so the next launch skips straight to Home.',
      'No fake claims: the old "auto-sync from SBI" line was removed.',
    ],
    tryIt: 'Tap through to the dashboard.',
  },

  /* ───────────── DAILY MONEY ───────────── */
  {
    key: '(tabs)', href: '/(tabs)', flow: 'core', n: '11', title: 'Home',
    file: 'app/(tabs)/index.tsx',
    what: 'One glance answers "how am I doing this month?": money left, how much is safe to spend today, streak and recent activity.',
    points: [
      '"Left this month" = income − expenses, computed from real transactions.',
      'The streak counts consecutive days you logged something, in local time, so it doesn\'t break at midnight UTC.',
      'Edit budget → jumps to the budget editor; the bell opens notification settings; Money Mood and Set Goal are one tap away.',
      'Amounts are stored in paise internally and formatted as ₹ (Indian grouping) for display.',
    ],
    tryIt: 'Tap View all to see every transaction, or the + to log one.',
  },
  {
    key: '(tabs)/spend', href: '/(tabs)/spend', flow: 'core', n: '12', title: 'Spend',
    file: 'app/(tabs)/spend.tsx',
    what: 'Where the money went: totals and category breakdown for the chosen period.',
    points: [
      'Week / Month / Quarter filter, with dates computed in local time.',
      'Average per day uses days elapsed in the period, so mid-month numbers aren\'t misleading.',
      'A donut and a category breakdown show where it went; Edit budget and All transactions are one tap away.',
    ],
    tryIt: 'Switch between Week, Month and Quarter and watch the numbers change.',
  },
  {
    key: '(tabs)/goals', href: '/(tabs)/goals', flow: 'core', n: '13', title: 'Goals',
    file: 'app/(tabs)/goals.tsx',
    what: 'All savings goals as cards, grouped into Active and Completed.',
    points: [
      'Each card shows progress, saved vs target and a colour you chose.',
      'Tapping a card opens its detail page; that page was a dead end before.',
      'Completed goals move to their own section automatically.',
    ],
    tryIt: 'Open MacBook Air.',
  },
  {
    key: '(tabs)/insights', href: '/(tabs)/insights', flow: 'core', n: '14', title: 'Insights · Money Mood',
    file: 'app/(tabs)/insights.tsx',
    what: 'A weekly score that blends how you\'re actually spending with how you say you feel.',
    points: [
      'Score factors: budget adherence, savings activity (goal deposits add a bonus) and your own check-in.',
      'One check-in per week, saved with an upsert, so re-checking updates instead of duplicating.',
      'Plain-language nudges come from Gemini when an API key is configured (cached for 24 hours); this demo has no key.',
    ],
    tryIt: 'Submit a weekly check-in and watch the score.',
  },
  {
    key: 'expense/add', href: '/expense/add', flow: 'core', n: '15', title: 'Add expense / income',
    file: 'app/expense/add.tsx',
    what: 'The most-used screen: amount first, then category, note and date.',
    points: [
      'Expense | Income toggle in the same screen. Editing an existing transaction reuses it.',
      'Warns when a category is near (75%) or over its monthly limit, and can send a notification.',
      'Light haptics on key taps on real phones (not in the browser).',
    ],
    tryIt: 'Enter an amount, pick Food, and save.',
  },
  {
    key: 'expense/success', href: '/expense/success?type=expense', flow: 'core', n: '16', title: 'Saved',
    file: 'app/expense/success.tsx',
    what: 'A short confirmation with copy that matches what you logged (expense or income).',
    points: ['Closes the loop quickly, then returns to where you were.'],
    tryIt: 'Tap Done.',
  },
  {
    key: 'transaction/all', href: '/transaction/all', flow: 'core', n: '17', title: 'All transactions',
    file: 'app/transaction/all.tsx',
    what: 'The full ledger, newest first, reachable from Home, Spend and Profile.',
    points: ['Empty state ("No transactions found") instead of a blank page.', 'Each row opens its detail.'],
    tryIt: 'Tap any row.',
  },
  {
    key: 'transaction/[id]', href: '/transaction/3', flow: 'core', n: '18', title: 'Transaction detail',
    file: 'app/transaction/[id].tsx',
    what: 'One transaction: amount, category, note, date and payment mode, with Edit and Delete.',
    points: [
      'Edit opens the add screen pre-filled, and the detail reloads when you come back.',
      'Deleting asks for confirmation first.',
    ],
    tryIt: 'Tap Edit, change the note, save.',
  },

  /* ───────────── GOALS ───────────── */
  {
    key: 'goal/add', href: '/goal/add', flow: 'goals', n: '19', title: 'New goal',
    file: 'app/goal/add.tsx',
    what: 'Name, target, emoji and colour. Also used to edit an existing goal.',
    points: ['Target is entered in rupees and stored in paise.', 'The colour you pick themes the goal across the app.'],
    tryIt: 'Create "New phone" for 60000.',
  },
  {
    key: 'goal/[id]', href: '/goal/1', flow: 'goals', n: '20', title: 'Goal detail',
    file: 'app/goal/[id].tsx',
    what: 'Fund a goal for real: add money, see the deposit history, finish or delete it.',
    points: [
      'Quick amounts and a "Finish it" chip fill the exact remaining balance.',
      'Reaching the target completes the goal. Milestone notifications fire at 50%, 75% and 100%.',
      'Tap a deposit to remove it if you made a mistake.',
    ],
    tryIt: 'Add money to Goa trip and push it past 100%.',
  },

  /* ───────────── PROFILE ───────────── */
  {
    key: 'profile', href: '/profile', flow: 'profile', n: '21', title: 'Profile',
    file: 'app/profile/index.tsx',
    what: 'Your stats (total saved, active goals, mood score) and the way into every setting.',
    points: [
      'Every row goes somewhere real. No dead rows.',
      'Sign out also wipes the local database and cached keys so the next person starts clean.',
    ],
    tryIt: 'Open Income & Budget.',
  },
  {
    key: 'profile/personal', href: '/profile/personal', flow: 'profile', n: '22', title: 'Personal info',
    file: 'app/profile/personal.tsx',
    what: 'Edit your name, persona and main bank.',
    points: ['Saved locally; the Clerk name is updated on a best-effort basis.'],
    tryIt: 'Change the name and save.',
  },
  {
    key: 'profile/budget-edit', href: '/profile/budget-edit', flow: 'profile', n: '23', title: 'Income & budget',
    file: 'app/profile/budget-edit.tsx',
    what: 'Change monthly income and the limit for every expense category.',
    points: [
      'Leaving a limit blank removes it, instead of storing zero.',
      'Home, Spend and the add-expense warning all read from these numbers.',
    ],
    tryIt: 'Lower Food to 2000 and save, then check Spend.',
  },
  {
    key: 'profile/notifications', href: '/profile/notifications', flow: 'profile', n: '24', title: 'Notifications',
    file: 'app/profile/notifications.tsx',
    what: 'Choose what FlowWise may nudge you about: spending alerts, goal milestones and a Sunday weekly insight.',
    points: [
      'The OS permission is requested only when you switch something on.',
      'Quiet hours are respected. On this website, notifications show as a toast beside the phone.',
    ],
    tryIt: 'Toggle Spending alerts, then add an expense that crosses a limit.',
  },
  {
    key: 'profile/settings', href: '/profile/settings', flow: 'profile', n: '25', title: 'Settings',
    file: 'app/profile/settings.tsx',
    what: 'Account and preference details in one place, including your main bank.',
    points: ['Shows your account details and preferences: name, email, persona and main bank.'],
    tryIt: 'Go back and tap Sign out to replay the whole flow.',
  },
];
