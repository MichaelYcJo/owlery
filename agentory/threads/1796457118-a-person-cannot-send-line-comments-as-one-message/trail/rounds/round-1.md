# Review round 1: 1796457118-a-person-cannot-send-line-comments-as-one-message

```iadd
target: 694625c0 against origin/release/v0.5.0
```

The round reviews the branch at `694625c0` against `origin/release/v0.5.0` at `4c2fe41b`, which is also the merge base. It read the work item's `routing.md`, `frame/design.md`, `frame/plan.md` with *Judgments of the run*, `frame/questions.md`, `gaps.md` and `changelog.md` whole, the three phase records, the six committed shots of the views `changes`, `comment` and `comments` (two opened: the light `comment` and the dark `comments`), issue #65's *Done when*, #62's H4 at `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:108`, and the diff of every path under `apps/desktop/` and `docs/`. It read #63's branch, `origin/feat/63-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view`, with `git diff` for `apps/desktop/src/renderer/` alone, to judge how this work's drawing meets it. No earlier round exists, so no fact was carried from one: every coordinate below was opened at the target.

The builders' account was read as claims. Phase 3 claims a span over two hunks is refused with `ACROSS_HUNKS`: `apps/desktop/src/daemon/daemon-line-comments.ts:156-170` and `:260` do so, and the daemon's case passed in this round's run. Phase 3 claims the daemon tells every client after an add, an edit, a removal and a send: `daemon-line-comments.ts:266`, `:276`, `:285` and `:328` call `changed`, and a refused change calls nothing, as the case reads. Phase 3 claims "No new token": every token the new style of `apps/desktop/src/renderer/index.html:561-585` names is defined in `themes.css` or `index.html`, by a search this round ran. Phase 2 claims no case sends while an archive or a delete is under way, and phase 1 claims taking `comments` out of the request's hold stays green: both are absences, so this round probed them (finding 7). Phase 3 calls the case of each control beside its line weak: finding 6.

## Findings

### 1. The frame names other products, which `CLAUDE.md` forbids in a frame

```iadd
severity: must
kind: unforeseen defect
location: `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/design.md:37`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/design.md:38`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/design.md:39`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/design.md:41`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/plan.md:36`
evidence: read `CLAUDE.md:27`; executed `git grep -n -i -E` over the work item's directory, `apps/desktop/src`, `apps/desktop/test` and `docs` at 694625c0 for each product name the *Grounding* of `frame/design.md` gives, and `git log --format='%H %s%n%b' origin/release/v0.5.0..HEAD` with the same pattern
```

Why it matters: `CLAUDE.md:27`, which this branch holds since its merge of the release branch at `57a47637`, says "No other product is named in this repository or its tracker. An issue, a frame, a record, a commit, a pull request and a document describe what another product does by the job a person does there and the surface they touch, and call it another tool, never by its name." The frame's *Grounding* names two desktop tools in bold, with their repositories' owner and name, one tool's data file, and a third tool under *Not read*. The paragraph after the list names the first two again, and the `rejected` row of `frame/plan.md` on pasting the comments into a pane names them too. The frame was written before the rule reached this branch, and the rule binds what the branch holds at its target. The squash merge carries the frame into the release branch, and git keeps it after the settle removes it.

The search printed five lines, the four of `frame/design.md` and the one of `frame/plan.md` the `location:` line names, and nothing in the code, the tests, the documents or the branch's commit messages. It is a sample, since a reference to a product in other words escapes a search on its name.

The fix rewrites each place in the same commit, naming no product:

```markdown
frame/design.md:37  The bullet opens "- **A desktop tool that runs agents in terminal panes beside a diff** (its public code, cloned shallow at `f3cdaa4b` on 2026-12-05; read by a subagent of this framer, ...". The repository's owner and name in the parentheses go. Near the bullet's end, "in the main process's `<the data file>`" reads "in a data file of its main process".
frame/design.md:38  The bullet opens "- **A second desktop tool that sends a comment on a diff's span to a terminal agent** (its public code, read through `gh api` by the same subagent, not cloned).". Both repository slugs in the parentheses go.
frame/design.md:39  "GitHub's pull request review and <the third tool>, whose code is not public" reads "GitHub's pull request review and a third agent tool, whose code is not public".
frame/design.md:41  "<the first tool> and <the second tool> give the same gesture to an agent" reads "The two tools above give the same gesture to an agent".
frame/plan.md:36   "as <the first tool> and <the second tool> do" reads "as the two tools of design *Grounding* do".
```

