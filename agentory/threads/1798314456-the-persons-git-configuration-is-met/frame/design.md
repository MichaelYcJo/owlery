# Design: 1798314456-the-persons-git-configuration-is-met

The tree as read at `060c452a2`.

## Scope

**In**

1. **The daemon reads past the person's settings by one rule.** A module of its own, `apps/desktop/src/daemon/git-past-settings.ts`, states which options each git command the daemon reads is given, so that no setting of the person's or of the repository's changes what Owlery makes of the output (H1). `frame/grounding.md` F2 holds the settings that change an output today, and how they were listed.
2. **The rule stands where the daemon starts git, so no caller has to know it.** It is applied at each start that applies `submodule-pointers.ts` today, and at the two starts outside it that read a `git log`: `settle.ts#git` and `github.ts#gitOut`. The remaining direct starts of git run none of the rule's commands (`frame/grounding.md` F3).
3. **A diff handed to a role as text has git's own three lines of context.** The reads whose text goes into a prompt say so themselves: `commit-reads.ts#diffBetween`, `commit-reads.ts#changedOutside`, `round-commits.ts#roundChanges` and `merge-resolution.ts#resolutionDiff`. The rule cannot say it for them, since `-U3` makes git print a patch where a list was asked for.
4. **The callers' own copies of the rule's options go**, with the comments that explain them (`## Removes`).
5. **A release's settle signs its commits where the person's git signs.** Both commits made with `git commit-tree`, the settle's own and the one of what a settler wrote, go through one module, `apps/desktop/src/daemon/signed-tree-commit.ts`, which makes a commit from a tree and signs it where `commit.gpgsign` is on for the repository's folder, read under the environment the settle's git runs in.
6. **The settler's commit is signed when the settle is about to push it, and not when the session ends** (H2). A signature that fails then loses nothing the session was paid for.
7. **A signature that fails stops the settle with its own sentence, and Owlery tries again at a growing distance** (H3, H4). When a try is due is judged in a module of its own, `apps/desktop/src/daemon/release-signature-tries.ts`, which the settle and the tag share.
8. The rules of `docs/` that this changes, in both editions (`## Rule changes`).
9. **A list of changed paths names a moved file by both of its paths, and a diff's text shows it as one move.** A caller whose text is to show two files asks for that itself, as `commit-reads.ts#changedOutside` does. H1 says so for every such list, so no reader has to. `frame/grounding.md` F14 holds the readers that name the new path alone today, and what each decides. The pull request check reads a merge's resolution with the same command, so `pr-check/lib/merge_resolution.py#COMMAND` takes `--no-renames` too. A commit or a merge that moves a file out of the source into the work item's directory then owes its round on the machine and at the check alike.
10. **A release's tag whose signature fails stops the close with its own sentence too** (H3, H4). Git signs the tag by itself, as today. New are the time a signature has, every line git printed, the way on, and the distance between tries.

**Out**

