# Phase 1: 1798075784-a-branchs-rename-is-told-as-it-ended

## What this phase found

The frame holds, but for the departures below. Each was judged against `frame/design.md` *User scenarios & acceptance* and against the rule of the hand-over that no branch and no commit of a person's is lost. The reader of each is the first round.

**States git leaves that the frame does not list.** They were found by ending git 2.54 at each call of a `reference-transaction` hook in turn, over a loose ref, a packed ref and a repository of the format `reftable`, and by making a commit in the worktree at each of those calls.

- *Git's own way back drops a commit.* Where a commit is made on the branch after git read it and before git locks it, git refuses the rename and writes the commit it read back over the newer one. The branch then stands, one commit short. Owlery reads the newest line of the `HEAD` log of each worktree on the branch before and after the rename, and moves the branch on to that commit where it is new and holds the branch's.
- *A commit made while neither name stands.* It makes the old name anew with no history. Where git goes on and finishes, the worktree stands on the new name and a branch of the old one stands beside it. The frame's row 1 of *Alternatives considered* says "Old standing is none", and the build departs from it here: the worktree is on the new name, so an error that keeps the old name would leave the work item on a branch its worktree is not on. The rename is taken, and `said` names the other branch and its commit. This holds after git's exit code 0 too, so the refs are read after every rename. Where git was ended before the worktree moved, the rename is refused and the error names both commits.
- *The branch checked out in two worktrees* (`git worktree add --force`), of which git moved one. One transaction of refs cannot put this back, since it would take away the name the moved worktree stands on. The build departs from row 2 there: it makes the old name, points each moved worktree's `HEAD` at it, and then takes the new name away, as three steps. In every other state the putting back is the one transaction the row asks for.
- *The new name made by another process while neither stood.* It is left as it is. The new name counts as the rename's own only where none bore it before and it holds the branch's commit.
- *A hook the configuration names.* Git 2.54 runs `hook.<name>.command` beside the hooks folder, and `core.hooksPath` does not turn it off. The putting back turns each off by `hook.<name>.enabled`.
- *The branch's own log.* Where git is ended before it made the new name, the log of the branch stays at `logs/refs/.tmp-renamed-log` in the common git folder, and the old name goes on with a new one. This is not repaired: the file is git's own, another process's rename uses the same path, and each commit made in the worktree stands in the worktree's `HEAD` log. It is named in `gaps.md`.

**Words.** A1 asks for a sentence that git did not move the branch's settings. The build says that git "did not say that it moved" them, since a git ended at the limit may have. An error after a putting back adds that Owlery put the branch back, since git's own words in A3 say that the branch was renamed.

**The text of the document.** Two sentences of the first `change` item of `## Rule changes` were wider than the code, in each edition: the old name cannot be put back in every state, and a repository can refuse the removal of a refused creation's branch. The document says both, and says that the daemon's log has what git left of a refused creation's branch. The `check:` line names `apps/desktop/test/branch-rename.test.ts` too.

**Choices of rows left to the build.** The option is `configLimitMs`. The two names and the worktrees are read by `branch-rename.ts#standing`. A lock is held by writing the lock file before the message and removing it after the answer. The hook that does not end is `apps/desktop/test/hanging-hook.ts`, whose cleanup ends every process it recorded, also where the case failed. The cases of A1 to A6 stand in `apps/desktop/test/branch-rename.test.ts`, those of a running daemon in `apps/desktop/test/daemon-branch-rename.test.ts`, A7 in `apps/desktop/test/worktree-loss.test.ts`, A8 in `apps/desktop/test/config-turns.test.ts`, A9 in `apps/desktop/test/worktrees.test.ts`, and H1 in `apps/desktop/test/work-item-menu.test.ts`. The two cases of the rename in `apps/desktop/test/worktrees.test.ts` moved to `apps/desktop/test/branch-rename.test.ts` with it. The comments that named the moved rename are those of `config-turns.ts` and `worktrees.ts`.

**Beyond the frame's list of files.** `worktree-stands.ts#commitRunner` takes an input, which the transaction needs. `removal.ts#takeTrashed` keeps the daemon's sentence where the folder's move to the Trash fails too.

**For phase 2.** `daemon-work-items.ts#renameWorkItem` still calls `commitWord` where the rename is taken, after a rename with `said` too.

**Each new case was seen red.** The guards of `branch-rename.ts` were broken one at a time. The last of them needed a case of its own, over a worktree whose `HEAD` keeps no log, which was written after it survived.

```
agentic mutate apps/desktop/src/daemon/branch-rename.ts --cwd apps/desktop --replace <the 11 pairs> --tests "node scripts/test-in-electron.mjs test/branch-rename.test.ts --bail=1"
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (151.8s)
```

```
agentic mutate apps/desktop/src/daemon/branch-rename.ts --cwd apps/desktop --replace 'const base = made ?? before.old;' 'const base = before.old;' --tests "node scripts/test-in-electron.mjs test/branch-rename.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (48.3s)
```

The making and the unmaking of a creation's branch, the removal, the limit, and the seams where `daemon-work-items.ts`, `daemon-repositories.ts` and `renderer.ts` hand the sentence on were seen red the same way:

```
agentic mutate apps/desktop/src/daemon/worktrees.ts --cwd apps/desktop --replace <the 6 pairs> --tests "node scripts/test-in-electron.mjs test/worktrees.test.ts --bail=1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (48.2s)
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --cwd apps/desktop --replace <the 2 pairs> --tests "node scripts/test-in-electron.mjs test/worktree-loss.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.9s)
agentic mutate apps/desktop/src/daemon/config-turns.ts --cwd apps/desktop --replace 'act(commitRunner({ limitMs }))' 'act(commitRunner({ limitMs: 90_000 }))' --tests "node scripts/test-in-electron.mjs test/config-turns.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (74.7s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --cwd apps/desktop --replace <the 4 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-branch-rename.test.ts --bail=1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (293.2s)
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --cwd apps/desktop --replace '          if (said.length > 0) done.said = said.join(" ");' '' --tests "node scripts/test-in-electron.mjs test/daemon-branch-rename.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (371.3s)
agentic mutate apps/desktop/src/renderer/renderer.ts --cwd apps/desktop --replace 'tell(message.said ?? "");' 'tell("");' --tests "node scripts/test-in-electron.mjs test/work-item-menu.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (62.4s)
```
