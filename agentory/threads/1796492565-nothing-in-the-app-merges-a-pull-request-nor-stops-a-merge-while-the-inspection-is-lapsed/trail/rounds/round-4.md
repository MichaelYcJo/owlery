# Review round 4: 1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed

```iadd
target: 2641f7598d30686720a7b235f209b350a6df0c34, fixes 45b0ac52..2641f759
```

This is the verifying round that the merges of the base and the repair since round 3 owe. The range `45b0ac52..2641f759` holds `bb175401` (round 3's record), the merge of the base `6e284cc9`, the merge of the base `3e3bd4ef`, and the repair `2641f759` with `trail/phases/phase-4.md`. Under `skills/code-review/merge-round.md`, the round reviews the branch's own commits and the resolution of each merge, and holds this work item's diff and its acted-on records against the merged tree. `git show 6e284cc9` printed resolutions in two files, `apps/desktop/test/open-pull-request-way-back-view.test.ts` and `apps/desktop/test/screenshots-views.ts`. `git show 3e3bd4ef` printed none, since that merge was clean.

Round 3 opened no finding and closed none, so this round owes no `confirms:`, `regression:` or `reopens:` line.

Carried from earlier rounds, and not re-derived: where the press, the judgment and the control live (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/renderer/merge-pull-request.ts`); that `ghStandIn` of `apps/desktop/test/chain-run.ts` is the `gh` the cases give; and that this frame's `from:` of the `check:` line of `docs/iadd.md` item 7 is #64's framed `to:`, which the settle applies first. The following facts were re-derived at the target: the merges changed none of `README.md`, `README.ko.md`, `merge-offer.ts`, `merge-pull-request.ts`, `daemon-merge-pull-request.ts` and `apps/desktop/test/merge-pull-request.test.ts` (`git diff --stat 45b0ac52 HEAD` over them printed only `docs/roadmap.md` and its edition). The `from:` texts of this frame's `## Rule changes` on `docs/roadmap.md` row 4 and `docs/iadd.md` item 7 still occur once each in the merged tree. Every verdict below was reached at the target.

## Findings

### 1. This work's built-app files and screenshot views keep their own copies of the suite's bound and case limit, and `calledToMerge` waits in a loop of its own, after the merged base moved every wait to `waits.ts`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/merge-pull-request-view.test.ts:25`, `apps/desktop/test/merge-pull-request-view.test.ts:36-42`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:34`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:96`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:98`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:100`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:107`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:113`, `apps/desktop/test/screenshots-views.ts:719`, `apps/desktop/test/screenshots-views.ts:735`, `apps/desktop/test/screenshots-views.ts:741`, `apps/desktop/test/screenshots-views.ts:921`, `apps/desktop/test/screenshots-views.ts:929`
evidence: executed `git grep -n -E ', 30_000\)|\{ timeout: [0-9]|Date\.now\(\) \+ [0-9]' HEAD --` over the test files of `git diff --name-only origin/release/v0.5.0...HEAD -- apps/`; `git grep -n -E ', 30_000\)' origin/release/v0.5.0 -- apps/desktop/test`; `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-pull-request-way-back-view.test.ts` in `apps/desktop`, once plain and once with `OWLERY_TEST_SLOW=1`; read `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame/design.md:100-101`, `:223`, `apps/desktop/test/waits.ts:55-80`, `apps/desktop/vitest.config.mts:41-54`, `apps/desktop/scripts/state-bound.mjs`
recurs: round-2#3
```

Why it matters: the merge `6e284cc9` brought #977's work (`4d092f20`, #1006) into this branch. Its handover H3 (`agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame/design.md:223`) states that `STATE_MS`, 30 s, is the bound of every wait for a state, and that `CASE_MS`, twice that bound, is the case limit of every project. It also states that "every test file and helper takes them from `waits.ts`". Its *Read by* cell names "#67's cases once it merges the base". Its *Scope* item 6 (`:100-101`) states that every wait of `apps/desktop/test/` goes through `waits.ts`, and that the per-file copies go. Under that item, a case limit equal to `CASE_MS` is removed. A limit above `CASE_MS` comes down to about twice the case's slowed time, and where it stays above `CASE_MS` it names that time in a comment. The merged tree carries this out for every other file. `git grep -n -E ', 30_000\)'` over `apps/desktop/test` at `origin/release/v0.5.0` printed no explicit bound of 30 s. `apps/desktop/vitest.config.mts:53` says "Each built-app file kept a copy of the limit before it stood here (issue #977)". The resolution of `6e284cc9` itself took the same copies out of #64's `open-pull-request-way-back-view.test.ts`.

This work's files were not in the base, so the merge left their copies as they stood. The search over this work's test diff printed each place named on `location:`. The list is a sample, since a bound spelt another way escapes the search.

- `merge-pull-request-view.test.ts:25` gives its describe `{ timeout: 60_000 }`, which is `CASE_MS`.
- `merge-pull-request-way-back-view.test.ts:34` gives its describe `{ timeout: 150_000 }`, above `CASE_MS`, with no comment that names a measured time. Run alone in this round, the file's one case took 7442 ms at a 1-minute load of 12 to 27. With `OWLERY_TEST_SLOW=1` it took 6225 ms. Twice that time is far under `CASE_MS`, so under *Scope* item 6 the limit goes. While the limit stands, a hung case holds one of the launcher's three slots for 150 s, where it would hold it for 60 s.
- `merge-pull-request-way-back-view.test.ts:96`, `:98`, `:100`, `:107` and `:113`, and `screenshots-views.ts:719`, `:735`, `:741`, `:921` and `:929`, each pass `30_000` to `BuiltApp#until`. That is a copy of `STATE_MS`, which `until` already takes where a case names no bound (`apps/desktop/test/built-app.ts:601`), and it stops following the bound once the bound changes.
- `calledToMerge` (`merge-pull-request-view.test.ts:36-42`) polls in a loop of its own with `Date.now() + 30_000`. `waits.ts#until` stops reading once Vitest has ended the case that made the wait (`apps/desktop/test/waits.ts:72-76`), "so the ended body stops there and acts no more under the cases after it" (its doc comment, `:46-53`). The loop here has no such check, so after the case limit it keeps reading the stand-in's calls and then throws under the next case.

Claimed, in `trail/phases/phase-4.md`: "`calledToMerge` polls the case's own list of calls for 30 s, the bound `STATE_MS` of `apps/desktop/scripts/state-bound.mjs` gives a wait for a state", and "The phase leaves the loop as it stands. It is a wait on a state with the suite's bound". Found: the loop takes the bound's value as a literal and not through `waits.ts`, which the merged H3 asks of every test file. The phase record also says "`apps/desktop/test/waits.ts`, which the base added, changes no wait of this file", and that is so, because the file does not use it.

The unit is `calledToMerge`, which round 2's finding 3 named at `merge-pull-request-view.test.ts:34-41` for its earlier bound of 15 s.

The fix in `apps/desktop/test/merge-pull-request-view.test.ts`:

```ts
import { until } from "./waits";

describe("the merge button of a work item's view, in the built app", () => {
  // ...
  /** Waits until the daemon called `gh pr merge` more times than `before`, within the suite's bound for a state (`waits.ts#until`). */
  async function calledToMerge(before: number): Promise<void> {
    await until(() => (merges().length > before ? true : undefined), "the daemon's call of gh pr merge", { read: () => gh.calls() });
  }
```

In `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, line 34 becomes:

```ts
describe("#66's control beside the merge button of a work item's view in the built app", () => {
```

At `:96`, `:98`, `:100`, `:107` and `:113` of that file, and at `apps/desktop/test/screenshots-views.ts:719`, `:735`, `:741`, `:921` and `:929`, drop the last argument `, 30_000` of each `app.until(...)`. For example, `:113` becomes:

```ts
    await app.until(`${MERGE} === "archive|Archive|false"`, "Archive in the merge button's place");
```

The hook limits `}, 120_000);` of each file's `beforeAll` stay, since *Scope* item 6 keeps a hook's limit.

```iadd
verdict: fixed 21e9a253e
answer: The round's text stands as the round wrote it, read against `apps/desktop/test/waits.ts` and `apps/desktop/test/built-app.ts`: `calledToMerge` now calls `until` of `waits.ts` with `read: () => gh.calls()`, so its message still names the stand-in's calls, and its doc comment names the bound as the suite's; the describe limits `{ timeout: 60_000 }` and `{ timeout: 150_000 }` are gone, so both files take `CASE_MS` from the project; the ten `, 30_000` arguments of `app.until` in `merge-pull-request-way-back-view.test.ts` and `screenshots-views.ts` are gone, and the `}, 120_000);` hook limits stay as *Scope* item 6 of #1006's frame keeps them. The class, listed by a method that makes it whole for this work's diff: every added line of `git diff origin/release/v0.5.0...HEAD -- apps/desktop/test` read through `grep -E 'timeout|Date\.now\(\) \+|setTimeout|, [0-9_]{5,}\)|\{ ms:'` before the fix, 15 added lines, each a place of the round's `location:` or a hook limit `}, 120_000);` of this work's files; the other added lines of that diff that carry a number (`limitMs`, `prPollMs`, `createdAt: Date.now() - ...`, the stand-ins' `sleep 30`, the elapsed-time bounds `toBeLessThan(25_000)` and `toBeLessThan(10_000)`) are the arguments of a case's world or an assertion on a span, and no wait for a state. After the fix, the round's own evidence command, `git grep -n -E ', 30_000\)|\{ timeout: [0-9]|Date\.now\(\) \+ [0-9]' HEAD --` over the test files of `git diff --name-only origin/release/v0.5.0...HEAD -- apps/`, printed nothing, exit 1. That search is a sample for a bound spelt another way, such as a `ms:` argument, and the `{ ms:` pattern printed none in the added lines. The recurring unit `calledToMerge`, each path in and out: it is entered with `before` at three calls, the first press of the refusal case, its second press, and the archive case, each held by the case that calls it (`merge-pull-request-view.test.ts`, 2 passed); it ends by resolving once the stand-in saw more `gh pr merge` calls than `before`, held by those same cases; by failing at the suite's bound with a message that names the calls, held by `waits.test.ts` ('fails after 30 s where the case names no bound ... the last value it read'), since the unit now holds no loop of its own; and by never settling once the case that called it has ended, held by `waits.test.ts` ('reads nothing more once Vitest has ended the case that made the wait'). Executed under `OWLERY_BACKGROUND=1` through `/private/tmp/claude-501/s/821753415852/scratchpad/heavy.sh`, in `apps/desktop`: `node scripts/test-in-electron.mjs test/merge-pull-request-view.test.ts`, 2 passed, exit 0; `test/merge-pull-request-way-back-view.test.ts`, 1 passed, exit 0; the same two with `OWLERY_TEST_SLOW=1`, 2 passed and 1 passed, exit 0; the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/merge-pull-request-view.test.ts apps/desktop/test/merge-pull-request-way-back-view.test.ts apps/desktop/test/screenshots-views.ts` prints, `test/citations.test.ts` 15 passed, `test/file-sizes.test.ts` 9 passed, `test/screenshots.test.ts` 1 skipped (no `OWLERY_SCREENSHOTS`, the orchestrator's run of finding 2), each exit 0; `pnpm run typecheck` in `apps/desktop`, exit 0. No case is owed red: the change takes out a copy of a bound and a loop, and no assertion changed. The five `app.until` calls of `screenshots-views.ts` run only under `pnpm run screenshots`, which this pass does not run, so those five edits are `read` and `typecheck`, and the orchestrator's screenshot run, finding 2's, takes them. `trail/phases/phase-4.md` says that `calledToMerge` polls for 30 s with the bound `STATE_MS` gives and that the phase leaves the loop as it stands, and that `waits.ts` changes no wait of the file; both were true of its commit `2641f759`, and HEAD holds `until` in the loop's place.
```

### 2. `gaps.md` gives this work's screenshot views after the merges to the broad gate, which opens no view, so the screenshot run the merge `6e284cc9` owes has no party that takes it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/gaps.md:9`
evidence: executed `git diff --name-only bb175401..6e284cc9 --` over the paths of the `screenshots` entry of `Check inputs` in `agentory/config.json`; `grep -rn "SCREENSHOTS\|screenshots" scripts/gate.mjs scripts/gate-course.mjs`; read `apps/desktop/test/screenshots.test.ts:212-213`, `:229`, `apps/desktop/package.json:36`, `CLAUDE.md:21`
```

Why it matters: the third row of `## Not verified` (`gaps.md:9`) names "its screenshot views after the merges of the base `6e284cc9` and `3e3bd4ef`", with `screenshots.test.ts`, and gives them to "The orchestrator, at the broad gate's run of the head the inspection reads". The orchestrator acts on that row: it closes the row once the broad gate passes. The broad gate runs `screenshots.test.ts` as any other test file, without `OWLERY_SCREENSHOTS`. The file's describe is `describe.skipIf(!RUN)` (`apps/desktop/test/screenshots.test.ts:229`), and "Without `OWLERY_SCREENSHOTS` the file starts no app" (`:212`). Only `pnpm run screenshots` sets the variable (`apps/desktop/package.json:36`). `scripts/gate.mjs` and `scripts/gate-course.mjs` name neither the variable nor the command (the search printed nothing). So a green broad gate closes the row while no view of this work was opened.

The run is owed. `CLAUDE.md:21` states that after a merge of the base, the screenshot run runs again where the merge's diff touches a path the `screenshots` entry of `Check inputs` selects, over the views whose shots the work item commits. The diff of `6e284cc9` touched five such paths: `apps/desktop/src/renderer/diff-view.ts`, `apps/desktop/src/renderer/press.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.test.ts`. Its resolution in `screenshots-views.ts` changed this work's records view, whose shots `night-watch-*-records.png` the work item commits. The diff of `3e3bd4ef` touched none of those paths.

The fix splits the row, in `gaps.md`:

```markdown
| This work's other built-app files after the merges of the base `6e284cc9` and `3e3bd4ef`: `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts` and `records-dialog.test.ts`. Phase 4 ran only the two files it repaired and the files `tests-reading.mjs` names for them, as `trail/phases/phase-4.md` states. | The orchestrator, at the broad gate's run of the head the inspection reads, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| The screenshot run of the views whose shots this work commits under `screenshots/`, after the merge of the base `6e284cc9`, whose diff changed `apps/desktop/src/renderer/diff-view.ts`, `apps/desktop/src/renderer/press.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.test.ts`, paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. The broad gate runs `screenshots.test.ts` without `OWLERY_SCREENSHOTS`, which opens no view. | The orchestrator, by `pnpm --filter @owlery/desktop run screenshots` and a comparison of those views with the committed shots, as `CLAUDE.md` *Work items across sessions and machines* states for a merge of the base that touches those paths. |
```

```iadd
verdict: fixed 93430dc2b
location: `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/gaps.md`
answer: `gaps.md` *Not verified* is split as the round writes it, checked against `scripts/gate.mjs` and `apps/desktop/test/screenshots.test.ts:229`, which the round names: the third row now names `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts` and `records-dialog.test.ts` and gives them to the broad gate's run, and a fourth row gives the screenshot run of the views whose shots this work commits to the orchestrator, by `pnpm --filter @owlery/desktop run screenshots` and a comparison with the committed shots. This pass did not run the screenshot run, which the orchestrator takes. Executed after the commit: `git grep -n "screenshot" HEAD -- agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/gaps.md` prints the fourth row and the *Not done* item on the lapsed work item's view, which gives no run to the broad gate. The screenshot run covers this pass's five edits of `screenshots-views.ts` too, which finding 1 names.
```

### 3. `frame/plan.md` *Phases* holds no row for phase 4, so the repair `2641f759` has no Status cell and no *Verified by* cell that its record answers to

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/plan.md:59-65`
evidence: read `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/plan.md:59-65`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-4.md`; the plugin's `skills/implement/SKILL.md` *3. The SDD file set* and `agents/inspector.md` step on the phase records
```

Why it matters: *Phases* lists phases 1 to 3, and their Status cells end at `6d691ebb`. `trail/phases/phase-4.md` records a fourth phase built in `2641f759`, and it says "`frame/plan.md` *Phases* holds no row for this phase, and the phase writes none". The plugin's `skills/implement/SKILL.md` *3. The SDD file set* makes the phase's Status cell "the trace that the build happened". It leaves the commit and what the phase was asked to the Status and *Delivers* cells, and never to the phase record. The inspector matches each phase of *Phases* with its record, and reads the runs a phase's record claims against that phase's *Verified by* cell. With no row, the inspector finds a phase record no row names. It also has no cell to read phase 4's runs against: its two built-app files through the launcher's turn, their slowed runs, the files `tests-reading.mjs` names for them, and the typecheck. A session that takes the work item over reads *Phases* for where the build stands, and finds the build ending at `6d691ebb`. The crafter writes only a Status cell (the plugin's `agents/crafter.md` *Job*), so the row is the orchestrator's to fold.

The fix, a row after phase 3's in `frame/plan.md` *Phases*:

```markdown
| 4 | the merges of the base `6e284cc9` and `3e3bd4ef`, and the base's `apps/desktop/test/built-app.ts#BuiltApp.start` with its option `gh` (#1006) | The repair of this work's two built-app files after the base gave every start of the built app the suite's stand-in for `gh`: each names its own stand-in to the start. No behaviour. | `pnpm run typecheck` in `apps/desktop`; `apps/desktop/test/merge-pull-request-view.test.ts` and `apps/desktop/test/merge-pull-request-way-back-view.test.ts` through `node scripts/test-in-electron.mjs` in `apps/desktop`, with `OWLERY_BACKGROUND=1`, in the launcher's turn; the files `tests-reading.mjs` prints for the phase's paths. | built in `2641f759`: `trail/phases/phase-4.md` |
```

```iadd
verdict: fixed 93430dc2b
location: `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/plan.md`
answer: The row stands as the round writes it, after phase 3's row of `frame/plan.md` *Phases*, with its Status cell `built in 2641f759: trail/phases/phase-4.md`; the orchestrator directed this write, since the crafter's definition names only a Status cell. Read against `trail/phases/phase-4.md`: its two built-app files, the typecheck and the files `tests-reading.mjs` prints are the runs the row's *Verified by* cell names, and the *Stands on* cell names the merges and #1006's option. The row's `Delivers` and `Verified by` cells state no count and no value outside the branch. This pass's own work (finding 1) is a fix pass and writes no phase record, so no phase 5 row stands.
```

## Confirmations

What matched: the repair holds against its cause. Claimed, in `trail/phases/phase-4.md`: since `4d092f20` (#1006), a start puts the suite's stand-in for `gh` first on the `PATH` unless a case names its own. Found: `ghFolderOf` (`apps/desktop/test/built-app.ts:59-68`) gives the folder `suite-gh`, whose `gh` notes the call and exits 1, where `gh` is undefined. `shellFinding` (`:78-99`) puts that folder first on the `PATH` the login shell answers the daemon's lookup with, and `launch` (`:425-427`) puts it first on the app's own `PATH`. So, without the option, the case's own login shell named its stand-in second, and the daemon called the suite's. Each file now passes `gh: gh.gh[0]` (`merge-pull-request-view.test.ts:57`, `merge-pull-request-way-back-view.test.ts:64`), the form #64's files take on the base. Executed: both files passed in this round, 2 of 2 and 1 of 1 (see `## Probes`). The red is read, not run: the phase claims the run at `3e3bd4ef` failed both files, which is the tree without the option, and the code above shows why. The header comments of both files now say the same, and agree with `built-app.ts`.

What matched: the repair's enumeration of the class, with one difference in method. Claimed: the method listed every file that calls `BuiltApp.start` and makes a stand-in for `gh` by `ghStandIn(` or `sample-gh`. That method finds those two spellings only. This round listed each file of `apps/desktop/test` that calls `BuiltApp.start`, and read each for a stand-in of any spelling and for the option. It found four more members: `work-item-form.test.ts`, `work-item-form-choice.test.ts` (each a `standIn` named `gh`), `shared-github-dialog.test.ts` (`githubStandIn`) and `built-app-gh.test.ts`. Each of them already passes the option, so the class holds at the target, and no member was missed in effect. This list is also a sample for a helper that starts the app under another name. `launch.ts`, `menus-app.ts`, `terminal-pane.ts` and `memory.ts` call `BuiltApp.start` with no stand-in for `gh`, so the suite's stand-in is the one they mean. Phase 4's claim that no file of this work calls the `Input` domain through `cdp` holds: `git grep -n 'cdp('` over this work's built-app files printed only `Emulation.setFocusEmulationEnabled` and `Page.reload`.

What matched: the resolution of `6e284cc9`. In #64's `open-pull-request-way-back-view.test.ts`, the resolution keeps the base's removal of the bounds of 30 s, and keeps this work's two changes from phase 3. One is the press's wait on `[data-pull-request-act="open"]` hidden in place of `#pull-request-offer` hidden, since the section holds the merge button too. The other is the order's assertion with `#pull-request-act` hidden. In `screenshots-views.ts`, the resolution keeps the base's `answered` stage and its `commitFile` import, keeps this work's scroll of `cleared-again`, and drops the bound `20_000` of the records view, which the base had dropped. That resolution changed this work's records view, which finding 2 takes up.

What matched: the auto-merge of `apps/desktop/src/daemon/daemon.ts` in `3e3bd4ef`. The base's change takes out the option `calm` and a sentence of `cores`. This work's lines, the import, the field, the construction of `MergePullRequestSubject`, its entry in `handlerTable` and its close, stand as before. `daemon-merge-pull-request.ts` reads no `calm`. `daemon-pull-request.ts`'s `commandEnvironment` and `githubCli`, which the press reaches, are unchanged by either merge. The other base change the merges brought to that file is `mergeWaits` and a read of the branch's head again just before Owlery's own merge. It touches no unit of the press. The press refuses where a chain runs or a pane's stage stands, both at its start and again before `gh pr merge` (`daemon-merge-pull-request.ts:167-168`, `:190-201`). It merges the head it read with `--match-head-commit`, which is the head it checked against GitHub's head and the inspection. A commit made by hand after that read and not pushed leaves GitHub's head where the press read it, so the commit that merges is the one the press found cleared. This round reads that window as no defect of the press. Nothing in the fix range changed it.

What matched: the merged tree changes no reading of this work's acted-on records outside the two findings above. The `from:` texts of `## Rule changes` on `docs/roadmap.md` *Milestones* and on `docs/iadd.md` item 7 still occur once each. The base's rewrite of `docs/roadmap.md` *Releases and the tracker* touches no sentence this frame cites. `pnpm run test:app` and `pnpm run screenshots`, which *Phases* names, still stand in `apps/desktop/package.json`. The broad gate's first run of a work item runs every test file (`scripts/gate-course.mjs:22-25`), so the second row of `## Not verified` and the built-app files of its third row stand. `changelog.md` owes no line, since the repair changes nothing a person sees.

The merges and the repair add no test case, so no new case was read against its group.

One subject: `apps/desktop/src/daemon/daemon.ts` it is the daemon's root, which builds and wires each subject, and this work adds only the press's import, field, construction, handler entry and close; the merge `3e3bd4ef` took two option lines out of it, and at 997 lines it stands under the limit of 1,000.

One subject: `apps/desktop/src/daemon/github.ts` it holds every call of the person's `gh` and the reading of what each prints, and this work adds the two fields of `gh pr view`, their read and the doc comment's mention of the press; the range does not change it.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its styles, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and this work adds the merge button, its style and its comment; the range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's root, the table of the daemon's messages and the wiring of its parts, and this work adds one handler and one line of the refusal's routing; the range does not change it.

One subject: `apps/desktop/test/pull-request.test.ts` it holds the cases of the pull request's parts that read no daemon, and this work adds the cases of the read of `gh pr view`'s merge fields; the range does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run's list to the front and takes it back, and this work adds its views of that list and their leaves; the merge `6e284cc9` changed its resolution only where finding 1 and finding 2 name.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck after the merges and the repair. Phase 4 claims that `pnpm run typecheck` exited 0. This round did not run it, by contract rule 2. | `trail/phases/phase-4.md` | The orchestrator, at its broad gate's run |
| The whole suite and the documents' leg at the head the inspection reads, this work's built-app files of #64 and `records-dialog.test.ts` after the merges among them. The suite stays `unverified`. | `gaps.md` *Not verified*, its second and third rows | The orchestrator, at its broad gate's run |
| The screenshot run of the views whose shots this work commits, after the merge `6e284cc9`. This round did not take it. | finding 2 | The orchestrator, as finding 2 names |
| The press merges a pull request on GitHub through the person's own `gh`, and GitHub's refusal reaches the button. | `frame/questions.md` Q1 | A person, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `git show --ignore-submodules=none --format= 6e284cc9` and the same for `3e3bd4ef` | resolutions in `open-pull-request-way-back-view.test.ts` and `screenshots-views.ts` for `6e284cc9`; nothing for `3e3bd4ef` |
| `git diff 6e284cc9 3e3bd4ef -- apps/desktop/src/daemon/daemon.ts`, and `git diff origin/release/v0.5.0 HEAD` on the same file | the base's removal of `calm`; this work's import, field, construction, handler entry and close |
| `grep` over every file of `apps/desktop/test` that calls `BuiltApp.start`, counting stand-ins for `gh` and the option `gh:` | each file that makes its own stand-in passes it: this work's two files, #64's two files, `screenshots-app.ts`, `work-item-form.test.ts`, `work-item-form-choice.test.ts`, `shared-github-dialog.test.ts`; `built-app-gh.test.ts` passes it where its case names one |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-pull-request-way-back-view.test.ts` in `apps/desktop` of the branch worktree; `sysctl -n vm.loadavg` before and after | 1 passed, exit 0, the case in 7442 ms; load 12.19 before, 27.30 after |
| The same with `OWLERY_TEST_SLOW=1` | 1 passed, exit 0, the case in 6225 ms; load 27.30 before, 25.42 after |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-pull-request-view.test.ts` in `apps/desktop` | 2 passed, exit 0, the cases in 2167 ms and 1059 ms; load 25.94 before, 24.05 after |
| `git grep -n -E ', 30_000\)\|\{ timeout: [0-9]\|Date\.now\(\) \+ [0-9]' HEAD --` over this work's changed test files, and `git grep -n -E ', 30_000\)' origin/release/v0.5.0 -- apps/desktop/test` | the 13 places of finding 1 at HEAD; none on the base |
| `git diff --name-only bb175401..6e284cc9` and `6e284cc9..3e3bd4ef` over the paths of the `screenshots` entry of `Check inputs` | `diff-view.ts`, `press.ts`, `screenshots-app.ts`, `screenshots-views.ts` and `screenshots.test.ts` for the first; nothing for the second |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the branch worktree | exit 0; six files: `daemon.ts` 997, `github.ts` 802, `index.html` 1675, `renderer.ts` 829, `pull-request.test.ts` 806, `screenshots-views.ts` 931 |
| The plugin's `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, before this record | exit 0; names the absent `trail/gate.md` and `inspection.md`, which are not this round's; no repetition notice |
| The same, after this record | exit 0; it names findings 1 to 3 as open, since they carry no close block yet, and the absent `trail/gate.md` and `inspection.md`; it refuses nothing else of this record |
