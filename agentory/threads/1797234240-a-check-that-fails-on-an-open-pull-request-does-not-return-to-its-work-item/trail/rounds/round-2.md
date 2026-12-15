# Review round 2: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

```iadd
target: dd80084c0, fixes e5bdda962..dd80084c0
```

This is a verifying round. It read round 1's record first, then issue #70 with `gh issue view 70`, then the diff `e5bdda962..dd80084c0` with the code it calls, after a fetch of `origin`. It reached its stage 1 answers before it opened the frame, the closing memo, the changelog and the phase records. The range holds no merge of the base. `e5bdda962` follows round 1's target `b58dc0cee` by two commits that change the work item's records alone.

Carried from round 1 and not established again: where the subsystems live (the watch in `daemon-pull-request.ts`, the look in `pull-request-find.ts`, the text of a failure in `check-output.ts`), and the `check:` lines of the two rules of `docs/architecture.md` the fixes touch. The fix pass's mutation runs and its `agentic red` runs are read as claims from finding 1's and finding 2's close blocks. The probes ran in a clone of the branch at the target, made in the round's scratch directory with `git clone --no-local`, with the worktree's `node_modules` folders copied in. `<clone>` below is that clone's path.

## Findings

### 1. An output owed again by a hello or a refresh while it waits behind the bound of four is queued twice, and read twice

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:141`, `apps/desktop/src/daemon/daemon-pull-request.ts:593-600`, `apps/desktop/src/daemon/daemon-pull-request.ts:612-636`, `apps/desktop/src/daemon/daemon-pull-request.ts:681-684`, `apps/desktop/test/daemon-pull-request.test.ts:413-418`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_requeue.test.ts` in `<clone>/apps/desktop` at the target and with `daemon-pull-request.ts` as `e5bdda962` holds it (`## Probes`, rows 2 and 3); read `apps/desktop/src/daemon/check-failures.ts:51-55`, `apps/desktop/src/daemon/daemon-pull-request.ts:579-583`, `apps/desktop/src/daemon/daemon-pull-request.ts:612-636`, `apps/desktop/src/daemon/daemon-pull-request.ts:657-672`
regression: round-1
```

The unit is `PullRequestSubject.readOutputs`, with the queue `owedOutputs` that `settleFailures` fills. The frame promises that the daemon reads each new event's text once, and again only as P6 states (`frame/design.md` row P8). The correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-15 on how many reads run at once sets at most four, in the order they were owed. Fix pass 1 (`f5825d424`) made the queue outlive the turn that filled it, but it still notes a try only when a read starts. So the defect came from the bound, which no finding named.

Why it matters: an output is owed wherever its event reads `unread` and no try is noted for it (`check-failures.ts#failuresAfter`, lines 51-55). Before the bound, every owed output started at the turn's end, so its try was noted at once, and a later read of the pull request did not owe it again within the rest wait. Now an output past the fourth waits in `owedOutputs` with no try. Each read of its pull request in that time owes it again and pushes a second entry. A client's hello and the person's refresh read each followed pull request at once (row P8). The entries left after the first copy of an output has ended start a second full read: up to three calls of `gh`, the last of them a log of up to 16 MiB. The probe of row 2 read eight failed checks, each read taking one second, with two hellos while the first four ran. It made 15 reads of check runs in place of 8: `check5`, `check6` and `check8` were read three times and `check7` twice. The same probe against `daemon-pull-request.ts` as `e5bdda962` holds it made 8 (row 3).

The same cause reaches two more paths, read and not run:

- A read of an output that fails notes its try, and a second entry queued before that read began starts at once after it. A failed read is then tried again at once, where row P6 waits 5 minutes.
- An entry whose event cleared, or whose work item's texts `dropCheckOutputs` dropped, while it waited still starts a read. `readOutput` asks `gh` before it checks whether the event still stands (lines 657-672), so the calls are made and nothing is kept. Before the bound no entry outlived its turn.

