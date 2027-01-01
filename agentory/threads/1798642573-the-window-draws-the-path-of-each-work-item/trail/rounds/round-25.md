# Review round 25: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 38adf018f47f6fdcfce27c2a25c3d18c587a969d against 5699eac5a
```

The round reads phase 6, the board, which is the range `5699eac5a..38adf018f` on the branch of #1005 and #1004. Rounds 21 and 22 stand on the branch of phases 4 and 5. Their records, and the `confirms:` lines this record would owe, come with the merge of that branch. Until then the check of the records finds no round before this one. Carried from earlier rounds are where the strip, the daemon's reads and the release's close stand, and no verdict.

What holds the work back is findings 1 to 4. Findings 3 and 4 each need the owner's answer or more code, so they belong in one question.

## Findings

### 1. The release's lane says "Settle done" while the release waits for its settle

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/view/board.ts:171-207`, `apps/desktop/src/daemon/release-close.ts:109`, `apps/desktop/test/view-board.test.ts:164`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_view.test.ts`, probe G
```

Why it matters: the lane takes the settle as ended as soon as the close holds a pull request (`view/board.ts:185`). The comment above it gives as the reason that the close opens the pull request only once nothing is left to settle. That is true of the opening and not of what follows. A work item that merges into the release branch after the pull request opened brings new records, and `release-close.ts:109` then says again that the release waits for its settle, with the pull request still held.

The probe gave the lane a closing release with pull request #80 open and a close that stops at `settle`. The first step read "Settle done", with the sentence "The work records of the release are settled, and none is left to settle." The step beside it read "#80 needs you", and the sentence under both said that the release waits for the settle. S28 promises each step as ended, waiting or not begun, and `docs/product.md:108` says the lane tells whether the records are settled.

`close.stops` alone does not settle it. `daemon-release-close.ts#keep` drops the stop where the person kept the merge, and a wait that ends by itself has none. So the close has to say that records are left.

```ts
// shared/protocol-release.ts, ReleaseClose: directories are left to settle, also while a pull request stands.
unsettled?: true;

// daemon/release-close.ts:109
return { ...waits(closeSays.settleWaits(unsettled, branch, settles), /* as today */), unsettled: true };
// Carry it through CloseWait and `waitOf`, read it in `releases.ts#closeOf`, and have
// `daemon-release-close.ts#keep` drop it with the sentence it came with, as it drops `stops`.

// renderer/view/board.ts, releaseSteps
const ended = [closed || (pull !== null && close?.unsettled !== true), closed || (close?.mergeCommit ?? null) !== null, closed || close?.tagged === true];
// and the pull request's `ahead`, which now also stands with the pull request open:
ahead: pull === null
  ? `The release's pull request into ${defaultBranch} opens once its records are settled.`
  : `The release's pull request${number} is open into ${defaultBranch}, and merges once the records are settled.`,
// with its note: "ahead: number.trim()", which falls back to "not begun" while there is no pull request

// test/view-board.test.ts
it("holds the settle open again where records are left while the pull request stands (S28)", () => {
  const { nodes: shown } = steps({ close: closeOf({ says: "Waits for the settle.", unsettled: true }) });
  expect(shown.slice(0, 2)).toEqual(["no-agent / Settle / waits", "no-agent / Release pull request / #80"]);
});
```

```aicd
verdict: fixed da0fe1c29
answer: The close now says what is left: `ReleaseClose.unsettled` is `holds` where the close waits for the settle and `stands` where it goes on without one (`d2ea18e93`), and the lane reads it. Two values and not the sketch's one, because the person's own merge waits for no settle, so there the sentence under the steps stays the pull request's and Settle reads "not finished". The states of `daemon-release-close.ts` in which a pull request stands each keep the mark: Owlery's merge (`holds`), the person's merge in a repository Owlery settles and in one it does not, a pull request the person closed, and the head it merged at where no read came between. Where git cannot say it, the last read stands. Fifteen breaks were red and none survived: four of `view/board.ts`, two of `releases.ts` and nine of `daemon-release-close.ts`. The sentence of `trail/phases/phase-6.md` *The release's steps*, that the settle ended once the close holds a pull request, is false of HEAD, where the mark decides too. Cases that drive another program: `apps/desktop/test/daemon-release-close.test.ts` "says that something is left to settle once records come": each push of records and each change of the stand-in `gh` stands on the daemon's read of the state before, shown reached by the `now` wait above it, and each assertion on the close its own `now` waits for; `apps/desktop/test/daemon-release-close.test.ts` "says that something was left to settle at the head": its one read stands on the recorded merge, shown reached by `w.release`; `apps/desktop/test/daemon-release-settle.test.ts` "starts the settle of a closing release's tip": the read of the close without the mark, shown reached by `run.release`; none in `apps/desktop/test/view-board.test.ts`, `apps/desktop/test/releases.test.ts`: units in the case's own process
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/renderer/view/board.ts`
```

