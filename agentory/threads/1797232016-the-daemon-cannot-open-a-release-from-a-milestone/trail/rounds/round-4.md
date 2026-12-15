# Review round 4: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

```iadd
target: fc77529c8, fixes 6ab140c00..fc77529c8
```

This is a verifying round. It read `trail/rounds/round-3.md` first, then issue #919 through `gh issue view 919`. Its range holds the merge `fc77529c8` of the base `d4d4e1a75`, which brought in #147. So the round reviewed two things, as the plugin's `skills/code-review/merge-round.md` states. The first is the branch's own commits in the range, `git log --no-merges -p 6ab140c00..fc77529c8 ^d4d4e1a75`: the fix `ed20f8430` and commits that change the work item's records alone. The second is the merge's resolution, `git show fc77529c8`. It read #147's own change, `git diff 219834f92 d4d4e1a75 -- apps/desktop/src/daemon/ pr-check/`, as the other side of the resolution. It did not review #147's change itself. It reached its view of the code before it opened the frame, the closing memo, the changelog and the phase records. `agentory/parity.json` is not declared. `<root>` below is the worktree's top, and `<scratch>` is this round's scratch directory outside the repository.

This round carried three coordinates from round 3 and did not search for them again: the test file of the dialog's built-app case (`release-dialog.test.ts`), the listing of its limits and waits (`apps/desktop/scripts/limits.mjs`), and the bound rule (`docs/testing.md:102`). Every verdict below was reached again at the target.

## Findings

### 1. The doc of the daemon's run folder lists every file the daemon keeps there except `releases.json`, which this work added

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:72`
evidence: executed `git grep -n -F "line-comments.json" -- docs apps/desktop/src` and `git grep -n -F "first twelve" -- apps docs` at the target, which print `daemon.ts:72` as the one list of the run folder's files; executed `git grep -n -F "releases.json" -- apps/desktop/src/daemon/daemon.ts`, which prints only the comment at `daemon.ts:206`; read `apps/desktop/src/daemon/releases.ts:16`, `apps/desktop/src/daemon/releases.ts:125-130`, `apps/desktop/src/daemon/daemon-releases.ts:123`
```

Why it matters: `DaemonOptions.runDir` (`daemon.ts:72`) is the one place that lists what the daemon keeps in its run folder. It also says what happens to each item when no run folder is given: "without it the first twelve are in memory alone". This work's `ReleasesSubject` keeps the releases in `releases.json` of that folder (`releases.ts:16`, `daemon-releases.ts:123`). Without a run folder, `ReleaseStore` keeps them in memory alone (`releases.ts:129`). The list names neither. The merge resolution under review changed `daemon.ts` and carried in #147's rewrite of this same line, which still omits the file. A person who resets or moves the daemon's state by this list leaves the releases behind. A later change that adds a file and counts "the first twelve" counts wrong. This omission came from phase 2, which wired the subject into `daemon.ts` (`trail/phases/phase-2.md`). It is new work. It does not join the chain round-1#1, round-2#1, round-3#1: it stands in a field's doc and not in a function, so it takes no `recurs:` line.

The searches list the statements of this fact. They are a sample, since a list of the folder's files in other words escapes them. The comment at `daemon.ts:206` already names `releases.json` and stays as it is.

```ts
// apps/desktop/src/daemon/daemon.ts:72, the doc of `runDir`: name the releases after the line comments, and count thirteen.
  /** Where the repositories and their work items are kept, in `repositories.json`, the accounts, in `accounts.json`, the last look, in `last-look.json`, the choice of when to keep the Mac awake, in `keep-awake.json`, the person's default model of each stage, in `stage-models.json`, the person's range of each stage, in `stage-ranges.json`, the caps a person set on the machine, in `limits.json`, the times the daemon first read each block of a work item's record at, in `record-times.json`, each work item's pending line comments, in `line-comments.json`, the releases a person opened, in `releases.json` (`releases.ts`), the pane records, in `panes.json` (`pane-records.ts`), the cost ledger, in `ledger.jsonl`, what each work item's newest gate printed, with what the failed run its newest failure record names printed and the notes it left, in `gate-output/`, and what each heavy command took, in `heavy-runs.jsonl`, the scratch folder of each headless session whose commands write in one, in `scratch/`, the index file of each snapshot of a pane's turn while it is written, in `snapshots/`, and the store of each work item whose folder an archive removed, in `archives/`; without it the first thirteen are in memory alone, no heavy command's run is kept, each scratch folder and each snapshot's index file is made under the system's temporary folder, and no archive removes a folder. */
```