The case *reads every output a read owes, the ones past 4 as earlier reads end, and each once (P4, P8)* reads a pull request whose checks are done, so the rest wait of 60 seconds passes before a second read, and the case cannot fail on a second entry. The fix below keeps one entry for each output, keyed as `outputReads` is keyed. An output owed again keeps its place and takes the newer event and clock. Each entry whose event no longer stands leaves at the store that cleared it, and at the drop of the work item's texts. It reaches no OS boundary.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts

/** The key of an event's output among the reads owed and those under way: the work item's id and the event's file name (`check-output.ts#outputFileName`). */
const outputKey = (workItemId: number, event: FailedCheck): string => JSON.stringify([workItemId, outputFileName(event)]);

  // The outputs the turns' reads owe whose read has not started, by `outputKey`, in the order they were first owed: an output owed again while it waits keeps its place and takes the newer event and clock (`readOutputs`).
  private readonly owedOutputs = new Map<string, { workItemId: number; event: FailedCheck; clock: number }>();

  private settleFailures(workItemId: number, standing: readonly FailedCheck[], owed: OwedOutputs): void {
    this.outputs.keepOnly(workItemId, standing);
    const kept = new Set(standing.map(outputFileName));
    const tries = this.outputTries.get(workItemId);
    for (const file of tries?.keys() ?? []) if (!kept.has(file)) tries?.delete(file);
    if (tries?.size === 0) this.outputTries.delete(workItemId);
    // An output whose event no longer stands is owed no read.
    for (const [key, each] of this.owedOutputs) if (each.workItemId === workItemId && !kept.has(outputFileName(each.event))) this.owedOutputs.delete(key);
    for (const event of owed.events) this.owedOutputs.set(outputKey(workItemId, event), { workItemId, event, clock: owed.clock });
  }

  private readOutputs(): void {
    // (the comment on the bound stays)
    const atOnce = 4;
    while (!this.closed && this.outputReads.size < atOnce) {
      const next = this.owedOutputs.entries().next();
      if (next.done === true) return;
      const [key, { workItemId, event, clock }] = next.value;
      this.owedOutputs.delete(key);
      if (this.outputReads.has(key)) continue;
      // ... as at the target, with `key` as computed above
    }
  }

  dropCheckOutputs(workItemId: number): void {
    this.outputs.drop(workItemId);
    this.outputTries.delete(workItemId);
    for (const [key, each] of this.owedOutputs) if (each.workItemId === workItemId) this.owedOutputs.delete(key);
  }

// apps/desktop/test/daemon-pull-request.test.ts, beside "reads every output a read owes…"
  it("reads each output once where hellos read the pull request again while outputs wait behind the bound (P8)", async () => {
    const w = await watched({}, {}, null, ({ gh, answer }) => {
      answer(failedChecks(8));
      // Each read of an output takes a second, so the last four wait while the first four run.
      gh.answer("checks", { out: '{"total_count":0,"check_runs":[]}', seconds: 1 });
    });
    await until(() => (checksCalls(w.gh).length === 4 ? true : undefined), "four reads of outputs under way");
    // Each hello reads the pull request at once, which owes again every output whose read has not started.
    for (const reads of [2, 3]) {
      const c = await client(w.url);
      await c.message("ready");
      await until(() => (w.gh.calls().filter(([group]) => group === "pr").length >= reads ? true : undefined), "the hello's read of the pull request");
    }
    await until(() => (w.inStore()?.failedChecks?.every(({ output }) => output === "none") === true ? true : undefined), "every event's output read");
    // A wait that measures time on purpose: a second read of an output owed twice would start within it.
    await pause(500, "no second read of an output");
    expect(checksCalls(w.gh)).toHaveLength(8);
  });
