# Review round 2: 1798364828-a-pull-request-says-what-moves-it

```aicd
target: 28ee038e4, fixes 0321576f8..28ee038e4
```

## Findings

### 1. A pull request the person merged or closed while Owlery pushed the mark says for good that Owlery does not merge it yet

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-follow.ts:225`, `apps/desktop/test/watch-marks.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_second.test.ts`, its case Q1, a probe of the clone; read `apps/desktop/src/daemon/pull-request-send.ts:313`, `apps/desktop/src/renderer/view/facts.ts:318`
regression: round-1#1
recurs: round-1#3
```

Why it matters: the unit is `PullRequestFollow.send`, which finding 3 of round 1 named too. H1 has the send write the pull request's body for the mark's commit. The fix of round 1's finding 1 lists the open pull requests again after the push for that. The defect comes from that second list: a pull request merged or closed meanwhile is not in it, so the send ends as `unwritten`. `send` then stores the sentence of a body that is still to be written, beside the state `merged` it reads right after.

In the probe the person's merge landed on GitHub while the remote took the push. The view then showed "The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there." under the merged pull request. The line read "Merged". Two more reads left the sentence there, since the watch follows open pull requests alone. Before the fix `gh pr edit` went through on such a pull request and nothing was held. The person comes to it by merging or closing on GitHub in the seconds of the push, so it is rare, and it does no harm beyond the false sentence. The merge was run; a close takes the same path and was read alone.

The snippet stores what GitHub gives of such a pull request and no hold. With it, `test/watch-marks.test.ts` with the new case passes, 29 cases, and so does the typecheck. Without it the new case fails.

```ts
// apps/desktop/src/daemon/pull-request-follow.ts, right before `const says = rewriteFailureSays(head, { failed: end.error });`, line 223
      // One merged or closed while the push ran waits for no body and no merge of Owlery's, so nothing is said of either.
      if ("state" in after && after.state !== "open") return { sent: true, read: { ...sent, ...after } };

// apps/desktop/test/watch-marks.test.ts, in "what moves while Owlery sends (S8 to S10)"
  it("holds nothing on a pull request the person merged on GitHub while the push ran", async () => {
    const w = await published();
    const folder = join(w.made.base, "merge-gh");
    // The merge lands as the remote takes the push, so GitHub lists the pull request as open no more after it.
    standIn(join(w.bare, "hooks", "pre-receive"), `cat > /dev/null; touch '${join(folder, `merged-${String(w.first.id)}`)}'; echo '[]' > '${join(folder, "list")}'`);
    w.marks(1);
    const c = await w.window({ prPollMs: 200 });
    await merged(w, c);
    expect(line(w, c)).toEqual({ held: undefined, personHold: undefined, heldForPerson: undefined });
    expect([pull(w, c).rewriteFailure, w.merges()]).toEqual([undefined, []]);
  });
```

