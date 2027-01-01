# Review round 22: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: d57e8ee0a7d00584c055adb814514b99f1c403d9, fixes 86a3e8ea3a04fbc73e940af199e97e71f4e40d0f..d57e8ee0a7d00584c055adb814514b99f1c403d9
```

The round verifies the fix pass of round 21 and reads the merge of the base, 9c4f3ae59. The four findings of round 21 are closed as their close blocks say. The new second read of the loss has one hole: where the remote held an older commit of the branch and somebody else then deletes or moves that branch, a delete removes commits the person was not shown.

## Findings

### 1. A delete removes commits the dialog never named, where somebody else deleted or moved the remote's branch meanwhile

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-loss.ts:178`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_moved.test.ts` in `apps/desktop` of a clone, a scratch file
regression: round-21#1
```

What a person meets, each seen in a run. The branch has two commits. The remote holds the older one, from an earlier push. The delete's dialog names the newer one alone, since a remote holds the other. Owlery's push is under way at the press, and the delete waits for its turn.

| What happens before the delete's turn | The answer | Where the older commit stands afterwards |
|---|---|---|
| The push lands, somebody deletes the branch on the remote, and a fetch of the clone prunes it | `done` | On no branch of the clone and on none of the remote |
| The push lands, somebody moves the remote's branch to another commit, and a fetch brings that | `done` | The same |
| Somebody moves the remote's branch first, so Owlery's push is refused, and a fetch brings that | `done` | The same |

Why it matters: the person agreed to lose one commit and lost two, and no sentence says so. Before the fix pass each of these deletes was refused, since the loss had another stamp.

The defect is in `readLossToRemove`, in the `remotes` of the read without the push. It gives git `push.before`, the commit the clone held the remote's branch at before the push, as a commit that is held elsewhere. That is a bare commit and no branch. It is held elsewhere only while the remote's branch still contains it. Once that branch is gone or rewritten, the second read still leaves the older commits out, its stamp is the one the person read, and `daemon-work-items.ts#WorkItemsSubject.lossToRemove` goes on. The first read did name them, and only its stamp is replaced.

`frame/design.md` *Scope* 10 and S25 say that a push under way does not refuse the act. The fix noted the older commit so that a branch the remote held before is covered too, as round 21 asked, and took for granted that the remote goes on holding it.

The fetch needs no act of the person. An editor that fetches by itself brings it, and so does an agent in a pane. Owlery's own fetch of a base moves a remote's branch in the clone with a forced refspec (`worktree-bases.ts#askRemote`), as where another work item stands on this one's branch.

The fix, tried in a clone. The commit before the push counts as held only while the pushed branch still contains it:

```ts
// The commit the pushed branch stood at before counts as held only while that branch still holds it. Where somebody else moved or deleted the branch since, the delete would lose commits the person was not told of.
const stands = push !== null && push.before !== null && !(await gitIn(repo, ["merge-base", "--is-ancestor", push.before, `refs/remotes/${push.remote}/${push.branch}`])).failed;
const remotes = push === null ? ["--remotes"] : [`--exclude=${push.remote}/${push.branch}`, "--remotes", ...(stands ? [push.before as string] : [])];
```

With it the three deletes above are refused with `What the delete would remove has changed. Read it again.`, and every case of `daemon-open-taken-away.test.ts` and `worktree-loss.test.ts` passed, those of an older commit on the remote among them.

A case for `daemon-open-taken-away.test.ts`, beside the one of an older commit. It is red at the target on the answer `done`, for both ways:

```ts
it.each(["deleted", "moved"])("refuses a delete whose push landed where the remote held an older commit before, once somebody else $0 that branch there and the clone knows it (S25)", async (how) => {
  const on = await holding("the push");
  on.older(on.item.branch!);
  await on.starts();
  const goes = heldChanges(on.d);
  const { answer } = await pressedBehind(on.c, DELETE, on.item.id);
  on.release();
  await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
  git(on.remote, "update-ref", ...(how === "deleted" ? ["-d", `refs/heads/${on.item.branch!}`] : [`refs/heads/${on.item.branch!}`, git(on.made.repo, "rev-parse", "main").trim()]));
  git(on.made.repo, "fetch", "--quiet", "--prune", "origin", "+refs/heads/*:refs/remotes/origin/*");
  goes();
  expect(await answer).toMatchObject({ type: "error", message: LOSS_CHANGED_SAYS });
  expect(existsSync(on.item.worktree)).toBe(true);
});
```

`docs/architecture.md` says that the delete "is refused where anything else changed". That is false for these deletes today and true with the fix, so the sentence and its Korean twin stay as they are. The comment of `readLossToRemove` says that the branch "is read as it stood before the push". It then needs ", as far as it still holds what it held".