```

The case is the probe of row 2 in the file's own helpers, and it failed there with `expected 15 to be 8`. The fix pass owes the whole class: an entry owed twice, a failed read tried again at once, and an entry whose event cleared or whose texts were dropped. It also owes the comment on `owedOutputs` and the docstrings of `settleFailures` and `readOutputs`, each of which the snippet changes.

### 2. The mutant that takes out the loop bounding a log kept from its end survived, and was closed as equivalent where it is not

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:149-151`, `apps/desktop/src/daemon/github.ts:158-162`, `apps/desktop/src/daemon/github.ts:199`, `apps/desktop/test/pull-request.test.ts:178-198`
evidence: executed `require("buffer").constants.MAX_STRING_LENGTH` under Electron's Node from `apps/desktop`, which printed `24.22.3 536870888`; read `apps/desktop/src/daemon/github.ts:149-162`, `apps/desktop/src/daemon/github.ts:189-200`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/trail/rounds/round-1.md:117`
regression: round-1#2
recurs: round-1#2
```

The unit is `github.ts#runProcess`, the function round 1's finding 2 named. The frame has the daemon keep the last 262,144 characters of a failure's text (H3), and `PRINTED_CHARS` bounds what one process's stream holds. Round 1's snippet trimmed the whole text at each piece. Fix pass 1 (`8cbaab8af`) kept the pieces in a list instead, with a loop that lets the first pieces go once the rest hold the bound. Its mutation run left the mutant that takes out the loop alive, and the close calls it equivalent.

Why it matters: `skills/implement/fix-pass.md` *A mutant that survives in a fix pass is closed before the hand-back* calls a mutant equivalent where no input changes what a caller of the unit observes. Without the loop, the list holds the whole output until the process ends, and `finish` joins it at line 199. A stream longer than V8's longest string, 536,870,888 characters under Electron's Node, makes that join throw `RangeError: Invalid string length` inside the child's `close` handler. Then `runProcess` never settles. The read of that output never ends, and it holds one of the four places `readOutputs` allows until the daemon closes. With the loop, the join holds the bound and one piece, about 16 MiB. Before that length is reached, the daemon also holds the whole log in memory, where the loop holds 16 MiB. So an input changes what the caller observes, and no case holds the loop: the cases of `test/pull-request.test.ts:178-198` read only the kept text, which is the same either way. The code's own comment at line 149 claims the bound.

A case of `runProcess` over a stream past 536,870,888 characters is too slow for its layer. The fix below takes the keeper out as a unit whose holding a case can read. It reaches no OS boundary. `github.ts` stands past its guide, so the keeper may stand in a module of its own instead.

```ts
// apps/desktop/src/daemon/github.ts
/** The last `bound` characters of a stream read by pieces, which holds no more than the bound and one piece while the stream runs. */
export class KeptEnd {
  private readonly pieces: string[] = [];
  private length = 0;
  constructor(private readonly bound: number) {}
  /** Adds a piece, and lets go each first piece that the pieces after it no longer need. */
  add(piece: string): void {
    this.pieces.push(piece);
    this.length += piece.length;
    while (this.length - (this.pieces[0]?.length ?? 0) >= this.bound) this.length -= this.pieces.shift()?.length ?? 0;
  }
  /** How many characters the keeper holds now. */
  get held(): number {
    return this.length;
  }
  /** The last `bound` characters added. */
  text(): string {
    return this.pieces.join("").slice(-this.bound);
  }
}

// in runProcess, in place of `tail` and `tailLength`:
    const tail = new KeptEnd(PRINTED_CHARS);
// in the data handler:
        if (key === "out" && options.keepEnd === true) tail.add(text);
        else if (printed[key].length < PRINTED_CHARS) printed[key] += text;
// in finish:
      if (options.keepEnd === true) printed.out = tail.text();

// apps/desktop/test/pull-request.test.ts, in "what a call of gh keeps of what it printed"
  it("holds no more than the bound and one piece while a stream kept from its end runs, and gives its last characters", () => {
    const kept = new KeptEnd(10);
    for (const piece of ["abcd", "efgh", "ijkl", "mnop", "qrst"]) {
      kept.add(piece);
      expect(kept.held).toBeLessThan(10 + 4);
    }
    expect(kept.text()).toBe("klmnopqrst");
  });
```

