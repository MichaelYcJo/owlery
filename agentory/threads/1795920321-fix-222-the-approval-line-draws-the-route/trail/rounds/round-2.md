# Review round 2: 1795920321-fix-222-the-approval-line-draws-the-route

```iadd
target: fc2c5644, fixes 7d37effc..fc2c5644
```

This round verifies round 1's fix pass. The code it reviews is the range `7d37effc..fc2c5644`: `14e6cb73`, `65e43e29`, the orchestrator's `c144f214` and `375a5e3d`, the memo row of `4747bf28`, and the close blocks of `fc2c5644`. The range holds no merge, and `origin/release/v0.3.0` still stands at `aced9dfb`, the merge base. Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `fc2c5644`, then `trail/phases/` and `trail/rounds/round-1.md`. No `pr.md` stands, and the records' language is English, so no `pr.<lang>.md` is owed.

Carried from round 1, not re-established: the population of work items that carry no route (`daemon.ts:350`, `daemon.ts:3383-3396`, `view.ts:3817`, `view.ts:3821-3823`), and the issue's section *Re-triaged on 2026-11-28*, which round 1 quoted. Re-derived this round: every verdict below, the code at `view.ts:789-800`, both test files by running them, and the frame's statements of the no-route fact by `git grep`.

## Findings

### 1. The changelog and scenario 1 say a work item with no route draws the framer's place only where its records hold a frame, but a question the framer asks also draws it

```iadd
severity: should
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md:8`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:56`, `apps/desktop/test/view.test.ts:1697`
evidence: executed `git grep -n -F "only where its records hold a frame" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route apps/desktop/test docs`; read `apps/desktop/src/renderer/view.ts:793-797`, `apps/desktop/test/view.test.ts:1730`, `apps/desktop/src/shared/protocol.ts:226`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:36`, `docs/design.md:473`
regression: round-1#1
```

Why it matters: the changelog becomes the release notes, and a person reads them. Its line 8 tells that person something the code does not do. The fix pass changed `changelog.md:8` in `14e6cb73`. The fold changed `frame/design.md:56` in the fix range. *Scope* item 1 (`frame/design.md:36`) says a work item with no route holds "the framer's only where something says of it". `docs/design.md:473` and the docstring at `view.ts:765-768` say the same. The fix wrote "the framer's only where its records hold a frame" into the changelog. That text was round 1's own paste-ready sentence, so the narrowing came from round 1, and the fix pass applied it as written.

The code does more than that sentence says. `view.ts:793` gives a work item with no route the whole Owl Chain's row. In `view.ts:795-797`, an open question whose `by` names the framer makes the framer's place "Needs you", which is not `NOT_STARTED`, so the place stands. `Question.by` is free text (`protocol.ts:226`). `view.test.ts:1730` pins this under `whole`, which is the row a work item with no route takes. The changelog's own line 6 says a question its role asks draws a place out of the route. So line 8 contradicts line 6 as well as the code.

The `git grep` printed `changelog.md:8`, `frame/design.md:56`, `view.test.ts:1697` and `round-1.md:48`. `round-1.md:48` is a past record and stays. `view.test.ts:1697` is a case's title, and the fix should carry it too. `approval-line.test.ts:174` says "no framer's place while its records hold no frame". That is true of its scene, which asks nothing, so it stays. A search on these words is a sample: a statement of the same fact in other words escapes it.

```markdown
<!-- changelog.md:8, the second sentence becomes: -->
A work item that carries no route, such as one made before routes were offered or in a repository that is not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, such as a frame its records hold or a question the framer asks.

<!-- frame/design.md:56, scenario 1's Then becomes: -->
then it holds crafter, proofer and inspector, and the framer only where something says of it, such as a frame its records hold, and its head holds no route's words.
```

```ts
// apps/desktop/test/view.test.ts:1697, in the title, "and the framer's only where its records hold a frame" becomes:
//   "and the framer's only where something says of it, as a frame its records hold"
```

```iadd
verdict: fixed 676b5643
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md:8`, `apps/desktop/test/view.test.ts:1697`
answer: `676b5643` applies the record's text to the second sentence of `changelog.md:8` and to the title of the case at `view.test.ts:1697`. The frame's part, scenario 1's Then at `frame/design.md:56`, is in the orchestrator's fold `3d2fd4e2`, which reads "the framer only where something says of it, a frame in its records or an open question naming it". After the title change, `node scripts/test-in-electron.mjs test/view.test.ts`, from `apps/desktop`, printed `Tests 653 passed (653)`, exit 0. The evidence's `git grep -n -F "only where its records hold a frame" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route apps/desktop/test docs`, run again at `676b5643`, prints only `round-1.md:48` and this record's own lines 13, 18, 22 and 37, which are past and present round records and stay.
```

