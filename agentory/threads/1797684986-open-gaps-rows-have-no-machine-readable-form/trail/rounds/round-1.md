# Review round 1: 1797684986-open-gaps-rows-have-no-machine-readable-form

```aicd
target: 4b280554a against origin/release/v0.12.0
```

The round read issue #1609 through `gh issue view`, the diff of `8cf2f2bcc..4b280554a` (the branch's merge base with `origin/release/v0.12.0`, then its tip) and the code it calls, before it opened the work item's records. Phase 3 is cut into #1626 by the correction row of `frame/plan.md` *Judgments of the run*, so the round judged the work without it, and read *Scope* items 6 and 7, the `add` operations of `## Rule changes`, rows A7 to A10, and every other frame sentence that states the check of item 6, as that row corrects them. This is the first round, so it carried no fact from an earlier round. `agentory/parity.json` is not declared. In the commands below, `<clone>` is the round's `git clone --no-local` of the branch at `4b280554a`, made in the round's scratch directory, with the worktree's dependency directories copied into it.

## Findings

### 1. The texts tell a memo's writer that a line outside every block decides nothing, and such a line keeps the directory

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/implement/SKILL.md:436-439`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `apps/desktop/src/daemon/closing-memo.ts:4-7`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_probe.test.ts` in `<clone>/apps/desktop`, and `git grep -n -F -e "decides nothing on a line outside every block" -e "블록 밖의 줄은" -- . ':!agentory/threads'` at the target; read `apps/desktop/src/daemon/record-blocks.ts:722-726`, `apps/desktop/src/daemon/markdown-walk.ts:193-196`, `apps/desktop/test/closing-memo.test.ts:96-98`, `apps/desktop/test/role-bundle-frame.test.ts:301-305`
```

Why it matters: the bundle's implement skill, the text a crafter writes the memo from, says "The reader reads a block wherever it stands in the file and decides nothing on a line outside every block". The code decides on such lines. `record-blocks.ts:724` refuses every line outside a fence that opens `<!--`, wherever it stands, and `record-blocks.ts:725` refuses each fence line the walk cannot place, which is every fence below a top-level line that opens with `<` and a letter (`markdown-walk.ts:193-196`). Each refusal makes the memo `unread`, and `memoKeeps` keeps the directory for it. The build's own cases show it: `closing-memo.test.ts:98` keeps a directory for one `<!-- a row -->` line beside a closed row, and `role-bundle-frame.test.ts:301-305` reads the template as `unread` because its guidance line `<one block for each row; ...>` opens an HTML block above the block. The round's probe kept the directory of a memo whose closed row stood above the line `<details>` and an open row below it. Those cases show the reader fails closed, so this is no hidden row. The defect is that a writer who trusts the sentence writes an HTML comment in `## Scope confirmation`, or keeps the template's guidance line above the blocks, and the memo then reads as one the reader cannot read. With the check of *Scope* item 6 cut into #1626, no stage refuses the memo where it is written. The directory is then kept at the settle, after the merge, which is the cost the issue's first *Done when* item names. The same universal stands in `docs/architecture.md:416`, in its Korean edition at the same line, and in the module comment of `closing-memo.ts`. The frame told the build to write it there: `frame/design.md` `## Rule changes`, the `to` of the first `change` operation of each edition. The search above printed those three and `apps/desktop/role-bundle/skills/writing-style/SKILL.md:262`, which states the rule of a record's fields in general and holds. The search is a sample: a statement of the fact in other words escapes it. The bundle sentence also lists what makes a memo unread and names neither line.

In `apps/desktop/role-bundle/skills/implement/SKILL.md`, the sentence "The reader reads a block wherever it stands in the file and decides nothing on a line outside every block, so the heading `## Not verified` is where a person looks, and no spelling of a heading or a table hides a row or makes one." becomes:

