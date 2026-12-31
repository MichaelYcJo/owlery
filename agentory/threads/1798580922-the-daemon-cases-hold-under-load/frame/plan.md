# Implementation Plan: 1798580922-the-daemon-cases-hold-under-load

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| `import-closure.mjs` reads the listing's whole graph, with each module's types dropped by esbuild | A later alias or plugin of the configuration is not followed (`frame/design.md` *Cases left out*) | chosen: the same answer for every test file at a twentieth of the processor time (F3) |
| vitest kept for the projects, their files and their setup files | The listing still loads vitest | chosen: a second reading of the configuration could part from the run's own |
| The import of the maps leaves `own-repository.ts`, and the module loads them at run time | 17 test files more in the listing of the maps, those that reach a module which computes its place | chosen: S5 holds each reader that writes its place, the others run at a change of the maps, and the refusals stay in the reader's own run |
| A test file of its own for the rows, `reader-rows.test.ts` | None: a change of the maps lists it, since it imports them | chosen: `repository-gate.test.ts` answers for the gate, and starts processes that this case does not need |
| The daemon reads the memory six times more in a run's first seconds | Each run costs six readings more, about 0.13 s | chosen: a stop at the first reading that finds the process kept 0.0 to 1.3 MB for a command that filled 300 MB, since that reading found its shell alone (`trail/phases/phase-3.md`) |
| A wait for each case's own sign, in item 4 | A sign that never comes ends at the bound and names itself | chosen: no bound moves |
| A list git could not give is no reading, in item 4b | A list that git can never give runs the wait out, whose message names it | chosen: git's list breaks while a worktree goes (F9), git stands outside the repository, and the wait polls that state already |
| The race of `git worktree list` in the daemon is not changed here | A person's plan of a work item can fail once with git's words | chosen: no issue of this work holds it, and it is handed back as a finding |
| The search for a commit's id in the case's own process, in a module of its own | The commit is written as git's plain object, so a repository that signs or that names its objects by SHA-256 would need more | chosen: no repository of the four files is one, and a search that starts gits has no longest run (F17) |
| The two parts of the longest case of `merged-rounds.test.ts` as two cases | None: neither part reads what the other left | chosen: its room under the limit doubles, and a failure names its part (F16) |
| The three cases of item 5b wait for the result of the daemon's own start | A start that never ends runs the wait out, whose message names what it last read | chosen: the case then passes only over what the daemon did, and no bound moves (F18) |
| P1 over a probe the case gives, and a case beside it on the default probe | None found | chosen: the first fails each time the order goes, and the second is the one case that holds the default (F19) |
| The three faults read from what the code asked its timers for | A wait made with no timer of this process would not be seen | chosen: each fault of #2206 fails a case, with no clock read from above (F21) |
| How `signals-sent.ts` tells the timer that asked for a signal, and the names of its readings | | left to the build: the cases of two files alone read it, and S12 holds each reading |
| How `commit-ids.ts` varies the commit's text | | left to the build: no case reads the text of such a commit, and S9 holds what stays the same |
| How the maps are loaded at run time | | left to the build: H1 and S3 to S5 hold on any way, and no other program reads it |
| The pauses between a run's first readings | | left to the build: no reader breaks, since the readings go on after one has found the process, and each pause stands above what one reading takes (F6) on a machine of ten cores |
| Which sign each case of item 4 waits for | | left to the build: a case's own text alone reads it, and S8 holds the case |
| The layer of `import-closure.test.ts` once its module starts esbuild's process | | left to the build: the guard of the layer `logic` refuses a start, and the listing and the gate read the file's own first line |

## Phases