With the loop taken out, the case fails at the fourth piece, where the keeper holds 16 characters. The comment of `PRINTED_CHARS` and the docstring of `runProcess` stand as they read.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `pull-request-find.ts#pushedAs` reads no upstream that is the work item's base as a push, by the base's local name or by its remote's, and falls back to a remote-tracking branch of the branch's own name (`apps/desktop/src/daemon/pull-request-find.ts:62-70`). `lookIn` passes `each.item.baseBranch` (line 175). Executed: round 1's probe, written again from its `## Probes` row (row 4 below). At the target, a branch cut with `git worktree add -b` from `origin/release/v0.8.0` is read as not pushed whether the base is stored as `release/v0.8.0` or as `origin/release/v0.8.0`, and `belonging` is not reached. After a push without `-u`, the branch reads as pushed under its own name. Round 1's `evidence:` search, run again at the target as `git grep -n -F "upstream" dd80084c0 -- docs apps/desktop/src/daemon/pull-request-find.ts agentory/threads/<work item>`, prints the frame's term and *Scope* item 2 (`frame/design.md:11`, `:50`), which the correction row of 2026-12-15 on **A pushed branch** corrects. It also prints both `to` texts of the look's operation (`frame/design.md:137`, `:142`), which `git grep -c -F` counts once each in `docs/architecture.md` and `docs/architecture.ko.md`. It prints the changelog's bullet as rewritten, and phase 1's record and round 1's own text, which no later step acts on. The class the close names, a work item that stores no base and a branch stacked on another work's branch, stands in issue #1321 by the orchestrator's account, a claim this round did not open.

What matched: whether the fixes do what the issue asks, executed and read. The look now follows a work item's own pull request and not the base's, which the issue's first and second *Done when* items need (`## Probes`, row 4). The log of a failed step is kept from its end, so the text the event carries ends at the failure, as the third item's "the failing output" needs. `readCheckOutput` passes `true` for the log's call alone (`apps/desktop/src/daemon/check-output.ts:138-139`), `readOutput` and `ghCall` pass it on, and `KeptOutputs.keep` keeps the last 262,144 characters of that text. Finding 2 above is about the unit's case, not about the end it keeps.

What matched: the seams the fix diff touches, read. They are `lookIn`'s call of `pushedAs` with the base, `readOutput`'s and `ghCall`'s pass-on of `keepEnd`, `readCheckOutput`'s `true` for the log, and the start of the next read at the end of one. Each has a break in the close blocks of round 1 that a named case turned red, and in each the replaced text is the seam. No break was run again.

Fix pass 1's run of `test:app` failed `apps/desktop/test/work-item-form.test.ts:774` once. That line is `await create(name)` in the case of a branch that could not be fetched, which waits for the work item's view after the origin was moved away. The file reaches this work only through the creation's `dropKept`, one `rmSync` with `force` of a folder the new work item never had (`apps/desktop/src/daemon/check-output.ts:222-230`). It reaches none of the fix diff's paths: the fetch goes through `worktrees.ts#fetchFor` and not through `runProcess`. This round reads the failure as the machine's load during a broad run and not as this change. That is read, not run. The orchestrator's broad run runs the file.

How many reads of outputs run at once, against the frame. No promise of the frame bounds the time to read an output. Phase 3's *Verified by* cell has the run on the real path read "Show output" within one 5-minute wait of the look, for one pull request. With four reads at once, the 50 events `CHECKS_KEPT` keeps for one pull request take 13 rounds of reads. That fits in 300 seconds where one read averages under about 23 seconds. Across several pull requests with many failures at once, the share falls in proportion. The time of one read on GitHub is not measured: `## Not judged` names it. Finding 1's duplicate entries lengthen that queue, so its fix also serves this bound.

The new cases of the fix diff, read against their groups: `test/check-output.test.ts` *keeps the log of the failed steps from its end…* is the one case of `readCheckOutput` that reads the end flag. `test/pull-request.test.ts` *keeps each stream's first characters past the bound…* opens a group of its own for what `runProcess` keeps. `test/pull-request-find.test.ts` gains the case of the base's upstream for `pushedAs` and the case of the look's call. `test/daemon-pull-request.test.ts` gains the daemon's read of a long log and the two cases of the bound, and none repeats a case of its group.

