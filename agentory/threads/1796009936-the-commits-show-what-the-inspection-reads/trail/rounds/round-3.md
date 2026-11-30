# Review round 3: 1796009936-the-commits-show-what-the-inspection-reads

```iadd
target: f9a1bbe5, fixes 1a31a283..f9a1bbe5
```

A verifying round over round 2's fix pass, with no merge of the base in the range. The range holds four commits: `0bb4de4a`, the round 2 record; `0dc3910d`, finding 1; `6da32afe`, finding 2; and `f9a1bbe5`, the close blocks. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/rounds/round-1.md` and `trail/rounds/round-2.md` whole at `f9a1bbe5`. The fixes changed nothing else. `git diff --stat 0bb4de4a f9a1bbe5` (executed) lists three files: one comment line of `apps/desktop/test/screenshots.test.ts`, three lines of `gaps.md`, and the close blocks of `trail/rounds/round-2.md`. No code under `apps/desktop/src` and no case changed, and the frame, `changelog.md` and `pr.md` did not change.

## Findings

None.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `apps/desktop/test/screenshots.test.ts:23` now reads "view of the lapsed one, that work item's commits in the inbox's preview". Those are the words `3b7d16db` gave the same list in both editions of `docs/design.md`. The finding's search, `git grep -n -F "that view's commits" HEAD -- . ':!*/trail/rounds/*'`, run at `f9a1bbe5`, printed nothing and exited 1 (executed). The search reads one wording, so it is a sample.

```iadd
confirms: round-2#2
```
What holds: `gaps.md` now splits the old row in two. The old row was replaced in place, not removed: each of its two items stands on a row the diff adds. `gaps.md:21` is a closed row for the listing run of `test/screenshots.test.ts`. Its Item cell opens with `closed`, and its second cell says what closed it. It gives the reason the lid does not stop that run, `trail/phases/phase-3.md:38`. `gaps.md:22` keeps the screenshot run open, for the orchestrator with the display on. `agentic unverified` read the memo at `f9a1bbe5` (executed): "1 closing memos · 16 open · 1 closed · 0 unreadable", exit 0. The closed row's run, 7 passed and 1 skipped at `0dc3910d` with the lid closed, is the fix pass's claim. This round did not run it again, since the session's permission check refused that run in round 2. It matches phase 3's own result for the same file (`trail/phases/phase-3.md:38`). `0dc3910d` changed only a comment line, so it cannot change what the listing cases read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The screenshot run, among it the wait of the view `commits` in the inbox's preview, and the shots read against `docs/design.md` rows *The inspection's place* and *A row of a list of records* | `gaps.md:16-18`, `:22` | the orchestrator, alone on the machine with the display on, then a later round that reads the shots |
| The changed built-app cases of `test/approval-line.test.ts`, green and red, and `OWLERY_BACKGROUND=1 pnpm run test:app` (#496) | `gaps.md:7-9`, `:11-13`, `:19` | the orchestrator, alone on the machine with the display on |
| The whole suite, the repository's typecheck and the broad gate, `unverified` here (contract rule 2) | `gaps.md:23` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F "that view's commits" HEAD -- . ':!*/trail/rounds/*'` in the branch worktree at `f9a1bbe5` | Printed nothing, exit 1 |
| `agentic unverified agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/gaps.md` in the branch worktree at `f9a1bbe5` | "1 closing memos · 16 open · 1 closed · 0 unreadable", exit 0 |
