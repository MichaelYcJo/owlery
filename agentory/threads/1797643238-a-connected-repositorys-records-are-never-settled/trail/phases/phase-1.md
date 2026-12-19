# Phase 1: 1797643238-a-connected-repositorys-records-are-never-settled

## What this phase found

**The frame holds.** It was read against the tree at `55edc2557` before the build: G2's two readers in `apps/desktop/src/daemon/settle.ts`, G3's path of a commit in the main checkout (`worktree-stands.ts`, `daemon-adoptions.ts`, `daemon-repositories.ts`), G5's `routing-declaration.ts#declaredBranch`, and the refusal of a request the table does not know (`daemon-handlers.ts#refuseUnknown`), which A12 stands on. `frame/plan.md` *Judgments of the run* holds no correction row. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A gap of the frame, filled: the window's table of answers.** `apps/desktop/src/renderer/renderer.ts#HANDLERS` is typed over every kind of `ServerMessage`, so H1's `settlePlan` fails the typecheck until the window names a handler for it. The phase added a handler that lets the answer go, with a comment that no dialog of the window asks the plan yet. Phase 2 replaces that handler with the dialog's own. *Scope* item 6 gives `renderer.ts` the dialog's wiring and nothing else, and this handler is the least of that wiring that lets phase 1 stand on its own. Reader: phase 2's builder, and the round.

**Gaps of the frame, filled: entries under `threads/` A1 does not name.** A1 names a directory whose `decisions.md` is a link or cannot be read, and a file under `threads/`. The plan takes the rest from the close's reader (`settle.ts#readCommit`, G2), so the removal and the close read one rule (A3): an entry under `threads/` that is itself a link is kept with the reader's reason, and so is a `threads/` that is a link, as the one kept entry `agentory/threads`; a submodule entry under `threads/` is neither removed nor kept, as a file is; a `routing.md` that is not a file of the commit, a link or a submodule, declares no branch, as `decision-record.ts#workItemDirectories` reads one. Reader: phase 2's dialog, which shows a kept entry as A1 shows Z, and the round.

**Gap of the frame, filled: a checkout on a branch with no commit.** H1 gives `commit` as C's full id, and such a checkout has no C. The plan answers `commit` as the empty text and is blocked with A6's first sentence, since such a branch holds no records root. Reader: phase 2's dialog, and the round. Judged against H1 and A6.

**Gap of the frame, filled: a folder that is gone (A13).** Git started in a folder that is gone gives no words of its own, only Node's `spawn git ENOENT`. The plan throws `The repository's folder is gone: <folder>` there, and gives git's words for a commit git cannot read. Reader: phase 2's dialog, which shows the daemon's sentence in place of the parts, and the round.

**Gap of the frame, filled: the sentence of A6's last condition.** It names each path git lists, the first five by name and the rest counted, so a removal stopped between its `git rm` and its commit (A9) names the paths it left without a sentence of every file. Reader: the person, through phase 2's dialog.

**A choice from a `left to the build` row of *Alternatives considered*: the readers over the reading of a commit.** The close's reader, `settle.ts#readSettledAt`, now reads through the new `settle.ts#readCommit`, and the command's reader, `settle.ts#readSettle`, stands as it is, since it reads the working tree. The close and the removal so read one loop of G2's rule, and the cases of `apps/desktop/test/settle.test.ts` hold what the close's reader gives, unchanged. The close's reader passes `released` false, so it reads no record of a directory the release tag holds, as before. Reader: the round.

**A choice from a `left to the build` row of *Alternatives considered*: the comments that state what the work changes.** Beyond the head of `settle.ts`, the phase rewrote the head of `apps/desktop/src/shared/protocol.ts`, which lists the protocol's modules, the comments of the two requests and the answer there, the head of `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, which lists the parts it builds, and the description of the new part in `apps/desktop/src/daemon/daemon-parts.ts#DaemonParts`. The search that listed the places: `git grep -n -i "removes no directory\|removes nothing\|no request that removes\|runs no settle" -- apps/desktop/src apps/desktop/scripts apps/desktop/role-bundle`, which printed `settle.ts`'s head before the change and no other line on the settle after it. It is a sample of the places that state it in other words. The comments that list the repository menu's entries are phase 2's. Reader: the round.

