# Design: the open rows of a closing memo get a machine-readable form (#1609, #1608)

## Grounding

The tree as read at `8cf2f2bcc`, the base of the work item's branch. The removed records of #139 were read at `d97478e7e^`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening "A person settles a repository's records from the window" | It states which lines of a `gaps.md` keep a directory, so *Scope* item 8 changes it, in both editions. |
| `docs/architecture.md` *Overall layout*, as `CLAUDE.md` *Where the other rules stand* cites it for where a new subject's code stands | The reader of a closing memo is a new subject, so *Scope* item 2 gives it a module of its own. |
| `apps/desktop/role-bundle/README.md` *Where the files come from* | The bundle's files are Owlery's own and nothing holds one to the plugin's bytes. So *Scope* item 5 changes the bundle's form without waiting for the plugin, and *Scope* out item 1 leaves the plugin's form to the plugin. |
| `docs/testing.md` *The runs of a work item* | A phase that changes what the built app is built from runs the built-app files in one batch at its end. Each phase here changes `apps/desktop/src/` or `apps/desktop/role-bundle/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` names, so each *Verified by* cell names that batch. |
| `docs/testing.md` *A document the suite reads* | A case that opens a document of the bundle opens it through `apps/desktop/test/own-repository.ts`, and `scripts/suite-reads.mjs` names the test files that may. A case of A11 in a test file that list does not name for the bundle fails until the list names it. |

