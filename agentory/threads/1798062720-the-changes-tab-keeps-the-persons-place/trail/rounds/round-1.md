# Review round 1: 1798062720-the-changes-tab-keeps-the-persons-place

```aicd
target: 8b7da2ce4 against origin/release/next
```

The probes ran in a clone of the branch at the target. `<P>` is a built-app probe, `test_tmp_round1.test.ts`, that takes the world and the wrapped socket of `apps/desktop/test/changes-place.test.ts` and holds cases P1 to P6 of its own, each described under `## Probes`.

## Findings

### 1. The 24 px that #1000 reports still stands: a file never drawn is held 8 px shorter than it is drawn

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:621`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/pr.md:15`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/changelog.md:12`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/frame/plan.md:12`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/frame/questions.md:12`, `agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place/frame/design.md:26`
evidence: executed `<P>` case P1, at the target and with the rule below in place; executed `git grep -n -E "guess|exact height|24 px|whole patch" -- agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place docs apps/desktop/src/renderer`
```

Why it matters: #1301 asks of this part that "an undrawn file's held place matches its drawn height", and #1000 is titled by the 24 px. Neither holds. An added file of 60 lines is held at 1006.5 px and drawn at 1014.5 px, and one of 1 line at 33 px and 41 px. The difference is 8 px in each file measured, whatever its length: the editor's own padding above and below its lines, which `min-height` leaves out. Three such files near the screen give the 24 px of the issue's case.

