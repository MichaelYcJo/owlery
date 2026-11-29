# Review round 1: 1795908392-a-line-keeps-the-agents-words-beside-its-marks

```iadd
target: 54a8813a against origin/release/v0.3.0
```

This is the first round, so no earlier round's coordinates are carried. Each fact below was established at the target. The suite as a whole is `unverified`, and the orchestrator answers it at the broad run.

## Findings

### 1. The row "A line of the inbox" calls the second row's text "what the agent says", while the line puts a question, a chain's sentence, a commit's subject or the branch in that place

```iadd
severity: should
location: `docs/design.md:455`, `docs/design.ko.md:455`
evidence: executed `git grep -n -F "what the agent says" -- docs/design.md` and `git grep -n -F "에이전트가 한 말" -- docs/design.ko.md`; read `apps/desktop/src/renderer/view.ts:2011-2028`, `apps/desktop/src/renderer/index.html:355-356`, `docs/design.md:470`
```

Why it matters: this row is where principle 8 says the form is stated. The next work item to place a part on the row reads it, such as #50 with its issue number (`frame/plan.md` *Overlap with the release*). The row says the row holds "what the agent says" first, and that "What the agent says takes what the other parts leave and never less than `--line-says-least`". But `view.ts:2011-2028`, `lineText`, gives that place other texts too. It can be the question a work item is parked with, the sentence of a chain that stopped, "Waiting for the machine", a stage, a pull request's or an inspection's words, a commit's subject, or the branch while a search is typed. The floor and the cut act on all of them: `index.html:356` sets them on `.line .says`, and its comment at `:355` lists those texts. The committed inbox shots show three such lines: "Choose the base of the hotfix" with its question, "Cache the user avatars" with "Inspection lapsed", and "Rename the settings file" with "Waiting for the machine". The same document names "What an agent says" apart from "the questions a work item is parked with" (`docs/design.md:470`). So a reader of row 455 can take the floor to hold only for an agent's own words. The English grep printed `:455` and `:473`. Line 473 is the approval line, which means the said card and is right as it stands. The Korean grep printed `:455` among rows that mean the said card (`:48`, `:470`, `:473`). Only row 455 is this defect. This search on the fact's words is a sample under contract rules 12 and 19: a statement in other words escapes it.

```markdown
docs/design.md, row "A line of the inbox", the two sentences that name the text, each replaced whole:

Its second row holds, in this order, the line's text, the count of the decisions made without asking, the setup's words, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room. The line's text is what the agent says, or another sentence of the work item in its place, such as the question it is parked with, the sentence of a chain that stopped, a commit's subject or, while a search is typed, the branch.

The line's text takes what the other parts leave and never less than `--line-says-least`, and ends in an ellipsis where its words are longer.

docs/design.ko.md, row "작업함의 줄", the same two sentences:

두 번째 행에는 줄의 글, 묻지 않고 내린 결정의 수, 작업 트리 준비(Setup)의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다. 줄의 글은 에이전트가 한 말이고, 그 자리에 작업의 다른 문장이 오기도 합니다. 작업을 멈춰 둔 질문, 멈춘 체인의 문장, 커밋의 제목, 검색어를 입력한 동안의 브랜치가 그 예입니다.

줄의 글은 다른 부분이 남긴 자리를 차지하되 `--line-says-least`보다 좁아지지 않고, 글이 더 길면 말줄임표로 끝납니다.
```

```iadd
verdict: fixed e4af2a79
answer: Row 455 of both editions now names the second row's first part "the line's text" and says it is what the agent says or another sentence of the work item in its place, such as the question the work item is parked with, the sentence of a chain that stopped, "Waiting for the machine", a commit's subject or, while a search is typed, the branch; the floor's sentence names the line's text. The paste-ready fix was written in its own words to add "Waiting for the machine", which `apps/desktop/src/renderer/view.ts#machineWaits` gives that place and the inbox shots show. Re-run after the fix: `git grep -n -F "what the agent says" -- docs/design.md` prints `:455`, where the words now name the agent's words as one kind of the line's text, and `:473`, the approval line, which stands as the finding says. `git grep -n -F "에이전트가 한 말" -- docs/design.ko.md` prints `:455` in the same sense, and `:46`, `:48`, `:53`, `:64`, `:74`, `:75`, `:470`, `:473`, `:499` and `:524`, each the said card or the face of the said words, which stand.
```

### 2. The row names the decision mark "the count of the decisions" under its own sentence that a count is in `--font-fact`, which is a fixed-width face in Register

```iadd
severity: should
location: `docs/design.md:455`, `docs/design.ko.md:455`
evidence: executed `git grep -n -F "An age and a count are in" -- docs/design.md`, `git grep -n -F "지난 시간과 개수는" -- docs/design.ko.md` and `grep -n -- "--font-fact" apps/desktop/src/renderer/themes.css`; read `apps/desktop/src/renderer/index.html:101-102`, `docs/design.md:64`, `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/plan.md:14`
```

Why it matters: before this diff, row 455 said "An age and a count are in `--font-fact` and `--ink-faint`" and did not name the decision mark. The diff adds sentences to the same row that call the mark "the count of the decisions", and the Korean edition calls it "결정의 수" beside "지난 시간과 개수는 `--font-fact`". `docs/design.md:64` also says `--font-fact` sets "an age and a count". So the row, read as written, puts the mark in `--font-fact`. Register sets that token to `--font-mono` (`themes.css:284` and `:403`). The code keeps the mark in the line's own face on purpose: `index.html:102` names no `font-family`, and its comment at `:101` says a fixed-width face would leave the line's text less room. The frame names this exact change as its second failure scenario (`frame/plan.md:14`). It also says the built-app case runs in Night watch and would not see the change. The row, the source of the form, invites the change. The grep printed the one row in each edition. The same words could appear in other sentences, so this search is a sample under contract rule 12.

```markdown
docs/design.md, row "A line of the inbox", after the sentence that ends "To a pointer it says its whole words: "2 decisions without asking, 1 reversed".":