- **What the person's settings tell git to do stays theirs.** Which files are ignored, how a merge is made, which hook runs, whether a commit is signed and where a remote stands are the person's to set, and Owlery's git goes on following them.
- **A setting that shows the same change in another shape stays the person's**: the algorithm that finds a diff's hunks, the length of a shortened hash, the limit past which git pairs no renames, and a file the person declared binary. Each reading stays true under them.
- **How the commits and the tag that Owlery makes with `git commit`, `git merge` and `git tag` are signed.** Git signs these by the person's settings with no help (`frame/grounding.md` F7), and where a commit's signature fails, the act already says all of git's words (F8).
- **The commit `shared-state.ts` makes to compare two branches.** No branch holds it and nothing pushes it, so a signature would only ask the person for a key at a read.
- **A role session's commits**, which stay unsigned by the rule on role sessions in `docs/architecture.md` *Agent adapters*.
- **The settings the pull request check reads past** (`pr-check/lib/gitcmd.py`), which stand in one place already.
- **The version's move.** The release's settle carries it.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #2065: "The settle's commits are signed where the person's git signs" | The settle's branch already stands on the remote with an unsigned commit, pushed by an earlier Owlery, or before the person turned signing on | Owlery takes the branch as the settle, as it does today, and opens or keeps its pull request over the unsigned commit. A base that requires signatures would refuse a merge that keeps the commit | Owlery never pushes over a branch by force (`docs/architecture.md` *Code runs the order, the orchestrator judges*). Where no pull request was opened from the branch, deleting it has the next read make a signed one. Where one was, the settle stops for that tip, and a new commit on the release's branch, with that pull request closed, has Owlery make a signed one (`release-settle.ts#settleStep`) | A reading of the branch's signature, a push by force or a second branch name, and the closing of the first pull request | deferred 2026-12-27, #2006: an earlier version, a setting the person turned on after the push, or one turned off against the sentence's warning, alone leads there |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a checked signature changes no reading | Given a repository whose commits are signed with SSH and whose git sets `log.showSignature`, when the daemon runs any reading it makes with `git log` or `git show`, then the reading is the one it gives with the setting off | a case that calls each such reader over the same signed commits with the setting on and off |
| A2 work taken from another branch is still named | Given A1's repository and a branch that holds a signed commit with another work item's trailer, when `commit-reads.ts#takenWork` reads it, then it names that work and that commit | the same case, with the values written out |
| A3 a pull request takes its title from the commit | Given A1's repository and a work item with no title of its own for the pull request, when Owlery opens the pull request, then the title is the first commit's subject and no word of git's check | the same case, over `github.ts#pullRequestTitle` |
| A4 a release's settle finds each work item's pull request | Given a history whose squash commits GitHub signed, with `log.showSignature` on or `log.showRoot` off, when the settle reads which pull request brought a record, then it names the number the subject ends with | the same case, over the settle's reader |
| A5 a reviewer reads git's own diff | Given a person whose git shows diffs through a program of their own, converts files to text, colours always, or changes the prefixes, the context, the order of files or the pairing of renames, when a round, an inspection or a stage is given a diff, then its text is that of a git with none of these set, and its list of paths holds both paths of a moved file | a case that reads the same change with the settings on and off, for each of the readers of *Scope* item 3 |
| A6 text stays in its own letters | Given a person whose `i18n.logOutputEncoding` or `i18n.commitEncoding` is not UTF-8, when Owlery shows or reads a commit's subject, then it reads as the commit holds it | the same table, with a subject outside ASCII |
| A7 a commit's trailers are read | Given `trailer.separators` holds no colon, when Owlery reads which work item a commit names in its trailers, then it reads the names it reads without the setting | the case of A1, over the readers of trailers |
| A8 a person with none of these settings meets no change | Given a git with none of the settings of `frame/grounding.md` F2, when the daemon reads, then each reading is as before the work, but for the lists of A10 to A12 | the suite's cases that stand, which run under such a git |
| A9 the settings that say what git does are still followed | Given `core.excludesFile` names a pattern, when the daemon lists a worktree's files, then a file it matches is still ignored | a case over one such list |
| A10 a file moved out of the source owes its round | Given a round read the branch, when a later commit moves a file from the source into the work item's directory, and the commits since the round are past the limit of `Small change`, then the order owes a round and names the path the file left | a case over `apps/desktop/src/daemon/chain/standing.ts` with such a commit. Today the order owes none, and the pull request check then refuses the pull request (`frame/grounding.md` F13) |
| A11 so does a merge that moves one | Given A10's branch, when a merge of the base moves such a file in its own commit, then the order owes a round, and the pull request check says that the merge owes one. A merge git made alone over a file that one side moved still changed no path | a case for the daemon's reading and one for the check's, over one merge of each kind |
| A12 a role is told both paths | Given A10's commit, when a round or an inspection is given what changed, then its list names both paths and its diff shows one move. `owlery chain drops` names both paths of a file moved and not staged | the case of A5, and one over the command |
| B1 a settle signs | Given a repository whose git signs commits, with a signing program that works, when a release's settle makes its commit, then the commit on the settle's branch is signed with the person's key, and its tree, parent, subject and trailer are those of an unsigned one | a case that reads the pushed commit's signature with git |
| B2 a settle a settler wrote into signs both | Given B1's repository and a release whose settle a settler judges, when the settle is pushed, then the settler's commit and the settle's own are both signed, and the pull request's body carries the settler's account. Where the settle removes and moves nothing, the settler's commit is pushed alone, signed | a case over the daemon's settle for each of the two |
| B3 a git that does not sign meets no change | Given `commit.gpgsign` is off or unset, when a settle runs, then its commits are unsigned, no signing program starts, and the release's row says what it says today | the settle's cases that stand, and one that would see a program start |
| B4 a signature that fails stops the settle and says so | Given a git that signs and a signing program that fails, when the settle makes either commit, then nothing is pushed, no pull request opens, and the release's row says what H3 holds | a case for each commit, with a program that fails |
| B5 what the settler wrote is kept | Given B4 at the settler's commit, when the person mends the key and the next try is due, then the settle goes on with what that session wrote and starts no second session | a case that mends the key between two tries, and counts the sessions |
| B6 a signer that asks is not started at each read | Given B4, when the daemon reads the release again before the next try is due, then no signing program starts and the row keeps its sentence. A release Owlery reads no longer, as one that closed, is not tried again, and neither is one whose repository turned its settle setting off | a case that counts the program's starts under the daemon's clock |
| B7 turning signing off lets it go on | Given B4, when the person turns `commit.gpgsign` off for the repository, then the next read makes the commits unsigned and pushes them, with no wait | a case |
| B8 a signer that never ends is ended | Given a signing program that waits for the person, when five minutes have passed, then Owlery ends it and the settle stops as in B4 | a case with a short limit |
| B9 Owlery ends while the settle waits for a signature | Given B4 with a settler's commit, when Owlery starts again, then the next read tries at once, and the tip is judged by a new session, since what the last one wrote stood in the daemon alone | at the base: a session ended and made its commit, the push then failed, and the daemon ended. `docs/architecture.md` *Code runs the order, the orchestrator judges* says "the daemon's restart, and the setting turned off and on again let it judge again", and `apps/desktop/src/daemon/daemon-release-settle-judgment.ts` holds "undefined where none was begun since the daemon started" (read). The work moves no act behind that state |
| B10 a setting git cannot read | Given `commit.gpgsign` holds a value git refuses, when a settle runs, then nothing is pushed, and the row says that the settle could not start, with git's words, and that Owlery tries at the next read | a case |
| B11 a tag whose signature fails says so | Given Owlery merges and tags the release, a git that signs tags and a signing program that fails, when the close makes the tag, then no tag stands in the clone or on the remote, the release stays `closing`, and its row says what H3 holds | a case over the close, with a program that fails |
| B12 the tag goes on by itself | Given B11, when the person mends the key and the next try is due, or turns `tag.gpgSign` off, or pushes the tag on the merge commit themselves, then the next read closes the release. Before a try is due no signing program starts. A signer that never ends is ended after five minutes | a case for each, under the daemon's clock |

