# Upgrade plan: Expo SDK 54 to 58

Written 23 December 2026. A plan only: nothing here has been applied.

| | Now | Target |
| --- | --- | --- |
| Expo SDK | 54 | 58 (58.1.5) |
| React Native | 0.81.5 | 0.88.2 |
| React | 19.1.0 | 19.3.0 |
| Node | 20 works | 22.13 or newer required |
| Clerk | `@clerk/clerk-expo` 2 (deprecated) | `@clerk/expo` 4 |

React Native 0.89 is out, but Expo decides which version it supports, and SDK 58 is on 0.88. Do not install 0.89 directly.

**Why bother:** about 30 `npm audit` findings (mostly build tools) can only be cleared this way, Clerk's current package gets no new work, and apps built with the iOS 27 SDK need the scene support that SDK 58 turns on by default.

## Order

One SDK at a time, one pull request each. Run `npm test`, `npm run typecheck`, the web build and a simulator check before the next. Read each version's own changelog and native upgrade notes first.

### 0. Before starting
- Merge the current branch. Move to Node 22 locally, in CI and on Vercel.
- Get the CI builds green, so each step has something to compare against.

### 1. SDK 55 (React Native 0.83)
- Remove `newArchEnabled` from `app.json`; the option no longer exists and the new architecture is the only one. FlowWise already uses it.
- `eas update` now needs `--environment`.
- Risk: low.

### 2. Clerk, on its own
- Replace `@clerk/clerk-expo` with `@clerk/expo`, following Clerk's Core 3 guide. It supports SDK 54 to 58, so it can go here.
- Touches `app/_layout.tsx`, every file in `app/(auth)`, both profile screens, and the stand-in in `demo/clerk-expo.tsx` with its aliases in `metro.config.js` and `test/app.test.tsx`.
- Risk: **highest of all the steps.** Sign-in, sign-up, email codes, password reset and Google need a real run on both platforms. The tests use a stand-in and will not catch a Clerk change.

### 3. SDK 56 (React Native 0.85)
- Expo Router stops using React Navigation. `components/ui/FlowWiseTabBar.tsx` imports its props type from `@react-navigation/bottom-tabs`, which must move to Expo Router's own export.
- Minimum iOS becomes 16.4. Check that is acceptable for your users.
- Hermes v1 becomes the default. SDK 56 has a known memory problem with it, fixed in 57, so do not release from this step.
- Risk: medium. Check tabs, the expense sheet, and back gestures.

### 4. SDK 57 (React Native 0.86)
- Intended to have no breaking changes. Use 57.0.23 or newer.
- Risk: low. A safe place to stop and release if step 5 has to wait.

### 5. SDK 58 (React Native 0.88)
- Expo Router's navigation core was reworked: recheck the custom tab bar and the `transparentModal` sheet.
- `web.output` now defaults to server. `app.json` already sets `single`, so keep it, and set `asyncRoutes: { web: false }` for the demo build.
- iPhone windows can be resized on iOS 27. Portrait lock may be ignored, so check layouts at other sizes.
- `react-native-safe-area-context` reports no insets on web. `hooks/useTopInset.ts` already handles that.
- Risk: medium.

## Each step
1. `npx expo install expo@^<version>` then `npx expo install --fix`
2. `npx expo-doctor`
3. Tests, type check, `npm run build:web`
4. On both platforms: the three account states, log and edit an expense, sign out and in, one notification

## Rolling back
Each step is one pull request that changes no stored data, so reverting it is enough. Native changes mean a store build; they cannot ship as an over-the-air update.
