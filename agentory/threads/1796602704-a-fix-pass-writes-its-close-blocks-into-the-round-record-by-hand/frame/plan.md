# Implementation Plan: the daemon places a fix pass's close blocks in the round record (#869)

## Technical context

The tree as read at `30658e52`.

- `apps/desktop/src/daemon/build-stages.ts`, the recorder of a fix pass both chains reach (`frame/design.md` G1, G2).
- `apps/desktop/src/daemon/comment-stages.ts`, the recorder of a pass of line comments (G5).
- `apps/desktop/src/daemon/chain/answers.ts`, the reader of a stage's answer and today's comparison of the record a pass left (G1).
- `apps/desktop/src/daemon/chain/settlement.ts`, today's one writer of close blocks (G4).
- `apps/desktop/src/daemon/round-record.ts` and `apps/desktop/src/daemon/comment-batch.ts`, the readers of the two records (G5, G8).
- `apps/desktop/src/daemon/record-blocks.ts`, the kinds of blocks (H1).
- `apps/desktop/src/daemon/daemon-chain-run.ts`, the daemon's run of each stage (G1, G7, G9).
- `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/chain-command-comments.ts` and `apps/desktop/src/daemon/chain-command-here.ts`, the pane's chain command (G2, G5).
- `apps/desktop/src/daemon/chain/prompts.ts` and `apps/desktop/src/daemon/chain/comments-prompt.ts`, the prompts of the two passes.
- The role bundle's texts that *Scope* item 9 names.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The crafter hands back one close for each finding in its answer (H1), and Owlery's code places each in its finding's section of the record as it was committed before the pass (H2) | An answer that names a wrong number closes the wrong finding; the reader refuses a number the record does not hold open (S3), and the verifying round reads a close against its finding as it does today | chosen: `docs/architecture.md` *Records are committed to the repository* has Owlery's code write each record. Code that places by number cannot put a block outside its section, and a second close for one finding is refused at the answer with the finding's number, before any record changes |
| Keep the hand-appended close blocks, and have the daemon mend the record: move a block outside every section into the section above it, and join two blocks of one finding | A close block carries no finding's number, so the daemon guesses its finding by where it stands and can close the wrong finding with no sign. Two verdicts of one finding, `fixed` and `rejected`, have no right join | rejected |
| Keep the hand-appended close blocks and the comparison that refuses them (G1), and only make the refusal's sentence say what to move | The chain still stops at each misplaced or doubled block, which is the issue's cost, and a person still restarts it | rejected: replacing the structure is weighed here with keeping it, and the premise that would keep it, that crafters place blocks right, is the one the release's runs broke |
| The crafter writes its closes to a file of its own in the work item's directory, which the daemon reads | A file a cut pass left is read by the next pass's recorder as that pass's, and the daemon has to remove or keep a file no record lists. The answer already carries a stage's `asks:` and `leaves:` blocks, and a pane already hands answers by file | rejected |
| One writer of close blocks in a module of its own, which the settlement and both passes use (*Scope* item 1) | None found: the settlement's output stays byte for byte (S11) | chosen: one fact, where a close block stands, has one writer. The writer is a new subject, so it stands in a module of its own |
| A second writer for the passes beside the settlement's in `chain/settlement.ts` | The two writers drift, in line ends or in the blank line before a block, and the records two stages write differ | rejected |
| Refuse the whole answer where one of its closes is refused, and commit nothing (S2, S3) | A pass that made four right closes and one wrong one is recorded by none; its fix commits stand, and the next pass hands back all five | chosen: the record is committed whole or not at all, as every record of the chain is |
| Place the closes that read, and leave the refused finding open | The verifying round reads a pass recorded in part, and a finding closed twice keeps whichever close the daemon chose | rejected |
| Refuse a worktree round record the pass changed (S4) | A pass that edited only blank lines of the record is refused too, and its sentence says why | chosen: the pass edits no line of the record, and a refusal is the one way a crafter that still appends by hand learns it |
| Overwrite a changed worktree record with the committed one and the answer's closes | A pass that appended its closes by hand and handed back none loses them with no sign, and the chain then stops it for leaving findings open, which names the wrong cause | rejected |
| The pass of a batch of line comments takes its closes the same way (*Scope* item 5) | None beyond the fix pass's | chosen: G6 lists it as the other member of the class, and leaving it would keep a second rule for one kind of block in the bundle |
| The fix pass alone | The pass of line comments keeps appending by hand and stops the chain the same way | rejected |
| The next pass's prompt names the sentence of the stage that stopped (*Scope* item 6) | A failure that has nothing to do with the record, such as a session that ended with an error, is named too; the crafter reads it and judges | chosen: in the daemon's chain a refusal otherwise reaches the person alone, and the issue asks for a sentence the crafter can act on |
| Start the crafter's session again with the refusal as its next message | The daemon holds no way to send a finished role session a further message (G7), so this needs a mechanism of its own | rejected: a candidate for a follow-up issue (`frame/design.md` *What the daemon could do beyond the issue*) |
| The pane's chain command takes the answer's file first, `fix-pass <answer-file>` (H3) | A pane's session that runs the earlier call is refused with the usage | chosen: `round` and `inspect` take theirs so, and one spelling across the subcommands is what the session reads in the usage |
| An option, `fix-pass --answer <file>` | Two spellings for one thing among the subcommands that take an answer | rejected |
| An AgenticSeal issue beside this one (G10) | None: filing it is the orchestrator's act, and it changes no file of this work | chosen: `CLAUDE.md` *Framing and research* files a method defect in both, and AgenticSeal's crafter appends its close blocks by hand too |
| The exact words of each refusal and of each prompt's new lines | None: no program matches them, H4 states what each holds, and the build's cases pin the words it writes | left to the build: no other person, program or later phase breaks on either wording |
| The names, arguments and inner shape of the writer and of the answer's reader, and how each is handed the record's reader | None: both chains call them through the recorders, which stay the only callers | left to the build: no other person, program or later phase breaks on either way |
| Each further place outside the policy root that states that a pass appends close blocks to the record, beyond *Scope* items 8 and 9. `git grep -n -i "append" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle`, filtered to the lines that name a close block, at `30658e52` printed, beyond those items, the docstrings of `apps/desktop/src/daemon/adapters/fake.ts`, `chain/answers.ts` and `round-record.ts`, the stand-in crafter's helpers of `apps/desktop/test/chain-roles.ts`, `comment-stages.test.ts` and `daemon-line-comments.test.ts`, and the cases that pin the bundle's and the prompts' sentences in `role-bundle.test.ts`, `role-bundle-frame.test.ts` and `chain-prompts.test.ts`. The search is a sample | A place left stating the old rule tells a crafter or a reader of the code the wrong thing | left to the build: the proofer of round 1 reads each place the build found and corrected in `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery's code gains one writer that places close blocks in a record of findings, and a reader of a pass's closes from its answer; the orchestrator's settlement writes its close blocks through the new writer. *Scope* items 1, 2 and 3; H1 as a kind of block and its reading; H2 | `pnpm --filter @owlery/desktop run test` over the files `node apps/desktop/scripts/tests-reading.mjs` lists for the paths the phase changed (`Tests reading paths` in `agentory/config.json`). The phase delivers no promise of the issue: S11 is held by the settlement's cases as they stand | `012d60e0` |
| 2 | H1, H2 | A fix pass and a pass of line comments, in the daemon's chain and in a pane, hand their closes back in their answer, and Owlery places them in the record, refuses a doubled close or a changed record with a sentence the crafter acts on, and names that sentence to the next pass; the bundle's texts and the policy's rule say so. *Scope* items 4 to 10; H3, H4 | `pnpm --filter @owlery/desktop run test` over the files the same listing prints for the paths the phase changed, the bundle's cases that read its texts in the tree among them. The issue's *Done when*: one fix pass of the daemon's chain, on a work item whose round record holds open findings, with a real crafter session on the bundle as the app ships it, whose committed record holds each close in its finding's section; and one answer that closes a finding twice, whose stage fails with H4's sentence. The run spawns an agent, so the orchestrator takes it | `79823c78` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #977 | The test files `apps/desktop/test/chain-build.test.ts`, `chain-command-stages.test.ts`, `comment-stages.test.ts`, `record-blocks.test.ts` and `round-record.test.ts`, whose waits #977 moves to `apps/desktop/test/waits.ts` (its branch read at `12f9ccd4` on 2026-12-07) | #977 | The owner put #977 first in the release. This work's cases take #977's helpers by merging the base, inside the rounds this work spends anyway |
| #523 | `apps/desktop/role-bundle/agents/crafter.md`, which #523's issue names as a place its fix could change; its branch held its `routing.md` alone at `7748a144` on 2026-12-07, so where its fix lands is not yet framed | #523 | Its change is likelier the smaller and the first cleared. This work merges the base after it, and its next round reads the crafter's definition as both changes leave it |

