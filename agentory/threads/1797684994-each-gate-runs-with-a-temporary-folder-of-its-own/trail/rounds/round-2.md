# Review round 2: 1797684994-each-gate-runs-with-a-temporary-folder-of-its-own

```aicd
target: d6770d11b, fixes cc4a74d1e..d6770d11b
```

This round is a verifying round. It read round 1's record first, then issue #604 through `gh issue view 604` and `routing.md`. It then read the range `cc4a74d1e..d6770d11b`. The range holds the merge `e3bffdc33` of `origin/release/v0.12.0` at `25eceeefd`, so the round reviewed the branch's own commits with `git log --no-merges -p cc4a74d1e..d6770d11b ^origin/release/v0.12.0` and the merge's resolution with `git show e3bffdc33`. The branch's own commits in the range change one file of code, `apps/desktop/test/daemon-role-sessions.test.ts` in `92eb0a794`, and the rest are records. The round reached its stage 1 answers before it opened the frame, `gaps.md`, `changelog.md`, `inspection.md`, `trail/gate.md` and the phase record. `agentory/parity.json` is not declared, so no parity review applies.

Carried, not re-established: the length of the run's `TMPDIR` that round 1 found at `apps/desktop/src/daemon/gate-folder.ts:60`, re-run here only as its finding's `evidence:` line; and the inspection's run that shows the role sessions' case failing at `e3bffdc33` under a `TMPDIR` of the run folder's shape and passing under the session's own (`inspection.md`, the row on whether that failure is the change's). This round read that case and the code it calls against the inspection's claim and did not run it again.

## Findings

### 1. Under the `TMPDIR` the change hands every gate run, the role sessions' case fails, so the repository's suite failed under the daemon's gate

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/daemon-role-sessions.test.ts:222`, `apps/desktop/test/daemon-role-sessions.test.ts:247`
evidence: read `inspection.md` (its row on whether the failure is the change's, executed by the inspector at `e3bffdc33`), `trail/gate.md:3`, `apps/desktop/test/daemon-role-sessions.test.ts:221-247` at `e3bffdc33` and at `d6770d11b`, `apps/desktop/src/daemon/daemon-role-sessions.ts:350`, `apps/desktop/src/daemon/daemon-role-sessions.ts:374`; executed `git grep -n -i -E "(through|by|via) a (symbolic )?link|real (one|path)|not (its|the) real|/var/folders|private/var|\bprivate/tmp\b" -- 'apps/desktop/test/*'`, `git grep -n -E "not\.toBe\((realpathSync|real)|startsWith\([^)]*\)\)\.toBe\(false\)|\.not\.toBe\([a-zA-Z]*\.worktree\)" -- apps/desktop/test` and `git grep -n "realpath" -- apps/desktop/test apps/desktop/scripts`
```

Why it matters: S6 of `frame/design.md` promises "this repository's suite passing under a daemon's gate". The inspection found that promise broken at `e3bffdc33`, and this round agrees. H1 hands each gate run a `TMPDIR` that is already a real path, `/private/tmp/owlery-gate-` followed by six characters and `/tmp`. The case that opens "gives each role's session the places its commands write and are refused, as real paths" made its run folder with `mkdtempSync(join(tmpdir(), "owlery-scratch-run-"))`. Its comment at `:222` said it relied on the system's temporary folder being reached through a link. The case then asserted at `:244` (`:247` at the target) that the real path of its scratch folders does not start with the run folder's path. Under the person's `TMPDIR`, `/var/folders/...` is reached through the link `/var`, so the assertion held. Under H1's `TMPDIR` there is no link, so `realpathSync(runDir)` equals `runDir` and the assertion fails. The broad gate of `trail/gate.md` at `e3bffdc33` failed in this file alone, twice. The inspector's run shows that the case passed under the session's own `TMPDIR`, so the failure follows from the change.

The defect is the change's. The case was not touched by the work, and its assumption broke only because H1 hands a real path. It is not a defect of the code under `src/`, which `daemon-role-sessions.ts:350` and `:374` show taking the real path of whatever run folder they are given. Under H1's `TMPDIR` the old case also lost its power, as `trail/phases/phase-1.md` records. A mutant that dropped either call to `realpathSync.native` handed back the path the case compared against, so the case could not tell it from the code.

At this round's target, commit `92eb0a794` changes the case as the block below shows. The case now takes the real path of its own temporary folder, makes a folder `run` in it and a link `via` to that folder, and hands the daemon `via`. `realpathSync(runDir)` is then `<runs>/run`, which never starts with `<runs>/via`, whatever `TMPDIR` the suite runs with. The worktrees' link at `:231` was already the case's own. By reading, a mutant that drops `realpathSync.native` at `daemon-role-sessions.ts:350` hands `unread` as `<runs>/via` against the expected `<runs>/run`. A mutant at `:374` hands scratch folders under `<runs>/via/scratch` against `scratches`, which is `<runs>/run/scratch`. So the case fails on either one under both `TMPDIR`s. The phase record's `agentic mutate` run under H1's `TMPDIR` claims the same two failures, at `:259` and `:253`, and this round read that claim as matching the code.

Whether any other case leans on the same assumption. This round made the list in two parts. A case that fails under H1's `TMPDIR` is listed whole by the broad gate's run of `trail/gate.md` at `e3bffdc33`. That run took every test file but ten under such a `TMPDIR`, as the inspection's `ps eww` of the gate's processes shows, and it failed in this file alone. For the ten files the gate skipped, this round read each line that calls `tmpdir()`, sets `TMPDIR` or calls `realpath`: `launch.test.ts:40`, `pane-first-start.test.ts:118` and `:139`, `pane-memory.test.ts:72`, `:102`, `:135` to `:138`, `:176`, `:236` and `:251`, `pane-status-line.test.ts:115` and `:139`, and `role-session.test.ts:249`, `:316` and `:839`. None of those lines asserts that a path under the temporary folder differs from its real path. A case whose pass does not change but whose power rests on the link is a second kind. It must compare against a real path, so the round listed each `realpath` call in the tests and the assertions `.not.toBe` and `startsWith(...)).toBe(false)` on paths. Each hit either makes its folder real first (the helpers at `accounts-cases.ts:29`, `daemon-files.test.ts:33`, `daemon-gate.test.ts:28`, `gate.test.ts:26`, `repositories.ts:112`), makes its own link (`claude-memory.test.ts:51`, `claude-accounts-calls.test.ts:64`, `daemon-accounts.test.ts:149`, `daemon-conversations.test.ts:36`, `chain-run.ts:533` for the `linked` option of `heavy-run.test.ts:60` and `daemon-work-items-pane-stage.test.ts:67`, `claude-role-launch.test.ts:150`), or compares paths that stand under no temporary folder (`chain-command-stages.test.ts:497`, `chain-pull-request.test.ts:157`, `chain-gate.test.ts:524`). The second kind is a sample. A case that takes its real path from git's output, from `pwd -P` or from `process.cwd()`, and not from `realpath`, escapes those searches. That part was not reached. Such a case still has its power in the runs of `check.yml`, which run `scripts/gate.mjs` under the runner's own `TMPDIR` and not under a daemon's gate.

```ts
    // The run folder is reached through a link the case makes, so its path is not its real one, whatever `TMPDIR` the suite runs with.
    const runs = realpathSync(mkdtempSync(join(tmpdir(), "owlery-scratch-run-")));
    cleanups.push(() => removeFolder(runs));
    mkdirSync(join(runs, "run"));
    symlinkSync(join(runs, "run"), join(runs, "via"));
    const runDir = join(runs, "via");
```

```aicd
verdict: fixed 92eb0a794
answer: The crafter's fix makes the case build its own folder as a real path, with a link `via` inside it as `runDir`, so the case reads the real-path handling of `daemon-role-sessions.ts` under any `TMPDIR`. It was seen red at `e3bffdc33`'s case under a run-folder-shaped `TMPDIR`, at `:244`, and green under both that and the session's own `TMPDIR`, 24 cases each; `agentic mutate` of `daemon-role-sessions.ts` under the run-folder `TMPDIR` printed 2 mutants, 2 red. The orchestrator's broad gate at `d6770d11b`, under such a `TMPDIR`, passed the file.
location: `apps/desktop/test/daemon-role-sessions.test.ts:247`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `changelog.md:7` keeps a folder only where the daemon or the chain command ended before the removal did, as H2 states, and `changelog.md:9` gives the real path of a run's `TMPDIR` as `/private/tmp/owlery-gate-` followed by six characters and `/tmp`, 35 bytes. Executed: the finding's `node -e` printed `/private/tmp/owlery-gate-XXXXXX/tmp 35`, and its `git grep -n -E '36 bytes|20 bytes shorter|36바이트' HEAD -- .` printed no line of `changelog.md`. It printed `frame/design.md:68` and `frame/plan.md:19`, which the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-19 corrects, that row itself, and lines of `trail/rounds/round-1.md` that quote the old figure. The fix replaced no mechanism and changed no code, so no list of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* applies.

What matched: whether the change still does what the issue asks after the range. The range changes no file under `apps/desktop/src`. The merge `e3bffdc33` touched `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/renderer/index.html`, and no file that makes, hands or removes the run's folder. Read: `git diff --stat cc4a74d1e HEAD -- apps/desktop/src`.

What matched: whether what worked before still works. The changed case still holds what it held before: each role's places reach the session as real paths, the scratch folders stand under the run folder's real path, and the earlier daemon's folder `1-before` is left as it was. It now holds those under either `TMPDIR`. Its cleanup removes `runs` with the link and the folder in it. Read: `apps/desktop/test/daemon-role-sessions.test.ts:221-279` at the target.

What matched: whether the tests protect the change. The range touches no seam of code. Its one change of code is a case, so no break is owed, and the case's power was read under finding 1.

What matched: the merge's resolution. `git show e3bffdc33` printed no combined diff, so the merge resolved no conflict. What it brought from the base is two other work items' records and code, a list of the screenshot run's inputs in `agentory/config.json`, and sections of `docs/architecture.md` and `docs/design.md` other than *Code runs the order, the orchestrator judges*. The `to:` texts of both `## Rule changes` entries stand at the target, and the `from:` text of the English entry does not. Executed: `git grep -c -F` of the last sentence of each `to:` text and of the English `from:` text at HEAD.

What matched: when the changed case acts (`skills/code-review/when-a-case-acts.md`). The case drives the daemon's role sessions. The range changes only lines before the case's first act. The case waits for all six starts through `c.until` before it reads a scratch folder. Read.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands of `src/daemon/chain-command-stages.ts` alone, and the range did not change it since round 1's target, where it stood at 962 lines.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed one `paired` line, for `apps/desktop/test/chain-command-stages.test.ts:503` beside `apps/desktop/test/chain-gate.test.ts:530`. The two cases stand. One drives the pane's chain command and the other the daemon's chain, each through its own wiring of `gateFolder`. Round 1's break of the daemon's `TMPDIR` failed the second and could not reach the first. The command printed no line for the case `92eb0a794` changes.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes at `d6770d11b` under a `TMPDIR` of the run folder's shape, the second half of S6, the changed case among them. The suite is labelled `unverified` | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/gaps.md` *Not verified*, row 2 | the orchestrator's broad run, with `TMPDIR` set as that row says |
| The close block of finding 1, which the spawn prompt asked this round to write. The round writes none, since `skills/code-review/SKILL.md` *The record* gives the close to the fix pass. This round read `92eb0a794` as the repair, as finding 1 states | `agentory/threads/1797684994-each-gate-runs-with-a-temporary-folder-of-its-own/trail/rounds/round-2.md` finding 1 | the orchestrator |
| Cases whose power, and not their pass, rests on the temporary folder being reached through a link, where the real path they compare against comes from git's output, `pwd -P` or `process.cwd()` | `apps/desktop/test/` | the orchestrator, which files the part it judges owed |

## Probes

| Command | Result |
|---|---|
| `node -e "const f=require('fs').realpathSync('/tmp')+'/owlery-gate-XXXXXX/tmp';console.log(f, Buffer.byteLength(f))"` | `/private/tmp/owlery-gate-XXXXXX/tmp 35` |
| `git grep -n -E '36 bytes\|20 bytes shorter\|36바이트' HEAD -- .` | No line of `changelog.md`. Lines of `frame/design.md:68`, `frame/plan.md:19`, `frame/plan.md:69` and `trail/rounds/round-1.md` |
| `git grep -n -i -E "(through\|by\|via) a (symbolic )?link\|real (one\|path)\|not (its\|the) real\|/var/folders\|private/var\|\bprivate/tmp\b" -- 'apps/desktop/test/*'` | Each hit is a case's own link, a folder made real first, a fixed string of a path, or a sentence of a role's text. Only the changed case's comments name the temporary folder's link |
| `git grep -n -E "not\.toBe\((realpathSync\|real)\|startsWith\([^)]*\)\)\.toBe\(false\)\|\.not\.toBe\([a-zA-Z]*\.worktree\)" -- apps/desktop/test` | Six lines: `daemon-role-sessions.test.ts:239` and `:247`, `heavy-run.test.ts:60`, `daemon-work-items-pane-stage.test.ts:67`, `chain-command-stages.test.ts:497`, `chain-pull-request.test.ts:157`. Each rests on a link the case makes or on a path outside every temporary folder |
| `git grep -n "realpath" -- apps/desktop/test apps/desktop/scripts`, less the calls on `mkdtempSync` and the imports | Each call takes the real path of a folder made real first, of a folder reached through the case's own link, or of a path outside the temporary folder |
| `grep -n -E "tmpdir\(\)\|TMPDIR\|realpath"` over the ten test files the broad gate skipped | The lines named under finding 1; none asserts a link |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | One line: `apps/desktop/test/chain-command-stages.test.ts: 962 lines, past the guide of 800, and 918 at the merge base with origin/release/v0.12.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | One `paired` line, for `chain-command-stages.test.ts:503` and `chain-gate.test.ts:530` |