### 2. The rule change for `docs/product.md` does not say which places a work item with no route holds, so the settle would write a sentence the line contradicts

```iadd
severity: should
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:95`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:101`
evidence: executed `git diff --word-diff=plain 7d37effc..fc2c5644 -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame`, `git grep -n -F "Foundation: the inbox" HEAD -- 'agentory/threads/*/frame/design.md'`; read `docs/product.md:78`, `docs/product.ko.md:78`, `apps/desktop/src/renderer/view.ts:793`, `docs/design.md:473`
```

Why it matters: the settle writes `docs/product.md` from the `to:` line alone. The `to:` at `frame/design.md:95` reads "Each role the work item's route takes has a place, and a role the route leaves out stands only where something says of it". It is silent on a work item that carries no route. Read as written, such a work item has no route to take any role, so every place stands only where something says of it. The code does otherwise. `view.ts:793` gives it the whole Owl Chain's row, and its crafter, proofer and inspector stand "Not started" with nothing said of them. Round 1 found that this covers every work item in a repository not on the Owl Chain, so this is the common case and not an edge case. `docs/design.md:473` already states it: "A work item that carries no route ... holds the crafter's, the proofer's and the inspector's places". The fold in this range wrote that fact into seven lines of the frame, but the word diff over `frame/` shows that `## Rule changes` was not one of them. The Korean `to:` at `:101` has the same gap. The `git grep` shows that #50's frame changes other sentences of the same section and not this one, so no other work item of the release states it either.

The rule change came from the fold after phase 1, not from the fix pass. So this finding takes neither a `regression:` nor a `reopens:` line. It is the orchestrator's fold.

```markdown
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Each role has a place, with a mark, the role's name and a short note
  to: Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note
    check: apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 역할마다 자리가 있고
  to: 작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 서며
    check: apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
```

```iadd
verdict: fixed 3d2fd4e2
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:95`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:101`
answer: The orchestrator's fold `3d2fd4e2` rewrote both `to:` lines with the record's text, which the fix pass read at HEAD. `frame/design.md:95` reads "Each role the work item's route takes has a place, the whole Owl Chain's roles where the work item carries no route, and a role the route leaves out stands only where something says of it, with a mark, the role's name and a short note". `:101` reads "작업의 경로가 거치는 역할마다, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할마다 자리가 있고, 경로가 빼는 역할은 무언가 그 역할을 말할 때만 자리가 서며". Both now state the no-route places `view.ts:793` draws. The fix pass wrote nothing for this finding. The frame's lines are the orchestrator's. The account of the fix pass's read of its range follows. `agentic range agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route --from fc2c5644 --out <scratch>/fix-2/range.txt` printed `agentic range: fc2c5644d3796236a40cefbbab87bdcdfca2b7ad..676b564370c2aef435813ee1aed6684f15646744`, `wrote: …/range.txt, 788 lines`, and `not read: …/trail/rounds/round-2.md has an uncommitted change, which the file does not hold`. The uncommitted change is these close blocks. I read whole the changed lines of each section (`awk '/^[-+]/'`), which are the changelog's line 8, the fold's three frame lines, this record as committed and the title at `view.test.ts:1697`. I read `gaps.md` and `changelog.md` at HEAD. The read found no statement of a file the fix pass writes that HEAD contradicts.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a work item with no route no longer draws the framer "Not started". `view.ts:793` reads `ROUTE_PLACES[route ?? "whole"]`, so with no route the line holds the crafter's, the proofer's and the inspector's places. The guard at `view.ts:797` drops the framer's place where it says nothing. `view.test.ts:1592`, `:1595`, `:1612`, `:1705` and `:1838` read `EMPTY` without the framer's place, and `approval-line.test.ts:49-52` draws three places in the built app. Both files pass at `fc2c5644`, executed (`## Probes`). The fix pass says the cases were seen red: 2 failed in `view.test.ts` and 1 in `approval-line.test.ts` before the change. Read, not re-run. Reading agrees: under `ROLES`, `EMPTY` gives four places where the cases expect three. `docs/design.md:473` and its Korean twin, `changelog.md:8`, the docstring at `view.ts:765-768`, and `frame/design.md:24`, `:30`, `:36`, `:40`, `:56`, `:79`, `:108`, `plan.md:50`, `:55` and `questions.md:12` all state the fix's fact now. `git grep -n -F "four places"` at HEAD prints only lines dated to `cd4d93e5`, rows of *Removes*, the column's width (`index.html:167`, `docs/design.md:473`), and past records. Finding 1 above narrows one sentence of that fold.

