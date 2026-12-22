# Design: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

The tree as read at `c68d29521`.

## Scope

The work gives the two free-text lines of a closing memo's row a fixed opening, has Owlery hold a crafter's stage to it where the row is written, and has Owlery name a row the inspection cannot clear before it spends a broad gate or an inspector on it. The closing memo is `gaps.md` of a work item's directory, and its rows are the `aicd` blocks under `## Not verified`. A row's `answerer:` line says who or what can answer an item that went out unverified, and its `closure:` line says what closed it.

In scope:

1. **The form of a row.** `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* states the openings of H1 and H2, and `apps/desktop/role-bundle/templates/records/sdd-gaps.md` shows an open row and a closed row in that form, each written whole: the closed row holds its opening, a colon, and what the run or the record showed of the item. The section and the paragraph *The `closure:` of a closed row names exactly what closed the item* keep the words of their headings, because other texts of the bundle and cases of the suite cite them.
2. **The reading of an opening** is a new subject, in a module of its own: `apps/desktop/src/daemon/memo-openings.ts`. It reads text alone, as `apps/desktop/src/daemon/closing-memo.ts` does, and holds the spellings of H1 and H2 once for the code.
3. **Each text of the bundle that has a role write or read a row** says the kind of the row by its opening: `apps/desktop/role-bundle/agents/crafter.md` *Order of work* and *Rules*, `apps/desktop/role-bundle/skills/implement/fix-pass.md` *The narrow set, then the read of the range*, `apps/desktop/role-bundle/skills/implement/framing.md` *Rules*, `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is Owlery's*, and `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Two stages, in order*.
4. **The hold on a memo's rows** is a new subject, in a module of its own: `apps/desktop/src/daemon/memo-hold.ts`. It decides which rows of a memo stop a crafter stage's record commit and which stop the inspection's start (H3), and resolves each coordinate against git and the worktree.
5. **A crafter stage's record commit** is refused on the rows H3 names, in the daemon's chain and in the chain command, and the stage's prompt names such a row beside a memo that does not read (S1 to S5). Each text of the bundle that says when Owlery refuses a pass's record says this refusal too: `apps/desktop/role-bundle/docs/forms/the-round-record.md`, the rule that opens **Each finding's close block has one writer**, `apps/desktop/role-bundle/skills/implement/fix-pass.md` *The close blocks, last*, and `apps/desktop/role-bundle/skills/inspection/SKILL.md`, its paragraph on `fix-pass <file>`.
6. **Before the broad gate and the inspection**, the daemon and the chain command name each row H3 names and start neither (S6, S7). `apps/desktop/role-bundle/skills/inspection/SKILL.md` says what a pane's session does with that answer.
7. **`apps/desktop/role-bundle/taken.json`** moves `templates/records/sdd-gaps.md` to release 0.67.0. Every other text this work changes keeps its release, as `frame/grounding.md` *Facts* gives the grounds for each.

Out of scope, each with why:

- **A ruling of the orchestrator is not written into the frame by this work.** The first *Done when* item of the issue has two clauses. The clause on correction rows holds at the commit read: no text of the bundle names one (S10). The clause on a decision written in place holds for the framer's reframe after a fold, for a fix pass's rewrite of a frame line and for the person's answer to a question of the batch, and it does not hold for a ruling on a stage's question or for the person's reversal of a decision, which stand in `decisions.md` alone. Each way of writing those two into the frame that the framing weighed meets a part of the chain this work does not otherwise touch (`frame/grounding.md` *Alternatives dropped*), and no record of this repository shows a ruling leaving a frame statement false. Q1 of `frame/questions.md` puts the cut to a person.
- **Owlery closes no row from its own run of the broad gate.** A run of the gate that passes does not show that it reached what a row names (`docs/testing.md` *The runs of a work item*, the paragraph that opens **Below the line of each run of test files**), so a close written by code would state more than the run showed. A row the gate answers stays open under its kind, and the inspector and the settle read it.
- **A person's run keeps its row of the memo.** In the daemon's chain the run also stands as a step of `decisions.md`, which Owlery writes from the crafter's `leaves:` block. The chain command writes no step from such a block, so in a pane the row is the one record of the run, and the crafter's definition is one text for both launches (`frame/grounding.md` *Facts*).
- **Owlery writes no row from a block a crafter hands back.** A crafter keeps writing the memo by hand, and S2 holds its spelling where it is written. *What the daemon could do beyond the issue* names the replacement.
- **Which kinds of open row give the inspector no `withheld` reason** is issue #1793's, which reads H1.
- **The settler's close of a row** takes no opening, and `apps/desktop/role-bundle/agents/settler.md` stays as it stands: it closes on a search of the tree or on nothing standing on the answer, which neither opening of H2 says.
- **The pull request check** changes in no file. It reads no closing memo (S9).

