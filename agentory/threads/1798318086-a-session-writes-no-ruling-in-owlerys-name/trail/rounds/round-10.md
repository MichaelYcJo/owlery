# Review round 10: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 5a01319399f184b9d33c05fb982794f3b19a9df0, fixes a818884a902eaf48b56f5129855734696878cf48..5a01319399f184b9d33c05fb982794f3b19a9df0
```

This is the verifying round after the inspection that `b6b70adde` records, which withheld because Owlery pushed the commit of a mark after the person had changed the route. Reviewed as code: `220dcad30`, `8066a6517`, `74501100a` and `699d06ece`, with the code they call. The text that the two merges of `origin/release/next`, `8e9a87105` and `5a0131939`, brought in was not reviewed. The probes and the breaks ran in a clone at the target. "The look" is the read of the daemon's own state right before an act, which these commits add. Carried and not read again: the closes of rounds 6 to 9, whose code the range leaves alone.

One `must` stands. The look before the commit of a changed route holds that commit back, and the chain does not wait for it. The inspection's own ground is met at the target.

## Findings

### 1. The chain goes on at the old route where an agent begins to work while Owlery commits the changed one, and opens a pull request the person had just chosen not to open

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:415`, `apps/desktop/src/daemon/daemon-route.ts:455`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_q_route.test.ts` with the case below and a case at a cleared head, each at the target and with the fix, and `test/test_tmp_p_route_before.test.ts` with the look of `daemon-route.ts:455` taken out
```

Why it matters: `docs/architecture.md:618` opens "A route the person changes in the work item's view is committed before the next step owed is read, and never while a stage runs." At the target the first half does not hold. A change that waits for a stage is committed at the chain's next turn. The turn first reads that no session works, and then commits the change. Where a session of the work item begins to work while git answers for that commit, the look at `daemon-route.ts:455` leaves the change uncommitted. `runChain` does not ask whether the change still waits, and it reads the next step at the route the head holds.

How a person comes to it: they choose "leave it on the branch" while the inspection runs. The inspection ends, and at that moment they send a word to an agent in a pane of the same work item. At a cleared head, the probe then gave `pr create` and the sentence "Pull request #1 is open.", while the change still waited. In front of a review round, the round started beside the working agent, though the person had chosen a route without one.

Before `8066a6517` the same probe committed the change and started the round at the new route. A session that began in the short reads before the commit's turn already had this effect then. The look widens the moment to every git read of the turn. The branch's new name has the same moment, and there the chain waits: `commitName` answers `turns`, and `chain-branch-name.test.ts:180` holds it.

With these lines the chain waited for the session, committed the change, and opened no pull request. The case fails at the target and passes with them.

```ts
// apps/desktop/src/daemon/daemon-chain-run.ts, after `await this.route.commitRouteChange(opened.held, true);`
        // A session that began to work while git answered holds the change, so the turn waits for it and opens again.
        if ((this.store.workItem(workItemId)?.item.routeChange ?? null) !== null && this.workItems.works(workItemId)) continue;

// apps/desktop/test/chain-branch-name.test.ts, after the case at line 180
  it("holds a change of the route for a session that began to work once the chain's turn had opened, with no stage started, and commits it before the first one once that session has ended (#2037)", async () => {
    // No pass turns here, so only the chain's turn commits the change.
    const { c, d, id, made, repo, worktree, started, end } = await declared({ wordPassMs: 60_000 });
    onOwlChain(repo);
    const gone = refusing(repo);
    expect(await c.asked({ type: "changeRoute", requestId: 71, workItemId: id, route: { route: "inspection", destination: "pull-request" }, grounds: "One heading changes." })).toEqual({ type: "done", requestId: 71 });
    await c.until(() => (c.workItem(id)?.routeOwed?.waits === "retry" ? true : undefined));
    gone();
    // The chain is held where it reads the head's routing for the change, after the turn's check of the sessions.
    const held = heldGit(cleanups, made.base, `case "$*" in "show "*"HEAD:${ROUTING}") true ;; *) false ;; esac`);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (held.waiting() ? true : undefined));
    await d.startRoleSession(id, WORKS, { role: "proofer", stage: "round" });
    held.release();
    await c.until(() => (started.length > 0 || c.workItem(id)?.chain?.says === paneWorksSays() ? true : undefined));
    expect([started, subjects(worktree), c.workItem(id)?.chain?.state]).toEqual([[], ["feat: greet", DECLARED], "running"]);
    end();
    await c.chain(id, "rested");
    // The change leaves the round out, so none ran at the route the head held before it.
    expect(subjects(worktree)).toEqual(["feat: greet", DECLARED, ROUTE_CHANGE_SUBJECT, ...TO_THE_VERDICT.slice(1)]);
  });

```

