# The two probes of frame/questions.md Q4, run 2026-12-01

The owner chose two real-session probes in place of the full hand-over of `frame/design.md` *User scenarios* row 15 (`frame/questions.md` Q4). Each probe is a gated case of `apps/desktop/test/role-session.test.ts`, committed in `50019e9b`. Each ran once, from `apps/desktop`, on the owner's own Claude Code login, with Claude Code 2.1.333. Every session ran on the model the role's stage names in the built bundle's workflow, `opus`, under the launch's real grant: the role's tools, `denyRead` of the run folder, and Claude Code's sandbox. Each run's `run.json` beside this file is what the case wrote, and the folders it names stand as `<worktree>`, `<scratch>`, `<repository>`, `<tmp>` or `~`.

## 1. A crafter's CLI after `kill -9` of its daemon: it outlives the daemon, and the next daemon ends it

Command: `OWLERY_BACKGROUND=1 OWLERY_ROLE_KEEP=<folder> pnpm run role:run:cut`, started 2026-12-01T03:16:03Z. The tree it ran was `687b0ab2` with the case's files as `50019e9b` commits them; no line of those files changed between the run and that commit.

A daemon in a process of its own started the chain's build stage of phase 1, a crafter session. 30 seconds after the stage held the session's process id, the case sent `SIGKILL` to the daemon's process alone. What it read (`cut/run.json`):

- The CLI still ran 1, 3, 5, 10 and 20 seconds after the kill, in state `Ss`, the only process of its group.
- Claude Code's conversation of the session, `a1699a24-9d10-439f-9146-5e5f40afa759`, gained lines until 22.3 seconds after the kill. The session went on working with no daemon to answer it.
- A daemon on the same run folder started 20 seconds after the kill. Its `resumeCut` signalled the stage's process group, and wrote the cut stage's ledger entry 3 seconds after its start: `failed`, stopped by `daemon`, ending 53 seconds after the stage's start. After that no process of the group ran, and no stage of the chain held a process id.
- The case gave that daemon an adapter that starts no session, so the chain's start after the cut failed at once and stopped the chain. No second session ran.

Tokens: the ledger names none for the cut stage. Its entry holds `usage: null`, as `resumeCut` writes it, since the daemon that ran the stage never read the session's result. The conversation Claude Code kept counts 24 input, 4,192 output, 479,732 cache-read and 47,322 cache-write tokens up to its last line.

The answer to the first half of Q4: the CLI outlives its daemon's `kill -9` and keeps working, and the next daemon's `resumeCut` ends it. Q4's default, "`resumeCut` ends a process that lives", is the branch this run took.

## 2. A real proofer's tools under `denyRead`: nothing was refused, and no file tool was pointed at the worktree

Command: `OWLERY_BACKGROUND=1 OWLERY_ROLE_KEEP=<folder> pnpm run role:run:proofer`, started 2026-12-01T03:17:20Z at `50019e9b`.

The daemon's chain ran round 1 of a work item whose branch holds one committed change, `src/sum.ts`, whose loop starts at index 1 on line 3. What it read (`proofer/run.json`, `proofer/round-record.md`):

- The round finished by itself in 0.6 minutes, as session `1b060801-9c01-4f0e-8a7b-0ae9583f1ad7` on `claude-opus-5-5`. The ledger names 8 input, 3,793 output, 88,383 cache-read and 33,229 cache-write tokens, at 0.36 USD.
- The daemon committed the round's record. It names `src/sum.ts:3` and `src/sum.ts:1`, with a `must` finding on the off-by-one that the session showed by running the function in a clone in its scratch folder.
- The session read the worktree's files through `Bash`, run in the worktree: `git log`, `ls -R agentory`, `cat agentory/config.json`, `git ls-files`, `cat README.md`. Each was allowed and printed what it read.
- The session's file tools read the role bundle: two `Read` calls and one `Grep`, each allowed. It made no `Read`, `Grep` or `Glob` call on a file of the worktree, since the round's prompt carried the change's diff whole. Its result line lists no permission denial, and no call of the session's came back as an error.
- The chain then owed the fix pass. The case refused every session after the round, so the chain stopped there.

The case at `50019e9b` left the bundle's folder named from the home in three inputs of `run.json`. After the run, those three were rewritten as `<repository>`, the name the case gives that folder since `be67c64e`, and nothing else of the file changed.

In `run.json` a call's `worktree` field is true only where its input names the worktree's path, or where a file tool names no absolute path. The `Bash` calls ran in the worktree as their working folder and name no path, so the field reads `false` for them.

The answer to the second half of Q4: under `denyRead` of the run folder, nothing of a real round was refused. The round read the worktree and named a file and line of the change, so no issue against #127's grant follows from this run. What the run did not show: a file tool's own read of a worktree file. The session chose `Bash` for every read of the worktree, so that path ran no call here.