The count of the decisions, the setup's words and the badge are set in `--font-ui` at `--size-caption`, never in `--font-fact`, so each takes the same width in every theme.

docs/design.ko.md, row "작업함의 줄", after the sentence that ends "포인터에는 온전한 문구를 말합니다. "2 decisions without asking, 1 reversed"입니다.":

결정의 수, 작업 트리 준비의 문구, 배지는 `--font-ui`로 `--size-caption` 크기에 쓰고 `--font-fact`로 쓰지 않으므로, 어느 테마에서나 같은 폭을 차지합니다.
```

```iadd
verdict: fixed e4af2a79
answer: Row 455 of both editions now says, after the pointer's words, that the count of the decisions, the setup's words and the badge are set in the line's own face, `--font-ui`, at `--size-caption`, and not in `--font-fact`, so each takes the same width in every theme. The sentence names the line's own face as the code does: `apps/desktop/src/renderer/index.html:66` sets `--font-ui` on the page, and `.line .decided`, `.line .setup` and `.badge` name no face and inherit it. Re-run after the fix: `git grep -n -F "An age and a count are in" -- docs/design.md` prints `:455`, and `git grep -n -F "지난 시간과 개수는" -- docs/design.ko.md` prints `:455` and `:456`. Each stands: row 455 now names the count of the decisions apart from that sentence, and `:456` is the sidebar's item. `grep -n -- "--font-fact" apps/desktop/src/renderer/themes.css` prints `:24`, `:30`, `:165`, `:284`, `:403`, `:522` and `:641`, unchanged, Register's `--font-mono` at `:284` and `:403` among them, which the row now keeps off these parts. No case pins the sentence: the built-app case runs in Night watch, as `frame/plan.md:14` says, and the frame keeps the review of every theme's shots as the guard.
```

### 3. The frame says a merged work item's `decisionMark` gives "" for both words, and the code gives the word not committed there

```iadd
severity: should
location: `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/design.md:79`
evidence: read `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/design.md:79-80`, `apps/desktop/src/renderer/view.ts:416-419`, `apps/desktop/test/view.test.ts:5671`; executed `grep -rn -F 'A merged work item gives' agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/`
```

Why it matters: *Data & interfaces* bullet 1 says what the work does, so it is read against the target. Its last sentence, "A merged work item gives "" for both.", is false where a word of the person's is owed. `view.ts:419` returns `{ text: owed, title: owed }` for a merged work item, and `view.test.ts:5671` pins "word not committed" there. That keeps the line as it was before the work: `list.ts` then joined `wordOwedMark` after the mark on every line. The code is right, and the frame's next bullet, `:80`, says each word is joined with the word not committed. So the two bullets now disagree, and the inspector reads both. Phase 1's first departure (`trail/phases/phase-1.md:7`) moved the join into `decisionMark`, but the fold did not reach `:79`. The grep printed `:79` alone. The scenario row at `frame/design.md:70`, "A work item whose pull request merged shows neither", is about the two counts and holds.

```markdown
frame/design.md:79, its last sentence replaced:

A merged work item gives no count in either, and only the word not committed where that applies.
```

```iadd
verdict: fixed 94a4c75a
location: `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/design.md:79`
answer: The orchestrator's commit `94a4c75a` replaced the bullet's last sentence with "A merged work item gives no count, and still gives "word not committed" where the person's word is owed.", which agrees with `apps/desktop/src/renderer/view.ts:419` and with the bullet at `:80`. Re-run after the fix: `grep -rn -F 'A merged work item gives' agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/` prints `frame/design.md:79` with the new sentence, and `trail/rounds/round-1.md:70`, `:73`, `:78` and `:84`, the finding's own text and this answer.
```

### 4. The closed row of `gaps.md` says the screenshot run drew "the crowded line", and the shots draw another line

```iadd
severity: should
location: `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:10`
evidence: executed `grep -rn -F 'crowded line' agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/`; read `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/design.md:68`, `apps/desktop/test/screenshots.test.ts:298-299`, and the six `screenshots/*-inbox.png`
```

Why it matters: the row closes the question of the layout in the other themes. It does so on the grounds that "phase 2's screenshot run of every theme drew the crowded line". In this work item's records, "the crowded line" is the frame's scenario at `frame/design.md:68`: "12 decided, 3 reversed, word not committed", "Setup failed" and "12 new". Phase 1 and the plan use the phrase in that sense (`trail/phases/phase-1.md:8`, `:30`; `frame/plan.md:14`). The shots draw "Retry the failed uploads", with "2 decided, 1 reversed", "Setup failed" and "1 new" (`screenshots.test.ts:298-299`). That line is crowded past the floor, and its decision mark is cut, so the shots test the same rule in each theme. They do not test the frame's crowded line. An inspector who takes the row as written would believe they do. The closing grounds still hold in substance. The second row's parts take no face a theme sets, so the frame's crowded line, measured in Night watch, lays out the same in the others.

```markdown
gaps.md:10, the second cell replaced:

phase 2's screenshot run of every theme drew a line crowded past the floor, the line of "Retry the failed uploads", whose decision mark is cut after its count, and the crafter read it in each of the six inbox shots (`trail/phases/phase-2.md`). The second row's parts take no face a theme sets, so the frame's crowded line, measured in Night watch by the built-app case, lays out the same in the others. The review reads the shots again.
```

```iadd
verdict: fixed e4af2a79
answer: The second cell of `gaps.md:10` now names the line the shots draw, "Retry the failed uploads", whose decision mark is cut after its first count, says those shots do not draw the crowded line of `frame/design.md` *User scenarios & acceptance*, rests the other themes on the faces at `54a8813a`, each the same in every theme, and cites round 1's read of the shots in place of "The review reads the shots again". The paste-ready fix was written in its own words on two points: "take no face a theme sets" is untrue as written, since each theme block sets `--font-ui` and `--font-mono`, to the same values (`apps/desktop/src/renderer/themes.css:25-26` and the same lines of each block), and "The review reads the shots again" predicts a later act. Re-run after the fix: `grep -rn -F 'crowded line' agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/` prints `gaps.md:10`, which now names the frame's scenario as the line the shots do not draw; `frame/design.md:68`, `frame/plan.md:14`, `:22`, `frame/questions.md:14`, `trail/phases/phase-1.md:8` and `:30`, each in the frame's sense, which stand; and the finding's own lines in this record.
```

## Confirmations

What matched: *Scope* items 1 to 3 against the code. `view.ts:416-429` gives `{ text, title }` in the short words and the whole words, each joined with the word not committed. `list.ts:157-159` sets `title` only where it is not empty. In `index.html`, `:56` adds `--line-says-least: 96px`, `:356` gives `.line .says` `flex: 1 1 0` with that floor, and `:102` gives `.line .decided` `flex: 0 1 auto`, `overflow: hidden` and `text-overflow: ellipsis`. `.setup`, `.badge` and the mark stay `flex: none`. This matches *Data & interfaces* bullets 2 and 3 as folded. Executed at the target: `test/view.test.ts` with `test/themes.test.ts` passed 629 cases. `test/decisions-and-questions.test.ts` alone passed its 3 cases, the layout case among them.

What matched: the rule holds on every line the three screens draw. One builder, `list.ts:143` `lineElement`, makes the lines of the inbox, the history and the archived screen (`list.ts:182`). All three screens are `.list-screen` (`index.html:744-746`), whose list column is the fixed track `--list-width` (`index.html:301`). Read.

What matched: the rule holds in every theme. Every theme sets the same `--font-ui` (`themes.css:25`, `:160`, `:279`, `:398`, `:517`, `:636`). `--size-caption`, `--size-second`, `--space-4` and `--list-width` stand in `:root` of `index.html` alone. `.says`, `.decided`, `.setup` and `.badge` name no face. Executed by `grep` over `themes.css` and `index.html`. The only theme-set face near the row is `--font-fact`, which finding 2 is about.

What matched: each changed expectation states the same fact in the new words. In `view.test.ts:1213-1228` and `:1273-1276`, each former string is now `text` in the short words. Each `title` is the former string exactly, and every former `""` is `{ text: "", title: "" }`. `:5668-5669` and `:5680` do the same. In `decisions-and-questions.test.ts:185-188` and `:279-280`, the former words are now the `title`, and the short words are the text. The line with no mark now also holds no `title`. The added expectations at `view.test.ts:1307-1311` and `:5671` pin the join with the word not committed, which *Scope* item 1 states. The header comment's "The second case" (`decisions-and-questions.test.ts:19-22`) names the case it meant before the new last case. Read.

What matched: the Korean edition says what the English one says. That covers the row "작업함의 줄" sentence by sentence, the token row `--line-says-least`, the list item "셋업까지 내린, 셋업이 실패한 작업의 화면", the count "여덟", the eighth work item's clause, and the new paragraph with its `check:` line (`docs/design.ko.md:125-128`, `:455`, `:530-532`, `:566-567`, against `docs/design.md` at the same lines). Read. `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin." Executed.

