# Review round 1: 1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered

```iadd
target: 1aca74113 against origin/release/v0.10.1
```

The change does what issue #1342 asks: both writes of the press of "Merge" now read the pull request the store holds at the write and set only the fields the press's own read of GitHub gives. Three things stand against it. The arm that stores the merge where the read after the merge fails reads the store at the write too, but no case can fail against an arm that writes the press's copy there (finding 1). The doc comment of the watch's read now leaves the press of "Merge" out of the stores that make the watch keep what it holds (finding 2). The changelog names "the commits the person handed to the crafter" among what now stays, which no field of the stored pull request holds (finding 3).

This is the first round, so no earlier round's fact was carried; every fact below was read or run at the target.

## Findings

### 1. A failed read after the merge that writes the press's copy over the store fails no case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-merge-pull-request.test.ts:143-158`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:207`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts` in `apps/desktop` of a clone at the target, with `withoutHeld(current)` of `daemon-merge-pull-request.ts:207` replaced by `withoutHeld({ ...read, comments: current.comments })`: 20 passed of 20; read `apps/desktop/test/daemon-merge-pull-request.test.ts:143-158`
```

Why it matters: *Scope* item 2 and S4 of `frame/design.md` promise that, where the read after the merge fails, the press sets `state` as `merged`, removes `held` and leaves every other field "as the store held it at the write". The code keeps the promise: the failed-read arm at `daemon-merge-pull-request.ts:207` spreads `current`, the store's pull request at the write. No case holds it. The case of S4 (`daemon-merge-pull-request.test.ts:143-158`) lets nothing else store between the press's first write and its failed read, so the store at the write equals what the press stored itself. A press that writes its own copy back on that arm, the defect of G1 that the issue names, passes the case.

The break above shows it: with the arm writing the first write's pull request and only the comment events from the store, as the code before this change wrote, all 20 cases of the file passed. The phase record's mutant 1 broke the same arm's `readAt` and was turned red by the moving clock, but that mutant keeps `current`, so it shows nothing of whether the arm reads the store. S2's case holds the same property on the arm where the read after the merge answers, which the round's break of that arm turned red (`## Probes`).

The fix gives the case of S4 a writer that stores while `gh pr merge` is held, as S2's case does, so the failed read's write has something of another writer's to keep. The case below replaces the one at `daemon-merge-pull-request.test.ts:143-158`, and `failing` takes the daemon's options so the clock can move. The round ran this case once at the target and once against the break above (`## Probes`).

```ts
async function failing(more: Parameters<typeof pressing>[1] = {}) {
  const p = await pressing(() => ({}), more);
  // ... the rest of `failing` as it stands
}

  it("stores the pull request merged where the read after the merge fails, over what the daemon stored while gh pr merge was asked (S4 of #1342)", async () => {
    // The clock moves while the merge is asked, so a time the failed read set would show.
    const clock = { at: NOW };
    const p = await failing({ now: () => clock.at });
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merges(p.gh.calls()).length === 1 ? true : undefined));
    // The press's first write stored the event unread, and the read of its output stores while the merge is asked.
    expect(p.event()).toBe("unread");
    p.release();
    await p.c.until(() => (p.event() === "kept" ? true : undefined));
    // What the store holds at the second write, which the failed read after the merge leaves as it is but for the state.
    const before = p.c.workItem(p.a.id)?.pullRequest;
    p.gh.answer("view", { err: "HTTP 502", exit: 1 });
    clock.at = NOW + 5;
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1, under: "cleared" });
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(p.c.workItem(p.a.id)?.pullRequest).toEqual({ ...before, state: "merged" });
  });
```

```iadd
verdict: fixed abe3b8d
answer: The case of S4 is the paste-ready one with `failing(more)` taking the daemon's options, read against the code: it stores the failed-read arm's result over a failed-check output that the daemon stored while `gh pr merge` was held, and the clock moves. Seen red with `agentic mutate` on `daemon-merge-pull-request.ts`, replacing `withoutHeld(current), state: "merged" }` with `withoutHeld({ ...read, comments: current.comments }), state: "merged" }`, the finding's break, run over `test/daemon-merge-pull-request.test.ts --bail=1`: `red: the cases failed against the mutation (exit 1)`, the case failing at `toEqual` on the stored pull request. The earlier mutant that set `readAt` on that arm stays held by the moving clock, which the case keeps; that mutant was not run again, so the claim is read. The press file ran 20 of 20 at abe3b8d7e in its second run in two and its fourth run in all; two earlier runs failed the case "refuses ... a work item with no branch", which calls no `gh` after its start, with a watch read of `pr view` landing inside it. That case passed alone and in the file at the base commit and at HEAD in the later runs, so it is the load-dependent case #1407 names, and no result of this fix.
```