### 2. Two documents disagree on when Owlery asks GitHub for a milestone's issues

```aicd
severity: must
kind: unforeseen defect
location: `docs/product.md:108`, `docs/product.ko.md:108`, `docs/architecture.md:603`, `docs/architecture.ko.md:603`
evidence: executed `git grep -n -o -F -e 'never by itself in between' -e '그 사이에 스스로 묻지는 않습니다' -- docs`
```

Why it matters: `docs/product.md:108` ends with Owlery asking "never by itself in between". `docs/architecture.md:756` says that the daemon reads the milestone of each open release by a timer while a window is connected, and `RELEASE_MILESTONES_EVERY_MS` is 5 minutes. The board draws that reading (`view/board.ts:86`, `newestReading`), and the limit in `gaps.md` says so too. So for the release a person is most likely to watch, the sentence is false.

The second place is the list in `docs/architecture.md:603` of when Owlery calls `gh`. It names the milestones and a milestone's issues at the press that opens a release alone. Since this phase, the board asks too.

```markdown
docs/product.md:108, the last sentence:
Owlery asks GitHub for the milestones and for the issues of the one picked each time the board opens, and for the issues at each pick and at "Read again". In between, the issues change by themselves only where Owlery opened the milestone's release and it is still open, since Owlery reads that milestone every few minutes while a window is connected.

docs/product.ko.md:108:
그 사이에는 Owlery가 그 마일스톤의 릴리스를 열었고 릴리스가 아직 열려 있을 때만 이슈가 스스로 바뀝니다. 창이 연결된 동안 Owlery가 그 마일스톤을 몇 분마다 읽기 때문입니다.

docs/architecture.md:603, after the release's press, and the same in docs/architecture.ko.md:603:
as the board opens, to list the milestones of each repository the sidebar shows, and as it opens, at a pick and at "Read again", to read the issues of the milestone picked
```

```aicd
verdict: fixed da0fe1c29
answer: `docs/product.md` and its twin now say that in between the issues change by themselves only where Owlery opened the milestone's release and it is still open, and `docs/architecture.md` and its twin name the board among the times `gh` is called (`d2ea18e93`). The changelog says both too (`f32d97a3f`). The evidence's command, run again after the last fix commit, prints nothing (exit 1)
```

### 3. A release Owlery did not open has no steps on its lane, and nobody has decided that

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/board.ts:217-220`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:141`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/questions.md:14`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_view.test.ts`, probe H
```

Why it matters: #1004's *Done when* has the release's own steps, the settle, the pull request and the tag, stand as the last lane. For a release not opened with "Open a release", the lane holds a sentence and no step. The orchestrator's look at this repository's own milestone met that case. The frame's row on it reads `open`, and Q2 waits for the owner. The sentence is honest, and it is the default the frame names, but a default is not the owner's answer. An inspection would withhold on it.

```markdown
Ask the owner Q2 before the inspection, with the picture of the look beside it.
- On "Say so": quote the answer with its date in the row of `frame/questions.md`, and set the *Decision* cell of the row in *Cases left out* by it. The code stays.
- On "Look them up": the lookup is new work, with calls of GitHub at each pick and a rule that ties a milestone to a tag and a pull request. It is an issue and a phase of its own, and #1004 stays open for it.
```

```aicd
verdict: fixed f32d97a3f
answer: By the orchestrator's ruling the code stays at Q2's default: the owner was asked Q2 on 2027-01-02 with what the look showed, and since phases 7 and 8 keep #1004 open, the answer is owed before that issue closes and not before this part merges. The row of 2027-01-02 in `frame/plan.md` *Judgments of the run*, judged against #1004's *Done when*, says so. No code changed
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md`
```

