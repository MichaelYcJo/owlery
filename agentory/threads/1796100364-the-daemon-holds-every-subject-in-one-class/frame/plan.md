# Implementation Plan: the daemon holds every subject in one class (issue #532, the daemon root's part)

## Technical context

The tree as read at `39d33ea2`.

- `apps/desktop/src/daemon/daemon.ts`: the class the work takes apart. `frame/design.md` *Grounding* rows G1 and G2 show its one dispatch and how its state and calls fall into subjects; G4 and G5 show what code outside it reaches.
- `apps/desktop/src/daemon/main.ts`, `hooks.ts` and `pane-chain.ts`: the files under `src` that import from it (G3, G9).
- `apps/desktop/src/shared/protocol.ts`: `ClientMessage`, whose kinds the table of H1 names. This work reads the type and changes nothing in the file.
- `apps/desktop/test/daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts` and `daemon-word.test.ts`, with the helpers `daemon-run.ts` and `chain-run.ts` they start a daemon through (G5, G6).
- `apps/desktop/build.mjs`, `apps/desktop/tsconfig.json`, `apps/desktop/vitest.config.mts` and `scripts/suite-reads.mjs`: none names a source or a test file this work moves (G7), so a new module or test file needs no entry anywhere.
- `docs/testing.md` *The runs of a work item*: which runs a phase takes.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. Each subject is a part the root builds, which receives by name the state and the other subjects' acts it uses (H3). | A subject needs an act of a subject no phase has moved yet. The root passes a function over its own method until that subject moves, so each phase leaves the tree whole. | chosen: it is what #532 *Scope* asks under "State passed, not reached", and G2 shows the crossings are narrow enough to name. |
| A2. The methods move into files as functions that take the `Daemon` instance, or are joined back onto the class. | The bodies move unchanged and the files get short, and every module still reads every field, which have to become public for it. A later change of one subject still has to know the whole. | rejected |
| A3. One object that carries the daemon's shared state whole goes to every module. | The signatures name nothing a module uses, so this is A2 under another type. | rejected |
| A4. A method moves whole into its subject's module of acts. The functions and sentences that already stand outside the class and read none of its state go to the subject's module of judgment. | Some judgment stays inside methods that act, short of #532's "a functional core, per subject". | chosen: a moved body is read as moved, and a rewritten one as new code. The cases that reach these methods run the daemon end to end and hold no single branch of a body, so a rewrite could change the order of two acts and pass. |
| A5. In this work, each method's judgment is taken out into pure functions, and the method keeps the acts. | Several thousand lines stop being a move, the diff of S2's kind no longer shows them as moved, and each round reads them as new code against cases that do not hold their branches. | rejected |
| A6. The table falls back to the `switch` for a kind whose subject has not moved, and the last source phase removes the `switch` and makes the table's type name every kind (H1). | Two paths to a handler stand between the first source phase and the last. A kind stands in one of them alone, and the typecheck refuses a kind in both once the arm is deleted with its move. | chosen: each phase moves one subject's arms once, into their final place. |
| A7. The first phase turns every arm of the `switch` into a method of `Daemon` behind the table, and later phases move those methods. | The dispatch's lines move twice, and a round reads them twice. | rejected |
| A8. `Daemon` stays a class, as the root, with the members of H2 and of H4. | The root keeps one line for each member of H2 and of H4, which hands the call or the read on. | chosen: the premise that keeps the class is that code outside it constructs it and calls those members, and that cases' bodies read the members of G5 on the instance. G4 and G5 show both, and #532 names `Daemon` as the root. |
| A9. `Daemon` is replaced by a function that starts the parts and returns what `main.ts` needs. | Each helper and case that reads `new Daemon(…)`, a member of H2 or of H4 changes its body, against S2, in this work's files and in the other parts'. | rejected |
| A17. A case that reaches a private member of `Daemon` (G5) is rewritten to read what it needs through a member made for the suite, or through a client's message. | Its body changes, against S2, and the cases of `chain.test.ts` and `chain-handover.test.ts` stand in files the chain's part of #532 splits while holding every body. | rejected: H4 keeps each member readable where the case reads it. |
| A10. Each of the four test paths stays a file, holding the cases of the subject its name says, and every other group goes to a file named for the module its cases read. | A `check:` line of a document can name a file beside the one that now holds its rule's case, until the lines are re-pointed. | chosen: every such line keeps naming a file of the tree. With the paths gone, each line would name no file until somebody re-pointed it, and the other parts of #532 change the same lines' other targets. |
| A11. The four paths go, and every group stands in a file named for its module. | The documents' `check:` lines name four files that do not exist, from this work's merge until their re-pointing. | rejected |
| A12. The test files are split after the source modules exist, in the last phases. | The four files stay past 1,000 lines through every source phase, so those phases' rounds read them only as import lines. | chosen: a test file is named for a module, and the modules' names are known when the source phases have closed. |
| A13. The test files are split first, along the subjects the frame lists. | Files are named for modules that do not exist yet, and a subject the build cuts in two leaves a test file to rename. | rejected |
| A14. The subjects move in the order of the *Phases* table: those many subjects call and that call few first, the chain last, the root's own remainder after it. | An early subject is wired to methods still on the class, and each later phase rewires what it moves. | chosen: the chain's run calls most of the others, so moving it last lets it be wired to parts in their final form once. |
| A15. `daemon.ts` exports `Daemon` and `DaemonOptions` alone, and each other name is imported from its subject's module (*Scope* item 5). | An import line changes in a test file another part of #532 splits. Where that part merges later, its merge of the base meets one changed line. | chosen: a root that re-exports subjects' constants keeps a list of them for good. The typecheck names each import a merge left behind. |
| A16. `daemon.ts` re-exports the names the other parts' test files import. | No import line outside this work changes, and the root keeps names of two subjects that nothing later removes. | rejected |
| Where the modules stand, and what each is called. | A module in a folder of its own or beside the daemon's other modules, under one name or another. | left to the build: nothing lists the daemon's files by name (G7), and the bound's case reads sizes under `apps/desktop/src` whatever the folder. |
| Whether a subject is a class or a function that closes over what it was given. | Either form names what it receives. | left to the build: H3 holds the form to the first phase's choice, and no code outside the daemon's folder reaches a subject. |
| Where a subject of *Scope* item 3 is cut into several modules, and whether two short ones join. | A subject past about 800 lines is cut at one seam or another. | left to the build: the sizes of S5 and the one-subject reading of the round hold the result, and the phase record names each cut that departs from the list. |
| Which cases of a group past 1,000 lines stand in which file, and where the functions several of the new test files share go. | A group is cut after one case or another, and a shared function stands in one helper or another. | left to the build: S2 holds each case's full name and body wherever it stands, and no document names a helper. |

