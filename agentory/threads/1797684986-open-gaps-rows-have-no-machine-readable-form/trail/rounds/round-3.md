# Review round 3: 1797684986-open-gaps-rows-have-no-machine-readable-form

```aicd
target: 0f0ce00cd, fixes 9f73a5e4f..0f0ce00cd
```

This is the verifying round of round 2's fix pass. The round read round 2's record first. Then it read issue #1609 through `gh issue view`, `routing.md`, and the diff of `9f73a5e4f..0f0ce00cd`: the fix commit `83550dfbc` and the record commit `0f0ce00cd`. It read that diff with the code the texts describe, `apps/desktop/src/daemon/record-blocks.ts`, `markdown-walk.ts` and `closing-memo.ts`, before it opened the work item's records. It read the correction row of `9f73a5e4f` at `frame/plan.md:89` at step 6, with the other records. `agentory/parity.json` is not declared.

The round carried these facts from rounds 1 and 2 and did not establish them again: where the memo's reader and the settle's wiring stand, and round 1's answers to stage 1 for the build's code. The fix diff changes no line of logic under `apps/desktop/src`, only the module comment of `closing-memo.ts`. The round judged whether the texts now hold for every refusal the reader makes. It did not judge whether they list each one. In the commands below, `<clone>` is the round's `git clone --no-local` of the branch at `0f0ce00cd`, made in the round's scratch directory, with the worktree's two `node_modules` directories copied into it.

**The chains of findings, counted before this record was written.** Finding 1 below reopens round-2#1, and round-2#1 reopens round-1#1. So finding 1 stands at a chain's third finding, by the rule of `apps/desktop/role-bundle/agents/orchestrator.md` that opens *The rounds are converging where each round leaves less to do than the round before it*. Finding 2 is located in the work item's records alone, so it counts toward neither signal. The second signal holds as well: round 2 left one open finding outside the records, a `should`, and this round leaves one, a `should`. Under `CLAUDE.md` *Review*, each fix pass from this round on takes the open `must` findings alone. This round has no `must` finding. So the orchestrator files a follow-up issue for each open `should` and closes it `deferred #<issue>`.

## Findings

### 1. The texts send a memo's writer to `UNSURE` for the fences the reader cannot place, and `UNSURE` gives a cause that a list item or a block quote whose text opens with `<` does not meet

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/implement/SKILL.md:436-446`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `apps/desktop/test/role-bundle-frame.test.ts:328-331`, `apps/desktop/src/daemon/record-blocks.ts:631-632`, `pr-check/lib/fields.py:375`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_memo.test.ts` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_rerun.test.ts` in `<clone>/apps/desktop`, `git grep -n -F -e "record-blocks.ts#UNSURE" -e "every other line as plain prose" -e "평범한 산문" -- . ':!agentory/threads/*/trail'` and `git grep -n -F "the walk cannot place this fence line" -- .` at the target; read `apps/desktop/src/daemon/markdown-walk.ts:48-52`, `apps/desktop/src/daemon/markdown-walk.ts:168-211`, `apps/desktop/src/daemon/markdown-walk.ts:261-271`, `apps/desktop/src/daemon/record-blocks.ts:721-725`
reopens: round-2#1
recurs: round-2#1
```

Why it matters: round 2's finding 1 found that the texts told a memo's writer something false about which lines outside every block keep the directory. Its probes kept the directory for a list item `- <kbd>Cmd</kbd> pressed` and a block quote `> <b>x</b>` above a closed row. The fix states the rule by what the reader reads and sends the writer to `record-blocks.ts#UNSURE` for "each fence line the reader cannot place". The close does not hold for those two probes. `UNSURE` gives the cause as "a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent". Neither line opens an HTML block. The bundle's example, "one below a line that opens with `<`", does not reach them either, since each line opens with `-` or `>`. The round wrote round 2's probes again, and both kept the directory.

