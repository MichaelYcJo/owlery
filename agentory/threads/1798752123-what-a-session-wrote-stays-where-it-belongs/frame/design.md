# Design: what a session wrote runs, leaves the machine and is approved only once it was seen

The tree as read at `de02328f0`.

## Scope

A role session writes in linked worktrees alone, and no session writes a repository's main checkout. Six issues name a place where what a session wrote there still acts for the person with nobody having read it: a program starts from it (#2201, #2086), a text leaves the machine with it (#2107, #2163, #2088), or a person approves it without seeing all of it (#2075). `frame/grounding.md` *Facts* holds what produces each. One rule holds for hooks: Owlery runs none, and leaves no person unasked, because git says that the files of a worktree were read, since a session can write what git says. Owlery's own act runs the hook where no session writes, and a person is asked by what Owlery's own store holds.

In:

1. **A program that Owlery starts for a linked worktree starts where no session writes** (#2201; S1 to S5, H1). Every `git` and every `gh` of the daemon and of the chain command is meant, by the list of F2. The rule is one judgment in a module of its own, `apps/desktop/src/daemon/worktree-starts.ts`, which each start in `apps/desktop/src/daemon` asks. `claude` is item 13's. The `du` of an archive is started by its full path.
2. **A folder of `PATH` that stands in a linked worktree is read as the main checkout's** (#2201's comment; S3), beside the relative folders that `apps/desktop/src/daemon/git-programs.ts` reads so already.
3. **The login shells Owlery asks for the `PATH` and for `claude`, and each start of `claude` that belongs to no session, start in the person's home folder** (S6), so no file of the folder the app was started in takes part in the answer.
4. **Owlery's own push for a pull request, and of a person's marks, always starts in the main checkout, with the hooks that stand there** (#2086's second row; S7 to S10, S52, H7). It decides nothing about what was read. Each ask of the remote around that push starts in the same place with the same environment. The place, the environment and what the person is told are one subject, `apps/desktop/src/daemon/pull-request-push.ts`.
5. **The restore dialog names the hook git runs in the folder it makes** (#2086's fourth row; S11, H3), **and a creation on another work item's branch in which a stage wrote waits for the person's word on that hook** (S40, S41, H2).
6. **An archive has git look inside no submodule** (#2086's third row; S12). A deletion does so already (F9), and a case holds that.
7. **No command and no file tool of a crafter puts another file where git's configuration includes one, also where the path goes into a folder and out again, or writes a program or a settings file that the configuration names in git's folder or in a linked worktree** (#2086's comments; S13, S42), in `apps/desktop/src/daemon/role-grants.ts`, whose subject it is.
8. **At the person's own commit, save and push, a hook is named before it runs over what a stage may have written, and it runs once the person says so** (#2086's first row, and the push by hand of its third; S14 to S22, H2). Whether a stage wrote since the person's last word is read from the daemon's own store, and no file, commit or ref is compared for it. Which programs an act runs, and the person's word on them, is a subject of its own, `apps/desktop/src/daemon/hook-word.ts`. The dialog is `apps/desktop/src/renderer/hook-word.ts`, with its words in `apps/desktop/src/renderer/view/hook-word.ts`.
9. **The orchestrator's judgments for a repository run in a worktree made from the main checkout's commit** (#2107; S23 to S25, H4), in which no file stands that git ignores or does not know. The making and the removal are `apps/desktop/src/daemon/judgment-worktree.ts`'s.
10. **A commit that holds records names none of the folders of the person's machine that Owlery knows, whether Owlery or a crafter's session makes it** (#2163; S26 to S29, S43 to S45, H5). The rewriting of a text is `apps/desktop/src/daemon/machine-paths.ts`'s. What a session's git is given for it, and the look at the commits a session made, is `apps/desktop/src/daemon/session-commits.ts`'s.
11. **A pull request's body, the list of a release's decisions and the ledger a person copies out name a finding put off as `exposes` without its words** (#2088; S30 to S33, H6), and so does every other text Owlery makes of a work item's records for others to read. Which findings are named so is `apps/desktop/src/daemon/withheld-findings.ts`'s, and `apps/desktop/src/daemon/public-records.ts` gives those texts the records without the words.
12. **The Changes tab and the Files tab show a sign in the place of what a person cannot see** (#2075; S34 to S39). The extension of the drawings is `apps/desktop/src/renderer/unseen-signs.ts`. The characters and the signs are those of `apps/desktop/src/shared/unseen-text.ts`, which stays the one list.
13. **`claude` starts in a session's worktree only as the program that Owlery read it to be** (#2201; S46 to S50, H8). Where the file the login shell names is Claude Code's own, it starts as today. Otherwise Owlery starts it once in the main checkout, reads the program it became, and starts that one. This is `apps/desktop/src/daemon/claude-program.ts`'s. The programs that Claude Code starts by itself, outside its sandbox, are found by names that Owlery puts first on the session's `PATH`, which is `apps/desktop/src/daemon/session-path.ts`'s.
14. **Before the folder of a work item is removed, a changed file counts though an index has git pass over it** (found by #2086's review; S53), in the worktree and in each submodule, in `apps/desktop/src/daemon/worktree-loss.ts` and `apps/desktop/src/daemon/worktree-archive.ts`, whose subjects the two looks are.
15. **No replacement and no graft of git's stands in the place of what Owlery or a role's session reads** (found by #2086's review; S54). Git itself offers the two, and an environment turns both off.

Out:

- A check's command runs the repository's own code in the worktree by design. #2212 of this release gives it a checkout no session wrote.
- A session that a person runs in a pane, and what it wrote, is the person's own.
- What else a session that sets out to can write into the repository's git folder. A commit needs the objects, the branches and the index there, so the sandbox gives them to a crafter's commands (`frame/grounding.md` F30). No hook runs, and no person is left unasked, because git says there that files were read. What a review reads does rest on it. An object that stays changed fails the push, since a remote takes none under another's name. Where a session running beside changes an object and puts it back, or moves the branch of another work item, a review of that work item can read another text, and Owlery does not see it. Owlery checks neither, and the document on the sandbox says so.
- What a push does with submodules (`push.recurseSubmodules`), which is #2122's. From the main checkout git does not find a submodule's commit made in a worktree, and goes on with no word (`frame/grounding.md` F31).
- Whether the records of a public repository may hold an `exposes` finding at all is `frame/questions.md` Q1.

### What the daemon could do beyond the issue

- **The push for a pull request from #2212's checkout.** Once a gate runs in a checkout that holds the head and its setup, the push could start there, and a hook would check the branch's own files with nothing of a session's beside them. It costs a gate checkout that stands until the push.
- **A git folder of the session's own.** A crafter's commands could write a clone that Owlery made, and Owlery would fetch the work item's branch from it. A fetch takes no object under another's name (`frame/grounding.md` F30), and Owlery alone would move the branches of the repository. That closes what *Out* leaves. It changes how the worktree of every work item is made.
- **A commit from the window with no hook.** The dialog of item 8 could offer it beside the hooks. A person has this in a terminal today.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "A program file in the repository's git folder" (#2086's comment of 2026-12-30) | A program the configuration names stands where no session writes, and loads by itself a file of git's folder that a crafter's command can write | A commit of Owlery's starts the program, which loads that file (read) | The same. A file the configuration names itself is refused to a crafter's commands (S42) | Three mechanisms were looked at. A refusal of git's folder but for what git writes at a commit has to know the folders of the programs a commit runs, such as `git-lfs` and `git-annex`, and would fail a crafter's commit for one not known. A read of that folder before and after a stage, as of the ignored files, finds such a program's own store changed at each commit, and would stop the chain there. A start of the program with its reads of that folder refused has to know the same folders | The files a program opens, told by the system to a process without the rights of an administrator. No read or run of this frame found one that tells it | `open` |
| "no program a stage wrote runs before a review round or the person has read it, or the person is told by name what is about to run and says so" | A session moves a branch that is no work item's, such as the repository's main branch, to a commit of its own, and the person then makes a work item on it in a repository with a `post-checkout` hook that calls a script of the tree | The creation runs that hook with no word (read: F27. A branch moved from another worktree: executed, F30) | The same. The dialog of S40 comes for a branch that Owlery's store gives as another work item's | It takes a session that sets out to move a branch its work does not need, and the stages a dialog could name are those of every work item of the repository. Asked that widely, the dialog comes at most creations | Either a dialog at each creation with such a hook once any stage of the repository wrote, or the git folder of the session's own in *What the daemon could do beyond the issue* | `open` |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 `git` is a shim | Given a `git` on `PATH` that picks its program by the folder it starts in, and a main checkout and a worktree that each name another one / When the daemon reads the worktree's changes, commits a record, merges the base, takes a turn's snapshot and pushes / Then the main checkout's pick runs each time and the worktree's never does. What each act gives is what it gave with a plain `git` | Cases of the daemon with a stand-in shim, red without the change, and a case that reads `apps/desktop/src` and finds each start of `git` behind item 1's module |
| S2 `gh` is a shim | Given the same for `gh` / When the daemon lists, opens, reads, rewrites or merges a work item's pull request / Then the main checkout's pick runs, and each call reaches the same repository and pull request as before | Cases with a stand-in `gh`. The run of `gh` itself in F5 |
| S3 `PATH` names a worktree | Given a folder of `PATH` that stands in a linked worktree of any repository, by its full path or through a link / When Owlery looks for `git`, `gh` or a program git starts / Then the folder at the same place of that repository's main checkout is searched, and where none stands there, the next folder of `PATH` | Cases of the daemon |
| S4 No main checkout is known | Given a repository whose git directory stands apart, or whose main checkout's folder is gone / When Owlery starts a program for a linked worktree of it / Then `git` starts in `/` and works on the worktree. A push for a pull request starts in the repository's git directory. `gh` starts in the folder the person added the repository by, or the call fails with the reason where that folder is gone | Cases of the daemon |
| S5 No linked worktree | Given a folder in a main checkout or in no repository / When Owlery starts `git` or `gh` for it / Then the program starts in that folder, as before | The cases of today |
| S6 The app is started in a worktree | Given the app started from a terminal whose folder is a linked worktree / When the daemon asks the login shell for the `PATH` or for `claude`, asks `claude` for its version, or signs an account in or out / Then the shell and `claude` start in the person's home folder | A case with a stand-in shell and a stand-in `claude` that print their folder |
| S7 A pull request's push | Given a repository with a `pre-push` hook / When Owlery pushes a work item's branch for its pull request / Then the main checkout's hook runs once, in the main checkout, given the remote and the refs as git gives them, whatever stands in the worktree. An upload of files by that hook reaches the remote. No file of a linked worktree of the repository runs, at the push or where Owlery asks the remote before it, also where git's configuration names a hook or a program by a path that leads into one. What the document on git's programs names as out of its rule's reach stays so | Cases of the daemon with hooks in the tree, below git's folder and below a folder git ignores, and with a program that reaches the remote named by a full path, by `..` and by a link into the worktree. Each counts the starts of the asks and of the push. The run of `git-lfs` itself in F6 |
| S8 That push does not go | Given S7's hook ends with a failure / When Owlery pushes / Then no pull request opens, and the reason says in which folder the hook ran, with what it printed, and the way on: the person pushes from the Changes tab, where the hook runs in the worktree, and has Owlery go on. Given git's configuration takes settings from a file of a linked worktree / Then Owlery neither asks the remote nor pushes. The reason names the file, and says that Owlery goes on once git's configuration names no file of a worktree | Cases of the daemon |
| S9 The head stands there already | Given the remote's branch at the head Owlery is to send, as after the person's own push / When Owlery opens the pull request / Then it pushes nothing, runs no hook, and opens it | A case of the daemon |
| S10 A person's marks | Given marks the person made after the pull request opened / When Owlery pushes them / Then S7 to S9 hold, and the reason of S8 leaves out that the person has Owlery go on, since it does so by itself | A case of the daemon |
| S52 The person learns which files were checked | Given a push that S7 sent over a hook / When the person opens the work item / Then its pull request section says that the hook ran in the main checkout and checked that checkout's files and not the branch's. Where the worktree alone holds a push hook, it says that none ran. It says nothing where neither place holds one, and once the person pushed that commit from the Changes tab | Cases of the daemon and the window |
| S11 A restore | Given an archived work item whose folder is gone, and a `post-checkout` hook that git would run, a file or one the configuration names / When the restore dialog opens / Then it says beside the setup's text that the hook runs in the folder and can run files of the branch, and names it. Where the hook changes before the press, the press is refused and the dialog reads again. With no such hook it says nothing | Cases of the daemon and of the dialog's words. A run in the built app |
| S12 An archive and a deletion | Given a worktree with a submodule, or a repository a command left in it, whose own configuration names a program / When the person plans or presses an archive or a deletion / Then the program does not run, also where the repository came after Owlery's look. The archive keeps the folder of a worktree with a submodule, as today | Cases of the daemon |
| S13 An included file | Given a configuration of git that includes a file by a path into a folder and out again, below a place a crafter's commands write / When a command of the crafter replaces a part of that path / Then the sandbox refuses it, and a write of another file in that folder goes through | A case under `/usr/bin/sandbox-exec` with the launch's own profile |
| S14 The person's commit is held | Given a hook that git runs at a commit, and a stage whose session may write that ran, since the person's last word, in the work item or in one it stands on / When the person presses "Commit" / Then nothing is committed. A dialog names each hook and each such stage. It says that the hook can run what a stage left there, and that the Changes tab lists the changed files but for those git ignores. "Cancel" leaves all as it was, and what was typed stays. A work item stands on the one whose branch is its base branch, and on each that one stands on | Cases of the daemon and the window, one in which git is told to show no change of the worktree among them. `user-flow.md` |
| S15 The person says so | Given S14's dialog / When they press its button / Then the commit is made with its hooks in the worktree, as today | The same |
| S16 The word holds | Given S15 / When the person commits, saves or pushes again, and no stage of S14 ran since, and the hooks are the same / Then nothing is asked. A daemon that started again may ask once more | A case of the daemon |
| S17 Nothing to ask | Given no stage of S14 ran, or a repository with no hook for the act / When the person acts / Then the act runs as today with no dialog. A review that read the branch since does not count, and the dialog comes once after it | Cases of the daemon |
| S18 It changed meanwhile | Given S14's dialog, and then another hook or another stage of S14 / When the person presses the button / Then nothing runs, and the dialog shows what stands now | A case of the daemon |
| S19 A push while a stage writes | Given a stage whose session may write is running, and a hook that git runs at a push / When the person presses "Push" / Then nothing is pushed, and a sentence says which stage writes and that the push waits for its end. With no such hook the push goes as today | A case of the daemon |
| S20 A save | Given S14's state and a file whose save commits / When the person saves / Then the dialog comes before the file is written, and "Cancel" leaves the file on the disk as it was and the edit unsaved | Cases of the daemon and the window |
| S21 Builds of two ages | Given a window of an earlier build / When its act is held / Then it gets a refusal that says nothing was done, names the hooks, and says that a newer window or a terminal does it. Given a daemon of an earlier build / Then the act runs as that daemon has it | Cases of the daemon and the window |
| S22 What could not be read | Given a stage of S14, and hooks of the act that Owlery cannot tell / When the person acts / Then the dialog comes and says so | A case of the daemon |
| S23 A judgment reads no ignored file | Given a main checkout with a file git ignores and one git does not know / When the orchestrator proposes a release or its number / Then its session works in H4's worktree. Neither file stands there, and a read of the main checkout's by a command or a file tool asks and is refused | Cases of the daemon. The runs of phase 7 with Claude Code |
| S24 It ends | Given S23's session / When it answers, fails, is stopped, or the daemon closes or is killed / Then no such worktree stands once the daemon has closed in order, and after a kill once the next daemon has started. A removal that fails is named in the log and tried at the next start | Cases of the daemon |
| S25 It cannot be made | Given a checkout with no commit, or a full disk / When a judgment is due / Then no session starts. A proposal answers the window with the reason, and a release keeps its planned number with the reason, as after any failed judgment | Cases of the daemon |
| S26 A record names the machine | Given texts of a stage, a file a framer or a crafter left in the work item's directory, or a word of the person's, that name a path of H5 / When Owlery commits / Then the commit holds H5's spelling. After a stage whose session may write, so does every text file of the work item's directory at the head, one the session committed itself among them | Cases of the daemon and the chain command. A run of the chain command in a scratch repository |
| S27 The readers read the same | Given a record with such a path in each field a reader takes a place from / When it is read after S26 / Then the reader gives the same file and line, now from the repository's top, and an inspection binds as before | A case over each reader of the records |
| S28 What stays | Given such a path in a file outside the records root, in a file that is no text, or a path that only begins like one of H5's / When Owlery commits / Then its bytes stay | Cases of the module |
| S29 A stage's commit that was cut | Given a stage's commit that the daemon's end cut after the texts were written / When the next start finishes it / Then it holds H5's spelling and is taken for the kept one | A case of the daemon |
| S30 The body withholds | Given a round's finding put off with the cost `exposes` and not fixed since / When Owlery writes or rewrites the body of the pull request, prints the list of a release's decisions or gives the ledger to copy / Then H6's words stand for its title, its places and its grounds, and for whatever else a role or a person wrote that names it. Every other finding stands as before, one with no cost said among them | Cases of the daemon |
| S31 The person reads it whole | Given S30 / When the person opens the work item in Owlery / Then the inspection sheet, the decision and the step show the finding with its own words | Cases of the window |
| S32 The orchestrator is told | Given a round's findings to weigh or to settle / When its prompt is written / Then the line that asks for grounds says that those of an `exposes` finding name neither what it exposes nor how | A case over both prompts |
| S33 The finding is fixed | Given a finding once put off as `exposes` that a later finding reopened, closed `fixed` / When the body is written / Then it stands with its own words. Where the person reversed the decision instead and a fix pass carried that out, its words stay out and the body says that the decision was reversed | A case of the daemon |
| S34 A line of code | Given a file with a zero-width space, a run of tag characters and a right-to-left override / When the Changes tab or the Files tab draws it, the source of a finding and a file being edited among them / Then a sign stands at each run in the place of what cannot be seen, as `⟨U+202E⟩`, set apart from the code. The line reads in the order it runs | Cases in the built app, red without the change |
| S35 Text that needs them | Given emoji, a keycap, a flag, and Persian, Hindi, Thai and Arabic text / When it is drawn / Then it reads as without this work | A case over the shared list, and one in the built app |
| S36 A copy | Given S34 / When the person copies the line, or finds in it / Then the copy holds the file's text, and no sign | A case in the built app |
| S37 An edit | Given S34 in a file being edited / When the caret passes a sign, or a key deletes at it / Then the run counts as one. A save changes nothing that was not typed | A case in the built app |
| S38 Line ends | Given a file whose lines end in a carriage return and a line feed / When it is drawn / Then no line has a sign for its end. A carriage return inside a line has one | A case of the drawing |
| S39 A file's name | Given a path with such a character / When the Changes tab or the Files tab names it, in its list, its head or its tree / Then the sign stands in the name, and a press opens that very file | Cases of the window |

| S40 A creation on another work item's branch | Given a `post-checkout` hook, and a branch or a base that Owlery's store gives as another work item's, in which, or in one it stands on, a stage whose session may write ran / When the person presses "Create" / Then no folder, branch or work item is made. The dialog of S14 names the hook and the stages, "Cancel" returns to the form as it was filled in, and its button creates. With no such stage or no such hook the creation runs as today | Cases of the daemon and the window |
| S41 A creation nobody pressed | Given S40's state at a creation that an open release makes by itself / When it is made / Then the folder is made with no hook, and the daemon's log names the hook that did not run | A case of the daemon |
| S42 A program in git's folder | Given a configuration that names a filter, a signing program, a hook or a settings file by a path into git's folder, or by a path into a linked worktree that goes through a link or `..` / When a command of a crafter writes or replaces it / Then the sandbox refuses it. A commit the session makes goes through, and so does a write of a file that the configuration names by a path relative to the main checkout. When a file tool of the crafter writes such a file, or one of its worktree that the configuration includes by any path / Then the daemon refuses the call, and says which setting names the file | Cases under `/usr/bin/sandbox-exec` with the launch's own profile, and of the daemon's answer to a file tool |
| S43 A session's own commit | Given a crafter's session that commits a file below the records root whose text names a folder of H5, by `git add`, by `git commit -a` or by a path / When git stores the file / Then the commit holds H5's spelling, its hash is the one the session reads, and the repository's own hooks run. A file outside the records root, a file that is no text and one with no such folder keep each byte. The person's own attributes of git hold as before | Cases with the system's `git` under a session's environment |
| S44 A commit that passes it by | Given a session that stored such a text by a command that asks no filter, or a repository whose own attributes give that file another filter / When the stage ends / Then the chain stops before the next stage and before any push, and names each such commit and file. "Continue" takes them as they stand | Cases of the daemon |
| S45 The worktree afterwards | Given S43, where the file on the disk still holds the folder / When the stage's record is committed / Then the file on the disk holds H5's spelling too, and `git status` lists no change | A case of the daemon |
| S46 `claude` is Claude Code itself | Given a file that macOS names as Claude Code's own by its signature / When a session starts / Then that file starts in the session's folder, and no other start comes before it | A case with the system's `codesign` over a stand-in and over a file that is none |
| S47 `claude` is found through a shim | Given a `claude` that starts another program by the folder it stands in, whether it becomes that program or starts it as a child, and one whose first line names `env node` / When a session starts / Then the program the main checkout picks runs in the worktree with the arguments the shim gave it and the launch's own after them, and the names of the environment the shim added. No file of the worktree chose it | Cases with a stand-in for each of the three, a path with a space among them |
| S48 The look costs the person nothing else | Given S47 / When Owlery looks / Then no request to the model is made, no hook of the person's runs, no conversation is added to the person's list, and no process of the look stands after it | A case with a stand-in. The run of phase 2 with Claude Code |
| S49 It cannot be told | Given a look that gives no answer in its limit, or more than one program that fits, or a program whose arguments the system does not show, or one whose file macOS does not name as Claude Code's own (H8) / When a session is due / Then it does not start, and the reason names the file, says that Owlery could not read which program it starts, and gives the way on: a file or a link named `claude` in a folder of `PATH` that leads to Claude Code's own file | Cases of the adapter |
| S50 What Claude Code starts by itself | Given a `git` that picks its program by the folder it starts in / When a session's Claude Code starts `git` by its name, for itself or for a command / Then it starts by H1's rule, and git works on the folder it was called in. `security` is macOS's own | Cases with a stand-in shim. The run of phase 2, which lists each program Claude Code starts by name |
| S53 A change an index hides | Given a changed file of the worktree, or of a submodule in it, that an index has git pass over (`--assume-unchanged`, `--skip-worktree`) / When the person plans an archive or a deletion / Then the dialog names it among the changes that are not committed, and an archive keeps it as it keeps each of them. A file that a checkout in part leaves out is not named | Cases of the daemon, red without the change |
| S54 A replacement | Given `refs/replace` or `info/grafts` of git's folder, by which git shows another commit, folder or file in the place of one / When Owlery reads the branch, its records or the state of its inspection, or a role's session reads it with git / Then each gets what the commit holds. The person's own git shows what it showed | Cases of the daemon and over a session's environment, each red without the change |

## User flow

The work changes four flows of the person who drives Owlery: a commit, a save and a push from the window, which a dialog can now stop once (S14 to S20), a creation, which the same dialog can stop (S40), and a restore, whose dialog gains a sentence (S11). It owes `user-flow.md`, which phase 4 draws for the restore, phase 5 for the commit and the push, and phase 6 for the save and the creation. The other phases change no flow.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A `git` Owlery starts for a folder in a linked worktree runs with the repository's main checkout as its working folder, or `/` where S4 has it, and with `-C <folder>` as its first two arguments, before every other. `gh` runs with that working folder and no such argument. The environment and the hooks are as `git-hooks.ts` and `git-programs.ts` give them for the worktree. A `git` in a main checkout or in no repository has neither | Phases 2 and 3, and every stand-in for `git` in `apps/desktop/test`, which finds the command's name after the two |
| H2 | The client's `commitStaged`, `saveWorktreeFile`, `pushWorkItem` and `createWorkItem` gain an optional `hooksRead`. Absent: a window of an earlier build. `null`: no word was given. A string: the `stamp` of the answer the person pressed on. The daemon answers a held act with `hooksHeld`: `requestId`, `workItemId` (at a creation, the other work item's), `act` (`commit`, `save`, `push` or `create`), `runs` (a list of texts, each a hook's file, a hook's name in the configuration with its command, or the setting of a program that stands in for the remote), `hooksUnread` (why the hooks of the act could not be told, as a sentence, or null), `wrote` (a list of texts, the newest first and at most 20, each a stage of S14 as the daemon names it, with the work item it ran in where that is another), `wroteCount` (of all) and `stamp`, a digest of `runs`, `hooksUnread` and the stages whole. The daemon takes the act where `hooksRead` is the stamp of what stands at that moment, or, but at a creation, where a word it took holds (S16). It answers an absent field with `error` | The window. A window and a daemon of two builds (S21) |
| H3 | `restorePlan` gains an optional `hook`: the text S11 names it by, as in H2's `runs`, or null where none runs. The plan's `stamp` covers it. A window that gets none says nothing | The window. A window and a daemon of two builds |
| H4 | A judgment's worktree is `<Owlery's folder of worktrees>/<the repository's folder name>/.owlery-judgment-<8 hexadecimal digits>`, detached at the main checkout's `HEAD`, locked with the reason `owlery judgment worktree`, and made with no hook. A daemon removes at its start each one that bears both the name and the reason and stands below its own folder of worktrees, in the repositories it keeps. An earlier build leaves it standing and locked | The daemon at its next start. A person who lists git's worktrees |
| H5 | In a file below the records root (`agentory/`), each spelling of these folders, as given and with every link resolved, gives way, the longest first: the work item's worktree and the main checkout, to the path from the repository's top, or `.` for the folder itself; Owlery's folder of worktrees and its run folder, where they stand outside the home, to `$OWLERY_WORKTREES` and `$OWLERY_RUN_DIR`; the home, both the one `HOME` names and the one the system gives the account, to `~`. Each is met under `/System/Volumes/Data` too. The home in the form in which Claude Code names a project's folder, each sign but a letter or a digit written `-`, gives way to `-home`. A folder is met where a path begins with it, so not further in a longer path, and where the text goes on with `/`, ends, or goes on with a sign that no name of a file goes on with. The home and Owlery's own two folders end also before a letter of a script other than the Latin one, as where a Korean particle follows with no space, and before signs alone that no letter, digit or `/` follows, such as `_` and `->`. A path begins also right after a letter of such a script, where no longer path stands before it | A reader of the records, the inspection, the pull request's body, and a person on GitHub |
| H6 | The body's line of such a finding is `- <number>. This finding is put off to the person, who reads it in Owlery. <severity>. <close>.`, followed by the earlier finding it names as today, with no place in the code. In a decision's grounds the finding's part is `round-<N>#<n>: put off to the person, who reads it in Owlery`. A finding joined to such a one, one whose decision was reversed and carried out, grounds that give way whole, and a decision, a step, a question or a part of a text that names one each have a sentence of their own, in `apps/desktop/src/daemon/withheld-findings.ts` | A person on GitHub |

| H7 | A work item as the daemon lists it gains an optional `pushHooks` beside its pull request: the sentence of S52, or null. A window that gets none says nothing | The window. A window and a daemon of two builds |
| H8 | The look at `claude`: started in the repository's main checkout, or in the home where none is known, with a session's environment and arguments but the prompt. It is given one `initialize` control request on its input, and is read once that is answered. Its program is the one process of that start whose arguments hold the launch's and none of whose children's do. That one is taken for Claude Code on one condition: macOS names its file as Claude Code's own by its signature, as S46 asks of the login shell's file. Everything else is a refusal by S49: another program, whatever it holds or answers, and each read of macOS that gave nothing. The system's own list gives its program file, its first argument, its arguments and its environment. The session's start takes the file, the first argument and the arguments before the launch's. It takes each name of the environment that the look was not given, but `PWD`, `OLDPWD`, `SHLVL` and `_`, and puts the folders the shim added to `PATH` after those of the session's own | Phase 2 alone, and the person who reads S49's reason |

## Rule changes

Each row comes with the phase whose *Scope* states it, in that phase's pull request. The row on the orchestrator's judgment for a repository is phase 7's.

| Rule | Document |
|---|---|
| A program Owlery starts for a linked worktree starts in the main checkout, and a folder of `PATH` in a linked worktree is read as the main checkout's | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| `claude` starts in a session's worktree only as Claude Code's own file or as the program a look in the main checkout read, and what Claude Code starts by name for itself follows the first rule | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| Three acts keep a worktree's hooks, each the person's own, and Owlery's push for a pull request starts in the main checkout and runs the hooks that stand there | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| A hook is named to the person before it runs, at their commit, save, push or creation where a stage may have written since their last word, and at a restore | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| A session that sets out to can write into the repository's git folder what git then shows: Owlery takes no file for read by it where a hook is to run, reads past git's replacements and grafts, and leaves the check of an object to the remote at the push | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| No read, archive or deletion has git look inside a submodule | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| The orchestrator's judgment for a repository works in a worktree of the main checkout's commit, and the document says what it can read and run | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가* |
| A program or a settings file that git's configuration names in git's folder or in a linked worktree is refused to a crafter's commands and file tools | `docs/architecture.md`, *Agent adapters*, and `docs/architecture.ko.md`, *에이전트 어댑터* |
| A commit of records, Owlery's or a session's, names none of the folders of the person's machine that Owlery knows | `docs/architecture.md`, *Records are committed to the repository*, and `docs/architecture.ko.md`, *기록은 저장소에 커밋합니다* |
| A pull request's body, a release's list of decisions and the ledger a person copies out give no word of a finding put off as `exposes` | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가* |
| Code and file names in the Changes tab and the Files tab show a sign in the place of what a person cannot see | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태* |
| The dialog that names the hooks of a commit, a save, a push or a creation, the pull request section's sentence on a push hook, and the restore dialog's sentence on a hook | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태* |
| A stand-in for `git` finds the command after `-C <folder>` | `docs/testing.md`, *Git in the tests*, and `docs/testing.ko.md`, *테스트 안의 git* |

## Statements of a rewritten fact

### R1 which acts of Owlery's run a repository's hooks in a worktree

*Scope* items 4, 5 and 8.

```
git grep -n -i -E "four acts|네 가지 일|push of a pull request's branch|PR 브랜치의 푸시뿐|repository's own push hooks" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "A git Owlery starts in a linked worktree runs none" | `rewritten` |
| `docs/architecture.md` *Agent adapters* "Its git runs the repository's hooks in a worktree only at the four acts" | `rewritten` |
| `docs/architecture.md` *Agent adapters* "No git of Owlery's own in the worktree runs a hook but the push" | `rewritten` |
| `docs/architecture.md` *Agent adapters* "This holds at the four acts that keep the hooks" | `rewritten`, with the sentence after it on #2086's leftovers |
| `docs/architecture.ko.md` *에이전트 어댑터*, the same four sentences | `rewritten` |
| `apps/desktop/src/daemon/git-hooks.ts` "Four acts in a linked worktree keep the hooks" | `rewritten` |
| `apps/desktop/src/daemon/git-hooks.ts` "rule holds at each git in a linked worktree, the four acts" | `rewritten` |
| `apps/desktop/src/daemon/github.ts` "credential fails, and with the repository's own push hooks" | `rewritten` |
| `docs/roadmap.md` *Milestones*, the row of release 0.23.0 | `stands`, since it says what that release brought |
| `apps/desktop/src/daemon/hand-push.ts` "fails, and with the repository's own push hooks" | `stands`, since the person's push keeps them |

### R2 the folder `gh` and `git` start in

*Scope* item 1, H1.

```
git grep -n -i -E "a work item's worktree for a pull request's calls|gh. starts a git of its own|starts it \(#2086\)|cwd: worktree, limitMs: this.options.githubLimitMs" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/github.ts` "The folder `gh` runs in, where it resolves the repository" | `rewritten` |
| `apps/desktop/src/daemon/git-hooks.ts` "`github.ts#runProcess`, whose `gh` starts a git of its own" | `rewritten` |
| `apps/desktop/src/daemon/git-programs.ts` "A program that stands in for the remote itself" | `rewritten` |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, the folder its `gh` is given | `rewritten` |

### R3 where the orchestrator judges for a repository, and what it can read

*Scope* item 9, H4.

```
git grep -n -i -E "in the top folder of the repository's main checkout|whose grant$|started in the repository's main checkout|in the main checkout, writing nowhere|beginForRepository. in a repository's main|documents in that checkout|orchestrator at its judgment in the repository's main checkout|works in the main checkout, so|메인 체크아웃에서 일하므로|주 체크아웃에서 orchestrator|names the repository's main checkout|read in the main checkout|place the main checkout's" -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "Begins a headless session for the repository" | `rewritten` |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "worktree, and `beginForRepository` in a repository's main checkout with" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "A window's ask has the orchestrator propose a release's planned number" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "The session is the one a window's ask starts" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the same two sentences | `rewritten` |
| `docs/architecture.md` *Agent adapters* "belongs to no work item and works in the main checkout, so the `.env` files there" | `rewritten` |
| `docs/architecture.ko.md` *에이전트 어댑터*, the same sentence | `rewritten` |
| `apps/desktop/role-bundle/agents/orchestrator.md`, the four places that send a proposal to the main checkout | `rewritten` |
| `docs/architecture.md` *What a session survives* and `apps/desktop/src/shared/protocol.ts`, on the conversations a person brings in | `stands`: a role session's conversation is left out of that list whatever its folder |
| `apps/desktop/test/role-bundle-texts.test.ts`, the sentences it holds of that role text | `rewritten` |
| `apps/desktop/test/release-number.test.ts` and `apps/desktop/test/release-proposal.test.ts`, the first line of the prompt each holds | `rewritten` |
| `apps/desktop/src/daemon/release-number.ts` "read the repository's documents in that checkout" | `stands`, since the prompt's first line names the folder, which is then the worktree |
| `apps/desktop/src/daemon/release-proposal.ts` "read the repository's documents in that checkout" | `stands`, for the same reason |
| `apps/desktop/test/daemon-role-sessions-repository.test.ts` "runs the orchestrator at its judgment in the repository's main checkout" | `rewritten` |

### R4 an archive has git look inside a submodule

*Scope* item 6.

```
git grep -n -i -E "archive of a worktree still has git|워크트리의 보관은 여전히|worktree-archive.ts#contentOf|git looks inside each" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "The archive of a worktree still has git look inside each submodule" | `rewritten` |
| `docs/architecture.ko.md` *에이전트 어댑터*, the same sentence | `rewritten` |
| `apps/desktop/src/daemon/submodule-pointers.ts` "so a read that has git look inside a submodule says so itself" | `rewritten` |
| `apps/desktop/src/daemon/worktree-archive.ts` "so this git looks inside each" | `rewritten` |

### R5 what a body leaves out of a finding put off

*Scope* item 11, H6.

```
git grep -n -i -E "costsTaken|may tell of a hole nobody|defect nobody has mended|아무도 고치지 않은" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/github.ts` "The grounds of this and of a heavy decision leave out" | `rewritten` |
| `apps/desktop/src/daemon/settle.ts` "person, which may tell of a hole nobody has mended" | `rewritten` |
| `apps/desktop/src/daemon/chain/costs-told.ts` "A pull request's body (`github.ts#bodyRecords`) and the list" | `rewritten` |
| `apps/desktop/src/daemon/chain/put-off-costs.ts` "and why it costs what it does may tell of a hole" | `rewritten`, since a body no longer holds a withheld finding's grounds |
| `apps/desktop/src/daemon/chain/settlement.ts`, the comment on that end of the line and the reader of it | `stands`, since the end of the line keeps its form |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "since such a step holds no merge and its text may tell" | `stands`: a step that holds a finding stays out of the body whole. The rule on the body's findings is a rule change |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "and not the record's words, since they may tell" | `stands`, since it speaks of the settle's rows |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the same two sentences | `stands` |
| `docs/architecture.ko.md`, the sentence on a base merge taken back | `stands`: it speaks of files, and of no finding |

## Removes

- nothing
  why: each change adds a look or moves a start, and the readers, the rules and the cases it meets are rewritten where they stand. The mechanisms added are not gates of the pull request, and none stands in for one that could go

Framed 2027-01-01 by framer, before the build.