```iadd
verdict: fixed 24ad9b56
answer: The five places were rewritten as the paste-ready fix gives them, each tool called by the job a person does in it and none by its name or its repository. After the fix, `git diff --name-only --diff-filter=d origin/release/v0.5.0...HEAD > branch-paths.txt` and then `xargs git grep -n -i -E -f names.txt HEAD -- < branch-paths.txt`, with `names.txt` holding the five names the finding's places held and standing in the pass's scratch folder and out of the tree, printed nothing and exited 1 over the branch's 79 paths at `cecb04b8`, and `git log --format='%H %s%n%b' origin/release/v0.5.0..HEAD | grep -n -i -E -f names.txt` printed nothing and exited 1; as the finding says, a search on names is a sample.
```

### 2. A card, and an open composer, are placed by line numbers alone, so after the source moves they stand under, and the add names, lines other than the person's

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-editor.ts:199`, `apps/desktop/src/renderer/diff-editor.ts:201`, `apps/desktop/src/renderer/view/line-comments.ts:97-100`, `apps/desktop/src/renderer/line-comments.ts:307-326`, `apps/desktop/src/renderer/line-comments.ts:289`, `apps/desktop/test/view-line-comments.test.ts`
evidence: read `apps/desktop/src/renderer/diff-editor.ts:195-206`, `apps/desktop/src/renderer/view/line-comments.ts:96-100`, `apps/desktop/src/renderer/line-comments.ts:251-298`, `apps/desktop/src/renderer/line-comments.ts:306-327`, `apps/desktop/src/renderer/diff-view.ts:219-225`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/trail/phases/phase-3.md:117`
```

Why it matters: the tab draws a file again whenever the branch's head, its changes or a pane's state moves (phase 3's record, `view/diff.ts#changesKey`), and a person may add comments while the crafter works, since only the send is refused then. Two places then go wrong.

- A pending comment's card: `cardLine` gives the numbers of the comment's last line (`view/line-comments.ts:97-100`), and `place` puts the card under the drawn row whose old and new numbers equal them (`diff-editor.ts:201`). It compares no text. A commit that adds a line above an added line 2 makes another added line the new line 2, and the card stands under it. The card says "line 2" and the person's words, so the person reads the comment as left on a line they never chose.
- The open composer: it keeps the `DrawnLine` objects of the drawing it was opened in (`line-comments.ts:280-295`). Across a redraw, `placeOn` sets the span apart by their `at`, the row's index in the old drawing (`diff-editor.ts:199`), puts the composer under the row that now holds the old numbers, and the save sends those old numbers (`line-comments.ts:289`). The daemon reads git again at those numbers and keeps whatever lines now stand there. Nothing refuses, so the batch's record holds lines the person did not select, under the person's words.

The frame leaves the form of a card to the build (`frame/plan.md:67`) and files a marker for a comment whose lines changed as a follow-up (`frame/design.md:73`). That marker is a read of git by the daemon. The window already holds the drawn text of every line, so it can refuse to draw a card, or keep a span, over lines whose text no longer matches.

```ts
// apps/desktop/src/renderer/view/line-comments.ts: the line a card stands under, only where the drawn line still reads as the comment's last line did.
export function cardLine(comment: Pick<LineComment, "lines">, drawn: (numbers: DrawnNumbers) => string | null): DrawnNumbers | null {
  const last = comment.lines[comment.lines.length - 1];
  if (last === undefined) return null;
  const numbers = { old: last.old, new: last.new };
  // A line whose text changed since the add is no longer the line the comment was left on: the card stands in the list alone.
  return drawn(numbers) === last.text ? numbers : null;
}
// apps/desktop/src/renderer/diff-editor.ts, HunksDrawing: the text of the drawn line with these numbers, or null where none is drawn.
textOf(numbers: { old: number | null; new: number | null }): string | null; // NAME NOT IN TREE: a new member the drawing would give from `rows`
// apps/desktop/src/renderer/line-comments.ts, at the start of placeOn: where the open composer's lines no longer read in this drawing as they did, it keeps the words, drops the span and says why, so a save cannot name other lines.
if (composing !== null && [composing.from, composing.to].some((line) => file.drawing.textOf(line) !== line.text)) { // NAME NOT IN TREE: `DrawnLine` would carry the row's text
  composing.refusal = LINES_MOVED; // NAME NOT IN TREE: a sentence of ./view/line-comments, such as "These lines changed while you wrote. Press a line again to place the comment."
}
```