```iadd
verdict: deferred #1107
answer: The chain round-1#1, round-2#1, round-3#1 reached its third finding at round 3, so under the repository's `CLAUDE.md` *Review* the fix passes from that round take `must` findings alone, and this `should` moves to #1107, the work that closes what this work opens and touches the same store: its comment of 2026-12-15 names the list of the run folder's files, `releases.json` and the count of thirteen.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: none of the built-app case's waits can now outlast the case limit, and the hook's limit names why it is longer. At the target, `node apps/desktop/scripts/limits.mjs` prints three lines for this file:

- `limit release-dialog.test.ts:76 120_000`, the hook;
- `limit :83 STOP_MS`, the stop after all cases;
- `wait :122 ms: 1_000`.

It prints no wait of `60_000`. The three waits that round 3 named, now at `:98`, `:118` and `:136`, name no bound, so each takes `STATE_MS`, 30 s. That is half the case limit `CASE_MS`, 60 s (`scripts/state-bound.mjs`, `vitest.config.mts:66`), as `docs/testing.md:102` asks.

The wait at `:122` keeps a shorter bound. Its comment at `:120` says that its running out is the case's result, which is the exception that rule names.

The hook's `120_000` at `:76` now has the comment at `:44`. The comment names the hook's measured time, 1.4 s and 2.9 s slowed, and the bound of the waits the hook encloses. Those are two of the reasons the rule accepts for a hook limit longer than the case limit. The config names no hook limit, so without this one Vitest's 10 s would apply, which is shorter than one wait's bound.

Round 3's finding carried a `recurs:` line, so the class owed is each path into and out of the unit. `limits.mjs` lists each limit and each wait of the file, so the listing is whole for this file. The 60 s waits and the uncommented `120_000` hooks of other built-app files stand outside the finding, as the close says.

The file passed at the target, after the merge (see `## Probes`). Executed and read.

What matched: the merge keeps what issue #919 asks. #919's wiring survives the resolution:

- The chain run takes `chainStage: this.chainStage` and `releases: this.releases` (`daemon.ts:687-688`).
- The frame stage reads the work item's release through `this.releases.releaseOf` (`daemon-chain-run.ts:475`).
- The handler table keeps `releases`.
- The daemon's close ends the releases' calls of `gh` with the other GitHub calls (`daemon.ts:847`).

`daemon-releases.test.ts`, 13 cases, and `release-dialog.test.ts`, 1 case, passed at the target. Executed.

What matched: what #147 made still works after the resolution. #147 added two things the resolution had to carry:

- **The `says` argument of `runStage`.** `ChainRunUses` (`daemon-chain-run.ts:91`) now takes the nine acts of the chain's stage as one `Pick` of `ChainStageSubject`. The run binds each act to the stage subject (`:148-156`). So `runStage` keeps its whole signature, `says` included. The failure pass (`:455`) hands `failurePassSays(owed.failure)` as `says`, and that sentence reaches the chain.
- **The `run` argument of `runGate`.** The resolution passes it on at `daemon.ts:689`.

`chain-gate-failures.test.ts`, `chain-gate.test.ts`, `daemon-gate.test.ts`, `chain-frame.test.ts` and `daemon-releases.test.ts` passed: 51 cases in 5 files. #147 changed no message of the protocol and no entry of the handler table, and the dialog's messages sit beside the gate's in that table unchanged. Executed and read.

What matched: the tests hold each seam the resolution touches. The round broke each seam once in the worktree and restored it after the run (see `## Probes`):

- **`says` dropped.** With the bind replaced by an arrow that passes seven arguments, `chain-gate-failures.test.ts:129` failed, and so did `chain-gate.test.ts:653` ("expected 'The fix pass of round 1 is running.' to be 'The fix pass of failure 1 of the check lint is running.'").
- **The release not read.** With `releaseOf` replaced by `null` in `runFrame`, `daemon-releases.test.ts:200` failed on the missing line `- The version:`.
- **`run` dropped.** With `run` not passed on in `daemon.ts`, both gate files failed in their hooks. The hook failure does not name the seam, but the typecheck also refuses that edit, since the parameter is required (`daemon-gate.ts:256`).

Executed.

What matched: the merge owes no screenshot run. #147's diff `219834f92..d4d4e1a75` touches no path of the `screenshots` entry of `Check inputs` in `agentory/config.json`. The resolution changed only `daemon.ts` and `daemon-chain-run.ts`, which that entry does not select either. Read.

What matched: #147's change of `pr-check/lib/blocks.py` reads this work item's records with no new refusal. `trail/phases/phase-2.md:78-114` holds fences inside list items, which that change now steps over. The repository's own `pr-check/skills/code-review/scripts/chain_check.py`, run over the worktree before this record, refused only that a verifying round and a new inspection are owed, as expected at this point. Executed.

