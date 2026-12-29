# Review round 3: 1798364828-a-pull-request-says-what-moves-it

```aicd
target: 6c63566f605bbad132dc029fd021747d6da53ca9, fixes 28ee038e4..6c63566f6
```

## Findings

### 1. A case of the failed send goes red where the machine is slow, so the gate can stop on work that holds

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/watch-marks.test.ts:275`, `apps/desktop/test/watch-marks.test.ts:251`
evidence: executed `node scripts/test-in-electron.mjs test/watch-marks.test.ts`, red in one of three runs of the unchanged file; executed `node scripts/test-in-electron.mjs test/watch-marks.test.ts -t 'calls nobody at the first failure'` with the wait of line 275 cut to 1 ms; read `apps/desktop/test/chain-run.ts:59`, `docs/testing.md:90`
```

Why it matters: the person's release waits on a broad gate or an inspection that went red for nothing the work did, and someone has to read that failure and run it again. The code under the case is right.

The case "calls nobody at the first failure, is the person's from the second at the same commit" starts a second daemon, waits until the line reads `personHold` `head`, pauses 2 s and then reads what the hold said. The line comes from the newest `ready` or `inbox` message, so the wait ends at once on the hold the store kept, in `ready`. `said` reads `inbox` messages alone. Where the second daemon sends no `inbox` within the 2 s, `said` is empty and line 276 fails with "expected [] to deeply equal [ 'head' ]". That came in one run of the whole file while the machine ran other suites, with 30 cases passed and nothing changed in the file or the source. With the pause cut to 1 ms the same line fails the same way.

`docs/testing.md` *Waits* has a case wait on a state it can read. The number of refused pushes is such a state. With the snippet the five cases of "a send that fails" pass, and so does the typecheck. The case still goes red where the second daemon forgets the stored failure (`apps/desktop/src/daemon/unsent-marks.ts:63` broken), with "expected [ 'head', undefined ]". The case is of phase 2, and rounds 1 and 2 ran it green.

```ts
// apps/desktop/test/watch-marks.test.ts:28
import { until } from "./waits";

// :249, the comment and the condition of `said`
/** What the hold said, in the lists of the window, its first ones (`ready`) among them, in their order, each run of one once. */
  const holds = c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? /* the rest as it stands */

// :259, in place of the line that writes the hook
    const tried = join(w.bare, "tried");
    standIn(refuses, `echo refused >> '${tried}'; echo 'the remote is read-only' >&2; exit 1`);
    /** How many pushes the remote refused. */
    const tries = (): number => readFileSync(tried, "utf8").split("\n").length - 1;

// :273 to :275
    // The next daemon's first try fails as well, and the hold stays the person's: its third try comes once the lists of the first two could be sent.
    const from = tries();
    await until(() => (tries() >= from + 3 ? true : undefined), "three more tries");
```