```aicd
verdict: fixed 50896959e
answer: The line of the record, after the commit of the changed route in `runChain`: where the change still waits and a session works, the turn opens again and waits. The record's case holds the chain at its read of the head's routing while the session begins, and is red without the line, with the round started at the old route. The session's end alone then sends the chain on, which commits the change and runs no round. The other commits of what the person said, read in `runChain` and its callees: the branch's new name waits or stops the chain (`commitName`). The words before a build have the turn read again where a session works, and where their commit failed the record's commit carries them (`commitWords`). The declaration of a directory writes the stored route and stops the chain where it fails (`chainDirectory`). `commitLeftRoute` stops over a person's change of the routing. `finishCut`, `cutFiles`, `commitRouteOwes`, `recordNoBatch` and the merge of the base commit nothing of the person's as their own act. One limit stays, older than this work, in `gaps.md` *Not done*: a change held by git's refusal, or by a pane's stage or a gate with no agent at work, does not hold the chain. Cases that drive another program: `apps/desktop/test/chain-branch-name.test.ts` "holds a change of the route for a session that began to work": the chain's start stands on the failed first commit, shown reached by the wait for `routeOwed`; the session's start on the held read of the head's routing, shown reached by the wait on `held.waiting`; the first read on the chain's sentence that it waits or on a started session; the last read on the chain at rest
```

### 2. Owlery still merges a release into the default branch and tags it after the person removed the repository from Owlery

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-close.ts:430`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_q_removed.test.ts`, at the target and with the fix
```

Why it matters: the look before a release's merge, `lookOver`, compares the setting for the settle and the work items that have not merged. With the repository gone, both read as before where that setting was off: no setting, and no work item. In the probe the merge waited for its turn of `main`, the person removed the repository, and Owlery answered that this was done. Then Owlery merged the release's pull request into `main` and pushed the tag `v0.8.0`. A tag can start the repository's release workflow. Without the wait for a turn, the moment is the few seconds that GitHub takes to answer.

The gap is older than this work, which built the look that can close it. With the change below nothing was merged and no tag was pushed.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts, in `lookOver`, in place of its last line
    // A repository the person removed meanwhile holds no work and no setting, so it is asked for by its id.
    const kept = (): boolean => this.uses.store.repositories().some(({ id }) => id === release.repositoryId);
    return () => kept() && settles() === settled && unmerged().every((id) => before.has(id));

// apps/desktop/test/daemon-release-close.test.ts, after the case at line 562
  it("asks for no merge of a release whose repository the person removed while the merge waited for its turn of main (#2037)", async () => {
    const w = await waitingForMain();
    expect(await answerTo(w.c, { type: "removeRepository", id: 1, workItems: [1, 2], running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    const asked = w.gh.calls().length;
    w.goes();
    await until(() => (w.gh.calls().slice(asked).includes(baseAgain(80)) ? true : undefined), "the read of the base again, right before the last look");
    await pause(1000, "a merge that would follow the last look");
    expect([w.gh.calls().filter((call) => call.startsWith("pr merge")), w.remoteAt("refs/tags/v0.8.0")]).toEqual([[], ""]);
  });

```