The `logic` case belongs in `apps/desktop/test/view-line-comments.test.ts`: a comment whose last line's text differs from the drawn line with its numbers gets no card line. The composer's guard needs a built-app case that commits a line above the open span, as the case at `apps/desktop/test/line-comments-view.test.ts:186-190` commits an empty one.

```iadd
verdict: fixed c1fb1c11
location: `apps/desktop/test/line-comments-view.test.ts`, `docs/design.md:479`, `docs/design.md:480`, `docs/design.ko.md:479`, `docs/design.ko.md:480`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md`
answer: `a3694079` built the paste-ready fix on names the frame and the tree already hold, so no unit waits for a fold: `DrawnLine` carries its row's `text`, `HunksDrawing#lineAt` also takes a line's numbers and gives the drawn line that holds them (in place of the fix's `textOf`), `cardLine` takes a `drawn` reader and gives no line where the drawn text differs from the comment's last line, and `Composing` gains `moved` and `ready`. `placeOn` finds the composer's three lines again in each drawing by their numbers and their text, so a commit above them that keeps their numbers and text keeps the span; where one no longer reads the same, the composer keeps its words, sets nothing apart, says `spanSays(null)` and holds Save disabled until a line is pressed again, and `place` puts an element whose numbers no drawn line holds under the drawing's last line, so the composer is never lost from the page. The `logic` case of `apps/desktop/test/view-line-comments.test.ts` takes a line whose text changed and a line no longer drawn, and `c1fb1c11` rewrote the third built-app case of `apps/desktop/test/line-comments-view.test.ts` to commit `story.txt` three times under a card and an open composer (lines moved down unchanged, a line whose text changed, and the composer's line moved to a number no drawn line held before), reading the composer's head, its Save, its words, the lines set apart and the cards each time. Mutants: `agentic mutate` over `line-comments.ts` (`fix-1/mutate-1.txt`, `git hash-object` `a9430a1b` before and after) went red at the blocked Save, `moved` set false, the head's sentence, the span kept while moved, the found lines not taken (two mutants: all three, and the anchor alone) and the text match taken out; over `diff-editor.ts` (`fix-1/mutate-2.txt`, `aea49dab` before and after) at the numbers branch of `lineAt`, the place under the last line, `unplaced.delete` and the row's text emptied; over `view/line-comments.ts` (`fix-1/mutate-3.txt`, `fd121500` before and after) at the text match of `cardLine` and the sentence of `spanSays(null)`. The design rows and the changelog fragment's first bullet say the new behaviour. `trail/phases/phase-3.md:11` describes `lineAt` as the drawn line a node of the page stands in, which HEAD widened to a line's numbers too; that sentence stays as it reads.
```

### 3. A second press of Save, or a held Command and Return, sends a second add while the first waits, and the work item keeps the comment twice

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/line-comments.ts:284-290`, `apps/desktop/src/renderer/line-comments.ts:237-241`, `apps/desktop/src/renderer/line-comments.ts:177-180`, `apps/desktop/src/renderer/line-comments.ts:221-224`, `apps/desktop/test/line-comments-view.test.ts`
evidence: read `apps/desktop/src/renderer/line-comments.ts:198-231`, `apps/desktop/src/renderer/line-comments.ts:284-290`, `apps/desktop/src/renderer/line-comments.ts:360-372`, `apps/desktop/src/daemon/line-comments.ts:162-167`, `apps/desktop/src/daemon/daemon-line-comments.ts:250-268`
```

Why it matters: the composer's save sends `addLineComment` each time it is pressed. `wordsField` disables Save only while the field is empty (`line-comments.ts:208-212`), and the save does not look at `composing.asked`, the add that waits (`:285-289`). A double click on Save, or Command and Return held long enough to repeat, sends two adds. The daemon takes each one, since the store's `add` appends under the next id with no check of what it holds (`daemon/line-comments.ts:162-167`). The first answer does not close the composer, because `asked` names the second request by then (`line-comments.ts:367`), and the second closes it. The work item then holds the same comment twice, and the crafter is handed it twice in one prompt. The send is guarded the same way and is safe: it is disabled while `sending` waits (`:135`). The same cause sends a second identical edit (`:237-241`), which changes nothing, and a second removal (`:177-180`), whose refusal "Comment N is no longer pending" the bar then shows as a failure.

```ts
// apps/desktop/src/renderer/line-comments.ts, in compose's save: one add at a time.
const composing = now.composing;
const file = composing === null ? undefined : files.get(composing.path);
if (composing === null || composing.asked !== null || file === undefined) return;
// in openEdit's save:
if (now.editing === null || now.editing.asked !== null) return;
// in wordsField's keydown: a key held down repeats, and the repeat saves nothing.
} else if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.repeat && !saver.disabled) {
```

The removal needs the same hold, kept per comment id, with Remove disabled while its request waits. The built-app case belongs in `apps/desktop/test/line-comments-view.test.ts`: two presses of Save before the answer leave one card and the count "1 comment".

```iadd
verdict: fixed e058ec4f
location: `docs/design.md:480`, `docs/design.ko.md:480`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md`
answer: `a3694079` took the paste-ready guards: the composer's save returns while `composing.asked` waits, the edit's save while `editing.asked` waits, and a removal is held per request in `shown.removing`, with Remove disabled while its request waits and given back at the daemon's refusal. The fix's `!event.repeat` was not added: a repeated Command and Return reaches the same save, which the guard on `asked` already returns from, and the composer or the edit closes at the daemon's answer, so the clause could only stand as an equivalent mutant. The built-app case presses Save twice in one turn of the page on an add and on an edit, and Remove twice on one element, and reads one `addLineComment`, one `editLineComment` and one `removeLineComment` sent, Remove disabled, the count "3 comments" and no failed sentence; `c60e0f16` makes a removal fail with a folder where the store writes its partial file, and reads Remove enabled again and the comment kept. Mutants over `line-comments.ts` (`fix-1/mutate-1.txt`): the removal's guard, Remove's disabled state, the refusal's release of the entry, the edit's guard and the add's guard went red; the release of the entry when the daemon took the removal survived, since a taken comment leaves every list and the store gives no id twice, and `e058ec4f` removed that line and says so in the doc of `shown`.
```

### 4. The send reads what refuses it outside the worktree's turn, so a chain that starts while it waits for that turn finds the batch committed under its running stage

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-line-comments.ts:308-313`, `apps/desktop/src/daemon/daemon-line-comments.ts:350-375`, `apps/desktop/test/daemon-line-comments.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-line-comments.ts:303-334`, `apps/desktop/src/daemon/daemon-line-comments.ts:350-375`, `apps/desktop/src/daemon/daemon-word.ts:514-533`, `apps/desktop/src/daemon/daemon-word.ts:535-559`, `apps/desktop/src/daemon/daemon-word.ts:678-688`
```

Why it matters: acceptance row 9 refuses a send while the work item's chain runs or waits, a session of it works, or a pane runs a stage. `sendLineComments` reads all of that in `whyNoSend` (`:308`), through several reads of git, and only then waits for the worktree's turn (`:313`), behind every commit of the person's words queued there. Nothing is read again inside the turn. The person's word path reads what runs in the work item inside the same turn (`daemon-word.ts:514-533` queues `commitOwed`, which reads it at its start), and a word's commit that holds a step taken, for a work item whose merge the person chose, "starts its chain again where it rests" (`daemon-word.ts:535-559`). So a send made just after such a word waits behind that word's commit, which starts the chain, and the batch is then committed while a stage of that chain runs. A crafter's stage under way then has its branch moved under it by a commit it did not make.

The fix reads the refusals inside the turn, as the word path does:

```ts
// apps/desktop/src/daemon/daemon-line-comments.ts, sendLineComments
const { batch, commit } = await this.uses.inWorktree(worktree, async () => {
  // What refuses a send is read in the worktree's turn, after every commit queued before it, as `daemon-word.ts#commitOwed` reads what runs.
  const why = await this.whyNoSend(held);
  if (why !== null) throw new Error(why);
  const head = await worktreeHead(worktree);
  // ... the rest as it stands
});
```

The case belongs in `apps/desktop/test/daemon-line-comments.test.ts`: a send made while a word's commit that starts the chain is queued is refused with `CHAIN_RUNS`.

```iadd
verdict: rejected
answer: The finding does not hold. The chain a person's word starts again is queued after the word's commit (`daemon-word.ts:583`) and goes through `daemon-chain-start.ts#ChainStartSubject.beginChain`, which awaits `this.wordCommits.get(worktree)` (`daemon-chain-start.ts:187`) before `whyNoChain` and only then stores the chain `running`, and a send queues its commit on that same promise (`daemon-word.ts:679-680`), so a chain started while a send waits in the worktree's turn starts after the batch's commit, and its order owes the batch's pass first. The case `5bcfb2c3` added to `apps/desktop/test/daemon-line-comments.test.ts` holds a word's commit in the turn, queues a send and a start behind it, and reads that the send gives batch 1 and that the chain's first stage is `fix-pass` of round 0; it passed (`fix-1/f4-green.txt`), and with line 187's `await` made `void` it failed with "expected [ 'round', 1 ] to deeply equal [ 'fix-pass', 0 ]" (`fix-1/f4-red-2.txt`, `git hash-object` `8bce24c3` before and after). A narrower window stands that the paste-ready fix would not close either: a start whose `beginChain` read the turn's promise before the send queued on it runs `whyNoChain` while the send's commit runs, and neither waits for the other; it is handed back as a leftover for `agentory/follow-up.md`.
```

### 5. Each line's comment control stands in the editor's gutter, which the editor hides from a screen reader, while the design row says the control speaks to one

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/diff-editor.ts:184-187`, `apps/desktop/src/renderer/diff-editor.ts:99-113`, `docs/design.md:478`, `docs/design.ko.md:478`
evidence: read `node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11624-11631`, `apps/desktop/src/renderer/diff-editor.ts:99-113`, `apps/desktop/src/renderer/diff-editor.ts:184-187`, `docs/design.md:478`, `docs/design.ko.md:478`
```

Why it matters: the row this pull request writes, `docs/design.md:478` (and `docs/design.ko.md:478`), says the control "says 'Comment on new line 2' ... to a pointer and to a screen reader", and `diff-editor.ts:109` gives the button that `aria-label`. The button is a marker of a `gutter` (`:184-187`), and `@codemirror/view` 6.44.2 draws every gutter inside `.cm-gutters`, which it builds with `aria-hidden="true"` (`dist/index.js:11631`). ARIA removes every descendant of such an element from the accessibility tree, so a screen reader should not announce the control even when it holds the keyboard. A person who uses a screen reader then has no way to leave a comment: the comment key needs a selection made by pointer, since the drawing is not editable and takes no caret. This round did not run a screen reader, so whether VoiceOver announces a focused button under `aria-hidden` is the reading of ARIA and not a run.

The fix moves the controls out of the hidden gutter, or gives the gutter back to the accessibility tree. The second is the smaller change:

```ts
// apps/desktop/src/renderer/diff-editor.ts, in drawHunks, after the view is made: the editor hides its gutters from a screen reader, and the comment controls stand in one, so the gutters are shown where a hook draws them.
// Precondition: `@codemirror/view` sets `aria-hidden` once, in the gutters' constructor (6.44.2, `dist/index.js:11631`), and never again.
if (hook !== null) for (const gutters of view.dom.querySelectorAll(".cm-gutters")) gutters.removeAttribute("aria-hidden");
```

The numbers' gutters then speak too. Where that is not wanted, those two gutters' elements take `aria-hidden` of their own. The built-app case belongs in `apps/desktop/test/line-comments-view.test.ts`: no ancestor of a `.line-comment-add` carries `aria-hidden="true"`.

```iadd
verdict: fixed a3694079
location: `apps/desktop/test/line-comments-view.test.ts`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md`
answer: `drawHunks` takes the paste-ready fix where a hook draws the controls, and hides the numbers' two gutters on their own elements, as the finding's last paragraph offers; the design rows at `docs/design.md:478` and `docs/design.ko.md:478` now say the numbers say nothing to a screen reader. The built-app case reads that no `.line-comment-add` stands under an element with `aria-hidden="true"`, that both numbers' gutters hold `aria-hidden="true"`, and that Chromium's accessibility tree, read through `Accessibility.getFullAXTree`, holds a button named "Comment on new line 2"; the mutants that took out the gutters' release and the numbers' hiding went red (`fix-1/mutate-2.txt`). No screen reader ran, so whether VoiceOver speaks the control stays the reading of the tree, as the round's *Not judged* row has it.
```

