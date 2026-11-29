# Review round 2: 1795908392-a-line-keeps-the-agents-words-beside-its-marks

```iadd
target: bf16483c, fixes 54a8813a..bf16483c
```

This is a verifying round. Its code bound is `git diff 54a8813a..bf16483c`, which changes `docs/design.md`, `docs/design.ko.md`, the work item's `frame/design.md`, `gaps.md` and `changelog.md`, and adds round 1's record with its close blocks. It changes no file under `apps/`, and the range holds no merge (`git log --merges 54a8813a..HEAD` printed nothing, executed). Beside that bound, this round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and round 1 whole at `bf16483c`. No `pr.md` stands yet.

Carried from round 1, not re-established: the coordinates of `lineText` (`apps/desktop/src/renderer/view.ts:2011-2028`), `decisionMark` (`view.ts:416-429`), `lineElement` (`apps/desktop/src/renderer/list.ts:143`) and the second row's rules (`apps/desktop/src/renderer/index.html:97-105`, `:351-361`). Each was opened again at the target, since every claim this round weighs rests on them. Re-derived: every verdict below. The suite as a whole is `unverified`, and the orchestrator answers it at the broad run.

## Findings

None. Each finding round 1 closed holds, and the fix diff writes no sentence the code contradicts.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: row "A line of the inbox" of `docs/design.md:455` now names the second row's first part "the line's text". It says that text is what the agent says, or another sentence of the work item in its place, such as the parked question, the sentence of a chain that stopped, "Waiting for the machine", a commit's subject or, while a search is typed, the branch. Each example is a branch of `view.ts:2011-2028`, `lineText`: `parkedWith` at `:2013`, the stopped chain at `:2015`, `machineWaits` at `:2016` (its words at `view.ts:1767-1769`), the newest commit's subject at `:2027`, and the branch at `:2027` where `searching` has emptied every other branch. The examples stand under "such as", so the stage, the asked state and the pull request's and inspection's sentences (`:2018`, `:2021`, `:2023`) need not be listed. The floor's sentence now names the line's text, which matches `index.html:356`, where `.line .says` carries the floor for every text. `docs/design.ko.md:455` says the same sentence by sentence: "줄의 글은 에이전트가 한 말이고, 그 자리에 작업의 다른 문장이 오기도 합니다." with the same five examples, and "줄의 글은 다른 부분이 남긴 자리를 차지하되 `--line-says-least`보다 좁아지지 않고". Executed: `git grep -n -F "what the agent says" -- docs/design.md` prints `:455`, where the words now name one kind of the line's text, and `:473`, the approval line, which round 1 found right. Read: both rows at the target.

