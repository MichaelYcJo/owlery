# Review round 2: 1796167008-a-pane-under-an-account-asks-at-every-memory-write

```iadd
target: ff27d1c7, fixes c8ed9a51..ff27d1c7
```

This is a verifying round. It reviews the range from round 1's target to the branch's head. That range holds the record of round 1 (`ae53574d`), the framer's fold of finding 1 (`fcca87a9`), the fold's judgment row and the requote in `pr.md` (`a463fe45`), the fix pass that builds H1's condition (f) (`5440edeb`), the record of the close (`7530e060`), and the move of two sentences in `frame/design.md` *Scope* Out (`ff27d1c7`). After `git fetch origin`, the merge base with `origin/release/v0.3.2` is still that branch's tip, `ec9d0fbe`, so the range holds no merge of the base.

Carried from earlier records, and not established again: where the subagent's local-scope folder is built in the executable of Claude Code 2.1.334 (round 1, finding 1), and the fold's probe `test_tmp_memory_probe_5.mjs`, which `frame/design.md:25` records as executed. That probe says the folder Claude Code reads without the variable is `.claude/agent-memory-local` of the session's working directory. Condition (f) depends on that fact, and this round did not run that probe again. Every verdict below was reached at `ff27d1c7`.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close of finding 1. The fold gave H1 condition (f), and the code builds it as H1 states it (`frame/design.md:86`). `apps/desktop/src/daemon/adapters/claude-memory.ts:89` names no folder where anything stands at `.claude/agent-memory-local` of `paneFolder`. It reads with `lstatSync` (`stands`, `:54-61`), so a link that leads nowhere counts as something, as (f) says. The check runs after (e), so each refusal reports the first condition that failed (`:74`). `apps/desktop/src/daemon/hooks.ts:218` passes `start.folder`. That is the folder the pane's process starts in: `daemon-panes.ts:491-492` builds the start from the `folder` it is given, and both callers pass the cwd they spawn in. At a first start, `:514` passes `cwd` and `:520` spawns in it. At a change of account, `:409` passes `session.cwd` and `:410` spawns in it. The fix adds a guard and replaces no mechanism, and the finding is no race and carries no `recurs:` line, so the close owes none of the lists of *A close is confirmed only where the fix covered its class*. Its cases fail without the guard (executed, *Probes*):
- With line 89 removed, `claude-memory.test.ts:143` and `hooks.test.ts:372` fail, each because a folder was named.
- With the dangling link not counted, `claude-memory.test.ts:148` fails.
- With `.claude` checked in place of `.claude/agent-memory-local`, `claude-memory.test.ts:136` fails.

Each failure is in the case the close names, on the line that holds the guard. At `ff27d1c7` the two touched unit files pass (44 cases), `daemon-panes-claude.test.ts` passes (15 cases), and H2's stand-in case passes on Claude Code 2.1.334 (executed).

What matched: the texts that the fold and the close named now agree with the code.
- The file comment `claude-memory.ts:12-24`, the type comment `:38`, and the function comment `:63-75` name both moves and both conditions.
- The comments of `hooks.ts` at `claudePaneCommand` (`:127-132`) and `paneCommands` (`:200-205`) name the pane's folder as an input of the judgment.
- The new and renamed case titles (`claude-memory.test.ts:46`, `:132`, `:139` and `hooks.test.ts:361`) state what each case asserts.
- `changelog.md:6` states the two conditions, both moves, and where a subagent's first local-scope notes stand. The comment `daemon-panes-claude.test.ts:328` names the empty worktree.

Round 1's evidence command, `git grep -n -F "user-scope memory"`, was run again at `ff27d1c7`. It printed `changelog.md:6`, `design.md:48`, `:77`, `:95`, `plan.md:28`, `claude-memory.ts:13`, `claude-memory.test.ts:116` and round 1's own lines. Each line it printed that states what the variable moves states both moves, or is a rejected row or condition (e)'s own case. A wider `git grep -n -F "agent-memory" -- apps docs scripts CLAUDE.md README.md` printed no other statement of the conditions. The searches are a sample, and a statement in other words stands unread (executed).

What matched: every call of the judgment passes the pane's folder. `git grep -n "memoryFolderOf("` lists `hooks.ts:218` and the calls of the three test files, and each passes two arguments (executed). H2's stand-in case judges for the folder its session runs in (`pane-memory.test.ts:133`). The real pane case judges for the temporary repository it starts the pane in (`:168`). The precondition of the account case judges for an empty folder (`:240-243`), so its answer depends on the config folder alone (read).

