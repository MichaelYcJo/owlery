# Review round 2: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 62f535d5c, fixes 88e9e4b5f..5aaa3b732
```

## Findings

### 1. The close still leaves out a work item whose committed routing keeps its merge with the person, where its worktree does not show that routing, and the release ships without it

```aicd
severity: should
kind: handover mismatch
reopens: round-1#4
recurs: round-1#1
location: `apps/desktop/src/daemon/daemon-release-close.ts:346`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts`, the probes R1 and R2; executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts -t 'R4|P2'`, the probe R4
```

Why it matters: the release is merged into the default branch and tagged without work whose merge the person kept, and nothing says so.

The shared method is `openClose`. The fix reads the committed row at the branch's head, but it finds the row's directory with `workItemDirectory(item.worktree, item.branch)`, which reads the worktree's files. Where the worktree gives no directory, `rows` is null, and the work item is left out as one that commits no routing. H2 leaves out only "a work item whose branch holds no routing that reads yet", and here the branch holds one that reads.

Three states do this. In each probe the branch committed `Merge` as `the person`, and #1002 was open:

- R1: `routing.md` is gone from the worktree, and the deletion is not committed.
- R2: the worktree's folder is gone.
- R4: the worktree stands on another commit, as after a person's `git switch --detach main`.

Each time the daemon merged #91 and #92 and the release read `closed`. With the worktree as committed (P4) the close waits and names #1002. The watch reads the directory from the worktree too, but there a missing one is safe, since the watch then merges nothing. Here the same answer ships the release.

It is a `should`, as finding 4 of round 1 was: the stored route must say `merge` while the committed row says otherwise, and the worktree must be in one of the three states as well.

The fix finds the directory at the commit. `settle-removal.ts#declaredAt` does that already, and it throws where git cannot read a routing, so the close is read again. With the snippet in the clone, R1, R2, R4 and P4 all wait and name #1002, the types check, and the 34 cases of `daemon-release-hold.test.ts` and `daemon-release-settle.test.ts` pass. The fix owes a case beside "leaves out, while the release holds, the delegated work" in `daemon-release-settle.test.ts` whose worktree does not show the committed routing.

```ts
// daemon-release-close.ts#openClose, in the place of the loop that fills `keeping`
for (const { item } of this.uses.store.workItems()) {
  const head = delegated.has(item.id) && item.branch !== null ? await branchHead(folder, item.branch) : null;
  if (head === null) continue;
  // The directory is found at the commit too, since the worktree may be gone or stand on another commit.
  for (const [directory, branch] of await declaredAt(folder, head, `${ROOT}/threads`)) {
    const rows = branch === item.branch ? routeRows((await fileAt(folder, head, `${directory}/${ROUTING_FILE}`)) ?? "") : null;
    if (rows !== null && rows.merge !== "Owlery") keeping.add(item.id);
  }
}
// imports: `declaredAt` from "./settle-removal", `ROOT` from "../shared/protocol-repository"; `relative` of "node:path" is no longer used
```

```aicd
verdict: fixed 0f93e1d5b
answer: `openClose` finds the routing at the branch's head with `settle-removal.ts#declaredAt`, as proposed, whatever the worktree shows. Where the branch commits more than one routing for its name, one that gives the merge to another party than Owlery is enough for the close to wait. Where git cannot list or read the routings through `declaredAt`, that read of the close fails and merges nothing. A failed second read of the routing, or of the branch's head, still left the work item out, which the inspection found and `a17c31188` repairs: a work item is now left out only where the close read that its merge is Owlery's or that no routing for its name reads. One table of cases in `daemon-release-settle.test.ts` holds the three states of the finding and these two, each red without the fix. The case "leaves out, while the release holds" now also has the delegated branch carry another branch's routing, which changes nothing for it. The nit's comment names the read of `followClose` too.
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: with the merged work archived, the hold is lifted and the late work counts again (P3). The end to end case takes it on to a new settle and the tag. Breaking the guard `personMerges === null`, and the guard `holds(...)`, each failed a case.

```aicd
confirms: round-1#2
```

What holds: after the lift, a moved tip and a restart, the close waits and names #1002, also with the setting turned off and on again (P1). The answer's list covers what `settleStopped` handled, and each item has its case.

```aicd
confirms: round-1#3
```

What holds: with the person's merge kept, turning the setting off begins the hold again (P2). Breaking either half of `!owlery && !reach.settles` failed a case.

```aicd
confirms: round-1#5
```

What holds: the sentence says that the tag does not stand on that merge yet, which is true of a missing tag and of one on another commit (`apps/desktop/src/daemon/release-hold.ts`, read).

The three departures, each judged to stand:

- The lift with nothing left stores no `liftedBy`. Only the value `release` decides anything when it is read, and storing it there would make a closing release begin and lift the hold in turn. After that lift, a restart and the archived work brought back both wait for the late work (P3).
- With the setting off, a hold begins again only where the person kept the release's merge. Under Owlery's merge the other choice ships the release without the open work, and the break of that half shows it.
- The late work's close waits while the old settle's pull request is open. The wait names that pull request, has no hold, and ends when it is closed or merged.

What matched: the orders that could ship a release without work it was stopped for.

- A restart between the lift and the late merge waits (P1, P3).
- A `closing` file with `holdsSince` null and no `liftedBy` waits under Owlery's merge (U).
- The setting switched off and on while lifted waits under Owlery's merge (P1). Under the person's merge it holds again and Owlery merges nothing.
- Merged work brought back from the archive after the lift waits for the late work (P3).
- Git unable to read the branch's head fails the read of the close, which merges nothing (R3). The routing the worktree does not show is finding 1.
- Two releases holding at once cannot be opened: `release-opening.ts#holderOf` refuses a second one while a release on the integration branch is not closed. With such a file written by hand, the second release did merge and tag past the first one's stop (T). No press reaches that state, so it is no finding.

What matched: closing the settle's pull request of an earlier tip does not lift the hold, and the close goes on (O). The release's row said at that moment that it waits for that pull request "to merge or close", so the close did what the row says.

What matched: no state was found where a delegated merge waits for a release that can never end. A hold that stays with all work archived is that of a release whose own pull request waits for the person, and that merge or closing the pull request ends it. A tag on another commit, or one missing after the merge, is ended by the person's tag, and "Merge" is never held.

What matched: the merge of the base, 62f535d5c, needed no resolution by hand, and no file of code or test is common to both sides.

What matched: both editions of `docs/architecture.md`, `changelog.md`, `user-flow.md`, H1, H2, A6c, A6d and the new rows of `frame/plan.md` say what the code does, but for finding 1's states and the nit below. The nit of round 1 is fixed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` (957 lines) and `apps/desktop/test/view-line.test.ts` (937) are the two files `file-sizes-notice.mjs --grew` names, as in round 1. The fixes changed neither, and each still holds one subject.

The one line `case-candidates.mjs --new` prints is the pair of round 1, in `daemon-merge-pull-request.test.ts` and `watch-merge.test.ts`. It stands: one holds that `held` is dropped where the read after the merge fails, the other that `releaseHold` is.

## Nits

| What differs | Location |
|---|---|
| The comment on the lift with nothing left says that the hold begins again "at a read that owes a settle or the close, and at no other". `followClose` begins it too, where the person kept the release's merge and the setting is off. | `apps/desktop/src/daemon/daemon-release-close.ts`, `openClose` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

Each command ran in `apps/desktop` of a clone at the target. The probe file `test_tmp_hold.test.ts` built each case on `release-settle-world.ts#settling` and printed the release as the daemon last sent it. Work item 2 is a delegated member with #1002 open.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts`, P1: `closing`, Owlery merges, the settle's pull request closed, the tip moved, a restart, then the setting off and on | `holdsSince` null, waits for #1002, nothing merged |
| the same, P3: item 1 archived while holding, a restart, then item 1 brought back | `holdsSince` null, waits for #1002 both times, nothing merged |
| the same, P4: item 2 commits `Merge` as `the person` | holds, waits for #1002, nothing merged |
| the same, U: `closing`, `holdsSince` null and no `liftedBy`, Owlery merges | waits for #1002, nothing merged |
| the same, R1 and R2: as P4, with `routing.md` or the whole worktree folder removed | `merged 91`, `merged 92`, `closed`, #1002 open |
| the same, R3: as P4, with the branch's ref unreadable | the read of the close fails with git's words, nothing merged |
| the same, O: the settle's #88 open, the tip moved, then #88 closed | waits for #88, then a new settle #91, #92 and `closed` |
| the same, T: two releases written into `releases.json` on one branch, the first lifted, the second holding | the second merged #92 and was tagged, the first waits for #1002 |
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts -t 'R4\|P2'`, R4: as P4, the worktree detached at `main`; P2: the person's merge kept, the settle's pull request closed, the setting turned off | R4: `merged 91`, `merged 92`, `closed`, #1002 open. P2: `holdsSince` a number again |
| eight breaks of the fix diff, one at a time, with `daemon-release-hold.test.ts`, `daemon-release-settle.test.ts`, `daemon-release-close.test.ts` and `releases.test.ts` | six failed one case each: the two guards of the lift with nothing left, the two halves of the setting's condition, the release's `liftedBy`, and the committed row |
| of those, the settle's lift storing no `liftedBy`, and the lift with nothing left storing `settle` | none failed, 91 passed. No case is owed: the code asks only whether the value is `release`, so neither changes what the daemon does |
| finding 1's snippet in the clone, with R1, R2, R4 and P4, and with `daemon-release-hold.test.ts` and `daemon-release-settle.test.ts` | each probe waits for #1002; 34 passed |