What matched: the twelve committed shots. Each was opened in this round. In each of the six inbox shots, the line of "Retry the failed uploads" reads "A failed upload…", at about the floor. Then come "2 decided, 1 rev…", cut from its end with its first count whole, then "Setup failed" whole in `--state-failed`, then "1 new" whole. The inspection's empty place ends the row inside the line. The line with no mark, "Add an export of the history", gives "Checks passed" the row's width. This is how row 455 shares the row, and it matches the scenarios at `frame/design.md:67-71`. In each of the six setup-failed shots, "Setup" stands last in the right column. It shows "Run setup again", the three paths copied, and `certs/localhost-key.pem` with its EACCES error in the failure's colour. The reversed and the scope decisions stand above it. This matches *Scope* item 7 and the reading in `trail/phases/phase-2.md:34-37`.

What matched: the phase 2 claim that the shots come from the tree of `e1d7137c`, and that the later commits changed nothing the run draws. `git diff --stat e1d7137c 564e0925 -- apps docs` printed only `apps/desktop/test/screenshots.test.ts`, with 3 lines in a wait, a guard and a comment. Executed. `test/screenshots.test.ts` without `OWLERY_SCREENSHOTS` passed 7 cases and skipped 1. Executed.

What matched: the scene's setup. A failed copy with code 0 is `failed` (`apps/desktop/src/daemon/worktree-setup.ts:340-344`), as phase 2 says. Neither "Retry the failed uploads" nor `owlery/retry-the-failed-uploads` holds `NARROWED_QUERY`, "history" (`screenshots.test.ts:529`). Read.

The crowded case's lower bound, `crowded.decided >= crowded.count` at `decisions-and-questions.test.ts:395`, is the width of "12 decided" without an ellipsis. A mark between that width and the width of "12 decided…" would pass while it shows "12 decid…". The frame's *Scope* item 5 states the bound in that form, so this round opens no finding for it.

The Korean edition names the setup "작업 트리 준비(Setup)" in the row and "셋업" in the screenshot section's new sentences. Both terms stood in the edition before this diff (`docs/design.ko.md:48`, `:460`, and the paragraph at `:531`), so this round opens no finding for them.

The setup-failed shots print the copy's error with the run's absolute temporary paths under the macOS per-user temporary folder. The pane footer of every view shot of the scene already does so.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole built-app layer, `test:app`, and the built-app files besides `test/decisions-and-questions.test.ts` that import `src/renderer/view.ts`, which have not run against the changed renderer | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:7` | the orchestrator, as a heavy command taking its turn; the spawn withheld it from this round |
| The typecheck of the whole app | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:8`, `:11` | the orchestrator, at the broad gate |
| The whole suite and the broad gate, labelled `unverified` | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:9` | the orchestrator, after the rounds settle |
| The screenshot run in every theme at the target. This round read the committed shots and did not make them again, since the spawn withheld the run | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/design.md:71` | the orchestrator |
| Q1, the order of the word not committed in the mark, whose default (a) stands until the owner answers | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/frame/questions.md:14` | the owner |
| The setup section's words for a setup that failed only at its copy, which say "The command ended with code 0." and nothing of the failure. It is outside this issue and handed on in the closing memo | `agentory/threads/1795908392-a-line-keeps-the-agents-words-beside-its-marks/gaps.md:15` | the orchestrator, to file |

## Probes

| Command | Result |
|---|---|
| `cd apps/desktop && ELECTRON_OVERRIDE_DIST_PATH=<main checkout's Electron 45.3.3> node scripts/test-in-electron.mjs test/view.test.ts test/themes.test.ts` | exit 0, 2 files, 629 passed |
| `cd apps/desktop && OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<same> node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts` | exit 0, 3 passed, the layout case among them |
| `cd apps/desktop && OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<same> node scripts/test-in-electron.mjs test/screenshots.test.ts` | exit 0, 7 passed, 1 skipped |
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
| `git diff --stat e1d7137c 564e0925 -- apps docs` | `apps/desktop/test/screenshots.test.ts` alone, 3 insertions and 3 deletions |