```markdown
The reader reads a block wherever it stands in the file and reads no row
from a heading or a table outside every block, so the heading
`## Not verified` is where a person looks, and no spelling of a heading or
a table hides a row or makes one. Two kinds of line outside every block
still keep the directory, as a memo the reader cannot read: a line that
opens an HTML comment, `<!--`, anywhere in the memo, and a line that opens
with `<` and a letter above a block, as the template's guidance line does,
since the reader then cannot place the fences below it. Write neither in a
memo.
```

In `docs/architecture.md:416`, the sentence "The reader reads a block wherever it stands in the file and decides nothing on a line outside every block, a heading and a table among them, so no spelling of Markdown hides a row or makes one." becomes:

```markdown
The reader reads a block wherever it stands in the file and reads no row from a line outside every block, a heading and a table among them, so no spelling of Markdown hides a row or makes one; a line outside every block that opens an HTML comment, or that opens an HTML block above a block, keeps the directory as a memo the reader cannot read.
```

In `docs/architecture.ko.md:416`, the sentences "리더는 블록이 파일 어디에 있든 읽고, 블록 밖의 줄은 heading이든 표든 아무것도 결정하지 않습니다. 그러므로 Markdown을 어떻게 쓰더라도 줄을 숨기거나 만들어 낼 수 없습니다." become:

```markdown
리더는 블록이 파일 어디에 있든 읽고, 블록 밖의 줄에서는 heading이든 표든 줄을 읽지 않습니다. 그러므로 Markdown을 어떻게 쓰더라도 줄을 숨기거나 만들어 낼 수 없습니다. 다만 블록 밖에서 HTML 주석을 여는 줄과, 블록 위에서 HTML 블록을 여는 줄은 리더가 읽지 못하는 memo로서 작업 폴더를 남깁니다.
```

In `apps/desktop/src/daemon/closing-memo.ts:4-7`, the module comment's sentence becomes:

```ts
// holds the block `unverified: none`. The reader reads a block wherever it
// stands in the file and reads no row from a line outside every block, a
// heading and a table among them, so no spelling of Markdown hides a row or
// makes one. A line outside every block that the block reader refuses, an
// HTML comment's opener or a fence it cannot place, makes the memo `unread`.
```

The fix pass does not write the frame. The `to` text of `frame/design.md` `## Rule changes` holds the old sentence in both editions, so the orchestrator corrects it with a correction row. Whether a check of this repository compares the paragraph with the operation's `to` text the round did not read.

```aicd
verdict: fixed e35aa8d13
answer: Both editions of `docs/architecture.md` and the comment of `closing-memo.ts` take the round's wording as given, which the plan's correction row makes the frame's `to` text. The bundle's `skills/implement/SKILL.md` takes it in the fix pass's own words, since the paste-ready text counts the lines ("Two kinds of line") and names only a line that opens with `<` and a letter, where `markdown-walk.ts:193` also stops at `</`, `<?` and `<!`: the sentence now says that a line that opens an HTML comment anywhere, and a line above a block that opens an HTML block, "such as one that opens with `<` and a letter", keep the directory, and asks the writer to write neither. `role-bundle-frame.test.ts` pins that sentence and that "decides nothing on a line outside every block" is gone; the pin was seen red against the skill as `f2102cc4c` holds it, with `agentic red --timeout 0 --from f2102cc4c --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" role-bundle/skills/implement/SKILL.md` in `apps/desktop`, which printed "agentic red: red (exit 1 with the paths as f2102cc4c holds them, exit 0 at HEAD e35aa8d13; ...)". No unit of code changed, only texts and a comment, so no mutation run was owed. The evidence's search, `git grep -n -F -e "decides nothing on a line outside every block" -e "블록 밖의 줄은" -- . ':!agentory/threads'`, run again at `53d4edf5d`, prints `apps/desktop/role-bundle/skills/writing-style/SKILL.md:262`, which states the general rule of a record's fields and holds, and `apps/desktop/test/role-bundle-frame.test.ts:330`, the pin that the sentence is gone; over `agentory/threads` it adds `frame/design.md:107` and `:122`, the `to` texts the plan's correction row replaces, and the fix pass does not write the frame. Beyond that search, `frame/design.md` H1's last sentence, "A line outside every block is prose.", states the fact in other words and is the orchestrator's to correct. The nit on A11's place of refusal was fixed where this pass touched it, in the title of A11's case (`role-bundle-frame.test.ts:297`); `frame/design.md:88` and the nit's `frame/plan.md:37` are frame lines the fix pass does not write. Run at `e35aa8d13`: `pnpm run typecheck` in `apps/desktop` exited 0, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over `role-bundle-frame`, `closing-memo`, `role-bundle-texts`, `role-bundle-review` and the three files `tests-reading.mjs` names for the two architecture documents printed `Test Files  7 passed (7)`.
location: `apps/desktop/role-bundle/skills/implement/SKILL.md:436-445`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `apps/desktop/src/daemon/closing-memo.ts:4-8`, `apps/desktop/test/role-bundle-frame.test.ts:297`, `apps/desktop/test/role-bundle-frame.test.ts:328-330`
```

### 2. The work item holds no `changelog.md`, which the plan says this work adds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:73`, `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/changelog.md`
evidence: executed `git ls-tree -r --name-only HEAD -- agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/` at `4b280554a`
```

Why it matters: `frame/plan.md:73` says "#1601 carries the release's version move, and this work adds its `changelog.md` alone." The listing at the target names seven files of the work item and no `changelog.md`. The crafter writes `changelog.md` in the last phase. The correction row made phase 2 the last phase after phase 2 had closed, so no phase wrote it. `agentic pr-body` copies the changelog into the pull request's body, and the release's notes are read from the fragments. The two other work items of this release's base that merged each hold one (`git ls-tree -r --name-only origin/release/v0.12.0 -- agentory/threads`). The orchestrator, acting on the plan's sentence, would compose the body and merge with no fragment of this work.

The fix pass writes the file in the form the base's fragments take, such as `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/changelog.md`: a title, the issue's paragraph, then one bold-led item for each change. The entry names the change a person meets after the update: a closing memo's rows are `aicd` blocks, and a memo in the table's form keeps its directory at every settle until its rows are rewritten. Its words are the fix pass's, so no snippet is given here.

```aicd
verdict: fixed 53d4edf5d
answer: The work item's `changelog.md` is written in the form the release's fragments take, a title, the issue's paragraph and one bold-led item per change: the rows of a closing memo are `aicd` blocks that the settle reads alone, with what keeps a directory; a memo of the earlier table form keeps its directory at every settle until its rows are rewritten; the role bundle gives the new form; and both editions of the architecture document state it. It names no phase 3 and makes no version move, which `frame/plan.md` gives to #1601. It holds no `### Process changes` table: the diff changes no file of this repository's way of working, since `CLAUDE.md` is untouched and the role bundle's texts are product content Owlery ships.
```

## Confirmations

What matched: the change does most of what issue #1609 asks. The settle and the close read rows only through `closing-memo.ts#readClosingMemo`, called at `apps/desktop/src/daemon/settle.ts:377`. A memo of the old form keeps its directory with why, by `closing-memo.ts:65` and `:107`, and a memo with no block by `:111`. #139's list of lines is gone, since the absence search of `frame/plan.md` *Phases* printed no line, with exit 1. The form stands in `aicd` blocks of `record-blocks.ts#CLOSING_MEMO_BLOCK`, and the bundle gives it to the party that writes the memo. The first *Done when* item's "checked where it is written" goes with #1626, as the correction row states and `gh issue view 1626` shows. Executed and read.