## Phases

The runs every phase takes, from `docs/testing.md` *The runs of a work item*:

- **R1, the typecheck**: `pnpm run typecheck` in `apps/desktop`, once before the hand-back.
- **R2, the suite of the layers `logic`, `process` and `pty`** (`pnpm --filter @owlery/desktop run test:unit`): the files `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` prints, run as `node scripts/test-in-electron.mjs <files>` in `apps/desktop`.
- **R3, the built-app suite**: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, once at the end of a phase that changed a path under `apps/desktop/src/`.

The whole suite and the broad gate are the orchestrator's, after the rounds settle. No run below spawns an agent or needs a platform the build's machine lacks.

The promises are the *Done when* lines of #532 this part meets. Their runs on the real path: a kind reaching its handler through the table is held by R2's `pty` files and by R3, whose cases send their messages to a daemon they started with no stand-in for the dispatch; the root's and the diff's promises are held by reads of the files in the tree, in phase 9; the suite's cases are held by the lists of phases 10 and 11.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1. The table, and the machine | nothing | *Scope* item 2 as far as the machine's kinds, the machine of item 3, and items 5 and 6 for what it moves; H1, H3; keeps H2 and H4 | R1, R2, R3 | be752595 |
| 2. The accounts | H1, H3 | the accounts of item 3, with items 5 and 6 for what it moves | R1, R2, R3 | c0e01366 |
| 3. The panes and the role sessions | H1, H3 | the panes and the role sessions of item 3, item 4, and items 5 and 6 for what it moves; keeps H4 for `headless` | R1, R2, R3. The search of G9 prints no line and exits 1. | |
| 4. The record and the person's word, and the route | H1, H3 | those two subjects of item 3, with items 5 and 6 for what it moves | R1, R2, R3 | |
| 5. The repositories and the work items | H1, H3 | those two subjects of item 3, with items 5 and 6 for what it moves | R1, R2, R3 | |
| 6. The reads from outside, and the pull request | H1, H3, H4 | those two subjects of item 3, with items 5 and 6 for what it moves; keeps H4 for `readingCommits` and `branchReads` | R1, R2, R3. R2's files hold the cases of G5 that read the two members, whose run holds H4. | |
| 7. The chain's start | H1, H3, H4 | that subject of item 3, with items 5 and 6 for what it moves; keeps H4 for `startRequest` | R1, R2, R3. R2's files hold the case of G5 that calls `startRequest`, whose run holds H4. | |
| 8. The chain's run, and the gate | H1, H3 | those two subjects of item 3, with items 5 and 6 for what it moves | R1, R2, R3 | |
| 9. The root | H1, H2, H3, H4 | the clients' connection of item 3; item 2 whole, with the `switch` gone and the table's type naming every kind; item 1; item 6 across the tree at the head the phase builds on, each part of #532 that has merged among it; keeps H4 for `clients` and `changing` | R1, R2, R3. S4: R1 shown red once with one entry of the table removed. S3 and S5: `wc -l` over `daemon.ts` and each module of item 3, and one run of `git diff --function-context` over a one-line edit that is not committed. S6: the search of G9 prints no line. | |
| 10. The cases of `daemon.test.ts` and `daemon-word.test.ts` | the modules of phases 1 to 9, for the files' names | item 7 for those two files | R2 over the two files and each file the phase makes, once before the split with `--reporter=json --outputFile=<a file under the scratch directory>` and once after; S2: the two lists of full names, sorted, compared with `diff`, print nothing. R1. | |
| 11. The cases of `daemon-work-items.test.ts` and `daemon-inbox.test.ts` | the modules of phases 1 to 9, for the files' names | item 7 for those two files | as phase 10, over these two files and each file the phase makes | |

