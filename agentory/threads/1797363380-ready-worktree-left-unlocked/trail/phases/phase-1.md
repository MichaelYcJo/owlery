# Phase 1: 1797363380-ready-worktree-left-unlocked

## What this phase found

### Choices taken from `left to the build` rows

- **Where the double `--force` is passed** (`frame/plan.md` *Alternatives considered*): the keeper calls git itself, in `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.attempt`. A try needs one of three answers from git's listing: git lists a linked worktree at the folder, git lists none there, or git could not list the repository's worktrees. `apps/desktop/src/daemon/worktree-loss.ts#removeWorktree` gives the second and the third as one silent return, which is what G3's last bullet names as part of the defect. `worktree-loss.ts` is unchanged, so the work items' removals keep their own call. Judged against `frame/design.md` H1 and G3.
- **The file the new cases stand in**: `apps/desktop/test/ready-worktree-removal.test.ts`. `apps/desktop/test/ready-worktree.test.ts` held 701 lines at `a8777687a` (G7), and fourteen more cases would have brought it near the limit of 1,000. The helpers both files need moved from `ready-worktree.test.ts` into `apps/desktop/test/ready-keeper.ts`. Each test file calls its `keeperCases` in its own body, so each file still builds its own world (`docs/testing.md` *One world per file*). The moved helpers keep their bodies, with two additions: the keeper's calls of `worktreesCounted` are counted (`counted`), and the file is read at each send of the lists (`files`).
- **A listed worktree whose folder and whose repository's main checkout are both gone**: it stays listed. H1 keeps a worktree listed until git lists no worktree at its folder and no folder stands there. Where git cannot list the repository, the first half is not known, and the build makes no exception to H1. Each start then costs one failed listing for it. `leftWorktrees` gives no row for it, since no folder of it stands.
- **How the screenshot run's scene makes a ready worktree the daemon could not remove**: this is phase 2's choice, and this phase made none.

### Gaps of the frame, filled

- **A folder the file lists as leaving that a work item's worktree holds is left untouched, and the file lists it no more.** H1 has each start try every listed worktree. A cut take's `to` folder is named by a creation's title, and it now stays listed across starts while git refuses it. If the person then removes that folder by hand and a creation makes a work item's worktree at the same folder, the next start would otherwise remove the work item's worktree with `--force --force`. At `a8777687a` the start already left alone a take's folder that a work item held, at the one start that read the take; the build applies the same check to every listed folder at every start. Readers: the proofer of round 1, and the framer where a fold is sent. The case is "leaves untouched a folder its file lists as leaving that a work item's worktree holds, and lists it no more".
- **A take git refuses locks the ready worktree again before it tries the removal.** The take's unlock before its move stays (`frame/design.md` `## Removes`, row 1). The design's scenario *Under git's lock until gone* asks for git's lock on any ready worktree the keeper removes where git refuses. Without the new lock, a take whose move and removal git both refused would leave the worktree unlocked, which is the issue's own symptom. The lock's failure is ignored, as the unlock's was. Reader: the proofer of round 1. The case is "is locked again and listed as leaving where git refuses a take's move and its removal".

### Departures from the frame

- `frame/design.md` `## Removes`, row 2, says the pin's behaviour lands "in the case of row *A refusal kept*". The build holds row *A refusal kept* inside the case of row *Path 1, refused*. That case runs two starts while git refuses, and the second start tries the worktree again. Row *Removed by hand* is the end of the same case: the person removes the folder, and the third start removes git's record. No case is named for *A refusal kept* alone.
- The two variants of row *Path 3*, a gone `.git` file and one that holds another path, stand in one case.

### Decisions settled while writing the code

- **A write of the file that sends no lists.** `ReadyKeeper.written` writes the file and tells no client, since the list `leaving` is no part of the lists. The case "sends no list that reads a ready worktree with no commit" counts the sends, so a send for each listing would have changed what it reads. Judged against that case and `frame/design.md` H1.
- **The drop lists the worktree in the same write as the send that tells the new state.** A second write would leave a moment in which a kill finds the keeping forgotten and the worktree named nowhere. The case "forgets in its file a repository the daemon keeps whose keeping the switch turned off, and lists its ready worktree as leaving, in the one write of the send that tells keeping off" reads the file at that send. Judged against `frame/design.md` H1, "before it asks git anything".
- **The why of a removal refusal is the first line of the second removal's error**, as H2 states. The case that cannot list a repository's worktrees uses an unknown repository extension, because git then refuses with a message of two lines, and the case asserts that the why holds one line.