The walk decides this with one pattern. `markdown-walk.ts:193` stops placing fences below any line whose text opens with `<`, after a list item's marker, a block quote's `>` or any indent (`BLOCK_LOOKING` at `markdown-walk.ts:50`). That holds for any character after the `<`. At the top level the walk asks for a letter, `/`, `?` or `!` after it (`OTHER_HTML`, `markdown-walk.ts:52`). The round's probe kept the directory, refused at both fence lines of the closed row, for each of three lines that hold no HTML at all: `- <2 s per run, measured`, `> <2 s per run, measured`, and the wrapped line `  <base> was not read.` of a list item. Each refusal carried `UNSURE`'s sentence, which names an HTML block above the fence. A writer who follows the bundle's last sentence, "So a memo holds blocks at its top level and plain prose, and nothing else", writes each of them as plain prose. A writer who reads `UNSURE` for the exception finds no line above that opens an HTML block. The same holds for a person who reads that reason in the settle's dialog.

The class, listed from what makes the walk unsure (`markdown-walk.ts:168-211` and `:261-271`), with the refusals of `record-blocks.ts:721-725`:

- A fence in a list item, a block quote or an indent. `UNSURE` names it, and so does the bundle's example.
- A fence below a line whose text opens with `<` behind a container or an indent. `UNSURE` names it only where that line opens an HTML block. This finding covers this case.
- A fence below a top-level line that opens with `<` and a letter. The bundle's example names it, but `UNSURE` does not where the line is a paragraph, as `<kbd>Cmd</kbd> pressed` is. The two editions of `docs/architecture.md` name nothing but `UNSURE`.
- A fence below a top-level fence that never closes, and that fence's own line. The latter is refused with `UNCLOSED` and not with `UNSURE`. The round's probe kept the directory for a `sh` fence with no closer below the last block. `UNSURE` does not name this case.
- A fence below a closer whose run is followed by white space other than spaces and tabs (`markdown-walk.ts:207`). `UNSURE` does not name this case.

The same rule can cover the whole class without listing it. A memo reads where it holds closed fences at its top level and prose none of whose lines opens its text with `<`. That is the rule the correction row at `frame/plan.md:89` already states, "a line above a fence whose text opens with `<`, at the line's start or in a list item or a block quote". The texts left it out when they sent the writer to `UNSURE`. The first search above printed the bundle's skill, its two pins, both editions of the architecture document, the comment of `closing-memo.ts:8`, and lines of records. The comment says "a fence it cannot place" in general, and it holds. The second search printed `UNSURE` at `record-blocks.ts:632`, its Python twin at `pr-check/lib/fields.py:375`, and its pins in `record-blocks.test.ts:315` and `inspection-records.test.ts:119,321`. Both searches are samples: a statement of the fact in other words escapes them. The finding shares the arrow function of the case at `role-bundle-frame.test.ts:297` ("holds the closing memo's form to the settle's reader ...") with round-2#1, whose pin stood at line 329 of it.

The snippets below change the texts and leave `UNSURE` as it stands. `UNSURE` is shared word for word with the Python reader, and `decisions.md`, `trail/gate.md` and `inspection.md` read it too. Its cause, "a line above it opens an HTML block", would read truly as "a line above it opens its text with `<`". The fix pass owes that change in both readers and their pins, or the follow-up issue does.

In `apps/desktop/role-bundle/skills/implement/SKILL.md`, the sentences from "Anything the reader cannot read as one or the other" to "and nothing else." become:

```markdown
Anything the reader cannot read as one or the other leaves the memo unread
and keeps the directory, and the settle names the line and why. So a memo
holds closed fences at its top level and prose none of whose lines opens
its text with `<`, at the line's start or after a list item's marker, a
block quote's `>` or an indent, and nothing else; the template's guidance
lines open with `<` until they are replaced.
```

In `apps/desktop/test/role-bundle-frame.test.ts:330-331`, the pin of the old sentence and the absence it asserts become:

```ts
    expect(skill).toContain("Anything the reader cannot read as one or the other leaves the memo unread and keeps the directory, and the settle names the line and why. So a memo holds closed fences at its top level and prose none of whose lines opens its text with `<`, at the line's start or after a list item's marker, a block quote's `>` or an indent, and nothing else;");
    expect(skill).not.toContain("as Owlery's `record-blocks.ts#UNSURE` states");
    expect(skill).not.toContain("Write neither in a memo.");
