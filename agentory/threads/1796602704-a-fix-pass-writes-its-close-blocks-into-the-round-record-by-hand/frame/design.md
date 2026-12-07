# Design: the daemon places a fix pass's close blocks in the round record (#869)

## Grounding

The tree as read at `30658e52`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening **Owlery's code writes and commits each stage's record** | The decision that Owlery's code, and no role, writes a pass's close blocks into the record (`plan.md` *Alternatives considered*, the `chosen` row). The paragraph's sentence on who appends the close blocks is the one rule this work changes (*Rule changes*). |
| `docs/architecture.md` *Overall layout*, the items opening **Each subject of the code stands in a module of its own** and **No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines** | *Scope* item 1 places the writer of close blocks in a module of its own. G9 holds the measures of the files the work grows. |
| `docs/testing.md`, as it stands on the release branch | Each case this work adds follows it. Where #977 merges first, its helpers are taken by merging the base (`plan.md` *Overlap with the release*). |
| `CLAUDE.md` *Framing and research*, the item opening **A defect or cost that a work item's run shows in the method is filed as an Owlery issue** | The AgenticSeal issue owed beside this one (G10), and *What the daemon could do beyond the issue*. |
| `apps/desktop/role-bundle/README.md` *Where the files come from* | The bundle's taken texts are Owlery's to change for its own two launches, so *Scope* item 9 edits them in place and moves no release in `taken.json`. |

Facts the plan stands on. G1 to G9 are structural assumptions of the plan; G10 is what the report and *What the daemon could do beyond the issue* stand on, and G11 what *Scope* item 9 stands on.

