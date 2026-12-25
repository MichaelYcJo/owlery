# Phase 2: 1798136107-one-repositorys-change-holds-no-other

## What this phase found

What each queued step reads or writes of the daemon's own state across an `await`, now that a step of another repository can run in between. The steps are those `git grep -nE "queueChange\(|changeFirst\(" -- apps/desktop/src/daemon` prints, and each was read to its end. No case shows these for every pair of steps; it is a reading.

| Step | Shared state | Why another repository's step does not tear it |
|---|---|---|
| A creation and a hand-over (`daemon-creation.ts`) | the block of ports | `port-claims.ts` holds it, from phase 1 |
| | the folder's path, `<worktrees root>/<name of the repository's folder>/…` | the order is kept for that name, so two repositories that share the folder share the order |
| | the ids of work items and requests | the store counts each one up with no wait inside; a hand-over that waits for its setups holds a number no other took |
| | the record times, what is kept of an earlier work item of the id, the pane records | each is keyed by the work item's id and written whole with no wait |
| | the fetches of a base | keyed by the repository and the ref, and used outside the queue before this work |
| A rename with the branch, the branch a read gives (`daemon-reads.ts#branchUp`), a delete, a setup run again in a pane | `renaming`, `deleting`, the branch owed, the sessions | keyed by the work item's id |
| | git's `config` | `config-turns.ts` keeps a turn for each git directory |
| The removal and the setup of a repository, a settle, an adoption, a carry | the repository's work items, read at the step's start | another repository's step adds none to this one |
| | what a carry waits for, the adoptions' plans | keyed by the repository's id; the plans already ran beside each other |
| An archive that removes the folder, a restore, the removals the start leaves | the store `archives/<id>`, and the paths the stores hold | the store is one work item's; a creation reads those paths with no wait before it takes one |
| The starts of a chain, a request's turn, the turns of the two holds | the chains, `pastHold`, `seen`, the queued turns | keyed by the work item, the request or the repository; a request's work items are of one repository |
| | the usage hold's one timer | set again from every resting chain with no wait inside |
| The making and the removal of a ready worktree (`ready-worktree.ts`) | the file of ready worktrees | written whole with no wait |
| | the list of worktrees left standing | a try compares the list before and after its wait, so a try of another repository can make it tell the clients once more than needed, and nothing else |
| | the count against the cap, the free disk | the count changes with no wait; the disk can read low while another repository's removal runs, and the worktree is then held, as on any full disk, until a later refresh reads the disk again |

Two edges stay. A repository an old store could not read at a start can stand under two folder names, and then has two orders, with git's own locks between them. A main folder the store holds is taken without asking git, as `frame/grounding.md` F15 states.

Found beside the reading, and changed: the keeper's start went through the repositories one after another, so a held repository would have held the ready worktrees of the next ones. Each now runs beside the others. This is *Scope* item 3, and `test/ready-worktree-removal.test.ts` holds it.

Choices from the `left to the build` rows of `frame/plan.md`:

- A step names a work item's id, a repository's id, a folder inside the repository, or its main checkout. A main checkout the store holds is known at once, and git is asked for any other folder.
- Steps take their places in the order they were asked for. A step whose folder git is still asked about holds the placing of the later ones, and not their running once its place is known.
- A step whose repository git could not say runs in no order and is handed why. The creation and the hand-over throw it and make nothing, also where git would answer at their turn (S5).
- Cases stand in the new files `test/change-queue.test.ts` (S1 to S8 over values) and `test/daemon-two-repositories.test.ts` (S1, S2, S5, S6, S7 and P1 on a running daemon, real git and real hooks), and in `test/usage-hold-turns.test.ts` (C1), `test/prerequisites-turn.test.ts` (C2) and `test/worktree-archive.test.ts` (which repository each removal names). The `check:` line of the added rule names the two new files, the two of the holds and phase 1's two of the ports.
- Comments: every row of R1 marked `rewritten` or `removed`, the comments on each `queueChange` a subject takes, and the constant of the close's wait in `daemon-word.ts`.

One row of R1 marked `stands` was rewritten: `test/ready-keeper.ts` queued every step in one line of its own, and now runs the real `ChangeQueue`, so its cases hold what the daemon does.

S2 is shown for four creations and a delete. No case of this phase shows that an archive that removes the folder, a restore, a setup of the records place, an adoption, a carry in the main checkout, a setup run again or a chain's start waits in its own repository, and the mutants below broke none of their names. Review round 1 found that, and `test/changes-named.test.ts` of its fix pass holds which repository each names.

The mutants, each run with `--tests "node scripts/test-in-electron.mjs --bail=1 <the files named>"` in `apps/desktop`:

| File | What each mutant broke | Cases | Result |
|---|---|---|---|
| `change-queue.ts` | the comparison of names; a later step waiting for the end and not the place; the first step not waited for; one order for all; an order never forgotten; git asked after the close; a step started after the close; the end not waiting for the steps; why a folder was not read | `change-queue.test.ts` | 9 red |
| `change-queue.ts` | one order for the steps of no repository; the end not waiting for a folder's read. Both survived at first, and a case of each was added | the same file | 2 red |
| `daemon.ts` | the close not waiting for the changes, at either place | `daemon-two-repositories.test.ts`, `daemon-worktree-making.test.ts` | 2 red |
| `ready-worktree.ts` | the start one repository after another | `ready-worktree-removal.test.ts` | red |
| `daemon-archive.ts` | the read of the stores not first, which survived until its case was added; the end of a removal the daemon before left cut, in another repository's order, and no archive's own removal | `daemon-two-repositories.test.ts` | 2 red |
| `daemon-creation.ts` | a creation in one order for all, or in none; the guard on an unread folder | the same file | 3 red |
| `daemon-work-items.ts` | a rename and a delete in the held repository's order; a delete in no order | the same file | 3 red |

Two of them as typed:

```
agentic mutate src/daemon/change-queue.ts --cwd . --replace 'const key = order ?? Symbol("no order");' 'const key = order ?? "none";' --replace 'await this.placing;' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/change-queue.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.0s)
```

```
agentic mutate src/daemon/daemon-work-items.ts --cwd . --replace 'this.queueChange({ workItem: message.id }, rename)' 'this.queueChange({ checkout: "/one" }, rename)' --replace 'this.queueChange({ workItem: message.id }, remove)' 'this.queueChange({ checkout: "/one" }, remove)' --replace 'this.queueChange({ workItem: message.id }, remove)' 'this.queueChange({ workItem: -1 }, remove)' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-two-repositories.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (103.5s)
```

The guard of the hand-over a release's opening asks for (`handOverFrom`) has no case of its own: it is the creation's guard, one line, in the other of the two callers.

The search for the facts the phase changed, that one queue holds every repository's changes and that Owlery takes back no branch that gained another's commit:

```
git grep -nE "Daemon\.changing|this\.changing|\[\"changing\"\]|queue of (its )?changes|queue of that checkout|[Bb]ehind the( daemon's)? creations|runs one after another|every step queued|the daemon's queue|변경의 대기열|#queueChange" -- apps/desktop docs
git grep -nE "in the queue|(the|one|daemon's) queue[ .,;:)]|behind every (step|change)|every repository's|another repository's|whole daemon" -- apps/desktop/src/daemon apps/desktop/src/shared docs/architecture.md docs/product.md docs/testing.md
git grep -nE "gained a commit of another|gained another's commit|남의 커밋이 더해진" -- apps/desktop docs
```

What the first prints and the build leaves standing says that a step waits in the queue of changes, or behind the creations, the renames or the deletes, which holds for the step's own repository, as the frame's R1 has it. In the second, `docs/architecture.md`, `terminal-input.ts`, `machine-turns.ts`, `agent-queue.ts`, `daemon-machine.ts`, `daemon-role-sessions.ts`, `turn-bounds.ts`, `turn-socket.ts`, `daemon-drafts.ts`, `daemon-release-milestones.ts` and the pull request files speak of other queues, or of a fork on GitHub. The one turn of the presses in `daemon-releases.ts`, which held every repository's, is printed by none of the three; review round 1 found it. The third prints the two sentences the phase rewrote.

The merge of the base, `2f66e7adc`, after the phase's records:

- Two conflicts, at the start again of the chains a daemon's end cut (`daemon-chain-start.ts#resumeCuts`) and after an answer to a parked chain (`daemon-word.ts`). Each keeps the base's comment and this work's call, which names the work item. The other six files both sides changed merged without one, and both editions of `docs/architecture.md` hold the rules of both.
- The base queues no new step: its diff adds no line that calls `queueChange`.
- A read of a record now gives a work item in no request one of its own (`daemon-record.ts#RecordSubject.givesRequest`). It takes no turn and needs none: it counts the request up and stores it in one go, with no wait inside, for the one work item it read, and it changes no folder and no branch. The request is one work item's, so the repository `startRequest` finds for it is that work item's. The comment there says so now.
- The commit of a stage's record that a daemon's end cut is finished in the chain's run, in the turn of its worktree, and so is the wait for a git the earlier daemon left. The step that starts the chain has ended by then, so neither holds the repository's order.
- The new case stands in `test/chain-no-request.test.ts`: a request taken at a read while a change of its own repository and one of another do not end, whose answer starts the chain once its own repository's has ended.

One statement of R1 the frame's search does not print: `test/chain-route-change.test.ts` read the removed promise through a cast, as `daemon.changing`, so neither the search nor the typecheck named it, and the run after the merge failed on it. It now reads the end of its repository's order and keeps what it asserts. `git grep -nwE "changing" -- apps scripts` prints no other reader of the field.

The mutant on the seam where the merge's request meets the order:

```
agentic mutate src/daemon/daemon-chain-start.ts --cwd . --replace 'this.queueChange({ repository: one.repository.id }, async () => {' 'this.queueChange({ repository: -1 }, async () => {' --tests "node scripts/test-in-electron.mjs --bail=1 test/chain-no-request.test.ts"
red: the cases failed against the mutation (exit 1) (62.0s)
```