## User flow

The work changes the close of a release for a person whose git signs commits or tags. Where the signature fails, at the settle or at the tag, the release now waits for them. They read why in the release's row of the dialog "Open a release", mend or unlock the key or turn signing off for the repository, and the close goes on by itself. This is phase 2, which the second pull request brings for #2065, and that pull request owes `user-flow.md`, drawn before its inspection. The first pull request, which closes #583, changes no flow. A round that A10 or A11 owes is a step the person sees today.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `git-past-settings.ts` exports one function, which takes a git's arguments and returns them with the options its command is told directly after the command's name. An option the caller wrote stands later and so wins. By command: `log` and `show` take `--no-show-signature --encoding=UTF-8 --root --no-follow` and the options of `diff`; `diff` takes `--no-color --no-ext-diff --no-textconv -O/dev/null --src-prefix=a/ --dst-prefix=b/ --inter-hunk-context=0 --no-relative`, and with them `--no-renames` where the caller asks for a list, by `--name-only`, `--name-status`, `--numstat` or `--raw`, and `--find-renames` where it does not; `status` takes `--no-renames`; `rev-list` and `blame` take `--encoding=UTF-8`; every other command takes nothing. A `log` whose format holds `%(trailers` is also given `-c trailer.separators=:` before the command's name, since git has no option for that setting. The module's head says the rule, that a git whose output one of these settings changes starts through one of the starts it names, and that a caller that reads a patch as text asks for `-U3` itself. | Each later work item that adds a git the daemon reads, #1937's `git log` among them |
| H2 | A settler's commit is made unsigned when its session ends, as today. When the settle is about to push, it is made again with the same tree, parent and message and a signature, and from just before the push on the release's kept judgment names the signed commit beside the one the session made, so the pull request's body finds the settler's account by either, and a settle whose setting was turned off goes on with the unsigned one. | The daemon's later reads of the release's close |
| H3 | Where a signature fails, `ReleaseClose.says` holds a sentence that says, in this order: the settle of the release stopped and pushed nothing, because the person's git signs commits here and git could not make the signed commit; every line git and the signing program printed; that the person puts right what git names, such as a locked or missing key, or turns `commit.gpgsign` off for this repository; that Owlery then goes on by itself; and that the person leaves the setting on where the release's branch requires signed commits, since that branch may refuse a settle pushed unsigned and Owlery signs none it has pushed. For the tag it says the same, without that warning, with these in their places: the release's pull request merged, as which commit, and its tag was not made, because the person's git signs tags here; and the setting `tag.gpgSign`. Both sentences are held for the person (`ReleaseClose.heldForPerson`) and come back by the path the other stops of the settle and of the tag take. They carry no kind of their own: #2016's work gives a release's stops their kinds, and this work adds none to them. | The person, in the dialog "Open a release" |
| H4 | After a failed signature, Owlery signs nothing for that release until a minute has passed. Each further failure doubles the wait, to an hour at most. A step that signed and ended well, or the setting read as off, `commit.gpgsign` for the settle and `tag.gpgSign` for the tag, ends the waits. While the tag waits, each read of the close still looks for the tag on the remote and in the clone. The waits are the numbers of `word-tries.ts`, and the daemon alone holds them, the settle's apart from the tag's. A settle whose commits were signed and then failed at a later step, as at a push the remote refused, counts as a failed try too, since the next one signs again: its sentence gives that step's words and says that Owlery tries again, and it calls nobody. While the settle waits, each read still takes a settle of the tip that stands on the remote. | The daemon's later reads of the release's close |