- **G1** (read) In the daemon's chain, a fix pass's record is committed by `apps/desktop/src/daemon/build-stages.ts`, from `apps/desktop/src/daemon/daemon-chain-run.ts`, which hands it the crafter session's answer. The record is read from the worktree as the crafter left it and compared line by line with the one committed before the pass (`apps/desktop/src/daemon/chain/answers.ts`). A block placed outside its finding's section, and a second close block in one section, are refused there by the reader of `apps/desktop/src/daemon/round-record.ts`. This is where the issue's stop happens.
- **G2** (read) In a pane, the chain command's `fix-pass` (`apps/desktop/src/daemon/chain-command-stages.ts`) calls the same recorder of `build-stages.ts` with an empty answer, so both chains reach one recorder. Its `round` and `inspect` already take the role's answer as a file the session wrote (`chain-command-stages.ts`, the reading of the answer's file), and its usage stands in `apps/desktop/src/daemon/chain-command-here.ts`.
- **G3** (read) A role session's answer, as the daemon reads it, is the text of the session's final result: `apps/desktop/src/daemon/daemon-role-sessions.ts` sets it from the result event. The proofer's whole round record already reaches the daemon this way, and so do a crafter's `asks:` and `leaves:` blocks.
- **G4** (read) The daemon already writes close blocks itself where the orchestrator settles a round: `apps/desktop/src/daemon/chain/settlement.ts` places one at the end of each settled finding's section, after its last line that is not blank, from the sections `round-record.ts` gives, refuses a finding with no section and one closed already, and reads the written text back with the record's reader before anything is committed.
- **G5** (read) The pass of a batch of the person's line comments is the same mechanism on another record: `apps/desktop/src/daemon/comment-stages.ts` reads the batch's record the crafter left through the same comparison of `chain/answers.ts`, with the batch's reader, and `apps/desktop/src/daemon/chain/comments-prompt.ts` tells the crafter to append one close block under every comment. The batch's record keeps a round record's findings and close blocks under one `## Findings` heading (`apps/desktop/src/daemon/comment-batch.ts`). The pane reaches it through `apps/desktop/src/daemon/chain-command-comments.ts`, again with an empty answer.
- **G6** (executed) The class of stages whose record takes close blocks from a role's hand is these two, listed by the callers of the one function that reads a hand-appended close block, `git grep -n "fixPassRecord" -- apps/desktop/src` at `30658e52`: `build-stages.ts` and `comment-stages.ts`. The settlement is the one writer of close blocks in the daemon (`git grep -n "CLOSE_BLOCK" -- apps/desktop/src/daemon/chain`).
- **G7** (read) A stage that fails stores its sentence on the work item's chain, and a chain started again keeps its list of stages: `apps/desktop/src/daemon/daemon-chain-stage.ts` writes the failure, and `apps/desktop/src/daemon/daemon-chain-start.ts` carries the stored stages into the restarted chain. The daemon starts no role session again with a refusal: a refused answer fails the stage, and the chain stops.
- **G8** (read) The record the daemon writes keeps the format the pull request check reads (`pr-check/skills/code-review/scripts/chain_check.py`, `pr-check/lib/fields.py`): a close block in its finding's section, at most one per finding. This work changes no line of that format and no line of `pr-check/`.
- **G9** (executed) `wc -l` at `30658e52`: `daemon-chain-run.ts` 889, `chain-command-stages.ts` 627, `build-stages.ts` 457, `settlement.ts` 357, `round-record.ts` 333, `chain/answers.ts` 325, `chain/prompts.ts` 647, `record-blocks.ts` 644. The guide is 800 lines and the limit 1,000 (`scripts/file-sizes.mjs`). `daemon-chain-run.ts` stands past the guide, so *Scope* item 6 adds there only the read of the stored stage.
- **G10** (read and executed) AgenticSeal 0.51.4 has the same gap: its `skills/implement/fix-pass.md` *The close blocks, last* has the crafter append the close blocks by hand, and its `skills/code-review/scripts/chain_check.py` refuses a close block outside every finding and a second one in a finding, at the pull request rather than at a commit. `gh issue list -R MichaelYcJo/AgenticSeal --state all --search "close block"` on 2026-12-07 listed no issue about it. An AgenticSeal issue is owed beside this one, and filing it is the orchestrator's act.
- **G11** (read) `apps/desktop/role-bundle/docs/forms/the-round-record.md` *The round record* states "Owlery writes no close block: a finding that no fix pass answers stays open", which the settlement's close blocks (G4) already contradict. *Scope* item 9 rewrites the paragraph that holds it.

## Scope

In scope:

1. **The writer of close blocks**, a module of its own, `apps/desktop/src/daemon/record-closes.ts`. It takes a record of findings' text, the reader of that record, and one close per finding, and gives the text with each close placed as H2 states, or refuses. It refuses a finding the record holds no section of, a finding the record already closes, and a written text the record's reader refuses. The settlement's close blocks (`chain/settlement.ts`) are written through it, unchanged in their bytes (S11), and the writing part of `settlement.ts` moves there (*Removes*).
2. **The answer block of a close**, the kind H1 states, among the kinds a stage's answer holds in `apps/desktop/src/daemon/record-blocks.ts`.
3. **The reading of a pass's closes from its answer**, in `apps/desktop/src/daemon/chain/answers.ts`, the module that reads a stage's answer. It gives one close per finding, and refuses an answer that closes one finding twice and one that closes a finding the committed record does not hold open (S2, S3), each with the content H4 states.
4. **A fix pass's record in both chains** (`build-stages.ts`): the record committed is the round record as it was committed before the pass, with the answer's closes placed by *Scope* item 1. A worktree's round record that differs from that committed one is refused (S4). The checks that stand are kept: the head descends from the head before the pass, the worktree holds no change outside the work item's directory, each `fixed <commit>` names a commit the branch holds and the round's target does not, which changed a place the finding's or the close's `location:` names, and the caller's stop for a finding left open.
5. **The pass of a batch of line comments in both chains** (`comment-stages.ts`), the same way on the batch's record (S9). Every comment still needs a close before the record is committed.
6. **The sentence of a stopped pass reaches the next pass** in the daemon's chain (S10): where the newest stage of the work item's chain failed, the prompt of a fix pass (`chain/prompts.ts`) and of a pass of line comments (`chain/comments-prompt.ts`) names that stage's stored failure sentence. `daemon-chain-run.ts` reads it from the stored stages (G7) and hands it to the prompt. A pane names none, since the chain command's refusal reaches the pane's session directly.
7. **The pane's chain command** takes the pass's answer as a file, H3 (`chain-command-stages.ts`, `chain-command-comments.ts`, and the usage in `chain-command-here.ts`).
8. **The prompts** of a fix pass (`chain/prompts.ts`) and of a pass of line comments (`chain/comments-prompt.ts`) tell the crafter to hand back one H1 block for each finding or comment it answers, in its final message, and to edit no line of the record. Each prompt shows the block's form.
9. **The role bundle's texts** state that a pass hands its close blocks back in its answer and that Owlery places them, in place of each sentence that has the pass append them to the record:
   - `apps/desktop/role-bundle/skills/implement/fix-pass.md` *The close blocks, last*, and the paragraph opening **Then whoever makes the pass makes the reading** of *The narrow set, then the read of the range*;
   - `apps/desktop/role-bundle/docs/forms/the-round-record.md` *The round record*: its opening paragraph's "the crafter closes its findings", the paragraph opening **The fix pass appends one close block per finding and edits nothing else in the file**, and the paragraph opening **Each finding's close block has one writer** (G11);
   - `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The fix pass*, and the rows `fix-pass` and `comments` of the table in *The loop*;
   - `apps/desktop/role-bundle/agents/crafter.md` *Job*, and the paragraphs of *Rules* opening **The frame is judged before it is built to** and **Before you hand back, your range and the work item's records are read**;
   - `apps/desktop/role-bundle/agents/proofer.md` *Order of work*, the sentence "Write no close block: the fix pass appends it";
   - `apps/desktop/role-bundle/skills/code-review/SKILL.md` *The record*, the sentence that has the fix pass append the close block;
   - `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* and *5. Incorporate review — read the round records first*;
   - `apps/desktop/role-bundle/templates/records/sdd-gaps.md` *Not done*;
   - `apps/desktop/role-bundle/README.md` *What the bundle leaves out*, its last paragraph.
10. **The rule of `docs/architecture.md`** on who appends the close blocks, through *Rule changes*.

Out of scope:

- The pull request check and the record's format (G8): the record the daemon writes is one the check already reads, so no line of `pr-check/` changes.
- The proofer's answer and the settlement's decision: neither changes. The settlement's close blocks only move to the shared writer.
- Starting the crafter's session again with a refusal so it answers once more without the person: the daemon has no such resume of a role session (G7), and building one is a candidate issue (*What the daemon could do beyond the issue*).
- AgenticSeal's own fix pass (G10): it is AgenticSeal's to change, through its own issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The closes reach the record through the daemon | Given a round record with open findings, when a fix pass of the daemon's chain answers with one H1 block for each finding it answers, then the record committed after the pass holds each as one close block in its finding's section, as H2 states, every other line as it was committed before the pass, in the one commit that records the pass | A chain case of the daemon's run, with the suite's stand-in crafter answering; and the run on the real path `plan.md` phase 2 names |
| S2 A second close for one finding is refused | Given that answer, when two of its H1 blocks name one finding, then nothing of the record is committed, the stage fails with a sentence that names the finding and says the pass hands back one block for each finding (H4), and the fix commits stay on the branch | A case of the answer's reader, and a chain case that reads the stage's stored failure |
| S3 A close for a finding that is not open is refused | When an H1 block names a finding the record already closes, a settled one among them, or a number the record holds no open finding of, then the stage fails the same way, naming that finding and why | Cases of the answer's reader and of the writer |
| S4 A pass that edited the record is refused | When the round record in the worktree differs from the committed one after the pass, a close block appended by hand among it, then nothing is committed and the sentence says the pass hands back its close blocks in its answer and edits no line of the record (H4) | A chain case whose stand-in crafter appends a block to the record |
| S5 Any order of blocks | When the answer gives its H1 blocks in any order, then each is placed by its number in its own section | A case of the writer |
| S6 No close at all | When the answer holds no H1 block, then every open finding stays open, and the chain stops the pass as it stops a pass that leaves a finding open today | A chain case |
| S7 A record with other line ends | When the committed record's lines end in CRLF, or its last line has no line end, then the written record keeps the line end the record uses and each placed block reads | A case of the writer |
| S8 The pane | Given a pane's session that ran the crafter's subagent, when it writes the subagent's answer to a file and runs `fix-pass <file> --by <id>` (H3), then S1 to S6 hold through the chain command, and a refusal is the command's refusal, which the pane's session reads; `fix-pass --by <id>` with no file is refused with the usage | Cases of the chain command |
| S9 The pass of line comments | Given a batch of line comments, when the pass answers with one H1 block for each comment in the daemon's chain, or through `comments <file> --by <id>` in a pane, then each lands in its comment's section, and the record is committed only once every comment holds one, as today | Cases of the comments pass in both chains |
| S10 The next pass reads why the last one stopped | Given a fix pass of the daemon's chain that stopped with a sentence of S2, S3 or S4, when the person starts the chain again and the fix pass runs once more, then its prompt names that sentence | A case of the prompt, and a chain case that starts the chain again |
| S11 The settlement's closes are unchanged | When the orchestrator's settlement closes findings, then the round record it commits is byte for byte what it was before this work, for the same record and the same settlement | The settlement's cases, which stand |
| S12 Interruption | Given the daemon's end that cuts a fix pass, when the chain starts again, then the round record in the worktree is the committed one, since no pass writes it, and the closes recorded are those of the pass that ran after the cut | A chain case of a cut pass |
| S13 A record an earlier build's pass left | Given a worktree whose round record holds close blocks a pass under an earlier build appended and nobody committed, when the next pass ends, then S4 refuses it, and that pass's prompt already names the record as a draft no party has read | A chain case |
| S14 The texts | Each place *Scope* item 9 names states that a pass hands its close blocks back in its answer and that Owlery places them, and none of them has the pass append one to the record | The bundle's cases that read its texts in the tree |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A pass's close, in its answer.** One `iadd` block for each finding, or comment, the pass answers, standing in the final message of the crafter's session, or in the file a pane's session hands the chain command. Its first line is `closes: <n>`, where `<n>` is the finding's number in the record, or the comment's in a batch, written `[1-9][0-9]*`. The lines after it are those of the record's close block, with the same keys, shapes and counts as `apps/desktop/src/daemon/record-blocks.ts` spells the close kind: `verdict:` once (`fixed <commit>`, `rejected` or `deferred <home>`), then at most one `answer:` and at most one `location:`. A block of another kind beside these, `asks:` and `leaves:` among them, keeps its meaning. | The daemon's recorders of a fix pass and of a pass of line comments, in both chains; the crafter, through its prompt and `skills/implement/fix-pass.md`; a pane's session, through `skills/inspection/SKILL.md` |
| H2 | **Where a close lands.** For each H1 block, one close block in the record: the `verdict:` line, then the `answer:` and the `location:` lines where the H1 block holds them, in that order, in a fence of three backticks and `iadd`, after one blank line, at the end of the finding's section after its last line that is not blank, as the settlement places its close blocks today. Every other line of the record stays as it was committed before the pass. | The proofer of the verifying round, the pull request check, the daemon's reader of round records, and the inspector |
| H3 | **The pane's two calls.** `fix-pass <answer-file> --by <session> [--persons-word <round>]` and `comments <answer-file> --by <session>`, the answer's file first, as `round <answer-file>` and `inspect <answer-file>` take theirs. `--by` and `--persons-word` keep their meaning. The file holds the subagent's answer unchanged, or, where the session made the pass itself and passes `--by the session`, the H1 blocks the session wrote. | A pane's session, through `skills/inspection/SKILL.md` and the command's usage |
| H4 | **What each refusal says.** Each refusal of S2, S3 and S4 names the finding, or the comment, it is about, where it is about one, says which rule the answer or the record broke, and says what the pass writes instead: one H1 block for each finding it answers, none for a finding the record already closes, and no edit of the record. In the daemon's chain the sentence is the stage's failure, which the chain shows and S10 carries into the next pass's prompt. In a pane it is the chain command's refusal. | The crafter of the next pass, a pane's session, and the person who reads the chain's sentence |

## What the daemon could do beyond the issue

- **Cheap and inside the scope, taken:** the next pass reads why the last one stopped (*Scope* item 6). Without it, the daemon's chain shows the refusal to the person alone, and the crafter that runs the pass again starts with no word of it.
- **A candidate for a follow-up issue:** start the crafter's session again once, with the refusal as its next message, so a misplaced or doubled close is mended without the person's restart. The daemon keeps each role session's id, but it holds no way to send a finished session a further message, so the issue builds one and decides how many times a stage is asked again.
- **A candidate for a follow-up issue:** count, across every work item on the machine, how often each kind of stage answer is refused and by which sentence. The daemon stores each failed stage's sentence, so it could show which rule of the method keeps costing a restart. This issue's lesson surfaced only at a release's settle, by a person's reading.
- **A candidate for a follow-up issue:** the same move for the other text a pass writes by hand into a shared record, the rows of `gaps.md` `## Not done` that a pass with no close block writes. Owlery could place them from the answer too.

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Whoever makes a fix pass commits its fixes and appends the close blocks, and Owlery commits the record after the pass. In a pane the chain command's `fix-pass` commits it, with the pass's session in the `IADD-Built-By` trailer, and refuses a record that is already committed.
  to: Whoever makes a fix pass commits its fixes and hands back one close block for each finding it answers in its answer, and edits no line of the round record. Owlery places each block at the end of its finding's section of the record as it was committed before the pass, refuses an answer that closes one finding twice or closes a finding that is not open and a record the pass changed, and commits the record. The pass of a batch of the person's line comments hands back its close blocks the same way. In a pane the chain command's `fix-pass <answer-file>` commits it, with the pass's session in the `IADD-Built-By` trailer, and refuses a record that is already committed.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 수정 단계를 맡은 쪽은 수정을 직접 커밋하고 닫는 블록을 덧붙이며, Owlery는 수정 단계가 끝난 뒤 기록을 커밋합니다. 칸에서는 체인 명령의 `fix-pass`가 그 단계의 세션을 `IADD-Built-By` 트레일러에 적어 기록을 커밋하고, 이미 커밋된 기록은 거절합니다.
  to: 수정 단계를 맡은 쪽은 수정을 직접 커밋하고, 답한 지적마다 닫는 블록 하나를 자기 답에 담아 돌려주며, 회차 기록은 한 줄도 고치지 않습니다. Owlery는 수정 단계 전에 커밋된 기록에서 각 블록을 그 지적의 절 끝에 놓고, 한 지적을 두 번 닫거나 열려 있지 않은 지적을 닫는 답과 수정 단계가 바꾼 기록은 거절하고, 기록을 커밋합니다. 사람이 남긴 줄 코멘트 묶음을 처리하는 단계도 닫는 블록을 같은 방식으로 돌려줍니다. 칸에서는 체인 명령의 `fix-pass <answer-file>`가 그 단계의 세션을 `IADD-Built-By` 트레일러에 적어 기록을 커밋하고, 이미 커밋된 기록은 거절합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The writing of close blocks inside the settlement | `apps/desktop/src/daemon/chain/settlement.ts#closedAt` | `apps/desktop/src/daemon/record-closes.ts`, the writer every close goes through (*Scope* item 1) |
| The line-by-line comparison of a record a pass left with the committed one | `apps/desktop/src/daemon/chain/answers.ts#fixPassRecord` | No pass writes the record any more: its closes come from the answer (*Scope* item 3), and a changed record is refused whole (*Scope* item 4) |
| The blank lines a hand-appended block may stand between | `apps/desktop/src/daemon/chain/answers.ts#padding` | Read only by the comparison above, which goes |
| The cases of that comparison | `apps/desktop/test/chain-answers.test.ts`, the cases under "the record a fix pass left" | Their behaviour goes with the comparison, and the cases of S2 to S5 hold what replaces it |

Framed 2026-12-07 by framer, before the build.
