# Review round 2: 1795922966-a-role-session-frames-the-work

```iadd
target: 1500bd3d, fixes 9f95525c..1500bd3d
```

The round reviewed the code of `ce904d6b`, `671d728e` and `d3275504`, the fixes of round 1. It read the fold `f52d7b1e`, the records `e8a15f8b`, `2d788566`, `df55c286`, `0f4687ba`, `47d40906` and `1500bd3d` of the range, and the work item's records whole at `1500bd3d`. The range holds no merge, so nothing in it came from another work item. Each of the ten commits carries this work item's `IADD-Routing:` trailer alone (`git log --no-merges --format='%(trailers:key=IADD-Routing,valueonly)' 9f95525c..HEAD`, executed). The round carried from round 1 the coordinates of its three findings and its three probes. It wrote the probes again where they settle a close, and ran them in round 1's clone, moved to `1500bd3d`.

## Findings

No finding.

The close of round 1's finding 3 holds one sentence that reads wrong and misleads no party. `trail/rounds/round-1.md:133` says that `671d728e` spells the ignorable code point as an escape "in place of the raw character". The code span that is to show the escape holds the raw U+200C, where `671d728e` writes the six characters of the escape, a backslash followed by `u200c` (`apps/desktop/test/daemon.test.ts`, the case of a file of git's, read). The code is right, and the sentence only shows nothing where it means the escape.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: no framer session starts on a worktree whose change the frame's commit would refuse. `stage-records.ts#outsideFrame` holds the commit's condition and its sentence. `frameStage` reads the worktree's uncommitted paths once, throws a `ChainStop` with that sentence before the prompt is built, and takes the drafts from the same read. `recordFrame` reads the same function before its commit (read, `apps/desktop/src/daemon/stage-records.ts:290-325` and `:376-378`). Round 1's probe `test_tmp_frame_loose.test.ts`, run again at `1500bd3d`, left the chain `stopped` with "The chain stopped: the worktree holds a change no commit holds outside the frame/ folder, at agentory/threads/1795388700-cleared-work/gaps.md." It started no session and listed no stage, and the head did not move (executed). At `9f95525c` the same probe had started one framer session, so the new case of `chain.test.ts` (scenario 13) fails against the code before the fix. The fix follows the fold: *Scope* item 10, *Data & interfaces*, scenario 13 and *Alternatives considered* row 11 name `outsideFrame` as a function that gives a sentence or null, and the code is that function. `changelog.md:7` and the `## Rule changes` `add` in both editions say that no framer session starts past such a change (read).

```iadd
confirms: round-1#2
```
What holds: no record states the frame's commit as it stood before the fold. `2d788566` rewrote `changelog.md:7`. The fold `f52d7b1e` rewrote the `to` of the English `add` and of the Korean one (`frame/design.md:176` and `:181` at `9f95525c`): the commit takes every file of the folder, a keep file among them, with the work item's record of decisions and of refused calls, where the three files stand. Round 1's search, run again at `1500bd3d`, printed `frame/design.md:75`, which is *Scope* item 10 and holds. It also printed `trail/phases/phase-2.md:7`, a dated record of the phase, the lines of `trail/rounds/round-1.md` that quote the finding, and `apps/desktop/role-bundle/skills/implement/fix-pass.md:90`, which states a fix pass's condition (executed). The search is a sample under contract rules 12 and 19.

```iadd
confirms: round-1#3
```
What holds: under the frame's grant `verdictOn` refuses a write inside `frame/` whose path holds a part that opens with `.git`. It folds case and drops Unicode's default-ignorable code points. It reads each part from the path's text and from where each reading really lands (read, `apps/desktop/src/daemon/role-grants.ts:170-194`). Round 1's probe `test_tmp_verdict_on.test.ts`, run again at `1500bd3d`, now refused `<frame>/.git/config` under `outside-frame`. Every other answer of that probe stood as at `9f95525c`, the crafter's two among them (executed). The close's statement that a link staying inside `frame/` escaped `insideFolder` is right: the new case of `daemon.test.ts` refuses a write through such a link into `.git`. The refusal has its own sentence, so the sentence of a write outside the folder is unchanged. `git grep -n -F "write only inside the frame/ folder" -- apps/desktop` printed `role-grants.ts:174`, `daemon.test.ts:1340` and `role-session.test.ts:579`, each that unchanged sentence (executed). The fold names the refusal in *Scope* item 2, scenario 3, *Data & interfaces* and the `change` on *Agent adapters* in both editions, and `changelog.md:6` says it (read).

