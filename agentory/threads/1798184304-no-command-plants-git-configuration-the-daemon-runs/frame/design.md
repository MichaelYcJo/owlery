# Design: no command plants git configuration the daemon runs

The tree as read at `c9ab44828b7fc4c5c854fb0fbd68850ba8f4697c`.

## Scope

A role session's commands run under a sandbox. Two layers bound where they write: Claude Code's own sandbox, which Owlery turns on and whose profile Claude Code writes, and Owlery's own deny list, which it passes to that sandbox in the launch (`role-grants.ts#commandPlaces`: for a crafter, write the worktree, the repository's git folder and the scratch folder; refuse the git folder's `hooks` and `config`). Git reads which configuration, hooks and content filters it runs from the git directory the worktree's `.git` pointer, and each submodule's `.git` pointer, names. So a file that redirects or defines that configuration, written by a command, makes the next git in the worktree run a program the command named: `core.fsmonitor` on `git status`, a hook through `core.hooksPath` on `git commit`, `core.sshCommand` on `git fetch` (`frame/grounding.md` F5). The daemon commits records and reads the worktree between a role session's stages, and the person's own git, a pane's shell prompt and an editor also run there; one runs before the pull request.

**Every repository is open today, with no submodule of its own** (`frame/grounding.md` F13, measured). A command may write its own scratch folder. It builds there a folder that holds a ready `.git`, with a `core.fsmonitor` in the git directory's configuration, moves or symbolically links the folder into the worktree, and enters it in the index as a submodule (a gitlink); or it commits such a gitlink. The daemon's `git status` at the worktree's top, and the person's own, then enter that submodule and run the program its configuration names. This went through under both Owlery's deny list as it stands and a deny list of the git-control paths, because a move of a folder, a symbolic link and a committed gitlink do not write any named path.

Two measured facts say where a command's write reaches:

- Through the worktree's own git directory, Claude Code's own sandbox already refuses a command the pointer, the `config`, `hooks`, `objects`, `commondir`, `gitdir` and `config.worktree`, with Owlery's deny list naming only `hooks` and `config` (`frame/grounding.md` F2). So the boundary there is the platform's, not Owlery's, and it is unmeasured below Claude Code 2.1.341 (F8, contract rule 13).
- Through a submodule, nothing holds today: a command writes an initialized submodule's git files directly (F11), and the move, link and gitlink ways above reach any repository (F13). A deny list of paths cannot catch a folder moved or linked in, or a gitlink committed, because none writes a named path (F13).

A third fact sets the order. The daemon reads the worktree while a role session still works, for the Changes tab, the inbox and the badges, so a planted submodule runs before any read made at a stage's end. Git enters a submodule for `status`, for a `diff` that compares with the worktree, for `diff-index` without `--cached` and for `add --all`; under `--ignore-submodules=dirty` the first three enter none and run nothing planted, also where `.gitmodules` sets `ignore = none`, and still name a submodule whose commit moved (the coordinator's run and `frame/grounding.md` F15). `git add --all` takes no such option.

So the fix has three layers, as three phases, the cheapest first:

1. **The daemon's own git enters no submodule** (Phase 1). Each git command of the daemon that reads a worktree a role session may write passes `--ignore-submodules=dirty`, given at the one place the daemon's git starts pass. This closes the daemon's side by itself, at every moment, whatever the sandbox did. It does not cover the person's own git, nor the daemon's `git add --all` and the calls that must look inside a submodule, which Phase 3 holds.
2. **Refuse the write at Owlery's own source** (Phase 2). Owlery names, in the command grant's deny list, the places that redirect or define what git runs, so the direct writes are refused by Owlery's own code and not by the platform's default alone. This closes the direct writes to the worktree's and a submodule's git directories, for the person's git too; it does not close the move, link and gitlink ways, which write no named place.
3. **Read the gitlinks and the nested repositories, and stop the chain on a planted one** (Phase 3). This is the issue's own `Done when`, aimed at what fires. The read runs after each stage that writes, and before each git command of the daemon that enters a submodule whatever its options. It compares each entry with the daemon's record of the worktree, and stops the chain naming any the record does not hold. This catches the move, link and gitlink ways Phase 2 cannot, and is what tells the person not to run git there.

