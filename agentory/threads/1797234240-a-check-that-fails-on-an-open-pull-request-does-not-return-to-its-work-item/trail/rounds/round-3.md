# Review round 3: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

```iadd
target: bdaa964dd, fixes 68b40d8b4..bdaa964dd
```

This is a verifying round. It read round 2's record first, then issue #70 with `gh issue view 70` and `routing.md`, then the diff `68b40d8b4..bdaa964dd` with the code it calls, after a fetch of `origin`. It reached its stage 1 answers before it opened the frame, the closing memo, the changelog and the phase records. The range holds no merge of the base. The base now holds #73's squash, which the branch has not merged, so this round reviewed no merge.

Carried from rounds 1 and 2 and not established again: where the subsystems live (the watch and the reads of outputs in `daemon-pull-request.ts`, the judgment of events in `check-failures.ts`, the process runner in `github.ts`), and the `check:` lines of the rules of `docs/architecture.md` the work touches. The fix pass's mutation runs and its `agentic red` runs are read as claims from the close blocks of round 2's findings 1 and 2. The probes ran in a clone of the branch at the target, made in the round's scratch directory with `git clone --no-local`, with the worktree's `node_modules` folders copied in. `<clone>` below is that clone's path. The probe file `test/test_tmp_round3.test.ts` is a copy of `test/daemon-pull-request.test.ts` with the probe cases added, so they use the file's own helpers.

## Findings

### 1. A read of the watch whose call of `gh` spans the store of an output's read is thrown away, and the pull request is read again at once

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:403-405`, `apps/desktop/src/daemon/daemon-pull-request.ts:355-378`, `apps/desktop/src/daemon/daemon-pull-request.ts:675`, `apps/desktop/test/daemon-pull-request.test.ts:462`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts -t "PROBE-B"` and `-t "PROBE-C"` in `<clone>/apps/desktop` at the target, and `-t "PROBE-B"` with the guard at line 403 compared by the pull request's address (`## Probes`, rows 2 to 4); read `apps/desktop/src/daemon/daemon-pull-request.ts:383-408`, `apps/desktop/src/daemon/daemon-pull-request.ts:325-347`, `apps/desktop/src/daemon/daemon-pull-request.ts:659-676`, `apps/desktop/src/daemon/check-failures.ts:65-69`
```

The unit is `PullRequestSubject.readPullRequest`, with the store a read of an output makes in `readOutput`. No earlier finding named either unit, so this is new work of phase 2 and takes no `regression:` or `reopens:` line.

Why it matters: row P8 of `frame/design.md` promises one `gh pr view` of a followed pull request at most once each 30 seconds while its checks run, and once each 5 minutes otherwise, a hello and a refresh excepted. `readPullRequest` stores nothing where the stored pull request is no longer the object it read from (line 403, `held.item.pullRequest === before`). That guard stood at the base for a stage or a press that replaces the pull request. Phase 2 added a second writer: `readOutput` stores the pull request with one event's output changed (line 675, through `check-failures.ts#withOutput`), which makes a new object. So a read of the watch whose call of `gh` is under way when an output's read stores is thrown away at line 403. It returns before line 405 sets the next due time. The due time stays in the past, so `scheduleWatch` starts another turn at once, and that turn calls `gh pr view` again. The probe of row 2 had one failed check whose output's read took a second, and a hello whose read of the pull request took two seconds. It counted three `gh pr view` calls in five seconds where P8 allows two: the read at the start and the hello's. The control of row 3, the same hello once the output's read had ended, counted two. Row 4, the probe of row 2 with the guard compared by address, counted two. So the extra call comes from the guard and the output's store.

The reads of outputs make this frequent. With the bound of four, the outputs of one pull request's 50 events are stored one after another over minutes, while its checks may still run and the watch reads it every 30 seconds. Each read of the watch that overlaps a store is repeated at once, and the repeat can overlap the next store. The read thrown away also holds the latest state of the checks, a pass that would clear an event among them, which then waits for the repeat. Round 1 read the guard and confirmed that neither write loses the other's (`trail/rounds/round-1.md:123`). That stands, but it did not follow the due time.

