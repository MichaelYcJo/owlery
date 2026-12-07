# Review round 1: 1796557628-the-daemon-pty-and-process-cases-wait-on-time

```iadd
target: 75207564 against origin/release/v0.5.0
```

This round reviewed `75207564`, which merges `origin/release/v0.5.0` at `809dce22`, against that base. No earlier round exists, so the round carried no fact and re-established every one it states.

The work spans eleven phases and about 191 files, so the round did not read all of it. It read these in full at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` to `phase-11.md`. It also read every changed file outside `apps/desktop/test/`: the three files under `.github/`, `apps/desktop/package.json`, `apps/desktop/scripts/state-bound.mjs`, `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/scripts/tests-reading.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/renderer/press.ts`, `scripts/gate.mjs`, `scripts/gate-slowed.mjs` and `scripts/suite-reads.mjs`. Among the test helpers it read these modules and diffs in full: `waits.ts`, `case-mark.ts`, `running-case.ts`, `slowed-process.ts`, `built-app.ts` and `built-app-presses.ts`. The test files were read by sample: the census commands under `## Probes`, and the cases those commands led to in `launcher-list.test.ts`, `waits.test.ts`, `daemon-restart.test.ts`, `diff-view.test.ts`, `hand-git-view.test.ts`, `new-inspection-view.test.ts`, `open-pull-request-way-back-view.test.ts`, `daemon-line-comments.test.ts`, `role-session.test.ts`, `pane-session.test.ts`, `fake-adapter.test.ts`, `github-answers.test.ts` and `machine-turns.test.ts`. No test file was run, and the round makes no claim about whether the suite passes.

## Findings

### 1. The merge watch can still merge in the turns between a route change's commit and the restart of its chain

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:486-490`, `apps/desktop/src/daemon/daemon-pull-request.ts:506-519`, `apps/desktop/src/daemon/daemon-route.ts:370-375`, `apps/desktop/test/chain-pull-request.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:463-490`, `apps/desktop/src/daemon/daemon-pull-request.ts:517-519`, `apps/desktop/src/daemon/daemon-route.ts:355-376`, `apps/desktop/src/daemon/daemon-route.ts:417-431`, `apps/desktop/src/daemon/daemon-chain-start.ts:230-238`, `apps/desktop/src/daemon/daemon-chain-start.ts:307-316`
```

Why it matters: Row A10 promises that no `pr merge` is sent for "a work item whose person changed its route, with the change stored and its commit owed, or whose chain starts again". The code covers the first case and the end of the second, but not the turns between them.

- `daemon-route.ts:430` clears the stored change (`routeWritten`) once the commit has landed. That commit moves the local branch head.
- `daemon-route.ts:374` then queues the chain's restart through `queueChange`. That queue also carries creations, renames, archives and restores.
- `daemon-chain-start.ts:230-238` reaches `this.chains.set` only after three awaits: `words.get`, `wordCommits.get` and `whyNoChain`.
- `mergeWaits` (`daemon-pull-request.ts:517-519`) reads only `chains.has` and `routeChange`. Both are false from the moment `routeWritten` runs until `chains.set` runs.

Suppose a `mergeRead` read `head` at line 468 before the commit landed, and its awaits at line 474 end inside that span. Its check at line 489 passes, and it merges the old head, with checks and an inspection read at that head. The person's change of route has landed locally, but the pull request merged without it. This is #705's class of defect, in a span the fix did not close.

The comment at line 488 says the commit "owes an inspection at a newer head, so nothing is asked of GitHub". The code does not compare heads, so the comment claims more than the code does.

Phase 8's case for #705 releases the held `gh repo view` only after the chain's second inspector has started (`trail/phases/phase-8.md`). So no case covers the span. This finding rests on reading the code. No run made the span happen.

The fix: read the branch head again just before the merge, and wait where it moved. Any commit after line 468's read moves the head, including the route change's commit, which lands before `routeWritten` clears the change. So the comparison covers the whole span, whatever the restart queue holds. One precondition: `branchHead` reads the branch in `repository.folder`, which shares its refs with the work item's worktree.

