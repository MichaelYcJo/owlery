# Phase 2: 1798314458-a-renamed-branch-keeps-its-work-item

## What this phase found

**The frame holds, with the additions below.** The daemon's sentence takes the place and the form of the sentence of a branch git did not finish making, so the window draws no part it did not draw before, and no scene is owed (`frame/plan.md` *Phases*).

### What was taken where the frame left the choice open

- **The full text of the sentences** (the row "The full text of the sentences, beyond what S10 and S11 ask of them"). Both stand in `apps/desktop/src/daemon/renamed-branch.ts#branchGoneSays`. Three things in them go beyond S10 and S11:
  - S10's sentence says "no rename of it to a branch that stands", since the look leaves out a new name whose branch is gone too, and git's log can then hold a rename all the same.
  - S10's sentence lets the command run where the branch that holds the work is checked out, the work item's worktree or another folder. Git refuses to check out in the worktree a branch another folder has, so "in the worktree" alone names no way there.
  - S11's sentence ends with the old name as a second way back, which holds whatever the reason is. The hold of a merge that #2016 adds says the same of the old name, so the two sentences, where both stand in one view, name one way back. This work needs nothing of #2016's.
- **The words of a refusal** (the row of that name). Each clause that says what lets the name through now reads after "The work item can go on once", so "it has ended" became "that has ended", and a directory is named in place of "it".

### Where the build goes beyond the frame's words

- **No sentence stands where git's log tells of no rename and the worktree's folder is gone.** The command of S10 gives a branch its name back and no folder, so the work item would not read as before. A rename that waits for the folder keeps its sentence, which says that.
- **A look at which git failed drops what the looks before it found**, and the looks in a row begin again. S12 has no sentence stand where git could not be read.
- **Phase 1 worded one way out wrongly, and this phase corrects it.** For a name another work item has, it gave "that work item is deleted". A delete can remove the branch, and that branch holds this work item's commits. The way out is now that the branch gets another name.

### The run on the real path

*Verified by* asks for the built app with its own daemon and a real worktree. It ran as a test file of the build's own, `test_tmp_gone-branch.test.ts`, which is not committed. The view showed the sentence after `git switch -c mine` and `git branch -D owlery/first-name`; the command was read out of the view's text and run by `/bin/sh` in the worktree, and the sentence went. A rename to `renamed/a+b#1` while git's marker of a rebase stood in the worktree showed the sentence with the rebase as its reason. Once the marker was gone, the view had no sentence and the new name, and `routing.md` was committed with it. The marker was a folder the test made, and no rebase ran.

The first two of the three runs of that file failed at its last step, since the test's own `agentory/` had no `README.md` with the marker. The daemon's sentence named that `routing.md` in the second, which kept its state.

### Red and mutation runs

- **Mutation, not in the form of `agentic mutate`**, as in phase 1 and for the reason given there. One run of the launcher took 18 copies, each with one break, and three unbroken ones. The breaks stood in `daemon-branch-follow.ts` (15), `renamed-branch.ts` (2) and `view/decisions.ts` (1): each condition of `saysOf`, each place that sends the lists, the name the looks were for, a failed look, the way out of a held name, the shell's quotes round the name, one name against several, and the daemon's sentence before the window's own. All 18 failed at a case of this phase, or, for the way out of a held name, at two of phase 1's, and the three unbroken copies passed. Its last lines: `Tests  25 failed | 262 passed (287)` and `exit 1`.
- **Mutation, the lists**, where a stand-in module cannot reach:

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "branchGone: this.goneBranchSays(item)," "branchGone: null," --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-branch-follow.test.ts'" --out <scratch>/mutants
red: the cases failed against the mutation (exit 1) (1074.4s)
```

- **Under a stand-in slowed by 2 s** (`OWLERY_TEST_SLOW=1`), the six changed files that start a program passed, with `citations.test.ts` and `file-sizes.test.ts`: 96 cases.

### The account of the search

The facts this work changed: what becomes of a work item whose branch is gone (R1 and the first row of `frame/design.md` `## Rule changes`), which directories refuse a name (R2), what the part `.branch-owed` of a view says, and the words of a reason.

```
git grep -n -E "a rename can give the work item|takes the old name away before|gone takes what was read|brings the branch back|branch is being renamed" -- docs apps/desktop/src
git grep -n -E "two directories name the branch|두 디렉터리가 그 브랜치를" -- docs apps/desktop/src apps/desktop/test
git grep -n -i -E "branch (is|was|has) gone|gone branch|branch that is gone|branch.{0,12}(gone|disappear)" -- docs apps/desktop/src
git grep -n -E "브랜치가 없(어|으)|없어진 브랜치" -- docs
git grep -n -E "branchOwedSays|branchGoneSays|branchOwed|branchUnfinished|goneBranchSays|saysOf" -- docs apps/desktop/src
git grep -n -i -E "it has ended|names another branch|alone names it|its worktree stands there|asked by no code|neither field|git did not finish making|만들기를 끝내지 못한" -- docs apps/desktop/src
```

Left standing beside the places the frame's tables name:

- `apps/desktop/src/daemon/renamed-routing.ts`, "once its worktree stands there again" and "it has ended" in the refusals of a rename in the window: they are the window's own sentences, which the frame keeps.
- `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `pull-request-press.ts`, `hand-push.ts` and `conversation-start.ts`, "The branch ... is gone": refusals at a press, which `frame/design.md` *Scope* keeps.
- `apps/desktop/src/renderer/view/restore.ts`, `archive-delete.ts` and `worktree-archive.ts`, a branch gone since the archive: the case `frame/design.md` *Cases left out* defers.
- `docs/architecture.md` and its Korean twin, "Every git the daemon starts", and `branch-making.ts`: they speak of the making of a branch alone, whose sentence stands as it was.
- Each other line the searches print speaks of another subject: a base's branch, a pane's conversation, a release's branch, or a run that has ended.

`trail/phases/phase-1.md` says of `goneOf` "It is asked by no code yet" and gives the words of phase 1's reasons. It states the close of phase 1 and stays.

### Limits

- While a session of the work item works, the names git's log gave are kept and git is not asked again. A second rename, or a delete of the new branch, shows in the sentence only after the session has ended.
- After two looks that found no rename, git is asked no more until the old name stands, the work item is archived and restored, or the daemon starts again. A branch that git's log would lead to and that a person makes again after that is not found.
- A branch a person merged by hand, with no pull request, and then deleted has the sentence until the work item is archived. The sentence opens its command with "If another branch holds the work".
- Git refuses the command where a person made a branch since whose name is a folder of the old one, such as `owlery` for `owlery/first-name` (run: git's exit is 128, and it names the branch in the way). The sentence then stays.

Cases that drive another program:

- `apps/desktop/test/daemon-branch-follow.test.ts` "waits for a session that works in the work item": the read of the sentence at 176 stands on lists that carry it, shown reached by `says` at 176; the read of none at 179 stands on the followed rename, shown reached by `followed` at 178 and `says` at 179
- `apps/desktop/test/daemon-branch-follow.test.ts` "asks git for no rename while the branch stands": the command at 224 stands on lists that carry the sentence, shown reached by `says` at 223; the count at 227 stands on reads of the branch after the lists carried none, shown reached by `says` at 225 and `more` at 226
- none in `apps/desktop/test/branch-follow.test.ts`, `apps/desktop/test/renamed-branch.test.ts`, `apps/desktop/test/renamed-routing.test.ts`: git and a shell, each run to its end before the next line, and the module, whose promise the case awaits; `apps/desktop/test/view-decisions.test.ts`: a function of the window's code; `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-run.ts`: one field added to the values a case compares