No case holds this. The daemon cases of P8 count calls in runs where no read of the watch overlaps an output's store.

The fix below keeps the guard for every store but an output's. Where the stored pull request differs from the one the read began from only in its events, the read takes each output a read of an output gave and stores. The paste-ready fix replaces a decision, so here is what the replaced line handles, each kept: a work item that left the watch (it is not in `watched()`); a pull request a stage or a press replaced (it differs in more than its events, as in its number, address or pushed commit); a daemon that closed; and a pull request an output's read stored meanwhile, which the line threw away and which is now stored with the read. An event the read clears is not carried, since only the read's own events are mapped, and `settleFailures` then removes its text. An output owed by the read's judgment against the older events is skipped by `readOutputs`, whose check at a read's start finds it no longer `unread`. The fix uses only names the file already imports. It reaches no OS boundary. The changed sentence of the docstring of `readPullRequest` is the one other statement of the guard in the code. `git grep -n -F "pullRequest === before" bdaa964dd -- apps docs` prints line 403 alone. That search is a sample of the fact's words.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, in readPullRequest, in place of line 403
    const current = this.watched().find((held) => held.item.id === item.id)?.item.pullRequest;
    // A read of an output stores the pull request with that event's output alone changed (`readOutput`). The read takes each output given meanwhile and stores. Any other store, a stage's or a press's, replaced the pull request, and the read stores nothing.
    const outputsOnly = current != null && current !== before && JSON.stringify(withFailures(current, [])) === JSON.stringify(withFailures(before, []));
    if (this.closed || current == null || (current !== before && !outputsOnly)) return false;
    if (outputsOnly) {
      const given = (event: FailedCheck) => current.failedChecks?.find((each) => sameEvent(each, event) && each.output !== "unread")?.output;
      read = withFailures(read, (read.failedChecks ?? []).map((event) => ({ ...event, output: given(event) ?? event.output })));
    }

// in its docstring, in place of "A work item that left the watch while `gh` was asked, or whose pull request the stage replaced, keeps what it holds.":
   * A work item that left the watch while `gh` was asked, or whose pull
   * request a stage or a press replaced, keeps what it holds. Where a read of
   * an output stored meanwhile, the read keeps each output it gave and stores.

// apps/desktop/test/daemon-pull-request.test.ts, before "reads no output whose event a later read cleared while it waited behind the bound"
  it("stores a read of the pull request whose call of gh spans the store of an output's read, and reads the pull request no sooner again (P8)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer }) => {
      answer(failedChecks(1));
      gh.answer("checks", { out: '{"total_count":0,"check_runs":[]}', seconds: 1 });
    });
    await until(() => (checksCalls(w.gh).length === 1 ? true : undefined), "the read of the output under way");
    // The hello's read takes two seconds, so the output's store lands while gh is asked.
    w.answer(failedChecks(1), {}, 2);
    const c = await client(w.url);
    await c.message("ready");
    await until(() => (w.inStore()?.failedChecks?.every(({ output }) => output === "none") === true ? true : undefined), "the output read");
    // A wait that measures time on purpose: the hello's read ends within it, and a read that stored nothing would be followed at once by another.
    await pause(3000, "the hello's read and any read after it");
    expect(w.gh.calls().filter(([group]) => group === "pr")).toHaveLength(2);
    expect(w.inStore()?.failedChecks?.map(({ output }) => output)).toEqual(["none"]);
  });
