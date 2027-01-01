# Phase 2: 1798667263-a-persons-act-holds-while-owlery-works

## What this phase found

**What each act decides by, and what the step after it then rests on.** Every value is read inside the act's turn of the worktree, after the wait.

| The act | What it decides by, read in its turn | What the next step rests on |
|---|---|---|
| The rename of a branch | The work item stands and is not archived, and its chain does not run (`work-item-setting.ts#renameTaken`); the name git gives, its branches, its upstream and what a remote holds (`worktrees.ts#planBranchRename`); the one `routing.md` that names the branch, and that no other directory names the new one (`renamed-routing.ts#routingFound`) | The turn lasts to the row of `routing.md` and to the store, so nothing else that takes that turn, and no word the daemon writes for the person, falls between. A git a person starts by hand holds no turn |
| The delete | The sessions the person was told of, before the turn (`archive-delete.ts#untoldSays`); what would be lost, by its stamp, in the turn (`daemon-work-items.ts`, `deleteOne`) | The same turn, to the store's own removal. No word is written meanwhile |
| The archive that removes the folder | The sessions, before the turn; what the archive keeps, by the plan's stamp, in the turn (`daemon-archive.ts`, `removed`) | The same turn, to the removal of the folder. A word that comes to be written meanwhile is refused, as before the change |
| A batch of line comments, a word on a record | The work item's branch, at the write (`daemon-line-comments.ts`, `commitBatch`; `daemon-word.ts#WordSubject.personWrote`) | A rename it waited for has the new name in the store by then |
| The dialog | One second since the press with no answer (`dialog-wait.ts#WAIT_SAYS_MS`) | The words go at the answer and at the dialog's next opening, whichever comes first |

**The order of two waits.** An act takes its place in the order of its repository's changes first, then the worktree's turn, then, for a rename and a delete, the order of the person's words. Nothing that holds a worktree's turn asks for a place in the first (read, over each caller of `queueChange` and of `inWorktree`). A removal of the repository that is pressed while a rename waits holds the releases from its press, stands behind the rename and runs after it (`daemon-branch-rename.test.ts`, "runs before a rename of the name alone").

**On the real path.** `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-wait-app.test.ts` exited 0: a commit from the Changes tab stood held by the repository's `pre-commit` hook, the rename pressed in the dialog said that it waits, and after the hook ended the index held no change and the branch of the new name held the commit and its own routing. `pnpm run screenshots` exited 0, and the dialog's two shots stand in `screenshots/`, read: the words fit the room, and the buttons stand where they stood.

**What bounds a wait.** A commit and a push are ended at 5 minutes each, another git command at 10 and a call of `gh` at 60 seconds, so a hook that never ends or a signing program that waits for a password holds an act no longer than that (the limits read in `bounded-git.ts` and `github.ts`, no hang run to its limit here). At the daemon's close the waiting act changes nothing, and the log says so.

**Departures from the frame, each judged against `frame/design.md` *Scope* 4 and 5 and S7 to S11:**

- A rename of an archived work item had no sentence today, though S8 asks for "the sentence it has today for that state": one whose folder was kept was carried out. It is refused in the words other acts have for that state. A rename of the name alone is still taken.
- A name another branch took while the rename waited gives the next free one, `-2`, as a rename that did not wait does. The person sees it in the lists, and no sentence says so.
- The delete's cases stand in `daemon-work-items-archive.test.ts`, which holds the deletes, and not in `daemon-work-items.test.ts`.
- An archive does not take the order of the person's words. A build that took it left a word sent during an archive without an answer until the archive ended, where six cases of `daemon-archived-record.test.ts` hold that it is refused at once.
- Four runs of cases renamed in the window beside a held commit of Owlery's, which can no longer happen: W1 and the two of W3 in `daemon-route-commit.test.ts`, and one in `daemon-branch-name.test.ts`. They now rename in a terminal, and Owlery's follow of that rename writes the same row. "sends no list read from a branch's old name" of `daemon-work-items.test.ts` no longer sends a rename of the name alone, whose order the new case holds.

- `docs/architecture.md`, "A chain's start takes the worktree's turn before it reads", is marked `rewritten` in R1 and stands as it was: each of its sentences is still true, and the new rule is the bullet after it, in both editions.

**Gaps of the frame filled, for the round to read:**

- A rename of the name alone runs at once, but behind a rename of the branch that was asked for before it and has not ended. That one would otherwise write its older name over the newer one.
- A word sent once a delete holds its last turn is refused once the delete has ended. Before the change it could be written into the folder being removed and answered as taken.
- The words of a dialog stand also where the act is slow by itself, since the daemon says nothing of its wait. They say "what the rename has to wait for" and name a commit as an example, so they are not false of a rename that waits for another change of the repository.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:** the words of S11 (`dialog-wait.ts#waitSays`) and the place of the turn's method, `daemon-word.ts#WordSubject.onWorkItem`.