## User scenarios & acceptance *(mandatory)*

A crafter stage below is a build, a fix pass of a round, the pass on a batch of line comments and the pass on a failed check, in the daemon's chain and in the chain command. A row "spelt" holds an opening of H1 or H2 whose coordinate resolves.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a spelt memo commits | Given a memo whose open rows each hold an opening of H1 and whose rows the stage closed each hold an opening of H2, when a crafter stage ends, then Owlery commits the stage's record as before. | a case of the suite at the stage's record commit |
| S2 an open row with no opening stops the record commit | Given an open row whose `answerer:` opens with none of H1, a row an earlier build of Owlery wrote among them, when a crafter stage ends, then Owlery commits nothing of the stage's record, the chain stops with a sentence that names the memo's path, the row's id, its line and the openings, and the prompt of the next crafter stage names the row. A row spelt in another case or with two spaces holds no opening. | a case at the record commit, and a case of the prompt's line |
| S3 a coordinate that does not resolve stops it too | Given an open row spelt `a later act, phase <N>` where `frame/plan.md` at the head holds no phase `<N>` or the work item holds no plan, or spelt with a `<path>` the head holds no file at, then S2's stop, naming the coordinate. Where git cannot answer, the stop says what git said. | a case for each coordinate |
| S4 a row the stage closed holds an opening of H2 | Given a row that reads `state: closed` in the worktree and did not read closed with the same `closure:` in the memo at the commit the stage started from, when its `closure:` opens with neither opening of H2, names a commit the head does not hold, or names a path that is no file of the work item's directory or is the memo, then S2's stop, naming the row and which. | a case for each refusal |
| S5 a row closed before the stage is never held | Given a row closed with any `closure:` in the memo at the commit the stage started from and unchanged since, then no stage's record commit and no start of an inspection is refused for it, and the settle lets its directory go as before. | a case with a row closed in free text before the stage |
| S6 an open row the inspection cannot clear is named before the gate | Given the step owed is the broad gate or the inspection, when the memo at the head holds an open row with no opening, one whose coordinate does not resolve, or one spelt `before the inspection`, then the daemon runs no broad gate and starts no inspector session, and the chain stops with a sentence that names each such row as S2 does, says what closes it, and says that the mended memo is committed before the chain is started again, because this step reads the memo the head holds. The chain command's `owed` prints that sentence in place of the gate's and the inspection's step. The next start reads the memo at the head again, so a mend left uncommitted in the worktree meets the same stop (S12). | a case of the daemon's chain and one of the chain command; the run on the real path of phase 3 |
| S7 open rows of the other kinds start the inspection | Given open rows spelt `the broad gate`, `a later act, phase <N>`, `` the pull request checks, `<path>` `` or `the person` alone, each resolving, then the gate and the inspection run as before. | a case of the daemon's chain |
| S8 a memo that does not read is read as before | Given a memo that reads `old form`, `unread` or `no block`, a removed memo, or no memo, then each stop and each pass of `stage-commit.ts#memoStops` stands as before, and no row of it is read for an opening. A memo of `unverified: none` holds no row to read. | the cases that hold `memoStops` today, unchanged |
| S9 another build and the check read a new row | Given a row in the form of H1 and H2, then the closing memo's block grammar reads it as a row, as it reads any text of an `answerer:` and a `closure:` line, so a daemon of an earlier build and the settle read it; and the pull request check of every build reads no closing memo. | a case that the reader gives `rows` for a spelt memo; the search `git grep -n -i -e 'gaps' -e 'not verified' -- pr-check`, whose lines at the commit read are comments and one constant no file reads |
| S10 no text of the bundle has a party write a correction row | The search of phase 1 prints no line. | phase 1's *Verified by* |
| S11 each text of the bundle spells a row as the form does | Given the texts *Scope* item 3 names, then each row a text has a role write names its kind by an opening of H1, each close by an opening of H2, and each opening is spelt as `memo-openings.ts` spells it. The closed row that `apps/desktop/role-bundle/templates/records/sdd-gaps.md` shows holds, after its opening, a colon and words on what the run or the record showed. | a case that reads the bundle's texts in the tree beside the module's spellings, and reads that the template's closed row goes on after its opening |
| S12 the mend after S6 is one commit of the memo, and owes no round and no second gate | Given the stop of S6, when a commit that changes `gaps.md` alone spells each row the stop named, then the next start names no row, owes no verifying round for that commit, and owes no second run of the broad gate where one had passed and the gate's input names no path of the work item's directory; the step owed is the one S6 stood before, the gate where none had passed and the inspection otherwise, and the inspector reads the commit. The pull request check's records arm asks no round for it either, since the commit touches the work item's directory alone. In the daemon's chain a person makes that commit, by a save of the memo from the work item's Files tab or a commit from its Changes tab, since no role holds a grant to write there at this step; in a pane the session that orchestrates makes it, as it commits its other records. | a case of the daemon's chain: after a passed gate and a commit of the memo alone that spells the row, the step owed is the inspection; the run on the real path of phase 3, which commits the mend before it reads the step again |