```aicd
verdict: fixed bc1519c97
answer: The rule asked first: a commit is left out of a loss only where a ref that stays after the delete holds it. The commit the remote's branch stood at before the push is no ref, and was the one thing the second read left out against that rule. The other three hold: another local branch, a tag, and a remote's other branch as the clone knows it all stay after the delete. The paste-ready check asks git whether the pushed branch still contains the older commit. In its place `readLossToRemove` holds the rule itself: it reads the list without the push and the list as the refs stand now, one after the other, and gives the first only where it names every commit of the second. Whatever takes away what held a commit then refuses the delete, and a read of git that fails throws, so nothing is deleted. A removal that deletes the work items goes through the same read. The four cases "refuses a delete that would lose an older commit the remote held at the press" in `daemon-open-taken-away.test.ts` hold the three ways of the finding for a delete and the first for a removal that deletes. They are red with the sources of d57e8ee0a on the answer `done`, and four breaks of the two reads are red, none survived. `gaps.md` *Not done* says that a branch gone from the remote is not known before a fetch brings it. Both editions of `docs/architecture` name the refusal; `changelog.md` and `user-flow.md` were read and stay true. Cases that drive another program: `apps/desktop/test/daemon-open-taken-away.test.ts` "refuses a delete that would lose an older commit": the press and the change of the remote before the push stand on the push held in the remote's hook, shown reached by the hook's file and the stage in the lists; the change after it stands on the sending's end, shown reached by the wait on the stage taken off the chain or ended; the act's turn stands on the fetch, which the case awaits; the last reads on the act's answer, awaited
location: `apps/desktop/src/daemon/worktree-loss.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`
```

## Confirmations

```aicd
confirms: round-21#1
```
What holds: the probes of round 21 were run again at the target. A delete and a removal that deletes, read during the push and pressed after it landed, or pressed during it with a later turn, end in `done`, name the branch, and no pull request opens. The same holds after a press of "Open pull request". Finding 1 is a defect the fix brought and not this one standing.

```aicd
confirms: round-21#2
```
What holds: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md` holds the refusals during a merge or an opening for the removal, the delete and the archive, and the branch in the answer. Read.

```aicd
confirms: round-21#3
```
What holds: the archive after an adopted merge stands at the end of its case in `apps/desktop/test/chain-pull-request-merge.test.ts`. The case passed at the target. Round 21 saw the same assertion red with the note's end taken out.

```aicd
confirms: round-21#4
```
What holds: `node scripts/records-check.mjs origin/release/next` reads the records of this branch and names the round, the gate and the inspection that are owed.

What matched: apart from finding 1, no loss passes the second read unnamed. The second read hides nothing the first one shows but the older commit: it leaves one remote branch out, which can only make its list longer, and reads the files, the submodules, the stored copies and the worktree again as they stand. The delete goes on only where the whole stamp is the one the person read. So what goes is always in the list they read, or on a branch that stays. By this:

- a commit, a changed file, an untracked file or a stash made meanwhile gives another stamp, and the delete is refused. The cases of the fix pass hold the commit, the changed file and the stash, and the untracked file is read by the same status;
- a push that ended in an error left the clone's branch of the remote as it was, so the second read says what the first said;
- a push writes one branch, so none lands in part;
- of two pushes noted at once the act is given the first. Where the second wrote another branch, the stamps differ and the delete is refused once;
- a push of another work item that brings these commits to another branch of the remote shortens the list, and the delete is refused once;
- a fetch that moves another branch does the same, or changes nothing.

What matched: what is lost is judged by the first read. A commit the remote now holds needs no force, and the person cannot press without it where the list they read names work (`renderer/view/removal.ts#deleteChoice`). Read.

What matched: the removal reads the pushes at its press, in the step that reads what its answer says of them, before its turn. Read, and by the cases of a removal that deletes.

What matched: the three cases of `gaps.md` *Not done* in which a delete is still refused once. The person reads `What the delete would remove has changed. Read it again.` The dialog reads the loss anew at every refusal (`renderer/renderer.ts#readAgain`) and shows the shorter list, with its button on for the next press. Where they had closed the dialog, the status line names the delete and the work item before that sentence. It does not say that Owlery's own push was the change. It tells them what to do, and nothing is lost by it.

What matched: the chain's sentence while it waits, `The pull request stage waits, since work item 1 is being deleted. It goes on if that is refused.` It goes where the act has its answer: the next turn writes its own sentence. Read, and by the case of S26.