```ts
    // The reads above take turns of the daemon's thread. In them a person's change of the route can be stored, or a commit can land and start the chain again; either owes an inspection at a newer head. A commit that landed moved the head this read took, and a chain whose start is queued has not yet set `chains`. In either case nothing is asked of GitHub, and the next read asks again.
    if (this.mergeWaits(item.id)) return read;
    const now = await branchHead(repository.folder, item.branch).catch(() => null);
    if (now !== head || this.mergeWaits(item.id)) return read;
    try {
      await mergePullRequest(cli, viewed.url, owed.method, head);
```

The same fix changes the docstring of `mergeWaits` (`daemon-pull-request.ts:506-516`) to say that the head is read again too. It adds a case to `apps/desktop/test/chain-pull-request.test.ts` beside #705's. That case releases the held `gh` call after the route change's commit lands and before the restarted chain's first stage. One way to place the release there is to hold the restart behind a queued step: a creation, or the stand-in's hold of the gate's first call. The case should be seen red against `75207564`. *Scope* item 10 and the `changelog.md` sentence on the merge stay true as written.

```iadd
verdict: fixed 547bf176
answer: `mergeRead` now reads the branch's head again after its last read and just before `gh pr merge`, and merges nothing where it moved from the head it read or where `mergeWaits` holds; the check of `mergeWaits` before that read went, since the one after it is the last before the merge (`f41a15a4`, `2024b368`), and the docstrings of `mergeRead` and `mergeWaits` say so (`547bf176`). The race's window is held by the new case of `apps/desktop/test/chain-pull-request.test.ts`, "sends no merge from a read of the watch that took the head before the person's change of the route was committed…": a pre-commit hook holds the route change's commit while a read of the watch starts with the change stored, the stand-in for `gh` holds that read at `gh repo view` after it read the old head, and `heldGit` holds the restarted chain at `whyNoChain`'s `git rev-list --count <base>..refs/heads/<branch>`, which nothing else of the daemon runs, so the commit has landed, `routeWritten` has cleared the change and `chains` holds no chain when the read is released. Seen red at `374dc93a` with the fix absent: `expect(merges(stood.gh)).toEqual([])` at `:905` received the merge with `--match-head-commit` at the old head (scratch `fix-1/f1-red.txt`). `agentic mutate` over `daemon-pull-request.ts`, cases `chain-pull-request.test.ts -t 705`: the mutant that drops `now !== head` and the one that drops `this.mergeWaits(item.id)` each went red, none survived; the `.catch(() => null)` of the read again was run as no mutant, and no case makes that read of git fail. Runs at `2024b368` (executed): the 83 `logic`, `process` and `pty` files the listing prints for the pass's paths, 1275 cases passed; `chain-pull-request.test.ts` and `launcher-list.test.ts` with `OWLERY_TEST_SLOW=1`, 35 passed; `OWLERY_BACKGROUND=1 pnpm run test:app`, 353 passed and 11 skipped; `pnpm run typecheck` at `547bf176`. `trail/phases/phase-8.md` *The change* states the check of `mergeWaits` as the one check before the merge; HEAD also reads the head again, and that record stays as phase 8 found it.
```

### 2. Waits of their own remain in three `logic` test files, which row A7 says no file but `waits.ts` holds

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/fake-adapter.test.ts:164-332`, `apps/desktop/test/github-answers.test.ts:88`, `apps/desktop/test/machine-turns.test.ts:42-45`
evidence: executed `for f in $(git grep -l -E '^// layer: logic' -- 'apps/desktop/test/*.ts'); do git grep -n -E 'new Promise\(\(r(esolve)?\) => setTimeout|setTimeout\(\(\) => resolve|while \(.*\) await Promise\.resolve\(\)' -- "$f"; done`
```

Why it matters: *Scope* item 6 says "Every wait of `apps/desktop/test/` goes through `waits.ts`". Row A7 checks that, at the build's head, "no file of `apps/desktop/test/` but `waits.ts` defines a wait for a state or a fixed wait of its own". It also requires that "each fixed wait carries the comment that opens 'A wait that measures time on purpose'". The census over the files whose first line is `// layer: logic` printed these at `75207564`:

- **`fake-adapter.test.ts`.** Twelve fixed waits of 0 to 300 ms: lines 164, 185, 191, 193, 238, 242, 247, 287, 290, 320, 329 and 332. None goes through `pause`, and none carries the comment. Most of them wait for events and then read them. For example, line 238 waits 100 ms before `expect(events).toEqual(...)`. That is the wait for a state that #977 removes elsewhere, and it fails on a loaded machine in the same way.
- **`github-answers.test.ts:88`.** `while (asked.length === 0) await Promise.resolve();` is a wait for a state with no bound. A regression would hang the case until the case limit, not fail with what the case waited for.
- **`machine-turns.test.ts:42-45`.** This file defines a local `within(settles, ms)`, which is the per-file copy of H3's `within` that *Scope* item 6 removes.
- **`daemon-control.test.ts:35`.** `turn` yields one timer turn. This is the same shape as phase 5's kept `ticks`, so it is no finding.

The plan's phase rows gave *Scope* item 6 to the layers `process`, `pty` and `app`. Of the `logic` files, they gave it only `session-log.test.ts`, which the orchestrator took into phase 5 because "item 6 says every wait" (`frame/plan.md` *Judgments of the run*, first fold of phase 5). No phase took the rest. The design's *Out* list also names "the layer `logic`", but gives the slowed run as the reason ("a stall of its process slows every act alike"). Row A7 is not limited by layer.

Phase 5's census covered only the files of `process` and `pty`, plus `session-log.test.ts`. Phase 6's census covered only the built-app files. So no phase record lists these sites, and the proofer cannot check A7 against those lists, as A7's "Verified by" cell expects.

The fix: move each site to `waits.ts`. Where the case waits for events, use `until` on the events. Where the case reads that nothing more came, keep a `pause`, with the comment and its reason.

```ts
// fake-adapter.test.ts:237-239, a wait for the request it reports
import { pause, until } from "./waits.ts";
...
    await until(() => (events.length > 0 ? true : undefined), "the run's report of the request it waits on");
    expect(events).toEqual([{ type: "permission", id: "ask-1", ...SHELL }]);
    // An id it does not wait on is ignored.
    started.answer("ask-7", { allow: true });
    // A wait that measures time on purpose: the span in which an ignored answer would have let the run go on.
    await pause(50, "the span in which an ignored answer would report the run going on");
    expect(events).toHaveLength(1);

// github-answers.test.ts:88
    await until(() => (asked.length > 0 ? true : undefined), "the one question the two answers share");

// machine-turns.test.ts: remove the local `within` and call `waits.ts#within`, whose bound and poll the case gives
import { within } from "./waits.ts";
...
    expect((await within(() => (settled ? true : undefined), { ms: 100 })) === true).toBe(false);
```

The last snippet assumes that the case tracks `settled` with `calmed.then(() => (settled = true))`, because `waits.ts#within` polls a read and does not race a promise. `settled` is not a name in the tree. Each of the twelve sites of `fake-adapter.test.ts` takes `until` or a commented `pause`, by what its case reads after it. Phase 5's record, or a new phase's, then lists them for A7.