#67 and #619 were read too: #67 changes `docs/architecture.md` through its `## Rule changes` in *Code runs the order, the orchestrator judges*, a section this work does not change, and neither meets this work in a file or a rule.

## Operational impact

The pane's chain command changes two calls (H3): `fix-pass` and `comments` take the answer's file first. The bundle that tells a pane's session how to call them ships in the app with the command, so both change at one update of the app. A pane's session that runs the earlier call is refused with the usage. No migration, environment variable or dependency is added.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | What did the reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. The issue's *Done when* names the daemon's chain; the frame takes the same move for the pane's chain command and for the pass of line comments, which call the same recorder (G6), as the class of the defect (contract rule 12), and S1 to S3 hold each instance the *Done when* names. | the frame as the framer left it on `30658e52`, uncommitted, committed with this row | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-07 | Which rows move out: the next pass reads why the last one stopped stays in scope (*Scope* item 6); the three candidates are filed as #991 (a refused stage asked once more, milestone 8), #992 (refusals counted across work items, milestone 10) and #993 (a pass's Not done rows placed from its answer, milestone 8); the AgenticSeal issue the frame owes is AgenticSeal#1867. `routing.md` *Order* said the work touches no file #977 changes; the frame's *Overlap with the release* reads five test files #977 changes too, so the orchestrator repairs *Order*: this work merges after #977 and after #523. | `frame/design.md` *What the daemon could do beyond the issue*; `frame/plan.md` *Overlap with the release* | `CLAUDE.md` *Framing and research*; `skills/implement/merge-order.md` |
| 2026-12-07 | Phase 1, judged by the orchestrator: the build holds to *Scope* items 1 to 3, H1 and H2, with no frame statement made false, so no fold is owed. The run of `test:app` the *Verified by* cell left out was run by the crafter, as `docs/testing.md` *The runs of a work item* asks of a change under `apps/desktop/src/`. Its one red file, `menu-dialogs.test.ts` at `:692`, green alone, is no issue of its own: the built-app cases' presses and waits are #977's phases 9 to 11, whose row 11 names that file. Phase 2 follows. | `trail/phases/phase-1.md`; the phase's hand-back | `docs/testing.md` *The runs of a work item*; #977's `frame/plan.md` *Phases* row 11 |