What matched: the frame's *Overlap with the release* row of #147 holds after the merge. #147 merged first, and `daemon.ts` stands at 991 lines, under the limit of 1,000 (`scripts/file-sizes.mjs`). The four `from` texts of `## Rule changes` on `docs/architecture.md`, `docs/product.md`, `docs/design.md` and `docs/iadd.md` each still stand once in the merged tree (`git grep -c -F`), and #147 changed no file under `docs/`. Executed.

One subject: `apps/desktop/src/daemon/github.ts` is changed by neither the fix range nor the merge's resolution, and still holds the person's `gh` for pull requests and the runner its siblings share, with three comment lines that name the calls of `milestones.ts`.

One subject: `apps/desktop/src/renderer/index.html` is changed by neither the fix range nor the merge's resolution. It grew by the markup and styles of one more dialog on the one page the window draws.

One subject: `apps/desktop/src/renderer/renderer.ts` is changed by neither the fix range nor the merge's resolution. It grew by the wiring of one more dialog into the window's message table.

One subject: `apps/desktop/src/renderer/shared.ts` is changed by neither the fix range nor the merge's resolution. It grew by two fields of the state the window holds, `held.releases` and `held.releasesNotice`.

One subject: `apps/desktop/test/screenshots-views.ts` is changed by neither the fix range nor the merge's resolution. It grew by the import and the spread of `screenshots-release.ts` among the views of the screenshot run.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed two lines, the same two as at round 3, and this round judged each again. The case the fix changed gave no line.

- **The pair stands**: `paired view-menus.test.ts:218 / view-menus.test.ts:229`. Each case pins its own entry's label, place and description, "Shared workflows…" and "Open a release…", so the two cases hold two facts.
- **The export stands**: `unreached export screenshots.ts:12 VIEWS`. `VIEWS` was already exported at the base, at `origin/release/v0.8.0:apps/desktop/test/screenshots.ts:12`, and that file's own functions read it. This work added the member `release` and no export.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target are `unverified`. This round ran six test files and one typecheck of `apps/desktop`, and no broad gate. The worktree holds an uncommitted line in `trail/gate.md` that names a gate at `fc77529c8`. It is not this round's, and the round relied on nothing in it. | the whole range | the orchestrator, by its broad run |
| A new inspection at the target. The merge's resolution changed `daemon.ts` after the cleared commit `b38ee3293`. | `inspection.md` | the orchestrator, then the inspector |
| A1 and A5 on the real path: an opening on a repository on GitHub, and the framer and the crafter of its version's work item. | `frame/questions.md` Q4, `gaps.md` *Not verified* | the owner, after the merge by Q4's default |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/limits.mjs`, in `<root>` at the target | for `release-dialog.test.ts`: `limit :76 120_000`, `limit :83 STOP_MS`, `wait :122 ms: 1_000`; no wait of `60_000` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/daemon-chain-run.ts`, in `<root>` | exit 0, 164 files, every built-app file among them since `daemon.ts` is bundled; the round ran the files below that hold the seams |
| `node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts test/daemon-releases.test.ts test/chain-frame.test.ts test/daemon-gate.test.ts`, in `apps/desktop` at the target | `Test Files 5 passed (5)`, `Tests 51 passed (51)`, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts`, in `apps/desktop` at the target, which built `dist/` first | `Tests 1 passed (1)`, exit 0; the file took 6108 ms |
| Break A: `this.runStage = uses.chainStage.runStage.bind(uses.chainStage)` (`daemon-chain-run.ts:148`) replaced, through the `Edit` tool, by an arrow that passes seven arguments and no `says`; then `node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts` in `apps/desktop`; then restored | exit 1, `Tests 2 failed \| 26 passed (28)`, at `chain-gate-failures.test.ts:129` and at `chain-gate.test.ts:653` |
| Break B: `this.releases.releaseOf(repository.id, item.baseBranch)` (`daemon-chain-run.ts:475`) replaced by `null` through the `Edit` tool; then `node scripts/test-in-electron.mjs test/daemon-releases.test.ts` in `apps/desktop`; then restored | exit 1, `Tests 1 failed \| 12 passed (13)`, at `daemon-releases.test.ts:200` |
| Break C: the `run` argument dropped from the arrow `runGate` (`daemon.ts:689`) through the `Edit` tool; then `node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts` in `apps/desktop`; then restored | exit 1, both files `Hook timed out in 10000ms` at their `beforeAll` (`:36`), 28 cases skipped |
| `npx tsc --noEmit -p .`, in `apps/desktop` after the last restore | exit 0 |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.8.0 --root <root> --worktree`, before this record | exit 1; the refusals say that a verifying round is owed for `verdict: fixed ed20f8430` and for the merge's resolution, that the gate run is behind HEAD, and that the inspection lapsed |
| `git status --porcelain`, in `<root>` after the restores | prints only `trail/gate.md`, which was uncommitted before the round began and is not the round's |
