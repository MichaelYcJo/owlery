# Phase 1: 1797542348-the-short-wait-case-asserts-after-a-fixed-time

## What this phase found

The frame held against the tree as `frame/design.md` G1 to G14 state it, and the build departs from none of it.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.** The proofer reads them. Grounds: no other program and no later phase reads either place. Judged against `frame/plan.md` *Alternatives considered* and `docs/testing.md` *Waits*.

- The branch's head check stands in `daemon-pull-request.ts#followHead`, after `rewriteOf` answers yes, and `rewriteOf` stays a synchronous judgment from the reading. The case of S3 (git gives no head) therefore stands in `apps/desktop/test/chain-pull-request.test.ts`, where `frame/design.md` S3 allows it, and `apps/desktop/test/pull-request-watch.test.ts` is unchanged. The docstrings of `rewriteOf`, `followHead` and `readPullRequest` state the branch's head.
- The short-wait case waits with `c.until(() => views() > after)`, and the two new cases wait for the watch's next two `pr view` calls with `c.until`. The held command is the daemon's `for-each-ref` whose format names `%(objectname)`, which only `branch-since-base.ts#readBranches` issues. A hold that matches `%(symref)` also holds `worktree-bases.ts#baseRef`, which the chain's start reads, and hangs the chain. The two new cases are two `it`s over one helper, `watchedAtOlderReading`: a second `heldGit` in one case stacks over the first, whose stand-in is not released until the case ends, and the second case's hold never arrived.

**Runs of the phase's *Verified by* cell**, each the file or files under `apps/desktop` through `node scripts/test-in-electron.mjs`, the launcher queueing each behind the other worktrees' suites.

- `test/chain-pull-request.test.ts test/pull-request-watch.test.ts test/daemon-open-pull-request.test.ts test/daemon-pull-request.test.ts test/records-place-workflow-text.test.ts` passed: 5 files, 104 cases, in the tree with the version move written (`apps/desktop/package.json` and the workflow).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` passed: 28 cases, 342 s of which 119 s waited for slots, past the file's 60 s budget as a slowed run is.
- `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` at the repository's top exit 0.
- The listing of `tests-reading.mjs` for `apps/desktop/package.json` is every test file (`frame/design.md` G12), so the rest of it is the broad gate's, and the `install` and `test:app` heavy commands of `Check inputs` are the orchestrator's with it (`gaps.md`).
- `agentory/config.json` holds no `Fast checks` key, so no run of it was made.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` names `apps/desktop/src/daemon/daemon-pull-request.ts` (833 lines, 830 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (899 lines, 861 at the merge base), both under the limit of 1000. The first still holds the pull request subject's reads and writes of a work item's pull request, and the check is one more line of `followHead`. The second holds the cases of the pull request stage and the watch, and two cases and a helper are added.
- The run on the real path of the pin: `git clone --quiet --depth 1 --branch v0.10.2 https://github.com/MichaelYcJo/owlery.git` in the scratch directory exited 128, no tag standing (`frame/design.md` G10), and the same clone with `--branch release/v0.10.2` exited 0 and gave a tree holding `agentory`, `apps` and `docs`. The clone of the tag is the orchestrator's at the release's close (`gaps.md`).

**Mutation claim.** The mutants broke `apps/desktop/src/daemon/daemon-pull-request.ts#followHead` (the branch's head check), where `readPullRequest` keeps the held read's wait, and where `readPullRequest` stores. They ran in one call over the case "keeps the pull request the stage stored while a read of the watch asked gh" and the two cases "rewrites no body of the pull request the stage stored where the watch reads …". Each mutant failed at least one of them:

- the check removed: both new cases red, each by the timeout of its wait for the watch's second `pr view`;
- the check passing where git gives no head: the case of no head red;
- the held read setting its own wait over the stage's: the short-wait case red, by the timeout of its wait for the watch's next `pr view`;
- the held read storing what it gave: the short-wait case red, at its `toMatchObject`.

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace <the branch's head check> <if (false) return read;> --replace <the branch's head check> <passes where git gives no head> --replace <the wait kept only where nothing set it meanwhile> <always set> --replace <the store guard on the changed pull request> <only the missing pull request> --tests <the narrow command, a script of the scratch directory> --timeout 900 --out <a directory of the scratch directory>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1415.5s)
```

A slowed run of the old case does not show red, as `frame/design.md` G14 states, so the old order's red is the held read of the branch of the new cases.
