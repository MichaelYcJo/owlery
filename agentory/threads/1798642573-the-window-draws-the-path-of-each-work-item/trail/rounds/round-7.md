# Review round 7: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 80b59e658141e73470911c4b8ddbdd69c728fe99, fixes 7202459e6..80b59e658
```

The round answers round 6 and reads the one new thing of the range, the default a body names at a question nobody answered. Both closes hold. The new words are safe in the drawing. One finding is open: 63 of the 417 merged works still say "(no answer yet)".

## Findings

### 1. A finished work still says "no answer yet" at a question whose default is not written in bold

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/path-section.ts:70`
evidence: executed `node section.cjs` in the round's scratch, which composes the sections of the 417 merged works with the target's code: "(no answer yet)" 86 times in 63 works, "(no answer, default “…”)" 113 times in 77
```

Why it matters: `f6c6f5543` names the default so that a reader on GitHub does not take finished work for work that waits. It reaches 113 of the 199 questions nobody answered. The other 86 do have a default: the cell "Default until answered" is filled in for each of them, as "Six hours", "Leave them" or "The build goes on, verified by its suites". The path holds a default only where that cell opens with a name in bold (`apps/desktop/src/daemon/work-path.ts:177`). So `docs/architecture.md` says of these 86 that the section names the default, and it does not. `changelog.md` says the same to a person who reads the release's notes.

"No answer" is true of a finished work and of one under way alike. "Yet" is the one word that is not. With the change below, none of the 417 says "yet", 86 questions say "(no answer)", and 113 name their default as now.

```diff
--- a/apps/desktop/src/daemon/path-section.ts
-/** A step in one line, its question and its answer cut. A question nobody answered names the default its record names, which the window says in the whole line beside the node: a body has no such line, and "no answer yet" alone reads there as work that waits. */
+/** A step in one line, its question and its answer cut. A question nobody answered says so without the window's "yet", which reads in a body as work that waits, and names the default where the path holds one, which the window says in the whole line beside the node. */
-  if (answered || note === null) return asks;
-  const says = step.answer === null && step.fallback !== null ? `no answer, default “${shortened(step.fallback, ANSWER_DRAWN)}”` : shortened(note, ANSWER_DRAWN);
+  if (answered) return asks;
+  const says = step.answer !== null ? shortened(step.answer, ANSWER_DRAWN) : `no answer${step.fallback === null ? "" : `, default “${shortened(step.fallback, ANSWER_DRAWN)}”`}`;
--- a/apps/desktop/test/path-section.test.ts
-…, and says that a question has no answer yet where it names no default", () => {
+…, and says that a question has no answer", () => {
-'s1 -->|"On hover"| s2{{"Keep it? (no answer yet)"}}'
+'s1 -->|"On hover"| s2{{"Keep it? (no answer)"}}'
```

The sentences that go with it, each in place of the one that stands:

| Where | The text |
|---|---|
| `docs/architecture.md:474` | At a question nobody answered it says that there is no answer, and names the default where the record gives it a name in bold. The window's step says "no answer yet" and names that default in the line beside it: a body has no such line, and a reader would take finished work for work that waits. |
| `docs/architecture.ko.md:474` | 아무도 답하지 않은 질문에서 구역은 답이 없다고 말하고, 기록이 기본값의 이름을 굵게 적었으면 그 이름도 적습니다. 창의 마디는 "no answer yet"이라고 하고 곁의 줄에서 그 기본값을 말하지만, 본문에는 그런 줄이 없어서 읽는 사람이 끝난 일을 아직 기다리는 일로 여기기 때문입니다. |
| `frame/design.md` H4 | A question nobody answered says `no answer` in its node, and `, default “…”` after it where the path holds a default, cut as an answer is. |
| `frame/design.md` H2 | "no answer yet", which H4 words otherwise in a body |
| `changelog.md` | A question nobody answered says so, and names the default that stood for the answer where the question gave it a name. |

With the change the file's 31 cases pass, and so does the type check. Reading the cell's own words where no name is in bold would be the other way. It is not proposed: it changes what the window says too, and 40 characters of such a cell often say little, as "(a)" or "The build goes on, verified by its".

```aicd
verdict: fixed 47be30b54
answer: The round's change of the code, of the case, of H2 and H4 and of `changelog.md` stands as it is given. A question nobody answered says "(no answer)", and names the default where the path holds one. The text for the two editions of `docs/architecture` was false of one of the two places a question comes from: a question of `decisions.md` names its default on a `default:` line, with no bold (`decision-record-text.ts`), and only a row of the frame's table names it in bold. The commit after the fix, `docs: a question of the decisions' record names its default without bold`, says so in both. Seen red, each by a break of its own in `path-section.ts`: "yet" said again, no default named, an answer read as none, and the default not cut; `agentic mutate` ends "4 mutants, 4 red, 0 SURVIVED". `phase-3.md` still says that a question without an answer says "no answer yet", as its phase left it. Cases that drive another program: none in `apps/desktop/test/path-section.test.ts`: calls and texts in the case's own process
location: `apps/desktop/src/daemon/path-section.ts`, `apps/desktop/test/path-section.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: `apps/desktop/test/chain-command-stages.test.ts` is byte for byte the file of `8fecae302`, at 999 lines, and `test/file-sizes.test.ts` passes. `shot-links.test.ts` passes, and fails at the comparison of the whole file where the pane's `body` writes no path. Both editions name it in their `check:` line.

```aicd
confirms: round-6#2
```
What holds: with no short form past GitHub's limits the case "is drawn in its short form where the source would pass" fails at the line the fix added.

**The default as a text of someone's own.** What matched: it passes through `drawnText` after the cut, as an answer does, so every sign that Mermaid, Markdown or HTML would read is an entity. The curly quotes around it are plain characters inside a quoted label. It is never an edge's words: `answerOf` gives none for a question without an answer, so the line that leaves such a question carries no words. It does stand inside the nodes "Earlier part" and "Order unknown", one line for each question, by the same function. The 417 sections hold no line outside the grammar of nodes and edges, no reference, no mention and no empty label. The longest is 1,811 characters. The drawing with the new words was not given to GitHub again, which would show nothing new by reading.

**Breaks by hand** of the new words, each seen red by `path-section.test.ts`: the default not cut, not escaped, named at an answered question too, and never named.

**The merge.** What matched: HEAD joins without a conflict both with `origin/release/next` and with the branch of phases 1 and 2, as each stands at this round. After the first, `chain-command-stages.test.ts` holds 999 lines and `github.ts` 990.

The route's words stay, by the caller's ruling.

The nine lines of `case-candidates.mjs --new ce19a4626` are those of round 6, judged there, and stand for the same reasons: the fixes moved one of them from line 108 to 116. One subject: `file-sizes-notice.mjs --grew ce19a4626` names six files, those of round 6 without `chain-command-stages.test.ts`.

Cases that drive another program:

- `apps/desktop/test/shot-links.test.ts` "writes the section of the screenshots' links after the two others, and the path's section last": the read of the file and of the path stands on the command's end, shown reached by `on.said(["body"])`
- `apps/desktop/test/chain-command-stages.test.ts` "writes the pull request body's inspection section and the back's section": the read of the file stands on the command's end, shown reached by `on.said(["body"])`
- none in `apps/desktop/test/path-section.test.ts`: calls and texts in the case's own process

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| the section composed for the 417 merged works, at the target | 417 sections, 0 bad lines; "no answer yet" 86 times in 63, a default 113 times in 77 |
| the same with the change of finding 1 | 0 bad lines; "no answer yet" 0 times, "(no answer)" 86 times, a default 113 times |
| the rows of those 199 questions, read from each work's `frame/questions.md` | each `open`, each with its default cell filled in, 86 of them with no name in bold at its head |
| `node scripts/test-in-electron.mjs test/path-section.test.ts test/file-sizes.test.ts` at the target | 40 passed |
| `node scripts/test-in-electron.mjs test/path-section.test.ts`, once for each of five breaks by hand | red each time |
| `node scripts/test-in-electron.mjs test/shot-links.test.ts` at the target | 7 passed |
| the same with the pane's `body` made to write no path | 1 failed, 6 passed |
| `node apps/desktop/scripts/case-candidates.mjs --new ce19a4626` | exit 0, judged above |
| `node scripts/file-sizes-notice.mjs --grew ce19a4626`, `node scripts/documents-check.mjs` | exit 0 |