### 6. The case of each line control beside its line passes on the first poll that finds them aligned, so it does not fail reliably against the boxes it was written for

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/line-comments-view.test.ts:82-83`, `apps/desktop/test/line-comments-view.test.ts:183`
evidence: read `apps/desktop/test/line-comments-view.test.ts:81-83`, `apps/desktop/test/line-comments-view.test.ts:176-184`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/trail/phases/phase-3.md:119`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:21`
```

Why it matters: acceptance row 1 has a press of a line's gutter control comment on that line, and #62's H4 places the control in the line's gutter. A control drawn a box's margin above its line comments on the line above it, which is the defect `b3ec8f2e` fixed. The case that holds the fix is `await expect.poll(() => offLine("story.txt"), { timeout: 5_000 }).toEqual([])` (`:183`). `expect.poll` passes at the first read that returns `[]`, so one aligned moment between the editor's draws passes it. Phase 3's record says it failed in one run of three against the boxes with margins (`phase-3.md:119`), and `gaps.md` *Not done* hands that to this round. A case that fails one run in three does not hold the promise.

The case reads the alignment once the editor has measured, and fails on any misalignment it sees over a few frames:

```ts
// apps/desktop/test/line-comments-view.test.ts:183: the editor moves the gutter at its next measure, so the case waits two frames for it, then reads the gutter over several frames and fails on the first control off its line.
await app.evaluate(`new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))`);
for (let frame = 0; frame < 5; frame += 1) {
  expect(await offLine("story.txt"), `frame ${String(frame)}`).toEqual([]);
  await app.evaluate(`new Promise((done) => requestAnimationFrame(done))`);
}
```

