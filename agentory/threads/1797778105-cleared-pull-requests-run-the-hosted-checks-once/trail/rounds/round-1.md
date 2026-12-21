# Review round 1: 1797778105-cleared-pull-requests-run-the-hosted-checks-once

```aicd
target: 1bead55f7 against origin/release/next
```

The round reviewed the branch against `origin/release/next`, whose tip `c2b56d603` is the merge base, so `git diff origin/release/next 1bead55f7` is the work item's whole change, the resolution of the merge `c972d7474` among it. This is the first round of the work item, so it carried no fact from an earlier round and re-established each one it uses. In the commands below, `<clone>` is the round's own clone of the branch at `1bead55f7`, made with `git clone --no-local` in the round's scratch directory, with the worktree's two dependency directories copied into it.

## Findings

### 1. The `Merge` row the pull request stage hands to the take of the turn is held by no case, so a stage that passed `Owlery` whatever the routing says would ship green

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:322`, `apps/desktop/test/daemon-stage-turn.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts test/daemon-bring-up.test.ts` in `<clone>/apps/desktop` with `apps/desktop/src/daemon/daemon-pull-request.ts:322` reading `merge: "Owlery"`, 29 of 29 cases passed; read `apps/desktop/src/daemon/daemon-pull-request.ts:278-280`, `apps/desktop/src/daemon/daemon-pull-request.ts:626-629`, `apps/desktop/src/daemon/daemon-bring-up.ts:163-170`, `apps/desktop/src/daemon/daemon-bring-up.ts:184-190`, `apps/desktop/src/daemon/base-bring-up.ts:108`, `apps/desktop/test/bring-up-world.ts:41-58`
```

Why it matters: `PullRequestSubject.runPullRequest` reads the routing once at the head it sends, and hands its `Merge` row to `BringUpSubject.onStage` at `apps/desktop/src/daemon/daemon-pull-request.ts:322`. That hand-over is the one seam between the stage and the take. It is the only read that keeps a work item whose routing does not give Owlery the merge from taking the turn at its stage: `turnFreed` reads the person's choice in the window and not the routing, so it lets such a holder stand at every other work item's read (`apps/desktop/src/daemon/base-bring-up.ts:108`, `apps/desktop/src/daemon/daemon-bring-up.ts:184-190`). Only the holder's own next read of the watch frees it, through `onRead(item.id, { given: false })` at `apps/desktop/src/daemon/daemon-pull-request.ts:627-628`. This work item's own `routing.md` answers `Merge` with `the orchestrator`, so a person who chose the merge in the window for a work item routed so is the case. With the row broken to `Owlery`, that work item takes the turn at its stage. A work item of the base made before it is then read first in the next read of the watch, and it waits behind a work item whose merge Owlery does not owe. Its pull request carries a sentence naming that work item, and its bring-up waits until the holder's own read. The logic cases of `apps/desktop/test/base-bring-up.test.ts` and the subject's case in `apps/desktop/test/daemon-bring-up.test.ts` hold `takesAtStage` and `onStage` given the row, and neither reaches the line that passes it. The build ran the same break and named it as survived, in `trail/phases/phase-1.md` and in `gaps.md` `## Not done`. The run above shows it survives at this round's target too. This is the *Regression test* row's finding in `skills/code-review/SKILL.md` *Probes and regression tests*.

The build's account says that such a case needs a world whose waiting work item is made before the holder, and whose holder's routing keeps the merge with the person while the choice in the window gives it to Owlery. `apps/desktop/test/bring-up-world.ts#broughtCleared` already builds that world. It takes the titles in the order the work items are made, and a second argument of files that each work item's worktree commits before its chain runs. The store it writes gives every work item the merge in the window (`apps/desktop/test/bring-up-world.ts:58`).

