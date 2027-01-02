# Phase 3: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

The phase was built twice. The first build closed at `4098f766f`, and rounds 5 to 7 read it. This record says what stands since the second one, which the frame as folded in `6fc0cc99a` asks for.

### What the second build cut, and why

The first build compared the worktree with what a review read, and ran the worktree's hook where nothing differed. Each of rounds 5, 6 and 7 opened a finding of one class: what that comparison read, a session can write (`frame/grounding.md` F29). So the push decides nothing of it any more.

- `unread-work.ts` and its cases are gone, with `github.ts#fetchCommit`, and in `pull-request-push.ts` the choice of the place, the sentences on what was unread and what the daemon handed in for them.
- These files stand as `origin/release/next` has them, since only the comparison needed their change: `base-adds-nothing.ts`, `commit-reads.ts`, `ignored-reads.ts` with its test, `submodule-look.ts`, `worktree-git.ts` and `daemon-wiring-pull-request.ts`.
- With `ignored-reads.ts` and `submodule-look.ts` goes a thing the first build gave beside its frame: the record of a check named the ignored files that changed inside a submodule. That is #2220's, which can take it from `f85b0278b` (`frame/plan.md` *Overlap with the release*).

Cases removed with the behaviour each held:

| Case | What it held |
|---|---|
| The 15 of `test/unread-work.test.ts` | What counted as unread |
| Two of `test/ignored-reads.test.ts`, "hold what a submodule ignores too" and "ends at its bound while the git that looks for the submodules still runs" | The ignored files inside a submodule |
| `test/pull-request-push.test.ts` "runs the worktree's hook of %s in the worktree, and says nothing, where a review read everything there" | The hook in the worktree |
| The same file, "counts a worktree that cannot be read as unread", "says why a file that a merge of the base brought counts as unread" and "is what the reads of the ignored files came to round each stage" | What the sentence said of unread work, and what the daemon handed in |

What rounds 5 and 6 had fixed of the place itself stands: `git-hooks.ts#apartFrom` and what it reads, and the folder of hooks made for one push.

### What later phases stand on

- `apps/desktop/src/daemon/hook-stands.ts#hookStands(cli, hook)` says whether git would run a hook of that name in `cli.cwd`, one of the configuration among them. Phase 5 can ask it for each hook of an act. `runs(path)` says whether git would start that file.
- `apps/desktop/src/daemon/git-hooks.ts#ownPlace(folder, env, bounds)` gives where an act of the repository starts that is to run no file of a linked worktree: the main checkout, the git directory where no main checkout is known, or the folder itself where it is no linked worktree. `apartFrom(place, env, bounds)` gives the environment there, and throws `ConfigurationLed` where a file of a linked worktree gives a setting.
- `apps/desktop/src/daemon/pull-request-push.ts#pushPlace(cli, remote)` gives both for a push, and `place.cli` is what each ask of the remote is made with.

### Departures from the frame

- **The sentence of S52 goes once the person pushed the same commit from the Changes tab.** H7 has it stand beside the pull request. The person's push ran the hook in the worktree, so the sentence would be false of the newest run. A push from a terminal is not seen.
- **S9's read of the remote that fails is no end.** The push then goes on as without S9, and its own failure says why. The send of a person's marks stops there, as before this work.
- **The configuration is read before S9's ask, so one that takes settings from a worktree's file ends the sending even where the head stands on the remote already.** The ask itself would run a command of that file. Judged against S8, which has Owlery neither ask nor push there, over S9.
- **The hooks folder is read at the push alone, and not with the place.** An ask of the remote runs no hook, and the folder of hooks made for a push is then taken away by the one step that made it.
- **A work item whose folder is no linked worktree says nothing of the hook.** No build makes one; a store edited by hand can hold one. The hook runs there as at any push, and a refusal keeps git's own line, since the way on of S8 would name the same folder.
- **S8 is told from a refusal of the remote by what git prints.** Git 2.54 exits with 1 in both, and prints a line of the branch, ` ! [`, only where the remote refused. Where it printed none and a hook stands, the reason is S8's. Otherwise it is git's own line, as before.
- **The look of #2262 right before a push stands, and the place is read before it.** Where S9 skips the push, no look is taken for it, since nothing starts. The look before the opening stands as it was. Phase 2's signature, #2263 and #2269 change nothing this phase builds on.
- **The code of a delegated merge's standing moved to `merge-stands.ts` first**, in a commit that changes none of it, since `daemon-pull-request.ts` stood at the limit of 1,000 lines. Judged against `docs/architecture.md` *Overall layout*.

