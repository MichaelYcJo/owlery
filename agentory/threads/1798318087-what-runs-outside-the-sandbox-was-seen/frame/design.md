# Design: what runs outside the sandbox was seen (#314, #2028)

The tree as read at `060c452a292298ba4b5d8ab9c90d1ad7c67f0264`.

## Scope

A role session's commands run in the sandbox. Owlery's own process does not, and it starts four kinds of program from the worktree a crafter writes: the repository's hooks at Owlery's git, the command of `Tests reading paths`, a check's command, and a program that git's configuration names. `frame/grounding.md` F1 to F6 hold the runs that show the first three. The work stops the first two. It gives the third a checkout no session wrote wherever a setup runs in the repository's new worktrees, and elsewhere it says what the check loaded. The fourth is items 8 to 12, framed on 2026-12-30 over `63038ab54`, as the judgment on `round-1#1` in `frame/plan.md` asks: such a program goes on running, and starts where no session writes, so a file of the tree it names or loads is the main checkout's and not the stage's.

In:

1. **A git that Owlery starts in a linked worktree runs none of the repository's hooks** (#314; S1 to S9, H1). A linked worktree is where a work item and a release's settle stand, and where a role session writes. The rule is one judgment, in a module of its own, `apps/desktop/src/daemon/git-hooks.ts`, which every start of git in `apps/desktop/src/daemon` asks. `frame/grounding.md` F7 lists those starts. No caller passes the rule. The acts H1 names keep the hooks, and so does every git in the main checkout but a removal with no force, whose own `git status` runs in the linked worktree, the making of a settle's worktree, and one that takes back or puts back a branch that an unfinished act of Owlery's made or renamed.
2. **A person's Continue lets go of the record of the repositories inside a worktree once it is taken, as the chain starts or rests on the hold of its request, and not before** (#314's comment of 2026-12-25 on #927's rounds; S10 to S12). The change stands in `apps/desktop/src/daemon/planted-gitlinks-kept.ts` and in the start that asks it.
3. **The daemon no longer runs the command of `Tests reading paths`. The crafter's session runs it, under its sandbox** (S13 to S15, H2). The command is a line of the records root's `config.json` as the head holds it, so an earlier stage can write it, and the daemon ran it before any round read that head (`frame/grounding.md` F4). The issue names two programs and this is a third of the same cause.
4. **Where a setup runs in the repository's new worktrees, a check's command runs in a checkout that Owlery makes for the run from what git holds** (#2028's first way; S16, S17, S19 to S25, S28, H3 and H4). A setup runs there where the repository's `.worktreesetup` holds the approved command or the person set a command of their own, and the gate reads that from the main checkout and the daemon's state, never from the work item's worktree (S26). Making the checkout, setting it up, removing it and removing the ones an earlier daemon left are one subject, in a module of its own, `apps/desktop/src/daemon/gate-checkout.ts`. The daemon's gate (`apps/desktop/src/daemon/daemon-gate.ts`) runs each check there, the broad gate and each other check of the inspector module.
5. **This repository's own gate reads its branch from the variable of H3** (S23), in `scripts/gate-course.mjs`. In a checkout whose `HEAD` is detached it would otherwise find no work item, and run every test file at every gate (`frame/grounding.md` F12).
6. **The documents say it, in both editions** (`## Rule changes`), and the release note says what changes for a repository with hooks and for one whose suite needs what a session made (`frame/plan.md` *Operational impact*).
7. **Where no setup runs in the repository's new worktrees, the check runs in the work item's worktree, and the gate's record and the view say what it loaded there** (#2028's second way; S18, S27, S29 to S31, H5). A repository whose person installed by hand keeps a gate that passes. Which files git ignores changed while a session wrote is one subject, a read before and after each stage whose grant writes, in a module of its own, `apps/desktop/src/daemon/ignored-files.ts`.
8. **A program that git's configuration names to change a file or to sign starts in the main checkout, at every git Owlery starts in a linked worktree** (#314; S32 to S37, S39, S40, S47 and S50, H6). No list says which files such a program loads (`frame/grounding.md` F18), and no session writes the main checkout (F8). So the program is neither read nor judged: it is started in another folder, where a relative path and a module of the working folder are the main checkout's. A program that tells git which files changed is not started, since it would answer for the main checkout's files, and turning it off changes no content. The rule is one judgment, in a module of its own, `apps/desktop/src/daemon/git-programs.ts`, asked where the rule of item 1 is asked. It holds at the acts that keep the hooks too, and at the making of a worktree.
9. **A program that reaches a remote starts in the main checkout too, and so does a git that `gh` starts, with item 1's rule and item 8's** (S41 to S45, H6). With it go the ways by which git itself, or the reading of its configuration, parted from the rule: a folder that `PATH` names by a relative path, two variables of git's environment, and an include that asks for the branch.
10. **A program that merges a file starts where nothing of the tree is found, and one that needs the tree leaves a conflict** (S38, H6). It gets the files git hands it by their full paths. It does not start in the main checkout, because such a program can write the file it merges by its path, which there is the person's own file (`frame/grounding.md` F22).
11. **Staging a submodule from the window starts nothing in it** (S46), in `apps/desktop/src/daemon/index-acts.ts`.
12. **What Claude Code's own process starts before a role session's first command runs nothing of the tree** (S42, S48 and S49). The launch, in `apps/desktop/src/daemon/adapters/claude.ts`, has Claude Code read no `git status` at the session's start (`frame/grounding.md` F24). A crafter's commands are refused each file in the repository's git folder that git's configuration is read from, in `apps/desktop/src/daemon/role-grants.ts`.

Out, each with why:

- **A sandbox of Owlery's own for hooks and checks.** `frame/grounding.md` *Alternatives dropped* says why.
- **A check that GitHub runs** under `Test runner`. It runs on a checkout no session wrote already, and where the base names one, the daemon runs no broad gate.
- **The approval of `.worktreesetup`.** The checkout of item 4 runs the setup under the approval as it stands. What an approval covers is #2012's, in another work item of the release.
- **The version's move.** The release's settle carries it.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #314: "No program a stage wrote runs outside the sandbox by a commit of the daemon's before a review round, or the person, has read it" | The person's own commit, save and push from the window, made while the worktree holds a hook, or a program a hook runs, that a stage wrote. | The hooks run, the stage's among them, with the person's rights (`frame/grounding.md` F1 for the commit, F3 for the push). | The act is the person's own, and it is the git a person types in a pane, which Owlery does not bound. With the hooks off, a commit of the person's would pass the checks their repository sets for it. | A read of what each hook loads, which no read can list (F1), or a sentence in the commit bar and the push's dialog that names the stage's unread work, with its cases and shots. | deferred 2026-12-27, #2086: the act is the person's own git, whose hooks check it |
| #314: the same words | The push of a pull request's branch, where a hook of the push loads a file git ignores that a session wrote. | The hook runs it. Every tracked file was read by the rounds and the inspection by then, and a file git ignores was not (F3). | A push with no hook sends no object that a repository's push hook uploads, so a pull request of such a repository would hold files with no content. | The push made from the checkout of item 4, kept until the push, so its hooks load what its setup made. That takes the checkout's keeping, its removal after the push, and the cases of a push that fails between. | deferred 2026-12-27, #2086: a push with no hook can send a pull request whose files hold no content |
| #314's comment of 2026-12-25: "three acts of the person still have a gap between Owlery's read of nested repositories and the git that follows it" | A repository planted between Owlery's read and the git of a deletion's list, an archive's plan or a push by hand. | As at the commit read: the read and the git are two steps, and a command that plants a repository between them has its program run. | The gap is one of time between a read and a git, in three callers this work does not change. Item 1 turns no configuration of a nested repository off, since git gives no option for it. | One git option that stops the entry for each of the three, where git has one, or a read under a lock a session cannot pass. | deferred 2026-12-27, #2086: a gap of time in three callers this work does not change |
| #2028: "the broad gate then runs it outside the sandbox with the person's rights" | The `gate` of the chain command, which a pane's session runs. | The check runs in the work item's worktree, as at the commit read. | A pane's session runs as the person, outside the sandbox, so nothing in that worktree was bounded before the check. | The checkout of item 4 for the chain command, which runs in a process of its own with no daemon to remove what it left. | deferred 2026-12-27, nothing owed: a pane's session runs with the person's rights, so nothing there was bounded before |
| #2028: "what it loads from paths git ignores is made again from what git holds" | A setup whose package manager links each installed file to one store that every checkout shares, on a file system that makes no copy at a write. | A file a session wrote through such a link is the file the checkout's setup links again. On the machine read, pnpm 10.33.0 made each installed file with one link (F13), so it does not come there. | The store is the package manager's, outside the worktree and outside what Owlery makes. | A read of the installed files' link counts after the setup, and a stop where one is linked, or a store of the checkout's own. | deferred 2026-12-27, #2006: it does not come there on this machine, and the store is the package manager's |
| #314: "a hook ... runs a script of the tree" | The making of a worktree for a branch a stage wrote, as the restore of an archive makes one, where the main checkout's `post-checkout` hook runs a script of the new worktree. | The hook runs, as at the commit read: `git worktree add` runs in the main checkout, which item 1 leaves. | A hook that prepares a worktree is how some repositories install what a worktree needs, and the worktree's setup runs the tree's scripts in the same way. | The making with no hook, with the release note naming it, and the setup as the one way to prepare a worktree. | deferred 2026-12-27, #2086: the hook of the main checkout is how some repositories install what a worktree needs |
| #314: "No program a stage wrote runs outside the sandbox by a commit of the daemon's before a review round, or the person, has read it" | A push, a fetch or a listing of a remote's branches where the configuration names what stands in for the remote: `remote.<name>.receivepack` or `uploadpack` of a remote in a folder of this machine, `core.gitProxy`, or an address of the form `ext::`. | The program starts in the worktree, as at the commit read (`frame/grounding.md` F21). | No commit of Owlery's starts it. Of a remote over SSH the same setting names a program of the other machine, which a change of the working folder would break, so the rule would have to read the remote's address. | A read of each remote's address and of the settings that rewrite it, and a rule for each form, with its cases. | deferred #2086 |
| #314's comment of 2026-12-30: "every setting of git's configuration that Owlery's git reads in a worktree and that names a program" | The archive of a worktree that holds a submodule, whose own configuration names a program that is a file of the submodule, and a stage that rewrote that file. | The program runs with the person's rights at the archive's plan, as at the commit read (`frame/grounding.md` F23). | Git hands none of Owlery's settings to the git it starts inside a submodule. The archive is the person's act, as the third row's three are. | The archive's look through `apps/desktop/src/daemon/submodule-look.ts`, which reads a submodule with a configuration Owlery writes, and what the archive then says of a submodule it could not read. | deferred #2086 |
| #314: the same words | A program whose file stands in the repository's git folder at a place a crafter's commands may write, or a configuration that takes its settings from a file of a linked worktree by its full path. | The program, or what the file names, runs as the stage left it. | No file of the main checkout stands for either. No installer read or run for this frame writes one there. | A refusal of every place of the git folder but those git itself writes, which would also refuse what a tool keeps there, as a store of large files. | deferred #2086 |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A stage's record is committed | Given a repository whose hooks folder stands in the tree, and a stage that rewrote a hook there and committed nothing of it. When Owlery commits the stage's record. Then the commit stands and no hook ran. The same holds where an untouched hook of the git folder runs a tracked script the stage rewrote, where it runs a program below a folder git ignores, and where the configuration names the hook and its command is a script the stage rewrote. | A case for each of the four, on a linked worktree, red without item 1 (F1 ran each). |
| S2 A read | Given the same repository and a hook for the change of the index. When Owlery reads the worktree's changes, or writes a turn's snapshot. Then no hook ran. | A case for a diff against the worktree and one for the snapshot, red without item 1 (F2). |
| S3 The merge of the base | When Owlery merges the base into the work item's branch, or takes that merge back. Then no hook ran. | A case, red without item 1 (F2). |
| S4 A settle's worktree | When Owlery stages and commits what a settler's session wrote in the settle's worktree. Then no hook ran. | A case on a settle's worktree. |
| S5 The person's own acts | When a person commits, or saves a file with its commit, or pushes, from the window, or Owlery pushes a pull request's branch. Then the repository's hooks run, as H1 states. When a person stages or unstages from the window, none runs. | A case for each of the four that a hook's mark stands after it, and one for the index act. |
| S6 The main checkout | When Owlery makes a worktree, or commits in the main checkout. Then the repository's hooks run. | The cases that stand for both, unchanged. |
| S7 A hook that refused or changed Owlery's commit | Given a hook that refuses a commit by its subject, or adds a line to its message. When Owlery commits a record in a work item's worktree. Then the commit stands with the message Owlery wrote. | A case for each (F1's last two runs). |
| S8 The hooks' names cannot be read | Given a repository whose configuration git cannot read. When Owlery starts a git in its linked worktree. Then no git starts, and the caller gets git's words, as from a git that failed. | A case with a configuration that does not parse. |
| S9 The cost of the rule | When Owlery reads one worktree many times while its repository's configuration files stay as they are. Then the rule starts no git for the second read or a later one. | A case that counts the gits started. |
| S10 Continue, and the start is refused | Given a chain that stopped over a repository a stage planted. When the person continues the chain and the start is refused for another reason, such as a change they have not committed. Then the record stands, the stop stands, and each git of Owlery's that can enter a repository there is still held. Its sentence says the ways on: the chain's stop first; the git runs again once what the stop names is deleted or put back; a person who keeps it commits in a terminal the change that keeps the chain from starting. Where Owlery could not read which repositories stand there, the sentence says why and names the stop and the commit in a terminal. | A case, red without item 2, and one that holds both sentences by their text. `at the base:` the chain stops over the planted repository; the person continues; the start is refused over a change no commit holds. `node --experimental-transform-types test_tmp_probe3.mjs` (F5) gave, after the person's word alone, a hold that answers null and the planted program run by the next `git status` that enters submodules. So the row states the new result. |
| S11 Continue, and the chain starts | When the person continues and the chain is stored as running, or is stored at rest because its request alone holds it, from which Owlery starts it by itself. Then the record is let go. | The cases that stand for the person's word, moved to the start. |
| S12 Continue over a merge under way | Given the same stop, and a merge that the stopped stage left under way. When the person continues. Then the start takes no merge back and is refused over it, as at the commit read, and the merge, the stop and the record stand. | A case. |
| S13 A command a stage wrote | Given a head whose `config.json` names a command in `Tests reading paths` that a stage wrote. When the chain starts a crafter's stage, a build, a fix pass, a pass of line comments or the pass on a failed check. Then the daemon starts no program of the worktree for the prompt. | A case, red without item 3 (F4). |
| S14 The prompt | Then the prompt holds what H2 states. Where the key is absent, it says so. Where the key does not read, it says why. | Cases on the prompt's lines. |
| S15 The chain command | When a pane's session asks the chain command for a crafter's prompt. Then it prints the same block, and runs no listing. | A case. |
| S16 A file git ignores | Given a repository in whose new worktrees a setup runs, which installs a dependency below `node_modules`, and a stage that rewrote a file of it. When the daemon runs the broad gate. Then the suite loads the file the checkout's setup made, and nothing the stage wrote at a path git ignores. | A case with a setup that writes the folder, red without item 4 (F6). |
| S17 What the checkout holds | Then the checkout stands at the head commit the run is recorded on, holds the paths `.worktreeinclude` names and the person's own files to copy, as the main checkout holds them, and has run the setup a new worktree of the repository runs: the approved command of `.worktreesetup`, the person's own command, or both, in the order a new worktree runs them. | A case for each. |
| S18 No setup runs | Given a repository that names no setup, or whose `.worktreesetup` does not hold the approved command, and whose person set none of their own. When the gate is owed. Then each check runs in the work item's worktree, and a run that passes is recorded with the paragraph of H5. The chain does not stop over the setup. | A case for a repository with no setup and one for a command that is not approved, each with a dependency the person installed in the worktree, whose check passes. |
| S19 A setup that fails | When the setup exits with another code than 0, or runs past its bound, or the checkout cannot be made. Then no check runs, the chain stops with what failed, the checkout is removed, and no failure record is written and no pass starts. | A case for each. |
| S20 The end of a run | When a check's run ends, passed, failed, stopped or at its limit. Then the checkout is removed before the chain's next step. When the daemon ends during a run, the next daemon removes the checkout, which it knows by H4's reason alone, so it takes no folder a person made. | A case for each end, and one for a folder with H4's name and no such reason. |
| S21 A check that changes a tracked file | When a check's command leaves a change in the checkout outside the work item's directory. Then the run is not recorded and the chain stops, with the sentence a change left in the worktree has at the commit read. | A case. |
| S22 The record | When a run passes. Then its run block is committed in the work item's worktree, on the work item's branch, as at the commit read. | The cases that stand for the record. |
| S23 The variables | Then the command runs with what H3 states. With it, this repository's gate takes the course of the work item whose branch H3 names. | A case on the daemon's run, and one on `scripts/gate-course.mjs` with a detached `HEAD`. |
| S24 Two runs at once | When the gates of two work items of one repository run at once. Then each has a checkout of its own. | A case. |
| S25 A check on GitHub | Given a base that names a check in `Test runner`. Then Owlery makes no checkout for the broad gate. | A case. |
| S26 Who decides where the check runs | Given a repository in whose new worktrees a setup runs, and a stage that rewrote or removed `.worktreesetup` in its worktree. When the gate is owed. Then the check runs in a checkout, set up by the command the main checkout holds. | A case, with the stage's file changed both ways. |
| S27 What the record names | Given S18's repository, and stages that wrote below folders git ignores. Then the paragraph and the decision of H5 name each top folder with the count of its files that are new, changed or gone since a stage whose grant writes began, and each file by its path where a folder has five or fewer. A file rewritten at its old size with its old modification time is counted. A file a person or another program wrote while a stage ran is counted too, and the text names no writer. | A case with a build's output of many files beside one rewritten dependency file, and one with the time put back. |
| S28 A failure in a checkout | When a check that ran in a checkout fails. Then the sentence of the failure, and the prompt of the pass on it, say that the check ran in a fresh checkout that holds what the setup made and nothing a session built. | A case on both texts. |
| S29 Nothing changed | Given S18's repository and no file git ignores changed while a stage wrote. Then the paragraph says where the check ran and that no such file changed, and no decision is written. | A case. |
| S30 A read that failed, or was cut | When a read before or after a stage fails, or the daemon ends during a stage. Then the read before the stage stands in the run folder, and the next daemon reads against it. Where no read stands, the paragraph and the decision say that the files were not read. | A case for each. |
| S31 A work item an older build ran | Given a work item whose earlier stages ran under a daemon that kept no such read. Then the paragraph and the decision say that the files were not read for those stages. | A case. |
| S32 A program that is a file of the tree | Given a repository whose configuration names, by a relative path, a script that changes a file as git stores it, one that changes it as git writes it out and one that signs, and a stage that rewrote each script. When Owlery commits a record, reads the worktree's changes, writes a turn's snapshot, stages a path, or merges the base. Then the main checkout's scripts ran and none of the stage's, and the content and the signature are what the main checkout's scripts give. | A case for each act, red without item 8 (`frame/grounding.md` F19 ran each as at the commit read). |
| S33 A program that loads a file of the tree | Given a configuration that names `python3 -m <module>` for a filter, and a stage that wrote a file of that module's name at the worktree's top. When git runs the filter at one of Owlery's acts. Then the stage's file is not loaded. | A case, red without item 8 (F20). |
| S34 A full path into a worktree | Given a configuration that names a program by a full path into a linked worktree of the repository, this work item's or another's, as an installer run there writes it. When git runs it at one of Owlery's acts. Then the main checkout's file at the same place runs. | A case for a path into the worktree itself and one into another, each also with a space and a quote in both folders' paths. |
| S35 A program the main checkout does not hold | Given a filter whose script stands in the worktree alone. When Owlery's git needs it. Then git fails and the caller gets git's words, also where the configuration does not mark the filter `required`, so no content the filter was to change is staged or committed as it stood. The failure fails each git that stores, stages or writes a file. A list is read again with the failure passed over, unless the configuration marks the filter `required` or names a `process` whose program is not found, the filter still starting in the main checkout, and the Changes tab says so. A merge of the base begins only once each filter has written one of the files the merge brings, so one that cannot leaves no half-written worktree. A program that signs and is not there fails the commit with git's words, as one that refuses does at the commit read. | A case for a filter that is not marked `required`, whose stage from the window is refused with nothing staged, and one for a filter that names one direction alone, which works. |
| S36 A program outside the tree | Given a filter, a signing program or a credential helper that is found through `PATH` or by a full path outside the repository, as the store of large files and the system's keychain helper are. Then the content, the signature and the reach to the remote are as at the commit read, but for a filter that reads a file of the repository, such as its settings, which reads the main checkout's. `git-annex` and `git-lfs`, named alone, by a full path, in quotes too, or below `~` or `$HOME`, with only names, options and `%f` after them, start in the worktree, since they ask the disk for the file by its name. The two load no program from their folder, and a version manager's shim does, so such a program starts only where its path, links followed, ends in its own name and stands in no folder named `shims`. A command that names one of them in any other way does not run, nor does one that leads to a shim: it fails and says how to write it, and a list passes over that stop whatever `required` says. Any other filter that asks by the name gets the main checkout's file. A repository whose configuration names no program gets no setting more than item 1 gives it. | Cases with a stand-in for each on `PATH`; `frame/grounding.md` F20 ran a store of large files. |
| S37 A program that tells which files changed | Given `core.fsmonitor` with a command. When Owlery starts a git in a linked worktree. Then the command does not start and git gives the same changes. Where the setting is `true`, git's own monitor stays as the person set it. | A case for each, red without item 8. |
| S38 A program that merges a file | Given a file that both sides changed and a merge program the configuration names. When Owlery merges the base, or tests a merge. Then a program that reads only the files git hands it merges as at the commit read, as `true` does. One that is a file of the tree, or needs one, does not start from it: the path is left in conflict and the merge goes the way a conflict goes. A program that ends with 0 and leaves one side or an empty file is not believed where it warned, or where its command names a file or a folder of the tree, but where git's own merge is clean and gives the same. One installed outside the tree that needs a file of it, finds none and says nothing is taken at its word. Both sides' text is marked in the file where they clash; where git's own merge finds no clash, the file holds that merge unmarked and stays in conflict; a file that is no text stays as the branch holds it. In each case no file of the main checkout changed, and the worktree holds no file of the rule's own afterwards, also where the merge was ended at its limit. | A case for each, one with the worktree's path holding a space and a quote, and one for a program that writes the file by its path. |
| S39 The making of a worktree | When Owlery makes a worktree, at a creation, at a restore or for a settle. Then a filter that writes its files out starts in the main checkout, but for a filter that an include names for the new worktree alone, until phase 8. The hooks stay as H1 states. | A case at a restore whose branch holds the stage's script, red without item 8. |
| S40 Git's own cleaning | Given `gc.recentObjectsHook`, which git starts when it cleans the repository by itself after a commit. When Owlery's git runs in a linked worktree. Then it starts no such cleaning. A repository that does not name the setting is cleaned as before. | A case for each, red without item 8 (F21). |
| S41 The reach to a remote | Given a repository whose configuration names, by a relative path, the command that reaches a remote over SSH, a credential helper, the program that asks for a password, or the one that lists another repository's refs. When Owlery pushes, or reads the remote's branch, from a linked worktree. Then the main checkout's program ran. An address with a port is reached as before. A helper that a setting for one address names still answers for that address alone. | A case for each on the push of the window, the push of a pull request's branch and the read of the remote's branch, red without item 9. |
| S42 A relative folder in `PATH` | Given a login shell whose `PATH` names `./bin`, and a stage that wrote a `git` there. When Owlery starts git or `gh` in the worktree, or starts a role session. Then the stage's file does not start: a relative folder of `PATH` is the main checkout's there. | A case for git, one for `gh` and one on the launch's environment, red without items 9 and 12 (F25). |
| S43 A git that `gh` starts | When Owlery calls `gh` in a linked worktree. Then each git that `gh` starts runs none of the repository's hooks, and starts a program as H6 states. | A case with a stand-in `gh` that runs a `git status`. |
| S44 Two variables of git's environment | Given `GIT_CONFIG` or `GIT_CONFIG_PARAMETERS` in the environment Owlery's background process was started with. When it starts a git in a linked worktree. Then neither variable reaches git, so the hooks stay off and the programs start as H6 states. | A case for each, red without item 9. |
| S45 An include that asks for the branch | Given a configuration with an include on `onbranch:`, and a `HEAD` on a branch whose ref names another ref. When the ref it names changes. Then the hooks and the programs of the next git are read from the configuration git reads. | A case, red without item 9. |
| S46 A submodule staged from the window | Given a submodule whose own configuration names a program and a hook, and whose commit moved, and one that went back to the index's commit since Owlery read it, since only that one makes `git add` start anything in it. When the person stages it from the window. Then the index holds the commit the submodule stands at, and nothing ran in the submodule. | A case, red without item 11 (F23). |
| S47 A program that shows a file as text | Given `diff.<driver>.textconv` for a file. When the daemon reads which commit wrote a line. Then the program does not start. | A case, red without item 8 (F21). |
| S48 A file the configuration includes | Given a configuration that includes a file of the repository's git folder, whether or not the file stands. When a crafter's command writes it. Then the write is refused. | A case on the places the launch refuses. |
| S49 The start of a role session | Given a filter that the person's own configuration names, whose program is a file of the tree. When a role session starts. Then no git that Claude Code's own process starts before the first command runs the program outside the sandbox. | A case on the launch's settings, and the run on the real path of phase 10 (F24). |
| S50 The person's own acts | When a person commits, saves a file with its commit, or pushes from the window. Then the repository's hooks run as S5 states, and a program of H6 starts as at any other git. | A case for the commit with a hook and a signing program that both leave a mark. |

## User flow

The work changes no flow a user follows: no screen, press or dialog changes. What changes is which programs Owlery starts and in which folder, and the decision of H5 is one more line among the decisions the view already shows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **Which git runs the repository's hooks.** A git Owlery starts in a linked worktree runs with the hooks of the hooks folder off and each hook the configuration names off, as `apps/desktop/src/daemon/worktree-git.ts` turns them off for what Owlery takes back. Four acts in a linked worktree keep them: the commit a person makes from the window, the commit of a person's save, the push a person makes from the window, and the push of a pull request's branch, which the pull request stage makes, and `apps/desktop/src/daemon/pull-request-send.ts#sendMarks` with a person's later marks. A git in a main checkout runs as at the commit read, but for two that enter a linked worktree by themselves: a removal with no force and the making of a settle's worktree run with the hooks off. One that takes back or puts back a branch that an unfinished act of Owlery's made or renamed runs none either, as at the commit read. The making of a work item's worktree keeps them. | The callers of each start of git, phase 4 for the making of its checkout, and a person whose repository has hooks, through the documents and the release note. |
| H2 | **The crafter's prompt on test files.** In place of the files a listing gave, the block names the command line of `Tests reading paths` as the head's `config.json` holds it, the paths changed that it is run with, and that the session runs it. | The crafter's session, and `apps/desktop/role-bundle/agents/crafter.md` where it says what the prompt names. |
| H3 | **What a check's command runs with.** Its working folder is the top of the checkout, whose `HEAD` is detached at the head commit, or the top of the work item's worktree where no setup runs in the repository's new worktrees. In both it gets the variables it gets at the commit read, and `OWLERY_GATE_BRANCH`, the short name of the work item's branch. | A repository's check command, and `scripts/gate-course.mjs` in phase 5. |
| H4 | **How a gate's checkout is known.** It is a worktree of the repository in Owlery's folder of worktrees, beside the work items' worktrees, named `.owlery-gate-` and eight hexadecimal digits, locked with the reason `owlery gate checkout`. | Phase 5, the removal of the ones a daemon left, and a person who reads `git worktree list`. |
| H5 | **What a run in the work item's worktree says.** A run that passes there carries, directly above its run block in `trail/gate.md`, a paragraph that opens `This check ran in the work item's worktree`. It says that the check loaded what stands there where git ignores it, names what S27 states, and says that a setup command for the repository's new worktrees makes the gate run in a checkout of its own. Where S27 names a file, the work item's record of decisions gets one decision of the kind `local` with the same text and no `heavy:` line, so the view shows it and no merge waits for it. A run that fails there says where it ran in the sentence of its failure. | The inspector, which reads `trail/gate.md`; the person, in the work item's view; phase 6's cases; and each reader of `trail/gate.md`'s paragraphs. |
| H6 | **Where a program that git starts by its configuration runs, at a git Owlery starts in a linked worktree, in a repository inside one, or for the making of one.** The main checkout is the one that shares the linked worktree's repository; where the git directory names none, it is the added repository whose git directory it is; where Owlery cannot tell it, as in the chain command's process, which keeps none, the program starts in `/`. In the main checkout start: `filter.<driver>.clean`, `smudge` and `process`, whose failure fails each git that stores, stages or writes a file whether or not `filter.<driver>.required` is set, while a list is read again with the failure passed over, but for `git-annex` and `git-lfs`, which start or are refused as S36 says; `gpg.program`, `gpg.<format>.program` and `gpg.ssh.defaultKeyCommand`; `core.sshCommand`, `credential.helper` and `credential.<address>.helper` in the order the configuration gives them, `core.askPass` and `core.alternateRefsCommand`; and what `GIT_SSH_COMMAND`, `GIT_SSH`, `GIT_ASKPASS` and `SSH_ASKPASS` of the environment name. `merge.<driver>.driver` starts in `/`, with git's temporary files by their full paths; the file gets git's own merge of the text and the path stays in conflict where the program failed without marking the file, crashed or removed it, and where it ended with 0, left one side unchanged or an empty file, and wrote to its error output or was named with a file or a folder of the tree, unless git's own merge is clean and gives the same bytes. Not started: a command of `core.fsmonitor`; the cleaning git starts by itself where `gc.recentObjectsHook` is set; `diff.external`, `diff.<driver>.command` and `diff.<driver>.textconv`. A command that names a linked worktree of the repository by its full path names the main checkout in its place, and a relative folder of `PATH` is the main checkout's. Each program keeps its arguments, its input and the variables git gives it. An empty setting stays empty. | The callers of each start of git, phases 8 to 10, the making of phase 4's checkout, and a person whose repository names such a program, through the documents and the release note. |

## Rule changes

| Rule | Document |
|---|---|
| Owlery's git in a worktree a role session writes runs none of the repository's hooks; a check runs in a checkout made from what git holds where a setup runs in the repository's new worktrees, and elsewhere in the work item's worktree, with what it loaded there said in its record and in the view; the crafter's session runs the listing; what a hook, a check and a setup still run that no party read. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Agent adapters* |
| A file of a hooks folder is not named among the files another program runs, and why that holds once Owlery's commits run no hook. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Agent adapters* |
| The gate's checkout gets the included paths, the person's files to copy and the setup that a new worktree gets, and whether a setup runs is read from the main checkout and the daemon's state. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *State lives in three places* |
| The commit of a person's word runs no hook. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Records are committed to the repository* |
| The commit of a stage's record and of a judgment of the route, and the merge of the base, run no hook; the gate runs in its checkout or in the worktree, with what it is given, what its record and its failure say of where it ran, and when the checkout goes; the crafter's prompt names the listing's command. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges* |
| The crafter's session runs the listing, and the gate's later runs read the branch Owlery names. | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| Who runs the command of `Tests reading paths`. | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The root and its configuration* |
| Which hooks git runs is the person's to set where Owlery's git runs any. | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The three states, as Owlery reads them* |
| What the view says of a branch git was ended before it finished making, and that a creation from an issue is taken back where its commit fails. Neither names a hook as the cause, since none runs there. | `docs/product.md` and `docs/product.ko.md`, the heading *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* |
| A program that git's configuration names starts in the main checkout at Owlery's git in a worktree, one that merges starts where nothing of the tree is found, and one that tells which files changed does not start; why that needs no list of files; what no such rule reaches. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Agent adapters* |
| A crafter's commands are refused each file of the git folder that git's configuration is read from. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Agent adapters* |
| A role's launch has Claude Code read no `git status` at the session's start, and no folder that `PATH` names relatively is the worktree's. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Role sessions run detached from the user's environment* |
| Staging a submodule from the window enters it no more. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Agent adapters* |
| A program that watches the files for changes is started by no git of Owlery's in a worktree. | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Records are committed to the repository* |
| Which program git signs with and how it reaches a remote stay the person's to set, and where the program starts is Owlery's in a worktree. | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The three states, as Owlery reads them* |

## Statements of a rewritten fact

A quoted text is the words the search printed of the statement. The Korean edition states each rule under the same heading, and the rows of `## Rule changes` name both editions.

### R1 Owlery's git in a work item's worktree runs the repository's hooks

Item 1 and H1 change it.

```
git grep -n -o -E "[^.]{0,70}(runs the repository's hooks|repository's hooks|repository's own push hooks|hook that refuses|a hook refuses|a hook refused|hook the repository keeps|hook's refusal|hook's output|hook of the commit|hook of any commit)[^.]{0,30}" -- 'docs/*.md' apps/desktop/src apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Agent adapters*, "its commit in the worktree runs the repository's hooks" | rewritten |
| `docs/architecture.md`, *Agent adapters*, "A hook the repository keeps in its tree can run before" | rewritten |
| `docs/architecture.md`, *Records are committed to the repository*, "Git runs the repository's hooks and its signing in a process" | rewritten |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "A commit runs the repository's hooks, which can take minutes" | rewritten |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "Where git or a hook refuses the commit" | rewritten |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "or a hook that refuses it, leaves the judgment" | rewritten |
| `docs/architecture.md`, *Overall layout*, "where it was ended or a hook refused, is taken away again" | stands: the making of a worktree runs in the main checkout |
| `docs/architecture.md`, *Records are committed to the repository*, "The commit holds those files alone, runs the repository's hooks", "It changes no other line, runs the repository's hooks", "holds it alone, runs the repository's hooks", "runs the repository's hooks and is not pushed; a file git", "under the person's git identity and the repository's hooks" | stands: each is a commit in a main checkout; the last is rewritten where the checkout it commits in is a settle's worktree |
| `docs/aicd.md`, *Where a workflow is stored, and how one is shared*, "holds those paths alone, runs the repository's hooks" | stands: a commit in the main checkout |
| `docs/product.md`, *File explorer and editor*, "with their own git identity and the repository's hooks, and pushes" and "their git identity and the repository's hooks, and no trailer" | stands: the person's own commit and save, which H1 keeps |
| `docs/design.md`, "it writes a `pre-commit` hook that refuses only a commit holding that" | rewritten: the scene makes the commit of the word fail by another program git runs at a commit, and the build writes the sentence where it changes the scene |
| `docs/roadmap.md`, "or a hook refused, are committed at the chain's" | stands: the row of a released version |
| `apps/desktop/src/daemon/worktree-stands.ts`, "with the person's identity and the repository's hooks" and "a hook's output among them" | rewritten |
| `apps/desktop/src/daemon/stage-commit.ts`, "a hook's refusal among them" and "A hook of the commit could enter a repository" | rewritten |
| `apps/desktop/src/daemon/stage-commit-kept.ts`, "stage's commit runs the repository's hooks, which can take minutes" | rewritten |
| `apps/desktop/src/daemon/take-base.ts`, "repository's hooks, under `bounds`" and "as one a hook refused" | rewritten |
| `apps/desktop/src/daemon/bounded-git.ts`, "and a hook of any commit may" | rewritten |
| `apps/desktop/src/daemon/left-git.ts`, "commit of Owlery's runs the repository's hooks in a process group" | rewritten |
| `apps/desktop/src/daemon/cut-stage-files.ts`, "or git or a hook refused the commit" and "A commit git or a hook refuses is logged"; `apps/desktop/src/daemon/daemon-chain-stage.ts`, "A commit git or a hook refuses is logged"; `apps/desktop/src/daemon/route-left.ts`, "because git or a hook refused it" | rewritten |
| `apps/desktop/src/daemon/decision-carry-checkout.ts`, "the person's git identity and the repository's hooks" and "hook's output among git's words" | rewritten where the folder it commits in is a linked worktree, and stands for a main checkout |
| `apps/desktop/src/daemon/worktree-git.ts`, "The environment of a git that runs none of the repository's hooks" | stands: it is how H1 turns them off |
| `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/hand-push.ts`, "with the repository's own push hooks"; `apps/desktop/src/daemon/hand-save.ts`, "with their identity, the repository's hooks"; `apps/desktop/src/shared/protocol.ts`, "by `git commit -m`, with the person's git identity and the repository's hooks" and "that one path with `message`, with the person's git identity and the repository's hooks" | stands: the acts H1 keeps |
| `apps/desktop/src/daemon/daemon-adoptions.ts`, `apps/desktop/src/daemon/records-migration.ts`, `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/settle-removal.ts`, `apps/desktop/src/renderer/view/adoptions.ts`, and `apps/desktop/src/shared/protocol.ts` "the main checkout stands on, with the person's git identity and the repository's hooks" and "the person's git identity and the repository's hooks, and pushes nothing" | stands: each is a commit in a main checkout |

### R2 The daemon runs the command of `Tests reading paths`

Item 3 and H2 change it.

```
git grep -n -E "Tests reading paths|runListing|LISTING_LIMIT_MS" -- 'docs/*.md' apps/desktop/src apps/desktop/role-bundle scripts CLAUDE.md agentory/config.json
```

| Statement | The build |
|---|---|
| `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, "A crafter's prompt, for a phase's build and for a fix pass, names each heavy command" | rewritten |
| `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, "The test files that read given paths are what" | rewritten |
| `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, "The broad gate runs the documents' leg first" | stands: the gate's own script runs the listing, in the gate's run |
| `docs/aicd.md` and `docs/aicd.ko.md`, *The root and its configuration*, "holds one key per item" | rewritten |
| `apps/desktop/src/daemon/gate.ts`, the head comment "The command of `Tests reading paths` that lists the test", `LISTING_LIMIT_MS` and `runListing` with their comments | removed, `apps/desktop/src/daemon/gate.ts#runListing` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, the import of `runListing` and "What a crafter's stage runs the command of `Tests reading paths` with" | removed, `apps/desktop/src/daemon/daemon-chain-stage.ts#listing` |
| `apps/desktop/src/daemon/chain-command-stages.ts`, the import of `runListing` and "What `owed` runs the command of `Tests reading paths` with" | removed, `apps/desktop/src/daemon/chain-command-stages.ts#listsHere` |
| `apps/desktop/src/daemon/build-stages.ts`, "reading paths` with (`gate.ts#runListing`)" and "and, where `Tests reading paths` names a" | rewritten |
| `apps/desktop/src/daemon/chain/prompts.ts`, "command of `Tests reading paths` lists for the paths changed" and "`Tests reading paths` listed them, or why none are listed" | rewritten |
| `apps/desktop/src/daemon/merge-pass-stages.ts`, "Read what each side's records say its work means" | stands: the line tells a session to run the command itself |
| `apps/desktop/src/daemon/records-place.ts`, `TESTS_READING_KEY` and "The command line of `Tests reading paths`" | stands: the key is read as before |
| `agentory/config.json`, "Tests reading paths" | stands: the key and its command stay |
| `scripts/gate-course.mjs`, "Otherwise the files are each file the listing" and "The listing's own readers and folders" | stands: the gate's script runs the listing itself |

### R3 A check's command runs in the work item's worktree

Item 4, H3 and H4 change it.

```
git grep -n -E "in the work item's worktree with no terminal|cwd: worktree" -- 'docs/*.md' apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/gate.ts apps/desktop/src/daemon/gate-folder.ts apps/desktop/src/daemon/stage-records.ts
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, "The daemon runs it in the work item's worktree with no terminal" | rewritten |
| `apps/desktop/src/daemon/daemon-gate.ts`, the start of the check's command with `cwd: worktree` | rewritten |

### R4 A person's word lets go of the record of planted repositories before the start is known

Item 2 changes it.

```
git grep -n -E "whyStartStops|starts by a person's word alone" -- 'docs/*.md' apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/planted-gitlinks-kept.ts`, "read named starts by a person's word alone, which lets go of the record" | rewritten |
| `apps/desktop/src/daemon/planted-gitlinks-kept.ts`, the unit `whyStartStops` | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "left is read for one (`planted-gitlinks-kept.ts#whyStartStops`)" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, the call of `whyStartStops` in the start | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, the import of `whyStartStops` | stands, where the build keeps the unit's name |

The search does not print two statements that state the fact in other words, and the build rewrites both: the head comment of `apps/desktop/src/daemon/planted-gitlinks-kept.ts`, "or until the person starts the chain again after", and `docs/architecture.md` with `docs/architecture.ko.md`, *Agent adapters*, "or keeps either by continuing the chain", under the first row of `## Rule changes`.

### R5 A program that git's configuration names runs in the worktree as the stage left it

Items 8 to 10 and H6 change it. The search ran at `63038ab54`.

```
git grep -n -o -E "[^.]{0,60}(programs that git's configuration names|does not reach a git that|file system monitor|which signing program it runs|watches the files for changes|what that command can run is|whether and with what it signs|filter among it, but for|with the person's git settings as they)[^.]{0,40}" -- 'docs/*.md' apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Agent adapters*, "The rule does not reach a git that `gh` starts", "Nor does it reach the programs that git's configuration names to sign a commit" and the two sentences after it | rewritten |
| `docs/architecture.md`, *Agent adapters*, "ur acts that the rule on hooks below names, and it runs the programs that git's configuration names to sign, to filter, to merge, to watch" | rewritten |
| `docs/architecture.md`, *Agent adapters*, "'s own commits on a work item's branch outside the sandbox, with the person's git settings as they are" | stands: the settings that say whether git signs are followed, and the program's folder is the rule's to say |
| `docs/architecture.md`, *Agent adapters*, "names a filter whose command only the configuration gives; what that command can run is in the rule on hooks above" | stands, where the build writes the rule on programs into the rule on hooks, and is rewritten where it writes a rule of its own |
| `docs/architecture.md`, *Overall layout*, "ry git the daemon starts that can run a hook, a filter or a file system monitor" | stands: git's own monitor and a git in the main checkout can start one |
| `docs/architecture.md`, *Records are committed to the repository*, "a program that signs the commit, a filter, a program that watches the files for changes" | rewritten |
| `docs/aicd.md`, *The three states, as Owlery reads them*, "whether and with what it signs, whose name a commit carries and how git reaches a remote" | rewritten |
| `apps/desktop/src/daemon/bounded-git.ts`, "filter, a merge driver or a file system monitor" | stands, as the sentence of *Overall layout* does |
| `apps/desktop/src/daemon/git-past-settings.ts`, "as a change of a file, how it merges, which signing program it runs, which" | stands for the program, and the sentence before it on what a `blame` is told is rewritten |

The search does not print the opening comment of `apps/desktop/src/daemon/git-hooks.ts`, whose list of the acts and the starts the build brings up to the rule.

### R6 What Claude Code is told at a role's launch

Item 12 changes it. The search ran at `63038ab54`.

```
git grep -n -E "disableAllHooks|includeGitInstructions" -- 'docs/*.md' apps/desktop/src apps/desktop/role-bundle
git grep -n -o -E "Refused are a[^;]{0,120}|the places in both that decide what git runs" -- docs/architecture.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/adapters/claude.ts`, "JSON.stringify({ disableAllHooks: true, autoMemoryEnabled: false," | rewritten |
| `docs/architecture.md` and `docs/architecture.ko.md`, *Role sessions run detached from the user's environment*, the row "Other hooks" | stands: it names the option for hooks alone, and the build adds a row for the new one |
| `docs/architecture.md` and `docs/architecture.ko.md`, *Reading usage limits*, the rule that opens "A Claude Code pane hands the daemon the limit values" | stands: it is a pane's |
| `docs/architecture.md`, *Agent adapters*, "Refused are a `.git` entry at any depth of the worktree" | rewritten |
| `docs/architecture.md`, *Agent adapters*, "the places in both that decide what git runs" | stands: it lists none of them |

### R7 A submodule staged from the window is entered

Item 11 changes it. The search ran at `63038ab54`.

```
git grep -n -E "git add. of a submodule|commands that enter a submodule|whole file is staged with" -- 'docs/*.md' apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md`, *Agent adapters*, "and so do a `git add` of a submodule and a merge of the base" | rewritten |
| `apps/desktop/src/daemon/submodule-pointers.ts`, "commands that enter a submodule and take no such option: `add` of a" | stands: git's command does, and the act no longer asks it |
| `apps/desktop/src/daemon/index-acts.ts`, "whole file is staged with `git add` and unstaged with `git reset`" | rewritten |

## What the daemon could do beyond the issue

- **Say that a program git's configuration names is a file of the repository.** The daemon reads the configuration, so the view could tell a person that such a program runs as the main checkout holds it, before a change of the program surprises them. It costs a guess at which words of a command are files, a sentence in the view, its cases and its shots. Not taken: a guess is what items 8 to 10 avoid, and the release note says it once.
- **Try each such program once at a repository's connection.** A filter whose program is missing would be named there and not at the first act that needs it. It costs a run of each program with a made input and the cases of one that hangs or asks a person. Not taken.

- **Set the gate's checkout up while the rounds still run.** The daemon knows the order of the chain, so the checkout could stand ready when the rounds settle. It costs a second turn on the machine beside a round, and a checkout made again at each fix pass. Not taken: the time one setup adds is not measured yet (`frame/questions.md` Q2).
- **Keep one checkout for a work item between its gates.** It would save a setup at each later run. It costs disk for each open work item and a rule for when a kept checkout is stale. Not taken, for the same reason.
- **Say at a repository's connection that its hooks do not run at Owlery's own commits.** The daemon reads the repository's configuration there. It costs a sentence in the connection's dialog, with its cases and shots. Not taken: the release note says it once.

## Removes

The first four rows are phase 3's and leave the tree with its pull request. The pull request of phases 1 and 2 removes what the last row names. Phases 7 to 10 take nothing out of the tree: each adds what a start of git or a launch is told, and no unit loses its caller.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The run of the listing by the daemon | `apps/desktop/src/daemon/gate.ts#runListing` | The crafter's session runs the command (H2), so no caller is left. `LISTING_LIMIT_MS` goes with it. |
| The daemon chain's hand-over of that run | `apps/desktop/src/daemon/daemon-chain-stage.ts#listing` | The same. |
| The chain command's hand-over of that run | `apps/desktop/src/daemon/chain-command-stages.ts#listsHere` | The same. |
| The cases of the listing's run, its limit and its end at the daemon's close | `apps/desktop/test/gate.test.ts` and `apps/desktop/test/build-stages.test.ts`, the cases that call `runListing`, and each case that hands a listing to a crafter's prompt | They held that a listing ends at its limit and at a close, and that a failed listing names no file. No listing runs in the daemon, so nothing is left to hold; S13 to S15 hold what the prompt says. |
| The cases in which a hook refuses, holds or changes a commit or a merge of Owlery's in a linked worktree | `apps/desktop/test/`, among the files that name a hook of a commit or a merge, or `hooksPath` (`frame/grounding.md` F14 holds the search) | Each held what Owlery does when a program git starts at its commit refuses or does not end: the record stays written, the chain's next start commits it, and the group is ended at the limit. That behaviour stays, and each case holds it with another program git starts at a commit that H1 leaves, such as a signing program. A case whose only fact is that a hook ran at such a commit is removed, and S1, S3 and S7 hold the new fact. |

Framed 2026-12-27 by framer, before the build.
