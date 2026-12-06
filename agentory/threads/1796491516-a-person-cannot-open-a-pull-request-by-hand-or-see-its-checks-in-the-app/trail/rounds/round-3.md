# Review round 3: 1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app

```iadd
target: 03ddf82e93d5743fe09c18c043d1728603b5e271, fixes 1b6c834f..03ddf82e
```

This round reads `1b6c834f..03ddf82e`: the orchestrator's frame fix of round 2's finding 2 (`60799893`) and its close (`bc5cf907`), the crafter's fix pass of findings 1 and 3 (`08713bf9`, `faa9029b`, `66db1b3a`, `9a8b33c6`, `c14273c8`, `2629f2c2`), and the orchestrator's records for finding 3 (`03ddf82e`). The new units are `daemon-pull-request.ts#PullRequestSubject.followHead`, `pull-request-send.ts#followCleared` and `pull-request-send.ts#replaceSections`, which the fix cut out of `sendHead` with no change of behaviour, and the three cases of the watch in `daemon-open-pull-request.test.ts` from line 272. The range holds no merge of the base. The base has moved to `9f5ff5a1` since the branch's last merge at `15fe2247`, and the spawn prompt left that merge out of this round.

Carried from rounds 1 and 2 as coordinates and not judged again: where the press, the stage and the watch live, the check's reading of the prefix at the base, and the press's order of re-read, push and store. Re-derived at the target: each close of round 2, every verdict on the watch's rewrite, and the frame's texts against HEAD.

## Findings

### 1. A rewrite that fails once is never tried again in the daemon's life, so one failed `gh` call leaves the body stale and the check failing at that head

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:94`, `apps/desktop/src/daemon/daemon-pull-request.ts:413`, `apps/desktop/src/daemon/daemon-pull-request.ts:417`, `apps/desktop/src/daemon/daemon-pull-request.ts:425`, `apps/desktop/test/daemon-open-pull-request.test.ts:344`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:94-95`, `apps/desktop/src/daemon/daemon-pull-request.ts:385-387`, `apps/desktop/src/daemon/daemon-pull-request.ts:399-431`, `apps/desktop/src/shared/pull-request-offer.ts:35`, `apps/desktop/test/daemon-open-pull-request.test.ts:344-359`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:199-204`; executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/pull-request-send.test.ts` in `apps/desktop` of a clone at the target; executed `git grep -n -i -E "not tried again|tried again|rewrite of a head once|ask gh again|asks gh to edit it again|follows\b" -- apps docs agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app ':(exclude)agentory/threads/*/trail/rounds'`
regression: round-2#3
```

Why it matters: the unit is `daemon-pull-request.ts#PullRequestSubject.followHead`. The frame's new `change` of `docs/architecture.md` *Records are committed to the repository* says the daemon rewrites both sections "each time its watch reads an open pull request at a head the daemon did not send that is the branch's head and holds a cleared inspection, so neither falls behind the records" (`frame/design.md:203`). The fix took a one-try rule that the frame never stated: where `followCleared` throws, the catch marks the head in `follows` (`daemon-pull-request.ts:425`). The guard then returns at that head on every later read (`:417`). `follows` is a map in memory, so only a daemon restart or a new head lifts the mark.

A `gh pr edit` that fails once is enough to leave the body stale. The cause can be a network drop, an error from GitHub's API or the call's time limit. The case at `daemon-open-pull-request.test.ts:344` uses exactly such an error, "GraphQL: something went wrong", and asserts that no later read tries again. The body then keeps the earlier verdict block at a cleared head GitHub carries. So the check `inspection` refuses the section, which is round 2's finding 3 again for that head. The failure reaches only the daemon's log (`:426`). The stored pull request's `failure` stays null, so the view shows a failed check and no reason. The person has nothing to press, because the control offers nothing for an open pull request (`pull-request-offer.ts:35`). Under a routing that sends the chain to no pull request, the person's ways left are a new commit with a new inspection, a restart of the daemon they do not know to make, or an edit of the body on GitHub by hand.

A failure that holds at every try, such as a body that holds a marker twice, is why the fix stopped asking. That reason is met by a wait between tries, and no ban is needed. The watch already reads such a pull request every `prPollMs` while its head is not the commit sent (`:387`), so a try at most once per `prRestPollMs` costs one `gh pr list` and one `gh pr edit` per five minutes per work item.