```aicd
verdict: fixed 5f6d03331
answer: `send` gives a pull request that is open no more as GitHub gives it, with no hold and no failed rewrite, as the record's lines have it. The case runs for a merge and for a close of the person's, for which the stand-in takes a flag `closed-<number>`. Both are red without the line. The same commit corrects the two places of `frame/design.md` the nits name and the comment of `adopt` in `daemon-pull-request.ts`, which left the send of marks out. Cases that drive another program: `apps/desktop/test/watch-marks.test.ts` "holds nothing on a pull request that the person merged on GitHub while the push ran" and the same with "closed": the person's act lands in the remote's `pre-receive` hook, so inside the push, and the reads stand on the wait for the stored state; none in `apps/desktop/test/watch-merge-cases.ts`: the stand-in's answers alone
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the body is written from the list that comes after the push, at `apps/desktop/src/daemon/pull-request-send.ts:312`, and the composition before the push still keeps the push back where Owlery cannot write into the body. The case opens the window inside the push, and it fails with the body of the first list. A second list that fails leaves the marks on GitHub and the body to a later read, which writes it, and the merge then goes. An edit that lands between that list and `gh pr edit` is still lost. That window holds a few reads of git and no push or hook, as every other rewrite of the body has it. What the second list misses is a pull request that is open no more, which is finding 1 of this round.

```aicd
confirms: round-1#2
```
What holds: "Merge" asks for the person's push where the hold is `into`, and from the second failed push on also where a chain stands stopped, at `apps/desktop/src/shared/merge-offer.ts:57` and `apps/desktop/src/daemon/pull-request-follow.ts:211`. The guard for `head` can go, since `send` drops `marksUnsent` wherever it sets that hold. The probe of round 1 now reads "Push the branch, or bring GitHub's head into it.", and the case of the stopped chain fails with the drop taken out.

```aicd
confirms: round-1#3
```
What holds: the other shape is the better one. `moved` keeps no failed send for a commit that is no longer the branch's, and says what a merge says where the branch moved before it. It is judged right before `inTheWay`, a commit that lands after the mark leaves the push as it is, and a branch that is gone counts as moved. After two failed sends and an amended commit the hold turns from the failure to `moved`, and then to the two heads, with nothing pushed. The case opens the window at the send's list, and it fails with the check taken out.

```aicd
confirms: round-1#4
```
What holds: both editions of `docs/architecture.md` and the comments of the bring-up say that a sent mark takes the turn, of the pull request the store holds, which is what `onStage` reads. The new case of `apps/desktop/test/daemon-stage-turn.test.ts` fails with the call taken out. The limit where the look finds the pull request stands in `gaps.md` and is true by `apps/desktop/src/daemon/daemon-bring-up.ts`.

```aicd
confirms: round-1#5
```
What holds: the case of the read that is due at once and the case of the read that comes soon after the look each fail with their line taken out.

```aicd
confirms: round-1#6
```
What holds: `changelog.md` was read whole against the code at the target, each bullet of both issues, and holds no false sentence. The bullet on what Owlery pushes is bounded to the time after a mark. The bullet on the view holds for a draft, a first and a second failure, a stopped chain and work under way.

What matched: the merge of the base brings in `apps/desktop/test/records-check.test.ts` alone, its resolution changed nothing, and nothing of this work item's diff or records speaks of it.

What matched: the entry round 1 left outside its findings, the hold and "Merge" that disagreed after two failed sends, is mended with finding 2.

Cases that drive another program:
- `apps/desktop/test/watch-marks.test.ts` "comes at once where what holds the merge": the mark at line 168 stands on the hold of the failed check and one more read, shown reached by lines 163 and 164; the answer git is given stands on the branch's new head read, shown reached by line 169; the read of the pushes stands on line 172.
- `apps/desktop/test/watch-marks.test.ts` "comes soon again after the look found": the release of the list stands on the window that is ready, shown reached by the wait inside `w.window`; the read of the pushes stands on the merge at line 187.
- `apps/desktop/test/watch-marks.test.ts` "has the view ask for the push as its hold does": the reads stand on the sentence of the second failure and the branch's head read, shown reached by line 276.
- `apps/desktop/test/watch-marks.test.ts` "keeps what the person wrote into the description": the read of the body stands on the merge at line 362.
- `apps/desktop/test/watch-marks.test.ts` "pushes no mark the branch holds no more": the amended commit stands on the send that waits at its list, shown reached inside `sending`; the reads stand on lines 373 and 374.
- `apps/desktop/test/daemon-stage-turn.test.ts` "is taken as well once Owlery sent the mark": the mark stands on the client that is ready, shown reached inside `started`; the read of the remote and the other work item's read stand on the stored head, shown reached by lines 179 to 182; the last read stands on the wait at line 187, which ends on either outcome.
- none in `apps/desktop/test/merge-offer.test.ts`: a function over values; `apps/desktop/test/watch-merge-cases.ts`: the stand-in's answers alone, with no act and no wait of a case.

## Nits

| What differs | Location |
|---|---|
| H1 says that the lists carry `PullRequest.marksUnsent: true` while its (1) and (2) hold. From the second failed send of a commit on they no longer do | `frame/design.md` *Data & interfaces*, the row H1 |
| No row names the rule on the turn of a base, "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip", which now also gives the turn to a sent mark. Both editions of the document hold it | `frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the change pass at the target, with the lint and the typecheck over the whole tree. The row's label `unverified` is honest | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_second.test.ts`, Q1: the person's merge lands on GitHub while the remote takes the push | State `merged`, with the hold of an unwritten body in the store and in the view after two more reads. Finding 1. |
| The same, Q2: GitHub gives no list right after the push, and gives one later | One push. The hold says the body is not written, a later read writes it, and the merge goes. |
| The same, Q3: the mark's commit amended while the third send waits, after two that failed | Nothing pushed. The hold says that the branch's head moved, then names the two heads. |
| `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts`, the probes P1 to P6 of round 1 again | Exit 0. P1 asks for the push, P2 keeps the edit, P4 pushes nothing, and P3, P5 and P6 are as before. |
| `agentic mutate src/daemon/daemon-pull-request.ts`, the due line of `marksCommitted`, `soon = sent === true;` of `adopt` and the call of `onStage` each taken out, over the three new cases that name them | 3 red, each in its own case. |
| `agentic mutate src/daemon/pull-request-send.ts`, the answer `moved` taken out, and the body composed from the first list, over their two cases | 2 red, each in its own case. |
| `agentic mutate src/daemon/pull-request-follow.ts`, `marksUnsent` kept after the second failure, over the case of the stopped chain | Red. |
| `node scripts/test-in-electron.mjs test/watch-marks.test.ts` with the fix and the case of finding 1, then the case alone without the fix | Exit 0, 29 passed. Exit 1 without the fix. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
| `node scripts/file-sizes-notice.mjs --grew 0321576f8` | No file grew past the guide in this range. |