### 2. The watch's doc comment no longer names the press of "Merge" among the stores that make the watch keep what it holds

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:424-427`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:424-427`, `apps/desktop/src/daemon/daemon-pull-request.ts:461-464`, `apps/desktop/test/daemon-merge-pull-request.test.ts:260-281`; executed `git grep -n -F "the press that opens a pull request" -- apps/desktop/src/daemon/daemon-pull-request.ts` at the target, which printed lines 426, 459 and 461
```

Why it matters: *Scope* item 4 of `frame/design.md` has the sentences G9 names, the doc comment of the watch's read among them, say what the press does after the change. Before the change the doc comment said a work item "whose pull request a stage or a press replaced, keeps what it holds". The diff narrowed "a press" to "the press that opens a pull request". The press of "Merge" still makes the watch keep what it holds: its write changes `readAt` and the read fields, so the comparison at `daemon-pull-request.ts:462-464` keeps out the watch's write. The inline comment at line 461 says so ("Any other store replaced it: ... and the press of "Merge"'s"), and the case at `daemon-merge-pull-request.test.ts:260-281` holds that the watch "does not store" over a press. A later editor of the watch who reads the doc comment's list of what keeps out its write would take a store of the press of "Merge" for one the watch writes over.

The search above is a sample of the statements, by the words the diff wrote. Of the lines it printed, line 459 speaks of the next read's time, which the press of "Merge" does not set, and line 461 holds the press already. The doc comment at lines 683-686 speaks of events a store replaced, and the press now keeps the events, so it stays as the diff left it. The fix changes lines 426 and 427 alone.

```ts
   * stores. A work
   * item that left the watch while `gh` was
   * asked, or whose pull request a stage, the press that opens a pull request
   * or the press of "Merge" stored meanwhile, keeps what it holds. It answers whether the stored pull request changed in more than
```

```iadd
verdict: fixed abe3b8d
answer: The doc comment of `readPullRequest` at `daemon-pull-request.ts:426-427` now reads "or whose pull request a stage, the press that opens a pull request or the press of "Merge" stored meanwhile, keeps what it holds". `git grep -n -F "the press that opens a pull request" -- apps/desktop/src/daemon/daemon-pull-request.ts` at the fix still prints lines 426, 459 and 461 and I leave each: 426 now names the three stores beside the press of "Merge"; 459 speaks of the next read's time, which the press of "Merge" does not set; 461 names the press of "Merge" already. The doc comment of `settleFailures` stays as the round left it.
```

### 3. The changelog says the commits a person handed to the crafter now stay, and the press stores no such commits

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered/changelog.md:5`
evidence: read `agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered/changelog.md:5`, `apps/desktop/src/shared/protocol-github.ts:108`, `apps/desktop/src/shared/protocol-github.ts:139-150`, `apps/desktop/src/daemon/daemon-line-comments.ts:317`; executed `git grep -n -F "handed to the crafter" -- agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered` at the target, which printed `changelog.md:5` alone
```

Why it matters: the changelog is the text the release's notes are written from. Its line 5 lists among what now stays "the commits the person handed to the crafter". A hand to the crafter stores the `taken` of the failed-check events and comment events handed, the number of the batch (`protocol-github.ts:108`, `protocol-github.ts:139-150`, `daemon-line-comments.ts:317`). It stores no commit. The same sentence also has "the review and comment events now stay". The press kept the comment events before this change, by #71's fix pass 1, as G1 of `frame/design.md` states, so they are not new in this release. A settle that copies the sentence tells a person the release keeps commits it never dropped, and credits this change with what #71 fixed.

The search above is a sample, by the words of the one sentence; the closing memo and the phase record were read whole for the same claim and state none.

```markdown
- **A press of "Merge" sets only what its own reads of GitHub give.** At each of its two stores, after `gh pr view` and after the merge, it sets the fields that read gives over the pull request the work item stores at that moment, and leaves every other field as it stands. A failed check's text, a failed check the person handed to the crafter and the commit the daemon pushed now stay, where a press that waited on GitHub put them back as they were when it started. The review and comment events already stayed.
```

```iadd
verdict: fixed abe3b8d
answer: The sentence of `changelog.md` line 5 now reads as the finding gave it: a failed check's text, a failed check the person handed to the crafter and the commit the daemon pushed now stay, and the review and comment events already stayed. `git grep -n -F "handed to the crafter" -- agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered` at the fix prints `changelog.md:5` alone, the corrected sentence. The phase record's sentences are about its own commit and say nothing of what stays; `gaps.md` states no such claim.
```

## Confirmations

What matched: whether the change does what the issue asks. Both writes call `store` (`daemon-merge-pull-request.ts:255-262`), which reads the work item's pull request at the write and sets on it the fields of the press's own read (`daemon-merge-pull-request.ts:168`, `daemon-merge-pull-request.ts:207`), and the cases of S1 and S2 hold a failed check's output stored while the press waits on a held stand-in `gh`. Read, and executed by the two breaks of `## Probes`, each of which turned one of those cases red.

