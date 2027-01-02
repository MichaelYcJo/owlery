# Review round 65: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: d8d2a287e40cee40eab782753bbd787839ba0e8e, fixes 214907a8b3cbb395ea6989098e4826a813173ecf..d8d2a287e40cee40eab782753bbd787839ba0e8e
```

Both merges of the base hold, and phase 4 and the judgment's repository of #2301 stand beside each other. No `must` stands. One `should` stands, in a record: the changelog still tells of the judgment's worktree that #2301 took away, in the same release.

## Findings

### 1. The changelog says that the agent of a release reads your stashes and works in a worktree, which #2301 ended

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:32`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:34`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:39`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:40`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:41`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:42`
evidence: `git grep -n -E "worktree of its own|The worktree goes|still read what git keeps|git filter of yours|cannot make the worktree|one more worktree" -- agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

The section is phase 7's, for #2107, and it came with the base. `v0.24.0` holds neither it nor #2301, so one release note would print both. It says that the agent "can still read what git keeps of your repository: its history, its other branches and your stashes", that a filter's filled file is in its copy, and that `git worktree list` shows a worktree more. The changelog of #2301 says the opposite of each, and the code does what that one says. A person who reads the first is told that a secret in a stash is still in the agent's reach.

The section can keep what still holds and leave the rest to the other changelog:

```diff
-- **The agent works in a worktree of its own.** Owlery makes it from the commit your checkout stands at, in its folder of worktrees, and your checkout stays as it is. No file git ignores stands in it, and none you have not added to git.
+- **The agent works in a copy of its own.** Owlery makes it from the commit your checkout stands at, in its folder of worktrees, and your checkout stays as it is. No file git ignores stands in it, and none you have not added to git.
-- **The worktree goes when the agent is done.** Owlery
+- **The copy goes when the agent is done.** Owlery
-- The agent can still read what git keeps of your repository: its history, its other branches and your stashes. A file git ignores is in none of them unless you once committed it, or stashed it with the ignored files.
-- If a git filter of yours fills a committed file from an ignored one, as some people do with a password, the agent's worktree holds the filled file, and the agent can read it.
-- Where git cannot make the worktree, as
+- Where the copy cannot be made, as
-- While the agent works, your repository has one more worktree, which `git worktree list` shows. Its folder's name starts with `.owlery-judgment-`. In a large repository it takes the time and the disk space of one more checkout.
```

```aicd
verdict: deferred #2006
answer: A chain of this work item stands at its third finding, so a `should` gets no fix here. The lines are phase 7's, merged before, and no release has printed them. The settle of 0.24.1 rewords them as this record has it, before the release note is composed from them.
```

## Confirmations

What matched, 72c159de1: the merge settled one place by hand, in each edition of `docs/design.md`, where the row on the restore dialog, which phase 4 changed, stands beside the row on the dialog before the daemon ends, which #2300 changed. Each row is the one of the side that changed it. One sentence of the older text is gone, which #2300 had replaced.

What matched, the merge at the target: by hand are the imports of `git-hooks.ts`, which hold both sides' names, and the paragraph on hooks in each edition of `docs/architecture.md`. It holds each sentence of phase 4 and the one that #2301 changed, that the making of a worktree keeps the hooks "but for a settle's". That is true: a judgment makes no worktree any more. The `check:` line names both sides' files.

What matched, by meaning:

- The making of a judgment's repository starts each of its gits with the hooks off, and never goes through `runAdd`, where phase 4 hands the main checkout's hooks over. So it meets neither the scripts nor the refusals of phase 4.
- Phase 4 reads the hooks in the main checkout. What #2301 added to that reading, `made-from.ts`, answers for a place inside a judgment's folder alone.
- A judgment's folder has a name no work item's folder takes, so an archive, a delete and a restore meet none.

It was run with the hooks named in five ways: git's own folder, a relative one, a full one, configured hooks and an include by the git directory. In each, the repository was made and ran no hook. While it stood, a work item was made, archived with a change in a flagged file, and restored while a second judgment's repository was being made. The restore ran the hooks its dialog names and no others, and the change came back. The archive and the removal of the two repositories ran none.

Rounds 61 and 62's probes gave at the target what they gave in round 64.

The records of the range say what the tree does: the changelog's bullet on a filter now has all three effects, `gaps.md` tells of #2290, and two rows of *Not verified* are closed with what closed them.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case of the change, and the documents' leg passed.

Cases that drive another program: none in the range that no round of its work item read: both merges changed no test file by hand

## Nits

| What differs | Location |
|---|---|
| *Scope* 9, S23 and H4 give the judgment a worktree, which #2301 replaced. They tell what phase 7 built | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:19` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the merged tree: `unverified` | `apps/desktop/test/` | the orchestrator, by the broad run |

## Probes

Each probe is a file in the round's clone, run in `apps/desktop` by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| probe of a judgment's repository beside a creation, an archive and a restore, with the hooks named in five ways | As `## Confirmations` gives it, 5 passed |
| round 61's probe of the reads and the restores, and round 62's of an installer | The lines of round 64, 20 passed |
| `test/commit-repository.test.ts` and `test/worktree-making.test.ts`, which #2301 and phase 4 wrote apart | 47 passed |