```iadd
confirms: round-1#2
```
What holds: the row now says that the count of the decisions, the setup's words and the badge are set in the line's own face, `--font-ui`, at `--size-caption`, and not in `--font-fact`, so each takes the same width in every theme. Each part of that sentence holds at the target, read. `index.html:66` sets `--font-ui` on the body. `index.html:70` gives every `button` `font: inherit`, so the line, a `button` (`list.ts:144`), carries it. `.line .decided` (`:102`), `.line .setup` (`:359`) and `.badge` (`:99`) name no `font-family`, and each sets `font-size: var(--size-caption)`. The six theme blocks set `--font-ui` to the same value (`themes.css:25`, `:160`, `:279`, `:398`, `:517`, `:636`, executed by `grep -n -- "--font-ui:" themes.css`), and `--size-caption` stands in `:root` of `index.html:12` alone. So "the same width in every theme" holds. The badge's weight, 600, is the same in every theme too. The row's earlier sentence, "An age and a count are in `--font-fact` and `--ink-faint`", still stands. It is `.count, .age` at `index.html:97`, and the new sentence now names the count of the decisions apart from it, so the two no longer read as one rule. `docs/design.ko.md:455` says the same: "결정의 수, 작업 트리 준비의 문구, 배지는 줄의 글꼴인 `--font-ui`로 `--size-caption` 크기에 쓰고 `--font-fact`로 쓰지 않으므로, 어느 테마에서나 같은 폭을 차지합니다." Executed: `test/themes.test.ts`, the file that reads both editions, passed 17 cases. `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin."

```iadd
confirms: round-1#3
```
What holds: `frame/design.md:79` now ends "A merged work item gives no count, and still gives "word not committed" where the person's word is owed." That is `view.ts:419`, `if (mergedWorkItem(workItem)) return { text: owed, title: owed };`, with `owed` from `wordOwedMark`, read. It agrees with `:80`, which says both words are joined with the word not committed. The commit `94a4c75a` touches that file alone, at that line, so the close's `location:` names the path the fix changed. Executed: `grep -rn -F 'A merged work item gives'` over the work item's directory prints `frame/design.md:79` and round 1's own lines.

```iadd
confirms: round-1#4
```
What holds: the second cell of `gaps.md:10` now names the line the shots draw, "Retry the failed uploads", says those shots do not draw the frame's crowded line, and rests the other themes on the faces at `54a8813a`. Each of those claims holds, read. The six inbox shots show that line with "2 decided, 1 rev…", as round 1 read them. Its *Confirmations* say so, and the cell cites them. Each face the second row's parts take is the same in every theme: `--font-ui`, for the text and the marks, and `--font-mono`, which the line's text takes through `.branch` (`index.html:117`) where it is the branch (`list.ts:160`). Both are set to one value in all six blocks (`themes.css:25-26` and the same pair in each block). `--font-fact`, the one face that differs, is set on none of the second row's parts. So the crowded line, measured in Night watch, lays out the same in the others. The fix pass declined two words of round 1's snippet, and both reasons hold. Each theme block sets `--font-ui`, so "take no face a theme sets" was not true as written. "The review reads the shots again" predicted a later act, which contract rule 19 holds. Executed: `grep -rn -F 'crowded line'` over the work item's directory prints `gaps.md:10` in the new sense and the frame's and the phases' lines in the frame's sense.

What matched: `changelog.md`, read against the build at `bf16483c`. Its opening sentence states the defect as `frame/design.md:25-26` measured it: 38.9px of the agent's words on the issue's line, and with the badge none and the inspection's place 12px past the row. Its first item matches `decisionMark`'s `text` and `title` (`view.ts:425-428`) and the join of the word not committed after both (`:418`). "The filter and a work item's view keep "Decided without asking"" holds: `DECISIONS_HEAD` at `view.ts:432` is the filter's label at `view.ts:1435` and the heading of the decisions section at `shared.ts:426`. The second item matches `--line-says-least: 96px` (`index.html:56`), `.line .says` with `flex: 1 1 0` and the floor (`:356`), `.line .decided` with `flex: 0 1 auto` and an ellipsis (`:102`), and `.setup` and `.badge` with `flex: none` (`:359`, `:99`). The third item matches the row of both editions. The fourth matches `"setup-failed"` in `VIEWS` (`apps/desktop/test/screenshots.ts:11`) and the scene phase 2 records. The fragment names nothing the build does not ship. Its headline and items follow the form of the other fragments of the release, such as `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/changelog.md`. It carries no *Process changes* table, and the work changes no process.

What matched: no other work item's frame cites the row this work changes. `grep -n -F 'A line of the inbox'` over every `agentory/threads/*/frame/design.md` outside this work item printed nothing, executed. No other part of `docs/design.md` names the floor: `git grep -n -F -- "line-says-least"` prints `docs/design.md:128` and `:455`, the token row and this row, and the same two lines of the Korean edition, executed.

Two sentences outside the fix diff were weighed, and this round opens no finding for either. `frame/design.md:23` says "Every part of the row is set in `--font-ui`", and a line whose text is the branch takes `--font-mono` through `.branch` (`index.html:116` at `a84bb301`, read). The sentence stands in a Grounding section dated to `a84bb301` and speaks of the row the probe drew, whose text was the agent's words, and its conclusion, the same width in every theme, holds for `--font-mono` too. The comment of `.line .decided` at `index.html:101` says its words "are set in the face of the line's own text". That holds for every line but one whose text is the branch. A comment is read by whoever next edits the rule, and no party reads it at a step. `frame/design.md:15` and `:81` name the second row's text "what the agent says". That is the frame's name for the part, which *Scope* item 2 defines as "The second row's text", and the policy row now names it in full.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole built-app layer, `test:app`, and the built-app files besides `test/decisions-and-questions.test.ts` that import `src/renderer/view.ts`. The fix diff changes no file under `apps/`, so this round owed none of them a run | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:7` | the orchestrator, as a heavy command taking its turn |
| The typecheck of the whole app | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:8`, `:11` | the orchestrator, at the broad gate |
| The whole suite and the broad gate, labelled `unverified` and honestly so: no party has run them | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:9` | the orchestrator, after the rounds settle |
| Q1, the order of the word not committed in the mark, whose default (a) stands until the owner answers | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/questions.md:14` | the owner |

This round leaves nothing open. What comes due is the orchestrator's broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `cd apps/desktop && ELECTRON_OVERRIDE_DIST_PATH=<main checkout's Electron 45.3.3> node scripts/test-in-electron.mjs test/themes.test.ts` | exit 0, 1 file, 17 passed |
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
| `git log --merges --oneline 54a8813a..HEAD` | nothing: the range holds no merge |
| `git diff 54a8813a..HEAD --stat -- apps` | nothing: the fix diff changes no file under `apps/` |
