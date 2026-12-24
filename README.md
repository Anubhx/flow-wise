<div align="center">

<img src="./docs/media/flowwise-demo.gif" alt="FlowWise on an iPhone. Home says ₹588 is left to spend today. A ₹250 food expense is logged and the number drops to ₹338. A ₹6,000 expense then turns the screen coral: ₹5,662 over for today." width="100%" />

<h1>FlowWise</h1>

**One number a day: what you can still spend.**

[Live walkthrough](https://flow-wise-bay.vercel.app) &nbsp;·&nbsp; [Case study](https://www.behance.net/gallery/247562999/Flow-Wise-Case-Study) &nbsp;·&nbsp; [Design rules](./DESIGN.md) &nbsp;·&nbsp; [Run it](#run-it)

</div>

<br />

Most expense apps tell you where your money went. By then it's gone.

FlowWise works the other way round. It takes your month, sets the rent aside, and tells you what's left for **today**. Buy lunch, log it, and the number moves. Go over, and it shows you what tomorrow becomes.

It's an iOS and Android app built with React Native and Expo, designed for people in India who are paid monthly and pay by UPI all day.

## Launch video

[![FlowWise launch video. Opens the portfolio page with the player.](docs/brag.jpg)](https://anubhx.runs-on.dev/#/works/flowwise)

Watch it on [my portfolio](https://anubhx.runs-on.dev/#/works/flowwise) or download [docs/brag.mp4](docs/brag.mp4). About 20 seconds, with sound.

## Screens

| Today | Add expense | Over for today | Spending | Goals |
| :---: | :---: | :---: | :---: | :---: |
| <img src="./docs/media/home.png" alt="Home, with ₹588 left to spend today and the latest transactions" width="136" /> | <img src="./docs/media/add-expense.png" alt="Add expense sheet, with ₹250 entered and Food selected" width="136" /> | <img src="./docs/media/over.png" alt="Home in coral, saying ₹5,662 over for today" width="136" /> | <img src="./docs/media/spending.png" alt="Spending this month, broken down by category" width="136" /> | <img src="./docs/media/goals.png" alt="Three savings goals with progress bars" width="136" /> |

## How the number works

These are the figures from the animation above, on 23 December with 9 days left in the month:

| Step | Amount |
| --- | ---: |
| Month plan (your category limits, never more than your income) | ₹32,000 |
| Rent, set aside from the 1st | − ₹12,000 |
| Everyday spending before today | − ₹8,943 |
| Left for the rest of the month | ₹11,057 |
| Split over 9 days: **today's allowance** | ₹1,228 |
| Spent today | − ₹640 |
| **Left to spend today** | **₹588** |

A few rules keep it honest:

- **Rent never distorts a day.** It's set aside from the 1st, whether you've paid it yet or not.
- **Salary counts once.** Logging your real salary replaces the estimate in your profile. It isn't added on top.
- **It rounds down.** The app never says you have more than you do.
- **Overspending has a consequence you can see.** Home shows what tomorrow's allowance becomes.

The maths is a set of small pure functions in [`utils/plan.ts`](./utils/plan.ts). The definitions are in [`DESIGN.md`](./DESIGN.md).

## What's in it

- **Fast logging.** Amount, category, save. A note, an earlier date and a split are there if you need them.
- **Splits.** Shared a bill? Pick how many people, and only your share is saved.
- **Limit warnings.** You're told an expense will break a category limit before you save it, not after.
- **Spending.** Week, month or quarter, broken down by category.
- **Goals.** Set a target and add money as you go.
- **Money Mood.** A weekly score out of 100, from your days within budget, spending spikes, goal deposits and a quick check-in.
- **Weekly tips from Gemini.** Optional. Without an API key, the section stays hidden.
- **Accessibility.** Screen reader labels, support for reduced motion, and colours checked for contrast.

### What it doesn't do yet

- **No bank sync.** You enter transactions yourself. Onboarding asks for your bank, but nothing is connected.
- **No backup.** Your records live on one device.
- **Splits don't track who owes you.** They only work out your share.

## Your data

| What | Where it goes |
| --- | --- |
| Transactions, limits, goals, mood check-ins | A SQLite database on your phone |
| Sign-in details | [Clerk](https://clerk.com), which handles accounts |
| A weekly summary: total spent, share of budget, top category, days in budget, goal counts | Google Gemini, only if you add an API key |

Individual transactions and notes are never sent to Gemini.

## Run it

You need **Node 20 or newer**, a free [Clerk](https://dashboard.clerk.com) account, and Xcode (for iOS) or Android Studio (for Android).

```bash
git clone https://github.com/Anubhx/flow-wise.git
cd flow-wise
npm ci --legacy-peer-deps
cp .env.example .env
```

Add your keys to `.env`:

| Variable | Needed? | Where to get it |
| --- | --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | [Clerk dashboard](https://dashboard.clerk.com) |
| `EXPO_PUBLIC_GEMINI_KEY` | No | [Google AI Studio](https://aistudio.google.com/app/apikey) |

> [!WARNING]
> Anything starting with `EXPO_PUBLIC_` ends up inside the app, where anyone can read it. Never put a Clerk secret key here. Before a public release, move the Gemini key behind your own server.

Then start it:

```bash
npx expo start
```

Press `i` for the iOS simulator or `a` for an Android emulator.

### Try it without any keys

The web walkthrough runs the real app in a phone frame, with sample data and a stand-in for sign-in:

```bash
npm run serve:web   # http://localhost:3000
```

The sample data and stand-ins in `demo/` are swapped in for web only, by `metro.config.js`. They aren't part of the iOS or Android app.

## Under the hood

| Part | Built with |
| --- | --- |
| App | Expo SDK 54, React Native 0.81, React 19, TypeScript |
| Navigation | Expo Router |
| Data | Expo SQLite. Amounts are stored as whole paise, so there are no rounding errors from decimals |
| State | Zustand |
| Sign-in | Clerk |
| Tips | Gemini 2.5 Flash, cached for a day |
| Icons and type | Solar Icons, DM Sans, Syne |

```text
app/           Screens and routes
components/    Shared UI, plus the pieces of Home and the expense sheet
db/            Tables, migrations and queries
utils/         Money, date and mood calculations
services/      Gemini, notifications, signing out
store/         Signed-in user and profile
hooks/         Loading, reduced motion, safe areas
test/          Unit, database and full-app tests
demo/          Web-only sample data and stand-ins
showcase/      The web walkthrough page
docs/          Upgrade plan, screenshots, this README's media
```

### Tests

```bash
npm test
npm run typecheck
```

The tests cover the money maths, run the real queries against a real SQLite engine, and drive the real screens from first setup to a saved expense, with a stand-in for Clerk. Each one runs under both the iOS and Android presets.

[`mobile-build.yml`](./.github/workflows/mobile-build.yml) runs them on every pull request, then builds apps you can download for the iOS simulator and Android emulator. It needs `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` as a repository variable.

## Contributing

Issues and pull requests are welcome. Read [`DESIGN.md`](./DESIGN.md) before changing a screen, and run `npm test` and `npm run typecheck` before you open a pull request.

Next up: [moving to Expo SDK 58](./docs/upgrade-plan.md).

## License

MIT. Icons are [Solar Icons](https://solar-icons.dev) by 480 Design, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