```iadd
verdict: fixed e94f1df0
location: `apps/desktop/test/fake-adapter.test.ts`, `apps/desktop/test/github-answers.test.ts`, `apps/desktop/test/machine-turns.test.ts`, `apps/desktop/vitest.config.mts`, `apps/desktop/test/session-log.test.ts`, `apps/desktop/test/waits.test.ts`, `apps/desktop/test/waits.ts`, `apps/desktop/scripts/state-bound.mjs`, `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/changelog.md`, `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/gaps.md`
answer: Built to the fold at `d02949a4` (*Scope* item 6, G18, A5, A7, H3) in `850843ab`, with `e94f1df0` correcting one case of it; `95193667` and `cc74dd92` repair the changelog's bullet, the closing memo and the comments that named three layers. The waits, old line to what each became, by what its case reads next. `fake-adapter.test.ts`: `:164` 20 ms → `pause(20, "the span in which a session that started would report")` (`:166`); `:185` 150 ms → `until(events.length > 0, "the run's first piece")` (`:188`); `:191` `setTimeout 0` stays, one turn of the loop, the shape phase 5 kept (`:194`); `:193` 300 ms → `pause(300, "the span in which the stopped run's second piece would come")` (`:197`); `:238` 100 ms → `until` on the run's report of the request it waits on (`:242`); `:242` 50 ms → `pause(50, "the span in which a run that went on would report")` (`:247`); `:247` 100 ms → `until` on the run's exit (`:252`); `:287` 50 ms → `until` on the report of the request (`:292`); `:290` 100 ms → `pause(100, …)` (`:296`); `:320` 60 ms → `until(order.length >= 3, "the work begun")` (`:326`); `:329` the work's own 20 ms timer → the work awaits `until` on the run it stops (`:339`); `:332` 60 ms → `until(worked, "the work that stopped its run")` and then `pause(60, …)` for the span in which nothing more may come (`:344`, `:346`). Each `pause` carries the comment that opens "A wait that measures time on purpose:". `github-answers.test.ts:88` → `until` on the call of the key the two requests share (`:89`). `machine-turns.test.ts:42-45`: the file's own `within` went; the case calls `waits.ts#within` over `settledOf(promise)`, a read that gives true once the promise settled, and each bound stays the case's fact, a span measured against the calm wait of 300 ms. The `logic` project takes `testTimeout: CASE_MS`, and `session-log.test.ts`'s `{ timeout: CASE_MS }` went. Census method: a walk of the TypeScript compiler's syntax tree over every file `filesByLayer('.').logic` lists (110) and the test modules they import, followed through (12 more, 122 files read), listing every timer name, `Promise.race`, `Atomics.wait`, `await Promise.resolve()`, every loop whose body awaits, every call and declaration of `until`, `within` and `pause`, and every import of `timers/promises`; a second walk listed every limit argument of `it`, `describe` and the hooks and every `testTimeout` and `hookTimeout` key (scratch `fix-1b/test_tmp_logic_census.mjs`, `fix-1b/test_tmp_logic_limits.mjs`). Before the fix it found no wait beyond the finding's sites but `daemon-control.test.ts:35`'s one turn, which the finding names as none; its other lines are loops over fixed lists (`clipboard`, `openers`, `machine-turns:72`, `session-log:54`), `worktree-ports:16`'s await of a server's close, and `press.test.ts`'s fake timers, none of them a wait; the one `logic` limit was `session-log.test.ts`'s. At `e94f1df0` it lists only calls of `waits.ts`, the two one-turn timers and those loops (scratch `fix-1b/logic-census-before.txt`, `fix-1b/logic-census-after.txt`, `fix-1b/logic-limits-after.txt`). The evidence's command, run again after the last fix commit, prints `daemon-control.test.ts:35` and `fake-adapter.test.ts:194`, the two one-turn timers that stand. Guards: one added, the `logic-limit.test.ts` fixture of `waits.test.ts`'s case "gives a case of every layer twice the bound as its limit", seen red before the configuration's change with `[ '5000', '60000', '60000', '60000' ]` (scratch `fix-1b/a5-logic-red.txt`). `agentic mutate` over `vitest.config.mts` (the `logic` project's `testTimeout` dropped; `CASE_MS / 2`): 2 red, 0 survived. `agentic mutate` over `src/daemon/adapters/fake.ts`, case file `fake-adapter.test.ts`: 4 red, 0 survived; the failing case of each is in scratch `fix-1b/which-fake.txt`. Over `untilCalm` of `src/daemon/machine-turns.ts`, five mutants each failed the calm wait's case once `e94f1df0` read the wait's end by the load within 100 ms; under `850843ab`'s `until` of 30 s the mutants that never calm and that read `read < 0` passed, since the wait ends at its bound of 300 ms anyway (scratch `fix-1b/which-turns.txt`, `fix-1b/which-turns-2.txt`). A mutant of `github-answers.ts` with no sharing of the call in flight failed its case at the case limit, 60005 ms, and not at `until`'s message: its `until` waits for the first call, which comes either way (scratch `fix-1b/which-gh.txt`). Runs, executed with the tree at `e94f1df0`: the five changed test files, `waits.test.ts` among them, 53 passed (scratch `fix-1b/run-changed-2.txt`); the other eight files the listing prints for `vitest.config.mts`, 71 passed (`fix-1b/run-listed.txt`); `OWLERY_BACKGROUND=1 --project app test/running-case.test.ts`, 4 passed; `pnpm run typecheck` exit 0 at `cc74dd92`. The run of every `logic` file under the new limit, and of the files the listing prints for `waits.ts` and `state-bound.mjs`, whose header comments changed, is the broad gate's, in `gaps.md` `## Not verified`.
```

### 3. Seven built-app waits name a bound of 60 to 120 s with no comment of why, which the record of phase 6 says went

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/diff-view.test.ts:265`, `apps/desktop/test/hand-git-view.test.ts:350`, `apps/desktop/test/hand-git-view.test.ts:387`, `apps/desktop/test/new-inspection-view.test.ts:154`, `apps/desktop/test/new-inspection-view.test.ts:179`, `apps/desktop/test/new-inspection-view.test.ts:211`, `apps/desktop/test/open-pull-request-way-back-view.test.ts:102`
evidence: executed `git grep -n -E 'until\(.*, (60|90|120)_000\);' -- 'apps/desktop/test/*.ts'`; read the three lines above each match
```

Why it matters: *Scope* item 6 says "A bound longer than `STATE_MS` stands only with a comment of why". The why is the time the wait was measured to take, the person's run that alone reaches the wait, or the daemon's own interval that the wait spans.

Phase 6's record claims: "The bounds above `STATE_MS` with no comment went", and "Two bounds above `STATE_MS` stay, each with a comment" (`trail/phases/phase-6.md`, the paragraph on bounds). The command above printed ten waits at `75207564`.

- The three in `memory.ts` carry the comment the item asks for.
- The other seven carry none.
  - `diff-view.test.ts:265` waits 60 s.
  - `hand-git-view.test.ts:350` and `:387` wait 60 s.
  - `new-inspection-view.test.ts:154` and `:179` wait 60 s, and `:211` waits 90 s.
  - `open-pull-request-way-back-view.test.ts:102` waits 120 s. Its comments at lines 98 and 100 say what the press starts, but not why the bound is 120 s.

Phase 6's census of literal bounds removed the `30_000`, `40_000` and `45_000` arguments, and left these values. Its own table of case limits measured these files' describes at 6.2 to 11.9 s each at full speed and slowed: `hand-git-view` at 6.2 s and 8.9 s, and `new-inspection-view` at 9.7 s and 11.9 s. So no measured time stands behind a 60 s or 90 s wait inside them.

A case that hangs at one of these waits now runs to the `app` project's case limit of 60 s (`CASE_MS`). It fails with Vitest's "Test timed out" in place of the wait's message naming what it waited for. That message is what *Scope* item 6 gives every wait a bound below the case limit for. The 90 s and 120 s waits can never reach their own bound under a limit of 60 s.

The fix: drop the bound, so the wait takes `STATE_MS`, unless a run measures the wait above it. Where a run does, add the comment that names the time, as `memory.ts:549` does.

```ts
// diff-view.test.ts:265
    await app.until(`document.querySelectorAll("#changes .diff-file").length === ${String(MANY + 1)} && document.querySelector("#changes .diff-file .cm-editor")`, "the list of 2,001 files and the first drawn");
