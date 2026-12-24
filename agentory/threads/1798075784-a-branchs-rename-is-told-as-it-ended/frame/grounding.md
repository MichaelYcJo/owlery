# Grounding: a branch's rename is told as it ended, and its routing is committed again

Runs were made on 2026-12-24 with git 2.54.0, in repositories made in a scratch folder. `<scratch>` is that folder.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule on the daemon's own writes of `config` | The turn stays, and the sentences on a rename and a creation beside a held lock change |
| `docs/architecture.md` *Overall layout*, the rule that a subject stands in a module of its own | *Scope* item 1's module |
| `docs/architecture.md` *Records are committed to the repository*, the rule on a person's word | The tree is the store, and the waits are the word's (*Scope* item 5) |
| `docs/architecture.md` *Overall layout*, the rule that the daemon's close leaves no git at work | The close waits for the queue of changes, so a rename that hangs holds the close too. The limit bounds that wait |

## Facts

What produces #1926's symptom:

- F1. `git branch -m old new` with a held `config.lock` prints `branch is renamed, but update of config-file failed` and exits 128. New stands, old is gone, the worktree's `HEAD` names new, and the settings stay under `branch.old`. `executed`: `bash <scratch>/test_tmp_rename.sh`. Git moves the ref first and writes `config` last, outside the repository's reach.
- F2. The daemon reads the exit code alone. `apps/desktop/src/daemon/worktree-git.ts` throws on a code that is not 0, and `apps/desktop/src/daemon/daemon-work-items.ts` stores the new name only after the rename returned. This part stands in the repository, and it is what the frame changes. The comment on #1926 saw the same in a run.
- F3. A branch the daemon renames has no upstream, by the refusals in `apps/desktop/src/daemon/worktrees.ts`, so the settings left behind hold no upstream. They can hold others, such as `description`.
- F4. `git branch --track` with a held lock exits 1 with the branch made and no upstream. `git branch -D` exits 0 with a warning, the branch gone and its settings left. `executed`, as F1.
- F5. In the creation the making stands before the part that takes the branch back, in `apps/desktop/src/daemon/worktrees.ts`. The branch so stays, and a second creation finds it as a local branch and checks it out with no upstream.
- F6. `git branch --no-track` succeeds beside a held lock. `git branch --set-upstream-to` then fails with exit 1, and `git branch -D` succeeds. With no lock, the two commands leave the same two keys, `remote` and `merge`. `executed`: `bash <scratch>/test_tmp_back.sh`.

What git leaves when it is ended in the middle, by a `reference-transaction` hook that hangs at each of its calls. `executed`, as F1, with SIGTERM to git's process group:

- F7. In the calls before the old name is deleted, old stands and nothing changed but the branch's reflog, which git had moved to `logs/refs/.tmp-renamed-log`. A later rename succeeds beside that file.
- F8. In the `committed` call of that delete, neither name stands, and the worktree's `HEAD` names a branch that is gone. A hook that acts in `committed` alone and hangs, such as one that calls a server, reaches this state. It loses the branch.
- F9. In the calls for `HEAD` before its `committed` one, new stands and the worktree's `HEAD` still names old. In the `committed` call, the rename is whole but for `config`.
- F10. A held `HEAD.lock` in the worktree gives the state of F9's first sentence with no hook and no limit: exit 128, `branch renamed to new, but HEAD is not updated`. `executed`, as F6.
- F11. `git update-ref --stdin` with `create` for old and `delete` for new, in one transaction and with `core.hooksPath` at `/dev/null`, puts F8 and F10 back while `HEAD.lock` is still held. The worktree then reads clean on old, and the same rename succeeds after it. `executed`, as F6. The branch's reflog is not put back. The worktree's own reflog of `HEAD` stays.
- F12. A `git worktree list --porcelain` names the branch each worktree's `HEAD` names, a branch that is gone too. `executed`, as F6.
- F13. SIGTERM left no `.lock` file in any of these runs. SIGKILL left `packed-refs.lock` and the ref's lock. The bounded runner in `apps/desktop/src/daemon/worktree-stands.ts` sends SIGTERM first and SIGKILL two seconds later. `executed`, as F1.

The limit's number:

- F14. The rename took 0.03 seconds and the removal 0.02 seconds in a repository of 50,000 packed refs. `executed`, as F6. What lasts is a hook of the repository.
- F15. Outside the repository, two waits of git's own stand inside the limit: `core.filesRefLockTimeout`, 100 milliseconds, and `core.packedRefsTimeout`, one second, each by default and each the person's to raise. `executed`: `man git-config`. A `reference-transaction` hook has no limit of git's.
- F16. The turn's other writer, a push's write of the upstream, gives each of its git commands 60 seconds (`apps/desktop/src/daemon/github.ts`, `GITHUB_LIMIT_MS`). A commit has five minutes (`apps/desktop/src/daemon/worktree-stands.ts`).
- F17. A rename and a delete stand in the daemon's one queue of changes, beside the creations of every repository, and the close waits for that queue (`apps/desktop/src/daemon/daemon.ts`). A hung rename holds all of these, not only the turn the issue names.