Before it is planted, the fix pass shows it red in three runs of three against `b3ec8f2e^`'s boxes with margins (contract rule 15). Where it stays green there, the margins did not move the gutter in this measure, and the fix pass says so in the close.

```iadd
verdict: fixed ead5fbd7
location: `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:21`
answer: The case takes the paste-ready read, waiting with `FRAMES_PAST` of `apps/desktop/test/built-app.ts` and reading `offLine` at each of five frames. Against the boxes with margins (`ElementWidget.toDOM` giving the element itself and the margins put back in `index.html`) it failed in three runs of three with "frame 0: expected [ '3/3' ] to deeply equal []" (`fix-1/f6-red-1.txt` to `fix-1/f6-red-3.txt`, `git hash-object` `92c0bbf5` and `d618555e` before and after), and passed with the fix (`fix-1/f6-green.txt`). `gaps.md:21` says so at `cecb04b8`. `trail/phases/phase-3.md:30` calls the case a weak guard, which HEAD's case no longer is; that sentence stays as it reads.
```

### 7. Two refusals the diff added hold no case: a send while an archive or a delete runs, and the pass held on a request's open question

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-line-comments.ts:351-352`, `apps/desktop/src/daemon/daemon-chain-run.ts:337`, `apps/desktop/test/daemon-line-comments.test.ts`, `apps/desktop/test/comment-stages.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts` in the round's clone at 694625c0 with `daemon-line-comments.ts:352` made to return nothing, and `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/comment-stages.test.ts test/daemon-line-comments.test.ts` there with `step.is === "comments" ||` taken out of `daemon-chain-run.ts:337` (`## Probes`); read `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:15`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:17`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/trail/phases/phase-1.md:34`, `apps/desktop/src/daemon/daemon-work-items.ts:352-362`
```

Why it matters: both lines are behaviour this diff adds, and the closing memo hands each to this round. `whyNoSend` refuses first where `whyNoRun` gives a reason (`daemon-line-comments.ts:351-352`): an archived work item, one an archive or a delete is under way for, and one whose folder is gone (`daemon-work-items.ts:352-362`). Without it a send to an archived work item would commit a batch into a worktree an archive is removing. `daemon-chain-run.ts:337` adds `comments` to the steps that wait while another work item of the request holds an open question of its batch, so the pass does not move lines the request's answer may still change. The probes took each guard out in turn, and the cases that read the send and the pass stayed green both times (`## Probes`). Phase 1's record says the same of the second. The probes are a sample of the files that could hold either guard: the round ran the two files the work item's cases stand in, and not the whole suite.