// hand-git-view.test.ts:350 and :387, new-inspection-view.test.ts:154, :179 and :211, open-pull-request-way-back-view.test.ts:102: the same, the last argument `60_000`, `90_000` or `120_000` removed
```

The `changelog.md` sentence "a limit or a bound above them names why" becomes true with this fix. Phase 6's record is no record a later step acts on, so the fix owes it nothing.

```iadd
verdict: fixed 47446b1a
answer: The seven waits of `diff-view.test.ts`, `hand-git-view.test.ts`, `new-inspection-view.test.ts` and `open-pull-request-way-back-view.test.ts` no longer name a bound, so each takes `STATE_MS`. No run measures any of them above it: the four files alone with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 --project app --reporter=verbose` passed 23 cases, the longest case 12.5 s, and each wait stands inside one case (executed at `2024b368`, scratch `fix-1/run-app-slowed.txt`); the four passed at full speed in the pass's `test:app` batch. The evidence's command, `git grep -n -E 'until\(.*, (60|90|120)_000\);' -- 'apps/desktop/test/*.ts'`, run again after the last fix commit, prints `memory.ts:550`, `:571` and `:594` alone, each under the comment that names its measured time. The class was listed by a wider search over every test file for a numeric literal of 30 000 or more, a bound written `STATE_MS * ` or `STATE_MS + `, and a constant of 30 000 or more, filtered to calls of a wait: beyond the seven and `memory.ts` it printed the waits of `role-session.test.ts`, whose comments at `:211`, `:295`, `:490` and `:551` name the person's run, the cases of `waits.test.ts` and `chain-run.test.ts` whose fact is the bound, and the commented `STATE_MS + 10_000` of `work-item-form.test.ts:787`; it reads spellings and is a sample. No guard was added for this finding, since dropping a bound adds no behaviour; row A7 stays the proofer's read.
```