## User flow

The work changes no flow a user follows: a person already meets a chain that stopped with a sentence, mends what it names and starts the chain again, and the work adds reasons for such a stop and no step.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The openings of an open row.** After the white space at its ends is dropped, the value of the `answerer:` line of a row whose `state:` reads `open` opens with exactly one of five spellings, in lower case and with single spaces, and either ends there or goes on with a colon and any text, which no code reads. (a) `the broad gate`: Owlery's run of the broad gate answers the item. (b) `a later act, phase <N>`: an act that runs only after the pull request merges first applies the promise, and `<N>`, a whole number from 1 with no leading zero, is the number of the phase of `frame/plan.md` *Phases* whose *Verified by* cell gives the run to that act. It resolves where the plan at the head holds a phase of that number. (c) `` the pull request checks, `<path>` ``: the checks of the work item's own pull request run what the item names, and `<path>`, between single backticks and holding none, is the path from the repository's top, joined with `/`, of the workflow file that runs them. It resolves where the head holds a file at that path. (d) `the person`: a run that a *Verified by* cell gives to the person, because it starts an agent or needs a platform the build's machine lacks, which the person takes after the inspection. (e) `before the inspection`: a row of none of the four, which a later stage of the chain closes before the inspection. Rows of (a), (b), (c) and (d) stand open at the inspection, and a row of (e) does not. | phases 2 and 3; a crafter and a pane's session that write a row; issue #1793, which names the kinds that give no `withheld` reason; issue #1795, whose subject is what answers a row of (a); a person who mends a row |
| H2 | **The openings of a closed row.** After the white space at its ends is dropped, the value of the `closure:` line opens with exactly one of two spellings, in lower case and with single spaces, and goes on with a colon and what the run or the record showed of the item, in the writer's words. The opening names where to look, and the words after the colon say what stood there, so a `closure:` that ends at its opening is not in the form. Owlery's code holds the opening alone: it reads nothing after it and stops no stage for what stands or is missing there, and whether those words say what closed the item is the inspector's reading. (a) `` ran `<command>` at `<commit>` ``: a run closed the item. `<command>` is the command as it ran, between single backticks and holding none, and `<commit>` is 7 to 40 hexadecimal digits in lower case, between single backticks, naming a commit the head holds, the head or one before it on its line. (b) `` recorded in `<path>` ``: a record of the work item holds what closed the item, and `<path>`, between single backticks and holding none, is the record's path from the work item's directory, joined with `/`. It resolves where the worktree holds a file there that is not the memo. | phases 2 and 3; a crafter and a pane's session that close a row; a person who mends a row |
| H3 | **Which rows are held, and where.** At a crafter stage's record commit Owlery holds each open row to H1 and each row S4 describes to H2. Before the broad gate and the inspection it holds each open row to H1 and names each open row of H1 (e). No other row is held: a row closed at the commit a stage started from, a row the settler closes, and every row at the settle, which reads `state:` alone as `closing-memo.ts#memoKeeps` does. The block grammar of a row does not change: `answerer:` and `closure:` stay any text to `record-blocks.ts`. | phases 2 and 3; issue #1793; the settle |

