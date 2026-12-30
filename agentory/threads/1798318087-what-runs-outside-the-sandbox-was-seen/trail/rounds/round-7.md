# Review round 7: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 1ab89573f, fixes 897a97306..1ab89573f
```

The range is the repair of the two reasons `inspection.md` withheld on, `649fd3b87` to `4c78cf496`, the frame's lines corrected in `97cbfede4`, and a merge of `release/next`. The merge's own text is not reviewed here. `<clone>` in this record is a clone at the target, and `<scratch>` is the round's scratch directory. The probes ran with git 2.54.0, which runs the hooks a configuration names.

## Findings

None.

## Confirmations

What matched: the first reason of `inspection.md`, a list of hooks kept for another repository, is answered. `apps/desktop/src/daemon/git-hooks.ts#namesAt` keeps a list by the git directories the folder's own `.git` file names, and keeps one only where each file was the same before git read and after it. The probe held the list against git's own in each of these states, once straight after the change and once more, and the two agreed: a submodule and the worktree around it, a nested repository whose `.git` file named another repository during the read and was put back, a configuration swapped by a rename during the read and renamed back, a worktree removed and made again at the same path by another repository and then by the first, `config.worktree` that comes and goes, an include that comes to exist, one nested in another by a relative path, one behind a link that is pointed elsewhere, one replaced by a rename at the same size, conditions on `gitdir:`, `onbranch:` and `hasconfig:remote.*.url:`, a branch renamed from the main checkout, and the person's file under `.config/git`. With the old key and without the comparison, seven cases of `git-hooks.test.ts` fail (`## Probes`).

What matched: an ordinary repository pays no read at each git. Ten gits in a worktree start `git config` twice in all at first, and not again in the next ten. A write of the configuration costs one more, and a commit none. A person's include by `~/` and a worktree of relative paths cost the same. A git started in a folder below the worktree's top reads each time. No configuration was found that git itself accepts and that makes a git of Owlery's refuse.

What matched: the second reason, a hook run by the deletion, is answered. `worktree-loss.ts#removeWorktree` with no force ran neither a hook of a hooks folder nor one a configuration names, also where only the worktree's own `config.worktree` names both. Where the names cannot be read, the deletion is refused with git's words, and the worktree stands. Git by hand refuses the same deletion for the same broken line, so nobody loses a deletion that git would have made. The forced removal goes through there. A worktree whose folder is gone is removed, and a reading that hangs ends at the removal's own limit and says so.

What matched: no other git of the main checkout was found that enters a linked worktree by itself. Git's trace shows no program started by `worktree move`, `repair`, `lock`, `unlock`, `list` and `remove --force`, by `branch -m` and `-D`, or by `status`. `fetch` starts `git maintenance` alone. The making of a work item's worktree keeps the hooks, as the policy and #2086 say.

What matched: `docs/architecture.md:162` and `:165` and their Korean twins say what the code does, and both editions say one thing. `gaps.md`'s new limits hold as `namesAt` and `withoutHooks` are written.

What matched: the merge `1ab89573f` has no hunk that differs from both sides. The one changed line that starts a program is the same start of a pane, now assigned to a name declared before it. `daemon-creation.ts` changes no git.

What matched: `case-candidates.mjs --new origin/release/next` prints the nine lines earlier rounds judged and no new one, and `file-sizes-notice.mjs --grew` the three files they judged, none of which the repair changed.

Two states were found in which a list differs from git's own, and neither is written as a finding, since a person comes to neither by using the app and no stage makes either by writing files of its worktree. Where the daemon's environment sets `GIT_CONFIG`, `git config` lists that file alone while every other git ignores the variable, so a hook the repository's configuration names runs at Owlery's commit. Where a worktree's `HEAD` names a branch that is itself a symbolic ref, and that ref is pointed at another branch an `includeIf` on `onbranch:` asks for, the kept list stays as it was.

Cases that drive another program: `apps/desktop/test/git-hooks.test.ts` "are the worktree's own after a read of a submodule in it": the write of the configuration at line 370 stands on a git held in the submodule, shown reached by the wait at line 369, and the commit at line 381 stands on the read's end, shown reached by the wait at line 373; `apps/desktop/test/git-hooks.test.ts` "are read again where a file of the configuration": the change of the file at line 476 stands on a `git config` that has read and is held, shown reached by the wait at line 475, and the commit at line 479 stands on the read's end, shown reached by the wait at line 478; `apps/desktop/test/worktree-loss.test.ts` "says that a part of the folder may be gone": the second removal at line 247 stands on the refusal of the first, shown reached by the awaited rejection at line 244; `apps/desktop/test/daemon-worktree-removal.test.ts` "is refused with the command and the limit": the removal of the program at line 41 stands on the refused delete, shown reached by the wait at line 37, and the second delete at line 46 stands on the program's end, shown reached by the wait at line 44; `none in` `apps/desktop/test/release-settle-worktree.test.ts`: the change adds a hook to the repository the cases start from, and each case awaits the git it starts

## Nits

| What differs | Location |
|---|---|
| "Only the removal of a worktree runs none." The making of a settle's worktree is a git of the main checkout that runs none too, as the first entry of the same file says, and so is a git that takes back a branch. In its place: "The removal of a worktree runs none." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:7` |
| "the making of a worktree and each commit in the main checkout run the hooks as before" leaves out what the repair added. After it: "The deletion of a work item runs none in its worktree, and the making of a settle's worktree runs none." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md` *Operational impact*, first entry |
| "What stands, though HEAD contradicts it, is the frame's" names three sentences that `97cbfede4` corrected. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, the read of the range at `4747871bb` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| S1 on the real path after the repair. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, unverified 3 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `test_tmp_names.mjs` in `<clone>/apps/desktop`, run by node on `git-hooks.ts` itself: the list of hooks after each change of state, held against `git config --list`, the starts of `git config` counted by a stand-in on `PATH`, and the programs git's trace shows for each git of the main checkout | agrees in every state but the two named in `## Confirmations`; counts 2 then 0 for ten gits each, 1 after a write, 10 in a folder below the top |
| `test_tmp_removal.mjs` there, on `worktree-loss.ts#removeWorktree`: a broken `config.worktree`, a broken `config`, a folder that is gone, a broken `.git` file, a reading that hangs, and hooks only `config.worktree` names | refused with git's words or the limit where it cannot read; removed where the folder is gone or by force; no hook ran |
| `node scripts/test-in-electron.mjs test/git-hooks.test.ts` in the clone, with the key of a kept list without its git directories, the comparison of before and after taken out, and the removal's `hooks` option taken out | eight cases red: the removal's case, and seven of the kept list; the other 21 pass |
| `node scripts/test-in-electron.mjs test/release-settle-worktree.test.ts` in the clone, with the settle's worktree made with the hooks folder alone off | five cases red, two pass |