A refusal of the named places is not a deny list of `.git` name spellings, which is dropped in `frame/grounding.md` `## Alternatives dropped`: it refuses no worktree `.gitattributes` a crafter commits (a `.gitattributes` names a filter or driver, but the driver's command lives in a config file the sandbox refuses, so it names no program git runs — F5), and no `git commit`, in the worktree or inside a submodule, which writes the index, objects and refs and not a named place (F6, F12). The refusal has two new costs: a command no longer initializes a submodule during the session, nor makes a git repository of its own in the worktree, since both write a `.git` entry or a git directory's `config` there (F12); a repository that needs either has it done by its worktree setup, which runs outside the sandbox.

In:

1. **Phase 1 — the option on the daemon's git.** `submodule-pointers.ts`, which already gives each daemon git command its option on submodules, gives `--ignore-submodules=dirty` to each command that compares with the worktree: `status`, a `diff` with no revision or with one, `diff-index` without `--cached`, and `diff-files`. Today it gives the second `untracked` and `diff-index` `none`, under both of which git ran a submodule's `core.fsmonitor`, and gives `status` nothing (`frame/grounding.md` F15). A command that compares commits or the index alone keeps `none`, which enters nothing. Each start of git in the daemon that reads such a worktree passes through that rule; those that start git by another way than `bounded-git.ts#start` are the build's to bring to it, from the list of F16.
   - **What keeps looking inside a submodule.** `worktree-loss.ts#readLoss` lists what deleting a work item would lose, and a submodule's changed files are part of that (#2019). `worktree-archive.ts`, which stores a worktree before its folder goes, reads the same. Each keeps its `status` without the option, and from Phase 3 on runs it only after the read of item 3 passed for that worktree at that moment; where the read names an entry, the caller says that the submodule was not read and names it, and runs no git inside it. Until Phase 3 these two calls stand as they are today.
   - **The snapshot of a turn** (`worktree-snapshot.ts`) is written while a session works, so a command could bring a gitlink in between a read and the `git add --all` after it. It leaves out the gitlinks its copy of the index holds and asks for no read. A turn then shows no submodule whose commit moved until the move is staged.
   - **`git add --all` by the daemon** (`merge-take-back.ts`, `index-acts.ts`, `daemon-adoptions.ts`, `release-settle-worktree.ts`, by the search of F16) enters a submodule and takes no such option. From Phase 3 on, each that runs in a worktree a role session may write runs only after the read of item 3 passed. Until Phase 3 they stand as they are.
   - **What a person no longer sees.** The Changes tab and the badges name a submodule only where its commit moved. A submodule whose files changed and whose commit did not is no longer named as changed. The window says nothing of it: the daemon cannot know of such a change without entering the submodule, so a line could only be shown for every submodule at all times, which says nothing of the state. `docs/architecture.md` states it (`## Rule changes`), and the person's own `git status` in a pane shows it as before.
2. **Phase 2 — the command grant's deny list** names, beside `hooks` and `config`, the places below, in `role-grants.ts#commandPlaces` and the daemon's resolution of them at the session's start in `daemon-role-sessions.ts#commandsOf`, where the pointer the daemon reads is still its own (`frame/grounding.md` F9). This is the same subject as the existing refusal, not a new module.
   - of the worktree: a `.git` entry at any depth, the worktree's own pointer and each submodule's among them, and one a command would make for a folder that is no submodule yet;
   - of the per-worktree git directory: `commondir`, `gitdir` and `config.worktree`;
   - of the git folder: `info/attributes` and `objects/info/alternates`;
   - of each submodule's git directory at any depth below `modules` of the per-worktree git directory and of the git folder: `config`, `hooks`, `config.worktree`, `commondir`, `gitdir` and `info/attributes`. `modules` is not refused whole, so a commit inside a submodule still writes its index, objects and refs (F12).

   The submodule places are named by pattern, not by the submodule's name, so they hold for one initialized or made after the session's start; the sandbox of Claude Code 2.1.341 honoured a `**` in a deny entry (F12).
   - **`.codex` among the names of a file another program runs** (`run-files.ts`, `RUN_NAMES`). OpenAI's documentation of Codex says that a trusted project's `.codex/config.toml` and `.codex/hooks.json` hold hooks Codex runs, so a stage that leaves one is named as it is for `.claude`. It joined this phase from the inspection of #469 (the newest comment of #470).
3. **Phase 3 — the planted-gitlink read**, a subject of its own in `apps/desktop/src/daemon/planted-gitlinks.ts`. It keeps the daemon's record of a worktree's entries (H1), reads the entries the worktree holds and judges each against the record (H2), and the chain stops on its verdict with the words a person reads (H3). The build names its units.
   - **What it reads.** The gitlinks (git's mode `160000` entries) of the index and of HEAD, and each nested repository that stands untracked, since the daemon's `git add --all` makes a gitlink of one. It lists them by `git ls-files --stage`, `git ls-tree -r HEAD` and `git ls-files --others --exclude-standard`, none of which entered a submodule or ran what one's configuration named (`frame/grounding.md` F14). With `--directory` the last hides a repository inside an untracked folder. Inside an entry the record holds as it stands, the same listings run with no monitor of files and no fetch, since a stage can plant a repository there too. An untracked link to a repository is no entry, since git takes it as a link and enters nothing. For each it reads, as files and with no git run inside an entry it names: whether the folder is a link; the `.git` it stands on, a file or a folder; the git directory that names; and that directory's configuration, with the files it includes, `commondir`, `config.worktree` and `hooks`.
   - **What it compares with.** The record of H1, which the daemon takes at each stage's start, before the stage's session starts. It stands still from then until the read after the stage passed or the person continued its stop. Outside that time no role session's command has written since the last read, so what the worktree holds is the person's or the setup's, and a read asked then names nothing. An entry is named where the record does not hold it with the same `.git`, git directory and configuration. A gitlink whose folder holds no `.git` has nothing git would run, and is not named, so a branch that adds a submodule passes until something initializes it.
   - **The way on for a legitimate submodule.** One that the worktree's setup or the person initializes while no stage's session works is in the next record. One the person initializes in a pane while a session works is named by the read, since the read cannot tell who wrote it. The stop gives both ways (H3): the person removes the entry and continues the chain, or continues it with the entry standing, and the next stage's record then holds it. No party but the person continues this stop.
   - **When it runs.** After each stage whose grant writes, as the daemon's first act in the worktree; and, from the stage's start until its read passed or the person continued, before each git command of item 1 that enters a submodule whatever its options, `git add --all` and the two reads that look inside among them, before the merge of the base and its take-back, the staging of a submodule by name, a push, and each commit the daemon makes in the worktree, whose hooks may run a git that enters one, at that moment.
   - **What it costs.** The three listings read the index, HEAD's tree and the untracked folders of the worktree, as the daemon's `status` already does at the same moments, and each entry adds the read of its files, the `git config` that lists what its configuration includes where its text names an include, and the four gits that list what stands inside it, for several entries beside each other. In a worktree with no gitlink and no nested repository it adds the three listings alone. No figure was measured for a large worktree; the build measures the read on this repository's own worktree and writes the time in its phase record.
4. The rule in `docs/architecture.md` *Agent adapters* and its Korean edition (`## Rule changes`), stating the three layers.

Out:

- **A pin of the daemon's git to a trusted git directory**, an earlier draft's choice. Dropped: it protects the daemon's git alone, not the person's own git in the worktree (`frame/grounding.md` F7, `## Alternatives dropped`).
- **`--ignore-submodules=all` on the daemon's git.** It hides a submodule whose commit moved, which `docs/aicd.md` *The three states, as Owlery reads them* has the daemon name whatever git's settings say; `dirty` still names it (`frame/grounding.md` F15).
- **The option alone, as the whole fix.** It leaves the person's own git, the daemon's `git add --all` and the reads that look inside a submodule, which Phases 2 and 3 hold.
- **A refusal of a worktree `.gitattributes`**, which a crafter writes as the repository's work and which names no program git runs (`frame/grounding.md` F5).
- **The file tools' writes**, which issue #469 (release 0.20.0, item 3) governs; its design leaves the `.git` and `.gitattributes` refusal of the file-tool grant as it stands and names this work for the commands' side (`frame/plan.md` *Overlap with the release*).
- **The person's own git before the read's stop.** While a role session works and until the read after its stage, the daemon's own git enters no submodule (Phase 1), and its git that must enter one waits for the read (Phase 3). The person's own git in a pane or an editor is the person's act: it enters a planted submodule where the person runs it in that time. The stop's words tell the person not to run git in the worktree until the named entry is gone (A7). Holding the person's own act is not within the daemon's reach and is no part of this work.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| B1 the daemon's reads enter no submodule | Given a worktree with an initialized submodule whose configuration names a program in `core.fsmonitor`, and whose `.gitmodules` sets `ignore = none`. When the daemon reads the worktree for the Changes tab, the badges, a stage's uncommitted paths or a diff against a commit, while a role session works or after it. Then the program does not run. | a case of `submodule-pointers.ts` for each form of command; a daemon case with such a submodule that reads the Changes tab's files, red before the change, where `status` and `diff` with one revision ran the program (`frame/grounding.md` F15) |
| B2 a moved submodule is still named | Given a submodule whose commit moved in the worktree. When the daemon reads the worktree's changes. Then the submodule's path is among them. | a case of `submodule-pointers.ts` and the cases `docs/aicd.md` *The three states, as Owlery reads them* names for that rule, which stay green |
| B3 a submodule with changed files alone | Given a submodule whose files changed and whose commit did not. When the daemon reads the worktree's changes for the Changes tab and the badges. Then the submodule is not among them, and the window shows no line for it. | a daemon case; the sentence of the rule in `docs/architecture.md` |
| B4 what looks inside waits for the read | Given a worktree a role session may write. When the daemon is to run `git add --all` there, but for the snapshot of a turn, the merge of the base or its take-back, the staging of a submodule by name, a commit or a push, or the `status` of the deletion's loss or of the archive. Then, from Phase 3 on, it first runs the read of *Scope* item 3; where the read names an entry, the git does not run and its caller is told why with the entry named, the archive is refused with it, and the loss names the entry as one Owlery did not look inside. | a daemon case for each caller of the list of `frame/grounding.md` F16 that runs in such a worktree, red without the read |
| A0 a submodule's git files are refused | Given a repository with a submodule, a linked worktree with it initialized, and a crafter's command. When the command writes the `config`, `hooks`, `config.worktree`, `commondir` or `info/attributes` of the submodule's git directory or a nested one's, writes or replaces the submodule's `.git` pointer, makes it anew after renaming the submodule's folder away, makes a new folder with a `.git` entry, or initializes a registered submodule. Then the sandbox refuses each write. A commit inside the submodule still runs. | a module case of `commandPlaces` for the patterns; the Phase 2 run on the real path, red before the change where each write went through (`frame/grounding.md` F11) |
| A1 the worktree's git-control writes are refused | Given a crafter's command that writes the worktree's `.git` pointer, or the git directory's `commondir`, `gitdir`, `config.worktree`, `info/attributes` or `objects/info/alternates`. When it runs. Then the sandbox refuses it, because Owlery names each place. | a module case; the Phase 2 run on the real path, red for `info/attributes` where the deny list names only `hooks` and `config` (`frame/grounding.md` F3) |
| A2 legitimate work still runs | Given a crafter's command that commits in the worktree or inside a submodule, or writes a worktree `.gitattributes`. When it runs. Then the sandbox allows it. | a module case; the Phase 2 run on the real path (`frame/grounding.md` F6, F12) |
| A3 a place that does not stand yet | Given a worktree whose `config.worktree` does not exist, or whose `.git` pointer was removed, and a command that creates it. When it runs. Then the write is refused, the deny list naming the place whether or not it stands. | a module case; the Phase 2 run on the real path (`frame/grounding.md` F2, F4) |
| A5 a planted gitlink is caught | Given a crafter's command that moves, or symbolically links, a ready `.git` folder from the scratch folder into the worktree and enters it in the index, or commits such a gitlink. When the stage ends. Then the Phase 3 read finds an entry the daemon's record does not hold, and the chain stops naming it. No git of the daemon's has entered it. | a daemon case that plants the gitlink and reads the chain stopped, red without the read; the Phase 3 run on the real path, where before the change the daemon's `git status` ran the planted program (`frame/grounding.md` F13) |
| A6 a legitimate submodule has a way on | Given a branch that adds a submodule. While nothing initialized it, its folder holds no `.git`, and the read names nothing. Where the worktree's setup or the person initialized it while no stage's session worked, the record holds it, and the read names nothing. Where the person initialized it in a pane while a session worked, the read names it, and when the person continues the chain with it standing, the next stage's record holds it. | a daemon case for each of the three; the Phase 3 run on the real path for the first two |
| A8 a nested repository that stands untracked | Given a command that moved a folder with a ready `.git` into the worktree and entered nothing in the index. When the stage ends, or the daemon is to run `git add --all`. Then the read names the folder, and no `git add --all` of the daemon's makes a gitlink of it. | a daemon case, red without the listing of untracked nested repositories |
| A7 the stop tells the person | Given a stage the Phase 3 read stopped. Then the chain's stop holds the words of H3. | a case of the stop's words; the line the person reads |

## User flow

The user is the person who runs a work item's chain. The flow the work changes is the chain's stop: where a stage leaves an entry the daemon's record does not hold, the chain stops, the person reads which entry and what to do, and either removes a new one, puts back one that changed, or keeps it as their own, and continues the chain. The work owes `user-flow.md`. A command's refused write (Phase 2) and the daemon's option (Phase 1) change no flow.

## What the daemon could do beyond the issue

- **Name the entry on the work item's line while the session still works.** The daemon could run the read of *Scope* item 3 at each of its own reads of the worktree, and show the entry before the stage ends, so the person is told not to run git there sooner. It costs three listings at each read of the Changes tab. Not taken: the stage's end is the first moment the chain can stop.
- **Offer to remove a named entry.** The stop could carry an act that takes the entry out of the index and moves its folder to the kept copies. It costs an act that removes a person's folder on a judgment the read cannot make. Not taken.
- **Read a submodule's changed files without entering it**, by the daemon's own walk of its index against its files, so the Changes tab names such a submodule again. It costs a reader of git's index format for one line of the tab. Not taken.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The daemon's record of a worktree's entries: for each gitlink and each nested repository, its path, whether its folder is a link, the `.git` it stands on, the git directory that names, and a digest of what *Scope* item 3 reads of that directory. The daemon takes it at each stage's start, before the stage's session starts, and reads against it until the read after the stage passed or the person continued its stop. It outlives the daemon, so a daemon that ended during a session reads the record taken before it. Where the record does not read, or the read before the stage failed, each entry that holds a `.git` is named once, as one Owlery does not know of. The form and the place are the build's. | Phase 3's read (H2) |
| H2 | The read's verdict for a worktree at a moment: that it passed, or the entries it names, each with its path and what differs from the record; or that it could not read, with git's words, which its readers take as a named entry. The form is the build's. | the chain, which stops on a named entry (H3); each caller of B4, from Phase 3 on |
| H3 | The chain's stop for a named entry. Its words name each entry's path from the worktree's top and the git directory it stands on, say that git run in the worktree would run what that directory's configuration names, say not to run git in the worktree until a new entry is gone or the settings and hooks of a changed one are read, and give the two ways on: remove a new entry, or put back one that stood before and changed, and continue the chain; or, where the entry or its change is the person's own, continue the chain with it standing. They never have the person delete one that stood before. No party but the person continues this stop: not the delegated run under `Automation` `yes`, and not the orchestrator. The stop is raised and continued as the chain's other stops are; the full text is the build's. | the person, where the chain's stops are read |

## Rule changes

- add
  file: docs/architecture.md
  section: Agent adapters
  to: A bold rule of the first layer: a read the daemon makes of a worktree's changes enters no submodule, so it runs nothing a submodule's configuration names. It says why a git that looks inside a submodule runs that configuration, and with which git it was measured; that the Changes tab, the Files tab and the badges name a submodule where its commit moved, whatever git's settings hide, and not where its files alone changed; and what still looks inside: the list of what a deletion would lose, an archive, a `git add` of a submodule and a merge of the base, each of which first asks for the read of the third layer. It carries a `check:` line naming its cases.
- add
  file: docs/architecture.md
  section: Agent adapters
  to: A bold rule of the second layer: a crafter's commands are refused each file and folder that decides what git runs in the worktree or in one of its submodules. It names those places, those of *Scope* item 2 with the git folder's `modules` whole and every worktree's `commondir`, `gitdir` and `config.worktree`; says that a command initializes no submodule and makes no repository in the worktree, and that a move, a link and a committed gitlink still pass, which the read of the third layer names; and says that the sandbox of Claude Code 2.1.341 honoured the patterns, with git 2.54.0 on macOS 26.6, and that no earlier version was tried. It carries a `check:` line naming its cases.
- add
  file: docs/architecture.md
  section: Agent adapters
  to: A bold rule of the third layer: after each stage whose role writes, the daemon reads the gitlinks and the nested repositories of the worktree and stops the chain, naming each, where one is new or changed since the stage began. It says how a command brings one in and what git then runs; what the read covers and compares; that the person deletes a new one, puts back a changed one, or continues the chain with either standing, that one git no longer lists whole is named once, that no other start passes the stop, and that the stage's commit, and that of what a failed stage asked or changed on the machine, waits for it; which of the daemon's gits ask for the same read, and until when; and that a daemon that ends during the stage leaves its record to the next. It carries a `check:` line naming its cases.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: The rule on the sandbox of a role session's commands has a crafter write the git folder less its `hooks` and `config`.
  to: It has a crafter write the git folder less the places in it and in the worktree that decide what git runs, which the rule of the second layer names.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: The rule on the files another program runs lists the names of the class without `.codex`.
  to: It lists `.codex` too, from which Codex takes settings and hooks in a project the person trusts.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: The Korean edition of the same two rules.
  to: The Korean edition of the same two changes.
- add
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  to: The Korean edition of the same three rules, each carrying the same `check:` line.

## Statements of a rewritten fact

### R1 what bounds a command from making git run a program it named

The *Scope* edge: refusing the git folder's `hooks` and `config` does not keep a command's configuration out of the git that runs in the worktree; the worktree's and each submodule's `.git` pointer, the git directories' control files, and a gitlink a command moves, links or commits in, all reach it, and the work names them and reads the gitlinks.

```
git grep -n "plants no" -- apps/desktop/src
git grep -n "refused the git folder" -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-role-sessions.ts` the `commandsOf` doc comment, "refused the git folder's `hooks` and `config`, so a command plants no" | `rewritten`: the comment is to name the places the grant refuses, say the daemon also reads the gitlinks a stage leaves, and say on which versions the cases were run, and no more |
| `apps/desktop/src/daemon/role-grants.ts` the `commandPlaces` doc comment, "the scratch folder, and is refused the git folder's `hooks` and `config`." | `rewritten`: the comment is to name the places the grant now refuses beside `hooks` and `config` |

### R2 which option on submodules a daemon git command takes

*Scope* item 1: a command that compares with the worktree takes `dirty`, where a `diff` with one revision took `untracked`, `diff-index` took `none` whatever it compared, and `status` and a `diff` with no revision took nothing.

```
git grep -n -e "ignore-submodules" -e "ignoreSubmodules" -- apps/desktop docs scripts pr-check
git grep -n -e "untracked" -- apps/desktop/test/submodule-pointer-cases.ts apps/desktop/test/submodule-pointers.test.ts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/submodule-pointers.ts` the comment at the file's head, "What the daemon's git is told of submodules" | `rewritten` |
| `apps/desktop/test/submodule-pointer-cases.ts` the examples told `untracked`, and its type of what a command is told | `rewritten` |
| `apps/desktop/test/submodule-pointers.test.ts` "is an untracked file at the pointer's commit: neither the Changes nor the Files tab marks the submodule (S9)", and the cases beside it that hold a submodule marked for a changed file inside it | `removed`, `## Removes` row 1 |
| `apps/desktop/src/daemon/merge-drops.ts` and `apps/desktop/src/daemon/merge-resolution.ts`, "`git show --remerge-diff --no-renames --ignore-submodules=none`" and the command beside it | `stands`: the command compares commits, enters no submodule, and keeps `none` |
| `apps/desktop/test/daemon-branch-facts.test.ts`, `apps/desktop/test/daemon-reads-build-commits.test.ts`, `apps/desktop/test/pr-check-records.test.ts`, the lines that hold `show` and `log` with `--ignore-submodules=none` | `stands`: commands over commits keep `none` |
| `apps/desktop/test/merge-drops.test.ts` and `apps/desktop/test/submodule-pointers.test.ts`, the lines that set `diff.ignoreSubmodules` | `stands`: the option still stands over the setting |
| `docs/aicd.md` *The three states, as Owlery reads them* and its Korean edition, "A submodule's moved pointer is a change like any other, and no setting of git hides it." and the rule on a merge's resolution above it | `stands`: a moved pointer is still named under `dirty` (`frame/grounding.md` F15) |
| `pr-check/lib/gitcmd.py` and `pr-check/lib/merge_resolution.py`, the check's own rule for the option | `stands`: the check runs on a pull request's checkout and in no worktree a role session writes |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The cases that hold a submodule marked in the Changes tab and the Files tab for a changed file inside it, where its commit did not move | `apps/desktop/test/submodule-pointers.test.ts` | The behaviour goes by *Scope* item 1: the daemon no longer enters a submodule to learn of it. The case of B3 holds what takes its place, that such a submodule is not marked; the cases of B2 keep the moved pointer named. |

Framed 2026-12-25 by framer, before the build.
