# Review round 3: 1795920321-fix-222-the-approval-line-draws-the-route

```iadd
target: 55ba66fb, fixes fc2c5644..55ba66fb
```

This round verifies round 2's fix pass. The range `fc2c5644..55ba66fb` holds four commits: `618399d1`, which records round 2; the orchestrator's fold `3d2fd4e2`; the fix pass's `676b5643`; and `55ba66fb`, which closes round 2's findings. The range holds no merge. `origin/release/v0.3.0` still stands at `aced9dfb`, the merge base, so no other work item's text came in. The code reviewed is what the range changed: one line of `changelog.md`, scenario 1 and the two rule-change `to:` lines of `frame/design.md`, and the title of the case at `apps/desktop/test/view.test.ts:1697`. Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `55ba66fb`, then `trail/phases/`, `trail/rounds/round-1.md` and `trail/rounds/round-2.md`. No `pr.md` stands yet, and the records' language is English, so no `pr.<lang>.md` is owed.

Carried from round 2 and not re-established: the population of work items that carry no route (`daemon.ts:350`, `daemon.ts:3383-3396`, `view.ts:3817`, `view.ts:3821-3823`), and the issue's section *Re-triaged on 2026-11-28*. This round re-derived every verdict below. It read `approvalPlaces` again at `apps/desktop/src/renderer/view.ts:789-801`, ran `view.test.ts` again, and searched the records again for statements of the framer's place.

## Findings

### 1. The frame's grounding still says a framer's place says something only where the records hold a frame, though an open question that names the framer draws it too

```iadd
severity: should
location: `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:12`
evidence: executed `git grep -n -F "says something only where" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route`, `git grep -n -o -E ".{0,160}framer.{0,160}" -- agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route ':!*/trail/rounds/*'`; read `apps/desktop/src/renderer/view.ts:795-797`, `apps/desktop/test/view.test.ts:1730`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:56`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:61`
```

Why it matters: the *Grounding* row for `docs/iadd.md` *How Owlery runs IADD* (`frame/design.md:12`) quotes "The role bundle holds no framer and no tracer" and concludes "So no route of Owlery's runs a framer, and a framer's place says something only where a work item's records hold a frame another tool wrote". The second clause is a conclusion about what the line does, so it is read against the target. The target contradicts it. At `view.ts:795-797`, an open question whose `by` is `framer` makes the framer's place "Needs you". That state is not `NOT_STARTED`, so the place stands. `view.test.ts:1730` pins this. The same file says so too. Scenario 1 (`:56`), as the fold `3d2fd4e2` rewrote it, says "a frame in its records or an open question naming it". Scenario 6 (`:61`) says "an open question asked by a role out of it" draws that role's place.

This sentence states the narrow fact that round 2's finding 1 removed from the changelog and from scenario 1, in other words. Round 1's paste-ready sentence of the changelog said the same thing, and this row may be where it came from. The orchestrator writes `pr.md` from these records, and the inspector reads the frame. So the sentence is one that an agent reads and acts on. Round 2's search, `"only where its records hold a frame"`, did not match these words, so neither round 2 nor its fix pass saw the row. The row was written in the frame before the build, not in a fix pass. So this finding takes neither a `regression:` nor a `reopens:` line. It is the orchestrator's fold.

The two searches on the evidence line printed every sentence of the records outside the round records that says where the framer's place stands. Besides `:12`, they printed `changelog.md:5` and `:8`, `frame/design.md:30`, `:36`, `:56`, `:61`, `:71`, `:108` and `:111`, `plan.md:21` and `:30`, and `phase-2.md:22` and `:28`. Each of those is true at the target, or is dated to `cd4d93e5` or to a phase. `:12` is the only one the target contradicts. A search on these words is a sample: a statement of the same fact in other words escapes it.

```markdown
<!-- frame/design.md:12, the second cell becomes: -->
"The role bundle holds no framer and no tracer." So no route of Owlery's runs a framer, and a framer's place says something only where something another tool runs says of it, such as a frame its records hold or an open question that names the framer.
```

### 2. Scenario 1 and the changelog now say a question the framer asks draws the framer's place on a line with no route, and no case holds that for a work item with no route

```iadd
severity: should
location: `apps/desktop/test/view.test.ts:1697-1708`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:56`, `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/changelog.md:8`
evidence: executed `git grep -n 'by: "framer"' -- apps/desktop/test`; read `apps/desktop/test/view.test.ts:1697-1708`, `apps/desktop/test/view.test.ts:1730`, `apps/desktop/src/renderer/view.ts:793-797`, `apps/desktop/test/approval-line.test.ts:174`
regression: round-2#1
```

Why it matters: the unit is scenario 1's row, `frame/design.md:56`, with the case its "Verifiable how" cell names. The frame's scenario 1 names "the group of `approvalPlaces`" in `view.test.ts` and the first case of `approval-line.test.ts` as what verifies its Then. Round 2's paste-ready Then said only "such as a frame its records hold". The fold `3d2fd4e2` widened it to "a frame in its records or an open question naming it", and `676b5643` wrote "or a question the framer asks" into `changelog.md:8`, but neither commit added a case, so the defect came from the fold. The `git grep` printed two lines. `view.test.ts:1730` holds a framer's question under the route `whole`, not for a work item with no route. `screenshots.test.ts:309` is a decision, not a question. The case for a work item with no route (`view.test.ts:1697-1708`) holds the framer's place only through a frame (`RECORDED`), and `approval-line.test.ts:174` asks nothing. A search is a sample, and the claim of absence rests on it. No mutation was run.

Today the code is right. `view.ts:793` gives a work item with no route the row of `whole`, and the guard at `:797` keeps an asked framer. But the narrow sentence that rounds 1 and 2 corrected describes a plausible implementation, "the framer's only where its records hold a frame". A guard written that way for a work item with no route passes every case of the group, while scenario 1 and the release notes say otherwise. `skills/code-review/SKILL.md` *A finding is not closed too early* says a claim a fix writes into a document closes when a test pins it.

```ts
// apps/desktop/test/view.test.ts, at the end of the case at :1697, after the loop over EMPTY:
    // A question the framer asks draws the framer's place on a line with no route.
    expect(read({ ...EMPTY, questions: [{ ...ASKS, by: "framer" }] })).toEqual([["framer", "waiting", "Needs you", "Framer: Needs you, 12 min"], ...NONE_STARTED.slice(1)]);