### 4. The launcher runs every file of the suite where its words hold an option with a separate value and no file

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/scripts/test-in-electron.mjs:128-133`, `apps/desktop/test/launcher-list.test.ts:86-95`
evidence: executed `node test_tmp_launcher.mjs apps/desktop/scripts/test-in-electron.mjs` in the scratch folder's `round-1/`, and `node --input-type=module -e "import { parseCLI } from 'vitest/node'; ..."` in `apps/desktop`
```

Why it matters: Row A14 says: "Given the launcher's words with no test file and no `--all`, when it starts, then it runs no vitest, takes no turn, prints one line that says the list of files was empty and names `--all`, and exits 1".

`launcherWords` counts as a file any word that does not start with `-` and does not follow `--project`. So the value of any other option that takes its value as a separate word counts as a file. The probe gave these results:

- `["-t", "Scope item 10"]` returns the words.
- `["--reporter", "verbose"]` returns the words.
- `["--project", "app", "-t", "A23"]` returns the words.
- `["--bail", "1"]` returns the words.
- `[]` returns `null`, and `["--reporter=verbose"]` returns `null`.

Vitest's own parser reads `filter: []` for each of the first four. So `node scripts/test-in-electron.mjs -t "<case name>"` collects and loads every file of every project in Electron, and holds the machine's turn while it does. That is the run #932 names: "about 394 s (288 files)". An agent that narrows to one case by name, with no file, types exactly this.

The plan leaves "How the launcher tells a file among its words from its other words" to the build, and says that "row A14 holds the result". The result does not hold for these words. `launcher-list.test.ts:86-95` tries only `[]`, `["--project", "app"]` and words whose options carry `=`, so no case can fail on it.

The fix: ask Vitest's own parser for the files, rather than guessing from the words. Where the parser refuses the words, let the launcher go on, so that Vitest reports them.

```js
import { parseCLI } from "vitest/node";

export function launcherWords(/** @type {readonly string[]} */ words) {
  const given = words.filter((word) => word !== ALL);
  if (given.length < words.length) return given;
  let filter;
  try {
    // Vitest's parser tells the files from the options' values, `-t <name>` and `--reporter <name>` among them.
    ({ filter } = parseCLI(["vitest", "run", ...given]));
  } catch {
    // Words Vitest refuses are its own to say, so the launcher hands them on.
    return given;
  }
  return filter.length > 0 ? given : null;
}
```

The fix adds `["-t", "a case"]`, `["--reporter", "verbose"]` and `["--project", "app", "-t", "a case"]` to the list of words in the case at `launcher-list.test.ts:88`. The precondition: the launcher runs under the Node of `apps/desktop`, where `vitest/node` resolves. The launcher's own start of `node_modules/vitest/vitest.mjs` already relies on that.