### 4. The steps of an archived work item lead nowhere, and the documents say they open

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/view/board.ts:140-145`, `docs/product.md:108`, `docs/product.ko.md:108`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:13`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:176`
evidence: read `apps/desktop/src/renderer/view/board.ts:140-145`, `apps/desktop/test/view-board.test.ts:122-123`, `docs/product.md:108`
```

Why it matters: #1004's *Done when* says that a card opens the record it stands for, and S26 says that a press on a node opens that work item's view at the step, "archived ones among them". An archived work item's lane shows its whole path while its branch stands. Of its nodes only the pull request can be pressed, because an archived work item has no view. In a milestone near its end, most lanes are archived. `trail/phases/phase-6.md` names this as a gap it filled, which is no decision of the owner's. `docs/design.md:504` says it rightly. `docs/product.md:108` and the changelog promise the press for every lane.

The archived screen does not help as it is: in its preview a node is a mark (`docs/design.md:517`).

```markdown
Ask the owner with Q2: may an archived work item's steps stay words on the board?

On yes, quote the answer in `frame/questions.md`, correct S26, and write:
docs/product.md:108: A press on a step opens the work item's view at that step, and a press on the pull request opens it on GitHub. An archived work item has no view, so only its pull request opens.
docs/product.ko.md:108: 보관한 작업에는 화면이 없으므로 그 PR만 열립니다.
changelog.md:13: Press a step to open it in the work item's view, or a pull request to open it on GitHub. An archived work item has no view, so only its pull request opens.

On no, a press on such a step opens the record's text. The daemon reads it already for an archived work item (`daemon-reads.ts#readRecordFile`), and the window has no place for it yet, which is work for phase 7.
```

```aicd
verdict: fixed f32d97a3f
answer: By the orchestrator's ruling it gets built, in phase 7: row 7 of `frame/plan.md` *Phases* takes a press on a step of an archived work item, which opens the text of that step's record, with S26's sentence as the promise, and a row of *Judgments of the run* says why. S26 says which half comes with phase 7. Until then `docs/product.md`, its twin (`da0fe1c29`) and the changelog say that an archived work item has no view, so only its pull request opens, and `gaps.md` names the limit
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md`, `docs/product.md`, `docs/product.ko.md`
```

### 5. A press on "Board" while the board is in front moves the page

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/board.ts:445-454`, `apps/desktop/test/board.test.ts`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probe A
```

Why it matters: `showBoard` always scrolls to `stood`, which `leaveBoard` alone writes. While the board is in front, `stood` is the height of the last time the person left. The probe saw the page go from 0 to 118 px, and from 118 to 0, at a press that should change nothing but ask again. No case holds the return to the height either: with `scroll.back(stood)` taken out, `test/board.test.ts` stays green.

```ts
export function showBoard(left: number | undefined): void {
  // Pressed again while it is in front, the board stays where it stands.
  const back = inFront ? scroll.stood : stood;
  inFront = true;
  // … as today …
  scroll.back(back);
```

```ts
// test/board.test.ts: scroll the board, press "Board", and expect the same height; then leave for the inbox, come back, and expect it again.
```

```aicd
verdict: fixed da0fe1c29
answer: A board that is in front stays at its own height at a press on its item, and one come back to goes to the height it was left at. Both breaks were red, the return taken out among them, which no case saw before. Cases that drive another program: `apps/desktop/test/board.test.ts` "stays at its height where its item": the heights read stand on two frames after the press and on the lanes drawn anew, shown reached by `FRAMES_PAST` and `openLanes`
```

### 6. The refusal of a milestone the person turned away from stays in the status line

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/board.ts:357-361`, `apps/desktop/src/renderer/board.ts:423-442`, `apps/desktop/test/board.test.ts`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probe B
```

Why it matters: an answer for a milestone picked before is let go, as the comment says. Its refusal is not. `takeBoardRefusal` knows the newest request alone, so an older refusal falls through to the window's status line. The probe picked one milestone whose read failed and then another. The status line said "gh api repos/{owner}/{repo}/issues?milestone=34… exited with code 1: gh: HTTP 502" and kept saying it, over a board that had read its milestone well. The same happens where the board is opened again while a read is under way.