## Rule changes

| Rule | Document |
|---|---|
| No setting of the person's git changes what Owlery reads of a repository's commits and changes, while what those settings tell git to do, such as what it ignores, merges and signs, is followed | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The three states, as Owlery reads them* / *Owlery가 읽는 세 상태* |
| A list of changed paths names a moved file by both of its paths, in the daemon and in the pull request check, and the command that reads a merge's resolution takes `--no-renames` | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The three states, as Owlery reads them* / *Owlery가 읽는 세 상태*, in the rule that opens "A merge's resolution is what its commit changed" / "머지의 해결은" |
| The commits of a release's settle are signed where the person's git signs commits, and a signature that fails stops the settle, keeps what the settler wrote, says why and what the person does, and is tried again at a growing distance. A tag of a release whose signature fails stops the close the same way | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges* / *순서는 코드가, 판단은 orchestrator가* |

## Statements of a rewritten fact

### R1 Which option holds a setting off a read, and where it is written

*Scope* items 1 to 4 and H1 move the options from the callers to one rule.

```
git grep -nE -e '--(no-show-signature|no-color|no-ext-diff|no-textconv|no-relative|src-prefix|inter-hunk-context|encoding=UTF-8)|showSignature' -- ':!agentory' ':!pr-check'
```

| Statement | The build |
|---|---|
| `apps/desktop/measurements/daemon-git.md`, "whose daemon counts the build's commits with the `log`" | `stands`: it says what a build of that day ran |
| `apps/desktop/measurements/daemon-git.md`, "Where the heads stayed, each read was the one" | `stands`: the same |
| `apps/desktop/role-bundle/skills/verify/SKILL.md`, "`--no-color --no-line-number` keep a person", and its command below | `stands`: a role's own `git grep`, which the daemon does not start |
| `apps/desktop/src/daemon/branch-rename.ts`, the `log` of the reflog | `removed`: `apps/desktop/src/daemon/branch-rename.ts`, the caller's `--encoding=UTF-8` |
| `apps/desktop/src/daemon/branch-since-base.ts`, "`--no-show-signature` keeps the check of a signed commit out of the log", and the call under it | `removed`: `apps/desktop/src/daemon/branch-since-base.ts#buildCommits`, the option and its comment |
| `apps/desktop/src/daemon/build-stages.ts`, the `log` of a merge's message | `removed`: `apps/desktop/src/daemon/build-stages.ts`, the option |
| `apps/desktop/src/daemon/commit-reads.ts`, the `log` of a path's newest commit | `removed`: `apps/desktop/src/daemon/commit-reads.ts#newestCommitOf`, the option |
| `apps/desktop/src/daemon/commit-reads.ts`, "`--no-show-signature` keeps the check of a signed commit out of the log", and the call under it | `removed`: `apps/desktop/src/daemon/commit-reads.ts#lineCommitsOutside`, the option and its sentence |
| `apps/desktop/src/daemon/diff-reads.ts`, `DIFF_OPTIONS` and the prefixes of a file's hunks | `removed`: `apps/desktop/src/daemon/diff-reads.ts#DIFF_OPTIONS`, the options H1 gives |
| `apps/desktop/src/daemon/diff-text.ts`, "`diff-reads.ts` has git print with `--no-color`" | `stands`: git still prints under those options, whoever adds them |
| `apps/desktop/src/daemon/file-reads.ts`, the `diff --raw` of a folder | `removed`: `apps/desktop/src/daemon/file-reads.ts`, the options H1 gives |
| `apps/desktop/src/daemon/index-acts.ts`, the prefixes of an index act's hunks | `removed`: `apps/desktop/src/daemon/index-acts.ts`, the options H1 gives |
| `apps/desktop/src/daemon/merge-drops.ts`, `PINNED_DIFF`, the `-c` of its runner and the `--no-relative` of the listing of a merge under way | `removed`: `apps/desktop/src/daemon/merge-drops.ts#PINNED_DIFF`, the options H1 gives, and the `-c` of `#run` |
| `apps/desktop/src/daemon/merge-resolution.ts`, the `-c` of its runner | `removed`: `apps/desktop/src/daemon/merge-resolution.ts#run`, the `-c` |
| `apps/desktop/src/daemon/renamed-branch.ts`, `READ` with its comment, and the `log` of a branch's reflog | `removed`: `apps/desktop/src/daemon/renamed-branch.ts`, `--no-show-signature` and `--encoding=UTF-8`, with the words that explain them |
| `apps/desktop/src/daemon/role-signing.ts`, "`--no-show-signature` keeps a `log.showSignature` of the person's" | `rewritten`: the sentence says that the daemon's rule keeps the program from starting |
| `apps/desktop/src/daemon/role-signing.ts`, the `log --format=raw` | `removed`: `apps/desktop/src/daemon/role-signing.ts#unsignedSince`, the option |
| `apps/desktop/src/daemon/submodule-pointers.ts`, the options of `git diff` that take a value | `stands`: it is how a `diff`'s arguments are read |
| `apps/desktop/test/branch-since-base.test.ts`, "counts signed commits as it counts others", and its setting | `removed`: the case, whose reader A1's case in `apps/desktop/test/git-past-settings.test.ts` calls under the same setting |
| `apps/desktop/test/daemon-reads-build-commits.test.ts`, the exact arguments of the `log` | `rewritten` |
| `apps/desktop/test/diff-text.test.ts`, "for `git diff --no-color --no-renames -U3" | `stands`: the text it reads has that form |
| `apps/desktop/test/hand-git-cases.ts`, `inIndex` | `stands`: a git the case starts itself |
| `apps/desktop/test/hand-git-view.test.ts`, `stagedLines` | `stands`: the same |
| `apps/desktop/test/index-acts.test.ts`, the `git diff --no-color` a hunk is held against | `stands`: the same |
| `apps/desktop/test/inspection-sheet-records.test.ts`, "names a signed commit that lapsed an inspection by its hash alone", and its setting | `stands`: the result is the same |
| `apps/desktop/test/role-bundle-texts.test.ts`, the command of the skill `verify` | `stands`: it holds the role's text |
| `apps/desktop/test/role-signing.test.ts`, the settings that name a program | `stands`: no program starts, by the rule now |
| `apps/desktop/test/submodule-pointer-cases.ts`, the `show` with `-c log.showSignature=false`, and the `diff` with `--src-prefix` | `stands`: both are forms of arguments the reading of a command's name has to pass over |