What produces #1873's symptom:

- F18. `apps/desktop/src/daemon/daemon-work-items.ts` commits the rewritten routing once, writes a failure to the log, and keeps nothing that a later pass reads. `apps/desktop/test/daemon-release-left-out.test.ts` reproduces the refused commit with a hook. The defect stands.
- F19. A person's refused word is tried again in `apps/desktop/src/daemon/daemon-word.ts` by a pass every three seconds, with the waits of `apps/desktop/src/daemon/word-tries.ts`. The lists carry it as `wordOwed`, and `apps/desktop/src/renderer/view/decisions.ts` words it. What is owed is read from the worktree's record against HEAD's.
- F20. That path carries an uncommitted routing already, beside a word that is owed. It asks nothing of a routing where no word is owed. So the path fits, and lacks one reading, H3's.
- F21. The rename's commit waits for the same two causes as a word's: a running chain and a working session (`apps/desktop/src/daemon/work-item-setting.ts`, `apps/desktop/src/daemon/word-tries.ts`).
- F22. The work item's directory is found by the branch the worktree's routing names (`apps/desktop/src/daemon/decision-record.ts`), so a directory found by the work item's branch whose routing at HEAD names another is one whose new name no commit holds.
- F23. The commit moves the branch's head as today's does, so what it does to a cleared inspection does not change, but it can come later than the rename.

Structural assumptions:

- F24. The bounded runner takes a limit and an environment, and its module does not import the turns', the worktrees' or the word's module, so `apps/desktop/src/daemon/config-turns.ts` can use it. `apps/desktop/src/daemon/github.ts` holds another bounded runner and imports the turns' module, so using that one would make a circle.
- F25. The window's handler of `done` clears the status line for each `done`, and that of a refusal writes into it (`apps/desktop/src/renderer/renderer.ts`). So H1 needs no new place in the window.
- F26. No file under `apps/desktop/src` or `apps/desktop/test` may pass 1000 lines, and one past 800 is named (`scripts/file-sizes.mjs`). At the commit read, `daemon-word.ts` has 722 lines, `daemon-work-items.ts` 727, `worktrees.ts` 469, `renderer.ts` 959 and `daemon-word.test.ts` 538. `executed`: `wc -l`.
- F27. The stand-in of `apps/desktop/test/held-config-lock.ts` takes the lock away before the held write runs, so it cannot hold A1 or A9. It counts each `git branch --quiet` as a write, so it sees both commands of *Scope* item 3.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Try the rename again, or wait for the lock | A second `git branch -m old new` exits 128, since old is gone (F1). A wait has no end a lock file gives | It answers the symptom. What produces the wrong answer is the daemon's reading of the exit code (F2) |
| Treat git's words "branch is renamed" as success | Git prints them in the language of the daemon's locale | The refs say it exactly |
| After a half rename, go forward and point the worktree's `HEAD` at new | In F10 the lock that stopped git stops this write too | Putting old back touches no `HEAD`, and works while the lock stands (F11) |
| Run the putting back with the repository's hooks | The hook that hung hangs again, for another limit | It puts back a branch that stood before the command, so the hook has nothing new to judge. `apps/desktop/src/daemon/release-settle-worktree.ts` turns hooks off for a write of Owlery's own in the same way |
| Move the settings in `config` with one more command after the rename | The lock can still stand, so a sentence for the person is needed all the same | The sentence is needed anyway, and Owlery reads none of these settings (F3) |
| Keep the module that makes worktrees as the rename's home | The judgment of a half rename and the putting back would stand among the makings of a worktree | It is a subject of its own |
| Five minutes, the commit's limit | A person waits at the open dialog, and every creation waits behind it, for five minutes | A commit's hooks can run a repository's tests. A hook of a ref's transaction runs at each fetch and commit too |
| Remove a creation's branch after any failure of `git branch --track` | Git also exits with an error where another process made a branch of that name meanwhile, and the daemon would delete it | Two commands say which failed (F6) |
| Let the creation go on with no upstream | The person's branch tracks nothing, and nothing says so | A refused creation leaves nothing behind and can be asked for again |
| Keep the owed name in the store, or in memory | Memory forgets it at a restart, and the store can say what the tree does not | The tree says it (F22), as for a word |
| A second pass and a second list of failed tries for the name | Two commits of one worktree with one cause are tried and told twice | The word's path carries the routing already (F20) |
| A new field of the work item beside `wordOwed` and `routeOwed` | Each reader of the lists learns a third field for the same waits | H2's `of` says what waits |
| Answer an ended rename that moved the branch with an `error` | It is the symptom of #1926: an error over a branch that bears its new name | H1 |
| Keep the reason of an ended act in the log | #1926 asks that the person reads why | H1 |
