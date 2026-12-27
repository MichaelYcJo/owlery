# Design: a submodule's files are seen

The tree as read at `060c452a292298ba4b5d8ab9c90d1ad7c67f0264`.

## Scope

A submodule is *initialized* in a worktree where its folder holds a `.git`. Its git directory then stands under `modules` of the worktree's own git directory, and goes with the worktree.

1. **The look.** The daemon gets one way to say what changed inside a submodule that runs no program the submodule's configuration names (H1, L1 to L6). It is a new subject and lives in `apps/desktop/src/daemon/submodule-look.ts`. It holds the listing of a worktree's submodules, the look inside one, and the commits only a submodule's repository holds.
2. **The deletion (#2019).** What a delete would lose names what of each submodule goes with the folder, whatever git's settings hide, commits among it (D1 to D4, H2). A delete that loses nothing goes through where a submodule stands there (D5, D6). It holds for a work item's delete and for a repository's removal that deletes its work items, since both take one path.
3. **The archive that removes the folder.** It keeps the folder wherever the repository of a submodule stands in the worktree, a deinitialized one among them, and says why in words that hold beside item 2 (R1).
4. **The Changes tab (#2066).** The source "Not staged" names a submodule whose files alone changed, or says that Owlery did not look inside (W1 to W5, H3). The source "Last turn" says what it leaves out (W6, H4).
5. **The Files tab (#2066).** Its mark names the same submodule (W7, H5).
6. **The daemon's read of the paths no commit holds.** `apps/desktop/src/daemon/commit-reads.ts` gives the changed files inside a submodule too (C1, C2). By it the chain decides whether a round and a broad gate read a committed tree, so the same blindness there has a gate pass on files no commit holds.

The class is each read of the daemon's that asks git what a worktree changed. It was listed from every start of git with `status`, `diff`, `diff-files` or `diff-index` under `apps/desktop/src/daemon` (`frame/grounding.md` F9). Items 2 to 6 take each member that compares a whole worktree. Out, with why:

- The reads of the index, of commits, and of named paths of the records. No file inside a submodule is in what they are asked.
- `apps/desktop/src/daemon/chain-command-drops.ts`. It lists what a commit that stages a path would hold in another form, and staging a submodule takes its commit alone.
- The snapshot of a turn. W6 has the tab say what it leaves out.
- The read of the repositories a stage planted, and each git that waits for it, stay as #470 made them. The look needs no such read, since it runs nothing.
- An archive that keeps a submodule's own repository in its store. Neither issue asks for it, and the folder stays with the reason said.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #2066: "or the window says that it did not look inside" | A chain runs in a worktree with a submodule Owlery could not look inside, or with a file of it that it could not compare (L4, L5) | The window says so (W3). The chain goes on, as today | A stop would hold every start of a repository whose submodule keeps a filter of its own, with no way on but to take the submodule out | A stop of its own, with an act that lets the person accept the state | deferred 2026-12-27, #2006: the window says that Owlery did not look inside, which the issue takes, and a stop would leave such a repository no way on |
| #2019: "the dialog says what of the submodule goes with it" | A commit of the submodule that only a tag holds which the person made there and never pushed | The dialog does not name the commit | A clone fetches its remote's tags, and nothing in it tells those from the person's own. Naming every such commit would name a clean submodule's release tags as lost | A read of the remote's tags over the network at each opening of the dialog | deferred 2026-12-27, #2006: nothing in the clone tells such a tag from the remote's |
| #2019: "the dialog says what of the submodule goes with it" | A commit of the submodule that is no longer checked out there and that no branch and no stash there holds, as `git submodule update` can leave one | The dialog does not name the commit, and `changelog.md` says so | The delete draws the same line for the worktree itself, and the log that holds such a commit also holds each one an amend or a rebase replaced | A read of the reflogs that tells a replaced commit from a lost one | deferred 2026-12-28, #2123: the worktree's own commits stand under the same line, and one change takes both |
| #2019: "loses changes the dialog does not list" | A program outside Owlery writes into the worktree between the daemon's last read of the loss and git's removal, where a submodule stands there | The file goes with the folder. Without a submodule, git itself refuses at that moment | git refuses every worktree that ever held an initialized submodule before it looks at a file, so Owlery has to force it. The daemon has ended the work item's sessions, and reads the loss again right before the removal | A lock on a folder, which macOS does not give | deferred 2026-12-27, nothing owed: git gives no other way, the sessions have ended and the loss is read again right before |

## What the daemon could do beyond the issue

- **Say that a submodule's commit is on no remote before the work item's branch is pushed.** The branch then names a commit nobody can fetch. The look gives those commits (H1). It would take one read at the push and at the pull request, and a sentence for each. Not taken: it changes what a push says, which neither issue asks.
- **Show the lines changed inside a submodule.** It would take a diff through the look's repository, and a rule on staging and commenting there. Not taken.
- **Commit inside a submodule from the window.** It would take a commit bar for a second repository. Not taken.

## User scenarios & acceptance *(mandatory)*

*Planted* below means that the submodule's configuration names a marker program under `core.fsmonitor` and as the `clean` of a filter one of its files goes through, and that its `hooks` hold one.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| L1 a changed, a new and a clean submodule | Given a planted submodule. When its tracked file changed, a new file stands in it, a change is staged in it, or it is clean. Then the look gives each changed path, or none, and no marker ran | process cases over real git, one for each state. A plain `git status` in the same case runs the marker, so the plant is shown to work |
| L2 what hides nothing | Given `ignore` of `.gitmodules` or `diff.ignoreSubmodules` set to `all`. When a file inside changed. Then the look gives it all the same | the same cases under each setting of `apps/desktop/test/submodule-pointer-cases.ts` |
| L3 settings that compare | Given a clean submodule whose own configuration alone sets a line ending, a file mode or another object format. When the look reads it. Then it gives no change | process cases for `core.autocrlf` and for SHA-256; each is red with the setting left out (`frame/grounding.md` F5) |
| L4 a filter only the submodule names | Given a file that goes through a filter which the submodule's configuration names and the person's own does not. When git would have to run the filter to compare it. Then the look names the file as one Owlery could not compare, with the filter's name, and not as changed | a process case with such a file, clean, in the second its index was written |
| L5 a look that fails | Given a submodule whose index, `HEAD` or objects git cannot read. When the look reads it. Then it says it did not look inside that one, with git's words, and still reads the others | a process case |
| L6 nothing is left or written | Given any look, one that fails among them. Then the submodule's index, refs and objects are as they were, no monitor of files runs for it, though the person's own `core.fsmonitor` is true, and nothing it made in the temporary folder stands after it | process cases |
| D1 files | Given a worktree whose submodule holds a changed, an untracked and an ignored file, under any setting that hides them. When the person opens the delete dialog. Then each stands in its kind's list by its path from the worktree's top, and the first two ask for "Force delete" | a case of what a delete would lose, under each setting; the built app, as phase 1's *Verified by* says |
| D2 commits | Given a submodule in whose repository `HEAD`, a branch or an entry of the stash holds a commit that no remote's branch and no tag there holds, and that neither is the one the work item's base commit names for the submodule nor stands before that one. When the loss is read. Then the commit is listed with the others, its subject after the submodule's path and a colon, and asks for "Force delete". A commit the remote gave by its hash alone during the work item is among them | a process case: a commit on `HEAD` whose pointer the branch committed too, so the worktree reads clean; one in the stash; a clean shallow submodule, and one whose branch the remote deleted, each of which names none |
| D3 a repository without its folder | Given a submodule that was deinitialized, or a worktree whose folder was removed by hand, with the submodule's git directory still there. When the loss is read. Then its commits are listed as in D2 | a process case for each |
| D4 what cannot be read | Given a submodule the look could not read, or a file it could not compare. When the loss is read. Then the dialog says so in the list of changed files, and asks for "Force delete". One a stage planted is named as today, and the others are still read | process cases; `apps/desktop/test/planted-gitlinks.test.ts` stays green |
| D5 a clean one is deleted | Given a worktree with an initialized submodule and nothing to lose, a shallow one at the commit the work item started with among them. When the person presses "Delete". Then the dialog named the submodule under a head of its own, asked for no force, and the worktree, its git directory and its branch are gone | a daemon case, red today with git's refusal; the built app, as phase 1's *Verified by* says |
| D6 what changed meanwhile | Given D5's dialog, open. When a file inside the submodule changes before the press. Then the delete is refused as it is for any other change, and nothing is removed | a daemon case |
| D7 older builds | Given a window of an earlier build. Then the deletion works, and the dialog lists the files and commits without the submodule's own head. Given a daemon of an earlier build, the window shows what that daemon sends | a logic case of the loss with no such field |
| W1 a changed file | Given a planted submodule whose files alone changed. When the person opens "Not staged". Then the submodule has a place of its own, "Modified", and under it stand the changed files inside it, each with its status. No marker ran | a process case for a changed file, a new file and a clean submodule; the built app, as phase 2's *Verified by* says |
| W2 a clean one | Given a clean submodule. Then "Not staged" holds no place for it | the same cases |
| W3 not looked inside | Given a submodule Owlery could not look inside, or of which it knows no change and could not compare a file. Then its place says "Not looked inside" where a status stands, and why under it | a process case and a logic case of the words |
| W4 its commit moved too | Given a submodule whose commit moved and whose files changed. Then one place holds the pointer's hunk and, under it, the files | a process case |
| W5 staging | Given W1. Then the place has no staging control. A stage of the submodule asked all the same is refused with a sentence that says git stages the commit of a submodule and that its files are committed inside it, and starts no `git add` | a process case of the refusal; a logic case of the control |
| W6 the last turn | Given an initialized submodule in the worktree. When the person opens "Last turn" and a turn was seen. Then the sentence of the bar says that what changed inside the submodule is not in it. With no such submodule the sentence is as today | a logic case of the sentence and a process case of the paths |
| W7 the Files tab | Given W1. Then the submodule's row has the mark M, and a folder above it reads as one that holds changes. Given W3, the row has a mark `?`, which a screen reader hears as "not looked inside" | process cases and a logic case |
| C1 the chain | Given a submodule whose files alone changed. When the daemon or the chain command asks which paths no commit holds. Then each changed file inside is one, by its path from the worktree's top, but for those `submodule.<name>.ignore` in git's configuration of the repository has git ignore, and each reader does with it what it does with any other path. The refusal of a start, of the chain command's `start` and of a send of comments, and the sentence of a stage that ends over such a path or does not run for it, also name the submodule to commit it in, the innermost one, and for a file git does not track there the command that sets this. Whether to run it is the person's to decide: the chain command says so to a pane's session, and a role of the daemon's chain is handed the sentence without it | a process case of the read; one case of a broad gate that does not run and names the file |
| C2 not known | Given W3. Then the read gives nothing of what is not known | a process case |

## User flow

The work changes two flows of a person who runs a work item: deleting it where its worktree holds a submodule, and reading what is not committed there. It owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/daemon/submodule-look.ts` gives, for a worktree and, where asked, the paths under a folder of it, one entry for each initialized submodule its index holds, in the order of git's paths. An entry holds the submodule's path from the worktree's top; `changes`, each with its path from the worktree's top, `status` (`added`, `deleted` or `modified`, a new file being `added`) and whether git tracks it; and `unread`, the whole sentences that say what was not looked at or compared, empty where all was. A submodule inside a submodule is read too, and what it gives stands in the outer one's entry; where its commit moved, that is a change `modified` at its path. An entry with no change and no `unread` is a clean submodule. A failure to look is an entry with `unread`, and never a throw; a worktree whose own index git cannot read throws git's words | Phases 2 and 3 |
| H2 | `WorkItemLoss` of `apps/desktop/src/shared/protocol-work-item.ts` gets the optional `submodules: string[]` and `submoduleCount: number`: the paths of the submodules whose repositories go with the worktree, 500 at most, and how many there are. They make no delete a forced one, and the stamp covers them. Absent from a daemon of an earlier build, and read as none. The dialog heads them "1 submodule, which goes with the folder", or "2 submodules, which go with the folder" | the window; the daemon's removal |
| H3 | `DiffFileEntry` of `apps/desktop/src/shared/protocol-diff.ts` gets the optional `submodule: "changed" \| "unread"`, set where the submodule's commit did not move: `changed` where a file inside changed, `unread` where none is known to have and something was not looked at. Its `status` is `modified` and its counts null. The body `text` gets the optional `submodule: { files: { path: string; status: DiffFileEntry["status"] }[]; count: number; unread: string[] }`, `files` by the path inside the submodule, 500 at most. It stands beside the hunks where the commit moved too, and beside no hunk otherwise. A window of an earlier build draws "Modified" with no lines, and a daemon of an earlier build sends neither field | the window; the daemon's index act (W5) |
| H4 | The message `diffFiles` gets the optional `leavesOut: string[]`, the paths of the initialized submodules, for the source `turn` alone and only where there is one | the window |
| H5 | `FolderEntry` of `apps/desktop/src/shared/protocol-files.ts` gets the optional `unread: true` for a submodule under W3 whose `change` is null | the window |
| H6 | `WorktreeFileRead` of `apps/desktop/src/shared/protocol-files.ts` gets the optional `folder: true` where a folder stands at the path, as a submodule's does. Absent from a daemon of an earlier build, and the window then says as before that no file stands there | the window |
| H7 | `apps/desktop/src/daemon/submodule-loose.ts` gives the paths inside the submodules that no commit holds (`looseInside`), and what a refusal over one adds (`insideSays`) | the daemon's read of the paths no commit holds, and the refusals and the stages of C1 |
| H8 | The read of a delete's loss takes the work item's base commit, which each of the daemon's two calls hands it, so the two stamps stay equal | the daemon's removal |

## Rule changes

| Rule | Document |
|---|---|
| A read of a worktree's changes looks inside each initialized submodule with a git that reads a configuration Owlery writes, so it still runs nothing the submodule's configuration names, and it names the files changed there or says that it did not look | `docs/architecture.md` and `docs/architecture.ko.md`, *Agent adapters*, in place of the rule that such a read enters no submodule |
| What goes with a submodule is named before a delete, its commits that no remote holds among it, but for what the work item's base commit names, and Owlery gives git the force that a submodule makes it ask for once it has read that nothing would be lost | `docs/architecture.md` and `docs/architecture.ko.md`, *Agent adapters* |
| The chain passes over what `submodule.<name>.ignore` has git ignore inside a submodule where git's configuration of the repository holds it, and not where `.gitmodules` alone does | `docs/architecture.md` and `docs/architecture.ko.md`, *Agent adapters* |
| An archive keeps the folder of a worktree that holds a folder git cannot open and does not ignore, and says which | `docs/architecture.md` and `docs/architecture.ko.md` |
| The delete dialog names the submodules that go with the folder, in a section of their own | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, the delete dialog |
| The Changes tab draws a submodule's place by the files changed inside it, says where Owlery did not look inside, gives such a place no staging control, and counts it apart from the files | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, the Changes tab and a staging control |
| The Files tab marks a submodule by what changed inside it, and marks one Owlery did not look inside | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, the Files tab |
| The screenshot run captures the Changes tab on a submodule whose files changed, and its delete dialog names a submodule | `docs/design.md` and `docs/design.ko.md`, *A pull request that changes the window carries its screenshots* |

## Statements of a rewritten fact

### R1 why an archive keeps a folder that holds a submodule

*Scope* items 2 and 3: git does remove such a worktree by force, and now does so for a delete. The archive's reason is that its store keeps neither the submodule's files nor its commits.

```
git grep -n -i -e "git removes no worktree" -e "holds an initialized submodule" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/worktree-archive.ts`, "resolved, or it holds an initialized submodule, which" | `rewritten` |
| `apps/desktop/src/daemon/worktree-archive.ts`, "The worktree holds the submodule", the sentence the dialog shows | `rewritten` |
| `apps/desktop/test/worktree-archive.test.ts`, "The worktree holds the submodule sub, and git removes no worktree that holds one" | `rewritten` |

### R2 a submodule whose files alone changed is not named

*Scope* items 1, 4, 5 and 6. The searches print other uses of "files alone", which speak of no submodule and are left out here.

```
git grep -n -i -e "files alone" -e "enters no submodule" -e "no submodule whose" -- apps/desktop docs pr-check ':!docs/roadmap.md'
git grep -n -e "서브모듈 안" -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/submodule-pointers.ts`, "And a read enters no submodule (#470)." and "A submodule whose files alone changed is then not named" | `rewritten`: the option each git is given stays, and the look is where the rest is read |
| `docs/architecture.md` *Agent adapters*, "A read the daemon makes of a worktree's changes enters no submodule" | `rewritten` |
| `docs/architecture.ko.md`, the same rule | `rewritten` |
| `docs/architecture.ko.md`, "crafter의 명령은 워크트리나 그 서브모듈에서" | `stands`: it says where a command may write |
| `apps/desktop/test/submodule-pointers.test.ts`, "no read of the worktree's changes names the submodule (B3)" | `rewritten`: it asserts the opposite |
| `apps/desktop/test/submodule-pointers.test.ts`, "has no read of the worktree's changes run the program" | `rewritten`: that no program runs stands, and the paths and the mark it expects change |
| `apps/desktop/test/submodule-pointers.test.ts`, "run no program and name no submodule whose files alone changed" | `stands`: the listing `drops` prints does not change |
| `apps/desktop/test/planted-gitlinks.test.ts`, "a snapshot of a turn reads no worktree first and enters no submodule" | `stands`: the snapshot does not change |
| `apps/desktop/test/index-copy.test.ts`, "which both name a submodule whose files alone changed" | `rewritten` for the loss, which names the file inside; the archive's half stands |

### R3 when a delete gives git the force

*Scope* item 2.

```
git grep -n -e '`--force` only' -e 'only for a forced' -e 'with `--force`' -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-work-items.ts`, "It has git remove the worktree, with `--force` only for a forced" | `rewritten` |
| `apps/desktop/src/daemon/worktree-loss.ts`, "remove`, and with `--force` only where `force` is true" | `stands`: the caller decides, and the function does as it is told |
| `apps/desktop/src/shared/protocol.ts`, "Deletes a work item, archived or not" | `rewritten` |
| `apps/desktop/src/daemon/pull-request-send.ts`, "A file the ignore rules ignore that a commit of the branch carries" | `stands`: it speaks of `git add` |

### R4 which reads look inside a submodule by git's own option

*Scope* item 2: the loss looks by H1, and the archive alone still gives the option.

```
git grep -n -i -e "looks inside each" -e "look inside each" -e "look inside a submodule" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/submodule-pointers.ts`, "that has to look inside a submodule says so itself" | `rewritten` |
| `apps/desktop/src/daemon/worktree-loss.ts`, "so this git looks inside each" | `rewritten` |
| `apps/desktop/src/daemon/worktree-archive.ts`, "so this git looks inside each" | `stands` |
| `apps/desktop/test/submodule-pointer-cases.ts`, "a read that has to look inside a submodule among them" | `stands`: the archive is one |
| `docs/architecture.md` *Agent adapters*, "still look inside each submodule, since its files go with the folder" | `rewritten`, with R2's rule |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that no read names a submodule whose files alone changed | `apps/desktop/test/submodule-pointers.test.ts`, the case that ends in "(B3)" | Reversed in place by W1, W7 and C1. That no program runs for it is held by L1 and by the case beside it |

Framed 2026-12-27 by framer, before the build.