## Overlap with the release

Of the other work items, #558's frame stood on its branch when this one was written, and no other's did (`frame/design.md` *Grounding*, G11), so each row on a part of #532 is read from the issue and from the split the release gave its parts.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #532, the chain's part | It splits `apps/desktop/src/daemon/chain.ts`, from which `daemon.ts` imports the chain's judgment and sentences, so its change rewrites import lines of `daemon.ts` that this work moves into the subjects' modules. Its files hold comments that cite units of `Daemon` (G8), and it splits `chain.test.ts` and `chain-handover.test.ts`, which hold cases that read members of H4. | #532, the chain's part | It carries the release's version move and is first in the release's order. Its change to `daemon.ts` is import lines, which this work's next phase re-points in the module that holds them, under R1. |
| #532, the daemon's other modules | It splits `worktrees.ts`, `stage-records.ts`, `decision-record.ts`, `chain-command.ts` and `shared/protocol.ts`, each of which `daemon.ts` imports from, and `protocol.ts` holds the `ClientMessage` H1 reads. It splits `accounts.test.ts` and `role-session.test.ts`, whose import lines *Scope* item 5 changes, and its files hold comments item 6 changes. | #532, the daemon's other modules | Its diff is the smaller and is likelier cleared first. The integration is import lines and comments, which fall into this work's phases under R1, where the other order would put this work's moved lines into that part's rounds. |
| #532, the view's part | `renderer/view.ts` and `view.test.ts` each hold a comment that cites a unit of `Daemon` (G8), which *Scope* item 6 changes. | #532, the view's part | The two meet at comments alone. Phase 9 re-points them at the head it builds on, and a part that merges after this work re-points its own. |
| #532, the bound | Its case reads the size of each file this work makes, its list of exceptions names any that passes 1,000 lines, and its policy section states the table of H1 and the passing of H3. | this work | The bound's build waits for the splits, and S5 leaves it no file of this work to list. |
| #558 | Its frame, read at `f560cda6`, has the daemon send who plans and who builds with each work item: it changes `daemon.ts` where the work item's message is composed, and adds a case to the daemon's test file of a work item's route, which *Scope* item 7 splits. | this work | #558's frame concludes the same order. Its build has not started and waits for the view's part, so it reads the moved code once and writes its lines into the module and the test file that hold the unit. Merged first, its lines would stand inside a move held to change no behaviour, and S7 would have to carry them. |

## Operational impact

No migration, no new environment variable, no new dependency and no compatibility break. This pull request does not carry the release's version move.

The split adds test files of the layer `pty`. Each that starts from a world builds it once, which `docs/testing.md` *One world per file* measured at 525 ms for a world of one work item on 2026-11-28, so the sum of the layers' file times grows by about that for each such file. `check` places each file in a shard by the hash of its path (`docs/testing.md` *`check` on GitHub*), so the shards' contents change. The suite's reporter names any file past its budget, and the orchestrator reads it in the gate's run.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | Phase 1's crafter found a gap of the frame and it goes to the framer as a decision before phase 2 spawns: G5 names the two cases of `daemon.test.ts` that read `headless` through a cast, and other test files read private members of `Daemon` through a cast or a bracket: `apps/desktop/test/chain-handover.test.ts` (`startRequest`), `apps/desktop/test/chain.test.ts` (`changing`, `branchReads`), and, as the framer's fold found, `apps/desktop/test/daemon-inbox.test.ts` (`clients`, `readingCommits`). A phase that moves the queue of changes, the branch reads or the start of a request meets them, and either a handover keeps those members readable where the cases read them or those case bodies change against S2. The first two files are split by the 532-chain part, which keeps every case body. | `trail/phases/phase-1.md` of this work item (build `be752595`), the crafter's hand-back | the plugin's `skills/implement/orchestration.md` *A decision made after the frame is committed is folded*; `skills/implement/SKILL.md` *The frame is judged before it is built to* (a gap of the frame) |
