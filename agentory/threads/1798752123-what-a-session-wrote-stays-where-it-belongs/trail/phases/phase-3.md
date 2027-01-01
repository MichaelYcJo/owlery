# Phase 3: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### What later phases stand on

- `apps/desktop/src/daemon/unread-work.ts` tells what stands in a worktree that no review read, and knows nothing of a push. `unreadWork({ worktree, directory, head, baseBranch, baseCommit }, said)` gives `paths`, `since` and `ignored`. `paths` holds every such path, in text order, and the caller bounds what it shows. `since` is `review round <N>` or `the inspection`, or null where neither read the branch, and the paths then differ from the branch's start. `ignored` is the sentence `gate-where.ts#ignoredSays` gives of the files git ignores, or empty. `allRead` says whether nothing is unread. It throws where no review read the branch and no commit says where it started, and each caller decides what an unknown means. The push takes it as unread.
- `said` is `IgnoredReads.said(item, writingStages(stages))` of `ignored-reads.ts`, asked by the caller.
- `apps/desktop/src/daemon/hook-stands.ts#hookStands(cli, hook)` says whether git would run a hook of that name in `cli.cwd`, one of the configuration among them. Phase 5 can ask it for each hook of an act.
- `apps/desktop/src/daemon/git-hooks.ts#ownPlace(folder)` gives the main checkout of a linked worktree's repository, or the git directory where no main checkout is known.

### Departures from the frame

- **A file git does not ignore counts as unread by its text and mode, and not by git's index.** S51 speaks of files that stand as a review read them. A crafter's commands can write the worktree's index, and `git update-index --assume-unchanged` there has `git status` pass over a changed file. So the comparison fills an index of its own from the commit, in a folder it removes. What the worktree's own index holds apart from that commit counts too, as do a submodule's changes.
- **The Markdown files of the work item's own records are never unread.** Owlery commits the inspection's verdict and a person's marks after the review that reads the branch, so S51 would otherwise hold at no push. A record of another kind there, such as a script, is unread as any file is. Judged against S51 and S10.
- **A base merged after the review makes its files unread**, since no review read the branch with them. The frame does not name the case. Judged against the definition in *Scope* 4.
- **The sentence of S52 goes once the person pushed the same commit from the Changes tab.** H7 has it stand beside the pull request. The person's push ran the hook in the worktree, so the sentence would be false of the newest run. A push from a terminal is not seen.
- **S9's read of the remote that fails is no end.** The push then goes on as without S9, and its own failure says why.
- **S8 is told from a refusal of the remote by what git prints.** Git 2.54 exits with 1 in both, and prints a line of the branch, ` ! [`, only where the remote refused. Where it printed none and a hook stands, the reason is S8's. Otherwise it is git's own line, as before.
- **The look of #2262 right before a push stands, and the place is read before it.** Where S9 skips the push, no look is taken for it, since nothing starts. The look before the opening stands as it was. Phase 2's signature and #2263 change nothing this phase builds on.
- **The code of a delegated merge's standing moved to `merge-stands.ts` first**, in a commit that changes none of it, since `daemon-pull-request.ts` stood at the limit of 1,000 lines. Judged against `docs/architecture.md` *Overall layout*.

### Choices taken from a `left to the build` row

- **What `unread-work.ts` gives its callers:** the above.
- **The words of S8 and S52:** a sentence names at most 3 unread paths and counts the rest, and S8's holds the last 500 characters of what the hook printed, since a check says at its end what failed. S8's names the folder by its path. S52's does not, since it stays in the view and the person knows their main checkout.
- **A case of S52's sentence in the built app** stands in `test/merge-left-view.test.ts`, whose app shows a pull request already, so no further app starts. The scene of the screenshot run's view `merge-left` holds the sentence too.

### The statements of R1

Each `rewritten` row is rewritten, but for `docs/architecture.md` "This holds at the four acts that keep the hooks" and its Korean twin. They stand: the rule on a configuration's programs still holds at each of the four, wherever the push starts. The sentence after them on #2086's leftovers names a program in git's folder, which phase 4 closes. The two `stands` rows stand. Found beside the list and rewritten: the comment of `apps/desktop/src/daemon/hand-push.ts` that cites the push.

### The run on the real path

`test/pull-request-push.test.ts` is that run: the system's `git` pushes from a linked worktree to a bare repository on the disk, with a `pre-push` hook in the tree, below git's folder and below a folder git ignores, each once with something unread and once with nothing. The hook notes its folder, which copy of it runs, the script of the tree it starts and what git hands it, and puts a file of the pushed commit into the remote.

`test/daemon-push-hook.test.ts` has the daemon's own pushes do the same from a stage's work and from a person's mark. Both ran in the first run of *What ran*.

### Cases changed

