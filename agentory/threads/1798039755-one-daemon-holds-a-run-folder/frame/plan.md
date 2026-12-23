# Implementation Plan: one daemon holds a run folder, and one app a user data folder

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon takes macOS's lock on the open file `daemon.lock` (`O_EXLOCK` with `O_NONBLOCK`) before its first write, and keeps the descriptor open until it exits | A platform without the flag would hold nothing in silence | chosen: the system frees it at any end of the process, and no child keeps it (`frame/grounding.md` F5). Off macOS the module takes no hold and says so in its comment, and no desktop but macOS ships |
| A hold that fails for another reason than being held fails the start | A folder on a drive that knows no such lock lets no daemon start | chosen: a daemon that went on without the hold would bring the defect back unseen. The daemon's sockets need the same drive |
| The app reads a refusal by the exit code 75 | A code another failure also gives would make the app wait in place of saying why | chosen: the daemon exits with 1 and 2 today, and a code is read exactly where a line of text is not |
| The app starts its refused daemon again while nothing answers, inside the wait it has | It looks like a retry over a symptom | chosen: the cause, that a second daemon could start, is changed in the daemon. What the new start waits for is the end of a holder that is stopping (F13), and the hold's end is the event it needs |
| After a refusal the app gives the holder the rest of its wait to answer, and not one second for each ask | Asks of one second each never hear a daemon that takes two seconds to answer, and the load fails though the daemon is well | chosen: the first ask, before any start, stays at one second |
| A holder that never answers is named to the person and not signalled | The person has to end the process by its id. Before, a second daemon started over it | chosen: starting over a live holder is the defect of #1271, and the policy signals only a daemon that answered |
| Electron's single-instance lock, taken once Electron is ready and let go when the app begins to quit | Kept until the exit, it would hand an open to an app that is going, and nothing would open | chosen: one thing alone takes a quit back once it has begun, a restart into an update that failed, and the app asks for the lock again there (B11). The hold keeps the daemon alone while the two apps pass each other |
| A second open hands over whatever the two builds are | A person who opens a newer copy sees the older window | chosen: two apps on one folder is the defect. `README.md` says to quit first |
| The two new modules, and no unit added to `forward.ts` or `discovery.ts` | None found | chosen: each is a new subject |
| #1271 and #1084 in one pull request | One larger review | chosen: each phase is one crafter's spawn, and both write the same section of the documents. Where the run has to cut, phase 1 merges first and phase 2 follows as #1084's own |
| How often a refused daemon is started again inside the wait | None that a reader meets: the wait's length is the bound | left to the build: the person sees the same load and no program reads the pace. It is no tighter than one start at a time |
| The words of the refused daemon's line, of A7's message, of a line a second app may write to its standard error, and of the dialog of B10 | None beyond what H1, A7 and B1 state | left to the build: the app reads the code and not the words, and the documents quote none of them |
| Which layer and file each case stands in, beyond the four files `## Rule changes` names | None | left to the build: `scripts/layers.mjs` refuses a file whose layer is too light |
| How the second app stops the rest of `main.ts` from running | A window or a write under `run/` before the exit would break B1 | left to the build: B1 holds the result, and nothing reads the way |
| Each further place, outside the policy root, that states that two daemons can run on a folder or that a second app opens | A sentence that stays false after the change | left to the build: the round reads what was found in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | One daemon holds a run folder, and an app whose daemon was refused attaches to the one that runs: *Scope* items 1 and 2, H1, H2 and H3, the `## Removes` row, and the first rule of `## Rule changes` in both editions | In `apps/desktop`: `node scripts/test-in-electron.mjs --project logic --project process --project daemon --project pty <files>` and `node scripts/test-in-electron.mjs --project app <files>` over the files the phase touches or that `node scripts/tests-reading.mjs` names. On the real path: a case of `test/run-folder-hold-app.test.ts` that makes two starts of the built daemon at once on one run folder (A1), and one that starts the built daemon's script on a held folder and compares the folder (A2). `node scripts/documents-check.mjs` | 01adbc867 |
| 2 | nothing of phase 1 | Opening Owlery again brings the running window forward and starts nothing else: *Scope* item 3, H4, the README's sentence of *Scope* item 4 in both languages, and the second rule of `## Rule changes` in both editions | The same two commands over the phase's files. On the real path: a case of `test/single-instance-app.test.ts` that starts the built app twice on one folder in the background, reads that the second process exits and that one window and one daemon stand, and one after a kill of the first (B1, B3, B5). That the window comes to the front of the screen needs the system's focus, which no agent's run may take: Q1. `node scripts/documents-check.mjs` | 8c04add85 |

Phase 1 is the larger: one new module, two changed files of code and three of tests. Phase 2 is one new module, one changed file and two of tests.

## Overlap with the release

Read on 2026-12-24, from the issues and from the frames that stood in the other worktrees by then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1884, #1892, and any other item that writes a rule | `docs/architecture.md` and `docs/architecture.ko.md`. This work adds its two rules at the end of *Overall layout*, and those two write in other sections | either | The additions meet no line the other two change. The later one merges the base |
| #1876, #1894, #1875 and #1855 | No file of code or test found in common. #1876 is about a pane's keys, #1894 and #1875 about a worktree's turn and a merge, and #1855 about the window's lists. The frames of #1876 and #1855 were not finished at the read | either | This work changes the start of the daemon and of the app, and no other item does |

No item of the release waits for this one.

## Operational impact

- A new file, `daemon.lock`, stands in the run folder. Nothing migrates, and an earlier build ignores it.
- `pnpm start` in one checkout while the app of another checkout runs now brings that app forward, since both use one user data folder. A start that needs its own app passes `--user-data-dir`.
- A person who opens Owlery on a folder in which it can make no lock reads a dialog and gets no window. Before, the window opened where the daemon's folder still took files.
- No new dependency, setting or environment variable.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Both issues are defects of what the app already does, and the milestone holds defects alone | `docs/roadmap.md` *Releases and the tracker* |