```iadd
verdict: fixed 2024b368
answer: `launcherWords` takes as the test files the filters Vitest's `parseCLI` gives for its words, hands on the words that reader refuses, and loads the reader only after its check of `--all`, since `suite-turn.test.ts` runs a copy of the launcher with `--all` in a tree that holds no vitest and failed while the import stood at the module's top (`0439e2d3`, `2024b368`). The replaced lines decided: `--all` among the words, kept, held by the rows with `--all` of the case at `launcher-list.test.ts:100`; no word, kept, held by `[]` at `:89`; a bare word as a file, kept, held by `["test/layers.test.ts"]`; the word after `--project` as no file, kept, held by `["--project", "app"]`; an option with `=` as no file, kept, held by `["--project=pty", "--shard=1/3", "--reporter=default"]`; the value of any other option written as the next word as a file, the defect, dropped. The rows `["-t", "a case"]`, `["--reporter", "verbose"]`, `["--project", "app", "-t", "a case"]` and `["--bail", "1"]` were added to the refusal's case and seen red against `374dc93a`: exit 0 where 1 was asked, failing on `["-t", "a case"]` (scratch `fix-1/f4-red.txt`). Two rows were added to the case of the words handed on, both green before the change: `["-t", "a case", "test/layers.test.ts"]` and `["--silent", "test/layers.test.ts"]`, which `parseCLI` refuses. `agentic mutate` over `test-in-electron.mjs`, cases `launcher-list.test.ts`: the `catch` giving `null`, the comparison `filter.length >= 0`, and the replaced reading put back each went red, none survived (scratch `fix-1/mutate-launcher.txt`, which gives the verdicts and not the failing lines). `suite-turn.mjs#heavyRun` reads the same words its own way and takes the turn for any option without `=`, which errs toward the turn and runs no file, so it is no instance of this defect and stands. `--help` among words with no file now prints Vitest's help, from `parseCLI`, before the launcher's line of the empty list. `trail/phases/phase-1.md` says the launcher reads its words as `heavyRun` does; HEAD reads them by `parseCLI`, and that record stays as phase 1 found it. Runs: the files the listing prints for `test-in-electron.mjs`, `suite-turn.test.ts` and `launcher-list.test.ts` among them, within the 83 of finding 1's close, passed at `2024b368`.
```

## Confirmations

What matched: the case mark of *Scope* item 5 marks the body Vitest really runs. `running-case.ts` wraps `getFn(task)`, which is Vitest's own function with its limit already applied, so the `finally` sets `ended` when Vitest ends the case at its limit. `waits.ts#polled` reads `runningCase()` once and stops once that case has ended (read: `apps/desktop/test/running-case.ts`, `apps/desktop/test/waits.ts`).

What matched: `apps/desktop/scripts/state-bound.mjs` holds `STATE_MS` of 30 s and `CASE_MS` of 60 s. `apps/desktop/vitest.config.mts` gives `testTimeout: CASE_MS` to `process`, `pty` and `app`, `running-case.ts` to all four projects, and `slowed-process.ts` to `process` and `pty` (read). The Removes coordinates `WAIT_MS`, the `until` export of `chain-run.ts` and the `STATE_MS` of `built-app.ts` stand nowhere in `apps/desktop/test/` (executed: `git grep` on each name).

What matched: `slowed-process.ts` takes `setTimeout` when the module loads, before any case fakes the clock. It blocks with `Atomics.wait`, so a case under fake timers is still slowed by real time, as H1 states (read).

What matched: `scripts/gate-slowed.mjs` runs the `process` and `pty` files through `test`, then the built-app files through `test:app`. Each run goes even where the other failed, the gate takes the first failed run's code, and the last line gives each run's seconds, as *Scope* item 4 and the changelog state (read).

What matched: `.github/workflows/check.yml` gives the step `install` `timeout-minutes: 10`. `.github/scripts/rerun-unstarted.mjs` reruns only the first attempt's jobs whose step `install` concluded `failure`, as H8 states (read).

What matched: `apps/desktop/src/renderer/press.ts#holdDraws` now ends the hold at the release, a cancel, a move with the button up, or `BLUR_HOLD_MS` after a blur, as *Scope* item 14 and A23 state (read). The press at a point of H7 in `built-app-presses.ts` listens to the seven types, keeps a press that landed elsewhere, and sends it again through `until` (read).

What matched: `tests-reading.mjs` names every built-app file for a path that the bundle's entries reach, names every file of a project for one of its setup files, and says on stderr a given path that names no file, as H6 and A25 state (read).

What matched: the built-app harness runs the start and the stop outside the case's mark (`outsideTheCase`). `DebugSession.call`, `until`, `click`, `key`, `type` and `pages` refuse an ended case's calls, as H4 and A21 state (read: `scratch round-1/built-app.diff`).

