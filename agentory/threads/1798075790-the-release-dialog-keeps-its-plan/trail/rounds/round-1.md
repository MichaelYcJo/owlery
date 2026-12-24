# Review round 1: 1798075790-the-release-dialog-keeps-its-plan

```aicd
target: 9bc6e4e37 against release/next
```

## Findings

### 1. The pull request's text says three things of the plan and of "Hand over" that the code does not do

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798075790-the-release-dialog-keeps-its-plan/pr.md`
evidence: read `apps/desktop/src/daemon/daemon-releases.ts:204`, `apps/desktop/src/daemon/release-opening.ts:101`, `apps/desktop/src/renderer/view/release.ts:516`, `apps/desktop/src/renderer/release-dialog.ts:346`, `apps/desktop/test/release-dialog.test.ts:208`; executed `git grep -n -i 'calls to GitHub\|again at the press\|again when\|the press reads the remote' -- agentory/threads/1798075790-the-release-dialog-keeps-its-plan`
```

Why it matters: this text becomes the pull request's body, and a person who merges it or looks for the cause later reads it as what the code does. Each of these sentences is false or names the wrong press.

- **"while another release of the repository was closing ... Each new plan cost its calls to GitHub."** In that situation a plan costs no call to GitHub. While a release holds the integration branch, `daemon-releases.ts#planRelease` refuses the plan of any other version (`holder !== null && held === undefined`) before it reads the remote or calls `gh`. The comment of the case in `apps/desktop/test/release-dialog.test.ts` says so too. The calls were spent where the version typed is that of the open release itself, where the release that is read holds no integration branch, or where it belongs to another repository, since the dialog compares the releases of every repository. The drop also came with the next lists after a read and not at the read, and an open release's close is read by the same timer as a closing one's.
- **"A plan that is older than the repository does no harm, since the daemon reads the remote and GitHub again when "Hand over" is pressed."** The plan of the typed version belongs to "Open the release" and to "Continue with this setup". "Hand over" sends the setup of another plan, asked once at an opening (`release-dialog.ts#askSetup`). "Does no harm" is also too wide. Where the plan shown is a refusal, `view/release.ts#openingOf` answers the press with that refusal and sends nothing, so the daemon reads nothing again until the plan is asked again.
- **"a test now fails where it is not."** The case is unchanged by this work. It waits until no "Hand over" is enabled, which fails with the button left on whether the removed guard stands or not.

The search named above is on the words of the fact, so it is a sample. Beside `pr.md` it prints *Scope* *Out* of `frame/design.md` and the first row of *Alternatives considered* in `frame/plan.md`, which the nits below take. `changelog.md` states the timing correctly and needs no change.

The text below replaces the first three paragraphs of `pr.md`, but for the two sentences that name the issues, which stay at the start of the first. The last two paragraphs stay as they are.

```markdown
In the dialog "Open a release", the plan of a version a person typed went out of sight and was asked again though no release had moved. The daemon reads the close of each open or closing release about every two minutes and notes the time of the read. The dialog took every change it did not know for a move of the release, so it dropped the plan at the next lists it received after such a read. Where the daemon did not refuse the plan at once, each new one cost its calls to GitHub.

The dialog now names what moves a plan: which release it is, its version, its state, the commit it was cut from, its milestone's number and title, a stop, and its close's pull request, merge commit and tag. A plan is asked again where one of them changed. The time of a read, the sentence on what a close waits for, and a field a later version adds drop no plan. A plan can still be older than the remote or GitHub, as it could before. The daemon reads both again when "Open the release" or "Continue with this setup" is pressed, so an old plan opens nothing on its own word. Where the plan shown is a refusal, the press repeats it until the version is typed again or a release moves.

A second guard against two hand-overs at once is gone, since no press reached it. The button is drawn off at the press, and the test that already stood fails where it is not.
```

```aicd
verdict: fixed f66bcd0ca
answer: The round's texts stand in pr.md and in the header of the module, and both nits are taken in the frame.
```

### 2. The header of the module that says what the dialog says does not name what moves a plan

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/release.ts:14`
evidence: read `apps/desktop/src/renderer/view/release.ts:1`, `apps/desktop/src/renderer/view/release.ts:92`, `apps/desktop/test/view-release.test.ts:1`
```

Why it matters: the header lists, issue by issue, what the module gives the dialog, and an agent reads it to learn where a rule of the dialog stands. It ends at #1699 and does not name `releaseMoves`, which now alone decides which change of a release drops the plan. The header of `apps/desktop/test/view-release.test.ts` was given the same item. A later field that moves a plan has to be named in this function, so the reader who adds one has to find it.

```ts
// press, and the message of the press of "Take this number". Of #1928
// (`frame/design.md` S1 to S5), it also names which fields of the releases
// move a plan, so the dialog drops the plan it holds and asks it again. Like
// every module of this folder, it draws nothing.
```

```aicd
verdict: fixed f66bcd0ca
answer: The round's texts stand in pr.md and in the header of the module, and both nits are taken in the frame.
```

## Confirmations

