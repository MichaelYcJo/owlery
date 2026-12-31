# Inspection: 1798721779-the-release-check-ends-on-a-slow-runner

## Claims re-run

`<scratch>` is the inspector's scratch folder outside the repository. Each command ran from `apps/desktop` of a clone, or from the clone's top for `agentic`.

| Claim | Source | Command | Result |
|---|---|---|---|
| One chain with a clean round started 318 git processes and starts 208, and one with a fix pass and a second round 477 and 322, with the counts of `show`, `ls-tree` and `cat-file` beside them | `apps/desktop/measurements/daemon-git.md`, *The records of a commit, issue #2073*; `changelog.md` | a probe of the layer `daemon`, not committed: `standing`, `startChain`, `chainPasses`, the daemon's close, counted by `repositories.ts#traced`, with the module as it is and with a stand-in that runs each reader's own command | holds at 8113f327b, whose `src` is HEAD's: each count of the table came out the same |
| S1's case was seen red before the change | `trail/phases/phase-1.md`, *S1 seen red* | `agentic red --timeout 0 --from b900a071a --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project daemon test/daemon-commit-files.test.ts'" apps/desktop/src/daemon/commit-files.ts apps/desktop/src/daemon/commit-reads.ts` | holds: red at the case's own line 52, where no list of the head's records was noted, and exit 0 at 8113f327b |
| The whole-id check of `commit-files.ts` is held by a case | `trail/phases/phase-1.md`, *Mutations* | `agentic mutate` of `if (!WHOLE_ID.test(commit)) return null;` over `test/commit-files.test.ts --bail 1` | holds: red |
| The modification time of a worktree's `.git` file is held by a case | the same | `agentic mutate` of `...(is.isFile() ? [is.mtimeNs] : [])` over the same file | holds: red at "fails as git does while nothing stands at its path" |
| The bound on joining another reader's git is held by a case | the same | `agentic mutate` of `performance.now() - under.began < JOIN_MS` to `true` over the same file | holds: red at "wait for no git that another reader started a while before" |
| A file's text and a commit's list stand under keys of their own | `trail/rounds/round-1.md`, finding 3 | `agentic mutate` of the `blob\0` in the key over the same file, at d10a5e6e4 | holds: red at "is given for the id of a file named as a commit" |
| The end of a git that was ended is given and starts no second git | `trail/rounds/round-1.md`, finding 4 | `agentic mutate` of the check of `ended` over the same file, at d10a5e6e4 | holds: red at "is no answer where it hung to its limit" |
| Each reader gives what git prints for the same path (S2) | `frame/design.md` S2 | a probe of the layer `process`, not committed: random trees with links, submodules, tabs, line breaks and odd names, each path read by the four readers and by the commands of the base | holds for 3,487 of 3,488 answers. The one that differs is the first row of *Notes*, which no caller meets |
| The new case of the workflow fails while the typecheck stands in `unit` | `trail/rounds/round-3.md`, *Probes* | `node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts` at de8dd87b6, and again with 8113f327b's `check.yml` | holds: 14 passed, then the new case alone failed with "job app holds no step named typecheck" |
| In the runs of 2026-12-31 `app` ended in 14 and 17 minutes, and three of the four shards ran out their limit | `docs/testing.md`, *`check` on GitHub*, the row `app`; `.github/workflows/check.yml`, the comment on the typecheck | `gh api "repos/MichaelYcJo/owlery/actions/runs/<run>/jobs?filter=all&per_page=100"` for runs 52954191084 and 52996508655 | holds: `app` took 16 min 50 s and 14 min 4 s, and the shards 1, 2 and 4 were each cancelled at 30 minutes in one of the two runs or in both |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The matrix, the deal's `--count` and the fallback's `--shard` read 4 | `.github/workflows/check.yml` | holds at the base, and the diff leaves it so |
| Both editions of `docs/testing.md` say when the count grows for the job's limit, and that a suite five macOS jobs no longer hold needs less work and not another shard | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub* | holds at the base. The diff adds no shard and lengthens no limit |
| The release's pull request passes its `unit` jobs with that count | `frame/plan.md`, *Overlap with the release*, which cut phase 1 from the rest before the build's first commit; `changelog.md`, "Part of #2073" | not delivered by this part and not claimed by it: the release's own run answers it, and the issue stays open |
| The files of the layers before the built app take less time in all, with the figures of a release's run before and after (the comment of 2026-12-31) | `apps/desktop/src/daemon/commit-files.ts`; `apps/desktop/measurements/daemon-git.md`; `frame/plan.md`, phases 2 to 4 | delivered in part: a chain starts about a third fewer git processes, and the typecheck leaves the first shard. The figures of a release's run are phase 4's, which the plan keeps for a later part, and the issue stays open |
| A chain never gets a stale, a missing or another commit's record (the title's change does what it did before) | `apps/desktop/src/daemon/commit-files.ts` | holds: an answer is kept for a whole id alone, under the folder and its `.git`, and none of a git that failed or was ended. The one exception, `git replace` after a first read, is stated in the module's header and in `gaps.md` |
| The policy's text | `docs/architecture.md:893` and `docs/architecture.ko.md:893` | holds: the paragraph speaks for the readers of `commit-reads.ts` and names the code that asks git itself |
| The release note | `changelog.md` | holds against HEAD and the issue |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` S2, "each gives what it gives at the base" | `filesAt` asked for a folder and, beside it, for a path deeper inside that same folder gives the name of the folder between them, where git's command of the base gives that folder's files. The one caller that asks for a path beside a folder is `apps/desktop/src/daemon/chain/standing.ts#frameAt`, whose two do not nest |

```aicd
target: 97ce4871eb0644df8044c8ee38142eb61d746fa0 against b900a071a4f358978d6c0f5caba7fbaec6aa044a
Verdict: cleared
```
