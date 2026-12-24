# Grounding: a hook that does not end holds one change, and no other repository's

Runs were made on 2026-12-24 with git 2.54.0 on macOS, in repositories made in a scratch folder, `<scratch>`. "Ended" there is SIGTERM to git's process group, and SIGKILL two seconds later where git still ran, as the daemon's bounded runner does it.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that the daemon's close leaves no git at work | *Scope* item 5: the close waits for the queue, so a git that does not end holds it, a branch's rename and removal among them |
| `docs/architecture.md` *Overall layout*, the rule on the daemon's own writes of `config` | The 60 seconds of a rename and of a branch's removal stay |
| `docs/architecture.md` *Overall layout*, the rule that a subject stands in a module of its own | The three new modules |
| `docs/architecture.md` *State lives in three places*, the rule that every ready worktree is named before it is removed | The daemon removes nothing but through git, so an ended git is given time to take back its own files (C3) |
| `docs/roadmap.md` *Releases and the tracker*, the conditions of an issue | *What the daemon could do beyond the issue* |

## Facts

What produces the symptom. Three things stand together:

- F1. A hook of the person's repository that does not end. It stands outside this repository, and no run of Owlery's makes it hang.
- F2. The daemon waits for git with no limit. `apps/desktop/src/daemon/worktree-git.ts` starts every git of its two runners with none. This stands in the repository, and is what both issues ask to change.
- F3. One promise orders the changes of every repository (`apps/desktop/src/daemon/daemon.ts`), and the close waits for its end. This stands in the repository, the title of #1935 names its effect, and neither issue asks to change it.

What #269 names, as the tree holds it:

- F4. `git branch -m` has had its limit since #1958. `git switch -c`, `git worktree add` and `git worktree remove` have none, so #269 still holds. The same git runs with no limit in a restore (`apps/desktop/src/daemon/worktree-archive.ts`: `worktree add` twice, `branch --no-track`, `add --intent-to-add`, `update-index`) and in the making of a ready worktree (`apps/desktop/src/daemon/ready-worktree.ts`).
- F5. `git status`, `git diff`, `git reset` and `git add` start the `post-index-change` hook, `git status` and `git diff` where they refresh the index. `git branch --no-track` and `git symbolic-ref` start `reference-transaction`. `git worktree lock`, `unlock`, `move`, `repair` and `prune`, and `git ls-files`, `rev-parse` and `log`, start none. `executed`: `python3 <scratch>/test_tmp_probe2.py`.
- F6. A delete reads its loss with `git status` before it removes anything, twice, inside its step of the queue (`apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/worktree-loss.ts`). By F5 a hook that hangs there holds the queue before `git worktree remove` starts. A limit on the three named commands alone leaves the symptom.
- F7. The modules *Scope* item 1 names start git by themselves with no limit, for commands F5 lists or that read files through a filter. `executed`: the second search of R1, and a read of each module's commands. `apps/desktop/src/daemon/github.ts`, `source-reads.ts`, `worktree-bases.ts` and `worktree-snapshot.ts` bound theirs already.

`git worktree add`, ended or refused:

- F8. In `post-checkout`, the worktree stands whole and git lists it. `git worktree remove --force` then removes it. `executed`: `python3 <scratch>/test_tmp_probe.py`, as each fact below with no other command.
- F9. In a `reference-transaction` or `post-index-change` hook, git takes back the folder and its entry at SIGTERM, and nothing stands.
- F10. While it writes files, git takes them back at SIGTERM, which takes time: with 60,000 files, ended after 1 second it was done within 0.7 seconds, and ended after 3 and after 6 seconds it was killed at the two-second mark. Then 3,149 and 23,294 files stood in a folder git no longer lists, so no command of git's removes them. `executed`: `python3 <scratch>/test_tmp_probe2.py`.
- F11. Killed at once inside a hook, git leaves an entry locked with the reason `initializing`. `remove --force` refuses it, and `--force --force` removes it, except where git had not yet written the folder's `.git` file.
- F12. A `post-checkout` hook that exits 7 or 128 makes `git worktree add` exit with that code, the worktree whole. So the exit code does not say what stands. A refusing `reference-transaction` hook makes it exit 128 with nothing left. `executed`: as F10.

`git switch -c`, ended or refused:

- F13. In `post-checkout`, and in the `committed` call for `HEAD`, the branch stands and the worktree is on it. A refusing `post-checkout` gives the same state with exit 1.
- F14. In the `committed` call for the branch, and in the calls for `HEAD` before its `committed` one, the branch stands and the worktree is detached. A hook that refuses there gives the same with exit 128. The next `switch -c` of the name is refused.
- F15. In the calls for the branch before `committed`, nothing changed.
- F16. No SIGTERM left a lock file. SIGKILL left the lock of the branch or of `HEAD` in two of the states.
- F17. A read runs every three seconds and queues a making of the branch each time it finds a commit and no branch (`apps/desktop/src/daemon/daemon-reads.ts`). With a limit alone, F14's and F15's states are tried again without end, and each try holds the queue for the limit. A branch of F13's state that is not stored at once is taken up at the next read as one Owlery did not make, so no delete removes it.

`git worktree remove`, ended:

- F18. With `--force` it starts no hook, no filter and no monitor. Without it, all of them run in a check before the first file goes, so ending it there changes nothing, and the next removal succeeds.
- F19. Ended while it deletes files, git still lists the worktree and a part of the folder stands. Without `--force` git then refuses it as changed, and with it the removal ends. Where the `.git` file is gone, `git status` and `remove --force` both fail; `git worktree repair` writes the file back, exits 1, and both then work. `executed`: `python3 <scratch>/test_tmp_probe2.py`, and the last by hand in a repository of three files.

The limit's number:

- F20. A worktree of 60,000 files took 12.3 seconds to make and 5.0 seconds to remove, on the owner's Mac while other work ran. `executed`: as F10.
- F21. Outside the repository, the number is bounded by the disk's speed, by the rate of the server and the network a smudge filter such as Git LFS fetches from, and by what the person's `post-checkout` hook does, an install of dependencies for one. None of the three has a figure. `unverified`: the person whose repository needs longer. The app gives a daemon it stops five seconds (`apps/desktop/src/main/daemon-client.ts`), which is why the close does not wait for this limit (E1).
- F22. A commit has five minutes, a ready worktree's setup 30, and a turn of `config` 60 seconds (`apps/desktop/src/daemon/worktree-stands.ts`, `ready-setup-run.ts`, `config-turns.ts`).

`git branch -m` and `git branch -D`, ended by the close:

- F34. SIGTERM to the process group of `git branch -m`, sent while a `reference-transaction` hook hung in each of its seven calls, ended git at once and left no lock file. In the first three calls, up to `prepared` of the old name's removal, the old name stood unchanged. In its `committed` call neither name stood, and the worktree's `HEAD` named the old one. In the later two calls before `HEAD` moved the new name stood and `HEAD` still named the old one, and in the last one both had moved, with the branch's section of `config` still under the old name. `executed`: a script in `<scratch>` on a repository with one linked worktree.
- F35. The same of `git branch -D`, in its four calls: the branch stood up to `prepared`, and was gone in `committed` with its section of `config` left. `executed`: as F34.
- F36. The rename and the removal of a branch already answer each of these states by what stands. The rename puts the old name back where git left neither or a half move, by git commands with the hooks off that each have a limit of their own, and names the commit where it cannot (`apps/desktop/src/daemon/branch-rename.ts`). The removal gives a sentence where the branch is gone and an error where it stands (`apps/desktop/src/daemon/worktree-loss.ts`). After a rename that stands, the routing's row and the store are written with no wait between them, and the next daemon finds a row that no commit holds. A delete removes the worktree, then the branch, then the work item from the store, so an error at the branch leaves the work item listed. A later delete finds no worktree there and goes on to the branch (`apps/desktop/src/daemon/daemon-work-items.ts`). The bounded runner takes the signal already, and starts nothing once it fired. `read`.

What one queue protects, for *Scope* item 7:

- F23. A new worktree's folder is `<worktrees root>/<name of the repository's folder>/<slug>` (`apps/desktop/src/daemon/worktrees.ts`), so two repositories whose folders bear one name share that folder. macOS compares names without case by default.
- F24. A block of ports is chosen against the blocks of every stored work item and ready worktree, and the choice waits on probes before the work item is stored (`apps/desktop/src/daemon/worktree-ports.ts`, `daemon-creation.ts`, `daemon-archive.ts`, `ready-worktree.ts`). Only the one queue keeps two choices apart.
- F25. The ids of work items and of requests, and each write of the store, are made without a wait (`apps/desktop/src/daemon/repositories.ts`), so they need no queue.
- F26. Three steps span repositories: the read of the archives' stores at the start, before the daemon listens, and the turns of the two holds, on the usage limit and on the work a chain is built after. The two turns start chains one after another, each in its worktree's own turn, which keeps two starts of one work item apart.
- F27. The work items of one request are of one repository, since one creation makes them.
- F28. A creation names its repository by any folder inside it, and every other change by a stored id (`apps/desktop/src/daemon/worktree-repository.ts` reads the first).

Structural assumptions:

- F29. The bounded runner gives what git printed as one text of 64 KB at most, output and errors together, while the runners of `apps/desktop/src/daemon/worktree-git.ts` give the output alone, up to 256 MB for some reads. So the new module has to serve both.
- F30. `apps/desktop/src/daemon/worktree-stands.ts` imports `worktree-git.ts`, so the runner has to leave it for `worktree-git.ts` to use it.
- F31. The work item's view already shows what waits for a commit, in one form (`apps/desktop/src/renderer/shared.ts`), and an earlier window reads an unknown `of` of `WorkItem.wordOwed` as a word of the person's. So H1 is a field of its own.
- F32. No file under `apps/desktop/src` or `apps/desktop/test` may pass 1000 lines, and 800 is the guide (`scripts/file-sizes.mjs`). At the commit read, `ready-worktree.ts` holds 702 lines, `daemon-work-items.ts` 706, `worktree-archive.ts` 659, `daemon.ts` 558, `daemon-creation.ts` 553 and `worktrees.ts` 492. `executed`: `wc -l`.
- F33. A ready worktree whose making failed is not made again while nothing it is made from changed (`apps/desktop/src/daemon/ready-worktree.ts`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The limits alone, with one queue for every repository | A checkout needs minutes, so its limit does. One repository's hook then still holds every other one for ten minutes, at each try | It answers the symptom. F3 stands in this repository and is changed. The owner can still take it (`frame/questions.md` Q1) |
| A limit on the three named commands alone | A hook at `git status` holds the delete before its removal starts | F6 |
| 60 seconds, as for the rename | A large checkout, a smudge filter's download or a hook that installs is ended each time, and that repository can never make a work item | F20, F21 |
| Five minutes, the commit's limit | As above, for a slower network | With item 7 the longer wait costs its own repository alone |
| No limit while git deletes or writes files, and one on the hooks alone | Git does not say which of the two it is doing | Ten minutes are far above both by F20 |
| Keep a worktree whose `post-checkout` hook was ended, and say so | A chain handed over runs in a worktree its repository did not finish preparing, and nobody reads the sentence | A creation that refuses leaves nothing, as one from an issue does today |
| Remove what an ended `git worktree add` left with the daemon's own removal of files | A wrong path removes a person's files, and the daemon removes nothing but through git | Git takes its own files back where it is given time (F10) |
| Finish a half switch by pointing `HEAD` at the branch | A hook that refused the move of `HEAD` is overruled | F14 gives one state for the hook that hung and the one that refused |
| Ask git's exit code whether the switch or the worktree was made | A refusing `post-checkout` exits with an error over a whole branch or worktree | F12, F13 |
| Try the branch of a first commit again at every read, or with a growing wait | Each try holds the repository for ten minutes | F17. The next commit and a rename are what can change the answer |
| Turn the hooks off for the person's creations | A worktree the hook would have prepared stands unprepared, and nothing says so | The hooks are the person's |
| Take the checkout out of the queue, and keep one queue | The folder, the branch and the ports are no longer held while git makes them, and a commit or a wait for a session in a step still holds every repository | It moves the hole and leaves F3 |
| One queue for each repository, and a claim on the folder's path for F23 | One more state to take and to free on every way out, for two clones that bear one name | They share an order |
| Hold the starts of chains in a queue of their own | A start then no longer waits behind a delete of its work item | They keep their repository's queue |
| Carry H1 in `WorkItem.wordOwed` | A window of an earlier build says that a word of the person's is not committed | F31 |
| End what Owlery takes back or puts back at the close too | A branch git left with neither name stays so, and the store names a branch that is gone | F34 |
| End a removal of a worktree at the close | Half a folder stays, and with its `.git` file gone git cannot read it | F18, F19 |