The crafter declined the paste-ready `NO_ROUTE_PLACES`, and that decision is right. `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* counts a module-level name as a unit, and the frame at round 1's target held no such name. `ROUTE_PLACES[route ?? "whole"]` gives the same three roles inside the existing body. The fold then wrote the same rule into *Data & interfaces* (`frame/design.md:79`: "With no route: the whole Owl Chain's row"), so the frame and the code agree. One consequence goes unstated. A work item with no route now follows the `whole` row. When #52 adds the framer to that row, the framer will also stand "Not started" for work items with no route. `plan.md`'s failure scenario mentions #52 but not this effect. It is no defect at this target, and #52 is where to decide it.

```iadd
confirms: round-1#2
```
What holds: `git diff --quiet 5e662a35 fc2c5644 -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` exits 0, and `git ls-tree` lists 66 files. These are the 66 shots of phase 2, executed. The judgment row at `plan.md:62` now records the withdrawal and its grounds, and `phase-2.md:12`, `gaps.md:22` and `questions.md:17` are true again. Four of the 32 restored shots were opened: `register-dark-view.png`, `register-light-parked.png`, `desk-light-inbox.png` and `desk-dark-finished.png`. In each, "Approval line" is followed by "Whole Owl Chain" and three places. Register draws a ruled block of three boxes with no empty one. Desk draws short rules with none after the inspector's place. No framer's place stands. Read.

```iadd
confirms: round-1#3
```
What holds: `docs/design.md:536` now says that the two route views "show the approval line ... above the work item's commits and changes", and `docs/design.ko.md:536` says the same. The comment at `screenshots.test.ts:732` says the line stands above the commits and the changes. It also says that scrolling to the line's end moves nothing while the column holds everything, which matches `shared.ts:400-406` as round 1 read it. Read.

What matched: the fix pass's claim that no committed shot changed. Every work item in the scene carries a route. `WORK_ITEMS` gives three of them `route` (`screenshots.test.ts:245-247`). The rest of the form-made items take the form's default in a repository on the Owl Chain. The stored items commit a routing (`screenshots.test.ts:968`, `:975`, `:984`, `:998`, `:1160`). Read. The screenshot run itself was not repeated.

What matched: `gaps.md:12`, the fix pass's new row, labels the whole suite, `test:app` and the typecheck as `unverified`, with the orchestrator as their answerer. That label is honest, since no party in this range ran them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 54 committed shots that neither round opened (round 1 opened 8, this round 4) | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` | the orchestrator, or the inspector |
| The whole suite, the repository's typecheck and `test:app` after the fix, which `gaps.md:12` labels `unverified`; this round ran two files | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/gaps.md` | the orchestrator, at the broad gate |
| The screenshot run after the fix, which the fix pass reports and the caller forbade this round to repeat | `apps/desktop/test/screenshots.test.ts` | the orchestrator, at the broad gate |
| Carried from round 1: whether the direct route's view foot and inbox mark should say the route takes no inspection | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:45` | the orchestrator, as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts`, from `apps/desktop`, with `ELECTRON_OVERRIDE_DIST_PATH` set | exit 0, 653 passed, 0.4 s |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, from `apps/desktop`, alone | exit 0, 9 passed, 17.9 s against the layer's budget of 100.0 s |
| `git diff --quiet 5e662a35 fc2c5644 -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` | exit 0: the restored shots are phase 2's |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top, with this record in place | exit 0. It refused this record's findings 1 and 2 as open, since they have no close block, and named `trail/gate.md` and `inspection.md` as not yet in git. It printed no notice at a line of `frame/design.md`. The `__pycache__` folders it left under `pr-check/` were removed |