## The reading that shows the change acted

The saving the issue cites was counted on runs of the AgenticSeal plugin. The reading for the daemon's chain is taken in a repository whose work items the daemon ran, over each `inspection.md` its branches and release tags hold. A verdict block the daemon wrote holds `workflow: owl-chain` and a `rules:` line that names the version of Owlery it ran under. The blocks are split at the version that first carries this work. On each side the reading counts the blocks whose `Verdict:` reads `withheld`, and among them those whose reason names `gaps.md`, and it reads from the ledger's export how many entries of the inspection's kind each work item holds. The change acted where the share of `withheld` verdicts that name the memo falls and the inspections for each work item do not rise. A reason is read by its words, so the reading reports and decides nothing. `frame/grounding.md` *Facts* says why this repository gives it no figure from before the change, and who takes the reading.

## What the daemon could do beyond the issue

- **Write each row itself.** A crafter could hand back each row as an `aicd` block that names its kind and its coordinate, as it hands back a close block, and Owlery could compose the opening and the id and write the memo. No role would then spell an opening or place a fence. The count that would justify it is the crafter stages S2 stops once this work has shipped.
- **Mend a memo with a crafter's pass.** S6 stops for a person. The daemon could owe a crafter's pass on the memo there, as it owes one on a failed check, so a chain a person handed over does not wait on a row's spelling.
- **Close a row the gate answered.** Where a repository's gate records each test file it ran and each it skipped, Owlery could close a row of H1 (a) that names a file the run ran, from the run. The gate's record holds no such list today.
- **Count the stops.** The daemon sees every stop of S2 and S6 and every `withheld` verdict, and could add them to the ledger's export, so the reading above needs no person to read reasons.

## Rule changes