```

The case is the probe of row 2 in the file's own helpers. It failed at the target with `expected 3 to be 2`. With the fix applied in the clone it passed, and so did the other cases of the copied file (row 5). The fix pass owes the other paths into the guard as well: a timer's turn while the checks run, which repeats the same way, and a read whose call of `gh` failed, whose `read` is the older pull request with a `failure` and which the fix also stores with the outputs given.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `owedOutputs` is a `Map` keyed by the work item's id and the event's file name (`apps/desktop/src/daemon/daemon-pull-request.ts:141`, `:600`). An output owed again while it waits keeps its first place, because a `Map`'s `set` of a key it holds keeps the key's order, and takes the newer event and clock. `readOutputs` takes each entry out of the map and starts a read only where the event stands `unread` in the stored pull request and no read of the key is under way (`:620-624`). Executed: round 2's probe of row 2, written again from its `## Probes` row (row 1 below). With reads that succeed, eight failed checks and two hellos while four reads ran, it counted 8 reads of check runs, where round 2 counted 15. Read for the class the close lists. (1) An output owed again by a hello: the case at `test/daemon-pull-request.test.ts:423`. (2) A failed read tried again at once: the same case, whose reads fail. The pass declined a second case with reads that succeed. That decline holds: the map's one entry for each key is what both cases hold, and row 1 shows the succeeding reads give the same count. (3) An event cleared while its output waited: the case at `:462`, which holds the check at a read's start. (4) An output its own read gave while a later read owed it: the case at `:448`. (5) A work item deleted or its id given to a new one. The pass declined a case, and that decline holds as well. `daemon-work-items.ts:457-458` drops the kept texts and removes the work item from the store in one synchronous run, and a creation drops them for a new work item that stores no pull request (`daemon-creation.ts:215-221`). So `readOutput` found no address for either at round 2's target and asked `gh` nothing. One path the close does not name was read and holds. An output whose read is under way can be owed again where its noted try is a rest wait old, and its entry then waits while the four places are full, and starts once its own read fails. That entry was owed by `check-failures.ts#failuresAfter`'s rule, a try a rest wait or longer ago (`check-failures.ts:51-55`), so P6 holds for it.

```iadd
confirms: round-2#2
```
What holds: the mutant that takes out the loop is not equivalent, as the close grants. The case at `apps/desktop/test/pull-request.test.ts:200` streams `MAX_STRING_LENGTH` and 1 MiB more through `runProcess` with `keepEnd`, then `END`, and reads that the call ended with the last `PRINTED_CHARS` characters. Read: without the loop at `apps/desktop/src/daemon/github.ts:158-162`, the join at `:199` meets more than the longest string and throws inside the `close` handler after `settled` is set, so the call never resolves and the case times out. The close's mutation claim says the same, and its replaced text is the loop. Executed: round 2's `evidence:` line, run again under Electron's Node, printed `24.22.3 536870888` (row 6). The pass built no `KeptEnd` and cited `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*. Round 2's snippet was one way to the fix, and the case through `runProcess` holds the loop without a new unit. Every path the close lists into and out of `runProcess` has the case it names: `test/pull-request.test.ts:139`, `:161`, `:180`, `:200`, and the two new cases at `:212` and `:219`. The case at `:200` has a name that claims more than it pins: it says the call holds no more than the bound and a piece, and a loop that held hundreds of megabytes below the longest string would pass it. That gap leaves the code as the frame says, and this round opens no finding on it.

What matched: whether the fixes do what the issue asks, executed and read. Each output of a failed check is read once while it waits behind the bound, whatever reads of the pull request owe it again (row 1). The third *Done when* item, the failing output, and P8's reads of H3 "once, and again only as P6 states", need this. A log kept from its end still ends its call with its last characters past the runtime's longest string.

What matched: whether what worked before still works, read. The fix diff changes `settleFailures`, `readOutputs` and their comments, and adds cases. The bound of four, the close's guard and the try at the clock an output was judged owed at stand as at round 2's target. Finding 1 above stands outside the fix diff, in a unit of phase 2.

What matched: the seams the fix diff touches, read. They are the key `settleFailures` sets and `readOutputs` takes, and `readOutputs`' check against the stored pull request. The close of round 2's finding 1 names a break of each: the key made one per read by adding the clock, red at `test/daemon-pull-request.test.ts:329`; and the check at a read's start taken out, red at `:459`. In each the replaced text is the seam. No break was run again.

The new cases of the fix diff, read against their groups. In `test/daemon-pull-request.test.ts`, the cases at `:423`, `:448` and `:462` each hold a path of the bound that the cases at `:320` and `:413` do not: `:320` holds a read under way and a clear while `gh` is asked, and `:413` reads a pull request at rest that owes nothing again. In `test/pull-request.test.ts`, the cases at `:212` and `:219` are the only cases of `runProcess`'s `error` event and of its grace after `exit`. `test/gate.test.ts:104` and `:112` hold the same two paths for `gate.ts#startGate`, a different runner.