What matched: the merge. Each of the eight conflicts keeps both sides: `agentory/config.json` names the files of both screenshot views, `renderer/removal.ts` imports both, the counts and the order of the shots in `test/screenshot-command.test.ts` are those of both views together and its case passed, and `docs/design.md` with its Korean twin holds the passages of both. The dialog that ends the daemon, which the base changed, uses the shared parts of this branch's dialogs without the words of a wait, and its own words stand in a place of their own. A daemon that ends drops a delete that waits, as before the merge. Nothing else of the base meets the looks before a merge, a push or an opening.

`node apps/desktop/scripts/case-candidates.mjs --new 6eff3de41`, the base round 21 used, now prints the cases the merge brought too, which this round does not judge. Against `origin/release/next` it prints four pairs and one export:

- the pair of `daemon-open-taken-away.test.ts:188` and `:270` stands for the reason round 21 gives;
- the pairs of `daemon-line-comments.test.ts:218`, `daemon-archive.test.ts:170` and `daemon-archive-panes.test.ts:115` are of phase 2, and stand as the rounds of that phase judged them;
- the export `VIEWS` of `screenshots.ts:13` stands, since the type `View` and the list of the shots in that file are made from it.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` it still holds the acts on a work item, and grew by the push a delete is given, while what the push is stands in `work-item-writes.ts` and what the loss leaves out in `worktree-loss.ts`.

Cases that drive another program:

- `apps/desktop/test/daemon-open-taken-away.test.ts` "has a delete carried out whose turn comes once the push", "has a delete carried out whose push landed where the remote held an older commit" and "refuses a delete for": the press and the change after it stand on the push held in the remote's hook, shown reached by the hook's file and by the stage in the lists; the turn on the push having landed, shown reached by the stage taken off the chain; the reads after it on the act's answer, awaited
- `apps/desktop/test/daemon-open-taken-away.test.ts` "has a delete carried out that the person read during the push" and "is refused where a delete the person read during the push": the read of the loss stands on the held push, shown reached by the hook's file; the press on the landing, shown reached by the wait on the list `gh` is asked for after it; the last reads on the answers and the chain's end, awaited
- `apps/desktop/test/daemon-open-taken-away.test.ts` "is refused where a delete is pressed while its push runs": the press stands on the held push, shown reached by the hook's file; the release on the press's arrival, shown reached by the answer to the message behind it; the reads on both answers, awaited
- `apps/desktop/test/daemon-open-taken-away.test.ts` "waits for the answer of a delete": the sentence of the chain is read after the span round 21 weighed, which only grows on a slow machine
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected": the archive stands on the merged state in the lists, which the adoption stores in the step before it lets the work item go, shown reached by the wait on the lists and the requests answered after it
- none in `apps/desktop/test/work-item-writes.test.ts`, `apps/desktop/test/merge-waits.test.ts`: calls in the case's own process; `apps/desktop/test/taken-away.ts`: its new acts are read with the cases above; `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`: the merge's resolution joins two lists and drives nothing new

Carried and not established again: what round 21 found of the looks before a merge, a push and an opening, whose code the fix pass changed only by the older commit it reads before the look at the head.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
| The screenshots of the merged tree | `agentory/config.json` *Check inputs* | the orchestrator, by the rule of `CLAUDE.md` on a heavy check |

## Probes

| Command | Result |
|---|---|
| `test_tmp_moved.test.ts`, in `apps/desktop` through `node scripts/test-in-electron.mjs`: the remote holds the commit before the head, the push is held at the remote, "Delete" is pressed with a change of the repository ahead of it, and the remote's branch is deleted or moved after the push landed, or moved before it, with a fetch that prunes | Three deletes `done`. The loss had named the head alone, and the commit before it stands on no branch of the clone and on none of the remote |
| The same with the fix of finding 1, beside `daemon-open-taken-away.test.ts` with the proposed case and `worktree-loss.test.ts` | The three deletes refused; 56 cases passed |
| The proposed case at the target, `-t "somebody else"` | 2 red, on `done` in place of the refusal |
| `test_tmp_both.test.ts` and `test_tmp_dialog.test.ts` of round 21 at the target | Each act `done` with the branch named, and no create. Two of the six probe cases ended red on a last line of their own, as in round 21, which asks for a work item the act had by then deleted or archived |
| `dialog-wait`, `view-removal`, `screenshot-command`, `worktree-loss`, `work-item-writes`, `merge-waits`, `pull-request-send-head`, `chain-pull-request-merge`, `daemon-open-taken-away`, `daemon-repositories`, `daemon-submodule-delete`, `held-daemon` and `chain-act-refused` at the target | 13 files, 211 cases passed |
| `node scripts/file-sizes-notice.mjs --grew 6eff3de41` | `daemon-work-items.ts` 880 lines; the other files past the guide are those of round 21 and those the merge grew |
| `git merge-tree --write-tree HEAD origin/release/next` | Clean |