The first case needs no held archive, since an archived work item takes the same line. The case of acceptance row 12 already archives one (`apps/desktop/test/daemon-line-comments.test.ts:401-414`):

```ts
// apps/desktop/test/daemon-line-comments.test.ts, in "keeps an archived work item's comments through its restore, and drops a deleted one's", after the archive: a send is refused while it is archived, and the comment stays.
expect(await sent(c, a.id)).toBe(`work item ${String(a.id)} is archived, restore it first`);
expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
```

The second case belongs in `apps/desktop/test/comment-stages.test.ts`: two work items of one request, one with a committed batch and the other with an open question of the request's batch, and the chain rests on the hold without starting the pass.

```iadd
verdict: fixed a489559e
location: `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:15`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md:17`
answer: Both cases are the paste-ready ones. The row 12 case of `apps/desktop/test/daemon-line-comments.test.ts` reads the send refused with "work item N is archived, restore it first" after the archive; with `if (gone !== null) return gone;` made never to return it failed, receiving `NO_RECORDS` (`fix-1/f7-red-archived.txt`, `git hash-object` `4fd5c76f` before and after). The case added to `apps/desktop/test/comment-stages.test.ts` makes two work items of one request, commits a batch on one and leaves an open question of the request's batch on the other, and reads the chain rested with "The work item waits for its request's answers: Asked." and no crafter started; with `step.is === "comments" ||` taken out of `daemon-chain-run.ts:337` it failed, a fix pass running (`fix-1/f7-red-hold.txt`, `6353bf8b` before and after). `gaps.md:15` and `:17` say so at `cecb04b8`; a send while an archive or a delete is under way, before the work item is archived, takes the same line and still has no case of its own. The read of the pass: `agentic range agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message --from 694625c0 --fix-pass --out /private/tmp/claude-501/s/176091547912/scratchpad/1796457118-a-person-cannot-send-line-comments-as-one-message/fix-1/range.txt` printed `694625c06ac4..cecb04b8c2e9` in 1667 lines at a bound of 40, with two hunks cut at it and `routing.md` and the frame printed by their hunks; I read it with Read at lines 1-105, 341-780, 781-1050, 1050-1429 and 1429-1498, its lines 102-340 as `trail/rounds/round-1.md` itself with Read at lines 1-20 and 36-233 and `sed -n 20,35p`, and its hunks of `docs/design.md` and `docs/design.ko.md`, whose table rows pass Read's limit, with `git diff --word-diff=plain 694625c0..HEAD -- docs/design.md` and the same for `docs/design.ko.md`. The read found no sentence of the range that HEAD makes false beyond the two of `trail/phases/phase-3.md` named in the closes of findings 2 and 6.
```

## Confirmations

What matched: `SpanEnd`. A removed line at either end is held: `spanLines` finds each end by its side and number and returns every drawn row between (`apps/desktop/src/daemon/daemon-line-comments.ts:156-170`), `spanAddress` takes the new side where a line has a new number (`:173-177`), and the window names a removed line by its old number (`apps/desktop/src/renderer/view/line-comments.ts:46-48`). The refusal `ACROSS_HUNKS` is its own sentence (`daemon-line-comments.ts:260`). The `logic` cases and the socket case of a span that starts and one that ends on a removed line passed in this round's run, executed.

What matched: `lineCommentsChanged` reaches every client after an add, an edit, a removal and a send, after the lists where the count changed (`daemon-line-comments.ts:228-231`), and a refused change sends nothing. The daemon's case with a second client passed, executed. The window reads the list again for the work item in front (`apps/desktop/src/renderer/line-comments.ts:387-389`), and the built-app case edits from a second client of the daemon and reads the card (`apps/desktop/test/line-comments-view.test.ts:221-222`), read and not run by this round.

What matched: the batch's form. `batchRecordText` writes H4's heading, its block, `## Findings`, a `severity: must` block with one `location:`, the side's sentence, the `diff` fence, the words line and the `text` fence, each fence one backtick longer than the longest run it holds (`apps/desktop/src/daemon/comment-batch.ts:99-104`, `:142-172`), and it reads the record back before it gives it. The send over uncommitted work outside the work item's directory is refused with `looseSays`, before anything is written, and the commit names the batch's path alone (`apps/desktop/src/daemon/worktree-stands.ts:279`), so work staged inside the directory stays out of it. Executed: the socket cases passed, and the built-app case shows the same sentence in the bar (`line-comments-view.test.ts:241-245`), read.

