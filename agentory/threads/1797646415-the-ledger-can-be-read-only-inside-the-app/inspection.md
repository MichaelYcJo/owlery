# Inspection: 1797646415-the-ledger-can-be-read-only-inside-the-app

The audited commit is `e9138ca48`, the clone's HEAD when this run started. The base `release/v0.11.0` resolved through `origin/release/v0.11.0` to `ace24d6d8`. The run read issue #76 with its comment of 2026-12-19, which cuts the first part as *Done when* items 2, 3, 4 and 6, and `git diff --ignore-submodules=none ace24d6d8...e9138ca48`. It read the correction rows of `frame/plan.md` *Judgments of the run* before the frame, then the outgoing records, `routing.md`, both phase records and both round records. `python3 skills/code-review/scripts/chain_check.py --baseline ace24d6d8 --root <root> --inspecting` exited 0 and named no finding whose close it owes the inspector. The commits after round 2's target `7c798b76f` are `599883762` and `e9138ca48`, and each touches only the work item's records, which the table below reads. Mutations ran in a clone of `e9138ca48` in the inspector's scratch directory, so the tree under audit was never changed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| After the close, the export starts no read of a work item's records once its head is read: the check `sectionRecords` makes before a records read is red when broken | `trail/phases/phase-1.md:46-51` | `agentic mutate src/daemon/daemon-ledger-export.ts --timeout 0 --replace 'if (isClosed()) return null;' '' … --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1'"`, in the clone's `apps/desktop` | holds: baseline passed. The mutant was red on "waits for the read of a work item's head under way, and then starts no read of its records (A12)", `expected [ …(10) ] to deeply equal []` |
| After the close, the export starts no read of a further work item: the check of `LedgerExportSubject#document` before each section is red when broken | `trail/phases/phase-1.md:46-51` | the same batch, `--replace '      if (this.isClosed()) return null;' ''` | holds: red on "waits for the read of a work item's records under way, and then starts no read of a further work item (A12)" |
| A listed work item whose worktree is gone gets `NOT_READ.noWorktree`, and the check is red when removed | `trail/rounds/round-1.md:40` (the close of finding 1) | the same batch, `--replace 'if (!existsSync(item.worktree)) return { read: false, why: NOT_READ.noWorktree };' ''` | holds: red on "says that the records of a listed work item whose worktree is gone were not read …", on its sentence assertion |
| The daemon's close waits for the exports under way | `trail/phases/phase-1.md:53-58` | `agentic mutate src/daemon/daemon.ts --timeout 0 --replace 'merging, diffsRead, ledgersExported, commentsSent,' 'merging, diffsRead, commentsSent,' --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1'"` | holds: `red: the cases failed against the mutation (exit 1)`, on "waits for the read of a work item's head under way …", `expected 0 to be greater than 0` |
| The mutation claim of `src/daemon/ledger-export.ts`: the listed check of `ledgerSections` and the count of sections are each red when broken | `trail/phases/phase-1.md:25-30` | `agentic mutate src/daemon/ledger-export.ts --timeout 0 --replace 'const own = createdAt !== undefined && entry.startedAt >= createdAt;' 'const own = createdAt !== undefined;' --replace 'workItems: sections.length' 'workItems: sections.length + 1' --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-export.test.ts --bail=1'"` | holds: baseline passed, 2 mutants, 2 red. The first was red on the A7 case of `ledgerSections` and the second on the A2 case |
| No place outside `apps/desktop/src/renderer/view/menus.ts` states the repository's menu by its list but the two cases the build changed. This is a search claim, a sample of the spellings it reads | `trail/phases/phase-2.md:7` | `git grep -n "Hide from sidebar\|Show archived work items\|repositoryMenu(" e9138ca48 -- apps docs` | holds: the lists stand in `test/view-menus.test.ts` and `test/work-item-menu.test.ts:81`, each with "Copy ledger as Markdown" after "Copy path". `test/menu-dialogs.test.ts`, `test/archive-dialogs.test.ts` and `test/screenshots-views.ts` press single entries |
| The `executed` claims that the phases' test files pass, `test/ledger-export.test.ts`, `test/daemon-ledger-export.test.ts`, `test/ledger-copy.test.ts`, `test/view-ledger-export.test.ts`, `test/view-menus.test.ts` and `test/work-item-menu.test.ts` among them, and the typecheck | `trail/phases/phase-1.md:62-87`, `trail/phases/phase-2.md:58-105` | none: the `Broad gate` key's command runs these suites | not answered: no broad run answered it. `trail/gate.md` holds no run block at the audited commit (see the gate's reading below), and the inspector ran nothing in its place |
| `## Removes` of `frame/design.md` | `frame/design.md:142-145` | read | holds: it reads `nothing`, and the changelog names no removal |

**The gate's record.** It was read once, after the gate's run ended, at `agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/trail/gate.md`. Both runs at `e9138ca48203` failed in `apps/desktop/test/daemon-restart.test.ts`, `apps/desktop/test/dialog-foot.test.ts`, `apps/desktop/test/korean-input.test.ts`, `apps/desktop/test/machine-dialog.test.ts` and `apps/desktop/test/unsaved-edit-kept.test.ts`. The 1-minute load was 163 to 182 on 10 cores. The file holds no `aicd` block and so no `run:` line, and no `on-base:` or `on-base-by-hand:` line. It holds no line that names a file `failing in one run of two`. No run block names the audited commit, so the verdict is `no broad run at HEAD`. On whether the five files read this change: `node apps/desktop/scripts/tests-reading.mjs <the change's paths under apps/desktop/src>` lists each of the five, since each starts the daemon or the built app, whose modules the change touches. `grep -c -i "ledger\|exportLedger\|Copy ledger"` counts 0 in each of the five files. The one path of this change that a run of the daemon without an export reaches is the close's wait, `daemon.ts#Daemon.close`, and the `LedgerExportSubject#close` it awaits resolves at once where no export runs. Read: none of the five presses the entry or sends `exportLedger`. Whether they fail at the base is for the orchestrator to show, by `skills/verify/failing-on-base.md`.

## The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `frame/design.md` `## Rule changes`, the two `add` operations | the documents' leg and the settle read each `to:` and its `check:` line | `docs/architecture.md:328-329` and `docs/architecture.ko.md:328-329` at HEAD | holds: each `to:` text stands verbatim in its file (a script that searched each `to:`/`from:` in its file), and each `check:` line names the three test files H3 names. Both stand as the second correction row rewrote them |
| `frame/design.md` `## Rule changes`, the two `change` operations | the same readers | `docs/roadmap.md:197`, `docs/roadmap.ko.md:197` | holds: each `to:` stands, and no `from:` stands |
| `frame/design.md` `## Removes` | the settle | the diff | holds: `nothing`, and the diff takes no code, case, rule or record out |
| `frame/plan.md` *Phases*, rows 1 and 2 | the settle and the pull request body read each Status commit | `git log` of the branch | holds: `763bc36b5` and `89a96d7f1` are commits of the branch, and each phase has its `trail/phases/phase-N.md` |
| `frame/plan.md` *Operational impact* | a person who runs this build beside an older daemon | `src/daemon/daemon-handlers.ts` (unknown request refused with `unknown: true`), `src/renderer/view/ledger-export.ts#ledgerRefusedSays`, the diff | holds: no migration, environment variable or dependency. The ledger's form is unchanged. A refused request says "Restart Daemon…" |
| `frame/plan.md` *Judgments of the run*, the row of the title's prefix `feat:` | the pull request title | issue #76 and the diff | holds: a person gains a menu entry that copies the ledger, a surface that did not exist |
| `frame/plan.md` *Judgments of the run*, the correction rows | read as the frame states it | HEAD | holds: A12's row matches `src/daemon/daemon-ledger-export.ts` (checks before each section and between head and records, and the close waits). The `to` row matches the documents. The count row's five sentences match `src/daemon/ledger-export.ts#NOT_READ`. No correction row disagrees with a script-read part of the frame |
| `frame/questions.md` Q1 | the owner, after the pull request opens | issue #76 *Done when* 1, and the issue's comment | holds: the row is open and a person's, and it is outside this part by the comment. Nothing built turns on it: H1's sections read whole alone |
| The frame against the issue | the orchestrator | issue #76 *Done when* and its comment of 2026-12-19 | holds: *Scope* in covers items 2, 3, 4 and 6. *Scope* out 1 and 2 leave items 1 and 5 open, as the comment cuts them, and the pull request is `Part of #76` |
| `changelog.md` | the release note | the diff at HEAD | holds: the entry follows "Copy path" (`src/renderer/view/menus.ts:218`). The status line's sentences are `src/renderer/view/ledger-export.ts`. Sections are headed by branch, and a section not read holds stages and costs with its sentence (`src/daemon/ledger-export.ts#sectionText`). The close waits and sends no answer after it (`src/daemon/daemon-ledger-export.ts#exportLedger`). The two documents changed |
| `user-flow.md` | the pull request body copies it | HEAD | holds: M opens the menu of the row the keyboard is on (`src/renderer/view/menus.ts#menuKey`, `#menuTarget`). The row's "…" button opens it (`src/renderer/sidebar.ts:191`). The reading, copied, refused and older-build sentences are `src/renderer/view/ledger-export.ts` and the daemon's refusal in `src/daemon/daemon-ledger-export.ts#document`. The silent branch is `src/renderer/view/connection.ts#NOT_ANSWERED_SAYS` after `ANSWER_WAIT_MS` of 10,000 ms, handed on as a refusal to `takeLedgerExportRefusal`, which adds "The clipboard holds what it held before." |
| `gaps.md` `## Not verified` at `e9138ca48` | the pull request body quotes it | the phase records and HEAD | holds: it reads `nothing`. Its `why` names each phase's run on the real path, which the phase records show ran at `763bc36b5` and `6e62de1f7` |
| `routing.md`, the `Review` and `Implementation` rows | the route's fit | the diff | holds: the review chain and a crafter over a diff that adds a daemon request, a menu entry and two rules. The route fits the diff, and two phase records and two round records stand |
| The records added after the last round, `599883762` and `e9138ca48` | the readers above | `git diff 7c798b76f..e9138ca48 -- agentory/threads/1797646415-the-ledger-can-be-read-only-inside-the-app/` | holds: the four rows of *Judgments of the run* and `user-flow.md` were each read against HEAD above. `trail/rounds/round-2.md` is the round's own record |

```aicd
target: e9138ca4820349e867fde3cf96528670f6e9635c against ace24d6d86a8998892a379606bfb55d60216d172
Verdict: withheld reason: no broad run at HEAD: `trail/gate.md` holds no run block at e9138ca48, since both runs at e9138ca48203 failed in `apps/desktop/test/daemon-restart.test.ts`, `apps/desktop/test/dialog-foot.test.ts`, `apps/desktop/test/korean-input.test.ts`, `apps/desktop/test/machine-dialog.test.ts` and `apps/desktop/test/unsaved-edit-kept.test.ts`, and no on-base line records that the base fails them; the audit found no other reason
```

## Run after the block at `e9138ca48`

The audited commit is `de32134a0`, the clone's HEAD when this run started. The base `release/v0.11.0` resolved through `origin/release/v0.11.0` to `953fa82c2`. The block above stands on the audit its tables hold, and no commit since it touches `trail/rounds/`. So this run reads the following:
- the block's reason;
- the gate's record;
- the branch's commits since `e9138ca48`;
- the resolution of the base's merge.

`git log --ignore-submodules=none --no-merges --name-only e9138ca48..HEAD ^953fa82c2` lists two commits:
- `b15ae71e6`, which changes `gaps.md` alone;
- `342d4c960`, which changes `inspection.md` and `trail/gate.md`, both closing records.

The merge is `de32134a0`, of `342d4c960` and `953fa82c2`.

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The block's reason: no broad run at HEAD | the block above | read `trail/gate.md` once, after the run's end, which the orchestrator reported | settled. The last `aicd` block reads `run: de32134a0 against 953fa82c2`, which is the audited commit, and its run at `de32134a0e79` passed. The file holds no `on-base:` or `on-base-by-hand:` line and no line that names a file `failing in one run of two`. The five files of the block's reason failed at `e9138ca48` alone, and the run that passed is the course that runs again the files that failed in the run before |
| The `executed` claims that the phases' test files pass, and the typecheck | `trail/phases/phase-1.md:62-87`, `trail/phases/phase-2.md:58-105` | none: the `Broad gate` key's command runs these suites | holds: answered by the broad run of `trail/gate.md` at the audited commit `de32134a0` |
| The merge's resolution changes nothing of either side | `de32134a0` | `git show --cc de32134a0` | holds: the commit's header and no resolution hunk |
| The close still waits for the exports under way after the base's change of `daemon.ts` | `trail/phases/phase-1.md:53-58` | `grep -n "ledgersExported" apps/desktop/src/daemon/daemon.ts` at HEAD | holds: `daemon.ts:387` takes `ledgerExport.close()`, and `:403` awaits it among the close's waits. The base's `daemon-parts.ts` change keeps `ledgerExport` (`:135`), and the wiring stands in `daemon-wiring-work-items.ts:149` and `daemon-wiring-clients.ts:12` |
| `python3 skills/code-review/scripts/chain_check.py --baseline 953fa82c2 --root <root> --inspecting` | step 4 | as named | exit 0. It names no finding whose close it owes the inspector. It reads the committed `trail/gate.md`, which holds no run block yet, and the run block above stands uncommitted in the worktree |

### The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `gaps.md` `## Not verified`, the closed row `b15ae71e6` writes | the pull request body quotes it | the screenshot run's exit file and log in the orchestrator's scratch directory, and the commit's time | holds: the exit is `0`, and the log shows `test/screenshots.test.ts` passed in 306.6 s. The run started at 14:40, before the row was committed at 14:46, so it ran at `e9138ca48`. The branch's commits since `e9138ca48` change no path the `screenshots` entry of `Check inputs` selects. The merge brings the base's own changes, which passed their own inspection. The row keeps the earlier `why` on the runs of each phase on the real path |
| `frame/design.md` `## Rule changes` after the base's change of `docs/architecture.md` and `docs/roadmap.md` | the documents' leg and the settle | the four documents at HEAD | holds: each `to:` text stands verbatim in its file, and no `from:` text stands |
| `inspection.md` and `trail/gate.md` as `342d4c960` commits them | closing records | | not read as outgoing records: they are closing records |

```aicd
target: de32134a0e792ab88de8a6af8754105cc64bd549 against 953fa82c277e165590e21b7df5392531d912d8a1
Verdict: cleared
```
