# Review round 16: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: cacc93661ac1df00d94d2147321d9a5112d57ec2 against origin/release/next
```

The round reads phase 3, issue #2200, against the base that now holds phase 2, and what the two phases do together. The behaviour holds: no defect of it was found. The four findings are sentences the diff wrote that say more than the code does or something else than it does. Each fix takes words out or changes a clause, and none changes code.

## Findings

### 1. The architecture says that a pane's session holds the change until it has run every step of the old route, and that a session opens no pull request the route does not hold

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:631`, `docs/architecture.ko.md:631`, `docs/architecture.md:547`, `docs/architecture.ko.md:547`
evidence: read `docs/architecture.md:631`, `docs/architecture.md:547`, `apps/desktop/src/daemon/route-change.ts:331`, `apps/desktop/src/daemon/chain-command-stages.ts:180`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:53`
```

Line 631: the pass commits the change as soon as the session works no more and no agent or stage of its chain stands, which the same paragraph says two sentences before. A session also stops in the middle of its chain, as where it asks the person something in words or is interrupted, so the old route need not be run to its end first. The reader only needs to know why the pass is too late.

Line 547: the command prints `destination`, and the session opens the pull request itself with `gh pr create`. Owlery cannot promise what the session then does, and the phase's own limit in `gaps.md` names a change after `body` that the session does not see. Taking the clause out leaves a true sentence.

```text
docs/architecture.md:631
- A pane's session that runs the chain works all that time, so the pass alone would commit the change only after the session had run every step of the old route.
+ A pane's session works while it runs the chain, so the pass alone would commit the change only once that session stopped.

docs/architecture.ko.md:631
- 칸에서 체인을 돌리는 세션은 그동안 내내 일하는 중이므로, 그 작업만으로는 세션이 옛 경로의 단계를 모두 돌린 뒤에야 바뀜이 커밋됩니다.
+ 칸의 세션은 체인을 돌리는 동안 일하는 중이므로, 그 작업만으로는 그 세션이 멈춘 뒤에야 바뀜이 커밋됩니다.

docs/architecture.md:547
- ..., `stop`, `pull-request` or `merge`, so a session that was started on another answer opens no pull request the route does not hold.
+ ..., `stop`, `pull-request` or `merge`.

docs/architecture.ko.md:547
- ... `stop`, `pull-request`, `merge` 가운데 하나로 출력하므로, 다른 답으로 시작한 세션이 경로에 없는 PR을 열지 않습니다.
+ ... `stop`, `pull-request`, `merge` 가운데 하나로 출력합니다.
```

```aicd
verdict: fixed 43bef6f26
answer: Both lines take the round's words in both editions.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. The release note says that the session had gone through every step of the old route by the time the change was committed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:9`
evidence: read `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:9`, `apps/desktop/src/daemon/route-change.ts:331`
```

It is the fact of finding 1 in the words a person reads at the release. Before the change the session could go through those steps, and it did not where it stopped earlier. The next sentence of the bullet says "could" already.

```text
- Owlery waited until that session had stopped, and the session went through every step of the old route by then.
+ Owlery waited until that session had stopped, and until then the session went on at the old route.
```

```aicd
verdict: fixed 43bef6f26
answer: The bullet takes the round's words.
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`
```

### 3. The protocol says that a choice the routing holds already is refused, also while an earlier change waits

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol.ts:162`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r16.test.ts`, its last case: with a change that waited, the route the routing holds was chosen and answered with `done`
```

The comment of `changeRoute` is the contract of the message, and the diff rewrote another sentence of it. It lists among what is refused "a choice the routing or, with no directory, the stored route holds already". `route-change.ts#changeTaken` now takes such a choice while an earlier change waits for its commit, which is how a person takes a change back, and the comment of that function and the release note say so. The two comments disagree.

```text
- a choice the routing or, with no directory, the stored route holds already,
+ a choice the routing holds already while no earlier change waits for its commit, or, with no directory, the stored route holds already,
```

```aicd
verdict: fixed 43bef6f26
answer: The comment of the message takes the round's words.
location: `apps/desktop/src/shared/protocol.ts`
```

### 4. Two comments of the chain command's `start` say what it does where the pane's environment names a route, as it was before

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command-setup.ts:36`, `apps/desktop/src/daemon/chain-command-setup.ts:218`
evidence: read `apps/desktop/src/daemon/chain-command-setup.ts:36`, `apps/desktop/src/daemon/chain-command-setup.ts:67`, `apps/desktop/src/daemon/chain-command-setup.ts:215`, `apps/desktop/src/daemon/chain-command-setup.ts:250`
```

The comment of `start` says that the routing holds the route of `OWLERY_ROUTE` where no daemon answers, and in the same sentence that it holds today's rows "with no daemon that answers, and where the daemon keeps no work item of the worktree". `routeStanding` reads `OWLERY_ROUTE` in both of those cases, so the second half is false wherever that variable names a route. The comment of `DIRECT_ROUTE_SAYS` names the environment alone, and `start` refuses the direct route the daemon stores as well, and first. Both disagree with the comment of `routeStanding` the diff wrote.