The class was listed from each way `followHead` gives the read back unchanged at a cleared head GitHub carries. A second open pull request (`pull-request-send.ts:157`) and a missing records folder (`daemon-pull-request.ts:419`) mark nothing, so the next read tries again. A daemon that closes during the call loses the mark with the process, so the next daemon tries again. Only the catch at `:425` stops the tries. The `git grep` printed the statements of the one-try rule that the fix owes: the field's comment at `daemon-pull-request.ts:94`, the docstring at `:413` and the case's title at `daemon-open-pull-request.test.ts:344`. It also printed round 2's close block, a record no later step acts on, and `record-times.ts:85` and `docs/architecture.md:347`, which are other subjects. The search runs on wordings, so it is a sample.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts:94-95, the field
  // The head on GitHub whose body's rewrite failed, by the work item's id, with when it failed, so the watch asks gh again at that head only once `prRestPollMs` has passed (`followHead`).
  private readonly follows = new Map<number, { head: string; at: number }>();

// :413, the docstring's last sentence
   * as it was, and that head is tried again only once `prRestPollMs` has passed since the failed try (`follows`).

// :415-417, the guard
  private async followHead({ item }: Held, read: PullRequest, cli: GitHubCli): Promise<PullRequest> {
    const reading = this.branches.get(item.id);
    const failed = this.follows.get(item.id);
    const now = this.options.now ?? Date.now;
    if (item.branch === null || reading?.head !== read.head || reading.inspection?.state !== "cleared" || (failed?.head === read.head && now() - failed.at < (this.options.prRestPollMs ?? PR_REST_POLL_MS))) return read;

// :425, the catch
      this.follows.set(item.id, { head: read.head, at: (this.options.now ?? Date.now)() });
```

`PR_REST_POLL_MS` is already imported at `daemon-pull-request.ts:31`. The case at `daemon-open-pull-request.test.ts:344` owes two changes. First, `pressedForTheWatch` takes the rest wait as an argument, with a default of 100. The case passes a rest wait longer than its four reads, keeps its assertion of one try, and is retitled to say that the watch tries a failed rewrite again only after the rest wait. Second, a new case keeps the rest wait of 100. It lets the first `gh pr edit` fail, then answers the next one with exit 0, and waits for `pullRequest.pushed` to read the cleared head with two edits made. That case assumes the stand-in's `answer("edit", …)` replaces the earlier answer (NAME NOT IN TREE where it does not: `test/chain-run.ts#ghStandIn`'s answers were not read for that). It is seen red against the target, whose mark never lifts.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: in `open-pull-request-way-back-view.test.ts`, the click of the work item's line at `:86` now waits for that line in `#repositories` (`:85`). The press of "New inspection" at `:99` waits through the refusal's wait at `:95`, which asks that the control shows and that its button is enabled. The press of "Open pull request" at `:107` now waits at `:101` for `#inspection-says` to read "The inspector cleared ". That sentence is `chain/says.ts:114#clearedSays`, which `rest` stores at `daemon-chain-run.ts:354`. `rest` is synchronous, and the `return` reaches the `finally` that deletes the chain from `chains` (`daemon-chain-run.ts:408-409`) in the same turn, so no press can arrive between the sentence and the delete. The store the case writes holds no chain (`:64`), so the sentence cannot stand from an earlier run. In `open-pull-request-view.test.ts`, `openView` waits for the inbox line at `:31` before it clicks it at `:32`. The click of `#nav-inbox` at `:30` presses the page's own markup after the wait at `:71`. The class was read again with `grep -n "app\.\(click\|cdp\|evaluate\)\|app.until"` over both files: each click stands after a wait for what it presses. Read; this round ran no built-app file, as the spawn prompt asks, and the close's run with the 8-second hold is the crafter's claim.

```iadd
confirms: round-2#2
```
What holds: *Scope* item 13 (`frame/design.md:52`) names `apps/desktop/test/open-pull-request-way-back-view.test.ts` for the built-app case of #66's control. Phase 3's *Verified by* cell (`frame/plan.md:58`) names the same file among `test:app`'s files. `git grep -n -F "open-pull-request-view.test.ts" HEAD -- <frame>` now prints `design.md:52`, `:90`, `:172` and `:177`, and `plan.md:57` and `:87`, each true at the target. The search for the way-back file prints `design.md:52`, `plan.md:58` and `plan.md:87`. Item (3) of phase 3's row of *Judgments of the run* still says the case stands in its own file "not in `open-pull-request-view.test.ts` as *Scope* item 13 names". That clause now records the judgment that led to the fold. *Scope* item 13 carries the fact, so no reader acts otherwise on it. Executed.

```iadd
confirms: round-2#3
```
What holds: a pull request the press opened at a cleared head is kept in step after the person pushes a later cleared head, whatever `Destination` the routing names. `readPullRequest` calls `followHead` for an open pull request whose head on GitHub is not the commit sent (`daemon-pull-request.ts:385`). `followHead` acts only where the daemon's last read of the branch found that same head with a cleared inspection (`:417`). It composes the body from the records at that head (`pull-request-send.ts#clearedBody`) and replaces the three sections through the one `replaceSections` the stage's and the press's tie use (`pull-request-send.ts:119`, `:135`). It pushes nothing, and it stores that head as the commit sent (`:423`). The run of `daemon-open-pull-request.test.ts` and `pull-request-send.test.ts` at the target passed, 15 of 15. Two mutants of the close's list were run again and were red where the close says: with the head check dropped, at `daemon-open-pull-request.test.ts:320`, and with the count of open pull requests dropped, at `:326` (`## Probes`). The close's sentence that the round's paste-ready way was not taken holds: a rewrite at the stage would fire `edited` at the pull request's old head, whose newest verdict block is the first one. The one-try rule of the same unit is finding 1.

The questions the spawn prompt asked of the watch, each judged at the target:

- **Its race with the chain's stage.** `watched()` leaves out a work item whose chain runs (`daemon-pull-request.ts:340`), and `readPullRequest` stores nothing where the chain started or the stored pull request changed meanwhile (`:392`). A chain started during a follow already in flight can reach the stage only at the step `cleared` under "open the pull request". Both then write and remove the same file, `pullRequestBodyFile(item.id)` (`:268`), with the same text for the same head, and the worst case is one `gh pr edit` that finds its file removed. That needs a start the person makes at the step `cleared` within the follow's seconds, so this round opens no finding on it. A daemon that starts again sees the same window only if a cut chain resumes (`daemon-chain-start.ts#resumeCut`) while the watch's first turn follows the same work item. `followHead` returns at `:417` until the daemon has read the branch. Whether that read lands before the watch's first turn was not read.
- **Its race with the press.** The press re-reads H5, which offers nothing while the stored pull request is open, and the watch reads only a stored open pull request. A watch read in flight therefore never meets a press of the same work item.
- **Whether its `gh pr edit` can fire the check at a head where the body does not match.** The edit fires `edited` (`.github/workflows/owlery-inspection.yml:14`), and the workflow's `cancel-in-progress` leaves the newest run. The body is composed at the head GitHub carries, which the daemon read cleared, so the check at that head reads a matching section. A push that lands between the watch's view and its edit makes the edit's run read the new head with the earlier head's section. That run fails only where the new head's newest verdict block differs. A new head that is not cleared fails anyway, and a new cleared head is followed at the next read, 30 seconds later, since its head is not the commit sent.
- **Two windows.** One daemon runs one watch. `scheduleWatch` starts no turn while one runs (`:293`), and a hello or `readLists` from a second client only makes the pull request due. Two windows never send two rewrites.
- **A daemon restart.** `pushed` is stored, so a head already rewritten is not rewritten again. A rewrite whose `gh` the close cut (`watchCli`'s `ended`, `:264`) stores nothing (`:392`), so the next daemon sends the same body once more. `follows` is lost at the restart, which today is the only retry finding 1 has.
- **The mutant that survives, `if (directory === null) return read;`.** It does not survive the typecheck. With the line removed, `tsc` over `daemon-pull-request.ts` fails with TS2345 at `daemon-pull-request.ts:421` ("Argument of type 'string | null' is not assignable to parameter of type 'string'"), and passes with the line in place (`## Probes`). The broad gate runs that typecheck. At run time the guard and the mutant differ only in whether a missing records folder marks the head as tried, and under finding 1's fix that mark is lifted after the rest wait. No case is owed for it. This answers the row of `gaps.md` *Not verified* that names the guard.
- **One read the change touches outside the press.** The watch also follows a pull request that `findPullRequest` found for a work item that owes a merge, as one a pane's session opened. A pane writes its body through the chain command's `body`, which composes the same sections, so the rewrite agrees with it. While no client is connected, the watch reads only work items that owe a merge (`:346`). A pull request under "stop before the pull request" is then rewritten once a window connects. The `to:` text says "each time its watch reads", which holds.

What matched, the frame's texts against HEAD: *Done when* 7 now says that #66's way back pushes the cleared head only under "open the pull request", and that otherwise the person pushes and the watch rewrites (`frame/design.md:69`). *Done when* 11 names the watch's rewrite after a later cleared head (`:73`). Item (4) of phase 3's row in *Judgments of the run* (`frame/plan.md:87`) says that a hotfix pull request keeps no inspection section until the person pushes the cleared head, and is rewritten once it is pushed. That holds: on a hotfix body with no markers, `withSection` puts the sections first, and the hotfix sentence "concludes neutral on it until an inspection is cleared at its head commit" still reads true below them. The two `change` operations (`frame/design.md:199-210`) quote `docs/architecture.md:341` and its edition word for word in their `from:`, and the Korean `to:` says what the English `to:` says. The search for other sentences that say only the stage rewrites the body was `git grep -n -o -i -E ".{0,160}(rewrites (both|the body|its sections|the sections|an open pull request)|each time a cleared inspection sends|다시 올 때마다|replaces that body|rewrites it at each inspection).{0,160}" -- docs README.md README.ko.md pr-check/README.md apps/desktop/role-bundle apps/desktop/src ':(exclude)agentory/threads'`, with a second search for body sentences in the policy documents. They printed `docs/architecture.md:341` and its edition, which the `change` operations cover. They printed `docs/design.md:565` ("in an open one's it rewrites"), `github.ts:525` and `github.ts:719`, which hold with the watch. They printed the docstrings of the stage, of `sendHead`, of `followHead` and of `followCleared`, which say what each does. No other sentence says that only the stage rewrites the body. The searches run on wordings, so they are a sample. Executed.

What matched, `replaceSections`: the lines it took out of `sendHead` are the lines that stood at `1b6c834f` (`pull-request-send.ts:117-128` there). The error's prefix, the count of the links and the mode of the file are the same. `pull-request-send.test.ts` passed, and so did the press's tie case of acceptance row 8. Executed.

What matched, the new cases against their group: the three cases from `daemon-open-pull-request.test.ts:305` are the only cases of `followHead`. Each holds a guard the others do not: the head, the cleared state and the count, then the one-try mark, then the open state. None repeats a case of the press.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds one subject, the root that builds and wires the daemon's subjects. This range does not change it, and it stands at 993 lines.

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's markup and style. `scripts/file-sizes.mjs` names it as an exception past the limit, and this range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds one subject, the page's entry and its table of the daemon's messages. This range does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` still holds one subject, how the screenshot run opens and waits for each view. This range does not change it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files at the target, `open-pull-request-way-back-view.test.ts` and `open-pull-request-view.test.ts` among them. The spawn prompt asked for no `test:app` run, so finding 1 of round 2 was confirmed by reading. | `apps/desktop/test/open-pull-request-way-back-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts` | The orchestrator, in its runs on the real path |
| The broad gate and the full suite at the head the inspection reads. The suite is `unverified` here. | the whole tree | The orchestrator, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |
| The watch's `gh pr edit` against GitHub, and the check that the edit and the push start at the new head. | `gaps.md` *Not verified*, `frame/questions.md` Q1 | A person, as Q1 names it |
| Whether a chain started while a press is under way can reach the stage beside the press. This round read outside its range that the chain's start waits for no press, since only the daemon's close waits for one (`daemon.ts:856`). It did not read whether the stage then lists the pull request the press is opening. | `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/daemon-open-pull-request.ts` | The orchestrator, which may file it as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree, with the release branch at `9f5ff5a1` | Named `apps/desktop/src/daemon/daemon.ts` at 993 lines (992 at the merge base), `apps/desktop/src/renderer/index.html` at 1673 (1655), `apps/desktop/src/renderer/renderer.ts` at 822 (817) and `apps/desktop/test/screenshots-views.ts` at 876 (861). Exit 0. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/pull-request-send.test.ts`, in `apps/desktop` of a `git clone --no-local` of the worktree at the target, its file list checked as not empty | 2 files, 15 cases passed. Exit 0. |
| The same launcher over `test/daemon-open-pull-request.test.ts`, with `reading?.head !== read.head \|\|` taken out of `daemon-pull-request.ts:417`. `git hash-object` of the file: `b4fe4296` before, `fac5c62f` mutated, `b4fe4296` after. | 1 of 13 failed, at `daemon-open-pull-request.test.ts:320`, an edit where none was expected. Exit 1. |
| The same launcher, with `listed.length !== 1 \|\|` taken out of `pull-request-send.ts:157`. `git hash-object` of the file: `3d02f1c5` before, `a910ddd2` mutated, `3d02f1c5` after. | 1 of 13 failed, at `daemon-open-pull-request.test.ts:326`, an edit beside a second open pull request. Exit 1. |
| `tsc -p test_tmp_tsconfig.json`, a config in the clone that extends `apps/desktop/tsconfig.json` with `daemon-pull-request.ts` as its one file, with `if (directory === null) return read;` taken out. `git hash-object`: `b4fe4296` before, `95aa6184` mutated, `b4fe4296` after. | TS2345 at `daemon-pull-request.ts:421`. Exit 2. The same run over the file as the target holds it: exit 0. |
| `git grep` of round 2's finding 2 and of this round's finding 1, and the two searches for sentences on the body's rewrite, in the worktree at the target | As each section above states. |