- add
  file: docs/aicd.ko.md
  section: 기록의 블록
  to: - **닫는 메모의 행**은 `gaps.md`에서 `unverified: <id>`로 여는 블록 하나이고, `item:`, `answerer:`, `state:`(`open`이나 `closed`)와, 닫은 행이면 `closure:`를 담습니다. 검증하지 못한 것이 없는 메모는 `unverified: none` 블록 하나와 그 `grounds:`를 담습니다. 열린 행은 `answerer:`의 여는 말로 자신의 종류를 밝힙니다. 여는 말은 `the broad gate`, `a later act, phase <N>`, `` the pull request checks, `<path>` ``, `the person`, `before the inspection` 가운데 하나이고, 줄은 거기서 끝나거나 콜론과 아무 글로 이어집니다. 닫은 행은 자신을 닫은 실행이나 기록을 `closure:`의 여는 말로 밝힙니다. 여는 말은 `` ran `<command>` at `<commit>` ``이나 `` recorded in `<path>` ``이고, 콜론과 함께 그 실행이나 기록이 항목에 대해 보여 준 것이 이어집니다. 릴리스의 settler가 닫은 행은 두 여는 말을 쓰지 않습니다. 종류마다 무엇을 뜻하고 `<N>`, `<path>`, `<command>`, `<commit>`이 무엇을 가리키는지는 역할 번들의 메모 양식인 `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*가 정하고, 코드가 쓰는 철자는 `apps/desktop/src/daemon/memo-openings.ts`에 있습니다. 블록의 문법은 두 줄을 글로 읽고 여는 말을 이유로 행을 거부하지 않으므로, 이 양식보다 먼저 쓴 메모도 전과 같이 읽힙니다.
    check: apps/desktop/test/memo-openings.test.ts apps/desktop/test/role-bundle-frame.test.ts apps/desktop/test/closing-memo.test.ts
- add
  file: docs/aicd.md
  section: The record blocks
  to: - **A row of the closing memo**, `gaps.md`, is one block opened by `unverified: <id>`, with `item:`, `answerer:`, `state:` (`open` or `closed`) and, where it is closed, `closure:`, and a memo with nothing unverified holds one block `unverified: none` with its `grounds:`. An open row says its kind in the opening of its `answerer:`, which is one of `the broad gate`, `a later act, phase <N>`, `` the pull request checks, `<path>` ``, `the person` and `before the inspection`, and which ends the line or goes on with a colon and any text. A closed row says the run or the record that closed it in the opening of its `closure:`, which is `` ran `<command>` at `<commit>` `` or `` recorded in `<path>` `` and goes on with a colon and what the run or the record showed of the item. A row that a release's settler closes takes neither opening. The role bundle's form of the memo, `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, says what each kind means and what each coordinate names, and `apps/desktop/src/daemon/memo-openings.ts` holds the spellings for the code. The block grammar reads both lines as text and refuses no row for its opening, so a memo written before this form reads as it did.
    check: apps/desktop/test/memo-openings.test.ts apps/desktop/test/role-bundle-frame.test.ts apps/desktop/test/closing-memo.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: **Owlery는 crafter가 돌린 단계의 기록을, 그 작업의 closing memo가 읽힐 때에만 커밋합니다.** crafter는 `gaps.md`를 손으로 쓰고, settle은 읽지 못하는 memo의 작업 폴더를 남깁니다.
  to: **Owlery는 crafter가 돌린 단계의 기록을, 그 작업의 closing memo가 읽히고, 열린 행과 그 단계가 닫은 행이 모두 정해진 여는 말을 가지며 그 말이 가리키는 곳이 실제로 있을 때에만 커밋합니다.** crafter는 `gaps.md`를 손으로 쓰고, settle은 읽지 못하는 memo의 작업 폴더를 남깁니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그래서 읽히지 않는 memo는 작업이 머지된 뒤 settle에서 발견되지 않고, 쓰인 자리에서 거부됩니다.
  to: 그래서 읽히지 않는 memo는 작업이 머지된 뒤 settle에서 발견되지 않고, 쓰인 자리에서 거부됩니다. 어떤 종류인지, 무엇이 닫았는지를 말하지 않는 행도 그 자리에서 거부되고, 그 행 때문에 판정을 보류하는 inspector에게 가서야 발견되지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: memo가 열렸든 닫혔든 줄을 블록으로 가지거나 `unverified: none` 블록을 가지면 기록을 커밋합니다.
  to: memo가 행을 블록으로 가지고 붙잡히는 행이 없거나, `unverified: none` 블록을 가지면 기록을 커밋합니다. 행은 [docs/aicd.ko.md *기록의 블록*](aicd.ko.md#기록의-블록)이 정한 여는 말에 맞춰 봅니다. 열린 행은 `answerer:` 줄이 열린 행의 어떤 종류로도 열리지 않거나, head의 `frame/plan.md`에 없는 단계를 가리키거나, head에 없는 워크플로 파일을 가리키면 붙잡힙니다. 그 단계가 닫은 행은 `closure:` 줄이 두 여는 말 가운데 어느 것으로도 열리지 않거나, head가 담지 않은 커밋을 가리키거나, 작업 폴더의 파일이 아닌 경로나 memo 자신을 가리키면 붙잡힙니다. 단계가 시작할 때 브랜치의 head였던 커밋의 memo에서 이미 같은 `closure:`로 닫혀 있던 행은 `closure:`가 무엇을 말하든 붙잡히지 않으므로, 이전 빌드 때 닫힌 행은 어떤 단계도 멈추지 않습니다. 체인 명령은 pass가 끝난 뒤에 순서를 읽고 pass 이전의 head를 가지고 있지 않으므로, 라운드나 묶음의 기록을 쓴 가장 새 커밋을 그 커밋으로 봅니다. 붙잡힌 행이 있으면 체인은 memo의 경로, 행의 번호와 줄, 붙잡힌 이유와 여는 말들을 밝히며, git이 답하지 못했으면 git이 한 말을 밝히며 멈추고 아무것도 커밋하지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 이 단계들의 프롬프트는 단계를 멈추게 할 memo를 밝히므로, crafter는 그 단계 안에서 memo를 고칩니다.
  to: 이 단계들의 프롬프트는 단계를 멈추게 할 memo나 행을 밝히므로, crafter는 그 단계 안에서 memo를 고칩니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/memo-hold.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-command-memo.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람이 계속하라고 말한 뒤에 세션이 `--persons-word <round>`로 그 한 회차의 멈춤을 넘기고, 이 멈춤은 `Automation`이 `yes`여도 그대로입니다.
  to: 사람이 계속하라고 말한 뒤에 세션이 `--persons-word <round>`로 그 한 회차의 멈춤을 넘기고, 이 멈춤은 `Automation`이 `yes`여도 그대로입니다. 전체 검사나 검수가 다음 단계인데 head의 closing memo에 검수가 통과시킬 수 없는 열린 행이 있으면, `owed`는 그 행을 밝히는 문장과 함께 `memo` 단계를 출력하고 건넬 단계가 없습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 전체 검사의 실행이 성립하지 않을 때만 저장소의 전체 검사를 돌리고, 마감 기록만 뒤따르는 가장 새 커밋, 곧 전체 검사의 가장 새 실행이 성립하는 커밋에 대한 판정을 검수자에게 묻습니다.** 전체 검사는 기록 뿌리의 `config.json`에 있는 `Broad gate` 명령이고, 그 커밋에 담긴 값을 씁니다.
  to: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 전체 검사의 실행이 성립하지 않을 때만 저장소의 전체 검사를 돌리고, 마감 기록만 뒤따르는 가장 새 커밋, 곧 전체 검사의 가장 새 실행이 성립하는 커밋에 대한 판정을 검수자에게 묻습니다.** closing memo에 검수가 통과시킬 수 없는 열린 행이 있으면 다음 규칙이 말하는 대로 둘 다 시작하지 않습니다. 전체 검사는 기록 뿌리의 `config.json`에 있는 `Broad gate` 명령이고, 그 커밋에 담긴 값을 씁니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **전체 검사와 검수 앞에서 데몬과 체인 명령은 closing memo의 열린 행 가운데 여는 말이 없는 행, 가리키는 곳이 실제로 없는 행, 검수 전에 닫혔어야 하는 행을 하나하나 밝히고, 둘 다 시작하지 않습니다.** 검수자는 그런 행이 있으면 판정을 보류하는데, 그 행은 전체 검사와 검수자의 세션을 쓰기 전에 밝힐 수 있었습니다. 이 단계는 작업의 검수자 모듈이 밝힌 검사 하나하나와 검수이고, 그때마다 Owlery는 워크트리의 것이 아니라 head가 담은 `gaps.md`를 읽습니다. 검수자가 읽는 것이 그 커밋이기 때문입니다. 열린 행은 [기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)가 말하는 대로 여는 말에 맞춰 보고, `before the inspection`으로 여는 행도 단계를 멈춥니다. 그때까지 어느 단계가 닫았어야 하는 행이기 때문입니다. 데몬의 체인은 그런 행마다 번호와 줄과 이유를 밝히고, 무엇이 그 행을 닫는지와, 고친 memo를 커밋한 뒤에 체인을 다시 시작해야 한다는 것을 말하는 문장과 함께 멈춥니다. 칸에서는 `owed`가 전체 검사나 검수 대신 `memo` 단계를 그 문장과 함께 출력하고, `gate`는 그 문장과 함께 거절합니다. 고치는 일은 memo만 바꾼 커밋 하나입니다. 그 커밋은 회차를 빚지지 않고, 전체 검사의 입력이 작업 디렉터리의 경로를 담지 않으면 전체 검사도 다시 빚지지 않으므로, 다음에 할 단계는 멈춤이 막고 있던 그 단계입니다. 데몬의 체인에서는 사람이 그 커밋을 만듭니다. 이 단계에서는 어느 역할에게도 거기에 쓸 허락이 없기 때문입니다. 칸에서는 세션이 만듭니다. 실패한 검사가 실행 대신 crafter의 패스를 빚지고 있으면 패스가 먼저 돌고, 그 crafter가 memo를 고칩니다. 다른 종류의 열린 행은 아무것도 멈추지 않고, `closure:`가 무엇을 말하든 닫힌 행도, 읽히지 않는 memo도, 지워진 memo도, memo가 없는 것도 멈추지 않습니다.
    check: apps/desktop/test/memo-hold.test.ts apps/desktop/test/chain-memo.test.ts apps/desktop/test/chain-command-memo.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 다만 그 페이즈에 crafter의 커밋이 하나 이상 있고, 세션이 디렉터리 밖에 변경을 남기지 않고 페이즈 기록을 썼으며, 작업의 closing memo가 [기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)에서 말하는 대로 읽히며, 앞 페이즈의 기록 커밋이나, 설계 폴더 밖은 바꾸지 않고 계획을 쓴 커밋부터 읽은 그 페이즈의 커밋 가운데, 사람이 바꾼 경로의 커밋처럼 Owlery가 기록을 커밋한 것을 뺀 어느 커밋도 다른 단계가 쓰는 기록을 바꾸지 않았을 때만 그렇게 하며, 그렇지 않으면 아무것도 커밋하지 않고 그 단계는 실패합니다.
  to: 다만 그 페이즈에 crafter의 커밋이 하나 이상 있고, 세션이 디렉터리 밖에 변경을 남기지 않고 페이즈 기록을 썼으며, 작업의 closing memo가 [기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)에서 말하는 대로 읽히고 행도 거기서 말하는 여는 말을 가지며, 앞 페이즈의 기록 커밋이나, 설계 폴더 밖은 바꾸지 않고 계획을 쓴 커밋부터 읽은 그 페이즈의 커밋 가운데, 사람이 바꾼 경로의 커밋처럼 Owlery가 기록을 커밋한 것을 뺀 어느 커밋도 다른 단계가 쓰는 기록을 바꾸지 않았을 때만 그렇게 하며, 그렇지 않으면 아무것도 커밋하지 않고 그 단계는 실패합니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: **Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads.** A crafter writes `gaps.md` by hand, and the settle keeps a directory whose memo it cannot read, so a memo that does not read is refused where it is written, and not found at the settle after the work has merged.
  to: **Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads, and where each open row of it and each row the stage closed holds its opening with a coordinate that resolves.** A crafter writes `gaps.md` by hand, and the settle keeps a directory whose memo it cannot read, so a memo that does not read is refused where it is written, and not found at the settle after the work has merged. A row whose text says neither its kind nor what closed it is refused there too, and not found by an inspector whose verdict it withholds.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where the memo holds its rows as blocks, open or closed, or the block `unverified: none`, the record is committed.
  to: Where the memo holds its rows as blocks and no row is held, or holds the block `unverified: none`, the record is committed. A row is held to the openings that [docs/aicd.md *The record blocks*](aicd.md#the-record-blocks) gives. An open row is held where its `answerer:` line opens with no kind of open row, names a phase that `frame/plan.md` at the head does not hold, or names a workflow file the head does not hold. A row the stage closed is held where its `closure:` line opens with neither opening, names a commit the head does not hold, or names a path that is no file of the work item's directory or is the memo. A row that read closed with the same `closure:` in the memo at the commit the branch's head stood at when the stage started is not held, whatever its `closure:` says, so a row closed under an earlier build stops no stage. The chain command reads the order after a pass and holds no head from before it, so it takes as that commit the newest one that wrote the round's or the batch's record. For a held row the chain stops with the memo's path, the row's id and line, why it is held and the openings, or with what git said where git could not answer, and commits nothing.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The prompt of each of those stages names a memo that would stop it, so the crafter mends the memo in that stage.
  to: The prompt of each of those stages names a memo or a row that would stop it, so the crafter mends the memo in that stage.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/memo-hold.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-command-memo.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The session passes that one round's stop with `--persons-word <round>` once the person has said to go on, and the stop holds under `Automation` `yes` as well.
  to: The session passes that one round's stop with `--persons-word <round>` once the person has said to go on, and the stop holds under `Automation` `yes` as well. Where the gate or the inspection is owed over an open row of the head's closing memo that the inspection cannot clear, `owed` prints the step `memo` with a sentence that names the row, and hands no stage.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit where no run of it holds there, and asks an inspector for a verdict on the newest commit that only the closing records follow, at which the gate's newest run holds.** The gate is the `Broad gate` command of the records root's `config.json` as that commit holds it.
  to: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit where no run of it holds there, and asks an inspector for a verdict on the newest commit that only the closing records follow, at which the gate's newest run holds.** Neither starts over an open row of the closing memo that the inspection cannot clear, as the next rule states. The gate is the `Broad gate` command of the records root's `config.json` as that commit holds it.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Before the broad gate and the inspection, the daemon and the chain command name each open row of the closing memo that holds no opening, whose coordinate does not resolve or that was due before the inspection, and start neither.** An inspector withholds its verdict over such a row, and the row could have been named before the gate and the inspector's session were spent. The step is each check of the work item's inspector module and the inspection, and at each of them Owlery reads the `gaps.md` that the head holds, not the worktree's, since the inspector reads that commit. An open row is held to its opening as [Records are committed to the repository](#records-are-committed-to-the-repository) states, and one that opens with `before the inspection` stops the step too, since a stage was to close it by then. The daemon's chain stops with a sentence that names each such row with its id, its line and why, says what closes it, and says that the mended memo is committed before the chain is started again. In a pane `owed` prints the step `memo` with that sentence in place of the gate or the inspection, and `gate` refuses with it. A mend is one commit of the memo. It owes no round, and no second gate where the gate's input names no path of the work item's directory, so the step owed next is the one the stop stood before. In the daemon's chain a person makes that commit, since no role holds a grant to write there at this step, and in a pane the session makes it. Where a failed check owes a crafter's pass in place of a run, the pass runs first, and its crafter mends the memo. Open rows of the other kinds stop nothing, and neither does a closed row, whatever its `closure:` says, a memo that does not read, a removed memo or no memo.
    check: apps/desktop/test/memo-hold.test.ts apps/desktop/test/chain-memo.test.ts apps/desktop/test/chain-command-memo.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Owlery then fills the phase's Status cell with the commit the head stands at, the session's last commit or a commit of Owlery's own after it, and commits the records, with the session's id in the `AICD-Built-By` trailer, where the phase holds a commit of the crafter's, the session left no change outside the directory and wrote its phase record, the work item's closing memo reads as [Records are committed to the repository](#records-are-committed-to-the-repository) states, and no commit of the phase other than Owlery's own commits of the records, the person's change of the route among them, read from the record commit of the phase before or from the commit that wrote the plan and nothing outside the frame's folder, changed one of the records other stages write.
  to: Owlery then fills the phase's Status cell with the commit the head stands at, the session's last commit or a commit of Owlery's own after it, and commits the records, with the session's id in the `AICD-Built-By` trailer, where the phase holds a commit of the crafter's, the session left no change outside the directory and wrote its phase record, the work item's closing memo reads and holds its rows as [Records are committed to the repository](#records-are-committed-to-the-repository) states, and no commit of the phase other than Owlery's own commits of the records, the person's change of the route among them, read from the record commit of the phase before or from the commit that wrote the plan and nothing outside the frame's folder, changed one of the records other stages write.

## Removes

- nothing
  why: the work rewrites sentences of the bundle and of the policy documents in place, and takes no unit of code, no case and no rule out of the tree.

Framed 2026-12-22 by framer, before the build.