What matched: the test files the fixes touch, each run alone from `apps/desktop` of the clone at `1500bd3d`. `node scripts/test-in-electron.mjs test/chain.test.ts`: 132 passed. `node scripts/test-in-electron.mjs test/daemon.test.ts`: 175 passed. `node scripts/test-in-electron.mjs test/pr-check.test.ts`, which calls `recordFrame`: 32 passed (executed).

What matched: the two new cases, read against their groups. The case of scenario 13 in `chain.test.ts` *the frame stage (#52)* is the one case that starts a chain on a change outside `frame/`. The case of `recordFrame`'s refusals reads the commit, and this one reads the start. The new case of `daemon.test.ts` under *of a framer* holds the files of git's. The case before it holds the writes outside the folder. Neither repeats another.

What matched: phase 1's keep search, piped to `diff` against `frame/keep-1.txt` from the worktree's top at `1500bd3d`, exited 0 (executed).

What matched: `gaps.md` at `1500bd3d` holds every row and every paragraph it held at `9f95525c`. `df55c286` added two paragraphs to *Not done*, and `47d40906` removed them in the same range, so the range leaves no memo out (read, `git diff 9f95525c..HEAD -- gaps.md`). The three new rows of *Not verified* name the orchestrator.

What matched: the judgment of `frame/plan.md` *Judgments of the run* on round 1's row of *Not judged*. It says that a file a person leaves uncommitted in `frame/` is read as a draft and committed with the frame. That holds against the code: `outsideFrame` lets a path inside `frame/` through, and `frameStage` lists it among the drafts (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The frame stage's prompt and the framer's definition still say that "an earlier frame stage left" the files `frame/` holds uncommitted, "a draft no party read". Under the judgment of *Judgments of the run*, a person's own file there is also such a file. Whether the prompt names it as a person's text is not judged | `apps/desktop/src/daemon/chain.ts`, `framePrompt`; `apps/desktop/role-bundle/agents/framer.md:45-47` | the orchestrator, at the fold |
| The crafter's grant reaches the same files of git's anywhere in the worktree, and `gaps.md` *Not done* says no issue was filed for it | `apps/desktop/src/daemon/role-grants.ts`, `GRANTS`; `agentory/threads/1795922966-a-role-session-frames-the-work/gaps.md:28` | the orchestrator, which files the issue |
| The whole suite, the project-wide typecheck, the built-app files and `pnpm run role:refusal:framer` for the refusal of a file of git's through the real CLI. The round ran none of them, by contract rule 2 and the spawn's rule of the machine | `agentory/threads/1795922966-a-role-session-frames-the-work/gaps.md` *Not verified* | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_verdict_on.test.ts` in `apps/desktop` of `<scratch>/round-1/clone` at `1500bd3d`, round 1's probe | 1 passed. `<frame>/.git/config` was refused under `outside-frame`, where at `9f95525c` it was allowed. Every other answer was as at `9f95525c` |
| `node scripts/test-in-electron.mjs test/test_tmp_frame_loose.test.ts` in the same place, round 1's probe | 1 passed. No session started, and the chain stopped with no stage and "The chain stopped: the worktree holds a change no commit holds outside the frame/ folder, at agentory/threads/1795388700-cleared-work/gaps.md." |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` in the worktree, with this record written | exit 0. It printed that the pull request's state is unknown and no pull request is judged ready, that it reads the working tree, and that the pull request's body is not read. It printed that git carries no gate record and no inspection file. It printed no line on a round record |