```ts
/** The reads of a milestone that a later one took the place of. What comes of them is said nowhere. */
const readingsLeft = new Set<number>();

function askReading(): void {
  if (picked === null) return;
  if (readingAsked !== null) readingsLeft.add(readingAsked);
  readingAsked = request();
  // … as today …
}

// takeMilestoneRead
if (requestId !== readingAsked) return void readingsLeft.delete(requestId);

// takeBoardRefusal, first
if (readingsLeft.delete(requestId)) return true;
```

```aicd
verdict: fixed da0fe1c29
answer: The board keeps the requests it waits for no more, and a refusal of one is said nowhere. It holds for a milestone turned away from, for a board opened again while a read is under way, and for a milestone let go because its repository was removed, since all three go through `leaveReading`. The break was red, with the 502 in the status line. Cases that drive another program: `apps/desktop/test/board.test.ts` "says nowhere that the issues": the refusal stands on both answers held back, shown reached by `keptBack(2)`, and the read of the status line on the lanes of the milestone picked last, by the `until`
```

### 7. Once a milestone is picked, a list of milestones that failed is said nowhere, and a hidden repository leaves the menu blank

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/board.ts:262-267`, `apps/desktop/src/renderer/view/board.ts:46-58`, `docs/design.md:503`, `docs/design.ko.md:503`, `apps/desktop/test/view-board.test.ts`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probes E and F
```

Why it matters: `pickSays` holds the sentences for a list that was refused and for one GitHub cut, and `notesNow` shows them only while nothing is picked. The board asks for the lists at each opening, and after the first pick something is always picked. In probe F the menu then held the picked milestone alone, which reads as if the repository had no other. `docs/design.md:503` says a sentence stands where a milestone list could not be read.

In probe E the repository of the picked milestone was hidden in the sidebar. The menu went blank, with no entry and no word, over six lanes that stayed.

```ts
// view/board.ts: the part of `pickSays` that holds in both states
export function listsSay(repositories: readonly Repository[], milestones: ReadonlyMap<number, Asked<Milestone>>): string[] { /* [...cut, ...refused], moved out of `pickSays` */ }

// board.ts, notesNow: each answer with something picked ends with them
says: [...(read.cut ? ["GitHub may hold more issues of this milestone than the board shows."] : []), ...listsSay(held.repositories, milestones)]

// view/board.ts, milestoneGroups: the picked milestone's repository keeps its group while it is picked
return repositories.filter(({ id, hidden }) => !hidden || id === picked?.repoId).flatMap(/* as today; a hidden one lists the picked entry alone */);
```

Where the repository was removed, the pick has nothing left to stand on, so `redrawBoard` sets `picked` to null.

```aicd
verdict: fixed da0fe1c29
answer: What a list lacks is said whether or not a milestone is picked, after the sentence on the milestone. A picked milestone whose repository was hidden keeps its entry, alone under that repository. One whose repository was removed from Owlery is let go, and the board says what it says with none picked. Five breaks were red: the sentence while one is picked, a sentence of a hidden repository, the hidden entry, a hidden repository's other milestones, and the letting go. `docs/design.md` and its twin say all of it, and that the sentences are of the repositories the sidebar shows (`fd1670513`). Cases that drive another program: `apps/desktop/test/board.test.ts` "says why a repository's milestones could not be read while": its reads stand on the refusal in the page and on its going, shown reached by the two `until`; `apps/desktop/test/board.test.ts` "keeps the milestone picked while its repository is hidden": its reads stand on the ask for the added repository and on no lane left, shown reached by the two `until`; none in `apps/desktop/test/view-board.test.ts`: units in the case's own process
```

### 8. Lines of issues go from an open board as its release begins to close

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/board.ts:86-90`, `apps/desktop/src/renderer/board.ts:303-308`, `apps/desktop/src/renderer/board.ts:364-367`, `apps/desktop/test/board.test.ts`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probe D
```

Why it matters: the board draws the newer of its own read and the one the lists carry. The lists carry one only while the release is `open`. Once it turns to `closing`, the board falls back to its own older read. In the probe, an issue that had come in with the lists lost its line at that moment, though it still stood in the milestone. A work item made from such an issue can lose its lane in the same way, where it is not a member of the release. That is when a person watches the board most.