```

In `docs/architecture.md:416`, the clause after the semicolon, from "anything it cannot read as one or the other" to "as a memo the reader cannot read.", becomes:

```markdown
anything it cannot read as one or the other keeps the directory as a memo the reader cannot read, so a memo that reads holds closed fences at its top level and prose none of whose lines opens its text with `<`, at the line's start or after a list item's marker, a block quote's `>` or an indent.
```

In `docs/architecture.ko.md:416`, the sentence from "둘 중 어느 것으로도 읽지 못하는 것" to "작업 폴더를 남깁니다." becomes:

```markdown
둘 중 어느 것으로도 읽지 못하는 것은 리더가 읽지 못하는 memo로서 작업 폴더를 남깁니다. 그러므로 읽히는 memo는 최상위에 선 닫힌 펜스와, 줄 첫머리에서든 목록 항목의 표지나 인용의 `>`나 들여쓰기 뒤에서든 글이 `<`로 시작하는 줄이 없는 산문만 담습니다.
```

```aicd
verdict: deferred #1627
answer: The finding stands at a chain's third link: it reopens round-2#1, which reopened round-1#1, and the open findings outside the records did not fall from round 2 to round 3. Under `CLAUDE.md` *Review*, from round 3 each open `should` is filed and closed deferred. #1627 holds the texts' gap, the shapes the reader refuses that `UNSURE` does not name, and names #1626's check where the memo is written as the other way to close it. The reader refuses no memo it should read, so the gap costs a kept directory at a settle and no lost row. The orchestrator's row of `frame/plan.md` *Judgments of the run* records the deferral.
```

### 2. The plan's newest correction row sends the texts to `UNSURE` as the statement of the exceptions, and `UNSURE` does not state one of them

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:89`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_memo.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/src/daemon/record-blocks.ts:631-632`, `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/design.md:19`
regression: round-2#2
```

Why it matters: the row of 2026-12-20 at `frame/plan.md:89` was written to close round 2's finding 2. It lists the exceptions rightly, among them "a line above a fence whose text opens with `<`, at the line's start or in a list item or a block quote". It then says that each exception leaves the memo unread "as `frame/design.md` G3 and `record-blocks.ts#UNSURE` state". It also says the `to` text of each edition "sends the reader of the exceptions to `record-blocks.ts#UNSURE`, so no text lists them twice". Neither source states that exception: `UNSURE` and G3 (`frame/design.md:19`) each give the cause as a line that opens an HTML block. The fix pass acted on the row as written. It sent the texts to `UNSURE` and dropped the exception the row itself states, which is finding 1. A later fix pass that reads the row would do the same again. The row came from the orchestrator's own commit closing round-2#2, so this is a regression of that close. What round-2#2 asked for still holds, and the confirmation below names it.

The fix pass does not write the frame. The orchestrator answers with a correction row in `frame/plan.md` *Judgments of the run*:

```markdown
| (the row's date) | Which frame statement this corrects: in the row of 2026-12-20, the words "as `frame/design.md` G3 and `record-blocks.ts#UNSURE` state" and the clause that sends the reader of the exceptions to `record-blocks.ts#UNSURE`. In their place: the exceptions stand as that row lists them; G3 and `UNSURE` give the cause of the fence below a `<` line as a line that opens an HTML block, which a list item or a block quote whose text opens with `<` does not open; and the `to` text of each edition states the rule a writer follows, closed fences at the memo's top level and prose none of whose lines opens its text with `<`, at the line's start or after a list item's marker, a block quote's `>` or an indent, in the wording round 3's finding 1 gives. | Round 3's finding 1 and its probes. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
```

```aicd
verdict: fixed e074a3140
answer: The orchestrator's correction row replaces the words that sent the reader of the exceptions to `UNSURE`, states that `UNSURE` gives the cause only as a line that opens an HTML block and names no unclosed fence, and leaves the texts' remaining gap to #1627.
location: `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/plan.md:90`
```

## Confirmations

```aicd
confirms: round-2#2
```
What holds: the row at `frame/plan.md:89` corrects the two rows of 2026-12-19 that named two kinds of line. H1, as now corrected, states the third kind round 2's finding 2 asked for: a fence in a list item, a block quote or an indent, and a line above a fence whose text opens with `<`, at the line's start or in a list item or a block quote. A party that builds the plugin's reader from H1 now reads those memos as Owlery's reader does. The round read this against `markdown-walk.ts:193` and its own probe. The row's pointer to `UNSURE` is finding 2.

What matched: the fix diff changes no behaviour. Under `apps/desktop/src` it changes only the module comment of `closing-memo.ts:8-9`. The rest is texts, records and the pins of one case. So what worked before still works, and round 1's answers on the code carry. Read: `git diff 9f73a5e4f..0f0ce00cd -- apps/desktop/src`.

What matched: the fix diff touches no seam between modules: no call, no wiring and no exported shape. So the round owes no break. The new pins at `role-bundle-frame.test.ts:329-331` can fail. Neither sentence they hold stood in the skill at `9f73a5e4f`, and "Write neither in a memo." did stand there. Read: `git diff 9f73a5e4f..83550dfbc -- apps/desktop/role-bundle/skills/implement/SKILL.md`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed one line, `paired` for `apps/desktop/test/role-bundle-frame.test.ts:180` and `apps/desktop/test/role-bundle-review.test.ts:107`. The case stands, as round 2 judged it. The two cases share only the shape of a list of pinned sentences. The first pins the framer's texts on a run that only the person can take. The second pins the inspector's and the proofer's texts on the issue's record as text people wrote.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` named no file, so no file owes a line of one subject.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`. The round ran only its probes, since contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| Whether the owner accepts that this repository's release close stops waiting for the settle on its own memos until the plugin's form moves. The build follows the default, **As framed**. | `agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form/frame/questions.md` Q1 | a person |
| Whether `UNSURE`'s cause is reworded in this work item or in a follow-up issue. The sentence is base code that the Python reader shares word for word, and `decisions.md`, `trail/gate.md` and `inspection.md` read it as well. This work item is the first to show it in the settle's dialog. | `apps/desktop/src/daemon/record-blocks.ts:631-632`, `pr-check/lib/fields.py:375` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_memo.test.ts` in `<clone>/apps/desktop`. The probe holds six memos, each with one closed row, and each asserts that `memoKeeps` keeps nothing. | `Tests  4 failed \| 2 passed (6)`. Went: the control `- under 2 s per run, measured`, and the paragraph `Press <kbd` followed by a blank line. Kept, refused with `UNSURE` at both fence lines of the row: `- <2 s per run, measured`, `> <2 s per run, measured`, and a list item's wrapped line `  <base> was not read.`. Kept, refused with `UNCLOSED`: a `sh` fence with no closer below the row. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_rerun.test.ts` in `<clone>/apps/desktop`, round 2's finding 1 probes written again from its `## Probes` rows. Each memo holds one line or fence above one closed row, and each asserts that `memoKeeps` keeps nothing. | `Tests  4 failed \| 1 passed (5)`. Kept: a `sh` fence in a list item, with 2 reasons; the same fence in a block quote, with 4; `- <kbd>Cmd</kbd> pressed`, with 2; and `> <b>x</b>`, with 2. Went: the same fence at the start of its line. |
| `git grep -n -F -e "record-blocks.ts#UNSURE" -e "every other line as plain prose" -e "평범한 산문" -- . ':!agentory/threads/*/trail'` at the target | `apps/desktop/role-bundle/skills/implement/SKILL.md:438,443`, `apps/desktop/src/daemon/closing-memo.ts:8`, `apps/desktop/test/role-bundle-frame.test.ts:329,330`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, and `frame/plan.md:89` |
| `git grep -n -F "the walk cannot place this fence line" -- .` at the target | `apps/desktop/src/daemon/record-blocks.ts:632`, `pr-check/lib/fields.py:375`, `apps/desktop/test/record-blocks.test.ts:315`, `apps/desktop/test/inspection-records.test.ts:119,321` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | No file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | One `paired` line, judged under *Confirmations*. |
