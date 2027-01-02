# Review round 61: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 529d31a96d8f28802a75590acdda5008b7814463 against f1585f8ac1df4d6430625aa66f82891793cf93e6
```

The archive and the delete hold: no probe found a change they lose, and none changed the person's own index. The restore does not hold whole. Two ways of naming a hook in git's configuration still run a file of the branch as git makes the folder, and the dialog names another file or none. The changelog needs other words in four places.

## Findings

### 1. A restore runs a hook file of the branch that the dialog does not name, where an include or `:(optional)` names the hooks folder

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-hooks.ts:397`, `apps/desktop/src/daemon/worktree-making.ts:63`, `apps/desktop/src/daemon/worktree-making.ts:70`, `apps/desktop/src/daemon/worktree-archive.ts:634`, `docs/architecture.md:173`, `docs/architecture.ko.md:173`
evidence: executed the probe `hooks <form>` of `## Probes`, and `git grep -n -F 'names each hook that runs' -- .`
```

Why it matters: issue #2086 asks that no program a stage wrote runs before somebody read it, or that the person is told by name what is about to run. In each form below a file that the branch holds ran as the restore made the folder.

| The configuration | The dialog's plan named | What ran |
|---|---|---|
| `core.hooksPath = :(optional)hk` | the main checkout's three files | the main checkout's `post-checkout`, and the branch's `post-index-change` and `reference-transaction` |
| `includeIf.onbranch:<branch>`, or `includeIf.gitdir:**/worktrees/**`, of a file that sets `core.hooksPath = hk` | nothing | the branch's `post-index-change` and `reference-transaction` |
| `includeIf.onbranch:<branch>` of a file that sets a hook `x` for `post-index-change` with the command `./hk/post-index-change` | nothing | the branch's file |

The first form is the worse one, since the dialog names a file that did not run. The comment at `git-hooks.ts:399` says git reads a path behind `:` from no folder it runs in, which is false for `:(optional)`. Git takes that head off and reads the rest as any relative path.

`docs/architecture.md` says that such a folder is the main checkout's "at the whole of that making", and that the dialog "names each hook that runs". Both are false in these forms, and so is the Korean twin. `gaps.md` names the include among what is not done. That does not settle it, because the issue's words cover it and its body leaves no such case out. Each form is rare. An include by a folder that holds both the main checkout and its worktrees, such as `gitdir:~/work/`, is not touched.

The fix below was tried in the round's clone. Each form then ran the main checkout's hooks alone, and the cases of a making passed. It makes the documents' sentences true as they stand. It takes no `post-checkout` from a person: git reads that hook in the main checkout's configuration, so one that an include names for the worktree alone ran at no making before either (probe `git worktree add`). What it takes is a `post-index-change` or a `reference-transaction` that an include names for the new worktree alone. The row of `gaps.md` on such an include then says that it does not run at a making. The cases that pin it belong in `apps/desktop/test/worktree-making.test.ts`, as further forms of "are the main checkout's where the hooks folder is named by a relative path", and in the table of `apps/desktop/test/git-hooks.test.ts` on `relativeHooks`, whose doc comment owes the second result.

```ts
// apps/desktop/src/daemon/git-hooks.ts, in place of `hooksAt`
function* hooksAt(folder: string, env: NodeJS.ProcessEnv): Steps<string | null> {
  const stands = yield* standsAt(folder);
  const { hooksPath, byWorktree } = (yield* readAt(folder, stands, env)).named;
  // Git reads `~` as a home and `%(prefix)` as its own folder. What stands behind `:(optional)` it reads as it does without it.
  const path = hooksPath?.replace(/^:\(optional\)/u, "") ?? "";
  if (!/^(?:$|[/~%])/u.test(path)) return pathFrom(stands.folder, path);
  // An include of the new worktree alone can name another folder, so the main checkout's is given then, whatever names it.
  return byWorktree ? (hooksPath ?? join(stands.repository?.common ?? join(stands.folder, ".git"), "hooks")) : null;
}

function* beyondAt(main: string, worktree: string, env: NodeJS.ProcessEnv): Steps<[string, string][]> {
  const commands = function* (folder: string): Steps<Map<string, string | null | undefined>> {
    const { names, programs } = (yield* readAt(folder, yield* standsAt(folder), env)).named;
    const settings = new Map(programs);
    return new Map(names.map((name) => [name, settings.get(`hook.${name}.command`)]));
  };
  const own = yield* commands(main);
  return [...(yield* commands(worktree))].flatMap(([name, command]): [string, string][] => (own.has(name) && own.get(name) === command ? [] : [[`hook.${name}.enabled`, "false"]]));
}

// beside `relativeHooks`
/** The environment in which no hook runs that the configuration names in a linked worktree and not, or by another command, in the main checkout. It throws as `gitStart` does. */
export const withMainHooks = async (main: string, worktree: string, env: NodeJS.ProcessEnv, bounds: ReadBounds = {}): Promise<NodeJS.ProcessEnv> => given(env, await waited(beyondAt(main, worktree, env), bounds));