Each phase merges on its own. They go in four pull requests, because each first gate runs the whole suite: phases 1 and 2, phases 3 and 4, phase 5, and phase 6.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The command that says which test files read a change answers in seconds in place of most of a minute, so builds and gates stop waiting for it and its own test stops running out of time. *Scope* item 1, S1 and S2, H1 and H2, the first row of `## Rule changes`, R1, the first row of `## Removes` | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs` with the files the phase changes and those the listing names for its paths, which are few before the gate, since the gate runs every file for a change under `apps/desktop/scripts`. The comparison of S1 over the repository, once, and the two timed starts of S2, in the phase's record. For #1009's first *Done when* item, the work's first broad gate, which the orchestrator runs: the file's time and the longest case's from the gate's kept times, with `uptime` before and after. Bound: 90 minutes, for the wait for seven of ten slots behind up to two other whole gates and one whole run, which took 26 to 30 minutes in the kept gates | 5770db7b0 |
| 2 | H1 | A work item that adds a reader's row no longer runs the whole suite again for it. *Scope* item 2, S3 to S5, the second row of `## Rule changes`, the second row of `## Removes` | The commands of phase 1 over this phase's paths. F15 first. On the real path, the listing for `scripts/suite-reads.mjs` and for `scripts/file-sizes.mjs` in the tree, with the number of files each names, in the phase's record. A run of one built-app file, since the global setup loads the maps | 8b51aa637 |
| 3 | nothing | A heavy command that ends within five seconds is kept with the memory it used. *Scope* item 3, S6 and S7, H3, R2. The release note's entry, `changelog.md` | The commands of phase 1 over this phase's paths, `ready-setup-run-pty.test.ts` once more under `OWLERY_TEST_SLOW=1`, and `test:app` of `Heavy commands` in `agentory/config.json`, since the diff holds a path of `apps/desktop/src/` | baffa9146 |
| 4 | nothing | Five test files stop failing where the machine is slow, and two failures say what happened. *Scope* items 4a to 4e, S8 for them, H4, the fourth row of `## Rule changes`, R3 | The commands of phase 1 over this phase's paths, each changed file once more under `OWLERY_TEST_SLOW=1`, and for each letter the run S8 names | 910818bac |
| 5 | nothing of this work; the merges *Overlap with the release* names | The cases on the commits Owlery makes for the person hold on a slow machine. *Scope* items 4f to 4i, S8 for them, the third row of `## Rule changes` | As phase 4. The search of item 4g is run again on the merged base, since three other works change those files | e89edfc03 |
| 6 | nothing of a handover; `apps/desktop/test/signals-sent.ts` of phase 5 | Three test files that failed once in a loaded gate hold on a slow machine, and three faults in how Owlery ends a git that hangs fail a test again. The cases that waited once for the end of a chain of several stages, by a wait of their own, hold on a slow machine too, and so do those of a port at the end of the range. *Scope* items 5a to 5g, S9 to S15, the fifth and sixth rows of `## Rule changes`, R4 and R5, the last two rows of `## Removes` | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs` with the files the phase changes and those the listing names for its paths, and each changed file once more under `OWLERY_TEST_SLOW=1`. For each of S9 to S12, S14 and S15, the fault its row names put in by hand in a copy of the tree, with the run red, and the run green without it. S13's search once, through the launcher, over the files F20 did not run. The phase changes no file the app loads, so it takes no run of the app, and the pull request's first broad gate runs every test file | c8964653e |

## Overlap with the release

The rows of phases 1 to 5 were read on 2026-12-30, and that of phase 6 on 2026-12-31.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #314 and #2028 | `finding-step-merge.test.ts`, `daemon-route-commit.test.ts`, `daemon-route-commit-panes.test.ts`, `daemon-word.test.ts`, `daemon-branch-name.test.ts`, whose hooks it turns into a signing program | #314, before phase 5. Phases 1 to 4 wait for nothing | It rewrites the cases phase 5 changes by a line or two each |
| #2037, later part | `daemon-route-commit.test.ts`, `daemon-branch-name.test.ts` | #2037, before phase 5 | The same |
| #2048, later part | `daemon-word.test.ts` | #2048, before phase 5 | It is about to merge |
| The built-app cases under load | `apps/desktop/test/remove-folder.ts` and `own-repository.ts`, which its files load; its polls of `git worktree list` in `menu-dialogs.test.ts` | either | This work takes `remove-folder.ts`; that work takes `menu-dialogs.test.ts`. Its frame was not written yet |
| #2049, later part; #2156 and #2173; #2128 and #2025 | none found. The frame of #2128 was not written yet | either | Their changed paths meet none of this work's files. A row they add to `scripts/suite-reads.mjs` is a line this work leaves alone |
| #2187 | Phase 6 and it each add to `docs/testing.md` and `docs/testing.ko.md` *Waits*, in paragraphs of their own | either | No test file or helper of phase 6 is in its pull request. No other open pull request into the release branch was found |

## Operational impact

- No migration, environment variable or new dependency. esbuild, TypeScript and vitest are dependencies already.
- Phase 1, in #2183, changes a path under `apps/desktop/scripts`, so every gate of that pull request runs every test file.
- This work carries no move of the version: the release's settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-30 | How are the two cases decided that the frame leaves out? Both deferred with nothing owed | the cells of *Cases left out*, each on the base and on the built work | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-30 | In which parts does the work merge? Three pull requests: phases 1 and 2, phases 3 and 4, and phase 5 after the later parts of #314, #2037 and #2048 | `frame/plan.md` *Phases* and *Overlap with the release* | `CLAUDE.md`, *A unit of work stays small enough to finish* |
| 2026-12-30 | May the listing name fewer test files than before for a path? It may where the file reached the path by an import of types alone: 229 of 2,197 paths lose such a file, and none loses one a run loads. The typecheck holds a change of a type | `trail/phases/phase-1.md`: the modules esbuild bundles from the 45 places those lists start from equal the new reading | S1 and H1 of `frame/design.md` |
| 2026-12-30 | How are the readers held whose place no text writes, which the frame's S5 left out? They stand among the readers of the maps, so a change of the maps runs them, and `reader-rows.test.ts` fails where one is missing. *Scope* item 2, S3, S5 and the chosen alternative say so now | `trail/phases/phase-2.md`: 19 modules compute their place, and each of its breaks was red | S5 of `frame/design.md` |
| 2026-12-30 | Which prefix did the title of the first pull request take: `test:`. It changes the scripts and the cases that choose which tests run, and nothing a person's app does. It holds phases 1 and 2 and finishes `#1009` where the first broad gate's times show its first item met | `changelog.md`; `git diff --stat origin/release/next...HEAD` | `commit-pr-convention` |
| 2026-12-30 | *Scope* item 3, S7 and the row on the repeats say what phase 3 built: the early readings go on after one has found the process | Phase 3 built the frame's rule first and measured it: a two-second command that filled 300 MB was kept with 0.0 to 1.3 MB, and with 363 MB where the readings go on. The rule as written missed S6 | S6 of `frame/design.md`; `trail/phases/phase-3.md` |
| 2026-12-30 | *Scope* item 4a and phase 4's row name `daemon-accounts.test.ts` alone for the list that first holds an account | Phase 4 sent those lists 50 ms late and `daemon-made-accounts.test.ts` turned red, as it should: the daemon sends the end of the sign-in after them, so its reads are in order already | `trail/phases/phase-4.md` |
| 2026-12-30 | Which prefix did the title of the second pull request take: `fix:`. The Machine dialog names the memory of a short heavy command, which it told wrongly, and the cases that read too early come beside it. The pull request holds phases 3 and 4 and finishes `#1670` and `#1644` | `changelog.md`; `git diff --stat origin/release/next...HEAD` | `commit-pr-convention` |
| 2026-12-30 | What phase 5's *Scope* items 4g and 4i hold. 4g names a git of the case that writes the index and no longer a read of the status, since the daemon's commits were run with their end held and each status read was right; 4i takes in the cases that read a session at work, which failed with the case late | `trail/phases/phase-5.md`; `frame/grounding.md` F10 | *Scope* item 4: a case fails for its own subject alone |
| 2026-12-31 | Which prefix did the title of the third pull request take: `test:`. It holds phase 5: cases of the suite and their helpers, with one rule for whoever writes a case, and nothing a person's app does. It finishes `#2061` | `changelog.md`; `git diff --stat origin/release/next...HEAD` | `commit-pr-convention` |
| 2026-12-31 | Does `#2206` get a work item of its own? No: it is phase 6 of this one, since its cases are of the same kind, files of the daemon's part that fail in a loaded gate, and three of its items are bounds that phase 5 took away | `#2206` with its comment; `inspection.md`, *Notes* | `CLAUDE.md`, *A unit of work stays small enough to finish* |
| 2026-12-31 | Which prefix the pull request's title takes: `test:`. It holds phase 6 and finishes `#2206` | `#2206` | `commit-pr-convention` |