What matched: what worked before still works. `decisions.md` is read as before, and a memo that is a link or whose object git cannot read keeps its directory with the reason it gave before (`apps/desktop/test/settle-removal.test.ts`, the #1609 case). In the break run, the ten other cases of that file passed. The memos of the history are kept by design, under the issue's second *Done when* item. Read, and executed through the break below.

What matched: the tests protect the change. One seam lies between `settle.ts#readCommit` and the memo's reader. Phase 1's record holds two breaks of it. The round broke it a third way, dropping the old form's reason at `settle.ts:377`, and `test/settle-removal.test.ts` failed on the #1609 case. The seam between the template and the reader is held by A11's case, which phase 2's record shows red against the base and under three mutants of each text. Executed and read.

What matched: no shape the round tried lets a memo with an open row read as one whose directory goes, outside the old form's table. A row block in a block quote, a list item, an indent of two or four spaces, or below a `<details>` line, an opener spelt with tildes, four backticks, upper case or a trailing space, and lone carriage returns each kept the directory (probe below). The shape that let a directory go is a table under a head that is not the old form's exact line, beside a closed block. `frame/plan.md` *Alternatives considered* chooses that reading, with G7's count of the history's memos. Executed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed one line, `paired` for `apps/desktop/test/role-bundle-frame.test.ts:180` and `apps/desktop/test/role-bundle-review.test.ts:107`. The case stands: the two share the shape of a list of pinned sentences, and they pin different files and facts. One pins `skills/implement/framing.md` on the run left to the person. The other pins `agents/inspector.md` and `agents/proofer.md` on the issue's record.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` named no file, so no file owes a line of one subject.

## Nits

| What differs | Location |
|---|---|
| The row says `record-blocks.ts` grows by two kinds; the build added one kind, `CLOSING_MEMO_BLOCK`, for both blocks, which phase 1's record names. | `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:37` |
| A11 says the template as it stands is refused at a placeholder; the reader refuses it at its two fence lines, below a guidance line that opens an HTML block, and A11's case pins that, as phase 2's record names. | `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/design.md:88` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`: the round ran only its probe and its break, as contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| Whether the owner accepts the lapse of the close's wait on this repository's own memos until the plugin's form moves; the build follows the default, **As framed**. | `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_probe.test.ts` in `<clone>/apps/desktop`, a probe of 14 memos, each asserting that `memoKeeps` gives at least one reason | 13 passed and 1 failed. A row block in a block quote, beside `unverified: none` and beside a closed row, below `<details>`, indented four or two spaces, or in a list item read `unread`, and so did an opener spelt `~~~aicd`, with a trailing space, in upper case or with four backticks. An `iadd` opener, lone carriage returns and an unclosed inline comment above the block each read the open row. The failure: a table under `\|Item\|Who must answer\|` with an open row, beside a closed block, read `rows` with no open row and kept nothing. |
| A break of `apps/desktop/src/daemon/settle.ts:377` through the `Edit` tool in `<clone>`, filtering out the old form's reason from `memoKeeps`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` in `<clone>/apps/desktop`; the line was restored after the run | `Tests  1 failed \| 10 passed (11)`: the case opening "keeps a directory whose `gaps.md` holds an open row block" failed |
| `git grep --no-color --no-line-number -P 'openGapsOf\|MEMO_PROSE\|MEMO_SECTIONS' -- . ':!agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form'` at the target | no line, exit 1 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | no file grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | one `paired` line, judged under *Confirmations* |