// apps/desktop/src/daemon/worktree-making.ts#runAdd, in the include's branch, with `withMainHooks` imported
      as = { env: hooks === "none" ? await withoutHooks(folder, left(), env) : await withMainHooks(repo, folder, (await hookEnvironment(folder, env, left(), { hooks: "kept" })) ?? env ?? process.env, left()), hooks: "given" };
```

```aicd
verdict: fixed bb9558cea
answer: Fixed at the cause and not by the record's text. The dialog and the making now stand on one reading: `git-hooks.ts#withHooksOf` has git itself, in the main checkout, say which folder its hooks stand in, as the dialog asks it, and gives the making that folder and each configured hook by the settings it has in the main checkout, with its events, its command and whether it is on. So no form of a path is recognised, and a hook that the new worktree's configuration adds, changes, turns on or turns off counts for nothing at the making. The record's text would have missed three of these: an include that gives a hook of the main checkout a further event with the same command, one that turns it on, and `:(optional)` where the main checkout lacks the folder, for which git takes its own. A person whose hooks come from `includeIf` by a folder that holds the repository, by `hasconfig:`, or from a tool that sets `core.hooksPath` in the tree keeps them at a creation and at a restore, as the main checkout has them, and the dialog names them. What goes is a hook that an include names by the branch or the git directory for the worktree alone, which `gaps.md` and `changelog.md` say. A hook that the main checkout's configuration names by a relative command can still be a file of the branch: the dialog shows the setting with its command, and `gaps.md` has a row on it. One limit stays, in `gaps.md` and `changelog.md`: a hook's programs inherit the settings, so a `git` that a hook of the making starts in another repository runs the main checkout's hooks there. An include that holds for this repository alone would end that, and would let the branch's hook run wherever its condition missed a path, so none was built. The replaced `relativeHooks` handled a path from the checkout, `~`, `%(prefix)`, a full path, an empty one and none, and left all but the first to git. Each is kept and stands in the table of `test/git-hooks.test.ts` "come from the folder git itself finds for the path that the configuration names, which a git that makes a worktree is given whole", or for none in "are given no setting where the configuration names no folder and a new worktree reads the same hooks"; `:` as the head of an option is the defect. The 14 forms of `test/worktree-making.test.ts` "are those a person is told of, the main checkout's, and none that the commit's tree holds, where what names them is ..." each compare what ran with what `hook-stands.ts#hooksNamed` tells: 7 of the first 11 were red at 9643cea7f, and the forms of a relative path, of a folder of many repositories and of a remote passed there. With `withHooksOf` taken out of `runAdd`, 13 forms are red, and the 14th, of a further event, is red where the event is not taken back. 15 breaks of the fix by `agentic mutate` are red. Three of them survived a first run and are red by the cases of e4d869947: the comparison of a hook's settings taken out, the event not taken back, and the kept reading without the hooks. `git grep -n -F 'names each hook that runs' -- .` prints `docs/architecture.md`, where the sentence is true now, and this record. `trail/phases/phase-4.md` names `relativeHooks`, which HEAD no longer holds: `withHooksOf` stands in its place. Cases that drive another program: none in `apps/desktop/test/worktree-making.test.ts` and `apps/desktop/test/git-hooks.test.ts`: git, which each call awaits, with the hooks it runs
location: `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/worktree-making.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/worktree-making.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
```

