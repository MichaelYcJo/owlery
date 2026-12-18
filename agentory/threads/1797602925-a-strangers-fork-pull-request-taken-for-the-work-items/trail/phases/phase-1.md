# Phase 1: 1797602925-a-strangers-fork-pull-request-taken-for-the-work-items

## What this phase found

In the commands below, `<root>` is the repository's path and `<scratch>` the phase's scratch directory outside it.

**The frame's account of #1509 holds against the tree, and one count of it does not.** The phase was built on `abd846b28`, which merges the release branch after #1509 merged into it. `frame/design.md` G4 says #1509 moves the read of the upstream's branch, with its test that exactly one open pull request there is not a fork's, into `apps/desktop/src/daemon/push-name.ts`, and that the sending then ties from one list. The tree agrees: `push-name.ts#pushName` takes the upstream's name only where exactly one listed pull request is not a fork's and returns that whole list, and `pull-request-send.ts#sendHead` took `there ?? openPullRequests(cli, branch)` whole. G5 says `apps/desktop/src/daemon/pull-request-send.ts` stands at 197 lines. That count is of `180d4abe6`, and at `abd846b28` the file stood at 178 lines, since #1509 moved that read out of it. The section is dated to the commit the framer read, so this is no statement to fold. Judged against `skills/implement/SKILL.md` *A statement HEAD contradicts is fixed where the builder writes it, and named where it does not*.

**Choice taken from the `left to the build` row of where the cases of S2 to S5 stand, and how the sending is given the stored address and names its reading** (`frame/plan.md` *Alternatives considered*). The sending's `Sending` gains a required field `follows: string | null`, so each caller states the stored address, or null, and none can leave it out. The reading is `pull-request-send.ts#workItemsOwn`, which the module does not export, since only `sendHead` and `followCleared` read it. The cases of S2, S3 and S5 stand in `apps/desktop/test/pull-request-send-head.test.ts`, where the sending runs with no daemon. S4 stands there for the sending, and in `apps/desktop/test/chain-pull-request-fork.test.ts` through both callers, which is the case that holds the callers' hand-over of the address. S1 through the press, the hotfix branch among it, stands in `apps/desktop/test/chain-pull-request-fork.test.ts` beside the case of *Done when*. No other program and no later phase reads these choices, as the row says.

**Choice taken from the `left to the build` row of each further place outside the policy root that states which listed pull request the sending takes**, whose reader is the proofer of the round that reads this phase. The search was G6's own: `git grep -n -i -E "fork|more than one open pull request|lists one|ties|already has an open pull request|second pull request|one open pull request" HEAD -- apps/desktop/src docs/*.md`, read with each line's paragraph. It is a sample, by the frame's row. Beyond the docstrings G6 names, which the phase corrected, it printed these lines that state the subject, and each holds as it stands:

- `apps/desktop/src/shared/protocol-open-pull-request.ts`, the comment on `opened`: "false where it tied the branch's one open pull request". The press still ties one open pull request of the branch, the one the sending keeps. `gaps.md` *Not done* says why the comment was not reworded.
- `apps/desktop/src/daemon/pull-request-watch.ts#rewriteFailureSays`: "GitHub lists N open pull requests of the branch". The count is of what the watch's rewrite keeps, as it was before this work, since that rewrite already set aside a fork's other than the one it follows.
- `apps/desktop/src/daemon/hand-push.ts` and `apps/desktop/src/daemon/push-name.ts`, on the one open pull request of this repository on the upstream's branch. That is #1509's rule of which branch the push goes to, which *Scope* *Out* item 1 leaves.
- `apps/desktop/src/daemon/github.ts#openPullRequests`, which says a fork's pull request of the same branch name stands among what GitHub lists. It still does.

**Each new case was seen red.** The case of *Done when* and the case of S1 through the press were seen red against the code before the change, the stage editing the fork's pull request and the press tying it:

```
agentic red --from abd846b28 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/chain-pull-request-fork.test.ts" src/daemon/pull-request-send.ts src/daemon/daemon-pull-request.ts src/daemon/daemon-open-pull-request.ts
agentic red: red (exit 1 with the paths as abd846b28 holds them, exit 0 at HEAD 56a91d915; 0 of 3 paths did not stand at abd846b28, and 0 files of HEAD's were taken out; 164.1s)
```

The cases of S1 to S5 at the sending, and of S3, were seen red against the code before the change. The first tied the stranger's pull request #6, and the second refused two:

```
agentic red --from abd846b28 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts -t #1510" src/daemon/pull-request-send.ts src/daemon/daemon-pull-request.ts src/daemon/daemon-open-pull-request.ts
agentic red: red (exit 1 with the paths as abd846b28 holds them, exit 0 at HEAD 56a91d915; 0 of 3 paths did not stand at abd846b28, and 0 files of HEAD's were taken out; 60.5s)
```

The case of S4 through both callers, added in `a812a387c`, takes its red from the two breaks of the callers below.

**Mutation claim of `pull-request-send.ts#workItemsOwn` and of the seams that wire it in.** The run broke the reading three ways: it dropped the stored address, kept the whole list, and kept every fork's but the stored one. It took the reading out of `pull-request-send.ts#sendHead` and gave it no address there, and took it out of `pull-request-send.ts#followCleared`. The last break is the seam of the watch's rewrite, and the case of `apps/desktop/test/daemon-open-pull-request.test.ts` that opens "rewrites the body of the pull request it follows where that pull request's branch stands in a fork" failed on it. Each other break failed the case of `apps/desktop/test/pull-request-send-head.test.ts` that opens "keeps of the branch's list the pull requests of this repository":

```
agentic mutate src/daemon/pull-request-send.ts --timeout 1500 --cwd <root>/apps/desktop --replace <the six pairs> --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/chain-pull-request-fork.test.ts test/daemon-open-pull-request.test.ts --bail 1 -t '1510|1435 round 2 finding 1'" --out <scratch>/mutants-send
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (682.4s)
```

**Mutation claim of the callers' hand-over of the stored address**, the seams `daemon-pull-request.ts#PullRequestSubject.runPullRequest` and `daemon-open-pull-request.ts#OpenPullRequestSubject.press` each make with `follows: item.pullRequest?.url ?? null`. The case of `apps/desktop/test/chain-pull-request-fork.test.ts` that opens "is told from the pull request the work item stores" failed on each break. On the stage's break the stage opened a second pull request in place of the edit of the stored one, and on the press's break the press answered `opened: true`. Each run printed its verdict as its first line:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1500 --cwd <root>/apps/desktop --replace 'from: base.reads, follows: item.pullRequest?.url ?? null,' 'from: base.reads, follows: null,' --tests "node scripts/test-in-electron.mjs test/chain-pull-request-fork.test.ts --bail 1" --out <scratch>/mutants-stage
red: the cases failed against the mutation (exit 1) (60.3s)
```

```
agentic mutate src/daemon/daemon-open-pull-request.ts --timeout 1500 --cwd <root>/apps/desktop --replace 'from, follows: item.pullRequest?.url ?? null,' 'from, follows: null,' --tests "node scripts/test-in-electron.mjs test/chain-pull-request-fork.test.ts --bail 1" --out <scratch>/mutants-press
red: the cases failed against the mutation (exit 1) (64.9s)
```

**The suite's commands at the phase's end**, at `3212c6b3c`, each in `apps/desktop`:

- The 129 test files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths, the six files the *Verified by* cell names among them: `node scripts/test-in-electron.mjs <the 129 files>`, which ended `Test Files  129 passed (129)` and exited 0. The listing's 60 built-app files ran in the run below.
- The two changed files slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-pull-request-fork.test.ts test/pull-request-send-head.test.ts`, which ended `Test Files  2 passed (2)` and exited 0.
- The built-app files: `OWLERY_BACKGROUND=1 pnpm run test:app`, which ended `Test Files  53 passed | 7 skipped (60)` and exited 0.
- `pnpm run typecheck`, which exited 0.