One subject: `apps/desktop/test/chain-command-stages.test.ts` stands two lines past its guide, and still holds the chain command's subcommands of the stages, which its header names, in one `describe`.

One subject: `apps/desktop/test/chain-pull-request.test.ts` grew by #705's case, which belongs to the merge watch's pull request stage, the one subject its header names.

One subject: `apps/desktop/test/fixtures/rerun-unstarted/github.json` holds GitHub's answers for the one script `rerun-unstarted.mjs`, as `bodies` and `notFound`. It is data for one subject, grown by the runs of the install's rerun.

One subject: `apps/desktop/test/role-session.test.ts` stands one line past its guide, and still holds the role sessions of the person's own `claude`, which its one `describe` runs.

These cases or comments claim more than they pin, but they hold no fact the frame states, so this round opens no finding for them. The type `Wait<T>` in `apps/desktop/test/waits.ts` says its bound is used "where it is longer than `STATE_MS`", but `until` takes any bound its caller names.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the target, at full speed and slowed. The round ran no test file. The build's label `unverified` is honest: the phase records and the rows of `gaps.md` *Not verified* name the narrow runs each phase took, and leave the whole run to the broad gate. | `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/gaps.md` | the orchestrator, by its runs on the real path and then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| Finding 1 on the real path. The span was read in the code, and no run made it happen. | `apps/desktop/src/daemon/daemon-pull-request.ts:489` | the fix pass, by the case its fix adds, seen red against `75207564` |
| The hosted runs of rows A13, A17 and A18, and the hosted failures of the flaky built-app files. These include `slowed-page.test.ts` (#998), and #879's case of `pane-links.test.ts`, which the frame keeps open. | `frame/questions.md` Q1 and Q2 | the orchestrator, from the draft pull request's `check` jobs; a person for Q2 |
| The runs only a person's login or a person's script takes: `role-session.test.ts`, `pane-session.test.ts`, `memory.ts` and `launch.ts`. | `gaps.md` *Not verified*, phase 6, 9 and 10 rows | a person, with the scripts those rows name |
| The test files of the diff beyond the sample this record names. Each phase's record lists them, and no round read them whole. | `apps/desktop/test/` | the next round, where a fix pass changes one of them |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_launcher.mjs apps/desktop/scripts/test-in-electron.mjs`, in the scratch folder's `round-1/`, with the full path to the launcher | `[]` and `["--reporter=verbose"]` gave `null`. `["--reporter","verbose"]`, `["-t","Scope item 10"]`, `["--project","app","-t","A23"]`, `["--bail","1"]` and `["test/press.test.ts"]` each gave its words back. Exit 0. |
| `node --input-type=module -e "import { parseCLI } from 'vitest/node'; ..."` in `apps/desktop`, over `-t A23`, `--reporter verbose`, `--project app`, `--project app test/x.test.ts` and `--bail 1` | `filter` was `[]` for each, except `["test/x.test.ts"]` for the one that names a file. `--silent test/x.test.ts` threw `Unexpected value "--silent=test/x.test.ts"`. |
| `for f in $(git grep -l -E '^// layer: logic' -- 'apps/desktop/test/*.ts'); do git grep -n -E '...' -- "$f"; done`, with the pattern on finding 2's `evidence:` line | 15 lines: `daemon-control.test.ts:35`, twelve lines of `fake-adapter.test.ts`, `github-answers.test.ts:88` and `machine-turns.test.ts:44`. This is a probe over the `logic` files for these spellings of a wait, not a proof that no other wait stands there. |
| `git grep -n -E 'until\(.*, (60\|90\|120)_000\);' -- 'apps/desktop/test/*.ts'` | 10 lines: three in `memory.ts`, which carry the comment, and the seven of finding 3. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | Exit 0. It named `chain-command-stages.test.ts` (927 lines against 925), `chain-pull-request.test.ts` (899 against 846), `fixtures/rerun-unstarted/github.json` (808 against 202) and `role-session.test.ts` (871 against 870). |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root . --worktree`, with the plugin's copy of the script, before this record was written | Exit 0. It printed no gate record and no inspection, both still to come, and no line for the `File length` key or for a test pin of `frame/design.md`. |