```aicd
verdict: fixed dfc9f8bdb
answer: As the round gives it: `said` reads the first lists too, and the case waits for three more refused pushes in place of 2 s. Executed: `test/watch-marks.test.ts` whole, twice, 31 passed each. The row of `frame/design.md` *Cases left out* that the nit names says what the base now does. The first of the two limits the round left is held too: the case of the look that finds the pull request reads that `sent` was told, and fails with that call of `adopt` taken out. The other, `sent` called before `waits.read`, costs a daemon with no window one read and is left as it is. Cases that drive another program: in "calls nobody at the first failure", the read of what the hold said stands on the third refused push of the second daemon, which the remote's own hook counts.
location: `apps/desktop/test/watch-marks.test.ts`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `apps/desktop/src/daemon/pull-request-follow.ts:225` gives a pull request that is merged or closed by the end of the push as GitHub gives it, with no hold and no failed rewrite. The two cases, a merge and a close, pass, and both fail with the line taken out. With no window connected, the daemon ends as an idle one after such a push, so the send that was told to `WatchWaits` keeps nothing for a pull request that is open no more.

What matched: the merge lost no line of either side in `apps/desktop/src/daemon/daemon-pull-request.ts`. The lines each parent changed since the merge base were compared with the lines the merge changed against the other parent. They differ in the places the commit names alone: the comment of `readPullRequest`, the two waits given to `waitAfter`, the comment of `adopt` and the two calls of `sent`. `branchHead`, `commitNamed` and `follows` left the file with the work of phase 2 and have no use there, and the typecheck passes.

What matched: the next read comes soon after a send and also while a check runs beside a failed one, at `apps/desktop/src/daemon/daemon-pull-request.ts:464` and `:889`, so neither side's reason was dropped.

What matched: a send of marks keeps a daemon with no window. In a probe the window left right after the mark, GitHub listed no check of the new head at first, and the daemon did not ask to end. In a second one the check ran, ended, Owlery merged, and the daemon asked to end only after that. Both paths tell it, the read of a stored pull request and the look that finds one.

What matched: the push itself runs in the worktree's turn (`inFreeWorktree`), which `acts.ts` counts as a change under way, so the daemon does not end in the middle of it.

What matched: both editions of `docs/architecture.md` say one thing in the two paragraphs the merge touched. *Overall layout* names a send of marks beside the stage and the press, and the paragraph of the watch's timer keeps the base's three kinds of read and adds the one that sent marks. Each holds against `waitAfter` and `watch-waits.ts`.

What matched: the row of `gaps.md` *Not done* on the daemon that ends is true at the target: `STAY_LIMIT_MS` is six hours, and the marks count as a head the chain sent. `changelog.md` holds no sentence the merge made false.

Cases that drive another program:
- `apps/desktop/test/watch-marks.test.ts` "is told to what keeps the daemon": the mark stands on the hold of the step, shown reached by `heldByStep`; the read of the calls stands on the merge, shown reached by `merged`.
- `apps/desktop/test/watch-marks.test.ts` "holds nothing on a pull request that the person merged on GitHub while the push ran", and the same with "closed": the person's act lands in the remote's hook, so inside the push; the reads stand on the stored state, shown reached by the wait before them.
- none in `apps/desktop/test/watch-merge-cases.ts`: the stand-in's answers alone.

## Nits

| What differs | Location |
|---|---|
| The second row says that the daemon ends about a minute after the last agent, between the push and the end of the checks. In the merged tree it stays while a check runs, as `gaps.md` says | `frame/design.md` *Cases left out*, row 2 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the change pass at the target, with the lint over the whole tree. The row's label `unverified` is honest | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |
| The code that #2157 and #2158 brought in, beyond what this work calls of it | the merge's second parent | their own reviews |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/watch-marks.test.ts`, the file as it is, three runs | 31 passed, then 30 passed and 1 failed, then 31 passed. Finding 1. |
| `node scripts/test-in-electron.mjs test/test_tmp_stay.test.ts`: no window while the marks go and their check runs, for a stored pull request, one the look finds, a check that runs and ends, and a merge on GitHub during the push | Exit 0, 4 passed. No exit was asked while a check was owed, one was asked after the merge. |
| The same with `this.waits.sent(item.id)` taken out of the read, and then out of `adopt` | The daemon asked to end about 1.1 to 2.2 s after the push at a read time of 1.5 s, one read earlier, each on its own path. |
| `agentic mutate src/daemon/daemon-pull-request.ts`, over the cases "is told to what" and "comes soon again" | The call in the read taken out: red. The call in `adopt` taken out: survived. |
| `agentic mutate src/daemon/daemon-pull-request.ts`, `sent` called before `waits.read`, over the case "is told to what" | Survived. |
| `agentic mutate src/daemon/pull-request-follow.ts`, the line of round 2's finding taken out, over `test/watch-marks.test.ts` | 2 failed, 29 passed: the merged and the closed case. |
| The snippet of finding 1: its describe, and its case with `unsent-marks.ts` broken | 5 passed; red. |
| `npx tsc --noEmit` at the target, and with the snippet | Exit 0, both. |
| `node scripts/file-sizes.mjs` | Exit 0. |
| `node scripts/file-sizes-notice.mjs --grew 28ee038e4` | Two files past the guide, both grown by the base's commits and by none of this work's. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
