# BladeX app implementation plan

**Goal.** Build a tournament management app where players can find events, register, and see their next match and results. Organizers can review registrations, edit announcements, and record results in the same app.

**Architecture.** Use React Router layouts for players and organizers. Both read from one service backed by TypeScript fixtures and browser `localStorage` for demonstration sessions.

**Sources.** Use the [requirements](requirements/REQUIREMENTS.md) for scope, the [UX/UI design direction](<requirements/UXUI Design Direction.md>) for visual and interaction design, and the [demo plan](DEMO_PLAN.md) for scenarios, fixtures, and the walkthrough. This document expands the [original implementation plan](IMPLEMENTATION_PLAN.md) into tasks with individual acceptance checks.

## Scope and shared constraints

- Use the project's React, TypeScript, Vite, React Router, Tailwind CSS, and shadcn/ui setup. Add Lucide React, Inter, and Noto Sans Thai as specified by the design direction.
- Let guests open tournaments, schedules, results, and rankings directly. Use a role switcher during demonstrations. Show a registration confirmation only when acting as the player who owns it. Use fictional contact details.
- Set the demo date to **13 December 2026**. Store timestamps with an explicit UTC offset and display them in `Asia/Bangkok`. Show fees in Thai baht. Registration records the player's spot in the app.
- Publish match and announcement updates immediately within the demonstration tab. Cross-device sync, real authentication, payments, and Supabase integration belong to later work.
- Use season fixtures based on completed events for rankings. A semifinal result in an ongoing event updates the bracket and match results. Season points stay the same.
- Apply the latest **Clean Light Theme**. Use Arena Blue `#1D4ED8` for primary actions and Competitive Red `#DC2626` for opponents or applicable status cues. Keep a text label for each status.
- Finish each task that changes TypeScript with `pnpm typecheck` and the corresponding browser acceptance check. Run `pnpm build` after the flows are integrated. Follow [AGENTS.md](../AGENTS.md) when adding automated tests.

## Routes and file ownership

| Route                                 | Screen or function                                  | Planned file                          |
| ------------------------------------- | --------------------------------------------------- | ------------------------------------- |
| `/`                                   | Home and featured events                            | `src/pages/HomePage.tsx`              |
| `/tournaments`                        | Tournament discovery and filters                    | `src/pages/TournamentsPage.tsx`       |
| `/tournaments/:tournamentId`          | Details, sessions, entrants, and bracket link       | `src/pages/TournamentDetailsPage.tsx` |
| `/tournaments/:tournamentId/register` | Session selection, form, review, and confirmation   | `src/pages/RegistrationPage.tsx`      |
| `/schedule`                           | Date selector and schedule list                     | `src/pages/SchedulePage.tsx`          |
| `/tournaments/:tournamentId/matches`  | Matchups, scores, statuses, and update time         | `src/pages/MatchesPage.tsx`           |
| `/tournaments/:tournamentId/bracket`  | Bracket by round and the player's match             | `src/pages/BracketPage.tsx`           |
| `/rankings`                           | Podium and ranking table                            | `src/pages/RankingsPage.tsx`          |
| `/players/:playerId`                  | Profile, history, and the player's own confirmation | `src/pages/PlayerProfilePage.tsx`     |
| `/admin`                              | Event overview, registrations, and match results    | `src/pages/AdminPage.tsx`             |

- Declare routes in `src/App.tsx` and use `src/layouts/CustomerLayout.tsx` and `src/layouts/AdminLayout.tsx` as the shared layouts. Keep a not-found screen for unknown routes and IDs.
- Keep state needed for back navigation or direct links in the query string. Use `game`, `date`, and `status` for tournament discovery, `session` for registration, `date` and `tournament` for the schedule, `match` for matches, `round` and `match` for the bracket, `game` and `season` for rankings and profiles, and `tournament`, `section`, `session`, `q`, and `page` for Admin.
- Use fixture IDs for route values, such as `bangkok-x-open`, `x-arena-cup`, and `BX-017`. If a query value is unknown, use the default filter and keep the requested page available.