### R2 How a release's settle makes its commits and its close the tag, and when a failure is tried again

*Scope* items 5 to 7 and 10 and the third row of `## Rule changes` change it.

```
git grep -nE "commit-tree|makes the commit from git's objects|git의 객체에서 만들|signed by your git|git identity in the repository's folder|makes the annotated tag|next read tries again|at the next read, and a tag|다음 읽기에서 이어지고" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/release-settle-github.ts`, "The settle's commit of `tree` (H3)", and the `commit-tree` under it | `rewritten`: made through the module of *Scope* item 5, signed where the person's git signs |
| `apps/desktop/src/daemon/release-settle-worktree.ts`, "made with the person's git identity in the repository's folder", and the `commit-tree` under it | `rewritten`: it says that this commit is unsigned and signed at the push (H2) |
| `apps/desktop/src/daemon/role-signing.ts`, `UNSIGNED_DECIDED`, "The commits Owlery itself makes are signed by your git." | `stands`: the work makes it true of the settle's commits too |
| `apps/desktop/src/daemon/shared-state.ts`, the `commit-tree` of the shared state | `stands`: *Scope* leaves it unsigned |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "a close that a failure or the daemon's end stopped goes on at the next read", and the same sentence of `docs/architecture.ko.md` | `rewritten`: a signature that failed goes on at the next try that is due (H4) |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "and the next read tries again", in the comment of the read of one release | `rewritten`: the same |
| `apps/desktop/src/daemon/daemon-release-settle.ts`, "and the next read tries again (A14)", in the comment on the settle's step | `rewritten`: the same |
| `apps/desktop/src/daemon/release-settle.ts`, "the next read tries again (A14)", over the sentence of a settle that could not start | `stands`: a call that failed for another reason than a signature |
| `apps/desktop/src/daemon/daemon-reads.ts`, "and the next read tries again" | `stands`: the making of a branch |
| `apps/desktop/src/daemon/release-close-github.ts`, "or makes the annotated tag with the message", in the comment of `tagRelease` | `rewritten`: it says what a failed signature gives |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The daemon makes the commit from git's objects", and the same sentence of `docs/architecture.ko.md` | `stands`: the commit is still made so, and the rule of `## Rule changes` stands beside it |
| `docs/roadmap.md` *Releases and the tracker*, "joins those commits once: `git commit-tree", and the same sentence of `docs/roadmap.ko.md` | `stands`: a command a person or the orchestrator runs by hand |