**The room of the words.** Each of the four dialogs keeps room for four lines above its buttons from the opening on, so the buttons do not move when the words come and nobody presses the wrong one. The dialogs stand that much taller at rest, judged against `docs/design.md` *Components and their states*, the row "A dialog", which keeps each button where it was first drawn.

**Seen red against the base.** All 16 cases that carry #2198 in the six files below failed with the sources of the base. seen red:

```
agentic red --from 86a6f0dfa --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-branch-rename.test.ts test/daemon-work-items-archive.test.ts test/daemon-archive.test.ts test/daemon-word.test.ts test/daemon-line-comments.test.ts test/work-item-setting.test.ts -t 2198 > <scratch>/red.txt 2>&1'" apps/desktop/src
agentic red: red (exit 1 with the paths as 86a6f0dfa holds them, exit 0 at HEAD 84b988d71; 0 of 1 paths did not stand at 86a6f0dfa, and 1 files of HEAD's were taken out; 24.8s): a file HEAD holds under the paths did not stand at 86a6f0dfa, so a case that loads one fails at its import whatever the change did; read the failing line above
```

None of the six files loads the module the base lacks, `dialog-wait.ts`, and each failure was an assertion or a wait of its case. Two earlier runs showed four cases that passed at the base now and then, since they let the held git go before an act beside it could end. Each now gives such an act half a second and reads that it did not. The cases of the dialogs load that module, so the breaks of their files hold them.

**Breaks of each unit and each seam.** The calls stand in this order, each through the function `m`, and under them the line each call ended with. The runs of the built app had `OWLERY_BACKGROUND=1`.

```
D=apps/desktop/src
T="node scripts/test-in-electron.mjs"
m() { n=$1; f=$2; t=$3; shift 3; echo "== $n"; agentic mutate $D/$f --cwd apps/desktop --timeout 0 --tests "$t" --out <scratch>/mut-$n "$@" 2>&1 | grep -E "^(agentic|mutant|red|SURVIVED|baseline|no baseline|refused|not restored)"; }
m wait renderer/dialog-wait.ts "$T --project logic test/dialog-wait.test.ts --bail 1" \
  --replace "WAIT_SAYS_MS = 1000" "WAIT_SAYS_MS = 2000" \
  --replace "    clearTimeout(timer);
" "" \
  --replace '    place.textContent = "";
' "" \
  --replace "    ends();
    timer" "    timer"
m setting daemon/work-item-setting.ts "$T --project logic test/work-item-setting.test.ts --bail 1" --replace "if (held.item.archivedAt !== null) return" "if (held.item.archivedAt === 0) return"
A="$T test/daemon-branch-rename.test.ts test/daemon-work-items-archive.test.ts test/daemon-word.test.ts -t 2198 --bail 1"
m acts daemon/daemon-work-items.ts "$A" \
  --replace "this.word.onWorkItem(taken.held.item.worktree, LATE_RENAME, true, rename)" "rename()" \
  --replace "LATE_RENAME, true, rename" "LATE_RENAME, false, rename" \
  --replace "(this.renames.has(message.id) ? this.queueChange({ workItem: message.id }, rename) : rename())" "rename()" \
  --replace ".catch((error: unknown) => this.saidAtClose(message.id, String((error as Error).message)))" ".catch(() => undefined)" \
  --replace "this.word.onWorkItem(worktree, \"Nothing was deleted: the daemon closed before the delete's turn came.\", true, remove)" "remove()" \
  --replace "delete's turn came.\", true, remove" "delete's turn came.\", false, remove"
m word daemon/daemon-word.ts "$A" --replace "this.isClosed() ? Promise.reject(new Error(late)) : act()" "act()"
m archive daemon/daemon-archive.ts "$T test/daemon-archive.test.ts test/daemon-archived-record.test.ts -t '2198|R8' --bail 1" \
  --replace "archive's turn came.\", false, async" "archive's turn came.\", true, async" \
  --replace "await this.word.onWorkItem(worktree, \"Nothing was archived: the daemon closed before the archive's turn came.\", false, async () => this.removed(held, store, await read(), removal));" "await this.removed(held, store, await read(), removal);" \
  --replace "if (this.isClosed()) console.error" "if (!this.isClosed()) console.error"
P="$T --project app test/dialog-wait-app.test.ts --bail 1"
m dialog renderer/dialog.ts "$P" \
  --replace "  of.waits?.begins();" "" \
  --replace "  asking.delete(requestId);
  of.waits?.ends();" "  asking.delete(requestId);" \
  --replace "  forget(of.dialog);
  of.waits?.ends();" "  forget(of.dialog);" \
  --replace "  of.button.disabled = true;
  of.waits" "  of.waits"
m removal renderer/removal.ts "$P" \
  --replace ", waits: dialogWait(byId(\"remove-waits\"), WAITING_ACTS.remove)" "" \
  --replace ", waits: dialogWait(byId(\"sessions-waits\"), WAITING_ACTS.archive)" "" \
  --replace ", waits: dialogWait(byId(\"delete-waits\"), WAITING_ACTS.delete)" ""
m rename renderer/work-item-dialogs.ts "$P" --replace ", waits: dialogWait(byId(\"rename-waits\"), WAITING_ACTS.rename)" ""
m height renderer/index.html "$P" --replace "dialog .ends { min-height: 5.6em;" "dialog .ends { min-height: 1.4em;"
```

