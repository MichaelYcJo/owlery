# Inspection: 1798111404-a-branchs-new-name-reaches-its-records

Every run below ran in clones of the inspector's own, in `apps/desktop`, at `5736e387e`, or at `43ab9b021` where its row opens with "Run 2". A break replaced the text named, ran the file, and was put back. "At the base" is the clone with `apps/desktop/src` restored from `f106e7c1a` and the cases of HEAD.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| C6: a chain that ignores the answer `turns` runs a stage at the head that names the old branch, and a case fails | `trail/rounds/round-1.md` finding 3, `answer:` | `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts` with `if (named.is === "turns") continue;` deleted | holds: C6 alone failed, at line 166, where a stage had started |
| A work item in no request is asked nothing, red with the condition broken | `trail/rounds/round-1.md` finding 1, `answer:` | the same file with `held.item.request !== null` replaced by `true` | holds: the case of finding 1 alone failed, on `parked` |
| The hotfix sentence with a cleared head, red with the old comparison | `trail/rounds/round-1.md` finding 2, `answer:` | `node scripts/test-in-electron.mjs test/pull-request-press.test.ts` with `offer.offers === "hotfix"` in place of `hotfix !== null` | holds: the case of finding 2 alone failed |
| The chain's stop on a refused name is held | `trail/phases/phase-2.md`, the mutations of `daemon-chain-run.ts` | `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts` with the `stops` line deleted | holds: C2 alone failed |
| The chain's own run holds no try of the name | `trail/phases/phase-2.md`, the mutations of `word-commit.ts` | `node scripts/test-in-electron.mjs test/word-commit.test.ts` with `runs()` in place of `{ ...runs(), chain: false }` | holds: C6's decision case failed |
| Nothing is written at the step `route` | `trail/phases/phase-2.md`, the mutations of `stages-before-build.ts` | `node scripts/test-in-electron.mjs test/stages-before-build.test.ts` with `"route"` taken out of the guard | holds: one case of J3 failed, at line 548 |
| A refused press has the name's commit tried at once | `trail/phases/phase-2.md`, the mutation of `daemon-open-pull-request.ts` | `node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 'new name waits'` with the call of `tryWord` deleted | holds: P1 failed |
| A failed commit of a route's change takes the change alone back | `trail/phases/phase-1.md`, the mutations of `daemon-route.ts` and `route-change.ts` | `node scripts/test-in-electron.mjs test/daemon-route-commit.test.ts -t 1936` with the whole file written back, and `test/route-change.test.ts` with `true ?` in `takenBack` | holds: W1 failed in the first and W2 in the second |
| A worktree on another branch refuses the rename | `trail/phases/phase-1.md`, the mutations of `renamed-routing.ts` | `node scripts/test-in-electron.mjs test/renamed-routing.test.ts` with `const elsewhere = false;` | holds: the case of N3 and N4 failed |
| The cases of the two issues fail against the code before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, the cases they name | at the base, `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts test/daemon-branch-rename.test.ts test/daemon-branch-name.test.ts test/daemon-route-commit.test.ts test/daemon-open-pull-request.test.ts -t "1959\|1936\|N3\|N4\|N6\|P1\|P2\|P3"` | holds: C1, C2, C3, C6, C7, C8, J1, the chain's case of J3, N1, N3, N4, N7, W1, W3, P1, P2 and P3 failed. C4, N6, N8 and the case of finding 1 passed, and hold behaviour the change keeps |
| `routeRenamed` and the case that a rename goes on over a folder that takes no write are gone, and no text states that rule | `frame/design.md` `## Removes` | `git grep -n -i -E "routeRenamed\|could not write the routing\|renamed branch was not written\|renamed all the same\|rename goes on" -- ':!agentory/threads'` | holds: nothing printed |
| "New inspection" opens the pull request once it is cleared | `changelog.md`, the item on "Open pull request" | a probe on the cleared work item of `test/daemon-open-pull-request.test.ts` with `Destination` `stop before the pull request`: its inspection cleared, the branch renamed under a hook that refuses, the hook taken out, "Open pull request" pressed, then "New inspection" | does not hold: the press was refused and the new inspection cleared the head, and the chain rested with no call of `gh pr create` and no pull request stored. A second press of "Open pull request" opened it |
| Run 2: the sentence of the first verdict now holds: the chain opens the pull request where the route goes that far, and otherwise the person presses again | `changelog.md`, the item on "Open pull request" | read against `apps/desktop/src/daemon/chain/pull-request.ts#pullRequestOwed`, with P1 of `test/daemon-open-pull-request.test.ts` for a route that opens one and the probe of the row above for one that stops at the branch | holds. No other sentence of `changelog.md` states the old one |
| Run 2: before `bc77d05bd` the case could fail on a slowed process, and after it does not | the message of commit `bc77d05bd` | `node scripts/test-in-electron.mjs test/chain-gate.test.ts -t "starts no command where the head moved"` under `OWLERY_TEST_SLOW=1`, 8 times at each of `5736e387e` and `43ab9b021` | holds: 3 of 8 failed before, each with a second run of the gate, and none of 8 after. The whole file then passed under the same setting, 26 cases |
| Run 2: the read the case holds, `rev-list --reverse --parents`, is the chain's own and comes after its read of the head | the comment in `apps/desktop/test/chain-gate.test.ts` | the same case with each git command the daemon starts written to a file: for 3 s and a new commit while the chain was stopped, and then from the chain's start to the hold | holds: the lists alone started 180 commands or more, two of them reads of `trail/gate.md` and none this `rev-list`. The lists reach it only for a cleared inspection or a route with no inspection (`apps/desktop/src/daemon/inspection-state.ts#inspectionAt`, `#routeAt`), and this work item has neither. `apps/desktop/src/daemon/chain/standing.ts#standingOf` makes it with the head it was given |
| Run 2: the case still fails where the product runs the command over a moved head or a loose file | the case's name in `apps/desktop/test/chain-gate.test.ts` | `node scripts/test-in-electron.mjs test/chain-gate.test.ts -t "starts no command where the head moved"` with each of the two refusals of `apps/desktop/src/daemon/stage-records.ts#gateOwed` taken out in turn | holds: without the refusal of a moved head it failed at line 536, and without that of a loose file at line 539, each with a second run of the gate |
| Run 2: `bc77d05bd`, which no round read, against the two judged clauses of a small change | commit `bc77d05bd` | the breaks of the row above, and a read of its diff | both hold: the case fails with what it guards taken out, and the change is to one test file and alters no format another program reads |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1959: a chain that starts while a name waits commits it before its first stage, or stops and says why | `apps/desktop/src/daemon/daemon-chain-run.ts`, the call of `commitName` before the head is read; `apps/desktop/src/daemon/word-commit.ts#nameRefusedSays` | holds |
| #1959: a case with a refused commit, the hook taken away, and a chain that runs to its pull request with the name committed before the inspection | `apps/desktop/test/chain-branch-name.test.ts`, C1 | holds |
| #1959, comment of 2026-12-24: the questions and the look step a judgment owes are written at the chain's next run, whichever commit took it to the head, with a case for each | `apps/desktop/src/daemon/stages-before-build.ts#commitRouteOwes`, called before the turn acts on any step; J1 and J3 of `apps/desktop/test/chain-branch-name.test.ts` | holds. A work item in no request is asked nothing, since a question of the batch is answered through its request alone |
| #1936: the window says that the routing still names the old branch and why, or the rename is refused before the branch moved | `apps/desktop/src/daemon/renamed-routing.ts#routingFound`, `#routingTried` and `#routingRenamed`, called in `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | holds: refused before git renames, and said in `done` where the write fails after |
| #1936: a case with a routing that cannot be written | `apps/desktop/test/daemon-branch-rename.test.ts`, N1; `apps/desktop/test/daemon-branch-name.test.ts`, N7 | holds |
| #1936, first comment: the write-back of a failed route commit keeps what a rename wrote meanwhile | `apps/desktop/src/daemon/route-change.ts#takenBack`, `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.routeCommitted` | holds |
| #1936, second comment: a rename while the folder is gone | `routingFound`, which reads the branch's head and refuses where a directory there names the branch | holds |

## Notes

No note.

```aicd
target: 5736e387e141be4220af2546095264676a011719 against origin/release/next
Verdict: withheld reason: `changelog.md`, the item that opens "Open pull request" is refused, says that on any branch but a hotfix one the view offers "New inspection", "which opens the pull request once it is cleared". HEAD contradicts it for a work item whose `Destination` is `stop before the pull request`: `apps/desktop/src/daemon/chain/pull-request.ts#pullRequestOwed` gives false there, so the new inspection clears the head, the chain rests with no pull request, and the person presses "Open pull request" again. The sentence owes the condition.
```

```aicd
target: 43ab9b0216b18839fcabeb74b3617e08b2014daf against origin/release/next
Verdict: cleared
```