### Choices taken from a `left to the build` row

- **What `hook-stands.ts` gives its callers:** the above.
- **The words of S8 and S52:** S8's sentence holds the last 500 characters of what the hook printed, since a check says at its end what failed, and names the folder by its path. S52's does not, since it stays in the view and the person knows their main checkout.
- **A case of S52's sentence in the built app** stands in `test/merge-left-view.test.ts`, whose app shows a pull request already, so no further app starts. The scene of the screenshot run's view `merge-left` holds the sentence too.

### The statements of R1

Each `rewritten` row is rewritten for the place without a choice, but for `docs/architecture.md` "This holds at the four acts that keep the hooks" and its Korean twin. They stand: the rule on a configuration's programs still holds at each of the four, wherever the push starts. The sentence after them on #2086's leftovers names a program in git's folder, which phase 4 closes. The two `stands` rows stand. Found beside the list and rewritten: the comment of `apps/desktop/src/daemon/hand-push.ts` that cites the push, and in `docs/architecture.md` with its twin, among the commands the rule does not reach, `remote.<name>.uploadpack`, which an ask of the remote starts.

### The run on the real path

`test/pull-request-push.test.ts` is that run: the system's `git` pushes from a linked worktree's work item to a bare repository on the disk, with a `pre-push` hook in the tree, below git's folder and below a folder git ignores. The hook notes its folder, which copy of it runs, the script of the tree it starts and what git hands it, and puts a file of the pushed commit into the remote. A program of the configuration that reaches the remote notes each start and which checkout's it is, over the asks and the push, for the head and for marks.

`test/daemon-push-hook.test.ts` has the daemon's own pushes do the same from the chain's stage, from a person's press and from a person's mark. Both files ran in *What ran*.

What a push does with `push.recurseSubmodules` was run once more in a scratch repository, whose branch moves a submodule to a commit no remote holds. From the worktree git 2.54 refused the push with `check` and with `on-demand`, and from the main checkout it went with both and sent no commit of the submodule. `gaps.md` and `changelog.md` say so.

### Cases changed

- `test/pull-request.test.ts` and `test/config-turns.test.ts` push and then write the upstream by the two calls a sending makes, since `github.ts#pushBranch` is gone.
- `test/pull-request-send-head.test.ts` and `test/unsent-marks.test.ts` hand a sending what takes the word on the hook.
- `test/chain-pull-request.test.ts` has its stand-in for git commit in the worktree, as *What ran* says.
- `test/view-line.test.ts` names the new field where it compares the whole facts.
- `test/merge-left-view.test.ts` stores a push whose hook ran elsewhere, and reads its sentence in the view.

### What each new case shows

The units were written before their cases, so no case was seen red at its writing. Each was seen red by a break of what it holds. `D` stands for `apps/desktop/src/daemon`, `R` for `apps/desktop/src/renderer`, and `P` for `pnpm --dir apps/desktop run test`. The first block ran at `459177abe`, the next ones at `c501199ba`, and those from the place of each ask on at `9e3612bdb`, which adds one case, but where another commit is named.

What reaches the remote before the push, which round 7's finding 3 names, with the worktree's own environment at each ask again:

```
agentic mutate D/pull-request-send.ts --replace '(await remoteBranchHead(place.cli, target.remote, sentTo)' '(await remoteBranchHead(cli, target.remote, sentTo)' --replace 'const there = await remoteBranchHead(place.cli, remote, branch);' 'const there = await remoteBranchHead(cli, remote, branch);' --tests "P test/pull-request-push.test.ts -t at.each.ask"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (25.9s)
```

Where the push starts, by what environment, and its sentences. The first break, which has the asks start in the worktree, survived, and "asks the remote from the main checkout before each push" was added for it:

```
agentic mutate D/pull-request-push.ts --replace 'cwd: at.folder, env:' 'cwd: cli.cwd, env:' --replace 'env: (await apartFrom(at, cli.env, bounds)) as Record<string, string>' 'env: cli.env' --replace 'error instanceof ConfigurationLed ? ' 'error instanceof HooksUnread ? ' --replace 'const here = { ...inWorktree, cwd: place.folder, env };' 'const here = { ...inWorktree, env };' --replace 'const apart = place.is !== "the folder";' 'const apart = true;' --replace '(await hookStands(inWorktree, PUSH_HOOK)) ? ' '(await hookStands(here, PUSH_HOOK)) ? ' --replace 'if (await hookStands(here, PUSH_HOOK)) return' 'if (await hookStands(inWorktree, PUSH_HOOK)) return' --replace ' && !/^ ! \[/mu.test(err)' '' --replace 'endedBefore(error.ended) && (await hookStands(here, PUSH_HOOK))' 'endedBefore(error.ended)' --replace 'printed.slice(-HOOK_SAID)' 'printed.slice(0, HOOK_SAID)' --replace 'is === "the git directory" ? ' 'is === "the folder" ? ' --replace 'there === undefined ? env : withSetting' 'true ? env : withSetting' --replace 'const at = led.has(file) ? led.get(file) : file;' 'const at = file;' --tests "P test/pull-request-push.test.ts"
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (806.3s)
```

Whether a sending pushes, and that it tells what the push said:

```
agentic mutate D/pull-request-send.ts --replace '  if (!stands) {' '  if (true) {' --replace 'if (there !== head) given.pushed' 'given.pushed' --replace '    sending.pushed(ran);' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (174.3s)
```

What the work item keeps of each of the daemon's pushes, seen red at the send of marks, at the chain's stage, at a person's press and where the daemon hands the store in for the marks:

```
agentic mutate D/pull-request-send.ts --replace 'given.pushed(await pushFrom(place, cli, remote, head, branch));' 'await pushFrom(place, cli, remote, head, branch);' --tests "P test/daemon-push-hook.test.ts -t marks"
red: the cases failed against the mutation (exit 1) (42.2s)
```

```
agentic mutate D/daemon-pull-request-stage.ts --replace 'pushed: (ran) => this.uses.store.hookRan(item.id, ran)' 'pushed: () => undefined' --tests "P test/daemon-push-hook.test.ts -t stage"
red: the cases failed against the mutation (exit 1) (39.7s)
```

```
agentic mutate D/daemon-open-pull-request.ts --replace 'pushed: (ran) => this.store.hookRan(item.id, ran)' 'pushed: () => undefined' --tests "P test/daemon-push-hook.test.ts -t press"
red: the cases failed against the mutation (exit 1) (44.8s)
```

```
agentic mutate D/pull-request-follow.ts --replace 'pushed: (ran) => this.uses.store.hookRan(item.id, ran)' 'pushed: () => undefined' --tests "P test/daemon-push-hook.test.ts -t marks"
red: the cases failed against the mutation (exit 1) (47.4s)
```

The place of each ask, in `pushPlace` and at each of the two, seen red:

```
agentic mutate D/pull-request-push.ts --replace 'cwd: at.folder, env:' 'cwd: cli.cwd, env:' --tests "P test/pull-request-push.test.ts -t before.each.push"
red: the cases failed against the mutation (exit 1) (17.0s)
```

```
agentic mutate D/pull-request-send.ts --replace '(await remoteBranchHead(place.cli, target.remote, sentTo)' '(await remoteBranchHead({ ...place.cli, cwd: cli.cwd }, target.remote, sentTo)' --replace 'const there = await remoteBranchHead(place.cli, remote, branch);' 'const there = await remoteBranchHead({ ...place.cli, cwd: cli.cwd }, remote, branch);' --tests "P test/pull-request-push.test.ts -t before.each.push"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (26.7s)
```

What a refusal prints, and beside which pull request the sentence stands:

```
agentic mutate D/pull-request-push.ts --replace '[...lines(out), ' '[' --replace 'printed === "" ? "It printed nothing" : ' '' --replace 'pullRequest?.state === "open" && ' '' --replace ' && pullRequest.head === hookRan.commit' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (230.2s)
```

Whether a hook stands:

```
agentic mutate D/hook-stands.ts --replace ' && !line.startsWith("disabled\t")' '' --replace 'return file.code === 0 && ' 'return false && ' --replace 'accessSync(path, constants.X_OK);' '' --tests "P test/pull-request-push.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (117.9s)
```

The refusal at the chain's stage, the person's own push, and the lists, each seen red:

```
agentic mutate D/pull-request-push.ts --replace 'throw new Error(refusedSays(place, error.ended));' 'return null;' --tests "P test/daemon-push-hook.test.ts -t S8"
red: the cases failed against the mutation (exit 1) (51.6s)
```

