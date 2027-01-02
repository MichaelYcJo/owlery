# Inspection: 1798872483-the-release-session-reads-only-what-is-published

The commands ran in `apps/desktop` of a clone of the inspector's own. `T` stands for `node scripts/test-in-electron.mjs`. A row that names no commit ran at the target. The units and cases of a row that names `5d3d5a88c` are the same at the target. Every secret a probe read is a made-up word.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| With each checkout handed over as one of `others`, the case is red at the stash of a repository whose git folder stands apart | `trail/rounds/round-2.md` finding 1, its close | `agentic mutate src/daemon/daemon-role-sessions.ts --replace 'checkoutReads(cwd, home, checkouts, others,' 'checkoutReads(cwd, home, [], [...others, ...checkouts],' --tests "T test/unread-checkouts.test.ts --bail 1"` | holds: red at "are refused by the system in the main checkout" |
| A git for a judgment's repository starts in the main checkout it was made from | `trail/phases/phase-1.md` *What was seen red* | `agentic mutate src/daemon/git-hooks.ts --replace 'shares === null && madeFrom(folder) === null;' 'shares === null;' --tests "T test/commit-repository.test.ts test/claude-program.test.ts --bail 1"` | holds: red at "is the main checkout's pick in a repository that Owlery made from it" |
| Mutants of `unread-checkouts.ts` are red | `trail/rounds/round-1.md` finding 2, its close | `agentic mutate` with three pairs, no `...gits`, no `main` and no `.catch`, over `unread-checkouts`, at `5d3d5a88c` | holds: 3 red |
| Mutants of `commit-repository.ts` are red | `trail/phases/phase-1.md` *What was seen red* | `agentic mutate` with three pairs, no `-filter`, no `--depth=1` and `GIT_NO_LAZY_FETCH` at 1, over `commit-repository`, at `5d3d5a88c` | holds: 3 red, each at the case of its subject |
| A folder in which another daemon works stays, and the making uses the environment it is given | `trail/rounds/round-1.md` findings 1 and 4, their closes | `agentic mutate src/daemon/judgment-worktree.ts` with two pairs, no return at a held folder and `process.env` for `judged.env`, over `judgment-worktree`, at `5d3d5a88c` | holds: 2 red, at "stays while the daemon that made it works in it" and "is made by the git of the environment" |
| The session's `git` takes none of the person's configuration, and a refused folder of `PATH` is not asked | `trail/phases/phase-2.md` *What was seen red* | `agentic mutate src/daemon/session-path.ts` with two pairs, over `unread-checkouts` and `session-path`, at `5d3d5a88c` | holds: 2 red |
| The cases' profile reads an entry with a pattern's letters also as the name it spells, as the published sandbox does, so a checkout in `[일] 앱` is refused | `frame/plan.md` *Judgments of the run*, `gaps.md` *Not done* | 51 commands with the lists of a launch the daemon made, under the profile that `wrapCommandWithSandboxMacOS` of `@anthropic-ai/sandbox-runtime` 0.0.84 writes, for the folders `[일] 앱` and `저장소`, whose name stands decomposed on the disk. At `517d0b2ae` also under 0.0.80 | holds: no command read the ignored file, the stash, an earlier commit or another judgment's folder, and the session's own file was read |
| The three cases on such names are red where the helper reads an entry as a pattern alone | `trail/rounds/round-3.md` *Probes* | `agentic mutate test/launch-sandbox.ts` with that reading, over `unread-checkouts`, at `517d0b2ae` | holds: red, one failure for each name |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: a command of that session cannot read the main checkout's files, with git's own folder still readable, held by a case | `apps/desktop/src/daemon/unread-checkouts.ts:41`, `apps/desktop/src/daemon/daemon-role-sessions.ts` `commandsOf`, `apps/desktop/test/unread-checkouts.test.ts`, and the 51 commands above | holds: each read of the main checkout is refused. The git folder the session needs is its own repository's, which it reads, and the clone's is refused |
| *Done when* 2: what it can read of stashes and of commits no branch of the release holds is closed, or a document says that it stands and why | `apps/desktop/src/daemon/commit-repository.ts:54`, and a making from each of ten clones: one with a `commondir`, one whose `.git` is a link, one whose `objects` is a link, one with submodules and recursion on, a submodule, one with a required filter that fails, one with no blobs, one with no trees, a shallow sparse one, and one of 60,000 files | holds: each repository held one commit, a clean status, no ref, no remote and no borrowed store. The large one took 7 s |
| The issue's comment: a tracked file that a filter fills from `.env` reads as its committed text in the session's folder | `apps/desktop/test/commit-repository.test.ts` "runs no hook and no filter" | holds: the case is red with `-filter` taken out |

## Notes

No note.

```aicd
target: 972c0d674 against 6ecadd75c
Verdict: cleared
```