```ts
// board.ts, in `draw` and in `askPaths`: the board keeps the newest read it has drawn. A pick clears it, as today.
const read = picked === null ? null : newestReading(reading, picked, held.releases);
reading = read;
```

```aicd
verdict: fixed da0fe1c29
answer: The board keeps the newest reading it came by, its own or the lists', so the issues stand as the release turns from open to closing and to closed. An own answer read before the one the lists brought no longer replaces it. The first break was red at once. The second, taking every own answer, survived the first run, since the case gave the older answer while the lists still carried the newer. The case now gives it after the release closed (`824d45081`) and was red on that break. Cases that drive another program: `apps/desktop/test/board.test.ts` "keeps the issues it read with the lists": each read stands on the release's lane in the state handed over, shown reached by the `until`, and the last on the older answer handed in by the case, after `FRAMES_PAST`
```

### 9. The arrow keys do nothing on a lane that holds no button, and keep the lane from scrolling

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/board.ts:493-508`, `apps/desktop/test/board.test.ts`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probe C2
```

Why it matters: the steps of an archived lane, and of the release's before its pull request opens, hold no button. Chromium then makes the scrolled box itself a stop of Tab. `onKey` calls `preventDefault` before it looks whether another control follows, so an arrow moves neither the keyboard nor the box. In a window 900 px wide, an archived lane showed 405 of 1256 px. The left arrow left it at 851 px. With the board's listener held off, the same key moved it to 811 px. So a person without a pointer cannot read the earlier steps of such a lane.

```ts
const to = next();
// Where no control follows, the key is the box's, which scrolls.
if (to === undefined) return;
event.preventDefault();
to.focus();
```

```aicd
verdict: fixed da0fe1c29
answer: An arrow is the board's only where a control follows, and otherwise scrolls the lane or the board. So a lane with no button is read to its first step, and Down moves the keyboard on from it. The break was red. Cases that drive another program: `apps/desktop/test/board.test.ts` "scrolls a lane that holds no button": the read of the keyboard's place stands on the key sent by the case, and the press of Down on the scrolled lane, shown reached by the `until`
```

### 10. The count leaves out a work item whose lane asks for the person

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/board.ts:259-263`, `apps/desktop/test/view-board.test.ts:85-92`, `docs/design.md:503`, `docs/design.ko.md:503`
evidence: executed `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_view.test.ts`, probe H
```

Why it matters: a lapsed inspection draws the mark of a wait for the person at the head of its lane and at the end of its steps. The count reads the state `waiting` alone. In the orchestrator's look, the board said "2 work items" over a lane with that mark. In the probe, one waiting and one lapsed work item gave "2 work items, 1 needs you". The inbox counts the two apart, as "1 needs you, 1 inspection lapsed" (`view/line.ts:138`), and the board can say the same.

```ts
const each = (["waiting", "lapsed"] as const).map((state) => ({ state, count: works.filter((lane) => lane.state === state).length }));
return [counted(works.length, "work item", "work items"), ...each.filter(({ count }) => count > 0).map(({ state, count }) => stateCounted(state, count))].join(", ");
```

`docs/design.md:503` then gives the count as "3 work items, 1 needs you, 1 inspection lapsed".

```aicd
verdict: fixed da0fe1c29
answer: The count goes by the lane's mark: the two states with the mark of a wait for the person are counted, each in the inbox's words, "5 work items, 1 needs you, 1 inspection lapsed". The break, `waiting` alone, was red. A release's or a pull request's mark is no work item's and is not counted. Cases that drive another program: none in `apps/desktop/test/view-board.test.ts`: units in the case's own process
```