**A departure from the frame: A9's close has a case.** A9 gives the daemon's close in the middle of the commit to a reading of A8's cases. The phase wrote a daemon case for it, since the call that hands the daemon's commit bounds to the removal is a seam this phase wires (`daemon-settle.ts#SettleSubject.settleRecords`), and no case would fail where that call dropped the bounds. Judged against `skills/implement/SKILL.md` *Break each seam the change touches*.

**For phase 2.** H1 stands in `apps/desktop/src/shared/protocol-settle.ts` (`SettlePlan`, `SettleKept`, `SettleRow`) and `apps/desktop/src/shared/protocol.ts`. The sentences a client meets are the exports of `apps/desktop/src/daemon/settle-removal.ts`: `SETTLE_CHANGED_SAYS` (A7), `NOTHING_TO_REMOVE_SAYS` (A5), `NO_ROOT_SAYS` and `NO_BRANCH_SAYS` (A6), and `SETTLE_SUBJECT` (H2). The row of a directory the checkout's branch declares has `line` null and opens with "its routing.md declares the branch". A daemon of an earlier build answers `planSettle` with an `error` marked `unknown`, from the table's refusal. Each removal waits in the queue of the main checkout's changes (`daemon.ts#Daemon.queueChange`).

Each new case is a case of a unit that did not stand before the phase, so each was shown red by `agentic mutate`, with `<scratch>` the phase's scratch directory. The mutants of the removal module, under its process cases; mutant 13, which took the guard of a `routing.md` that is no file of the commit out, survived, and the case of A1 gained a submodule at `5-z/routing.md`:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace 'branch !== null && declared.get(directory) === branch ? [ownWork(branch)] : []' 'false ? [ownWork(branch)] : []' --replace '...(unread === null ? [] : [{ line: null, why: unread }])' '...[]' --replace 'if (branch === null) return plan(reading.commit, removes, keeps, NO_BRANCH_SAYS);' '' --replace 'if (under !== null) return' 'if (false) return' --replace 'if (differing.length > 0) return' 'if (false) return' --replace '"--untracked-files=all", "--", threads]' '"--untracked-files=no", "--", threads]' --replace 'if (plan.blocked !== null) throw new Error(plan.blocked);' '' --replace 'if (first === undefined) throw new Error(NOTHING_TO_REMOVE_SAYS);' 'if (first === undefined) return;' --replace 'await git(folder, ["checkout", plan.commit, "--", ...paths]).catch(() => undefined);' '' --replace '"-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER, "--", ...paths]' '"-m", SETTLE_SUBJECT, "--", ...paths]' --replace '"commit", "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER, "--", ...paths]' '"commit", "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER]' --replace 'if ((await git(folder, ["diff", "--cached", "--quiet", "--", ...paths])).code !== 0) throw new Error(committed.ended);' '' --replace 'if (parts.length !== 2 || parts[1] !== ROUTING_FILE || !FILE_MODES.includes(mode)) continue;' 'if (parts[1] !== ROUTING_FILE) continue;' --replace 'const PATHS_NAMED = 5;' 'const PATHS_NAMED = 6;' --replace '.sort((a, b) => byPath(a.directory, b.directory))' '' --replace 'if (paths.length <= PATHS_NAMED) return named(paths);' 'return named(paths);' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts --bail=1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-removal-2
agentic mutate: 16 mutants, 15 red, 1 SURVIVED, 0 with no verdict (1258.5s)
```

Mutant 13 again, after the case gained the submodule, red on the case of A1 at `settle-removal.ts`'s throw for a blob git cannot read:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace 'if (parts.length !== 2 || parts[1] !== ROUTING_FILE || !FILE_MODES.includes(mode)) continue;' 'if (parts[1] !== ROUTING_FILE) continue;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-removal-3
red: the cases failed against the mutation (exit 1) (9.7s)
```