```text
:36
- /** What `start` is refused with where the pane's environment names the direct route, which makes no AICD records. */
+ /** What `start` is refused with where the route that stands is the direct one, which makes no AICD records. */

:218
-  * and with none, with no daemon that answers, and where the daemon keeps
-  * no work item of the worktree, it holds today's rows. It refuses, with nothing
+  * and with none it holds today's rows. It refuses, with nothing
```

```aicd
verdict: fixed 43bef6f26
answer: Both comments take the round's words.
location: `apps/desktop/src/daemon/chain-command-setup.ts`
```

## Confirmations

What matched: the issue. At `owed`, `gate` and `body` the chain command of a pane asks the daemon whether a change of the route waits, starts no step while one does, says so, and has it committed. Read before the frame, over `apps/desktop/src/daemon/chain-command-route.ts:98`, `apps/desktop/src/daemon/daemon-route.ts:373` and the three calls at `apps/desktop/src/daemon/chain-command-stages.ts:331`, `:685` and `:878`.

What matched: a change of the route that waits, beside an act of phase 2 in the same worktree. The round ran a rename with its branch, a delete and an archive that removes the folder, each beside a pane's session at work with a change that waits, and each in three orders: the act queued before the session's ask, after it, and the ask sent once the act was under way. All nine ended, within a second each.

- A rename was done in each order, and the change was committed on the branch of the new name, in the directory that names it.
- A delete was refused in each order with "What the delete would remove has changed. Read it again.", since the change was committed before its last read. The work item, its folder and the change stood.
- An archive whose turn came first was done, the ask was answered "Nothing runs in the work item now: work item 1 is archived, restore it first.", and the change stayed stored with the archived work item. An archive behind the ask was refused as the delete was.

What matched: the turns cannot lock. An act of phase 2 takes the repository's order of changes and then the worktree's turn. A commit of the route takes the worktree's turn, and asks for the repository's order only once that turn has ended and without waiting for it (`apps/desktop/src/daemon/daemon-route.ts:390`), and a pane's ask never does. Nothing that runs inside `routeCommitted` waits for either order. `gate` gives its turn on the machine back before it asks for the commit.

What matched: the commit of a pane's ask looks twice whether the work item still takes one, at the top of its turn and right before the write, so taking out one of the two looks changes nothing a person sees.

What matched: the merge 8e203cf35 changed no file outside the work item's records in its resolution.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines:

- `paired`, `role-bundle-texts.test.ts:552` with `:580`: both stand. One holds what the skill says of `drops`, the other what it says of a changed route.
- `unreached`, `Keeper` of `chain-command-cases.ts:59`: it stands, as the type of what `changed` and `routesKept` of that file take and give.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the chain command's stages, and grew by the look three of its calls take and the destination it prints, while how a changed route is followed stands in `chain-command-route.ts`.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` holds the work items' acts and what runs in them, and grew by what runs beside one pane.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` holds what the bundle's texts say, and grew by one case of them.

Cases that drive another program:

- `apps/desktop/test/daemon-route-commit-asked.test.ts` "is made while that session works": each read of git and of the store stands on the end of the try, shown reached by the answer of the ask, which comes once the try has ended
- `apps/desktop/test/daemon-route-commit-asked.test.ts` "takes a change the person takes back while it waits": the ask stands on the second change, shown reached by the change's `done`; the read of the commit, by the ask's answer
- `apps/desktop/test/daemon-route-commit-asked.test.ts` "is held by an agent of that session": each ask stands on what holds the commit, shown reached by the events handed to the daemon in the same process, and the headless session's end by its message
- `apps/desktop/test/daemon-route-commit-asked.test.ts` "is refused with git's reason where git refuses the commit": each read of the file stands on the end of the failed try, shown reached by the ask's answer
- `apps/desktop/test/daemon-route-commit-asked.test.ts` "is asked for by the pane's own `owed`": the second `owed` stands on the stage the pane told, shown reached by the wait for the lists that carry it
- none in `apps/desktop/test/chain-command-route.test.ts`, `apps/desktop/test/chain-command-setup.test.ts`, `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-gate-leftovers.test.ts`, `apps/desktop/test/chain-command-cases.ts`, `apps/desktop/test/chain-command-run.ts`: the command and its socket in the case's own process; `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/view-decisions.test.ts`: functions; `apps/desktop/test/role-bundle-texts.test.ts`: texts read from the tree

Carried from round 15 and not run again: the whole chain of the command with a change before each call, builds of the command and of the daemon that do not match, and the commit beside files the session has staged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the type check at the target | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:29` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, two lines, each judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, three files past the guide, each judged above |
| `node scripts/test-in-electron.mjs test/test_tmp_r16.test.ts`, a probe of ten cases in the clone: a rename, a delete and an archive, each beside a pane's ask for the commit of a changed route, in three orders, and a change taken back while git refuses every commit | exit 0, ten cases ended, the longest in 2.7 s. The nine answers stand under *Confirmations*. The change taken back was answered `done`, stayed stored as a change, was tried again and stood in the view as refused by git, and once git took commits it was committed with one more line under *Why this way* |
| the same with `test/daemon-route-commit-asked.test.ts`, with a break in the clone: a pane's ask no longer reads at the top of its turn whether the work item takes a commit (`daemon-route.ts:467`) | exit 0, fifteen cases, the same answers: the second look at `daemon-route.ts:509` holds it alone |