- `test/pull-request.test.ts` and `test/config-turns.test.ts` push and then write the upstream by the two calls a sending makes, since `github.ts#pushBranch` is gone.
- `test/pull-request-send-head.test.ts` and `test/unsent-marks.test.ts` hand a sending what it asks of the hook.
- `test/view-line.test.ts` names the new field where it compares the whole facts.
- `test/merge-left-view.test.ts` stores a push whose hook ran elsewhere, and reads its sentence in the view.

### What each new case shows

The units were written before their cases, so no case was seen red at its writing. Each was seen red by a break of what it holds, at the phase's code. `D` stands for `apps/desktop/src/daemon`, `R` for `apps/desktop/src/renderer`, and `P` for `pnpm --dir apps/desktop run test`.

What is unread:

```
agentic mutate D/unread-work.ts --replace '"--others", ' '' --replace 'BRANCH_OUTPUT_BYTES, env))).value' 'BRANCH_OUTPUT_BYTES))).value' --replace ', ...indexed];' '];' --replace '(path) => !gone.has(path) || !leftOut.includes(path)' '() => true' --replace ', ...(await insideSubmodules(worktree))' '' --replace ' || !path.endsWith(".md")' '' --replace '(round !== null && !(await holdsCommit(worktree, commit, round.commit)))' 'round !== null' --replace 'commit === null || (round' '(round' --replace 'other.round - one.round' 'one.round - other.round' --replace 'await heldCommit(worktree, target.commit, head)' 'target.commit' --replace ' && said.unread.length === 0' '' --replace '.sort(),' ',' --tests "P test/unread-work.test.ts"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (151.8s)
```

And where nothing says where the branch started, seen red:

```
agentic mutate D/unread-work.ts --replace 'if (from === null) throw new Error("no round and no inspection read the branch, and no commit is recorded that it started from");' 'if (from === null) return { paths: [], since: null, ignored: "" };' --tests "P test/unread-work.test.ts -t told"
red: the cases failed against the mutation (exit 1) (5.3s)
```

Where the push starts, and its sentences:

```
agentic mutate D/pull-request-push.ts --replace 'if (allRead(found)) return' 'if (false) return' --replace 'return { cwd: folder, is, unread' 'return { cwd: cli.cwd, is, unread' --replace 'if (place.unread === null || !(await hookStands(here, PUSH_HOOK))) return null;' 'if (place.unread === null) return null;' --replace ' && !/^ ! \[/mu.test(err)' '' --replace '!endedBefore(error.ended) || !(await hookStands(here, PUSH_HOOK))' '!endedBefore(error.ended)' --replace 'printed.slice(-HOOK_SAID)' 'printed.slice(0, HOOK_SAID)' --replace '[...lines(out), ' '[' --replace 'printed === "" ? "It printed nothing" : ' '' --replace 'slice(0, PATHS_NAMED)' 'slice(0)' --replace 'pullRequest?.state === "open" && ' '' --replace ' && pullRequest.head === hookRan.commit' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (232.7s)
```

What a push asks of the daemon:

```
agentic mutate D/pull-request-push.ts --replace 'writingStages(store.workItem(id)?.item.chain?.stages ?? [])' '[]' --replace 'says === null ? null : { commit, says }' 'null' --tests "P test/pull-request-push.test.ts -t daemon"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

The same at the chain's stage, seen red:

```
agentic mutate D/pull-request-push.ts --replace 'if (allRead(found)) return' 'if (false) return' --replace 'throw new Error(refusedSays(place, error.ended));' 'return null;' --tests "P test/daemon-push-hook.test.ts -t S8"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (66.9s)
```

Whether a hook stands:

```
agentic mutate D/hook-stands.ts --replace ' && !line.startsWith("disabled\t")' '' --replace 'return file.code === 0 && ' 'return false && ' --replace 'accessSync(path, constants.X_OK);' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (75.1s)
```

The sending of a head:

```
agentic mutate D/pull-request-send.ts --replace '(await remoteBranchHead(cli, target.remote, sentTo).catch(() => null)) === head ? null : await pushPlace' 'await pushPlace' --replace '    sending.hooks.pushed(head, says);\n' '' --replace '  if (!renames) await writeUpstream(cli, target.remote, branch, sentTo);\n' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (74.0s)
```

The sending of marks (S10):

```
agentic mutate D/pull-request-send.ts --replace 'if (place !== null) hooks.pushed(head, await pushFrom(place, cli, remote, head, branch));' 'if (place !== null) await pushFrom(place, cli, remote, head, branch);' --replace 'there === head ? null : await pushPlace(cli, hooks.unread)' 'there === head ? null : { cwd: cli.cwd, is: "the folder" as const, unread: null }' --tests "P test/daemon-push-hook.test.ts -t marks"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (50.2s)
```

The person's own push:

```
agentic mutate D/daemon-hand-git.ts --replace 'if (item.hookRan?.commit === pushed.commit)' 'if (false)' --tests "P test/daemon-push-hook.test.ts -t S7"
red: the cases failed against the mutation (exit 1) (59.1s)
```

The lists, and the daemon's two ends of the push. The first break of the second call survived, and the case of *What a push asks of the daemon* was added for it:

```
agentic mutate D/daemon-work-items.ts --replace 'pushHooks: hookShown(item),' '' --tests "P test/daemon-push-hook.test.ts -t S7"
red: the cases failed against the mutation (exit 1) (31.6s)
```

```
agentic mutate D/pull-request-push.ts --replace 'writingStages(store.workItem(id)?.item.chain?.stages ?? [])' '[]' --replace 'says === null ? null : { commit, says }' 'null' --tests "P test/daemon-push-hook.test.ts -t S7"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (44.3s)
```

The store and the window:

```
agentic mutate D/repositories.ts --replace '(value.hookRan === undefined || isHookRan(value.hookRan)) &&' '' --replace ' || (item.hookRan?.commit === ran?.commit && item.hookRan?.says === ran?.says)' '' --replace 'if (ran === null) delete item.hookRan;\n    else item.hookRan = ran;' 'item.hookRan = ran ?? item.hookRan;' --tests "P test/repositories.test.ts -t S52"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.1s)
```

```
agentic mutate R/view/facts.ts --replace 'workItem.pushHooks ?? ""' '""' --tests "P test/view-line.test.ts -t S52"
red: the cases failed against the mutation (exit 1) (3.0s)
```

```
agentic mutate R/column.ts --replace 'byId("pull-request-push-hooks").textContent = facts.pushHooks;' '' --tests "P test/merge-left-view.test.ts"
red: the cases failed against the mutation (exit 1) (26.8s)
```

### What ran

At `4098f766f`, in `apps/desktop`. `pnpm run typecheck` exited with 0. The files of the phase, of the ignored files' reads and of the limits on the tree's text:

```
pnpm run test test/daemon-push-hook.test.ts test/pull-request-push.test.ts test/unread-work.test.ts test/ignored-reads.test.ts test/chain-ignored-files.test.ts test/file-sizes.test.ts test/citations.test.ts test/layers.test.ts test/git-hooks.test.ts test/repositories.test.ts test/view-line.test.ts test/screenshot-command.test.ts
Tests  259 passed (259)
```

The files of the built app whose cases open the pull request section:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-left-view.test.ts test/heavy-decision-view.test.ts test/kept-findings-view.test.ts
Tests  13 passed (13)
```

The files that open, retry and follow a pull request:

```
pnpm run test test/chain-pull-request-merge.test.ts test/chain-pull-request-fork.test.ts test/daemon-pull-request-retry.test.ts test/daemon-open-taken-away.test.ts test/daemon-open-pull-request-pane.test.ts test/watch-merge-waits.test.ts test/chain-left-steps.test.ts
Tests  79 passed (79)
```

At `b25bb3f87`, after which no file under `apps/desktop/src` changed, the files that read a push, a mark or a count of git's starts:

```
pnpm run test test/chain-pull-request.test.ts test/pull-request.test.ts test/watch-marks.test.ts test/daemon-open-pull-request.test.ts test/git-remote-programs.test.ts test/worktree-starts.test.ts test/write-look.test.ts test/hand-push.test.ts test/daemon-hand-git.test.ts
Tests  241 passed (241)
```

```
pnpm run test test/repositories.test.ts test/view-line.test.ts test/pull-request-send-head.test.ts test/file-sizes.test.ts test/layers.test.ts test/git-hooks.test.ts test/config-turns.test.ts test/unsent-marks.test.ts test/citations.test.ts
Tests  244 passed (244)
```

The files were found with `git grep -l` over `apps/desktop/test` for the changed modules, their exports and `pushBranch`, and for `traced(`, `heldGit` and `watchedGit` in a file that opens a pull request. `test/screenshots.test.ts` and `pnpm run screenshots` were not run here.

Cases that drive another program:

- none in `apps/desktop/test/unread-work.test.ts`, whose cases run git and await its end
- none in `apps/desktop/test/pull-request-push.test.ts`, whose cases await the sending, and git ends after its hook does
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout where a stage changed a file git ignores": the read of the hook's notes stands on the push ended, shown reached by the wait for the chain at rest, and after the person's push by its answer `pushed`; the sentence's end stands on the lists sent after that push, shown reached by the wait for `pushHooks` at null
- `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the read of the notes stands on the stage ended, shown reached by the wait for the chain at `stopped`, and then at `rested`
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout where a file of the worktree is unread": the press stands on the step holding the merge, shown reached by the wait for `personHold`; the read of the notes and of the remote stands on the merge, shown reached by the wait for `merged`
- `apps/desktop/test/merge-left-view.test.ts` "raises one notification that says so": the read of the new sentence stands on the view open, shown reached by the wait for the view's title
- none in `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/config-turns.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/unsent-marks.test.ts`, `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/view-line.test.ts`, whose changed lines are a call, a stand-in or an expected value; and in the scene's helpers `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-merge-left.ts`, whose added text waits for the sentence with the view
