# Closing memo: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite with its built-app files, the repository-wide lint and the typecheck over the whole branch | ran `node scripts/gate.mjs` at `15a4a4ab5`: every test file and the typecheck ran, and the ten files that failed passed when the gate ran them again, one of them in a run of its own, as `trail/gate.md` holds |
| closed On the real path, the built app weighs a round's one large and one small `should`: one commit holds the decision, the close and the filing step, the fix pass takes the small one with its grounds, and no round follows that the fix does not owe | ran `electron . --user-data-dir=<run>/app` at `e5690ff94`: the built app, over the records `trail/phases/phase-3.md` names, on a login, 2026-12-22. One commit held the decision (round-1#1 follow-up, round-1#2 fix), the close of the large finding and the step that files it. The fix pass then changed the small one alone, in one line of the program and one case, and the chain went on to the gate and the inspection with one round record on the branch |

## Not done

A daemon that ends between writing a judgment's decision and committing it leaves that decision and its step in the worktree, beside the ones a judgment made again writes. The window stood before this work for every judgment `apps/desktop/src/daemon/daemon-chain-run.ts#recordJudgment` writes, and its repair has to keep a word a person put on the stale block, so it is issue #1807 and not part of this work.