What matched: whether the change does what the issues ask. For #1928, `apps/desktop/src/renderer/view/release.ts:108` leaves out `close.readAt`, and every state a close can move the remote or GitHub to is compared. For #1778, each `ul` and `ol` of a dialog that scrolls ends its rows 16px early, by `apps/desktop/src/renderer/index.html:977`. The views of the screenshot run are the orchestrator's.

What matched: whether a real move of a release can leave a stale plan. Each field left out was read against the code that writes it.

- `daemon-releases.ts#planRelease` reads of a release only its repository's id, `version`, `state` and `branch`. The refusal it gives while a release holds the integration branch names `version`, `state` and `branch` (`release-opening.ts#heldRefusal`). `releases.ts` writes the repository's id and the branch at the opening alone, and no other method of the store changes them.
- `close.says`, `holdsSince`, `liftedBy` and `readAt` are written by `daemon-release-close.ts#keep`. A write of them that stands for a change of the remote or GitHub comes with `pullRequest`, `mergeCommit`, `tagged` or `state`. The exceptions are the merge of the settle into the release branch and a release's pull request closed with no merge. Neither changes what a plan says, since the branch and the release's hold on it stand.
- `issues`, `answers`, `request`, `order`, `proposal` and `openedAt` reach no line of a plan. `numberTaken` reaches one only through `version` and the milestone's title, which are compared.
- `repo` turns null where the repository is no longer kept. The dialog of that repository then closes, and the plan of another repository does not read it.

What a person can still see is a plan older than a change made outside Owlery, as at the base. The press that opens a release reads the remote and GitHub again. Finding 1 names the one plan the press does not read again, a refusal.

What matched: whether "Hand over" can be sent twice. The press sends and draws in one call with nothing awaited between, and the draw replaces each "Hand over" with one that is off. A key held down on the button, sent to the built app as three key-downs, sent one `takeOnIssues` and left the keyboard on the page's body. The dialog closed and opened again during a wait forgets the wait, as it did with the guard, and `daemon-releases.ts#takeOnIssues` then takes the second press in its turn and refuses an issue a work item was made from.

What matched: whether the inset breaks a list. A list inside a release's row does not scroll itself, so its rows take no second inset. No row of a dialog's list is sticky, and no rule of a single list sets a row's margin. The two lists the keyboard moves in, of the "New work item" form's issues and of the conversations, take the inset as the others do, and their hover ground, selected ground and line end with the row, which leaves the bar's strip free. No height about the point where the list starts to scroll changed back and forth. Two states can stand at one height: rows that wrap onto more lines with the inset keep a list scrolling where they would fit without it, about 18px of height in the probe, until the list is drawn at rest without a scroll. The list and its rows stay whole in both. At an opening the inset stands from the third frame read.

What matched: whether the tests protect the change. The seams are the comparison in `showRelease`, the button drawn off and the style rule. The build's mutation runs in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` break each of them and name the case that failed, and the cases hold those breaks as read. This round broke none again.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page with its style sheet, and the five lines added are a rule of its dialogs' lists beside the other rules of dialogs.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is owed a judgment by it.

## Nits

| What differs | Location |
|---|---|
| "The daemon reads GitHub and the remote again at the press" does not hold where the plan shown is a refusal: `apps/desktop/src/renderer/view/release.ts#openingOf` answers the press with it and sends nothing | `agentory/threads/1798075790-the-release-dialog-keeps-its-plan/frame/design.md` *Scope* |
| "the press reads the remote and GitHub again", with the same exception | `agentory/threads/1798075790-the-release-dialog-keeps-its-plan/frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| How the rows and the bar look in both appearances in the views `release`, `release-number`, `release-number-kept` and `accounts-adding` (S7) | `agentory/threads/1798075790-the-release-dialog-keeps-its-plan/gaps.md` *Not verified* | the orchestrator, who takes the screenshot run beside this round |
| How the inset looks on a Mac set to show scroll bars at all times, where it stands beside the bar's own room | `apps/desktop/src/renderer/index.html:979` | the owner, or a Mac so set |
| The daemon's own timed read on the real path, which the build took once by a probe of about two minutes; this round read the code and did not wait for it again | `agentory/threads/1798075790-the-release-dialog-keeps-its-plan/trail/phases/phase-1.md` | the orchestrator, where it wants a second run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_1928.test.ts`, a copy of `test/release-dialog.test.ts` that sends three key-downs of Enter at once to "Hand over" of #9 in place of the page's click, and counts the `takeOnIssues` the window sends | one message, for #9; the keyboard on the body, the dialog open; every case of the copy passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_foot.test.ts`: every dialog opened with its hidden parts shown, listing what scrolls | besides two text areas, only `ul` and `ol` scroll: the lists of the new work item's issues, the accounts, the usage hold, the hidden repositories, the archive's folders, the removal, the records dialog's two, the release dialog's three and the conversations |
| The same file: two rows with wrapping words and nested rows with "Hand over" in the release dialog's list, at each height from 387 to 467px, eight frames each | from 447px up no inset and no scroll, below it an inset of 16px and a scroll; no height changed between the two states; the nested rows' inset stayed 0px. The rows stand 429px high without the inset and 447px with it |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` on the committed tree | names the round record, the gate record and the inspection as missing, and nothing else |
| `node scripts/documents-check.mjs` | passed |
