# Review round 4: 1795920321-fix-222-the-approval-line-draws-the-route

```iadd
target: 5ab93912, fixes 55ba66fb..5ab93912
```

This round verifies round 3's fix pass. The range `55ba66fb..5ab93912` holds four commits: `a092c3a0`, which records round 3; the orchestrator's fold `b0e1c073`; the fix pass's `cec3b97e`; and `5ab93912`, which closes round 3's findings. The range holds no merge. `origin/release/v0.3.0` still stands at `aced9dfb`, the merge base, so no other work item's text came in. The code reviewed is what the range changed: the second cell of the *Grounding* row at `frame/design.md:12`, and the title and the new `expect` of the case at `apps/desktop/test/view.test.ts:1697-1710`. Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `5ab93912`, then `trail/phases/`, `trail/rounds/round-1.md`, `trail/rounds/round-2.md` and `trail/rounds/round-3.md`. No `pr.md` stands yet, and the records' language is English, so no `pr.<lang>.md` is owed.

Carried from rounds 2 and 3 and not re-established: the population of work items that carry no route (`daemon.ts:350`, `daemon.ts:3383-3396`, `view.ts:3817`, `view.ts:3821-3823`), and the issue's section *Re-triaged on 2026-11-28*. This round re-derived every verdict below. It read `approvalPlaces` again at `apps/desktop/src/renderer/view.ts:789-802`, ran `view.test.ts` again, ran the mutant of round 3's finding 2 again, and searched the records for every sentence that says what a line with no route holds.

The orchestrator asked whether the fix pass's search closed the kind of finding that rounds 2 and 3 each found, the same fact written another way. It did not. Finding 1 names the two lines it missed and why its searches could not print them.

## Findings

### 1. The frame's *Data & interfaces* and the plan's *Operational impact* still say a line with no route holds the crafter's, the proofer's and the inspector's places, with no word of the framer's place where something says of it

```iadd
severity: should
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:79`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md:55`
evidence: executed `git grep -n -i -E "framer.{0,80}(place|자리)|(place|자리).{0,80}framer" -- apps docs agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route`, `git grep -n -o -i -E ".{0,100}(framer'?s? only|framer의 자리|records hold a frame|hold no frame|holds no frame).{0,140}" -- apps docs agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route ':!*/trail/rounds/*'`, `git grep -n -F "crafter's, the proofer's and the inspector's places" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route ':!*/trail/*' docs apps`, `git grep -n -F "crafter, proofer and inspector" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route ':!*/trail/*' docs apps`, `git blame -L 79,79 agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md`, `git blame -L 55,55 agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md`, `git show e09974ab:apps/desktop/src/shared/protocol.ts`; read `apps/desktop/src/renderer/view.ts:791-798`, `apps/desktop/test/view.test.ts:1697-1710`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:36`
regression: round-1#1
```

Why it matters: the unit is two sentences that the orchestrator's fold `375a5e3d` wrote for round 1's finding 1, which `git blame` prints for both lines. *Scope* item 1 (`frame/design.md:36`) says a work item with no route holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it. The fold rewrote the comment at `frame/design.md:79` from "With no route: the four roles" to "With no route: the whole Owl Chain's row, crafter, proofer and inspector", and `frame/plan.md:55` from "the window then draws the four places as before" to "draws the crafter's, the proofer's and the inspector's places, as for any work item with no route". It carried *Scope* item 1's three places and left out its clause on the framer, so the defect came from the fold.

The target contradicts both sentences. `view.ts:793` gives a work item with no route the row of `whole`, and `view.ts:798` keeps any role whose reached state is not `NOT_STARTED`. So a frame in the records or a question the framer asks draws the framer's place on a line with no route. `view.test.ts:1697-1710` pins both: the loop over `RECORDED` at `:1699-1702` expects the framer's place from a frame, and the new `expect` at `:1709` expects it from a question. The comment at `:79` sets "With no route: the whole Owl Chain's row" beside "With a route: each role of ROUTE_PLACES[route], and each other role whose reached state is not NOT_STARTED". Read as a contract, it says the line with no route adds no other role. That is the narrowed guard which round 3's finding 2 was written to catch, and an implementer who builds from *Data & interfaces*, such as #52's when it adds the framer to `ROUTE_PLACES`, reads it there. At `plan.md:55`, a daemon of an earlier build sends no route but does send `recorded` with `framed` (`protocol.ts:323` and `:541` at `e09974ab`), so its framed work items draw the framer's place too.

On the fix pass's method: round 3's close of finding 1 says "No frame line is left for the orchestrator to fold". Both of its searches need the word "framer", or a phrase about a frame, near the place. These two lines state the fact by naming the three places and leaving the framer out, so a search on the framer's words cannot print them. Run again at `5ab93912`, neither search prints `frame/design.md:79` or `plan.md:55`. The close did call its searches a sample, so this is no list handed back as whole. But its claim that no frame line is left does not hold. The method that reaches this kind of statement starts from the subject: each sentence that says what a line with no route holds. The two `git grep -F` searches on the three places' names printed `changelog.md:5` and `:8`; `frame/design.md:24`, `:30`, `:36`, `:40`, `:56`, `:57`, `:79`, `:108` and `:109`; `frame/plan.md:55`; `frame/questions.md:12`; `view.test.ts:1697`; `docs/design.md:473`; and two lines of `docs/architecture.md` and `docs/product.md` that do not speak of this line. Each was read. `:79` and `plan.md:55` are the only ones that state the line with no route without the framer's clause. `:24` and `:40` speak of a case's own work item, which holds no frame and asks nothing. `:57` is scenario 2's Then, for a route and for records that hold no frame. `:109` quotes the text the work removes. `questions.md:12` names a question and claims no list. A search on these words is a sample under contract rules 12 and 19: a statement that names neither the three places nor the framer escapes it.

```markdown
<!-- frame/design.md:79, the comment becomes: -->
//   With no route: the whole Owl Chain's row, crafter, proofer and inspector, and the framer where its reached state is not NOT_STARTED, as a frame its records hold or a question the framer asks. With a route: each role of ROUTE_PLACES[route], and each other role whose reached state is not NOT_STARTED.