### R3 Which starts of git apply the daemon's rules

*Scope* item 2 adds a second rule to the starts that apply `submodule-pointers.ts`, and two starts.

```
git grep -nE "starts of git that apply it|given the option on submodules|the option every such git" -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/base-gained.ts`, "A moved submodule pointer is among them by the option every such git is given" | `stands`: the submodule rule does not change |
| `apps/desktop/src/daemon/bounded-git.ts`, "Git is given the option on submodules" | `rewritten`: it names both rules |
| `apps/desktop/src/daemon/release-close-github.ts`, "given the option on submodules that `submodule-pointers.ts` states" | `rewritten`: the same |
| `apps/desktop/src/daemon/submodule-pointers.ts`, "The starts of git that apply it are" | `rewritten`, where the two added starts apply that rule too |

### R4 Which paths a list names for a moved file, and the command that reads a merge's resolution

*Scope* item 9 and the second row of `## Rule changes` change it.

```
git grep -nE -e "remerge-diff|both of its paths|moved file (are|is) (two|given|read)|no rename paired" -- docs pr-check apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/aicd.md`, "It is the paths `git show --remerge-diff --ignore-submodules=none --format= --name-only <merge>` prints", and the same sentence of `docs/aicd.ko.md` | `rewritten` |
| `docs/aicd.md`, the rule that opens "A pane's session that resolved a merge names", "with no rename paired" | `stands`: it is still so |
| `pr-check/README.md`, "the paths `git show --remerge-diff --name-only` prints for it" | `rewritten` |
| `pr-check/lib/merge_resolution.py`, `COMMAND` | `rewritten` |
| `pr-check/lib/merge_resolution.py`, "A git older than 2.36, which does not know `--remerge-diff`" | `stands` |
| `apps/desktop/src/daemon/merge-resolution.ts`, `COMMAND` with its comment, and the comment of `mergeResolution` | `rewritten`: a moved file is both of its paths |
| `apps/desktop/src/daemon/merge-resolution.ts`, the comment of `resolutionDiff` and the call under it | `rewritten`: a text, in which a move is one, and which asks for its three lines of context itself |
| `apps/desktop/src/daemon/merge-drops.ts`, its five lines on the resolution's paths, with no rename paired | `stands`: the same answer, which its call asks for itself |
| `apps/desktop/src/daemon/chain/merge-drops-lines.ts`, the command a role is told to run | `stands`: it shows a diff's text |
| `apps/desktop/src/daemon/commit-reads.ts`, the comments of `uncommittedPaths`, `pathsBetween` and `pathsSinceFork`; `base-gained.ts`, `records-commits.ts`, `release-settle-github.ts`, `worktree-archive.ts` and `worktree-loss.ts` of that folder; and `apps/desktop/src/shared/protocol-diff.ts` | `stands`: each names both paths today |

