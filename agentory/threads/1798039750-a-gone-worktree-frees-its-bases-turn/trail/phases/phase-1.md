# Phase 1: 1798039750-a-gone-worktree-frees-its-bases-turn

## What this phase found

The frame held against the tree at the merge of the base (`b61c241cc`). No gap of it was filled.

One departure, in the wording of `frame/design.md` *Rule changes*: both documents say that a read a failed call to GitHub ends before it has judged the merge keeps the turn, and not that a read GitHub did not answer keeps it. The frame's words are wider than the code: a failed read of the repository's facts ends no read, and neither does a failed call in `mergeReads` of `apps/desktop/src/daemon/daemon-pull-request.ts`, which becomes a hold. So where the checks passed the turn is freed, as before this work. The documents also name the clone as what the read judges from when an error frees the turn.

Choices taken from `left to the build` rows of `frame/plan.md`:

- How the places report: each makes the report the routing's return already made, `{ given: false }`, whose meaning in `apps/desktop/src/daemon/base-bring-up.ts#TurnRead` now covers a read that could not judge the merge. A missing head and a missing directory of records share the routing's return.
- The cases: S1 to S3 are one table in `apps/desktop/test/daemon-bring-up.test.ts`, and S4 is a case beside it whose second work item stands on a base of another remote. S5 stands in `apps/desktop/test/daemon-stage-turn.test.ts`, since `daemon-bring-up.test.ts` is past the 60 s its layer gives a file in a loaded whole run (#1814). The cases of S1 to S4 lengthen it by about 13 s alone. They check that a holder whose folder, branch or records are gone, or whose judgment throws, frees the turn, that the next work item is brought up at that read, and that the holder is not merged. No lighter layer shows it: `base-bring-up.test.ts` holds what a report does to the turn, and whether the read reports is decided in the daemon's watch, over real git and a worktree that is really broken. Each case holds a condition of its own, and the file is not split, by `docs/testing.md` *The budget*.
- Further comments that state what frees a turn: the headers of those two test files, and one title of `apps/desktop/test/base-bring-up.test.ts`.

The cases of S1 to S4 were seen red against the code before the change. In this block and the next ones `<scratch>` is the builder's scratch directory, and `run.sh` there runs `node scripts/test-in-electron.mjs` in `apps/desktop` with its arguments:

```
agentic red --from b61c241cc --tests "<scratch>/run.sh test/daemon-bring-up.test.ts -t \(S[1-4]\)" apps/desktop/src/daemon/daemon-pull-request.ts
agentic red: red (exit 1 with the paths as b61c241cc holds them, exit 0 at HEAD 1053216c1; 0 of 1 paths did not stand at b61c241cc, and 0 files of HEAD's were taken out; 177.8s)
```

Each place's report was broken alone in `mergeRead`: the one at the gone folder, the one at a missing head, the one at a missing directory and the one in the `catch`. Each break failed the case of its own scenario, S1 to S4 in that order, and no other. The replaced texts are described between angle brackets, since each spans lines:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace <the report at the gone folder> <none> --replace <the shared return> <a return before it where head is null> --replace <the shared return> <a return before it where directory is null> --replace <the report in the catch> <none> --tests "<scratch>/run.sh test/daemon-bring-up.test.ts -t \(S[1-4]\)" --out <scratch>/mut1
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (301.7s)
```

The case of S5 passes against the code before the change, since the turn was kept there. It was seen red with a report added to the `catch` of `readPullRequest`, where the assertion on the waiting work item's head failed:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --timeout 1500 --replace "      read = { ...before, failure:" "      this.bringUp.onRead(item.id, { given: false });
      read = { ...before, failure:" --tests "<scratch>/run.sh test/daemon-stage-turn.test.ts -t S5" --out <scratch>/mut5
red: the cases failed against the mutation (exit 1) (22.6s)
```

Runs on the change, on macOS:

- executed, S2 deleted: its case, which removes the branch's ref with `git update-ref -d` while the worktree still stands on it.
- executed, S2 renamed: the same case with `git branch -m` in the holder's worktree in place of the deletion, run once as a change of the case that was not kept. It passed.
- executed: 16 test files of the 242 `apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, those on the watch, the merge, the pull request and the turn of a base: 240 cases passed. The others are the broad run's.
- executed: `pnpm run typecheck` in `apps/desktop`, exit 0.
