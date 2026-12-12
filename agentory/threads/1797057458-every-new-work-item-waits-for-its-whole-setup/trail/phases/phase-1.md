# Phase 1: 1797057458-every-new-work-item-waits-for-its-whole-setup

## What this phase found

The bar fails. The median take was 28 ms and the median fresh creation of kind B, the faster kind, was 3,863 ms, so a take is 3,835 ms shorter, under the 5 s the bar asks for. The spread of kind B, the longest less the shortest of its five runs, was 147 ms, which the difference passes. Kind A's median was 9,031 ms with a spread of 2,822 ms. Each run, its load and the checks stand in `apps/desktop/measurements/ready-worktree.md` `## Before the build`. Judged against `frame/plan.md` *Alternatives considered*, the row of the bar, with `frame/questions.md` Q1 on its default, and against `frame/design.md` the row *The bar stops the work*, which has no later phase built.

**Under Q1's option "Against today's creation alone", the bar would hold.** The take is then 9,003 ms shorter than kind A's median, more than kind A's spread of 2,822 ms. Of those 9,003 ms, a `.worktreeinclude` naming `node_modules` and `apps/desktop/node_modules` gives 5,168 ms with no keeper. The orchestrator reads this with Q1 and Q2, which stay open.

**A gap of the frame: which take the bar compares with kind B.** The bar's row compares "the median of five takes", and the row of the included paths says a take also walks the included paths, which kind B's `.worktreeinclude` would name. The build took the take alone, unlock and move, as the bar's row words it, and published the take with the walk beside it: its median was 117 ms. The verdict is the same either way, 3,835 ms or 3,746 ms against 5,000 ms. The reader is the orchestrator, which stops or continues the work on the verdict, and the round.

**Kind B's worktrees passed the checks of `frame/design.md` the row *A moved install runs*, so kind B counts.** `pnpm --filter @owlery/desktop run typecheck` exited 0 and the launcher's check of the installed Electron found nothing in each of the five worktrees of kind B and the five of the take.

**For a later phase, where the work goes on:** in each moved worktree of the take, 82 text files of the install named the folder it was installed in, the shims of the `.bin` folders, `node-pty`'s `build/Makefile` and pnpm's `node_modules/.pnpm-workspace-state-v1.json` among them. In each worktree of kind B, 60 files named the checkout the copy came from, which still stood. Whether a later `pnpm install` in a moved worktree reads `.pnpm-workspace-state-v1.json`'s old path and installs again was not run.

**A choice taken from a `left to the build` row:** `frame/plan.md` *Alternatives considered*, the row of the measurements' driver. The runs were driven by a Node.js script in the phase's scratch folder, which was not committed, and the measurement writes each command the script ran. No program reads them.

**Departures from the row's Delivers cell, each with its grounds:**

- Kind B copied each install folder with `cp -c -R -P` straight to its place in the worktree. `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` copies to a stage beside the target and renames it into place. The rename changes a folder's name and copies no file, so the two copies write the same files.
- The take's worktree was made by kind A's `git worktree add --detach`, then locked with `git worktree lock --reason "owlery ready worktree"` outside the timed steps. H1 makes it with `git worktree add --detach --lock --reason`, which leaves the same lock that `git worktree list --porcelain` reads (`frame/design.md` G7).
- The setup's command ran under the terminal `script` makes, in an environment of `HOME`, `USER`, `LOGNAME`, `SHELL`, `TERM`, `LANG` and the three port variables, where the daemon's setup pane runs it under a pseudo-terminal it holds, with the daemon's environment and the pane's variables (`apps/desktop/src/daemon/hooks.ts#setupPaneCommand`). The command is the same, and the shell's start, which the login and interactive shell pays in both, was measured beside it at a median of 530 ms.

**The spawn prompt and H6 name two places for the verdict's sentence.** H6 has this record open `## What this phase found` with it, and the spawn prompt has the measurement's `## Before the build` open with it. The build wrote it in both, which neither forbids.

**`changelog.md` is written in this phase.** The frame's row *The bar stops the work* has no later phase built where the bar fails, so this phase is the last the work item builds unless the orchestrator continues it. Judged against `agents/crafter.md` *Job*, which gives the last phase the changelog fragment. Where the work goes on, the last phase rewrites the fragment.

**No run was made again for the load.** The 1-minute load rose from 2.63 to 5.29 over the five rounds, and no run's time stands outside its kind's spread in the direction of the load, as the measurement states. Each `pnpm install` held the session's lock of the heavy command `install`, as `CLAUDE.md` *Work items across sessions and machines* has a session outside a pane do.

**No case is new and no unit adds behaviour**, so no case was shown red and no `agentic mutate` ran. The phase adds a measurement, which is prose.

The suite's runs, at the phase's tree before its records were written. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/ready-worktree.md`, at the repository's top, printed one file, and its run in `apps/desktop` passed. The citations case reads each file under `apps/desktop/measurements` and judges the three citations of a unit the measurement holds.

```
node scripts/test-in-electron.mjs test/citations.test.ts
      Tests  15 passed (15)
```

The typecheck, which `docs/testing.md` *The runs of a work item* has a phase run once, ran as `pnpm run typecheck` in `apps/desktop`, printed no error after `tsc --noEmit`, and exited 0.
