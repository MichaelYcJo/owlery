# Implementation Plan: what happens while no window is connected is notified once, by the daemon

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon starts the app's own program with no window, for as long as macOS takes to accept the notices | A person who opens Owlery in that moment reaches this process; P3 answers it. | chosen, because it is the one program macOS shows as Owlery, whose permission is the app's and whose click opens the app (`frame/grounding.md` F1, F2), and it holds memory for a moment only (F3, F4) |
| One comparison for the window and the daemon, in `apps/desktop/src/shared/` | A mistake in it is made by both. | chosen, because "each kind the window notifies of" then holds by construction, also for a kind added later |
| The daemon compares each pair of lists, also while a window is connected, and then tells nobody | A little work at each change. | chosen, because the last lists it compared are exact when the window leaves (N4), and it knows which ends of a way back were told (N5) |
| It keeps a copy of only what the comparison reads | none found | chosen, because the lists hold commits, diffs and records that no notice needs (F9) |
| Notices gather for 5 s, go at most once in 60 s, and more than three become one for each work item, and one that counts them where that is still more than three (N8) | An event is told up to 60 s late, a work item's notification names the first of its events alone, and the one that counts names no work item. | chosen, by judgment and not from runs: a Mac that wakes reads everything within one pass, and a person reads three. No limit outside the repository bounds the numbers. The window's summary names every change |
| The notice process ends itself without Electron's quit (F5) | none found | chosen, because a quit takes the notification back |
| macOS is asked for the permission at a person's start of the app | The person is asked before anything is told. | chosen, because an ask by a process that ends in a moment comes with its first notice lost, and the running app needs the same read for C2 (F8) |
| The notice process answers within 15 s or is ended | macOS answers later than that. | chosen, by judgment: the refusal of F3 took 0.13 s, and what bounds an answer outside the repository is macOS alone |
| How `main.js` gives the way to `notices.js`, and which argument says so | none | left to the build, because H3 carries the whole command, and P2 holds what must not run before it |
| Which modules the words and small reads of the comparison stand in under `apps/desktop/src/shared/` | none | left to the build, because only imports inside the app name them |
| How the main process hands the window what was clicked | none | left to the build, because both ends are one phase's, and C1 to C4 hold the result |
| The words of the counting notification and of the log's lines | none | left to the build, because no program reads them; N8 and N11 say what they hold |
| Each further comment that says who raises a notification | A comment that stays says the old fact. | left to the build; the proofer stands on what was found, and reads it in the phase record `trail/phases/phase-N.md` under `## What this phase found` |
| What the daemon holds in memory for the comparison, in bytes for a work item | none: no limit is set on it | left to the build; the orchestrator stands on the measure for the report, and reads it in `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

Each phase is one crafter's spawn, and the three are one pull request. No case may show a notification on the screen of the person at the machine: a start of the notice process by a case sets `OWLERY_BACKGROUND=1`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | One rule says what a person is told and what a click opens, and the window uses it, with nothing changed for the person: *Scope* item 1, H1, H2, R2 and both rows of `## Removes`. | The narrow runs. The cases that hold each kind today pass with their imports alone changed, and a case holds `opens` for each kind (N2, C5). On the real path: the built-app case of a click on a notification. | ac8d69620 |
| 2 | H1, H2 | The daemon gathers and hands on what happens while no window is connected, once and never for a muted work item: *Scope* item 2 (N1 to N12, P7), H3 to H6 but for the app's own command, and the window's part of H6. The app passes on an `OWLERY_NOTIFIER` its environment holds. Until phase 3 a person's start gives none, so nothing is shown. The phase record says what the daemon holds for it, measured. | The narrow runs. On the real path: a running daemon with real git, a client that sends the window's messages and a stand-in program at H3, for each of N1, N3 to N7 and N9; the built app, quit and started again beside its living daemon, for N3 and N9. N8, N10 to N12 and P7 in the module's test file and daemon cases. | e58d7a2c3 |
| 3 | H2, H3, H4, H5 | Owlery's own notification appears with no window, and a click opens the work item: *Scope* items 3 to 5 (P1 to P6, C1 to C4), the app's own command of H3, R1 and all of `## Rule changes`. | The narrow runs. On the real path: the built `notices.js` through the app's program, beside a running app and with `OWLERY_BACKGROUND=1`, for P2 and P6. One run by hand of the same without that value, from a checkout, whose answer is `failed` (P4, `frame/grounding.md` F3). P3, P5 and C1 to C4 as cases of the modules with Electron passed in, and the window's opening of a target in the built app. What macOS shows, and the click on it, need a signed app with the person's permission, which the build's machine lacks: `frame/questions.md` Q1. | 922eac6a3 |

