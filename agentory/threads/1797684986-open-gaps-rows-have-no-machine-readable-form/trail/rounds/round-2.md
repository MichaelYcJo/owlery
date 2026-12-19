# Review round 2: 1797684986-open-gaps-rows-have-no-machine-readable-form

```aicd
target: ba46808b8, fixes f2102cc4c..ba46808b8
```

This is the verifying round of round 1's fix pass. The round read round 1's record first, then issue #1609 through `gh issue view`, `routing.md`, and the diff of `f2102cc4c..ba46808b8`: the fix commits `e35aa8d13` and `53d4edf5d`, and the record commit `ba46808b8`. It read that diff with the code it describes, `apps/desktop/src/daemon/record-blocks.ts`, `markdown-walk.ts` and `closing-memo.ts`, before it opened the work item's records. `agentory/parity.json` is not declared.

The round carried these facts from round 1 and did not establish them again: where the memo's reader and the settle's wiring stand, and round 1's answers to stage 1 for the build's code. The fix diff changes no line of logic under `apps/desktop/src`, only the module comment of `closing-memo.ts`. The round re-ran the reader's behaviour that the fixed sentences describe, by the probes below. In the commands below, `<clone>` is the round's `git clone --no-local` of the branch at `ba46808b8`, made in the round's scratch directory, with the worktree's two `node_modules` directories copied into it.

## Findings

### 1. The fixed texts name two kinds of line that leave a memo unread, and a fence in a list item or a block quote leaves it unread too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/implement/SKILL.md:439-444`, `apps/desktop/test/role-bundle-frame.test.ts:329`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_memo.test.ts` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_inline.test.ts` in `<clone>/apps/desktop`, and `git grep -n -F -e "opens an HTML block above a block" -e "a line above a block that opens an HTML block" -e "블록 위에서 HTML 블록을 여는 줄" -- .` at the target; read `apps/desktop/src/daemon/record-blocks.ts:631-632`, `apps/desktop/src/daemon/record-blocks.ts:722-725`, `apps/desktop/src/daemon/markdown-walk.ts:168-196`
reopens: round-1#1
```

Why it matters: round 1's finding 1 found that the texts told a memo's writer that a line outside every block decides nothing, while such lines make the memo unread and keep its directory. The fix replaced that with a list of two kinds: a line that opens an HTML comment, and a line above a block that opens an HTML block. The bundle's skill then tells the writer "Write neither in a memo". The reader refuses more than those two kinds. Its refusal sentence, `record-blocks.ts:632`, says so itself: "a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent". `markdown-walk.ts:168` marks every fence behind a list item, a block quote or an indent as uncertain, even where its closer pairs it. `markdown-walk.ts:193` marks every fence below as uncertain where a line in a list item or a block quote opens with `<`. `record-blocks.ts:725` refuses each such fence line. So the close of round-1#1 does not hold for the whole class: the fixed sentences still tell a writer something false about which lines outside the blocks keep the directory.

The probes show it in shapes a crafter writes. A memo with one closed row and, under `## Not done`, a list item that quotes a command in a `sh` fence kept its directory, with two refusals at the fence lines. The same fence in a block quote kept it too. So did a list item `- <kbd>Cmd</kbd> pressed`, a block quote `> <b>x</b>`, and a four-space indent that holds a fence, each above the closed row. The same `sh` fence at the start of its line read, and the directory went. The bundle's sentence also places the HTML-block line "above a block". The probe kept the directory where a `<details>` line stood below the last block and above a `text` fence. The sentence's own reason, "cannot place the fences below it", covers that case, but its condition does not.

This costs what round 1's finding named. A crafter that follows the sentence writes a fenced command inside a list item of `## Not done`. The memo then reads as one the reader cannot read. The check of *Scope* item 6 is cut into #1626, so no stage refuses the memo where it is written. The directory is kept at the settle, after the merge.

The fix diff took the list of two kinds from round 1's own paste-ready text, and that text missed the fences inside a container. The search above printed the bundle's sentence, its pin, both editions of the architecture document, and three passages of round 1's record, which no later step acts on. The comment of `closing-memo.ts:7-8` names "a fence it cannot place" in general and holds as it stands. The frame's correction rows that state the two kinds are finding 2. The search is a sample: a statement of the fact in other words escapes it.

Which lines leave the walk unsure is bounded by `markdown-walk.ts#walk`. The text below names the shapes a writer meets as rules to follow, not as a list the reader holds. It does not reach a fence closer with text after its run, or a fence that directly follows a paragraph left open inside raw HTML. For each of these the settle's reason names the line.

In `apps/desktop/role-bundle/skills/implement/SKILL.md`, the sentences from "A line outside every block can still keep the directory" to "Write neither in a memo." become:

```markdown
A line outside every block can still keep the directory, as a memo the
reader cannot read, and the settle then names the line and why. So write
each fence at the start of its line, never in a list item, a block quote
or an indent, such as a command quoted under an item of `## Not done`.
Above any fence, open no line with `<`, and open no list item's or block
quote's text with it, as the template's guidance line opens: the reader
then cannot place the fences below it. And write no line that opens an
HTML comment, `<!--`, anywhere in the memo.
```

In `apps/desktop/test/role-bundle-frame.test.ts:329`, the pinned sentence becomes the text above, with its line breaks read as single spaces as `flat` reads it:

```ts
    expect(skill).toContain("A line outside every block can still keep the directory, as a memo the reader cannot read, and the settle then names the line and why. So write each fence at the start of its line, never in a list item, a block quote or an indent, such as a command quoted under an item of `## Not done`. Above any fence, open no line with `<`, and open no list item's or block quote's text with it, as the template's guidance line opens: the reader then cannot place the fences below it. And write no line that opens an HTML comment, `<!--`, anywhere in the memo.");
```

In `docs/architecture.md:416`, the clause after the semicolon, "a line outside every block that opens an HTML comment, or that opens an HTML block above a block, keeps the directory as a memo the reader cannot read.", becomes:

```markdown
a line outside every block that opens an HTML comment, a fence in a list item, a block quote or an indent, and a line above a fence whose text opens with `<`, at the line's start or in a list item or a block quote, keep the directory as a memo the reader cannot read.
```

In `docs/architecture.ko.md:416`, the sentence "다만 블록 밖에서 HTML 주석을 여는 줄과, 블록 위에서 HTML 블록을 여는 줄은 리더가 읽지 못하는 memo로서 작업 폴더를 남깁니다." becomes:

```markdown
다만 블록 밖에서 HTML 주석을 여는 줄, 목록 항목이나 인용이나 들여쓰기 안에 선 펜스, 그리고 펜스 위에서 줄 첫머리나 목록 항목, 인용 안의 글 첫머리가 `<`로 시작하는 줄은 리더가 읽지 못하는 memo로서 작업 폴더를 남깁니다.
```

```aicd
verdict: fixed 83550dfbc
answer: The fix pass did not take the round's paste-ready text, which answers the finding with a longer list of shapes, and wrote the rule as the correction row of `frame/plan.md:89` gives it, by what the reader reads: each block is a fence at the memo's top level, every other line is plain prose, and anything the reader cannot read as one or the other leaves the memo unread and keeps the directory. The texts name only the line that opens an HTML comment, which is `record-blocks.ts#COMMENT_LINE`'s own refusal and no fence, and send every fence the reader cannot place to `record-blocks.ts#UNSURE`, the one place those shapes stand. The bundle's skill gives two of them as examples after "such as", a fence in a list item and one below a line that opens with `<`, as the template's guidance line does, and ends "So a memo holds blocks at its top level and plain prose, and nothing else." Both editions of `docs/architecture.md:416` say the same with no example, and the comment of `closing-memo.ts` adds the pointer to `UNSURE` beside its general wording. `role-bundle-frame.test.ts` pins the skill's two new sentences and the absence of "Write neither in a memo."; the pin was seen red against the skill as `9f73a5e4f` holds it, with `agentic red --timeout 0 --from 9f73a5e4f --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'A11 of #1609'" role-bundle/skills/implement/SKILL.md` in `apps/desktop`, which printed "agentic red: red (exit 1 with the paths as 9f73a5e4f holds them, exit 0 at HEAD 83550dfbc; ...)". No unit of code changed, so no mutation run was owed. The evidence's search, `git grep -n -F -e "opens an HTML block above a block" -e "a line above a block that opens an HTML block" -e "블록 위에서 HTML 블록을 여는 줄" -- .`, run again at `83550dfbc`, prints only lines of `trail/rounds/round-1.md` and `trail/rounds/round-2.md`, records no later step acts on. Run at `83550dfbc`'s tree: `pnpm run typecheck` in `apps/desktop` exited 0, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over `role-bundle-frame`, `closing-memo`, `role-bundle-texts`, `role-bundle-review`, `tests-reading`, `usage-forecast` and `usage-hold` printed `Test Files  7 passed (7)`.
location: `apps/desktop/role-bundle/skills/implement/SKILL.md:436-446`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `apps/desktop/src/daemon/closing-memo.ts:7-9`, `apps/desktop/test/role-bundle-frame.test.ts:328-331`
```

### 2. The plan's correction rows state two kinds of line that leave a memo unread, where the reader refuses a third

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:86`, `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:88`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_memo.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/src/daemon/record-blocks.ts:632`, `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/design.md:98`
```

Why it matters: the frame is read as its correction rows correct it. The row at `frame/plan.md:88` corrects H1's last sentence to "a line outside every block is prose, except a line opening an HTML comment anywhere and a line opening an HTML block above the blocks, which leave the memo unread". The row at `frame/plan.md:86` gives the `to` text of `## Rule changes` as the same two kinds. The target refuses a third kind, a fence in a list item, a block quote or an indent, and a line whose text in an item or a quote opens with `<` (finding 1's probes). H1 names its readers at `frame/design.md:98`. One of them is the plugin's issue of *Scope* out item 1, which cites H1 as the grammar the two readers of a memo share. A party that builds the plugin's reader from H1 as corrected would read as whole a memo that Owlery's reader keeps, so the two readers of one memo would disagree. `frame/design.md` G3 already states the full set, so the frame holds the fact and the correction rows narrow it.