```text
A case in apps/desktop/test/daemon-stage-turn.test.ts, on a world of its own:
- built by broughtCleared(["Waiting work", "Taking work"], [{}, { <the taking work
  item's routing.md path>: <its routing with the row "| Merge | the person |"> }]),
  so the waiting work item is made first and read first, and the taking one's
  routing keeps the merge with the person while the store's route chooses the merge;
- the waiting work item stores an open pull request at its head, pushed there, with
  its checks passed, and the remote's release/x moves by a commit no gate's input
  holds, as `started` does;
- the taking work item's chain runs its pull request stage alone and rests, and
  `gh pr create` opens its pull request;
- the watch reads every pull request once (`readAll`);
- then the waiting work item's chain merges the base (`merged(waiting)` reads
  [its head, the moved commit]), and its pull request never carries
  `${TIP} ${behindSays(BASE, "Taking work")}`.
Shown red with line 322 of apps/desktop/src/daemon/daemon-pull-request.ts reading
`merge: "Owlery"`: the waiting work item reads the behind sentence and is not
brought up at that read.
```

```aicd
verdict: fixed 75889ee89
answer: The case "is taken by no work item whose routing keeps the merge with the person" in `apps/desktop/test/daemon-stage-turn.test.ts` now holds the `Merge` row the stage passes at `apps/desktop/src/daemon/daemon-pull-request.ts:322`, on a world `broughtCleared` builds with the waiting work item made first and the taking one's routing answering `Merge` with `the person` while the store gives Owlery the merge (`broughtCleared`'s new `keeps` argument, `apps/desktop/test/bring-up-world.ts`). The record's case as written stayed green on the break, since the holder's own read of the watch frees the turn at `onRead(item.id, { given: false })` before its merge turn, whatever order the reads take, so the case also has GitHub fail every `gh pr view` of the holder after its stage (`turnGh`'s new `view-fails-<number>`), and fails on the hold behind the holder in place of a time-out. Seen red with `agentic mutate src/daemon/daemon-pull-request.ts --timeout 900 --replace 'merge: rows?.merge ?? null' 'merge: "Owlery"' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts -t 'routing keeps the merge with the person'" --out <scratch>/mutants-merge-row-3` at 75889ee89, which printed `red: the cases failed against the mutation (exit 1) (13.9s)`, its failing line `expect(read).toEqual(...)` receiving the sentence that names "Taking work"; no mutant of the fix survives. The narrow set `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts test/daemon-bring-up.test.ts test/daemon-merge-leaves.test.ts` in `apps/desktop` passed 37 of 37 at 75889ee89, and `pnpm run typecheck` exited 0; the repository declares no `Fast checks` key. `gaps.md` *Not done* keeps only the take's place after the stage's throw. The sentence of `trail/phases/phase-1.md` *The seam the change touches* that says the `Merge` row's break survived states its commit, `9e28755fa`, and stands; HEAD holds the case above.
location: `apps/desktop/test/bring-up-world.ts`, `agentory/threads/1797778105-cleared-pull-requests-run-the-hosted-checks-once/gaps.md`
```

## Confirmations

What matched: whether the change does what the issue asks, as `## The narrowing (2026-12-21)` of #1081 leaves it, that a delegated work item takes its base's turn once its pull request stage has opened the pull request and holds it while the checks run, so no other work item of that base is brought up beside it, and the next is brought up once it merges. Read: the stage asks for the take after it stored the pull request it read and before it returns (`apps/desktop/src/daemon/daemon-pull-request.ts:306-322`). The take keys the turn by the stored pull request's base as GitHub names it, the key `onTip` and `onRead` use (`apps/desktop/src/daemon/daemon-bring-up.ts:163-170`). `turnFreed` keeps the turn while the checks read `pending` and frees it at `passed`, `failed`, a merged or closed pull request and a stopped chain (`apps/desktop/src/daemon/base-bring-up.ts:108-113`). Executed: with the ask taken out of `runPullRequest`, 4 of the 7 cases of `apps/desktop/test/daemon-stage-turn.test.ts` failed, each waiting for the sentence that names the holder (`## Probes`).