## Data model and service contract

| Planned file           | Responsibility                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `src/demo/types.ts`    | Declare domain types and command results                                                   |
| `src/demo/fixtures.ts` | Seed tournaments, sessions, entrants, players, matches, and rankings from the demo script  |
| `src/demo/storage.ts`  | Read, validate, and write JSON under `bladex-demo:v1`                                      |
| `src/demo/service.ts`  | Derive availability, validate and persist commands, return view data, and notify consumers |
| `src/demo/use-demo.ts` | Connect the service snapshot to React with `useSyncExternalStore`                          |

- `Tournament` contains `id`, `gameId`, `title`, status, time, venue, entry fee, registration deadline, initial announcement, and rules.
- `Session` belongs to a `tournamentId` and contains `capacity`, `checkInAt`, `startsAt`, and `checkInLocation`. Derive whether it is full from confirmed registrations for its `sessionId`.
- `Registration` contains `id`, `tournamentId`, `sessionId`, `playerId`, `createdAt`, and a fictional email address. Allow one registration per player per tournament.
- `Match` contains the round, time, station, and two slots. Each slot references a `playerId` or `winnerOfMatchId`. Store `MatchResult` by `matchId` with both scores, the winner, and `recordedAt`. Resolve bracket advancement from confirmed results.
- `Player` contains public profile and history data. `RankingEntry` links a player to a `gameId` and `season`. `DemoState` holds the active role plus registrations, announcement overrides, and results recorded during the demo.