What matched: the records a later step acts on, at `ff27d1c7`, against the code.
- S6 and S7 (`design.md:76-77`) and H1 (`:86`) state (f) as the code builds it.
- The rule and its Korean edition (`:95`, `:100`) list the same five refusals, and the Korean edition renders each sentence.
- *Alternatives considered* states the same condition and residue: the chosen row on (c) to (f) (`plan.md:25`) and the two rejected rows on the local-scope move (`:26-27`).
- *Operational impact* (`plan.md:56`) and the fold's row of *Judgments of the run* (`:69`) state the same condition and residue.
- Q1 (`questions.md:14`) names the third case where a pane keeps asking, and the first local-scope notes.
- `pr.md` quotes Q1's `Question` and `Default until answered` cells and the prefix row's two cells exactly: a Python comparison of each quote with its cell printed `True` four times (executed).
- `gaps.md` is unchanged in the range, and its rows still name the orchestrator for the broad gate and for each real pane run.

`ff27d1c7` put "An account folder Owlery made is not in the first case" back under the bullet whose first case is a `projects` link of another name (`design.md:48`), where "the first case" names that link again (read). That bullet's sentence "This narrows the issue's second *Done when* item" is about the first case. The third case, a working copy that holds `.claude/agent-memory-local`, also leaves a pane under an account asking, which narrows the issue's first item too. The bullet places that case out of scope, and Q1, which `pr.md` quotes, names it. So the owner and the inspector see the narrowing, and no reader acts wrongly. This paragraph records the fact for the inspector and is no finding.

What matched: each new test, read against its group. The case at `claude-memory.test.ts:139` holds (f) and its dangling link. The case at `:132` holds that only `agent-memory-local` refuses, which no other case holds. The case at `hooks.test.ts:361` holds that the daemon's command passes the pane's folder, under an account and under System default, which no other case of `paneCommands` holds (read, and shown by the mutants above).

What matched: file length. `agentory/config.json` declares no `File length` key. The files the range changes stand at 91 lines (`claude-memory.ts`), 324 (`hooks.ts`), 150, 416, 254 and 645 (the four test files), so none grew past the 800-line guide of `docs/architecture.md` *Overall layout* (executed, `wc -l`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's three *Done when* items in a real pane, under an account and under System default, with the hook events (S1, S2, S3, S5, `frame/questions.md` Q2). Each real pane case starts a signed-in session and spends a person's usage, and the spawn told this round not to run them. | `apps/desktop/test/pane-memory.test.ts:239-251` | the orchestrator, by `OWLERY_PANE_ACCOUNT=<folder> pnpm run pane:memory` in `apps/desktop`, as the open rows of `gaps.md` name |
| The broad gate: the whole suite, the lint and the typecheck. This round ran only the test files the range touches, so the suite stays `unverified`. | the work item's tree | the orchestrator's broad run |

Nothing is left open for the round itself. The orchestrator's runs on the real path come due next, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.

## Probes

All runs were made in a clone of the branch at `ff27d1c7` under the round's scratch directory, in `apps/desktop` unless the row says otherwise. Each mutant was applied with the `Edit` tool and removed with `git checkout` before the next run.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/claude-memory.test.ts test/hooks.test.ts --reporter=dot` | exit 0: 2 files and 44 cases passed |
| the same command, with `claude-memory.ts:89` replaced by a line that reads nothing | exit 1: 2 cases failed, at `claude-memory.test.ts:143` (a folder named where `agent-memory-local kept` was expected) and at `hooks.test.ts:372` (the command carried `CLAUDE_CODE_REMOTE_MEMORY_DIR`) |
| the same command, with line 89 reading the path by `realpathSync`, so a link that leads nowhere is not counted | exit 1: 1 case failed, at `claude-memory.test.ts:148` |
| the same command, with line 89 checking `.claude` in place of `.claude/agent-memory-local` | exit 1: 1 case failed, at `claude-memory.test.ts:136` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-panes-claude.test.ts --reporter=dot` | exit 0: 15 cases passed |
| `env -u OWLERY_PANE_ACCOUNT pnpm run pane:memory` | exit 0 on Claude Code 2.1.334: the stand-in case passed, and the two real pane cases were skipped |
| `node apps/desktop/scripts/citations.mjs`, from the clone's top | exit 0: "Each citation of a unit names a file that declares it." |
