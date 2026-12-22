# FlowWise design rules

Status: draft, written from an audit of the app on 23 December 2026. Built: Home, the expense sheet, shared components, and app-wide type, contrast and error states.
Where this file and `constants.js` disagree, this file is the target and `constants.js` is what exists today.

## 1. Users

These come from the personas, demo data and copy in the repo, not from user interviews. Treat them as assumptions.

| User | Situation | What they need from the app |
| --- | --- | --- |
| First jobber (primary) | Early twenties, Indian city, fixed monthly salary, pays by UPI many times a day, rent goes out on the 1st | To know if today's spending is fine before the month runs out |
| Freelancer | Income arrives in uneven amounts on uneven dates | A figure that works without assuming a payday |
| Student | Small allowance, few categories | Fast logging and nothing to configure |

Where it gets used: one hand, a few seconds, often standing at a counter just after paying. Entries are typed by hand because bank sync does not exist. **If logging is slow, every number in the app is wrong.**

## 2. Top three tasks

1. **Log an expense.** Target: under 10 seconds from opening the app, with one tap to start it from Home.
2. **Check what I can spend today.** Target: answered without scrolling, tapping or doing arithmetic.
3. **See where the month went and correct it.** Target: from Home to the category that is running over, and its limit, in two taps.

Goals, Money Mood and streaks are secondary. They never sit above these three on Home.

### Definitions that must hold everywhere

- **Month plan** = the sum of category limits, capped at income. If there are none, monthly income.
- **Everyday money** = month plan − housing. Housing is set aside in full from the 1st, paid or not, and never counts as today's spending.
- **Today's allowance** = (everyday money − everyday spending before today) ÷ days left, counting today. Never below zero.
- **Left today** = today's allowance − spent today. It can go below zero, and the screen says so. Round down, so the app never overstates it.
- **Left this month** = income − expenses. Salary counts once: either the profile figure or a logged salary, never both.
- Every figure on Home names its period: today, this month or since a date.

## 3. Type scale

Two families, both already bundled.

- **DM Sans** (400, 500) for everything, including **all amounts**.
- **Syne** (600) for the screen title and wordmark only. Never for numbers: it has no ₹ glyph, so the symbol falls back to another font, and its default digits are old-style, so they sit at uneven heights.

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `amountHero` | 64 / 68 (88 / 97 on Home) | DM Sans 500 | The one main figure on a screen |
| `amountLarge` | 32 / 38 | DM Sans 500 | Goal totals, entry amount |
| `title` | 22 / 28 | Syne 600 | Screen title, one per screen |
| `heading` | 18 / 24 | DM Sans 500 | Section headings |
| `body` | 16 / 24 | DM Sans 400 | Default text, row titles, buttons (500) |
| `small` | 14 / 20 | DM Sans 400 | Row details, helper text, labels |
| `micro` | 12 / 16 | DM Sans 500 | Category labels and chart axes only |

- 12 is the smallest size. The current 10 and 11 go away.
- Sentence case everywhere. No all-caps labels and no added letter spacing.
- `amountHero` shrinks to fit one line, down to 40. Amounts never wrap or truncate.
- Amounts are right-aligned in lists. DM Sans has no tabular digits, so do not rely on columns lining up from the left.
- Format with Indian grouping (₹1,20,000). Do not shorten to K or L outside chart axes.
- Support system text scaling to 200%. Rows grow taller; they do not clip.

## 4. Colour tokens

Dark only for now. Contrast figures are measured against the lightest surface each colour may sit on (`surfaceRaised`).

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `background` | `#0D0F14` | Page | |
| `surface` | `#161920` | Grouped content, tab bar | |
| `surfaceRaised` | `#1E222C` | Inputs, sheets | |
| `line` | white at 12% | Dividers only | decorative |
| `lineControl` | `#747991` | Input and button outlines | 3.7:1 |
| `text` | `#F0F2F7` | Primary text | 14.2:1 |
| `textSecondary` | `#A9ADC1` | Supporting text | 7.2:1 |
| `textMuted` | `#8B8FA8` | Placeholders, inactive tabs | 5.0:1 |
| `accent` | `#2AFFD6` | Main action, selection, on plan | 12.4:1 |
| `caution` | `#FFB547` | 75% of a limit or more | 9.1:1 |
| `over` | `#FF6B6B` | Over a limit, errors, delete | 5.7:1 |
| `onFill` | `#0D0F14` | Text on accent, caution or over | 6.9:1 or better |

Rules:

- **Colour means status, not decoration.** An ordinary expense is `text`, not red. Red is only for over a limit, an error or a delete.
- One filled `accent` action per screen.
- Status always carries a word as well as a colour ("₹744 over plan").
- Each category has its own colour, used on its icon only. The icon and name still do the identifying; colour helps scanning.
- Goal colours apply inside a goal only, never as status.
- No hex or rgba values in screens or components. The current `#555A70` (2.3:1) and `#4A5068` (2.0:1) must not be used for text.

