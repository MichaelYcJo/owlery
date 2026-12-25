# Implementation Plan: a file the person leaves out of the copied files is not copied (#2033)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| C1. The repository's patterns are read alone, and the person's lines act on the result in their order, the last line that matches a path or a folder above it holding | A person who knows git's rule writes `!logs/**/` only to let git look inside, and finds the folders' files not copied until a later line takes them in | chosen: it is the reading in which a leave-out line keeps its promise whatever names the file (`frame/grounding.md` F1, F2). The structure it replaces, one list handed to git, is what produces the fault. Where it errs, it copies less, which the list of copied paths shows |
| C2. A folder that holds something left out is cut into the parts that are copied | A line such as `!*.map` over a `node_modules` cuts it into thousands of paths, each copied by a process of its own, and a new work item is listed only after the copy: 2,170 paths of 12,334 entries took 41 s where the whole folder took 5.5 s, on a loaded Mac, one run each | chosen: the copy, the ready worktree's comparison and the list a person reads then hold the same paths, and the left-out file is written nowhere, not even for a moment (F3, F6) |
| C3. Git says what each line matches. For a leave-out line it is asked about each path that stands in the folders to copy, by its name, and answers from the person's lines alone | One more reading of the folders' names where the person has a leave-out line | chosen: git's listing passes over a clone inside a folder without a word (F4). Neither an ignore file of the repository nor one of the person's account has a say in what the person's line means, and case counts as it does for git in that repository |
| C4. A failure of git for any line copies nothing | A person whose git fails gets a worktree with none of the files | chosen: it is what a failure does today, and a copy without the lines would copy what the person left out |
| C5. What a take-in line gives is what it names and git's own listing of the ignored paths both hold, in place of `git check-ignore`'s answer for each named path | A text that names a whole untracked folder, such as `apps/`, now also brings a `node_modules/` or a build's output that git ignores inside it, which takes time and disk | chosen: it is what `docs/architecture.md` promises, and what such a folder gives today once git tracks a file of it (`frame/grounding.md` F11, F12). A leave-out line keeps such a folder out |
| The words of the hint and of the two READMEs, beyond what row S9 states | Either wording says what holds | left to the build: no program reads them, and the documents quote none of them |
| How git is handed the lines, how the new module and the copy share the start of git, and the file each new case stands in | Either way gives the rows of the design | left to the build: no other person, program or later phase reads them |
| Each further place, outside the policy root, that states R1, R2 or R3 of the design and that its searches did not print | A comment goes on stating the old fact | left to the build: the proofer stands on which places the phase rewrote, and reads them in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A file or a folder that the person's own patterns leave out is copied into no new worktree, whether the repository names it, a folder above it or a pattern, and the settings say so. A named folder of which git ignores only some files gives those files. *Scope* items 1 to 5. The items of `## Rule changes`, and the statements of R1, R2 and R3 | From `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the files that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` lists from the top, in the layers `logic`, `process`, `daemon` and `pty`. From the top: `node scripts/documents-check.mjs`. For the issue's first *Done when* item, one run on the real path: the case of `apps/desktop/test/setup-approval-window.test.ts` that saves patterns in the settings of the built app and creates a work item takes, beside what it holds, a folder and a file that `.worktreeinclude` names and a leave-out line for a file in that folder and for that file, and sees neither in the new worktree and the folder's other file there. For the second item, the case of `apps/desktop/test/view-repository-setup.test.ts` that reads the sentence from its module. For *Scope* item 3, a case of the layer `daemon` that creates a work item from a repository whose `.worktreeinclude` names such a folder, over real git. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, for the view of the settings that shows the sentence, whose shot the work item commits. No run is given to the orchestrator | 189701b54 |

## Overlap with the release

Read on 2026-12-25, from each branch on `origin` and from each frame that stood in its worktree.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1641, #1266, #1987 and #2004 | `docs/architecture.md` with its Korean edition; #1641 and #1266 also `docs/product.md`, and #1641 and #2004 also `docs/design.md`, each with its Korean edition. None of them changes a passage this work changes | whichever is cleared first | The passages stand apart, so git merges them, and no order saves a round. This work's diff is small and waits for none |
| The settle of release 0.20.0 | It removes the directory of #1094's second part, which `frame/grounding.md` F10 cites | the settle | The record stays readable at that release's tag, and nothing of the build reads it |

No other work item of the release, #927, #1248, #879 with #1681, #2008, #2009, #2015, #2031, #470 and #548, changed the setup's modules, their cases or these passages where its branch or its frame stood.

## Operational impact

- A folder that `.worktreeinclude` or the person's patterns name, and that git ignores in part, now gives its ignored files to each new worktree, where it gave none, and no longer a file that git does not ignore. For every other path, a repository with no line of the person's that opens with `!` gets the same files as before.
- A folder that a new worktree lacks above a copied path is made with the permissions of the main checkout's folder, and the owner's read, write and search rights added, where it was made with the default ones. This holds for a repository with no line of the person's too.
- A person's `!` line for a folder now keeps out everything below it, also what another pattern names. A later line of theirs takes a path in again.
- A ready worktree that an earlier build made with a left-out file in it is made again at the first reading. A worktree that a work item already has keeps its files.
- The work adds no environment variable and no dependency, changes no stored file and no message of the protocol, and does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | The frame takes a fault beside the issue: a folder a pattern names gives the files git ignores in it and no other, where today it gives none, or gives one git does not ignore | The framer's probe on git, both ways. It stands in the module this work writes again, `docs/architecture.md` already promises it, and the phase stays one spawn | `docs/roadmap.md` *How a finding becomes an issue*, step 2 |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing on the two items of its *Done when*, which S1 to S7 and the changed hint hold. Four things beyond it are three lines of #2006 and one limit the documents state | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A pattern does what the hint under its field says; nothing new is offered | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