| Contract in `src/demo/service.ts`                                            | Validation and result                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getSnapshot(): DemoState` and `subscribe(listener: () => void): () => void` | Keep the snapshot stable until data changes. Notify React after a successful command.                                                                                                                                                                                       |
| `getSessionAvailability(state, sessionId): SessionAvailability`              | Return `capacity`, `registered`, and `remaining` using seeded and newly confirmed registrations.                                                                                                                                                                            |
| `register(input: RegisterInput): Result<Registration>`                       | Accept `tournamentId`, `sessionId`, and `contactEmail` for the active player in Customer mode. At confirmation, verify that registration is open, the session belongs to the tournament, the email is valid, the player has no prior registration, and a seat is available. |
| `previewResult(input: RecordResultInput): Result<ResultPreview>`             | Accept `tournamentId`, `matchId`, and both scores. Require both players and nonnegative integer scores with a winner. Return the winner and the next match.                                                                                                                 |
| `recordResult(input: RecordResultInput): Result<MatchResult>`                | Repeat validation in Admin mode and save the result once. Return `ALREADY_RECORDED` if the match has a confirmed result.                                                                                                                                                    |
| `updateAnnouncement(tournamentId, text): Result<string>`                     | Check the Admin role and tournament ID. Trim the text before saving. An empty value clears the announcement.                                                                                                                                                                |
| `setRole(role: DemoRole): Result<DemoRole>` and `resetDemo(): Result<void>`  | Switch between Customer and Admin. Reset by removing only `bladex-demo:v1` and returning to the initial snapshot.                                                                                                                                                           |

Use a discriminated `Result<T>` union so pages can display errors by code, including `SESSION_FULL`, `ALREADY_REGISTERED`, `REGISTRATION_CLOSED`, `INVALID_SCORE`, `MATCH_NOT_READY`, and `STORAGE_UNAVAILABLE`. Persist writes before showing a confirmation or updated score. If stored data is unreadable or uses an unsupported version, load the fixtures and tell the user the app is using its initial data.

## Implementation tasks

### 1. Build the theme and layouts

**Files.** Update `index.html`, `src/index.css`, `src/App.tsx`, and the dependency manifest. Create the planned layouts and put shared shadcn/ui components in `src/components/ui/`.

- [x] Default to the light theme. Load Inter for Latin text and Noto Sans Thai for Thai text. Use an 8–12 px radius, a 4/8 px spacing grid, and a maximum content width of 1280 px.
- [x] Add Customer navigation for desktop and mobile, a collapsible Admin sidebar, and a role switcher outside the primary navigation.
- [x] Add visible keyboard focus and targets of at least 44 px for primary mobile controls. Expose the bottom navigation height, including the device safe area, as `--mobile-nav-height`.
- [x] **Acceptance.** Verify Home at 390 and 1440 px, visible keyboard focus, and unobscured controls. Verify that the built app can open and reload an Admin route under a GitHub Pages-style subpath.

### 2. Seed the fixtures and connect shared state

**Files.** Create the `src/demo/` files listed under the data model and service contract.

- [x] Seed the five events in the demo plan. Seed Bangkok X Open with **16/16** registrations in the morning and **15/16** in the afternoon for **31/32** total.
- [x] Assign NOVA the ID `BX-017`. Seed X Arena Cup so the final waits for the SF1 winner and RIN has already advanced from SF2.
- [x] Build storage and snapshot subscriptions. Add write commands in the tasks that use them. Keep fixtures read-only.
- [x] **Acceptance.** Verify the service yields **31/32** and resolves the final to the **SF1 winner versus RIN**. In an isolated browser test origin, open the app with invalid JSON in the BladeX key and confirm the initial-data notice appears.

### 3. Build Home, tournament discovery, details, and schedule

**Files.** Create the corresponding route files and `src/components/TournamentCard.tsx`.

- [x] Show NOVA's next match above the banner when there is a match today. Follow it with the featured event, its announcement, and three upcoming events. Add Top 3 in task 7.
- [x] Filter tournaments by game, date, and status through the query string. Order open tournaments by nearest date. Show date, venue, fee, status, and registration count on each card, with a link appropriate to the event status.
- [x] Display rules, eligibility, prizes, deadlines, the schedule, and a public entrant list on the tournament detail page. Show check-in and start times separately. Let viewers switch schedule dates.
- [x] **Acceptance.** On mobile, open NOVA's match from Home. Select Card Games and open Card Masters. Go back and confirm the filter remains active. Select a date with no events and clear the filters. Verify Bangkok X Open shows a full morning session and one available afternoon seat. On desktop, verify the public entrant list and date navigation.

### 4. Build registration and confirmation

**Files.** Create `src/pages/RegistrationPage.tsx` and the registration section of `src/pages/PlayerProfilePage.tsx`. Connect `register` in the service.

- [x] Use the form states `entry`, `review`, and `confirmed`. Populate the player name and ID from the profile. Let the player select a session and enter a fictional email. Place visible labels and errors beside the relevant inputs.
- [x] Preserve form values when returning from review to edit. Show the date, time, venue, check-in location, and fee before confirmation. Recheck duplicates and availability in the service.
- [x] Position the sticky registration action above the mobile navigation using `--mobile-nav-height`. Show the confirmation number and a link to the profile on success. Keep **“ดูใบยืนยันของฉัน”** available on the event detail page after the player takes the last spot. If the session fills before confirmation, return the player to session selection with their form values.
- [x] **Acceptance.** At 390 px, register for the afternoon session and verify **BX-0032**, check-in at **13:00 at Table A**, and total **32/32**. Reload the profile and reopen the form to verify the same receipt. Simulate a storage write failure and verify the UI stays unconfirmed. Verify duplicate and stale-capacity rejection at the service boundary.

### 5. Build registration management and announcements

**Files.** Create `src/pages/AdminPage.tsx` and `src/components/admin/RegistrationTable.tsx`. Connect `setRole` and `updateAnnouncement` in the service.

- [x] Let organizers choose an event before showing session counts, the number of matches awaiting results, and the event details, registrations, and results sections.
- [x] Search by player name or confirmation number. Filter by session and paginate after 10 rows. Return to page one when the filters change.
- [x] Save announcement edits and show a success status. Use the same text on the event detail page and on Home when that event is featured.
- [x] **Acceptance.** Open `/admin` in Customer mode and find the role switcher. Switch to Admin, search by NOVA and **BX-0032**, and find the afternoon registration. Verify pagination resets when selecting a session. Update the Bangkok X Open announcement, return to Customer mode, and verify the new text on Home and event details after reload.

### 6. Build result entry, match listings, and brackets

**Files.** Create `src/components/admin/MatchResultForm.tsx`, `src/pages/MatchesPage.tsx`, `src/pages/BracketPage.tsx`, and `src/components/MatchCard.tsx`. Connect `previewResult` and `recordResult` in the service.

- [x] Let the organizer select a match with both players, enter scores, and preview the winner and next match before confirming. Cancel returns to the form with no result saved.
- [x] Read matchups, times, stations, scores, and update times from the same snapshot as Admin. Show **“รอแข่ง”**, **“กำลังแข่ง”**, and **“จบแล้ว”** as status text. Retain active filters and the reading position when results update.
- [x] Build the bracket from quarterfinals to the final. On desktop, contain scrolling within the bracket and provide zoom in, zoom out, and reset controls. On mobile, provide round tabs and **“คู่ของฉัน”**. If the player is eliminated, open their latest result.
- [x] **Acceptance.** Reject negative, fractional, and tied scores. Enter **4–2**, cancel, and confirm that the final still waits for the SF1 winner. Confirm the result and verify **NOVA faces RIN** in the final at **Station 1 at 15:30**. **“คู่ของฉัน”** opens that match. The match listing shows the same result and update time.

### 7. Build rankings and player profiles

**Files.** Create `src/pages/RankingsPage.tsx` and `src/components/RankingPodium.tsx`. Complete the statistics in `src/pages/PlayerProfilePage.tsx` and add Top 3 to `src/pages/HomePage.tsx`.

- [x] Rank players by points within one game and season. Use the same data for the podium and table. Add name search and **“อันดับของฉัน”**. Searching the table keeps the season podium visible.
- [x] Carry game and season to the profile through the URL. Show rank tier, points, win–loss statistics, completed event history, and links to past results. Show the update date and **“นับเฉพาะงานที่จบแล้ว”**.
- [x] **Acceptance.** Beyblade X in 2026 lists **RIN 1,320, KAI 1,260, and NOVA 1,240** in that order. NOVA is **Gold with 18 wins, 6 losses, and a 75% win rate**. Verify Card Games ranks MINT, ACE, and PLOY. Verify public profiles omit receipts and the X Weekly history link opens its result.
- [x] **Integration check after Task 6.** Record SF1 through the organizer flow and compare the season table before and after. Verified that **RIN 1,320, KAI 1,260, and NOVA 1,240** kept the same scores and ranks.

### 8. Add reset and verify the integrated app

**Files.** Add reset confirmation to the layout or role switcher and connect `resetDemo` in the service. Verify direct route entry with `pnpm preview` after building.

- [x] Add **“Reset Demo Data”** with a confirmation step. Cancel preserves current data. Confirming clears only the BladeX key and returns to Customer mode on Home.
- [x] Pass `pnpm typecheck` and `pnpm build`. Serve `dist/` under a GitHub Pages-style subpath and verify that direct tournament and bracket links open and reload with their assets.
- [x] Check **390, 768, and 1440 px** in the browser. Verify visible focus, dialog Tab order, the sticky registration action, bracket zoom, and local overflow. Check the built CSS for the reduced-motion guard.
- [x] **Acceptance.** Run registration through organizer result entry. Cancel reset and verify the registration and result remain. Confirm reset and verify Bangkok X Open returns to **31/32**, the final waits for the SF1 winner, and an unrelated `localStorage` key survives. Repeat registration and result entry from the restored state.

## Execution order and review

Complete tasks 1 and 2 before connecting screens to the service. Tasks 3 and 4 deliver the registration flow. Tasks 5 and 6 deliver the organizer result flow. Tasks 7 and 8 finish rankings and verify the full walkthrough.

Review this plan before editing the app. Follow the repo's existing approval and Git rules for deployment and push.