The fix pass does not write the frame. The orchestrator answers with a correction row in `frame/plan.md` *Judgments of the run*:

```markdown
| <date> | Which frame statement this corrects: the two kinds of line outside every block that the rows of 2026-12-19 on the `to` text of `## Rule changes` and on H1's last sentence state. In their place: a line outside every block is prose, except a line that opens an HTML comment anywhere, a fence in a list item, a block quote or an indent, and a line above a fence whose text opens with `<`, at the line's start or in a list item or a block quote; each leaves the memo unread, as `frame/design.md` G3 and `record-blocks.ts#UNSURE` state; and the `to` text of each edition is the wording round 2's finding 1 gives. | Round 2's finding 1 and its probes. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
```

```aicd
verdict: fixed 9f73a5e4f
answer: The orchestrator's correction row of 2026-12-20 in `frame/plan.md` *Judgments of the run*, committed in `9f73a5e4f`, corrects the two rows of 2026-12-19 that named two kinds of line: a line outside every block is prose except a line that opens an HTML comment, a fence in a list item, a block quote or an indent, and a line above a fence whose text opens with `<`, each of which leaves the memo unread as `frame/design.md` G3 and `record-blocks.ts#UNSURE` state, and the `to` text of each edition states the rule by what the reader reads and sends the reader of the exceptions to `record-blocks.ts#UNSURE`. The fix pass writes no frame line; both editions of `docs/architecture.md:416` now hold that wording, in `83550dfbc`.
location: `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:89`
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: the work item now holds `changelog.md`, in the form of the release's other fragments: a title, the issue's paragraph and one bold-led item per change. Its items match the code at the target. A memo keeps its directory for an open row, for no block, for a block that does not read or a placeholder, and for an HTML comment's line (`closing-memo.ts#memoKeeps`). A memo of the old form keeps its directory with `REWRITE_SAYS`. It names no phase 3 and no version move, as `frame/plan.md:73` and the correction row at `frame/plan.md:87` give. Read at the target, and against `git show origin/release/v0.12.0:` of the base's two fragments.

What matched: the fix diff changes no behaviour. Under `apps/desktop/src` it changes only the module comment of `closing-memo.ts`, and the rest is texts, records and one pin. So what worked before still works, and round 1's answers on the code carry. Read: `git diff f2102cc4c..ba46808b8 -- apps/desktop/src`.

What matched: the fix diff touches no seam between modules: no call, no wiring, no exported shape. So the round owes no break. The new pin in `role-bundle-frame.test.ts:329-330` can fail, since neither the sentence it holds nor the absence it asserts stood in the skill at `f2102cc4c`. Read.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed one line, `paired` for `apps/desktop/test/role-bundle-frame.test.ts:180` and `apps/desktop/test/role-bundle-review.test.ts:107`. The case stands: the two share only the shape of a list of pinned sentences. The first pins `skills/implement/framing.md` and `agents/framer.md` on a run only the person can take. The second pins `agents/inspector.md` and `agents/proofer.md` on the issue's record as text people wrote.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` named no file, so no file owes a line of one subject.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`. The round ran only its probes, as contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| Whether the owner accepts that this repository's release close stops waiting for the settle on its own memos until the plugin's form moves. The build follows the default, **As framed**. | `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_memo.test.ts` in `<clone>/apps/desktop`, a probe of memos beside one closed row, each asserting whether `memoKeeps` keeps the directory | First run, 11 cases: `Tests  11 passed (11)`. Kept: an HTML comment's line in `## Scope confirmation`, indented, or below the last block; `<details>`, `</details>` or `<?x?>` above the block; `<details>` below the last block with a `text` fence below it; `<details>` above an open row. Went: a comment's line inside a `text` fence, a comment in the middle of a line, and `<details>` below the last block with no fence below. The round added three cases and ran the file a second time: `Tests  2 failed \| 12 passed (14)`. A `sh` fence in a list item of `## Not done` and the same fence in a block quote each kept the directory, refused at the fence lines with `record-blocks.ts#UNSURE`. The same fence at the start of its line went. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_inline.test.ts` in `<clone>/apps/desktop`, five memos each with a line above one closed row, each asserting that nothing keeps the directory | `Tests  3 failed \| 2 passed (5)`. A tag inside a paragraph, closed or left open, kept nothing. A list item `- <kbd>Cmd</kbd> pressed`, a block quote `> <b>x</b>`, and a four-space indent that holds a fence each kept the directory. |
| `git grep -n -F -e "decides nothing on a line outside every block" -e "블록 밖의 줄은" -- . ':!agentory/threads'` at the target, round 1's finding 1's search run again | Two lines: `apps/desktop/role-bundle/skills/writing-style/SKILL.md:262`, which states the rule of a record's fields and holds, and the pin of its absence at `apps/desktop/test/role-bundle-frame.test.ts:330`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | no file grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | one `paired` line, judged under *Confirmations* |