### 11. Three ways the board follows the lists and the daemon's end are held by no case

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/board.ts:385`, `apps/desktop/src/renderer/board.ts:458`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts:227`, `apps/desktop/test/board.test.ts`, `apps/desktop/test/daemon-work-path.test.ts`
evidence: executed `agentic mutate`, the two runs of *Probes*
```

Why it matters: each of these breaks left the cases that should see it green.

- A refused path that is asked again once what holds the work item changes (`board.ts:385`). Without it, a lane keeps "could not be read" until the board is opened again. S27 promises that a lane follows its work item's state.
- A repository added while the board stands open, whose milestones are then listed (`board.ts:458`).
- The daemon's end, after which the queue starts no further read (`isClosed` in the wiring). `test/daemon-board.test.ts` holds this in `BoardSubject` with a stand-in, and no case holds what the daemon hands it.

```ts
// test/board.test.ts
it("asks again for a path that was refused once what held its work item has ended (S27)", …);
it("lists the milestones of a repository added while the board is open (H7)", …);
// test/daemon-work-path.test.ts, with a daemon that runs
it("starts no board's read that still waits once the daemon closes (S34)", …);
```

```aicd
verdict: fixed 5d2224e04
answer: Each of the three has its case (the first two in `da0fe1c29`), red on its break: a refused path asked again once what held its work item changed, the milestones of an added repository asked for, and no read begun once the daemon closes. The third guard, `isClosed`, was no second hold: the daemon's close ends every window's socket in the same run of code that marks it closed, and the turn passes over an ended socket. So it is gone with its case, and the new case drives the daemon itself, red with the socket's check taken out (3 reads begun, not 2). `phase-6.md` still quotes a break of the removed line. Cases that drive another program: `apps/desktop/test/board.test.ts` "asks again for a path that was refused": each refusal and each count stands on the ask held back, shown reached by `keptBack(1)`, and the second change of the lists on the refusal in the lane, by the `until`; `apps/desktop/test/daemon-work-path.test.ts` "begins no board's read": the close stands on two reads at their git, shown reached by the `until`, and the last count on half a second after the close ended; none in `apps/desktop/test/daemon-board.test.ts`: units in the case's own process, one case removed
location: `apps/desktop/src/daemon/daemon-board.ts`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, `apps/desktop/test/daemon-board.test.ts`, `apps/desktop/test/daemon-work-path.test.ts`, `apps/desktop/test/board.test.ts`
```

## Confirmations

```aicd
confirms: round-24#1
```
This line stands here because the record was round 23 of this branch until the base brought round 24, and round 26 read the close: its *Confirmations* say what holds.

What matched: the board does what #1005's last item asks, one lane for each work item of the milestone picked, in the order of the issues, drawn again as the lists change. `test/board.test.ts` holds it through the built window, and the orchestrator's look saw it on a real milestone. Of #1004, the arrows between lanes, the counts of waiting work and the rings are phases 7 and 8, so this phase does not finish it.

What matched: the queue cannot stop for good. In the window, each answer and each refusal frees its place (`board.ts#tookPath`, `#tookList`), and an ask the board let go still counts until it is answered. In the daemon, `readPath` catches every failure and settles, a closed socket is passed over, and each call of git and of `gh` under it ends at its own limit.

What matched: the "Inspection lapsed" mark is right. `docs/design.md` gives a lapsed inspection the mark of a wait in the work item's line, in the approval line and, since this phase, in the strip. The board takes the strip's node, and its lane's head takes the line's mark.

What matched: `connection.ts` holds the code `renderer.ts` held, but for the handler it now takes as a parameter. The calls to GitHub and the memory are as `docs/architecture.md` *Memory design* and `apps/desktop/measurements/board.md` state them: one call for each repository shown and one for the milestone at an opening, one at a pick, and no path kept in the daemon after its answer.

What matched: a cut title can be read whole with the pointer, since each title carries its words as a tooltip (`board.ts:120`), and a screen reader reads them whole. With the keyboard alone it cannot be seen whole. The sidebar cuts its titles too, and `docs/design.md` asks no more of a cut title than the "…". This is no finding. That every title takes 30% of the width, also where its lane holds only "No work item yet", is what `docs/design.md:504` states, and it keeps the steps of all lanes in one column.

What matched: a press on "Board" before the daemon answered does nothing (`renderer.ts:224`), and the answer then opens the summary or the inbox. That guard and that opening stand at `5699eac5a` too and hold for every item of the sidebar. So it is no finding of this phase.

The line of `case-candidates.mjs`, `unreached export apps/desktop/test/screenshots.ts:13 VIEWS`, stands: the phase added the member `board` to a list that was exported before, and the screenshot run and `test/screenshot-command.test.ts` read it.