One subject: `apps/desktop/src/daemon/github.ts` it still holds the person's `gh` calls, its push and the process runner they share, and the fix range does not change it.

One subject: `apps/desktop/src/renderer/index.html` it still holds the window's page and its styles, and the fix range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` it still holds the window's root and its table of the daemon's messages, and the fix range does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` it still holds the screenshot run's table of views, and the fix range does not change it. It stands at 1,000 lines, the limit, as the correction row of 2026-12-15 on G10 states.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, each judged. They are the four lines round 2 judged, and the fix range changes none of their files:

- `paired` `apps/desktop/test/check-output.test.ts:112`, with cases of `appearance.test.ts`, `view-stage.test.ts`, `view-summary.test.ts` and `view-tab-strip.test.ts`: the case stands. It is the case of `lastChars`. Its body matches the others in shape alone, and it alone holds the bound and the drop of a lone half of a character.
- `unreached` `apps/desktop/test/chain-run.ts:145` `GH_CALLS`: it stands. The export stood at the base, and the file's own `callKind` and stand-in read it.
- `unreached` `apps/desktop/test/screenshots-check.ts:35` `CHECK_FAILED_TEXT`: it stands. The view's wait for the failure's text reads it in its own file, and only its `export` reaches nothing.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. The export stood at the base, and the file's own list of shots reads it.

The chain the orchestrator named, round-1#2 then round-2#2, ends at its second finding: this round confirms round-2#2 and opens no finding in `github.ts#runProcess`. Finding 1 starts no chain on an earlier finding, so it carries no `recurs:` line.

The suite stands `unverified` for this round, and the orchestrator answers it. The round ran its probes and no suite. Finding 1 is open. Once a fix pass closes it and a round confirms the close, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| How long one read of a failure's output takes against GitHub, carried from round 2's row. It decides how many outputs four reads at once finish within one 5-minute wait, and how often a read of the watch overlaps an output's store (finding 1). No run measured it. | `apps/desktop/src/daemon/daemon-pull-request.ts:617-640` | the orchestrator, in the run on the real path that `frame/plan.md` phase 3's *Verified by* cell names |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop` at the target, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts -t PROBE`, with `PROBE-A` written again from round 2's row 2: eight checks failed, each read of check runs answering after one second with none, and two clients connected one after the other once four reads had started, each waited for until its read of the pull request | `PROBE-A` passed. 8 reads of check runs, each output once, and 3 `gh pr view` calls. In the same run `PROBE-B` failed, as row 2 states. |
| `PROBE-B` in the same file: one check failed, its output's read answering after one second; once that read began, the view's answer set to take two seconds, and a client connected; then the store waited on for the output `none` and a pause of five seconds | Failed with `expected 3 to be 2`: three `gh pr view` calls, the read at the start, the hello's and one more at once after it. Run twice, the same count each time. |
| `PROBE-C` in the same file, `-t "PROBE-C"`: the hello of row 2 made once the output's read had ended | Passed: two `gh pr view` calls. |
| `PROBE-B` with line 403 of `src/daemon/daemon-pull-request.ts` changed through the `Edit` tool to compare `held.item.pullRequest?.url === before.url`, and restored with `git checkout --` in the clone after the run | Passed: two `gh pr view` calls. |
| The fix of finding 1 applied in the clone through the `Edit` tool. First `-t "PROBE-B\|reads no output\|reads each output once\|reads every output\|starts no second read\|leaves an event unread\|outputs at once\|keeps an event's time\|stores a check failed"`, then every case of the copied file but `PROBE-A` and `PROBE-C`. The file was restored with `git checkout --` in the clone afterwards, and `git status --porcelain` there listed the probe file alone. | Both runs exited 0. `PROBE-B` read two `gh pr view` calls and the output `none`. The second run passed 27 cases. |
| `ELECTRON_RUN_AS_NODE=1 ./node_modules/.bin/electron -e 'console.log(process.versions.node, require("buffer").constants.MAX_STRING_LENGTH)'` in `apps/desktop` of the worktree, round 2's finding 2's `evidence:` line run again | Printed `24.22.3 536870888`. |