<!-- frame/plan.md:55, the second sentence becomes: -->
A daemon of an earlier build sends no `route`, and the window then draws the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it, as for any work item with no route.
```

Both lines are the frame's, so both are the orchestrator's fold, and no code changes.

```iadd
verdict: fixed 3b3c1682
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:79`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/plan.md:55`
answer: the orchestrator writes the record's two lines in place. The comment now gives the framer's place on a line with no route where its reached state is not NOT_STARTED, and *Operational impact* draws the framer's place only where something says of it. Both are the frame's; no code changes. The round's own search on the three places' names found no other statement of the fact.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the second cell at `frame/design.md:12` now reads "a framer's place says something only where a work item's records hold a frame another tool wrote, or an open question names the framer". That holds against `view.ts:793-798`. No stage of `STAGES` marks the framer: `git grep -n 'role: "framer"' -- apps/desktop/src/renderer/view.ts` printed nothing, exit 1, executed. The marks at `view.ts:558-563` name the proofer, the crafter and the inspector, read. So `byChain` and `byPane` never reach the framer, and a frame or a question are the two things that say of its place. The fold `b0e1c073` changed that one cell, executed with `git diff 55ba66fb..5ab93912`. The sentence closes the coordinate the finding named. The kind of finding it belongs to is not closed: finding 1 names two lines that state the same fact another way.

```iadd
confirms: round-3#2
```
What holds: `cec3b97e` adds at `view.test.ts:1709` the `expect` that a question the framer asks draws the framer's place, "Needs you", on a line with no route, and the title of the case now ends "as a frame its records hold or a question the framer asks, and names no route". The title claims what the case pins: a frame through the loop over `RECORDED` (`:1699-1702`), a question through `:1709`. The fix pass's claim of seen red was run again, executed. The guard at `view.ts:798` was narrowed through the `Edit` tool to the fix pass's mutant, which keeps the framer of a line with no route only where `recorded.framed` holds. `view.test.ts -t "the approval line"` then printed `Tests 1 failed | 16 passed | 636 skipped`, and the one failure was this case at `view.test.ts:1709:72`. The guard was restored, and `git diff --quiet -- apps/desktop/src/renderer/view.ts` exited 0. Read against its group, the new line covers what no other case does: `view.test.ts:1730` holds a framer's question under the route `whole`, and the mutant leaves it green, so the two lines differ. The whole file passes at `5ab93912`, executed (`## Probes`).

What matched: `gaps.md` has no row that the range removed or reworded. The range changes `frame/design.md`, `trail/rounds/round-3.md` and `view.test.ts` alone, executed with `git diff --stat 55ba66fb..5ab93912`.

What matched: the fix pass's run of `view.test.ts`, `Tests 653 passed (653)`, which this round's run printed too, executed.

Weighed and no finding: scenario 2 at `frame/design.md:57` says that under `whole` or `left`, with records that hold no frame, the line holds the crafter's, the proofer's and the inspector's places. Its Given names the records, and its Then names no "only". Scenario 6 (`:61`) gives the question of a role out of the route. So the scenario states a case and no rule, and the target does not contradict it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository's typecheck and `test:app`, which `gaps.md` labels `unverified`. This round ran one file. | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/gaps.md` | the orchestrator, at the broad gate |
| The committed shots that no earlier round opened. The range changed no shot and no code that draws one. | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` | the orchestrator, or the inspector |
| Carried from round 1: whether the direct route's view foot and inbox mark should say the route takes no inspection | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:45` | the orchestrator, as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts`, from `apps/desktop`, with `ELECTRON_OVERRIDE_DIST_PATH` set | exit 0, 653 passed, 0.4 s against the `logic` layer's budget of 5.0 s |
| The guard at `view.ts:798` replaced through the `Edit` tool with `if (!inRoute.includes(role) && (route === null && role === "framer" ? !recorded.framed : reached === NOT_STARTED)) return [];`, then `node scripts/test-in-electron.mjs test/view.test.ts -t "the approval line"` | exit 1, `Tests 1 failed \| 16 passed \| 636 skipped (653)`, the one failure at `view.test.ts:1709:72`. The guard was restored through the `Edit` tool, and `git diff --quiet -- apps/desktop/src/renderer/view.ts` exited 0 |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top, with this record in place | exit 0. It refused this record's finding 1 as open, since it has no close block. It named `trail/gate.md` and `inspection.md` as not yet in git, and the pull request's body as not read under `--worktree`, with no pull request found for the branch. It printed no notice at a line of `frame/design.md`. It left `__pycache__` in `pr-check/lib/`, `pr-check/.github/scripts/` and `pr-check/skills/settle/scripts/`, none of which stood before the run and none tracked, and those three were removed |
| The plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the worktree> --worktree`, with `PYTHONDONTWRITEBYTECODE=1` | exit 0, with the same refusal of finding 1 as open and the same two records not yet in git. No notice at `frame/design.md` |