### 2. Four sentences of the changelog say more than the tree holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:62`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:70`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:71`
evidence: executed `git worktree add` with a relative `core.hooksPath` and no Owlery, of `## Probes`; read `apps/desktop/src/daemon/worktree-making.ts:55`, `apps/desktop/src/daemon/worktree-archive.ts:635`
```

Why it matters: this text becomes the release note, and a person decides by it where their hooks stand.

- Line 71, "each new worktree uses your main checkout's folder", reads as though it held for good. It holds while git makes the worktree. Your commit and push in that worktree later use the worktree's own folder, as before.
- Line 71, "Until now git took some of the hooks from the branch", does not say which. A person who keeps `post-checkout` in the tree would fear for it. Git took that one from the main checkout before this change too, and only `post-index-change` and `reference-transaction` from the branch.
- Line 70, "If a hook changes while the dialog is open, Owlery restores nothing", is contradicted by line 77, where a changed text goes on.
- Line 62, the title, says that no change is lost. Line 76 names one that is: a deletion of a file set `--skip-worktree`.

Line 70 also says that the dialog shows each hook. That is true once finding 1 is fixed. If finding 1 is put off, *What to know* has to name its forms. The list of the statements is from a reading of the whole section, and no search makes it complete.

```markdown
## An archive and a delete name a change in a file git passes over, and a restore names your hooks

- **The restore dialog names the hooks git runs.** Git runs up to three kinds of hook as it makes the folder: `post-checkout`, `post-index-change` and `reference-transaction`. A hook can run a file of the branch, which an agent may have written. So the dialog shows each hook before you press "Restore", by its file or by the setting that names its command. If a hook is added or removed, or a setting names another command, while the dialog is open, Owlery restores nothing and asks you to read again.
- **Where your settings name the hooks folder by a relative path (`core.hooksPath`), git runs your main checkout's hooks as it makes a worktree.** That holds for a new work item and for a restore. `post-checkout` came from there before too. `post-index-change` and `reference-transaction` came from the branch, and no longer do. Once the worktree stands, your own commit and push in it use the folder in the worktree, as before.
```

```aicd
verdict: fixed bb9558cea
answer: The title and the bullet on the dialog read as the record gives them. The bullet on the hooks of a making is in other words, since finding 1's fix holds for more than a relative path: git runs the hooks of the main checkout and no others while it makes a worktree, `post-checkout` came from there before, the two others came from the branch where the folder is named by a relative path, an `includeIf` that names other hooks for a branch or for worktrees does not count then, and the person's own commit and push use the settings as before. The two nits are done too: the row of `frame/plan.md` in e805aa8d6, and the sentence on the broad gate in `gaps.md`
```

## Confirmations

What matched: whether the change does what the issue asks, in the two acts that hold. An archive and a delete were asked over a file set `assume-unchanged`, `skip-worktree` or `fsmonitor-valid`, the last inside a submodule too; a name with a line end and one in Korean; 10,000 flagged files with a file of 60 MB, in 0.8 s for both reads; a sparse checkout with a sparse index, without and with a changed file outside its part; a tracked folder replaced by a link and a file replaced by a folder; an index another git holds locked; and a flagged file whose filter fails. Each changed file was named by both reads, and the sparse worktree and the one of a link and a folder were archived and restored with their files as they were. Nothing a submodule's configuration names starts at an archive, since its git no longer looks inside one (read `apps/desktop/src/daemon/worktree-archive.ts:183`), and git refuses an unforced removal over a submodule before its own `git status`. For the restore, finding 1 stands.

What matched: whether what worked before still works. The person's own index kept its bytes while it was locked. Where no flag is set, no copy is made. A `post-checkout` of a folder named by a relative path runs from the main checkout at the base and at the target. A creation and a ready worktree take the same way (read `apps/desktop/src/daemon/worktrees.ts:350`, `apps/desktop/src/daemon/ready-worktree.ts:699`). A configuration git cannot take refuses the plan with git's words, and `git worktree add` fails at it too.

What matched: whether the tests protect the change, but for finding 1. The build's claims hold the seams from the plan to `hooksNamed`, from `runAdd` to `relativeHooks`, from both reads to `pastFlags`, and from the look into a submodule to `takesFlagsOff`. The one no claim held, the environment `gitWith` hands on, was broken and turned a case red.

The dialog's words and both editions of both documents say one thing. The candidates' command printed no line, so no case is judged by it. A hook that the person's configuration names literally `hook from hookdir` is left out of the dialog, and no person writes one.

Cases that drive another program:

- `apps/desktop/test/archive-dialogs.test.ts` "removes the folder at Archive": the read of the hook's sentence and name, at line 112, stands on the plan drawn, shown reached by the wait for the lead at line 110, which one drawing writes with them; the read that the hook did not run, at line 113, stands on no act; the read of the hook's note, at line 122, stands on the restore ended, shown reached by the wait for the line in the sidebar at line 117
- `apps/desktop/test/daemon-archive.test.ts` "names the hook git runs in the plan of a restore": each read of the disk, at lines 222 and 224, stands on the act before it ended, shown reached by the daemon's awaited answer at lines 221 and 223
- `apps/desktop/test/daemon-worktree-making.test.ts` "is refused with the command and the limit": the new text of the hook, at line 101, stands on the first restore and its hook ended, shown reached by the awaited answer and by `ended()` at lines 98 and 99
- `apps/desktop/test/index-copy.test.ts` "is named where the index marks it as one the monitor of files saw no change in": each `git status` stands on the monitor having seen the write, shown reached by git's own wait for the monitor and by the assertion that the change is named before it is hidden
- `apps/desktop/test/screenshots-views.ts`, the view `restore`: the shot stands on the hook drawn, shown reached by the wait at line 683
- none in `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/worktree-archive.test.ts`, `apps/desktop/test/worktree-making.test.ts`, `apps/desktop/test/submodule-loss.test.ts`: git, which each call awaits; `apps/desktop/test/view-restore.test.ts`: nothing; `apps/desktop/test/screenshots.test.ts`: nothing, a comment changed

One subject: `apps/desktop/src/renderer/index.html` the two elements belong to the restore dialog that stands there.

One subject: `apps/desktop/test/screenshots-views.ts` the lines plant and remove what the one view `restore` shows.

One subject: `apps/desktop/test/worktree-archive.test.ts` the three cases are of the store, the archive and the restore the file is for.

## Nits

| What differs | Location |
|---|---|
| The row says an archive or a deletion reads each tracked file once more. The build compares anew only the files the index flags. | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` *Alternatives considered* |
| The last row says no change is lost at the other reads, and leaves out what a hidden change costs there: the broad gate takes the worktree for the commit's tree and can pass on a file no commit holds. Add: "The broad gate does not see it either, so it can pass on a tree that no commit holds." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:162` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the drawn dialog holds a long hook path and several hooks without a cut or an overlap | `apps/desktop/src/renderer/index.html:1103` | the orchestrator, by the screenshot run |
| Whether the whole suite passes at the target: `unverified` | `apps/desktop/test/` | the orchestrator, by the broad run |