### What phase 2 needs

- `ReadyKeeper.leftWorktrees()` gives `{ folder, why }[]` in the order of the file's list. The keeper calls `ReadyUses.worktreesCounted` from `ReadyKeeper.attempt` each time that list changes. Its entries are per run of the daemon: a new daemon gives none until its start's tries have ended, and the call after each try is what tells the clients.
- The keeper's own sentences are `unlistedSays(repo)` and `unreadSays(repo, failure)` in `apps/desktop/src/daemon/ready-worktree.ts`. Each names the repository by its main checkout's full path. git's refusal reads, for a folder in place of the `.git` file, `fatal: validation failed, cannot remove working tree: '<folder>/.git' is not a .git file, error code 10`.
- Found by trying: the daemon built by `node build.mjs <folder>` into a folder outside the worktree cannot load `node-pty`, which the bundle leaves external. The runs below gave it `NODE_PATH=<root>/apps/desktop/node_modules`.

### Seen red and mutation claims

The new cases were seen red against the code before the change. `<root>/apps/desktop` was the working folder.

```
agentic red --from d9b733daa --tests "node scripts/test-in-electron.mjs test/ready-worktree-removal.test.ts test/ready-worktree.test.ts" src/daemon/ready-worktree.ts src/daemon/ready-worktrees-file.ts
agentic red: red (exit 1 with the paths as d9b733daa holds them, exit 0 at HEAD 0a6badc99; 0 of 2 paths did not stand at d9b733daa, and 0 files of HEAD's were taken out; 293.2s)
```

The run's own lines show that seven of the new cases failed at a call of `leftWorktrees`, a unit that did not stand before. Their red for the behaviour they name comes from the mutants below. The others failed on their own assertions: the stopped start, the hold, the start's removals for a repository the store keeps, the cut take's folder, the folder a work item holds, the listed folder of a new worktree, and the changed pin of the switch's turn-off.

The keeper's new units were mutated in one batch at `2e19f828a`. In the command, each newline inside a `--replace` string is written `\n`, and `<scratch>` is this phase's scratch folder. The batch broke these seams. The first is the keeper's call of git's removal, `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.attempt`, which replaces the call of `apps/desktop/src/daemon/worktree-loss.ts#removeWorktree`, and mutant 9 breaks it. The second is the pin that `frame/design.md` `## Removes` row 1 changed, `apps/desktop/test/ready-worktree.test.ts` "forgets in its file a repository the daemon keeps whose keeping the switch turned off", which mutant 1 breaks. Mutant 2 survived here; the case "is listed as leaving before its removal is asked where git refused to make it" was written for it and shown red in the second batch. Mutant 20, the cut to the first line, survived here; the case that cannot list a repository's worktrees now reads a refusal of two lines, and the second batch shows it red. Mutant 21 reads `leftWorktrees` in the order of the reasons kept rather than the order of the list, and it survived both batches. It is equivalent in every state the keeper reaches: a folder enters and leaves both maps together, and the one way to drop it from the reasons alone, a try that finds its folder gone, cannot be followed by the folder standing again, because no ready worktree is made at a listed folder.

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --replace '    if (standing !== null) this.leaving.set(standing.folder, repo);\n' '' --replace '    this.leave(repo, [folder]);\n    let removed = false;' '    let removed = false;' --replace '    if (added) this.written();' '' --replace '        this.leave(repo, going);' '' --replace '          if (held.has(placeOf(folder))) {' '          if (false) {' --replace 'const own = kept.has(repo) && keeping?.state' 'const own = keeping?.state' --replace 'if (keeping !== undefined && keeping.taking !== null) {' 'if (kept.has(repo) && keeping !== undefined && keeping.taking !== null) {' --replace '        if (listed !== null) going.push(' '        if (listed === null) return;\n        going.push(' --replace '["worktree", "remove", "--force", "--force", own.folder]' '["worktree", "remove", "--force", own.folder]' --replace '          await git(repo, ["worktree", "repair", own.folder]).catch(() => "");\n' '' --replace '    if (why === null && stands) why = unlistedSays(repo);' '' --replace '      if (stands) this.left.set(folder, why);' '      if (false) this.left.set(folder, why);' --replace '    if (JSON.stringify(this.leftWorktrees()) !== before) this.uses.worktreesCounted();' '' --replace '      why = unreadSays(repo, firstLine(error));' '      why = firstLine(error);' --replace ' && !this.leaving.has(folder)) return folder;' ') return folder;' --replace '      await git(repo, ["worktree", "lock", "--reason", READY_REASON, standing.folder]).catch(() => "");\n' '' --replace '      this.leave(repo, [standing.folder]);\n      await this.attempt' '      await this.attempt' --replace '          if (of !== repo) continue;' '          continue;' --replace '      this.left.delete(folder);\n      this.written();' '      this.left.delete(folder);' --replace '.split("\n")[0] ?? ""' '' --replace 'return [...this.leaving.keys()].flatMap(' 'return [...this.left.keys()].flatMap(' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/ready-worktree-removal.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-keeper
agentic mutate: 21 mutants, 18 red, 3 SURVIVED, 0 with no verdict (69.0s)
```

The survivors of the first batch, run again at `68a15ee9c` after the two cases written for them; mutant 1 here is the first batch's mutant 2, mutant 2 its mutant 20 and mutant 3 its mutant 21.

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --replace '    this.leave(repo, [folder]);\n    let removed = false;' '    let removed = false;' --replace '.split("\n")[0] ?? ""' '' --replace 'return [...this.leaving.keys()].flatMap(' 'return [...this.left.keys()].flatMap(' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/ready-worktree-removal.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-keeper-2
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (13.4s)
```