The frame leaves the height without code (`frame/plan.md` *Alternatives considered*, the row on #1000), and `pr.md` and Q1 say that an exact height needs the whole patch from git at each read. That holds only for a file with lines of context or with more than one hunk, whose rows the list does not count. For an added or a deleted file the counts already give every row, and with the 8 px the held place was the drawn height in each of the five files measured. So Q1 puts a cost before the owner that the reported case does not have.

The part of #1000 that says a scrolled list moves when it is read again does hold: the files that stand keep their places.

```css
#changes .file-body { --rows: 0; display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-3); min-height: calc(var(--rows) * var(--size-caption) * 1.5 + 8px); }
```

The 8 px are the 4 px that `@codemirror/view` 6.44.2 puts above and below `.cm-content`. A drawn body sets `min-height` to 0 itself, so the rule reaches undrawn bodies alone. The fix owes a case that reads an added file's height before and after its first drawing. It also owes the records: `pr.md`, `changelog.md`, the `chosen` row, the *Out* item and Q1 then speak only of a file with lines of context or several hunks. The search above is a sample, since a sentence can state the fact in other words.

```aicd
verdict: fixed 690833b7b
answer: The rule of `apps/desktop/src/renderer/index.html` holds the editor's 8 px. The case "holds the height an added file's first drawing takes" (cd49e15b7) reads the held and the drawn height of a file of 60 lines and of one line, so it goes red where the editor's padding or the rule changes, and it did with 6 px in the rule. `pr.md`, `changelog.md`, Q1, the row of `frame/plan.md` and `frame/design.md` (opening paragraph, *Scope* item 10, the *Out* item, A20, *What the daemon could do*) now speak of files with lines of context or several hunks. They say "fewer than 2,000 lines" of an added file, since `ROWS_KEPT` of `apps/desktop/src/renderer/diff-view.ts` ends the room there. The finding's search still prints those corrected places, the editor's own guess of lines it has not drawn in `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `changes-place.ts` and `diff-editor.ts`, and texts on guessed costs. Each stands.
```

### 2. A file that was drawn, scrolled away and then changed keeps the height of its old diff

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-view.ts:359`, `apps/desktop/src/renderer/diff-view.ts:374`
evidence: executed `<P>` case P2
```

Why it matters: `letGo` writes the height of the drawing it lets go as an inline `min-height`, and `sayHead` then only writes `--rows`, which the inline value overrides. A file of 60 lines was drawn, scrolled away and committed down to 2 lines. Its head said the new counts, and its body stood at 1014.5 px, where its three rows take 57.5 px. Before this work each read again built the element anew, so the room followed the counts. The list and its scroll bar now hold the old height until the person comes near the file, and the comment over the line, "Until its lines are drawn, the body keeps the room its counts give them", is false for such a file. It is #1000's subject again, brought by the kept list.

```ts
  const rows = String(entry.added === null || entry.removed === null ? 1 : Math.min(entry.added + entry.removed + 1, ROWS_KEPT));
  // The height a drawing let go left is its own, so counts that changed since take its place.
  if (place.shows === null && body.style.getPropertyValue("--rows") !== rows) body.style.minHeight = "";
  body.style.setProperty("--rows", rows);
```

It replaces the one line that sets `--rows`. `drawList` runs inside `keepPlace`, so a height that changes above the person moves nothing they read. A file whose counts stayed keeps its measured height. With it and finding 1's rule the probe read 57.5 px. The fix owes a case, and the comment above the line stays true with the sentence added here.

```aicd
verdict: fixed 690833b7b
answer: The round's lines are taken as given. The same case holds a changed file at its new counts, a file with an open comment at its drawn height while its counts stay, and a drawn file at its height until its new lines come. Three breaks of the condition were each red. One path stays: a file whose counts changed and that leaves the screen between the list's answer and its lines' answer keeps the old height until the counts change again or it is drawn. `gaps.md` *Not done* names it.
```

### 3. A staging control is freed by a read of its file that was asked before the act, so a second press sends the act again

```aicd
severity: should
kind: decision changed
location: `apps/desktop/src/renderer/stage-controls.ts:95`, `apps/desktop/src/renderer/diff-view.ts:427`
evidence: executed `<P>` case P3, at the target and with the change below in place; executed `git grep -n -E "read (its|the control's|the) file again|file was read again|until its file" -- docs apps/desktop/src agentory/threads/1798062720-the-changes-tab-keeps-the-persons-place`
```

Why it matters: the `chosen` row on the control's mark, the row "A staging control" of `docs/design.md`, the head of `stage-controls.ts` and `changelog.md` all say that the button waits until its file was read again after the answer. `letMarksGo` asks only whether the act was answered, and not whether the read that calls it was asked after that answer. A read of the file that was already on its way, from "Refresh", a turn's end or another act a moment before, frees the button with the old lines still drawn.

The probe pressed "Refresh", held the answer to the file's lines, staged the file, and let the held answer in while the list's read waited. The mark went, a second press sent a second `changeIndex`, and the bar then said "Nothing was staged: the changes not staged no longer hold o.txt.", though the file was staged. The case of A12 covers a read answered before the act's answer and none answered after it.

```ts
// apps/desktop/src/renderer/stage-controls.ts
/** For a pressed control whose act was answered, an id of the window's requests taken at that answer: a read of the control's file with a lower id was asked before it. */
const answeredBefore = new WeakMap<HTMLElement, number>();

// in takeIndexChanged and in takeIndexRefusal, before pending.delete(...)
  answeredBefore.set(sent.control, request());

/** Lets the marks of a file's controls go whose act was answered, a refusal among the answers, once a read of the file asked after that answer, whose request is `read`, was answered. */
export function letMarksGo(file: HTMLElement, read: number): void {
  const waiting = new Set([...pending.values()].map(({ control }) => control));
  for (const control of file.querySelectorAll<HTMLElement>("button[data-index-act][aria-disabled]")) if (!waiting.has(control) && read > (answeredBefore.get(control) ?? 0)) control.removeAttribute("aria-disabled");
}

// apps/desktop/src/renderer/diff-view.ts, in showIn, in place of its first three lines
  const read = place.asked ?? 0;
  place.asked = null;
  place.element.toggleAttribute("data-reading", false);
  letMarksGo(place.element, read);
```

`request()` of `apps/desktop/src/renderer/shared.ts` gives ids that only grow, and `sent.readAgain()` runs after the note, so the read that follows an answer always has a higher id. The button is still freed on every path that ends a wait: a refused act, a refused read of the file, a file let go off the screen, which is read when it comes back, and a file or a source that goes takes the button with it. With it the probe sent one act and the bar said nothing, and `test/changes-place.test.ts` and `test/hand-git-view.test.ts` passed. The sentences the search printed then hold as they stand. The fix owes the probe's order as a case.

```aicd
verdict: fixed 74e8d8eec
answer: The rule is the round's, a read asked before the act's answer frees nothing. It is kept on the control as `data-answered` beside its mark, and not in a new map, so no unit is added that the frame does not name. A control without it has no answer yet, which replaces the search among the waiting acts. The end of the case of A12 holds a read of the file asked before the answer and answered after it (cd49e15b7), and a second press's mark over a read while its act waits (a739415cb). That second part was added since a mutant that never took `data-answered` away had survived, and it is red now. The guard taken out, and the note taken out of either answer, were red too.
```

### 4. No case holds that a pressed file, or a comment's place, is scrolled to once and not at each later read

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-view.ts:194`, `apps/desktop/src/renderer/diff-view.ts:461`, `apps/desktop/test/changes-place.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts`
evidence: executed `agentic mutate apps/desktop/src/renderer/diff-view.ts` with `now.scrollTo = null;` taken out, over `test/changes-place.test.ts`, and with that line and `now.comment.scrolled = true;` each taken out, over `test/diff-view.test.ts` and `test/pull-request-comments-view.test.ts`; executed `<P>` case P6 with the first taken out
```

Why it matters: this work keeps a press's place until its list is drawn, and keeps a comment's place over every later read. The two lines are what ends each. Without the first, a person who pressed a file, scrolled away and read on is thrown back to the pressed file at the agent's next commit: P6 went from `g.txt` to `i.txt`. That is the defect #961 is about, and every case that opens a file by a press stays green. The second survives in the same way for a comment's lines. The code is right today, and P6 passes at the target.

```ts
  // at the end of the case "draws the list at the file a person pressed though the head moved before the list was drawn (A14)"
    // The press is answered by one scroll: a person who scrolled on stays there at the next commit.
    await app.evaluate(`document.getElementById("changes").scrollTop -= 700`);
    await app.evaluate(FRAMES_PAST);
    await read();
    const [path, distance] = await inSight();
    expect(path).not.toBe("i.txt");
    commit({ "b.txt": lines("b", 2, "b, once more") });
    await read();
    await standsAt(path, distance);
```

`apps/desktop/test/pull-request-comments-view.test.ts` owes the same after its case of the comment on line 250: scroll away, move the head by a commit of another file, and read that the tab stays.

```aicd
verdict: fixed 95932dfb0
answer: The case of A14 has the round's lines (cd49e15b7), and is red with `now.scrollTo = null;` taken out. The case of C7 in `apps/desktop/test/pull-request-comments-view.test.ts` scrolls away and presses "Refresh" in place of the commit the round asked for: after a commit the tab marks no line of the comment, so nothing could scroll, and the break survived there. At the same head it is red with `now.comment.scrolled = true;` taken out.
```

## Confirmations

What matched: whether the change does what the issues ask, for five of the six. #962: a file that did not change keeps its elements, keyboard and selection, by `drawList` and `showIn` and by A1's case, and the older reading that an earlier read put over a newer one is stopped in `ReadsSubject.readBranch`. The one hosted run #962 quotes was not reproduced, which `frame/grounding.md` F10 says. #961: A6 to A9. #952: nothing is carried across a read, and A11 orders the two reads. #958: the keeper tells the editor's update from a press, and both editions of `docs/design.md` and the changelog say so. #1000 is finding 1.

What matched: whether what worked before still works, but for findings 2 and 3. P4 staged the last file: the list said "No file changed." and the commit field took the keyboard, the list filled again, and a file that turned binary under a hunk's keyboard gave it to the file's own button. P5 scrolled while a read was on its way, and the place given back was the one scrolled to. The correction of the scroll runs whole inside the draw and at most five times, so it meets no later scroll of the person.

What matched: whether an answer of an older read is drawn. A list asked again lets the first ask go by its id, a file asked again does the same, and a source opened anew lets every ask of the one before go (`askAgain`, `askLines`, `dropList`). No path draws a file twice: the files are held by path, and the daemon lists them in the order of their bytes, so a file that stands is passed over in place.

What matched: what a kept file holds that a fresh drawing would not. The path never changes for an element, the status, the counts and "Open file" are said again at each list, and the controls speak of the source, which a new opening changes. A pull request comment's marks stay on unchanged lines after the branch moved, as a `chosen` row says.

What matched: the line being read. Equal lines are told apart by the rows around them. In a file of one repeated line one search took 12 ms at 20,000 rows and 263 ms at 500,000, and 1 ms in 60,000 rows of which one in four repeats.

What matched: the keyboard given back. Each give-back asks that the page itself has the keyboard and that no pointer press and no focus came since, so a field, a dialog, a pane and another tab keep it. The tab leaving the front lets the keepers go.

What matched: the daemon's order of reads. The crossing the builder names is right to leave. The later read must have found the folder still away, the facts it writes back carry the mark that they were read without the directory, and that mark has the next read bring the newer ones. The code before this work had the same window. The account in `trail/phases/phase-3.md` agrees with `readBranch`.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file: none grew past the guide of 800 lines. Judged apart from it, `diff-view.ts` still holds one subject, the tab's reads and the elements they fill, since the place, the keyboard's keeper and the staging controls stand in modules of their own. `diff-editor.ts` still holds one, the drawings made with the editor component, and the search for a row and the keeper it calls stand outside it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `unasserted` for "draws the list at the file a person pressed though the head moved before the list was drawn (A14)". The case stands: it asserts through `standsAt`, which holds two `expect` calls the command does not follow.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a file with lines of context or several hunks needs its exact height, which is what is left of Q1 once finding 1 is met | `frame/questions.md` Q1 | the owner |
| The whole suite at the target | `gaps.md` *Not verified* | the orchestrator's broad run |
| The views of the screenshot run | `gaps.md` *Not verified* | the orchestrator |
| How this work and #1910 join in `diff-editor.ts` | `frame/plan.md` *Overlap with the release* | the round after the merge of the base |

## Probes

| Command | Result |
|---|---|
| `<P>` P1: the height of five added files' bodies before and after their first drawing | 1006.5 px held and 1014.5 px drawn for 60 lines, 33 px and 41 px for 1 line. With finding 1's rule the two were equal in all five |
| `<P>` P2: a file of 60 lines drawn, scrolled away, committed to 2 lines | its body stood at 1014.5 px with `--rows` at 3. With the changes of findings 1 and 2, 57.5 px |
| `<P>` P3: an answer to a file's lines held from before a stage until after the stage's answer | the mark went at the held answer, a second press sent a second act, and the bar said a refusal. With finding 3's change the mark stayed and one act was sent |
| `<P>` P4: the last file staged, the list filled again, a file turned binary under a hunk's keyboard | the commit field, then the file's own button had the keyboard |
| `<P>` P5: a scroll of 200 px while the list's read waited, then a file added above | the file in sight stood within 1 px of where the scroll left it |
| `<P>` P6: a pressed file, a scroll away, a commit | the place stayed. With `now.scrollTo = null;` taken out it went back to the pressed file |
| `agentic mutate` on `diff-view.ts` over `test/changes-place.test.ts`, five breaks | red: every standing file moved in the page, the bar's sentence never said, the refusal never drawn. Survived: `now.scrollTo = null;` taken out, which is finding 4, and the observer's check that an element is still its path's, which guards an order of the browser's reports no case can set |
| `agentic mutate` on `diff-view.ts` over `test/diff-view.test.ts` and `test/pull-request-comments-view.test.ts`, two breaks | both survived, which is finding 4 |
| `test_tmp_perf.ts`: `nearestRow` over rows that all read the same, and over rows like code | 12, 52 and 263 ms at 20,000, 100,000 and 500,000 equal rows, 1 ms at 60,000 rows like code |
| `test/changes-place.test.ts` and `test/hand-git-view.test.ts` with the changes of findings 1 to 3 in place | passed, and `tsc --noEmit` printed nothing |