Against `c518662c3`, a trial merge conflicts in `gaps.md` and in the row of the work item's path in both editions of `docs/design.md`. There, both sides are to be kept: this branch's words on the lapsed mark, and that branch's on the phases and on what holds still. `path-strip.ts`, `protocol.ts` and the daemon's wiring join by themselves. That branch gave `PathStrip.show` other parameters and took out `drawAround`, and phase 6 calls neither. The cases of the board and of the strip pass on the merge.

Cases that drive another program:

- `apps/desktop/test/board.test.ts`, every case: each press and key stands on the lanes drawn and at rest, shown reached by `openLanes`. The reads under way stand on answers the stand-in keeps back, shown reached by `keptBack` and `answerKept`. Each read of a view stands on that view in front, shown reached by `viewOf`.
- `apps/desktop/test/daemon-board.test.ts` "reads 30 lanes": the count of the reads at once stands on the reads held, shown reached by its `until`.
- `apps/desktop/test/daemon-release-milestones.test.ts` and `apps/desktop/test/daemon-work-path.test.ts`: each read stands on the answer with its request's number.
- `apps/desktop/test/screenshots-board.ts`: the shot stands on the lanes and the menu's entries, shown reached by its `until`.
- none in `apps/desktop/test/view-board.test.ts` and `apps/desktop/test/answers.test.ts`: calls in the case's own process; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots-path.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: the list of views and the scene's records; `apps/desktop/test/fixtures/sample-gh/gh`: the stand-in's answers.

One subject: `apps/desktop/src/renderer/index.html`, 54 lines longer, is still the window's one page with its style, and the lines are the board's.

One subject: `apps/desktop/test/screenshots-views.ts`, 1 line longer, still holds the views of the screenshot run.

## Nits

| What differs | Location |
|---|---|
| H7 says the board lists the milestones of the repositories Owlery keeps. The build leaves out the hidden ones, as `docs/product.md` and the phase record say | `frame/design.md:212` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop`, labelled `unverified`, which is honest | `gaps.md` row 8 | the broad run |
| The look at the board in a started app. The orchestrator took it during this round and has the row to close | `gaps.md` row 9 | the orchestrator |
| The shots of the view `board` in each theme | `gaps.md` row 10 | the orchestrator, before the preflight |
| The type check of the merge with `c518662c3`, which this round read and did not run | the merge of the base | the broad run after that merge |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_view.test.ts test/test_tmp_board.test.ts`, probes A to H | exit 0; what each printed stands in findings 1, 3, 5 to 8 and 10 |
| `node scripts/test-in-electron.mjs --reporter=verbose test/test_tmp_board.test.ts`, probe C2, in a window 900 px wide | exit 0; an archived lane at 851 of 1256 px stayed at the left arrow, and went to 811 with the board's listener held off; the release's lane stayed at 65 and went to 25 |
| `agentic mutate src/renderer/board.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/board.test.ts'`, the watch on the screen's width taken out | red: "keeps the step under the pointer, the one with the keyboard and the place a lane was scrolled back to…" |
| The same, `scroll.back(stood)` taken out | no case failed (finding 5) |
| The same, `asksAgain` taken out of `askPath` | no case failed (finding 11) |
| The same, the repository added to an open board not listed | no case failed (finding 11) |
| The same, the menu drawn again while it is open | no verdict: ended at 300 s, part of it spent waiting for the machine |
| `agentic mutate src/renderer/renderer.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/release-dialog.test.ts'`, `milestones` handed to the board alone | red: "labels the field of the number as the number the release is planned to take…" |
| `agentic mutate src/daemon/daemon-wiring-work-items.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-board.test.ts test/daemon-work-path.test.ts'`, `isClosed` always false | no case failed (finding 11) |
| The same, `readPath` answering nothing | red: "answers a `readPath` with the steps the committed records of the head give…" |
| `node apps/desktop/scripts/case-candidates.mjs --new 5699eac5a` | exit 0, one line, judged above |
| `node scripts/file-sizes-notice.mjs --grew 5699eac5a` | exit 0, two lines, judged above |
| `git merge --no-commit c518662c3` in a clone | three files conflict: `gaps.md`, `docs/design.md` and `docs/design.ko.md` |
| `node scripts/test-in-electron.mjs test/board.test.ts test/path-strip.test.ts test/view-board.test.ts test/daemon-board.test.ts` on that merge | exit 0, 56 passed |
