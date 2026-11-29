# Review round 3: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read

```iadd
target: 2368e8b9ede521e9c898bef26d99e7d56ccf4f3d, fixes 6f5174224a12a2b0d00295be3e32a2693e639a8d..2368e8b9ede521e9c898bef26d99e7d56ccf4f3d
```

This round verifies round 2's fix pass in the range `6f517422..2368e8b9`. The range holds `54c22f09`, which commits round 2's record. It holds `e7951553` for finding 1, `9be8e702` and `6d83a266` for finding 2, and `2368e8b9`, which closes both findings and adds a row to `frame/plan.md` *Judgments of the run*. It holds no merge, and `origin/release/v0.3.0` stands at `d475473f`, the merge base, as at round 2. Each commit carries `IADD-Routing: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read` (executed: `git log --format='%h %(trailers:key=IADD-Routing,valueonly)' 6f517422..HEAD`).

The files read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `trail/rounds/round-1.md` and `trail/rounds/round-2.md`. Of them the range changes `gaps.md`, `trail/phases/phase-2.md`, `frame/plan.md` and `round-2.md`. The others read as at round 2's target. No `pr.md` or `pr.<lang>.md` stands yet.

Carried from round 2, not established again: the code path of a pane's two launches through `Daemon#paneStart` (`daemon.ts:2299`, `:2973-2984`), and the merge `ceb3cf57`'s resolutions. The range changes no source file, so neither is read again.

## Findings

### 1. The fix pass's judgment row says the architecture `change`s' `check:` lines name `test/daemon-work-items.test.ts` alone, and they are `add`s that name three files

```iadd
severity: should
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/plan.md:78`
evidence: executed `grep -n "check: apps/desktop" agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/design.md` and `grep -n "^- change\|^- add" agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/design.md` at the target; read `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/plan.md:78`
```

Why it matters: the row `2368e8b9` adds reads "Scenario 12's *Verifiable how* and the `check:` lines of the architecture `change`s keep naming `test/daemon-work-items.test.ts` alone". Scenario 12's *Verifiable how* does name that file alone. The rest is false at the target. The frame's `docs/architecture*.md` entries are `add`s, at `frame/design.md:128`, `:133`, `:138` and `:142`. Only the two `add`s to *What each session loads* carry a `check:` line (`:132`, `:137`), and each names `test/hooks.test.ts`, `test/issue-record.test.ts` and `test/daemon-work-items.test.ts`. This row is the record of a judgment, and the settle reads such a record against what the judgment cost. A reader who opens the frame looking for an architecture `change`, or for a `check:` line with one file, finds neither. The judgment itself, to leave `test/daemon-word.test.ts` out of those lines, is the orchestrator's, and this round does not reopen it. The grep was run on the row's words in this work item's records. It printed this row alone, a sample under contract rule 19.

```markdown
| 2026-11-29 | Scenario 12's *Verifiable how* keeps naming `test/daemon-work-items.test.ts` alone, and the `check:` lines of the two `docs/architecture*.md` `add`s to *What each session loads* keep naming `test/hooks.test.ts`, `test/issue-record.test.ts` and `test/daemon-work-items.test.ts`, without `test/daemon-word.test.ts`; the account change's restart is held by round 2's case in `test/daemon-word.test.ts`, which the broad gate runs. | The lines are not false, and `check:` names a target a settle runs, where the daemon-work-items file holds the launch the rule states. | `skills/settle/rule-changes.md` *the shape of a rule* |
```

```iadd
verdict: fixed 89760916
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/plan.md`
answer: the row is replaced by the finding's paste-ready text word for word; it now names the two `add`s to *What each session loads* and their three files, and keeps the judgment.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `e7951553` applies both of the finding's paste-ready fixes word for word. `gaps.md` `## Not done` reads `nothing`. `trail/phases/phase-2.md:52` now holds the screenshot run's observation, and ends "`a987c6ca` took the six again on the merged tree", which `git show --stat a987c6ca` holds. Executed: the finding's command, `grep -rn -F "taken again" agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/`, prints `frame/plan.md:77`, which is true, and four lines of `round-2.md`, which quote the old memo. It prints no line of `gaps.md` or `phase-2.md`. `grep -rn "Not done"` over `gaps.md` and `trail/phases/` prints only the heading at `gaps.md:15`, so no pointer at the old memo is left.

```iadd
confirms: round-2#2
```
What holds: `9be8e702` adds the case "tells a Claude Code pane of a work item made from an issue where the issue's record stands again when a change of its account starts it on the pane's conversation (scenario 12, #399, round 2, finding 2)" at `test/daemon-word.test.ts:1173-1199`, as the finding's sentences describe. Its setup is real:
- The work item is made on an existing branch, which `git branch` makes before `createWorkItem`.
- `withDirectory` (`test/daemon-run.ts:349`) writes the records root's marker and a `routing.md` whose `Branch` row names that branch.
- The case writes `issue.md` from `issueRecordText`, and waits for the inbox to carry issue 7 before the pane starts.

The case asserts the first launch's whole line with the paragraph. It then asserts the relaunch's line, `(await launches(pane.id, 3))[2]`, with the paragraph before `--resume` (`:1198`). Read: the relaunch's expectation is the only one that holds the paragraph after the change. So a start of `changeAccount` without `issueRecord` fails at `:1198` and nowhere else, which is the red the fix pass reports. This round did not run that mutant. Executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-word.test.ts`, run after `ps` showed no other worktree's vitest or gate, passed 54, the new case among them. The finding's two searches, run again in `apps/desktop`: `git grep -l '"changeAccount"' -- test` prints `test/daemon-word.test.ts` alone. `git grep -l 'issueRecord\|append-system-prompt ' -- test` now prints `daemon-word` beside `daemon-inbox`, `daemon-work-items`, `hooks`, `issue-record` and `screenshots`. `6d83a266` closes `gaps.md`'s row on the change with the word `closed` in place, and names the case in its answer cell. It also rewrites the sentence of `phase-2.md:41` that pointed at that row.

What matched: the new case read against its group. Scenario 12's case in `test/daemon-work-items.test.ts:672` holds the start alone, and the change of account's case at `test/daemon-word.test.ts:1116` holds a work item with no issue. The new case holds the relaunch of a work item with one, which neither holds.

What matched: the judgment row's substance. `check:` names the targets the settle runs for the rule, and the case of the relaunch runs in the broad gate's suite. Leaving `test/daemon-word.test.ts` out of the two `check:` lines makes no line false, and the row cites `skills/settle/rule-changes.md`, whose opening names "the shape of a rule and its check line". Finding 1 is about the row's account of those lines, not about the judgment.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an interactive Claude Code pane keeps both the head's file and the paragraph in its system prompt, and whether the paragraph survives `/clear` | `frame/questions.md` Q1, `gaps.md` `## Not verified` | the orchestrator or the owner, by hand in the built app |
| The whole suite, the typecheck and `pnpm run test:app`, labelled `unverified`; this round ran `test/daemon-word.test.ts` alone | `gaps.md` `## Not verified` | the orchestrator, at the broad gate |
| The mutant that drops `issueRecord` from `changeAccount`'s start; this round read the case's assertions and did not run the mutant | `apps/desktop/test/daemon-word.test.ts:1198` | the fix pass's `agentic mutate` run, named in `round-2.md`'s close |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-word.test.ts` | exit 0, 54 passed |
