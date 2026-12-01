# Review round 2: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

```iadd
target: c07e9306, fixes 809f29e7..c07e9306
```

This is a verifying round. Its range holds `b3ef1561` (round 1's record), the framer's fold `4cd3bd92`, fix pass 1's `e7e9a997` and `33525d1b`, and the orchestrator's `c07e9306`, which writes round 1's close blocks. The base, `origin/release/v0.3.1`, still stands at `39d33ea2`, so the range holds no merge of the base. `git diff --stat 809f29e7..c07e9306 -- . ':(exclude)agentory/threads/'` prints nothing (executed), so no code, test or policy file changed after round 1's target. The fix diff is three lines: one cell of `frame/plan.md:67`, the paragraph `trail/phases/phase-4.md:20`, and the row of `gaps.md` *Not done*.

The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` to `phase-6.md` whole at `c07e9306`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. It read the work item against the tree at the target, which is the code round 1 read.

Facts this round carried from round 1 and did not establish again, since no code changed after `809f29e7`: the probes of S1 to S7, S12, H1 and H3, the runs of the `logic`, `process` and `pty` files of H3, and the run of `test/records-place.test.ts`. The two coordinates the findings rest on were opened again, and their evidence commands run again (`## Probes`).

The round worked in a clone of the branch at `c07e9306`, made in its scratch directory for the git reads. The listing of finding 2 ran in the branch worktree, since the clone holds no installed dependency. The listing writes no file, by its opening comment at `apps/desktop/scripts/tests-reading.mjs:16-17`, and `git status --short` printed nothing before and after the run (executed).

## Findings

This round opens no finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `frame/plan.md:67` now says that the comment of `daemon-work-items.test.ts` names `chain.test.ts` for the routing rows of a merge's destination, which this part moved with the group *the routing a first start writes* to `chain-routing.test.ts`. `trail/phases/phase-4.md:20` says the same, and that `chain-start-stopped.test.ts` holds none of those rows (read). The comment at `apps/desktop/test/daemon-work-items.test.ts:835` stands in the case whose loop leaves out the destination `merge`. The refusal of a merge with no default branch has its own case in the same file, at `apps/desktop/test/daemon-work-items.test.ts:1181`, so "its rows" are the routing rows. `rows("whole", "merge")` and its neighbours stand at `apps/desktop/test/chain-routing.test.ts:117-126` (read). `grep -n '"merge"'` over `chain-start-stopped.test.ts` names only the `git merge` at line 281 (executed). The finding's evidence command, run again at `c07e9306`, names `frame/plan.md:67`, `trail/phases/phase-4.md:20` and round 1's own lines, and no other statement of the fact (executed). The close names `e7e9a997`, which changes `trail/phases/phase-4.md`, one of the finding's locations. The fold `4cd3bd92` changes the other one. The fix pass wrote the whole paragraph of `phase-4.md` instead of the last two sentences of the paste-ready text, because the first sentence would otherwise have kept the old file name. The paragraph at the target states the rows and the file as the finding gave them.

```iadd
confirms: round-1#2
```
What holds: `gaps.md:13`, under `## Not done`, states the gap as the finding gave it. The row is dated to `4cd3bd92`, and it names issue #562 as the place of the listing's change. `gh issue view 562` shows an open issue titled "fix: a change of the role bundle's text runs none of the cases that pin it before the broad gate", in the milestone *hardening: boundaries and edge cases*. Its *Done when* asks the listing to name the readers of `apps/desktop/role-bundle/`, and a case that holds it (executed). The finding's listing, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/agents/proofer.md apps/desktop/role-bundle/agents/inspector.md`, printed no file and exited 0 at `c07e9306` (executed), so the row states the tree at the target. The close names `33525d1b`, which changes `gaps.md`, one of the finding's locations. The finding asked for no change of the code at its other locations, and none was made. The row's two departures from the paste-ready text are the date and the issue's number, which the close's answer gives with their grounds. Neither changes what the row tells a reader. The gap ships in release 0.3.1, since #562 stands in a later milestone. The row tells a reader that, and the round raises no finding on it.

What matched, the records against each other (executed, `git grep -n -i -e 'refused start' -e 'refused-start' -e 're-point'` and `git grep -n -e 'Not done' -e '#562'` over the work item's directory at `c07e9306`): no other statement of the work item's records names `chain-start-stopped.test.ts` for the comment's rows. The row of `frame/plan.md:85` names "*Overlap*'s daemon row on the refused-start rows' file" as one of the statements a dated judgment sent to the framer, and it records that judgment, not the present. No record but `gaps.md` states the gap of finding 2, and none contradicts it. `frame/plan.md` *Alternatives considered* row 11 and `changelog.md` say that the cases reading the bundle's text run without the built app, which is the fact the row builds on.

What this round weighed and left without a finding: the last cell of `frame/plan.md:67` says that the daemon part "re-points the one comment when it moves that test file". That part's frame, at `56052568` on `origin/refactor/532-the-daemon-holds-every-subject-in-one-class`, splits `daemon-work-items.test.ts` under its `frame/design.md` *Scope* item 7, which keeps each case's body. The comment at `apps/desktop/test/daemon-work-items.test.ts:835` stands inside a case's body (read). So that frame gives its build no step that re-points the comment. After both parts merge, the comment will still name `chain.test.ts` for rows that `chain-routing.test.ts` holds. That is the same kind of line as `apps/desktop/test/chain-start-stopped.test.ts:439`, a comment inside a case's body that names a file its case left. Round 1 weighed that line and opened no finding on it. No party acts on such a comment at a step, so this round opens no finding either. Only the orchestrator can decide whether the row's handover goes to the daemon part, so `## Not judged` names it there.

This round leaves nothing open. What comes due is the orchestrator's: the runs on the real path, then the broad gate, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them. The suite at the target is `unverified` by this round, and the orchestrator answers it at the broad gate.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the handover in the last cell of the daemon part's overlap row goes to the daemon part, whose frame keeps every case's body and gives no step that re-points the comment, or whether the comment stays as `chain-start-stopped.test.ts:439` stays. | `agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/frame/plan.md:67`, `apps/desktop/test/daemon-work-items.test.ts:835` | the orchestrator, which places the overlap rows between the parts of #532 |
| The project's typecheck and the whole suite at the target. Each phase record claims the typecheck's exit 0. Contract rule 2 gives both to the broad gate, so this round did not run them. | `apps/desktop` | the orchestrator, at the broad gate |
| The built-app files, carried from round 1's row: the batch of S8 and `test/role-bundle-app.test.ts`, which no round ran. | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad gate |
| S12's run on the real path, carried from round 1's row: the `inspection` check fetching the check at the new pin. | `.github/workflows/owlery-inspection.yml` | the orchestrator, at the pull request (`gaps.md` *Not verified*) |
| The cases of `test/role-session.test.ts` that need a real `claude` run, carried from round 1's row. | `apps/desktop/test/role-session.test.ts` | the orchestrator, by `pnpm run role:run` where it judges the run worth its cost (`gaps.md` *Not verified*) |
| The conflict at a merge with the daemon part over the two comment lines of `chain.ts` that part rewrites, which this part moved to `apps/desktop/src/daemon/chain/prompts.ts:69` and `:375`, carried from round 1's row. | `apps/desktop/src/daemon/chain/prompts.ts:69`, `apps/desktop/src/daemon/chain/prompts.ts:375` | the orchestrator, which orders the merges, and the daemon part's build at its merge of the base |

## Probes

| Command | Result |
|---|---|
| `git diff --stat 809f29e7..c07e9306 -- . ':(exclude)agentory/threads/'` | printed nothing, exit 0 |
| `git grep -n -F 'daemon-work-items.test.ts' -- agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/` at `c07e9306` | `frame/plan.md:67`, `trail/phases/phase-4.md:20`, and lines 18, 21, 23, 28 and 39 of `trail/rounds/round-1.md` |
| `grep -n '"merge"' apps/desktop/test/chain-start-stopped.test.ts` at `c07e9306` | line 281 alone, a `git merge` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/agents/proofer.md apps/desktop/role-bundle/agents/inspector.md`, in the branch worktree at `c07e9306` | exit 0, no file printed; `git status --short` printed nothing before and after |
| `gh issue view 562 --json number,title,state,milestone` and `--json body` | open, titled "fix: a change of the role bundle's text runs none of the cases that pin it before the broad gate", milestone *hardening: boundaries and edge cases* |
| `git diff 39d33ea2 origin/refactor/532-the-daemon-holds-every-subject-in-one-class -- apps/desktop/test/daemon-work-items.test.ts` | changes the file's import lines alone; the comment stands at line 836 there, unchanged |