What matched: whether what worked before still works. Read: the stage itself waits for nothing new, since the ask comes after the stage's push, its `gh pr create` or `gh pr edit` and its stored read, and a stage that failed throws before it (`apps/desktop/src/daemon/daemon-pull-request.ts:320-322`). A stage that sends nothing returns before the ask, as does a pull request that already carries the head (`apps/desktop/src/daemon/daemon-pull-request.ts:281-284`). The bring-up's own take in `onTip` is unchanged (`apps/desktop/src/daemon/daemon-bring-up.ts:143-144`). The merge `c972d7474` resolved only the import line of `daemon-bring-up.ts`, and kept both sides' names, as its message says (`git show c972d7474`). `#920`'s hand-over of a merge git cannot make takes the turn back from a holder that took it at its stage, and its pass that made no merge frees it. The case `ecf45b845` added holds that, and went red at its first assertion of the holder, `apps/desktop/test/daemon-bring-up.test.ts:327`, with the take in `onStage` broken (`## Probes`).

What matched: the concurrency axis. `onTip` awaits the chain's start between its read of the holder ahead and its take (`apps/desktop/src/daemon/daemon-bring-up.ts:134-144`), and `onStage` runs from the chain, outside the watch's turn of the base that orders the `onTip` calls (`merge-turns.ts`). Read: a stage that ends inside that await finds no holder and takes the turn, and `onTip`'s later take writes its own work item over it. The outcome is the one a stage that ended after `onTip`'s take would have had, since that bring-up was decided first, and a refused start leaves the stage's turn standing, because `leaves` frees only the refused work item's turns. No other await stands between a read of the holder and a take in `onStage` (`apps/desktop/src/daemon/daemon-bring-up.ts:166-169`).

What matched: the seams the diff touches, listed from the diff. These are `runPullRequest`'s ask of `onStage`, the `Merge` row the ask passes, and the turns `onStage` shares with `onTip` and with `#920`'s hand-over. The round broke each. The first and the third went red, and the second survived, which is finding 1.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The 7 lines this work adds are the stage's one ask of the bring-up and its comments, and the judgment and the take stand in `base-bring-up.ts` and `daemon-bring-up.ts`, so the file still holds the one subject of the pull request stage and the watch's reads of it.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line at the target, so no case of this change is a candidate the command names `gated`, `unreached`, `unasserted` or `paired`, and the round judged no line of it.

What matched: each new test against its group. The cases of `takesAtStage` in `apps/desktop/test/base-bring-up.test.ts` are the only cases of that function, and they hold the `Destination` row, which no other case does. The subject's case in `apps/desktop/test/daemon-bring-up.test.ts` holds the reads `turnFreed` makes of a holder that took the turn at its stage, which no case through a daemon holds. The cases of `apps/desktop/test/daemon-stage-turn.test.ts` hold the stage's ask, which neither of those reaches. No test file of the change declares `TARGET`, so no pair of `agentic layout --pairs` applies.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of phase 1, on a repository on GitHub, which the round cannot take, since it pushes branches and opens pull requests | `gaps.md` *Not verified*, its first row | the orchestrator, before the preflight |
| The whole suite, the repository-wide lint and the typecheck over the merged tree, which the round does not run; the suite stays `unverified` as the build labelled it | `gaps.md` *Not verified*, its second and third rows | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts` in `<clone>/apps/desktop`, with the ask `await this.bringUp.onStage(...)` at `apps/desktop/src/daemon/daemon-pull-request.ts:322` taken out | 4 of 7 cases failed, those of A1 to A3, A4, A8's press of "Retry pull request" and A9, each by a time-out waiting for the waiting work item's sentence that names the holder. The cases of A5, A8's press of "Open pull request" and A10 passed |
| `node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts test/daemon-bring-up.test.ts` in `<clone>/apps/desktop`, with `merge: rows?.merge ?? null` at `apps/desktop/src/daemon/daemon-pull-request.ts:322` reading `merge: "Owlery"` | 29 of 29 cases passed: no case failed on the break (finding 1) |
| `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t "holds the turn a work item took at its stage through the bring-up"` in `<clone>/apps/desktop`, with the take in `BringUpSubject.onStage` at `apps/desktop/src/daemon/daemon-bring-up.ts:169` made to run never | the case of `ecf45b845` failed at `apps/desktop/test/daemon-bring-up.test.ts:327`, where it expects the work item of id 10 to wait behind "Work 7", and got a merge |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` in the worktree | named `apps/desktop/src/daemon/daemon-pull-request.ts`, 923 lines past the guide of 800, 916 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` in the worktree | printed nothing, exit 0 |