## Probes

In the first column, the probe file is one the round wrote in its clone, run in `apps/desktop` by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `git worktree add` with git 2.54.0 alone, over a repository whose main checkout and branch each hold `hk/post-checkout`, `hk/post-index-change` and `hk/reference-transaction`, which is what the base runs | With `core.hooksPath = hk` and with `:(optional)hk`, the main checkout's `post-checkout` and the branch's two others ran. With an include by branch or by git directory that names `hk`, the branch's two ran and no `post-checkout` |
| probe `hooks <form>`: archive, `planRestore`, `restoreFromStore`, for a plain relative folder, `~/`, and the four forms of finding 1 | The plain folder: the plan named the main checkout's three, and those ran. `~/`: nothing named, nothing ran. The others: the table of finding 1 |
| the same probe and the cases "the hooks of a making" with the fix of finding 1 in the clone | Every hook that ran was the main checkout's, 8 passed |
| probe over `readLoss` and `readArchive` for the states the first `What matched:` line names, with a restore after the sparse one and the one of a link and a folder | Each change was named by both reads, the locked index kept its bytes, and both restores gave the files back |
| the same probe over an index entry whose name is no UTF-8, flagged `assume-unchanged` | Both reads throw `fatal: Unable to mark file`. Without the flag both answer. Git on macOS makes no worktree of a tree that holds such a name (`Illegal byte sequence`), so no finding is written |
| probe of `looseOutside` (`apps/desktop/src/daemon/stage-commit.ts`) over a changed tracked file, before and after `git update-index --assume-unchanged` | Before it names the file, and the broad gate does not run. After it gives null, while the file on the disk differs from the commit |
| probe of `planRestore` where the configuration names a hook of `pre-commit` or `post-checkout` and no command | It throws `Owlery could not read which hooks git runs:` with git's words. `git worktree add` exits 255 at the same configuration |
| break: `env` taken out of the options of `gitWith`, then `test/index-copy.test.ts --bail 1 -t "index has git pass over"` | red at "is named where it changed or is gone" |