What matched: the comments outlive a quit. The store writes the whole file before it holds a change (`apps/desktop/src/daemon/line-comments.ts:202-210`), and a second `Daemon` on the same run folder reads them in their order, executed. The built-app case starts the app again on a run folder that holds the copied state files (`line-comments-view.test.ts:248-266`), read. Whether they stay on the right lines after the branch moves is finding 2.

What matched: the keyboard. The comment key is C with Command and Option on a Mac (`view/line-comments.ts:76-79`), and no entry of the application menu takes that key (`apps/desktop/src/main/menu.ts:46-73`, with Electron's `editMenu` and `viewMenu` roles), read. The built-app case presses it through the page's input, which no menu sees, so the menu's read is what rules out a menu taking the key first. `keepTyping` gives the keyboard back only where it stands on the page itself, so a press of another control keeps it (`line-comments.ts:77-81`), and a closed field is out of the page and takes nothing, read. The Shift press stretches the open composer's span on the same file from the line first pressed (`line-comments.ts:269-277`), read.

What matched: the *Done when* items of #65 each have a case on the real path, the built app or a `Daemon` on real git: items 1 and 2 by `apps/desktop/test/line-comments-view.test.ts`, read; items 3, 4 and 5 by `apps/desktop/test/daemon-line-comments.test.ts`, `apps/desktop/test/comment-stages.test.ts` and `apps/desktop/test/chain-command-comments.test.ts`, executed; and item 6 through the fake adapter, executed, with its run of a real `claude` left to the owner as `frame/questions.md` Q1 and the rows of `gaps.md` `## Not verified` name.

What matched: `apps/desktop/src/renderer/diff-editor.ts` still holds one subject, the drawing of a file's diff and a file's text in the editor. `lineAt` and `place` are the drawing's own reads and marks of its rows: no comment's state, request or words stand there, and a drawing given no hook draws as before (`:181-207`). #63's branch changes the same function: its `drawHunks` takes a third parameter of its own, a hunk's control, where this work takes a `LineHook`, and its `drawBody` calls `drawHunks` on the line this work replaces with `drawCommented` (`apps/desktop/src/renderer/diff-view.ts:221-224`). The two meet in the parameter and that line. An options object for the drawing, `{ hook, control }`, holds both, and the two decoration sets do not touch: #63 draws a widget at the end of a hunk's head, this work a block under a drawn line and a mark on a line. #62's H4 places #63's commit and push and this work's send at the bar's end, and this work appends its controls before the source's sentence (`diff-view.ts:150-151`), so the order of the two at the end is the merge's to set, read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the daemon's run of a chain's steps: the 13 lines it grew dispatch the step `comments` to `comment-stages.ts` and add it to the steps a request's hold waits.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the root that builds and wires the subjects: its 9 new lines build the store and the subject, hand the store to the work items, wire the handlers and wait for the comments at the close. It stands at 977 lines, 23 under the limit of 1,000.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page and its style: its 25 new lines are the line comments' style in the Changes tab's block of rules.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's dispatch of the daemon's messages and the page's keys: its 9 new lines route the three server messages, a refusal and the comment key to `./line-comments`.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds the cases of the role bundle's texts: its 3 new lines pin the row `comments` of *The loop* and its sentence.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how the screenshot run brings each view to the front: its new lines are the views `comment` and `comments`, their `leave`, and `toChanges`.

`toChanges` was put between the docstring of `show` and `show` (`apps/desktop/test/screenshots-views.ts:228-229`), so the line "Brings a view to the front, as a person does, and waits until it is drawn." now stands over `toChanges` with that function's own docstring after it. No step acts on that comment, so it is no finding. The send's refusal while a pane runs a stage of its chain, the kind that is no gate, has no case of its sentence: the gate's case passes the same branch of `whyNoSend` (`apps/desktop/test/daemon-line-comments.test.ts:305-307`), and only `paneStageSays`'s other sentence (`apps/desktop/src/daemon/daemon-line-comments.ts:120`) is pinned by nothing.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Three comments on two files reach a real crafter in one prompt in the daemon's chain, and a real Claude Code pane's session runs the step `comments` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/questions.md` Q1 | the owner |
| The built-app file `apps/desktop/test/line-comments-view.test.ts` and the screenshot run, which this round read and did not run | `apps/desktop/test/line-comments-view.test.ts` | the orchestrator, in its runs on the real path after the rounds |
| The whole suite, the typecheck and the broad gate over this head, labelled `unverified` by the build | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md` `## Not verified` | the orchestrator, at the head the inspection reads |
| Whether VoiceOver announces a focused button under `aria-hidden` in Electron's Chromium (finding 5 stands on ARIA's rule) | `apps/desktop/src/renderer/diff-editor.ts:184-187` | a person with a screen reader |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/view-line-comments.test.ts test/comment-batch.test.ts test/line-comments.test.ts test/daemon-line-comments.test.ts test/comment-stages.test.ts test/chain-command-comments.test.ts`, in the worktree at 694625c0 | 6 files and 40 cases passed. |
| The same runner over `test/daemon-line-comments.test.ts`, in a clone at 694625c0 with `if (gone !== null) return gone;` of `apps/desktop/src/daemon/daemon-line-comments.ts:352` made never to return; `git hash-object` of the file before the mutant and after its restore, `4fd5c76f` both times | 13 of 13 cases passed: no case reads the send's refusal of a work item that is archived, or that an archive or a delete is under way for. |
| The same runner over `test/comment-stages.test.ts test/daemon-line-comments.test.ts`, in the clone with `step.is === "comments" ||` taken out of `apps/desktop/src/daemon/daemon-chain-run.ts:337`; `git hash-object` before and after its restore, `6353bf8b` both times | 15 of 15 cases passed: no case starts the pass of a batch on a work item that a request's open question holds. |