What matched: whether what worked before still works. The offer reads only `state`, `draft` and `mergeState` of the pull request (`apps/desktop/src/shared/merge-offer.ts:67-71`), which the press's read sets, so its refusals keep their order. The comment events stay through both writes, and the case of C11 of #71 stayed green under both breaks. The new refusal, where the store holds no pull request at the address the press read, replaces a write that put the fields of one pull request over another's. Read, and executed by the breaks of `## Probes`.

What matched: whether the tests protect the change, for the seams the diff touches: the press's first and second writes against a writer that stores while `gh` is held. The break of each of the two arms that read the store where `gh` answered turned the case of S1 or S2 red. The third arm, where the read after the merge fails, is finding 1.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no candidate and exited 0, so it names no case to judge. Executed.

The cases the diff adds, S1, S2, S6 and S8, were read against the other cases of `daemon-merge-pull-request.test.ts`. Each holds a fact no other case holds: the first write against a writer, the second write against a writer, the refusal at another address, and a store an earlier build wrote.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target. The phase record hands the broad gate to the orchestrator, and that label is honest; its run of the files `tests-reading.mjs` lists had `test/pane-links.test.ts` fail once and pass alone, which the round did not run. | `agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered/trail/phases/phase-1.md` *Suites* | the orchestrator, by its broad run |
| Whether a store that holds no pull request at the first write refuses as S6 asks. No case reaches the arm `current == null` of `store`, which `gaps.md` `## Not done` names; the round read it beside the address arm the case of S6 holds. | `apps/desktop/src/daemon/daemon-merge-pull-request.ts:258` | the orchestrator, from the closing memo's row |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` of a clone at the target, with `afterRead(current)` of the first write (`daemon-merge-pull-request.ts:168`) replaced by `afterRead({ ...stored, comments: current.comments })`: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t "1342\|read after the merge fails\|C11"` | 1 failed, 5 passed, 14 skipped: the case of S1 failed with `expected 'unread' to be 'kept'` at its line 171; S2, S4, S6, S8 and C11 passed. The break was restored. |
| The same, with `afterRead(current)` of the second write's answered arm (`daemon-merge-pull-request.ts:207`) replaced by `afterRead({ ...read, comments: current.comments })` | 1 failed, 5 passed, 14 skipped: the case of S2 failed, its stored pull request not matching `failedChecks: [{ name: "build", output: "kept" }]`. The break was restored. |
| The same, with `withoutHeld(current)` of the failed-read arm (`daemon-merge-pull-request.ts:207`) replaced by `withoutHeld({ ...read, comments: current.comments })`, the whole file: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts` | 20 passed of 20: no case failed (finding 1). The break was restored. |
| `node scripts/test-in-electron.mjs test/test_tmp_s4.test.ts` in `apps/desktop` of the clone at the target, the probe holding finding 1's case of S4 with the constants and helpers it uses copied from `daemon-merge-pull-request.test.ts` | 1 passed of 1: the proposed case holds at the target. |
| The same probe, with the failed-read arm broken as in the third row | 1 failed of 1: `toEqual` failed on `failedChecks[0].output`, `kept` expected and `unread` received, the field the other writer stored while `gh pr merge` was held. The break was restored. |