## 5. Spacing and shape

4-point grid, seven steps: **4, 8, 12, 16, 24, 32, 48**. The current 18, 10 and 9 go away.

| Where | Value |
| --- | --- |
| Screen side margin | 20 (the one exception, all screens) |
| Between sections | 32 |
| Heading to its content | 12 |
| Icon to text | 12 |
| Row height | 56 minimum |
| Touch target | 48 × 48 minimum, 8 apart |
| Radius: inputs, buttons, chips | 12 |
| Radius: sheets, large panels | 20 |

- Top padding comes from safe-area insets, never a fixed 44.
- Separate with space first, then a line, then a surface. Do not put a bordered card inside a bordered card.
- The main action sits in the bottom third of the screen, within thumb reach.
- Check layouts at 360 × 640, 393 × 852 and 200% text.

## 6. Motion

Motion shows what changed. It never makes someone wait.

| Token | Duration | Easing | Use |
| --- | --- | --- | --- |
| `press` | 100 ms | ease-out | Button and row press |
| `change` | 200 ms | ease-out | Value swap, chip select, new row |
| `move` | 280 ms | cubic-bezier(0.2, 0, 0, 1) | Sheets, screens, bar fill |

- After saving an expense, return to where the user was. The new row appears and the main figure cross-fades to its new value. This replaces the full-screen success page.
- Animate only opacity and transform. A bar fill uses scaleX.
- Digits do not count up. DM Sans digits differ in width, so the number would jitter.
- No looping motion except a loading indicator.
- Nothing blocks input while it animates.
- With reduced motion on, changes are instant. Sheets fade instead of sliding.
- Haptics: success on save, warning when a save goes over a limit.

## 7. States every data screen needs

| State | Rule |
| --- | --- |
| Loading | Keep the layout and show blank blocks. No "…" in place of an amount |
| Empty | Say what will appear and offer the one action that fills it |
| No income set | Ask for it in place. Never show ₹0 as if it were a result |
| Over plan | Say by how much, and what tomorrow's allowance becomes |
| Error | Say what failed and offer a retry. Never log to the console and leave the screen blank |

## 8. Voice

- Plain and specific: "₹588 left today", not "Ready to flow?"
- Do not judge. "₹744 over plan", not "Needs attention" or "Stay strong!"
- Do not claim what the app does not know. It has no payday setting, so it cannot say "Salary coming soon".
- Setup messages for developers (API keys, `.env`) never reach the screen.

## 9. Banned patterns

- Emoji as icons, in headings or in buttons. Use Solar Icons (Linear, 1.6 stroke; Bold for the selected tab) through `components/ui/Icon.tsx`. No hand-drawn icons and no arrow characters in text.
- Syne for numbers, or ExtraBold type inside the app.
- Glows, gradients, glass, concentric rings and floating cards.
- Red for ordinary expenses.
- All-caps micro labels.
- Progress bars with no figure beside them, or two bars on one screen measuring different things.
- Donut charts for more than four categories. Use a sorted list with bars.
- A row that looks tappable and is not.
- Destructive actions on a plain tap. Removing a goal deposit needs an explicit control.
- Full-screen success pages for routine saves.
- Streaks, scores or badges above the money figures.
- Placeholder or sample numbers shown to a signed-in user.
- Icon-only buttons without an accessibility label.

## 10. Accessibility floor

WCAG 2.2 AA. Every control has a role, a label and a state. Amounts are read in full ("588 rupees left today"). Charts have a text summary. Nothing depends on colour, hover or a horizontal swipe alone.

## 11. Decisions

Made:

- **Home:** direction A, Today. The other proposals are kept in `design/home-directions.html`.
- **Salary:** the profile income is a plan, and a logged salary replaces it for that month.
- **Tab bar:** a floating pill of four round tabs from `design/nav.svg`: Home, Insights, Spend, Goals. Solar icons stand in for the drawn ones, solid when selected. The pill is a flat grey, not glass.
- **Spend:** a sorted list with bars replaced the donut.
- **Money Mood:** judged on the days so far, in words that do not scold.
- **Logging:** a bottom sheet over the current screen, no confirmation page. A limit warning is a line in the sheet, not a dialog. Sections are labelled: amount, category, description, date, split. Split saves only your share; there is no "paid by", because FlowWise tracks one person.
- **Suggested limits:** 70% of income across five categories, 30% left for savings, from `BUDGET.suggestedAllocation`.

Still open:

1. **Goal deposits.** They do not reduce the daily amount. Recommended: count them as money set aside.
2. **Payday.** Freelancers and mid-month salaries need a month that does not start on the 1st. Not in scope until asked for.
