# Review round 4: 1798039754-a-redrawn-list-keeps-the-keyboard

```aicd
target: 0d8a61007, fixes b9d2749e5..0d8a61007
```

The round holds the three sentences the inspection withheld on against the code, and reads the rest of the changelog and each file header this work wrote for a sentence of the same kind. No finding is the third of its chain.

## Findings

### 1. The changelog says that a file's new text has the keyboard, with no condition on where the keyboard was

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/changelog.md:7`
evidence: read `apps/desktop/src/renderer/files-view.ts:265`, `docs/architecture.md:784`
```

Why it matters: "Where you have no unsaved edit in it, the new text has the keyboard" reads as if a commit moved the keyboard into the open file from wherever it was. `files-view.ts` gives the new text the keyboard only where the old text had it, and the policy document says so. The release note is made from this sentence.

The item becomes:

```markdown
- **A file you can edit keeps your cursor when a commit changes it.** Where you were in its text with no unsaved edit in it, the new text has the keyboard, with the cursor on the line of the same number, or on the last line where the file became shorter. "Open in editor" keeps the keyboard too.
```

```aicd
verdict: fixed 33a72a452
answer: the round's wording was pasted as it stands
```

### 2. Four sentences of the opening of `keyboard-place.test.ts` do not hold of every case

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/keyboard-place.test.ts:4`
evidence: read `apps/desktop/test/keyboard-place.test.ts:3`, `apps/desktop/test/keyboard-place.test.ts:286`, `apps/desktop/test/keyboard-place.test.ts:397`, `apps/desktop/test/keyboard-place.test.ts:436`, `apps/desktop/test/keyboard-place.test.ts:485`
```

Why it matters: the first sentence is the inspection's own wording, and one case still differs from it.

- "has the window draw the control's place again": the case of K5 puts the keyboard in the search field, which stands outside the place it draws.
- "so the summary lists each": the sentence before it counts the archived work item too, and the summary does not list that one. Its case waits for two lines after one of the three was archived.
- "Two cases commit on the branch of the first work item, whose view they open: … and a file they then change while it is open": one case opens the view and commits all of these. The next one opens the file from that view and changes it.
- "the later ones archive work items through a second client": the last two archive. Two cases before them have that client change the default account.

The opening, from its second sentence to its end:

```ts
// #1855), on the real path but for GitHub itself. A case puts the keyboard on
// a control, has the window draw a place again, as by the sidebar's refresh, a
// commit or a second client of the daemon, and reads where the keyboard is
// then.
// The app starts with two repositories in the run folder's
// `repositories.json`, the second hidden from the sidebar. The first holds
// three work items whose chain stopped and an archived one, and its clone's
// shared git folder keeps the records of two failed gate runs, so the inbox
// holds a failing case. The daemon's `gh` is a stand-in that answers the
// reads of the drafts and of the runs at the tags with files of the case's,
// and the program `OWLERY_OPENER` names notes each address the window opens.
// The look of the run folder holds no work item, so the summary lists each
// one that is not archived.
// The case of the view commits on the branch of the first work item, whose
// view it opens: the records of a chain that cleared it, an issue and a file.
// The case after it opens that file in the Files tab and commits changes of
// it. The Accounts dialog lists an account of the run folder's `accounts.json`
// beside the system's.
// The cases share one app and run in the order they stand in. The later ones
// change the default account, and the last two archive work items, through a
// second client of the daemon, which leaves the keyboard of the window where
// it is.
```

```aicd
verdict: fixed 33a72a452
answer: the round's wording was pasted as it stands
```

### 3. The openings of three modules say where the keyboard goes with no word of the case that differs

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/keyboard.ts:3`
evidence: read `apps/desktop/src/renderer/keyboard.ts:3`, `apps/desktop/src/renderer/release-dialog.ts:29`, `apps/desktop/src/renderer/settle.ts:12`
```

Why it matters: each is of the kind the inspection withheld on.

- `keyboard.ts` says that a person's next Enter or F10 did not reach the control they had chosen. The places *Removes* in `frame/design.md` lists gave the keyboard back before this work.
- `release-dialog.ts` says that a draw keeps the keyboard on the control it was on. A control that is gone or off after the draw does not have it, as "Continue" once its press was sent.
- `settle.ts` says that the keyboard keeps its place. "Close" takes it where the row's press went, as the comment on `showSettle` says.

In `keyboard.ts`, the first sentences, up to "`keepKeyboard` runs a draw":

```ts
// The keyboard over a draw. A draw puts new elements in place of the ones
// that stand, and Chromium sends the keys to the page once the element that
// had them is gone, so where nothing gave the keyboard back, a person's next
// Enter or F10 did not reach the control they had chosen (#1538, #1855).
```

In `release-dialog.ts`, the sentence on the draw:

```ts
// draws nothing for it. A draw keeps the keyboard on the control or in the
// field it was on, where that still stands and is not off (./keyboard). What
// it says and sends is ./view/release's and
```

In `settle.ts`, the last sentence:

```ts
// press of a row keeps its click. The keyboard goes back to a row's press
// through ./keyboard, and to "Close" where that press went or is off.
```

```aicd
verdict: fixed 33a72a452
answer: the round's wording was pasted as it stands
```

## Confirmations

What matched: whether the two sentences of the changelog the inspection named now hold. In the inbox and the history, a button that is gone leaves the keyboard on the page, and Enter there opens the selected line (`apps/desktop/src/renderer/renderer.ts:269`). The first paragraph says "in most places", which leaves room for the places *Removes* lists, and "the line the list had selected" is true of F10 on the archived screen too. The third sentence is finding 2's first item.

What matched: whether the rest of the changelog holds. The exceptions to "no other button takes its place" follow in the same item. The item on "Open a release" speaks of the answers the dialog waits for and gives the ten seconds.

What matched: whether the other openings this work wrote hold. Those of `built-app-presses.ts` and `draft-releases-view.test.ts` were read against their files.

What matched: whether what worked before still works. The range changes a comment and records alone, so it touches no seam and owes no break.

One subject: `apps/desktop/test/work-item-form.test.ts` did not change since round 2 and still holds the cases of the form "New work item" and of the setup it starts, in 817 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line on `freshFile`, which stands for the reason round 1 gave.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root .` | exit 0 |