// and the case's title, "and the framer's only where something says of it, as a frame its records hold, and names no route", becomes:
//   "and the framer's only where something says of it, as a frame its records hold or a question the framer asks, and names no route"
```

Seen red, as contract rule 15 asks: replace the guard at `view.ts:797` for a work item with no route with one that keeps the framer only where `recorded.framed` holds. The new line then fails, and every other line of the group stays green.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `changelog.md:8` now reads "and the framer's only where something says of it, such as a frame its records hold or a question the framer asks", which matches `view.ts:793-797`. The title at `view.test.ts:1697` reads "the framer's only where something says of it, as a frame its records hold", which is round 2's text and claims no more than the case pins. Scenario 1's Then at `frame/design.md:56` reads "the framer only where something says of it, a frame in its records or an open question naming it", which matches the code and *Scope* item 1 (`:36`). `git grep -n -F "only where its records hold a frame"` at `55ba66fb` prints only round records, as the close says. `view.test.ts` passes at `55ba66fb`, executed (`## Probes`). Finding 2 above is the unpinned part of the fold's wider Then. Finding 1 is a statement of the same fact in other words, which the frame held before round 2.

```iadd
confirms: round-2#2
```
What holds: the `to:` lines at `frame/design.md:95` and `:101` now give a work item with no route "the whole Owl Chain's roles" and "Owl Chain 전체가 거치는 역할마다". `docs/product.md:26` defines the Owl Chain as "the roles of its bundle, which review a branch, fix what the review found and inspect it", and `docs/iadd.md:66` gives the whole Owl Chain's stages as review rounds with their fix passes, the broad gate and the inspection. So a settle that reads the line alone writes the crafter's, the proofer's and the inspector's places, which is the row `view.ts:793` draws. Read. Each `from:` matches one sentence of its document. `git grep -c -F` prints 1 for "Each role has a place, with a mark, the role's name and a short note" in `docs/product.md` and 1 for "역할마다 자리가 있고" in `docs/product.ko.md`, executed. Put in place of its `from:`, the Korean line runs on into "자리에는 표시와 역할 이름, 그리고 짧은 메모가 있습니다" as one sentence. Read. The `check:` lines and the blocks' shape are as they were. `chain_check.py` printed no notice at a line of `frame/design.md` (`## Probes`).

What matched: the fix pass's account of its read in round 2's close of finding 2. It says the read found no statement of a file the fix pass writes that HEAD contradicts. The fix pass wrote `changelog.md:8` and the title at `view.test.ts:1697`, and neither is contradicted at `55ba66fb`. Finding 1 stands in a frame line, which is the orchestrator's and not the fix pass's, so it does not make the account false. Read.

What matched: `gaps.md` has no row that the range removed or reworded. The range does not touch the file, so no row of `## Not verified` left. Executed with `git diff --stat fc2c5644..55ba66fb`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository's typecheck and `test:app`, which `gaps.md` labels `unverified`. This round ran one file. | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/gaps.md` | the orchestrator, at the broad gate |
| The 54 committed shots that neither earlier round opened. The range changed no shot and no code that draws one. | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/screenshots` | the orchestrator, or the inspector |
| Carried from round 1: whether the direct route's view foot and inbox mark should say the route takes no inspection | `agentory/threads/1795920321-fix-222-the-approval-line-draws-the-route/frame/design.md:45` | the orchestrator, as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts`, from `apps/desktop`, with `ELECTRON_OVERRIDE_DIST_PATH` set | exit 0, 653 passed, 0.4 s against the `logic` layer's budget of 5.0 s |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, from the worktree's top, with this record in place | exit 0. It refused this record's findings 1 and 2 as open, since they have no close block. It named `trail/gate.md` and `inspection.md` as not yet in git, and the pull request's body as not read under `--worktree`. It printed no notice at a line of `frame/design.md`. It left `__pycache__` in `pr-check/lib/`, `pr-check/.github/scripts/` and `pr-check/skills/settle/scripts/`, none tracked, and those three were removed |
| The plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the worktree> --worktree`, with `PYTHONDONTWRITEBYTECODE=1` | exit 0, with the same refusals of findings 1 and 2 as open and the same two records not yet in git. No notice at `frame/design.md` |