G1. **What produces the symptom** (read: `apps/desktop/src/daemon/settle.ts`, `apps/desktop/role-bundle/templates/records/sdd-gaps.md`, `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*). A row of `## Not verified` is a row of a Markdown table that a person or an agent writes by hand, found by a heading. The settle's reader decides a removal on that table, so it has to decide from source characters what is a heading, a section and a table. The issue asks to change this producer, so the frame frames that change.

G2. **The chain of findings** (read: `trail/rounds/round-5.md` to `round-12.md` of #139's directory at `d97478e7e^`, by `git show`). Rounds 5 to 12 each found a shape of Markdown that hid an open row from the reader: a heading in another spelling, a `###` heading, an indented or setext second heading, an entity or a look-alike letter, a table in a block quote or a list item, a fenced heading, a list marker inside prose, a line under `why:`, and a lone carriage return. The fixes ended in a list of the lines the form writes, which keeps a directory for any other line.

G3. **The block reader exists and already refuses a fence it cannot place** (read: `apps/desktop/src/daemon/record-blocks.ts`, `apps/desktop/src/daemon/decision-record-text.ts`). The reader takes the kinds of block from its caller. It returns the blocks whose every line parsed, a refusal for each block that did not, for a fence that never closes, for a line that opens an HTML comment, and for a fence line it cannot place because it stands in a list item, a block quote, an indent or after a line that opens an HTML block. It returns a notice for a fence whose first word is `aicd` or `iadd` and that is no block. `decisions.md` is read through it. A block opens only with the exact line of three backticks and `aicd` or `iadd`, outside every other fence.

G4. **No check of Owlery's reads a closing memo where it is written** (executed: `git grep -n -I -e "Not verified" -e "gaps\.md" 8cf2f2bcc -- apps/desktop/src pr-check scripts apps/desktop/scripts .github`). Under `apps/desktop/src` the search names `daemon/settle.ts`, which reads rows, and `daemon/settle-removal.ts`, `shared/protocol-settle.ts`, `daemon/stage-commit.ts`, `daemon/comment-stages.ts`, `daemon/gate-failure-stages.ts`, `daemon/build-stages.ts`, `daemon/records-place.ts` and `daemon/chain/prompts.ts`, which name the file and read no row. Under `pr-check` it names `lib/optin.py` and `lib/gitcmd.py`, which name the file alone.

G5. **Who writes the memo in Owlery's chain, and what commits it** (read: `apps/desktop/role-bundle/agents/crafter.md`, `apps/desktop/src/daemon/stage-commit.ts`, `apps/desktop/src/daemon/build-stages.ts`). A crafter writes `gaps.md` from the template when the first phase closes, and each later phase and fix pass adds to it. Owlery commits it with the stage's record: a build's record commit carries each path of the directory no commit holds, and the record commit of a fix pass, of a pass on line comments and of a pass on a failed check carries `gaps.md` where no commit holds it. A build's record commit already refuses a phase record that lacks its heading, with a stop that names why and commits nothing.

G6. **The plugin's form is the table, and the plugin's reader refuses a section that holds no table** (read: the plugin's `lib/gaps.py`, `templates/records/sdd-gaps.md` and `skills/code-review/gate-to-pull-request.md`, AgenticSeal 0.63.2). `check_text` reads one section headed `## Not verified` that holds the table `| Item | Who must answer |` or the block `- nothing`, and answers a section whose first line is neither with an error. `agentic unverified` exits 1 on it before the preflight, and `agentic settle` keeps the directory as one it cannot read. So a memo of this repository's own work cannot take the block form until the plugin reads it.

G7. **Every closing memo in this repository's history holds one of two exact lines of the old form, and none holds a block** (executed: `git rev-list --objects 8cf2f2bcc`, filtered to paths that end in `/gaps.md`, then `git cat-file blob` of each object and `grep -x -F` for each line). At `8cf2f2bcc` the history holds 382 such objects. 373 hold the line `| Item | Who must answer |` and 9 hold the line `- nothing`. None holds a line that opens with three backticks and `aicd` or `iadd`.

G8. **A build of Owlery from before this work keeps a directory whose memo is in the new form** (read: `apps/desktop/src/daemon/settle.ts` at `8cf2f2bcc`). Under `## Not verified` it accepts the table's head or `- nothing` as the first line, and answers any other line, a fence among them, as a memo it cannot read.

G9. **The release close does not wait for a directory the settle keeps** (read: `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/release-close.ts`). The close names as unsettled each directory of the release that no row keeps, and waits for the settle while one stands.

G10. **File sizes** (executed: `wc -l`; read: `scripts/file-sizes.mjs`). The guide is 800 lines and the limit 1000, under `apps/desktop/src` and `apps/desktop/test`. At `8cf2f2bcc`, `settle.ts` holds 638 lines, `record-blocks.ts` 701 and `test/settle-removal.test.ts` 576.

G11. **The places that name the old shape** (executed: `git grep -n -I -e "Who must answer" -e "Item cell" -e "\`Item\` cell" -e "the word \`closed\`" -e "no-change block" -e "\- nothing" 8cf2f2bcc -- apps/desktop/role-bundle apps/desktop/src docs pr-check scripts apps/desktop/scripts README.md CLAUDE.md`, and the same patterns with `Not verified` over `apps/desktop/test`). The search is a sample. *Scope* items 3, 5 and 8 name what it printed. The places it printed that hold as they stand: `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` and `apps/desktop/role-bundle/agents/framer.md` state the no-change block of `## Rule changes` and `## Removes`, which this work does not change, except the sentence of *Scope* item 5; `pr-check/lib/items.py` and `pr-check/skills/settle/scripts/rule_changes.py` read that block for a design; `docs/roadmap.md` states what release 0.11.0 shipped; `docs/testing.md` names a row of *Not verified* and no cell of it.

G12. **The daemon holds no Markdown parser** (executed: `grep -n "markdown\|marked\|remark" apps/desktop/package.json` printed nothing).

G13. **The absence search of phase 1** (executed at `8cf2f2bcc`: `git grep --no-color --no-line-number -c -P 'openGapsOf|MEMO_PROSE|MEMO_SECTIONS' 8cf2f2bcc -- . ':!agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form'`). It names `apps/desktop/src/daemon/settle.ts` alone, with 14 lines, and each is a line *Removes* takes out or *Scope* item 3 rewrites. The search can fail: it finds those lines today.

## Scope

In:

1. **The form.** A row of a closing memo's `## Not verified` is one `aicd` block, and a memo with nothing unverified says so in one block (H1). The word *row* stays the name of one item in every text.
2. **The reader of a closing memo**, in a module of its own, `apps/desktop/src/daemon/closing-memo.ts`, with its cases in `apps/desktop/test/closing-memo.test.ts`. It reads a memo's text into one of the readings of H2 and reads no file and no git. The kinds of block stand in `apps/desktop/src/daemon/record-blocks.ts`.
3. **The settle and the close read rows through that reader alone.** `apps/desktop/src/daemon/settle.ts` hands each memo's text to it, and its comments, with those of `apps/desktop/src/daemon/settle-removal.ts` and `apps/desktop/src/shared/protocol-settle.ts`, state the new rule (A1 to A6).
4. **The old reader goes** (*Removes*).
5. **The bundle's texts state the form.** `apps/desktop/role-bundle/templates/records/sdd-gaps.md` writes blocks under `## Not verified`. Each sentence that names the table, a cell of it, the word `closed` at the head of a cell or the block `- nothing` of that section is rewritten to H1, in `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, `skills/implement/fix-pass.md`, `skills/implement/framing.md`, `skills/verify/SKILL.md`, `skills/code-review/SKILL.md` and `agents/crafter.md` of the bundle, and the sentence "`## Not verified` reads the block the same way" of `docs/forms/the-rule-changes.md` of the bundle goes. The cases of `apps/desktop/test/role-bundle-texts.test.ts`, `role-bundle-frame.test.ts` and `role-bundle-review.test.ts` that pin those sentences pin the new ones.
6. **Owlery reads the memo where it is written.** The record commit of a stage a crafter ran, in the daemon's chain and in the chain command, is made only where the work item's `gaps.md` reads (A7, A8). Those stages are a build, a fix pass of a round, a fix pass of line comments and a pass on a failed check. A case of the build stage's check stands in `apps/desktop/test/build-stages.test.ts`.
7. **A crafter is told of a memo that does not read.** The prompt of each of those stages says so where the memo standing in the worktree does not read (A9). Its case stands in `apps/desktop/test/chain-prompts.test.ts`.
8. **The policy documents** (*Rule changes*).

The cases of an input, beyond the acceptance rows:

- **An older build.** A build from before this work keeps a directory whose memo is in the new form, as a memo it cannot read (G8). Nothing is removed that should stay.
- **A memo begun under the old form.** It is of the old form until its rows are rewritten as blocks (A4), and A8 and A9 have the next crafter stage rewrite them.
- **Concurrent edits and interruption.** The check of item 6 reads the worktree's file once, before the commit, and writes nothing. A person's edit between the read and the commit is not read again there. The settle reads the committed memo again and decides the removal, so the check is an early refusal and no second gate.
- **This repository's own memos.** They are written under the plugin, whose form is the table (G6). Until the plugin's form moves, Owlery's reader reads each as the old form and keeps its directory, and the close does not wait for it (G9). `frame/questions.md` Q1 holds this.

Out:

1. **The plugin's form.** Its template, `lib/gaps.py`, `agentic unverified` and `agentic settle` are the plugin's. The issue to file there: *feat: a row of a closing memo's `## Not verified` is an `aicd` block, so `agentic unverified` and `agentic settle` parse it exactly and read the table as the form before it*, which cites H1 and H2 of this design as the grammar the two readers share. This repository runs the plugin until Owlery's daemon runs its work, so its own memos change form when that issue ships.
2. **A reader in `pr-check/`.** The pull request check reads no closing memo today (G4), and this repository's memos are checked by the plugin. `plan.md` *Alternatives considered* holds the row.
3. **Code that writes or closes a row.** A person or an agent edits the block. *What the daemon could do beyond the issue* names what a writer would give.
4. **Rewriting an old memo by code.** That would read the table again, which is what this work stops.
5. **`## Scope confirmation` and `## Not done`.** They stay prose, and nothing is decided on them.
6. **What the close does with a kept directory** (G9), and how `decisions.md` is read.
7. **The messages the window draws.** `apps/desktop/src/shared/protocol-settle.ts` keeps its shape, and the renderer changes nothing, so no screenshot run is owed.
8. **`docs/roadmap.md`.** Its row of release 0.11.0 states that release, and the settle of this release writes this one's.

## User scenarios & acceptance *(mandatory)*

Each row on the settle holds in the plan of `settle-removal.ts` and in the close's reader alike.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. An open row keeps its directory | Given a released directory whose `gaps.md` holds a row block with `state: open`, when the settle plans, then the directory is kept, and the reason names the row's id, its item, who answers it and its line. A memo whose row blocks all read `state: closed`, and one that holds the block `unverified: none` alone, keep nothing. | cases of `test/settle-removal.test.ts` and `test/closing-memo.test.ts`; the built-app case of `test/settle-dialog.test.ts` |
| A2. A row is read wherever it stands | Given a memo with no `## Not verified` heading, with that heading written with an entity, a look-alike letter or an inline tag, or with a second such heading, when it holds an open row block under any of them, then the directory is kept as A1 states. | a case of `test/closing-memo.test.ts`, which is #1608's second *Done when* item in the new form |
| A3. A memo the block reader refuses, or names something in as not read, keeps its directory | Given a memo that holds a block H1 refuses, a fence the reader cannot place, a fence that never closes, a line that opens an HTML comment, or a fence like a block that is none, then the directory is kept, and each reason names the line and what the reader said. | cases of `test/closing-memo.test.ts` |
| A4. A memo of the old form keeps its directory, with why | Given a memo that holds the table head of the form before this one, the line H2 spells, whatever else it holds, closed row blocks among it, then the directory is kept and the reason says the memo is in the form before this one and that each row is rewritten as a block. Given a memo that holds no block of H1, the block `- nothing`, prose alone or nothing among them, then the directory is kept and the reason says it holds no row block and no `unverified: none`. | cases of `test/closing-memo.test.ts` and `test/settle-removal.test.ts`; the built-app case of `test/settle-dialog.test.ts` |
| A5. What stands unchanged | A directory with no `gaps.md` is kept by no memo. A `gaps.md` that is a link, or whose object git cannot read, keeps its directory with the reason it gives today. | the cases of `test/settle-removal.test.ts` that hold them today |
| A6. The close reads the same rule | The close names a directory as unsettled only where no row of its `decisions.md` and no reading of A1 to A5 keeps it. | the case of `test/settle-removal.test.ts` that reads the settle's commit as settled |
| A7. A stage's record is not committed over a memo that does not read | Given a stage of *Scope* item 6 that ended, when the work item's `gaps.md` stands in the worktree and its reading is not `rows` or `none` of H2, then the chain stops, nothing is committed, what the stage left stays, and the sentence names the file, the line where the reader gave one, and the reason. A memo with open rows is committed. A work item with no `gaps.md` is committed. | cases of the stages' test files, `test/build-stages.test.ts` among them |
| A8. The stop on a memo of the old form says how to mend it | Given A7 on a memo of the old form, then the sentence says that each row is rewritten as a block of the closing memo's form. | a case beside A7's |
| A9. A crafter's prompt names a memo that does not read | Given a stage of *Scope* item 6 whose prompt is written while the work item's `gaps.md` does not read as A7 states, then the prompt names the file and the reason and says the stage's record is not committed until the memo reads. Where the memo reads, or none stands, the prompt holds no such line. | a case of `test/chain-prompts.test.ts` |
| A10. A crafter writes a memo that reads | Given a crafter's build stage of a work item on the Owl Chain, run on a real session under the bundle's texts, when the stage ends, then the committed `gaps.md` reads as `rows` or `none`, and the settle's plan reads it without a refusal. | the orchestrator's run of `plan.md` *Phases*, phase 3 |
| A11. The bundle's own texts hold to the form | The template `templates/records/sdd-gaps.md` of the bundle, as it stands with its placeholders, is refused by the reader at a placeholder, and each example block of the bundle's `skills/implement/SKILL.md` reads. | a case that opens each file in the tree through the reader |

## User flow

The work changes no flow a user follows: the settle's dialog keeps its steps and shows other reasons, and a chain that stops over a memo stops and starts again as it does over any record.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The grammar of a closing memo's rows.** Each is one `aicd` block of the grammar `record-blocks.ts` reads, its fields in this order, one line each. A row: `unverified: <id>`, the id a whole number from 1 with no leading zero; `item: <text>`, what was not verified; `answerer: <text>`, who or what can answer it; `state: open` or `state: closed`; and `closure: <text>`, what closed it, which a block holds exactly where its state is `closed`. A memo with nothing unverified: `unverified: none`, then `grounds: <text>`. The reader refuses a block whose id an earlier block of the memo holds, a block `unverified: none` in a memo that holds a row block or an earlier `unverified: none`, and a value of `item:`, `answerer:`, `closure:` or `grounds:` that is whole one placeholder between `<` and `>`. A row is closed by changing its `state:` line and adding its `closure:` line, and never by deleting the block. A line outside every block is prose. | phase 2, for the bundle's texts; phase 3; a crafter and a person who write a memo; the plugin's issue of *Scope* out item 1 |
| H2 | **The readings of a memo, and what each decides.** The first that holds, in this order. `old form`: a line of the memo, its trailing white space apart, is the table head of the form before this one, `\| Item \| Who must answer \|` with each `\|` a bar. `unread`: the block reader gives a refusal or a notice. `no block`: the memo holds no block of H1. `rows`: it holds row blocks, each open or closed. `none`: it holds the block `unverified: none` alone. The settle lets a directory go for `none` and for `rows` with no open row, and keeps it for every other reading and for each open row. The check of *Scope* item 6 commits for `rows` and `none`, and stops for the other three. | the settle's dialog and the person who reads it; the close; phase 3; the plugin's issue of *Scope* out item 1 |

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question or a block the reader refuses, while its `gaps.md` holds an open row of `## Not verified`, one whose `Item` cell does not open with the word `closed` and the item after it, or holds any line the closing memo's form does not write, where either file is a link or cannot be read, and where its `routing.md` declares the branch the checkout stands on, which is that branch's own work. The form writes its title, the headings `## Scope confirmation`, `## Not verified` and `## Not done`, once each and in that order, under `## Not verified` the table `| Item | Who must answer |` or the block `- nothing`, whose reason continues four spaces in only on lines that open as prose does, and under the other two lines that open with a letter, a digit, a mark of emphasis or code or an image, or an item of a list whose text opens so, with a table under `## Not done`; so a line that opens with a space, `>`, `<`, a fence, a number, any other heading or a list's marker, at its start or where an item's text opens, keeps the directory, whatever it renders.
  to: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question or a block the reader refuses, while its `gaps.md` holds a row whose state is `open`, anything the block reader refuses or names as not read, no block of the closing memo's form, or the table head of the form before it, `| Item | Who must answer |`, where either file is a link or cannot be read, and where its `routing.md` declares the branch the checkout stands on, which is that branch's own work. A row of a closing memo is one `aicd` block, `unverified: <id>` with its `item:`, its `answerer:`, its `state:` and, where it is closed, its `closure:`, and a memo with nothing unverified holds the block `unverified: none` with its `grounds:`. The reader reads a block wherever it stands in the file and decides nothing on a line outside every block, a heading and a table among them, so no spelling of Markdown hides a row or makes one.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/settle-removal.test.ts apps/desktop/test/daemon-settle.test.ts apps/desktop/test/view-settle.test.ts apps/desktop/test/view-menus.test.ts
  to: check: apps/desktop/test/settle-removal.test.ts apps/desktop/test/closing-memo.test.ts apps/desktop/test/daemon-settle.test.ts apps/desktop/test/view-settle.test.ts apps/desktop/test/view-menus.test.ts
- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads.** A crafter writes `gaps.md` by hand, and the settle keeps a directory whose memo it cannot read, so a memo that does not read is refused where it is written and not found at the settle, after the work has merged. After a build, a fix pass of a round, a fix pass of line comments and a pass on a failed check, in the daemon's chain and in the chain command, Owlery reads the `gaps.md` that stands in the worktree with the settle's reader. Where the memo holds its rows as blocks, open or closed, or the block `unverified: none`, the record is committed. Where the reader refuses it, where it holds no block, and where it holds the table head of the form before this one, the chain stops with the file, the line and the reason, and commits nothing. The prompt of each of those stages names a memo that does not read, so the crafter mends it in that stage. A work item with no `gaps.md` is committed as before.
    check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 리더가 읽지 못한 블록이 있는 동안 남고, 그 `gaps.md`의 `## Not verified`에 열린 줄, 곧 `Item` 칸이 `closed`라는 낱말과 그 뒤의 항목으로 시작하지 않는 줄이 있거나, closing memo의 양식이 쓰지 않는 줄이 하나라도 있을 때도 남으며, 두 파일 중 하나가 링크이거나 읽을 수 없을 때도 남고, 그 `routing.md`가 체크아웃이 서 있는 브랜치를 선언할 때도 그 브랜치 자신의 작업이므로 남습니다. 양식은 제목, 각각 한 번씩 이 순서로 선 `## Scope confirmation`, `## Not verified`, `## Not done` heading, `## Not verified` 아래의 `| Item | Who must answer |` 표나, 이유가 네 칸 들여 산문처럼 시작하는 줄로만 이어지는 `- nothing` 블록, 다른 두 섹션 아래에서 글자, 숫자, 강조나 코드의 표시, 이미지로 시작하는 줄과 그 글이 그렇게 시작하는 목록 항목, 그리고 `## Not done` 아래의 표를 씁니다. 그러므로 공백, `>`, `<`, 펜스, 숫자, 다른 모든 heading, 목록 표시로 시작하는 줄은, 줄의 첫머리에서든 목록 항목의 글이 시작하는 자리에서든, 무엇으로 렌더링되든 작업 폴더를 남깁니다.
  to: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 리더가 읽지 못한 블록이 있는 동안 남고, 그 `gaps.md`에 상태가 `open`인 줄이 있거나, 블록 리더가 거부하거나 읽지 않았다고 이름 붙인 것이 있거나, closing memo 양식의 블록이 하나도 없거나, 이전 양식의 표 머리인 `| Item | Who must answer |`가 있을 때도 남으며, 두 파일 중 하나가 링크이거나 읽을 수 없을 때도 남고, 그 `routing.md`가 체크아웃이 서 있는 브랜치를 선언할 때도 그 브랜치 자신의 작업이므로 남습니다. closing memo의 줄 하나는 `aicd` 블록 하나입니다. 블록은 `unverified: <id>`와 그 `item:`, `answerer:`, `state:`를 가지며, 닫힌 줄은 `closure:`도 가집니다. 확인하지 못한 것이 없는 memo는 `unverified: none` 블록과 그 `grounds:`를 가집니다. 리더는 블록이 파일 어디에 있든 읽고, 블록 밖의 줄은 heading이든 표든 아무것도 결정하지 않습니다. 그러므로 Markdown을 어떻게 쓰더라도 줄을 숨기거나 만들어 낼 수 없습니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/settle-removal.test.ts apps/desktop/test/daemon-settle.test.ts apps/desktop/test/view-settle.test.ts apps/desktop/test/view-menus.test.ts
  to: check: apps/desktop/test/settle-removal.test.ts apps/desktop/test/closing-memo.test.ts apps/desktop/test/daemon-settle.test.ts apps/desktop/test/view-settle.test.ts apps/desktop/test/view-menus.test.ts
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **Owlery는 crafter가 돌린 단계의 기록을, 그 작업의 closing memo가 읽힐 때에만 커밋합니다.** crafter는 `gaps.md`를 손으로 쓰고, settle은 읽지 못하는 memo의 작업 폴더를 남깁니다. 그래서 읽히지 않는 memo는 작업이 머지된 뒤 settle에서 발견되지 않고, 쓰인 자리에서 거부됩니다. 빌드, 라운드의 fix pass, 줄 코멘트의 fix pass, 실패한 검사의 pass가 끝나면, 데몬의 체인에서도 체인 명령에서도, Owlery는 워크트리에 선 `gaps.md`를 settle의 리더로 읽습니다. memo가 열렸든 닫혔든 줄을 블록으로 가지거나 `unverified: none` 블록을 가지면 기록을 커밋합니다. 리더가 memo를 거부하거나, memo에 블록이 없거나, 이전 양식의 표 머리가 있으면, 체인은 파일과 줄과 이유를 말하며 멈추고 아무것도 커밋하지 않습니다. 이 단계들의 프롬프트는 읽히지 않는 memo를 이름으로 알리므로, crafter는 그 단계 안에서 memo를 고칩니다. `gaps.md`가 없는 작업은 전과 같이 커밋합니다.
    check: apps/desktop/test/closing-memo.test.ts apps/desktop/test/build-stages.test.ts apps/desktop/test/chain-prompts.test.ts

## Removes

The mechanism this work adds is the check of *Scope* item 6. What it takes out in return is the list of the lines the form writes, whose catch record is G2: it was written to answer the findings of rounds 5 to 12, and each later round found a line it let through.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reader of the table, with the list of the lines the form writes | `apps/desktop/src/daemon/settle.ts#openGapsOf`, `apps/desktop/src/daemon/settle.ts#MEMO_SECTIONS`, `apps/desktop/src/daemon/settle.ts#MEMO_PROSE` | `apps/desktop/src/daemon/closing-memo.ts` reads a memo, and decides nothing on a line outside a block, so no list of lines is needed. |
| The case that keeps a directory for an open row of the table and removes one whose rows are closed or that lists `- nothing` | `apps/desktop/test/settle-removal.test.ts`, the case whose name opens "keeps a directory whose `gaps.md` holds an open row of `## Not verified`" | It held the wiring from `readCommit` to the memo's reader, in the plan and in the close's reader, and that a memo read through git's objects keeps or lets go. A case of the same file holds that wiring for A1, with memos in the new form. |
| The case that keeps a directory for each line outside the form's list | `apps/desktop/test/settle-removal.test.ts`, the case whose name opens "keeps a directory whose `gaps.md` it cannot read in the form's shape" | It held one memo for each shape of rounds 5 to 12. Each such memo holds the table's head or no block, so A4's cases hold that each is kept, and A2's case holds the shapes over an open row block. |
| The sentences of the bundle that state the table, its cells, the word `closed` at a cell's head and the section's `- nothing` | the files of *Scope* item 5 | H1, as the same files state it after the change. |

#1608 asks for no change of its own once this work is built, and closes with it. Its first *Done when* item asks that no rendering of a second section or of a table lets a directory go, and the reader decides nothing on a heading or a table (H2). Its second item is A2's case.

## What the daemon could do beyond the issue

The daemon sees every work item's memo at every commit, each broad gate's result and each check of a pull request. The issue asks for a form and a reader. With them the daemon could do the following, each outside this work.

- **Close a row the daemon itself answered.** A row whose answerer is the broad gate, as `docs/testing.md` *The runs of a work item* has a crafter write for a file its sandbox refuses, could be closed by the daemon when that gate passes, with the gate's commit as its `closure:`. It needs a spelling of the answerer that code reads, and a writer of the block.
- **Let the person close or carry a kept row from the settle's dialog.** The dialog names each open row today and the person edits the file by hand. The daemon could write the `closure:` the person types, or open an issue from the row and close it with the issue's number, in the settle's commit.
- **Show a work item's open rows before its release.** The window could name them on the work item's line and in the pull request stage, so a row is answered while the work is in hand and not found at the settle.
- **Read every connected repository's memos at the update.** After the app updates to a build with this work, the daemon could list the work items whose memo is of the old form, so a person learns of them before a settle keeps their directories.

Framed 2026-12-19 by framer, before the build.