```
agentic mutate D/daemon-hand-git.ts --replace 'if (item.hookRan?.commit === pushed.commit)' 'if (false)' --tests "P test/daemon-push-hook.test.ts -t stage"
red: the cases failed against the mutation (exit 1) (56.5s)
```

```
agentic mutate D/daemon-work-items.ts --replace 'pushHooks: hookShown(item),' '' --tests "P test/daemon-push-hook.test.ts -t stage"
red: the cases failed against the mutation (exit 1) (26.5s)
```

The store and the window, whose lines and cases the second build leaves as they were, at `4098f766f`:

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

In `apps/desktop`. `npx tsc --noEmit` exited with 0 at `1d715f6b9`. The files that read the change, found with `git grep -l` over `apps/desktop/test` for the changed modules, their exports and fields, and for `traced(`, `heldGit` and `watchedGit` in a file that opens a pull request, at `9e3612bdb`:

```
node scripts/test-in-electron.mjs <the 48 files: ignored-reads chain-ignored-files submodule-look commit-reads base-adds-nothing late-reversal-carry file-sizes layers citations git-hooks git-programs git-remote-programs git-apart worktree-starts repositories view-line screenshot-command sample-gh pull-request pull-request-push daemon-push-hook pull-request-send-head config-turns pull-request-send hotfix-body env-files closing-commits unsent-marks chain-pull-request chain-pull-request-merge chain-pull-request-fork chain-left-steps daemon-pull-request-retry daemon-pull-request daemon-open-pull-request daemon-open-pull-request-pane daemon-open-taken-away watch-marks watch-merge watch-merge-waits watch-merge-end write-look hand-push daemon-hand-git shot-links-stage test-runner-merge daemon-release-hold daemon-rings>
Tests  1 failed | 970 passed (971)
```

The one that failed is `test/chain-pull-request.test.ts` "pushes the head the stage checked, by its id, and not a commit that lands on the branch between the check and the push". Its stand-in for git made that commit in the folder the push starts in, which is the worktree no more. It names the worktree since `e6bb52d51` and `1d715f6b9`, and was seen red with the branch pushed in place of the commit's id:

```
agentic mutate D/pull-request-send.ts --replace 'pushFrom(place, looks, target.remote, head, sentTo)' 'pushFrom(place, looks, target.remote, `refs/heads/${branch}`, sentTo)' --tests "P test/chain-pull-request.test.ts -t between.the.check"
red: the cases failed against the mutation (exit 1) (26.1s)
```

At `1d715f6b9`:

```
pnpm run test test/chain-pull-request.test.ts test/file-sizes.test.ts test/citations.test.ts test/layers.test.ts
Tests  52 passed (52)
```

`test/merge-left-view.test.ts`, `test/screenshots.test.ts` and `pnpm run screenshots` were not run at the second build, which changes nothing under `apps/desktop/src/renderer`.

Cases that drive another program:

- none in `apps/desktop/test/pull-request-push.test.ts`, whose cases await the sending, and git ends after its hook does
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout at the push of": the read of the hook's notes stands on the push ended, shown reached by the wait for the chain at rest or by the press's answer, and after the person's push by its answer `pushed`; the sentence's end stands on the lists sent after that push, shown reached by the wait for `pushHooks` at null
- `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the read of the notes stands on the stage ended, shown reached by the wait for the chain at `stopped`, and then at `rested`
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout, and the marks reach the pull request": the press stands on the step holding the merge, shown reached by the wait for `personHold`; the read of the notes and of the remote stands on the merge, shown reached by the wait for `merged`
- `apps/desktop/test/chain-pull-request.test.ts` "pushes the head the stage checked, by its id": the commit the stand-in makes stands on the push begun, shown reached by the stand-in's own call, and the reads stand on the wait for the chain at rest
- `apps/desktop/test/merge-left-view.test.ts` "raises one notification that says so": the read of the new sentence stands on the view open, shown reached by the wait for the view's title
- none in `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/config-turns.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/unsent-marks.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/git-apart.test.ts` and `apps/desktop/test/ignored-reads.test.ts`, whose changed lines are a call, a comment, a stand-in or an expected value, or a case taken out; and in the scene's helpers `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-merge-left.ts`, whose added text waits for the sentence with the view