One subject: `apps/desktop/src/daemon/github.ts` it still holds the person's `gh` calls, its push and the process runner they share, and the fix diff grew it by the runner's option to keep a stream's end and `ghCall`'s pass-on of it.

One subject: `apps/desktop/src/renderer/index.html` it still holds the window's page and its styles, and the fix diff does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` it still holds the window's root and its table of the daemon's messages, and the fix diff does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` it still holds the screenshot run's table of views, and the fix diff does not change it. It stands at 1,000 lines, the limit, as the correction row of 2026-12-15 on G10 states.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, each judged:

- `paired` `apps/desktop/test/check-output.test.ts:112`, with cases of `appearance.test.ts`, `view-stage.test.ts`, `view-summary.test.ts` and `view-tab-strip.test.ts`: the case stands. It is the case of `lastChars`, moved down by the case the fix diff added above it. Its body matches the others in shape alone, and it alone holds the bound and the drop of a lone half of a character.
- `unreached` `apps/desktop/test/chain-run.ts:145` `GH_CALLS`: it stands. The export stood at the base, and the file's own `callKind` and stand-in read it.
- `unreached` `apps/desktop/test/screenshots-check.ts:35` `CHECK_FAILED_TEXT`: it stands. The view's wait for the failure's text reads it in its own file, and only its `export` reaches nothing.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. The export stood at the base, and the file's own list of shots reads it.

The suite stands `unverified` for this round, and the orchestrator answers it. The round ran its probes and no suite. Findings 1 and 2 are open. Once a fix pass closes them and a round confirms the closes, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|
| The changelog says the base's own pull request "is never taken for the work item's". A work item that stores no base still takes any upstream on a remote as its push (`pull-request-find.ts:66`, `base !== null`), so for it the base's pull request can still be taken. That is the case the close of round 1's finding 1 names, which #1321 holds. | `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/changelog.md:6` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| How long one read of a failure's output takes against GitHub: up to three calls of `gh` in a row, the last a log. This decides how many outputs four reads at once finish within one 5-minute wait. One pull request's 50 events fit where a read averages under about 23 seconds. No run measured it. | `apps/desktop/src/daemon/daemon-pull-request.ts:612-636` | the orchestrator, in the run on the real path that `frame/plan.md` phase 3's *Verified by* cell names |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop` at the target, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_requeue.test.ts`. The probe stored a pull request with eight checks failed and one in progress, had each read of check runs take one second, and counted the calls of `gh` once every event read `none`. | Passed. One `gh pr view` and 8 reads of check runs, each output once. A pull request with a failed check rests between reads, so the timer alone owed nothing again while the outputs waited. |
| The same probe, changed to connect two clients one after the other once four reads of outputs had started, each waited for until its read of the pull request | Failed with `expected 15 to be 8`. Three `gh pr view` calls and 15 reads of check runs: `check1` to `check4` once each, `check5`, `check6` and `check8` three times, `check7` twice. |
| The probe of row 2, with `daemon-pull-request.ts` restored from `e5bdda962` by `git checkout e5bdda962 -- apps/desktop/src/daemon/daemon-pull-request.ts` in the clone, and restored to the target after the run | Passed. Three `gh pr view` calls and 8 reads of check runs, each once. `git status --porcelain` in the clone listed the probe file alone afterwards. |
| In `<clone>/apps/desktop` at the target, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_upstream.test.ts`, written again from round 1's row 1. It used a bare remote with `main` and `release/v0.8.0`, cut `feat/70-x` from `origin/release/v0.8.0` with `git worktree add -b`, called `branchRefs`, `pushedAs` with each spelling of the base and `belonging`, and then pushed the branch without `-u` | Passed. `branchRefs` printed `refs/heads/feat/70-x\torigin\trefs/heads/release/v0.8.0`, `pushedAs` gave null for the base `release/v0.8.0` and for `origin/release/v0.8.0`, and `belonging` was not reached. After the push, `pushedAs` gave `feat/70-x`. |