Where the work has to be cut, phase 1 can merge alone, and phases 2 and 3 together.

## Overlap with the release

Read on 2026-12-25: the issues of the work items beside this one, and their frames. Of release 0.21.0 only #2004's was filled in, so the other rows are expected from the issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1641 | It asks for a notification of a refused delegated merge, a new kind of the comparison phase 1 moves | #1641 | It is the smaller change. Phase 1 then moves its kind with the others. Where #1641 comes second, it adds the kind to `apps/desktop/src/shared/notices.ts`. |
| #927, #1248, #1987 | How a chain stops, waits and starts again, which the comparison reads as a stopped chain, and `apps/desktop/src/shared/protocol.ts` | either | The comparison reads the chain's state alone. The later one takes the base. |
| #2004 | none of its files: `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/column.ts` | either | They meet only where phase 1 changes an import there. |
| #879 with #1681 | none expected | either | Its cases read the links of a pane. |
| #1258 of release 0.20.0 | `apps/desktop/src/daemon/main.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/renderer/view/line.ts` | #1258 | Its release comes first. |
| #1094 of release 0.20.0 | `apps/desktop/src/shared/protocol.ts` | #1094 | Its release comes first. |

## Operational impact

One new environment variable, `OWLERY_NOTIFIER`, which the app sets for its daemon and a person never does. No migration and no dependency. macOS asks for the notification permission at the first start after the update, where Owlery was never given or refused it. A daemon of the earlier build that still runs tells nothing without a window until it is restarted. This pull request carries no version move. The screenshot run is owed, since files under `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and `apps/desktop/src/main/` change. No view changes, so the work item commits no shot.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. Each kind the page tells of today is told by the daemon where no window is connected, which is what the issue's comment asks; the two kinds the comment names and the page never told stay out. Q1 is the owner's look at the signed app and holds no phase. Phase 1 may start on the base as it stands, and the work merges after the tag v0.20.0 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `feat:` | The issue asks for a capability the app does not have: a system notification while no window runs | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | What more than three notices of one gathering become, where N8 has one that counts: first one for each work item, titled by it, with its first notice's words and how many more, which opens that work item; the one that counts stands only where more than three work items have something | Round 1's first finding, run in a probe: four checks that fail on one push gave "4 things happened in 1 work item", with no title and a click that opens no work item, against the issue's *Done when* | The issue; `frame/design.md` N8 |
| 2026-12-26 | What the merge of the base with #1641 made of its notification: a kind of the one comparison, after the pull requests' kind and before the batches', in place of the window's own call. The daemon and the window each keep the refusals told across the lists, and `ready` names the daemon's to the window in a field of its own, `mergesLeftTold`, beside `wayBacksTold`. The merge commit holds #1641's call as it stood, and the commits after it join the two | One rule says what is told, so the kind is told with no window as with one. A refusal's hold goes while a check runs and comes back with a later read, so two lists alone would tell it again, in the daemon as in a window that connected in between | `frame/design.md` H1 and H6; `frame/plan.md` *Overlap with the release* of #1641's work item |