The pin that `frame/design.md` `## Removes` row 2 cut to its first half, `apps/desktop/test/ready-worktree.test.ts` "removes at its start the ready worktree its file lists as leaving where a stop during git's removal left it unlocked", was broken alone at the start's try of each listed worktree, `apps/desktop/src/daemon/ready-worktree.ts#ReadyKeeper.start`.

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --replace '          if (of !== repo) continue;' '          continue;' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts -t 'left it unlocked'" --cwd apps/desktop --out <scratch>/mutants-seam-2
red: the cases failed against the mutation (exit 1) (2.0s)
```

### The phase's runs

Every run below ran at `68a15ee9c`, in `<root>/apps/desktop`, with git 2.54.0.

- `node scripts/tests-reading.mjs` over the five paths the phase changed printed 172 test files: 118 outside the built app and 54 built-app files. The 118 include the three files the plan row names, `test/file-sizes.test.ts` and `test/citations.test.ts`.
- `node scripts/test-in-electron.mjs $(cat <scratch>/other-files.txt)`, the 118 files: `Test Files  118 passed (118)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, the built-app files in one batch: `Test Files  47 passed | 7 skipped (54)`.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/ready-worktree-removal.test.ts`, the files of the layer `process` the phase changed; it changed no file of the layer `daemon`: `Test Files  2 passed (2)`.
- `pnpm run typecheck`: exit 0.
- `agentory/config.json` declares no `Fast checks` key, so no such run was made.

### The runs on the real path

The daemon was built by `node build.mjs <scratch>/real/build` at `68a15ee9c` and run as `daemon.js` under the worktree's Electron with `ELECTRON_RUN_AS_NODE=1`, in a process group of its own. Its run folder, its worktrees' folder and the repository stood under `<scratch>/real/<run>`, with a stand-in for `gh` first on its `PATH`. The repository's ready worktree held 60,000 included files, and a client stayed attached while each daemon ran. The probe is `<scratch>/real/test_tmp_realpath.mjs`, and each line below is one it printed, with `<base>` for `<scratch>/real/<run>`.

- **(a) A kill during git's removal for the switch's turn-off.** The kill came 0.08 s after the probe's line that read the worktree ready, which the turn-off's send followed, with 59,108 of the worktree's 60,003 files left. After the kill, the file read `keepings {} leaving {"<base>/wts/repo/.owlery-ready-d2fed5":"<base>/repo"}`, and git listed `locked owlery ready worktree` for it. After the next start: `file keepings {} leaving {}; git lists no worktree there; folder gone`.
- **(b) A kill while a removed repository's turn-off waited, and a folder in place of `.git`.** `removeRepository` was answered while the ready setup's copy ran, and the process group was killed before the copy had copied any of the 60,000 files. The file still held the keeping at `setting up` and no list leaving. A folder was put in place of the worktree's `.git` file. After the next start: `file keepings {} leaving {"<base>/wts/repo/.owlery-ready-9f4c3a":"<base>/repo"}; git lists [... locked owlery ready worktree]`, and the daemon's log named git's refusal. With the `.git` file put back, after the start after it: `file keepings {} leaving {}; git lists no worktree there; folder gone`.
- **(c) A kill as in (a), then the worktree's `.git` file deleted.** Before the next start, git listed the worktree locked, and the folder stood with its `.git` file gone. After the next start: `file keepings {} leaving {}; git lists no worktree there; folder gone`.