```
wait: agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (10.6s)
setting: red: the cases failed against the mutation (exit 1) (4.1s)
acts: agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (65.4s)
word: red: the cases failed against the mutation (exit 1) (17.8s)
archive: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (81.1s)
dialog: agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (84.1s)
removal: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (148.4s)
rename: red: the cases failed against the mutation (exit 1) (55.9s)
height: red: the cases failed against the mutation (exit 1) (38.4s)
```

The batch of line comments and the word on a record that read the branch at the write have no break of their own: the two cases that hold them failed against the base, as above.

**The waits hold on a slow machine.** With 2 seconds of sleep put before each held git and each hook notes itself and after it is let go, in `daemon-run.ts`, `chain-run.ts` and the three files whose cases write a hook, the cases of this phase and the rewritten ones exited 0 (30 passed): `node scripts/test-in-electron.mjs` over the eight daemon files and `test/dialog-wait-app.test.ts` with `-t "2198|S7|S11|1936|sends no list read from a branch|is made by the try of a rename"`. The sleeps were taken out again.

Cases that drive another program:

- `apps/desktop/test/dialog-wait-app.test.ts`, the four dialogs: each press and read stands on the page's own state, shown reached by the wait on the dialog, its button, its words or the status line before it; the answers come from the case, and the page keeps the request from the daemon. "says nothing of a wait where the answer comes at once": the page answers in the task after the press, and the read after the pause measures that no word came. "waits in the rename dialog": the rename stands on the commit the repository's hook holds, shown reached by the file the hook writes; the read of git stands on the commit of the branch's new name, shown reached by the wait on the branch's last subject.
- `apps/desktop/test/daemon-branch-rename.test.ts`, the seven cases of #2198: the second act stands on a git the case holds, shown reached by `held.waiting()` or by the first act's own wait, and on its place in the worktree's turn, shown reached by `sentBehind`; the reads after it stand on the answers and on `commitsEnded`. "holds back a commit asked for meanwhile" reads after a pause that a commit beside the rename would end within.
- `apps/desktop/test/daemon-work-items-archive.test.ts` and `apps/desktop/test/daemon-archive.test.ts`, the cases of S9 and S10: the delete and the archive stand on the commit and the push the repository's hook holds, shown reached by the file the hook writes, and on their place in the turn, shown reached by `sentBehind`; the reads after them stand on the answers, or on the end of the daemon's close.
- `apps/desktop/test/daemon-word.test.ts`, the reversals sent during a rename and during a delete, and `apps/desktop/test/daemon-line-comments.test.ts`, the batch sent during a rename: each stands on the held git, shown reached by `held.waiting()`, and on its place behind it, shown reached by the wait on the order it joins; the reads after it stand on the answers and on the commits, which the case waits for.
- `apps/desktop/test/daemon-route-commit.test.ts` (W1, W3) and `apps/desktop/test/daemon-branch-name.test.ts`, "is made by the try of a rename in a terminal": the rename in the terminal stands on the held commit, shown reached by the signing program's note or by `held.waiting()`; what follows stands on the lists that carry the new name.
- `apps/desktop/test/screenshots-rename-waits.ts`: the press stands on the plan that names the new branch, and the shot on the words of the wait, both waited for in the page.
- none in `apps/desktop/test/dialog-wait.test.ts`, a clock the case moves; `apps/desktop/test/work-item-setting.test.ts`, calls in the process of the case; `apps/desktop/test/screenshot-command.test.ts`, the list of the shots' names; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.test.ts`, the list and the passing-in of the new view; `apps/desktop/test/daemon-run.ts`, `sentBehind`, which waits on the turn or the answer; `apps/desktop/test/daemon-work-items.test.ts`, a request taken out of a case.