The comments of `apps/desktop/src/daemon/commit-reads.ts#pathsOfCommits` and `#diffBetween` and of `apps/desktop/src/daemon/round-commits.ts#roundChanges` say nothing of a moved file. The build has them say it.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| `--no-show-signature` with the comment that explains it | `apps/desktop/src/daemon/branch-since-base.ts#buildCommits` | H1 |
| `--no-show-signature` | `apps/desktop/src/daemon/build-stages.ts`, the `log` of a merge's message | H1 |
| `--no-show-signature` | `apps/desktop/src/daemon/commit-reads.ts#newestCommitOf` | H1 |
| `--no-show-signature` with the sentence that explains it | `apps/desktop/src/daemon/commit-reads.ts#lineCommitsOutside` | H1 |
| `--no-show-signature` | `apps/desktop/src/daemon/role-signing.ts#unsignedSince` | H1 |
| `--encoding=UTF-8` | `apps/desktop/src/daemon/branch-rename.ts`, the `log` of the reflog | H1 |
| `--no-show-signature`, and in `READ` `--encoding=UTF-8`, with the words that explain them | `apps/desktop/src/daemon/renamed-branch.ts`, the logs of a branch's reflog | H1 |
| `-c log.showSignature=false` | `apps/desktop/src/daemon/merge-drops.ts#run` and `apps/desktop/src/daemon/merge-resolution.ts#run` | H1, which their starts of git apply |
| The options of H1 written into a diff's own list | `apps/desktop/src/daemon/diff-reads.ts#DIFF_OPTIONS`, `apps/desktop/src/daemon/merge-drops.ts#PINNED_DIFF`, and the calls of `apps/desktop/src/daemon/file-reads.ts` and `apps/desktop/src/daemon/index-acts.ts` | H1. `--no-renames` where a text is asked for, `-U3`, `-U0`, `--submodule=short` and `--diff-algorithm=myers` stay with the callers that ask for them |

## What the daemon could do beyond the issue

- **Try the signature before a settler's session starts.** The person would hear of a locked key before the session spends. It costs one throwaway commit and one more question from the signer at each settle. The work loses nothing of the session, so it is not taken.
- **Tell the person of a signature that failed while no window is open.** #2016's work brings that notification for a release's stop, and H3 gives it the stop. Nothing more is owed here.
- **Name the settings a person's git holds that Owlery reads past**, in the repository's settings. It would cost a reading of the configuration and a line in the window, and would change nothing Owlery does.

Framed 2026-12-27 by framer, before the build.