The mutants of the reading of a commit and of the close's reader over it, the seam `settle.ts#readSettledAt` calling `settle.ts#readCommit`, under `apps/desktop/test/settle.test.ts` and the removal's cases. The read with `released` left true was red on the A4 case's read of the close's reader, and a `threads` link left unread on `settle.test.ts`'s case opening "names a directory that is a link". Mutant 6, which took the arm `directory.unread !== null ||` out of the close's filter, survived: a directory the reader cannot read holds no row, so the arm decided nothing, and commit `fcad0b883` removed it:

```
agentic mutate apps/desktop/src/daemon/settle.ts --replace 'if (!released && before.has(directory)) continue;' '' --replace 'if (mode !== "040000" && mode !== "120000") continue;' '' --replace 'else if (head.links.has(`${id}/${RECORD_FILE}`)) read(' 'else if (false) read(' --replace 'read((error as Error).message);' 'throw error;' --replace 'readCommit(folder, revision, false)' 'readCommit(folder, revision)' --replace 'directory.unread !== null || directory.rows.length === 0' 'directory.rows.length === 0' --replace 'if (place?.mode === "120000") return reading(' 'if (false) return reading(' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle.test.ts test/settle-removal.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-settle
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (62.8s)
```

The mutants of the daemon's handling, under its daemon cases: the removal taken out of the queue of the main checkout's changes, red on the A9 case; the daemon's commit bounds dropped, the seam `daemon-settle.ts#SettleSubject.settleRecords` calling `settle-removal.ts#settleRecords`, red on the case opening "ends the commit where the daemon closes"; the check of the stamp's type, and the answer `done`:

```
agentic mutate apps/desktop/src/daemon/daemon-settle.ts --replace 'void this.uses.queueChange(settle);' 'void settle();' --replace 'await settleRecords(folder, message.stamp, this.uses.commitBounds());' 'await settleRecords(folder, message.stamp, {});' --replace 'if (typeof message.stamp !== "string") throw new Error("a settle carries the stamp of the plan the person read");' '' --replace 'this.uses.send(socket, { type: "done", requestId: message.requestId });' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-daemon-settle
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (116.8s)
```

The seam the table wires, `daemon-handlers.ts#handlerTable`'s entries `planSettle` and `settleRecords`, each turned into a handler that does nothing, red on the case of A1 and A2 of `daemon-settle.test.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace 'planSettle: (socket, message) => settle.planSettle(socket, message),' 'planSettle: () => undefined,' --replace 'settleRecords: (socket, message) => settle.settleRecords(socket, message),' 'settleRecords: () => undefined,' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-handlers
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.0s)
```

The stamp without the branch, the stamp without the commit, each red on the A7 case, and the check of a folder that is gone, red on the A13 case:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace 'JSON.stringify([branch, commit, removes, keeps, blocked])' 'JSON.stringify([commit, removes, keeps, blocked])' --replace 'JSON.stringify([branch, commit, removes, keeps, blocked])' 'JSON.stringify([branch, removes, keeps, blocked])' --replace 'if (!existsSync(folder)) throw new Error(`The repository'"'"'s folder is gone: ${folder}`);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-removal-daemon
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (75.6s)
```

The case of A3 was shown red alone, by its own assertion that the plan kept the directories the close's reader names, against the plan with the reader's reason taken out of its rows:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace '...(unread === null ? [] : [{ line: null, why: unread }])' '...[]' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts -t settled" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-removal-a3
red: the cases failed against the mutation (exit 1) (7.6s)
```

The runs of the phase's boundary, at `fcad0b883`, each with its exit code and its line of the cases. The test files are the 192 that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 55edc2557 HEAD)` printed from the repository's top: the 131 of the layers `logic`, `process`, `daemon` and `pty` ran under the launcher by name, and the 61 of the layer `app` under `test:app`, which runs every file of that layer. `daemon-files-starts.test.ts` is not among them. The repository's `agentory/config.json` declares no `Fast checks` key, so no such run was made.

```
pnpm run typecheck (in apps/desktop)
exit 0
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 131 files> (in apps/desktop)
exit 0:      Tests  1396 passed (1396)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app (in apps/desktop)
exit 0:      Tests  419 passed | 13 skipped (432)
```