```aicd
verdict: deferred #2194
answer: A `should` where a chain of findings stands at its third is put off, and no code changes for it here. The issue holds the finding with its fix and its case
```

## Confirmations

What matched: the inspection's ground. With the comparison of `routing.md` taken out of `sendMarks`, the case at `watch-marks.test.ts:482` fails and the mark is pushed, and at the target nothing is pushed. A change that still waits is met by `inTheWay`, and no commit of Owlery's falls between the two reads, since the send holds the worktree's turn.

What matched: the other three looks. With the look of the bring-up taken out, `daemon-bring-up.test.ts:529` fails. With the one of a release's merge taken out, both cases of `daemon-release-close.test.ts`, at lines 562 and 570, fail. With the one of the route's commit taken out, `daemon-route-commit-panes.test.ts:78` fails.

What matched: the watch's merge and the press "Merge". Both go through `askMerge`, which reads the branch's head after GitHub's answers and asks for the daemon's own state last, with nothing awaited before the call. A changed route holds the first by its wait or by the moved head, and the second by the stored route. A work item that left the store gives the merge to nobody.

What matched: the opening of the pull request and the rewrite of its body. The rewrite writes for the head that GitHub holds and takes no act the route decides. The opening reads the route at the head once, at the start of its stage. What a change during that stage leaves stands in `gaps.md:89` and is a limit: the change comes while the stage already runs, and the pull request can be closed again. Finding 1 is the change that came before the stage.

What matched: the other limits of `gaps.md:88` to `gaps.md:92`. Each needs an act on GitHub or in git within seconds of Owlery's own act, and none merges what the person took back.

What matched: an act that is refused though nothing moved. A later commit of Owlery's on the branch leaves the push of the earlier one as it is, in `sendMarks` and in `sendHead`, since the branch still holds it. A renamed folder or a changed `Branch` row stops the one send, and the next read judges the new head. A head that git does not give stops the one act, and the watch reads again by itself. A look at a release is taken anew at each read, so no read is refused over what an earlier one saw. Where the look stops the merge of a settle, the close goes on to say what it waits for and merges nothing, since the settle is still owed.

What matched: what the person reads. The send that was stopped says that the branch's head moved and that the merge is judged again at the next read. The bring-up says that the person took the merge back, and the sentence goes with the next read. A stopped merge of a release keeps the sentence that stood for up to two minutes, until the next read. A chain whose branch was amended during its pull request stage stops, as it did where the worktree's head had moved, and the person starts the stage again.

What matched: `docs/architecture.md` and `docs/architecture.ko.md`. Each of the five changed sentences says the same in both editions and holds in the code, but for the one of finding 1.

What matched: the two merges. Each sentence of both editions of `docs/architecture.md`, `docs/aicd.md` and `docs/product.md`, and of `docs/testing.md` and `docs/roadmap.md`, stands at each merge as often as its two sides and their base give it. In the source, the one line of its own that `8e9a87105` wrote, in the uses of `daemon-chain-run.ts`, holds both sides, and `5a0131939` wrote none.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the range adds nothing to it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added refuse the start of the base's merge once the person took the merge back.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` holds the bring-up of a branch to its base, and the case added is one of it.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the close of a release, and the two cases added are of its merge.

Cases that drive another program:

- `apps/desktop/test/watch-marks.test.ts` "pushes nothing once a change of the route has landed on the branch": the change stands on the daemon's call of `gh repo view`, shown reached by the wait at line 488; the release of that call on the commit and on nothing owed, at line 493; the last reads on the answer to the next read, at line 495
- `apps/desktop/test/daemon-bring-up.test.ts` "merges nothing into the branch where the person took the merge back": the change stands on git's test of the merge, shown reached by the wait at line 540; the release on the commit and on nothing owed, at line 542; the last reads on the answer to `readLists`
- `apps/desktop/test/daemon-release-close.test.ts` "asks for no merge of a release that took a work item back": the restore stands on the close asking for its turn of `main`, shown reached by the wait in `waitingForMain`; the last read on the sentence that names the work item, at line 566
- `apps/desktop/test/daemon-release-close.test.ts` "asks for no merge at a read during which the person had Owlery settle": the setting stands on the same wait; the last read on the closed release, at line 574
- `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits nothing where a session began to work": the session's start stands on the held read of the head's routing, shown reached by the wait at line 88; the first read on the refusal of a press that takes the worktree's turn after the change; the last ones on the commit, at line 97
- `apps/desktop/test/pull-request-send-head.test.ts` "pushes nothing where the person amended the head": the amend stands on the held list of the pull requests, shown reached by the wait before it; the reads on the end of the sending
- none in `apps/desktop/test/release-merge.test.ts`: calls of the unit with answers the case gives, each waited for

## Nits

| What differs | Location |
|---|---|
| "The base is not merged into the branch once you have taken the merge back" is wider than the code and than `docs/architecture.md:714`, which says "before the chain's start". Text: "The base is not merged into the branch where you took the merge back before Owlery began to merge it" | `changelog.md:44` |
| "A commit you amended meanwhile is not pushed" is wider than the code. The push of the Changes tab sends the commit it read at the press, as `gaps.md:91` says and `apps/desktop/src/daemon/hand-push.ts` does, read and not run. Text: "A commit you amended meanwhile is not pushed where Owlery sends the branch for a pull request. Where you pressed "Open the pull request", press it again. The push of the Changes tab still sends the commit it read when you pressed" | `changelog.md:45` |
| No row names the rules that `74501100a` changed. Row: "Right before an act that waited for git or GitHub, the daemon looks again at the branch and at what it holds itself, and does not act where the person changed it meanwhile", with the rules of `docs/architecture.md` that open "After a cleared inspection the daemon pushes" and "A route the person changes in the work item's view is committed", those on the merge of a release and on the merge of the base into a branch, and the same four in `docs/architecture.ko.md` | `frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head, the built-app files among it | `gaps.md` *Not verified*, rows 1 and 2, closed at a commit before these changes | the broad run |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, on real git. The looks were taken out one at a time, by the name a copy of the case's file set, and each copy ran the named cases alone.

| Command | Result |
|---|---|
| `test/test_tmp_b_marks.test.ts`, a copy of `watch-marks.test.ts` with the comparison of `routing.md` taken out | the case at line 482 fails: the mark is pushed |
| `test/test_tmp_b_stands.test.ts`, a copy of `daemon-release-close.test.ts` with the look of `release-merge.ts:120` taken out | the cases at lines 562 and 570 fail |
| `test/test_tmp_b_takes.test.ts`, a copy of `daemon-bring-up.test.ts` with the look of `daemon-chain-start.ts:393` taken out | the case at line 529 fails: the chain runs |
| `test/test_tmp_b_turn.test.ts`, a copy of `daemon-route-commit-panes.test.ts` with the look of `daemon-route.ts:455` taken out | the case at line 78 fails: the change is committed under the session |
| `test/test_tmp_p_route.test.ts`: a change to "leave it on the branch" waits, the chain's turn opens, a session begins to work while git reads the head's routing | round 1 starts beside the session, the change is committed after that round; with the fix the chain waits, commits the change, then runs the round |
| `test/test_tmp_p_route_before.test.ts`: the same with the look of `daemon-route.ts:455` taken out | the change is committed and round 1 starts after it, beside the session |
| `test/test_tmp_q_route.test.ts`, the same at a cleared head | `pr create` runs and the chain says "Pull request #1 is open."; with the fix no call of `gh` runs, and the change is committed |
| `test/test_tmp_q_route.test.ts`, the case of finding 1 | fails at the target, passes with the fix |
| `test/test_tmp_q_removed.test.ts`: the repository is removed while the release's merge waits for `main` | the pull request is merged and `v0.8.0` stands on the remote; with the fix neither |
