# Review round 2: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

```iadd
target: e7b35d339, fixes 3e17970fa..e7b35d339
```

This is a verifying round. It read `trail/rounds/round-1.md` first, then issue #919 through `gh issue view 919`, then the fix diff `3e17970fa..e7b35d339` and the code it calls. It reached its view of the code before it opened the frame, the closing memo, the changelog and the phase records. `agentory/parity.json` is not declared. `<scratch>` below is this round's scratch directory, outside the repository.

From round 1 this round carried coordinates only: where the daemon's opening steps stand (`daemon-releases.ts#run`, `#step`), where the dialog draws its rows (`release-dialog.ts#showRelease`), and which test file holds which row of the frame. Every verdict below was reached again at the target.

## Findings

### 1. With the release's version still typed, the stopped release's row shows the plan read before the press pushed the branch, and "Continue" runs it at the first press

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/release-dialog.ts:84-95`, `apps/desktop/src/renderer/release-dialog.ts:240`, `apps/desktop/src/renderer/view/release.ts:92-94`, `apps/desktop/test/release-dialog.test.ts:96-100`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop`, with a line that writes the version field, the row's button and the row's text to `<scratch>/probe.json` right after the case's wait at `release-dialog.test.ts:96`; read `apps/desktop/src/renderer/release-dialog.ts:84-95`, `apps/desktop/src/renderer/release-dialog.ts:206-210`, `apps/desktop/src/renderer/release-dialog.ts:220-242`, `apps/desktop/src/renderer/view/release.ts:92-94`, `apps/desktop/src/daemon/daemon-releases.ts:268-280`
regression: round-1#1
recurs: round-1#1
```

Why it matters: a person types the version, presses "Open the release", and the opening stops at a later step. The dialog stays open with the version still typed, which is the usual path. The row of the stopped release then offers "Continue with this setup" at once. It also says what the plan read before the press says, and that plan is now false.

The probe ran the built-app case to the point where the opening stopped at the hand-over, and read the window there without typing anything. It read:

- the version field: `0.8.0`;
- the row's button: `Continue with this setup`;
- the row's text: `... Cuts release/v0.8.0 on origin from main. Makes the milestone "release: 0.8.0". Each work item then runs: ...`.

At that moment the bare remote already held `refs/heads/release/v0.8.0`, and the milestone step had passed. So the row told the person that the continue cuts the branch and makes the milestone. In fact the continue passes over both steps. A press of that button sends `continueRelease` at once, with the setup command of that earlier plan.

The cause is in two places:

- `view/release.ts:92-94` makes a row send wherever the dialog's version equals the release's and the dialog holds an answered plan of that version.
- Nothing drops that plan once a press moves the remote. `release-dialog.ts:240` lets a refused press go without touching `dialog.plan`, and the submit handler and `takeRelease` leave it too (`:206-210`, `:278`).

922106099 drops the plan only in the click handler's `else` branch (`:89-94`), and that branch runs only where the row does not send already. Its commit says "the first press of Continue showed the plan read before the opening pushed the branch, and offered to run it at once". That still happens in the path above.

The case does not reach this path. At `release-dialog.test.ts:100` it clears the version before its first press of "Continue", and with no version typed the held plan is never shown.

The fix pass went beyond the frame here. Round 1's finding asked that "Continue" show the setup it runs and send that command. The correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-15 states that "Continue" asks the version's plan first. `changelog.md` says "Its first press shows what the continue takes". a4a57d877 made the row show the dialog's held plan wherever the versions match, and did not ask the plan first. That is where the defect came from. The same holds after a press of "Continue with this setup" that stops again: the plan that press used was read before it pushed or made anything. It also holds for the form's own plan sentence under the version field, which a second press of "Open the release" reads.

The fix drops the plan, and asks it again, when the daemon refuses any press of the dialog, whether it opened or continued. A step that fails broadcasts the lists before it answers the press with its `error` (`daemon-releases.ts:277-279`). So between those two messages the row can still show the earlier plan, a window of one message. The changelog sentence and the correction row already state the behaviour this fix restores, so neither changes.

```ts
// release-dialog.ts, takeReleaseRefusal, in place of its last two lines (`presses.delete(requestId); return false;`):
  // A refused press, one that opens or one that continues, may have pushed the branch or made the milestone before the step that stopped it, so the plan read before the press no longer says what the release takes: it is dropped and asked again, and no row offers to run it meanwhile.
  if (presses.delete(requestId)) {
    dialog = { ...dialog, plan: null };
    askPlan();
    showRelease();
  }
  return false;
```

The built-app case then stops clearing the version before its first press. After the wait at `release-dialog.test.ts:96`, with `0.8.0` still typed, it waits until the row's button reads "Continue with this setup", and it expects the row to hold `planned`, the sentence that begins "Takes release/v0.8.0, which origin already holds". The press with another version typed (`:107-111`) stays as it is.

```iadd
verdict: fixed 4d715433b
answer: I fixed the whole class rather than the refusal alone. The class was built from what moves a release while the dialog holds a plan. An opening's steps move it, and they run only at a press of `openRelease` or `continueRelease`, or end with the daemon's end. So the ways the dialog can hold a plan read before the move are: (a) this dialog's "Open the release" that stops after a step; (b) this dialog's "Continue with this setup" that stops again; (c) another window's press for the same release; (d) a daemon that ended in a step, which the next daemon lists stopped; and (e) an answer asked before the move that arrives after it. The paths that read the plan are: the dialog's press (`openingOf`, which sends the plan's setup and refuses with no plan), the plan sentence under the version, a row's "Continue with this setup" (`planOf`), and a row's "Continue", which asks. For (a) to (d), `showRelease` now compares the releases the daemon keeps, as JSON, with what it last drew (`ReleaseDialog.releases`). Where they differ, it drops `dialog.plan` and asks again. This holds whichever message carried the move: an `inbox`, `ready` or the broadcast a stopped step sends before its `error`. So no refusal path needs its own drop. For (e), `askPlan` now takes the request's id when it is called rather than when its timer fires, so an answer still on its way is let go from the move on (4d715433b; the first form, 824f71f94, marked only the typed version's release). The click handler's `plan: null` from 922106099 is gone, since the drop now covers it; its `askPlan` stays for a row whose version the dialog does not hold. Not reached: a move made outside Owlery, such as a person who pushes the branch or makes the milestone on GitHub. No message reaches the window, so the plan stays as read until the next ask; the press's steps re-read the remote and hold where done. The built-app case now stops the first press at the milestone, with `0.8.0` still typed, and expects the row and the plan sentence to say "Takes release/v0.8.0, which origin already holds, as it stands. Makes the milestone …" (red against f902598a6 through `agentic red`, which received "Cuts release/v0.8.0 on origin from main."). Its continue then stops at the hand-over, and the row says "Takes the open milestone". A plan asked before that continue is held at its read of the milestones by a one-shot gate of the `gh` stand-in (`release-gh.ts#gate`, b33ce633a). The version is typed again and again from the press on, so no later ask is sent; the held answer comes after the stop, and the row never says "Makes the milestone" within a bound whose running out is the result. `agentic mutate` turned red 8 of 8 mutants of the dialog: no drop, no `plan: null`, no re-ask, a mark of the list's length, no `planRequest = requestId`, the row's ask, the `row.sends` guard and a null setup command. The mutant that takes the id at the timer again survived the case of 4d715433b and turned red under b33ce633a, on `expected true to be undefined`. 7f7aaa145 rewrites the comments of a row and the case's name that said the row shows the plan only after a press. `changelog.md` now says the row shows the plan read after the release last moved, at once where the version is typed (35525b737).
location: `apps/desktop/test/release-gh.ts`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/changelog.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: "Continue" now sends the setup command its row showed, and each work item the continue hands over runs that setup. `release-dialog.ts:88` sends `plan.setupCommand`, and `daemon-releases.ts:265` and `:335` carry it to the hand-over. The built-app case passed at the target with a committed `.worktreesetup`, and saw the setup of `issue-7` and `issue-8` run. With the hand-over's `setupCommand: opening.setupCommand` replaced by `null`, the same case failed at "the setup of the two work items" (see `## Probes`). Executed. Finding 1 above is a defect of the unit this fix made, in the row's text and the moment it sends, and not of the command it sends.

```iadd
confirms: round-1#2
```
What holds: a press for a version whose opening stopped is refused, with a sentence, where its issues, the issue that moves the version, the order, the route, the destination or who merges the release differ from what the release holds (`daemon-releases.ts:211-218`). The new case presses each of those once, and the issues in another order, and sees the refusal, one `-X POST` and no `issue` call. The A9 case continues by a second press of the same input. `words` and `setupCommand` are not compared. The first is derived from the answers that are compared. The second is the setup the press showed, which the continue runs. `daemon-releases.test.ts` passed at the target. Executed, and the class read.

```iadd
confirms: round-1#3
```
What holds: the second client sends its press only once its own messages hold the `inbox` that lists the first press's release (`daemon-releases.test.ts:328`). The daemon broadcasts that list after it took the first press and added the release (`daemon-releases.ts:229-230`). The client's `message` searches every message it has received (`daemon-run.ts`, `client`), so a list that arrives before the wait starts is found. The second press then meets either an opening under way, which it waits behind in the turn, or an open release. Both answer "Release 0.8.0 of this repository is already open in Owlery". The case passed at the target. Read and executed.

```iadd
confirms: round-1#4
```
What holds: both `to` lines on `docs/architecture.md` and `docs/architecture.ko.md` (`frame/design.md:124`, `:129`) now list the read of the milestone each picked issue stands in, and neither closes the list on the shared workflows' dialog. Read.

```iadd
confirms: round-1#5
```
What holds: the `to` lines on `docs/product.md` and `docs/product.ko.md` (`frame/design.md:144`, `:149`) link to `docs/iadd.md` *A work item's route* and its Korean edition, and no longer list the window's places. The chain check run at the end of this round printed no notice of a repeated passage at those lines. Read and executed.

What matched: the fix diff keeps what issue #919 asks. A stopped opening can still be continued from the dialog, and the continue now runs the setup the person was shown. That is the hand-over "with one batch of questions" that the first *Done when* item asks, in a repository that has a setup command. Executed through the built-app case.

What matched: what worked before still works. `view-release.test.ts` and `daemon-releases.test.ts` ran with `Tests 23 passed (23)`, and the built-app case passed. A second press with the input the release holds still continues the opening (the A9 case). Executed.

What matched: the tests hold the seam the fix diff touches. That seam is the continue's setup command passed through the daemon's hand-over. Breaking it failed the built-app case (see `## Probes`). The daemon file stayed green under that break, because its repository has no `.worktreesetup`. So the built-app file alone holds the continue's setup command. The case-quality gap in that is no finding: the built-app case does fail. Executed.

The change of 110a834c9 that is not a finding's text was judged and stands. It removed the clause that kept "Continue" disabled while the row held a plan that does not send. A plan that the daemon refused, or one still being asked, would otherwise leave the control off until the person typed another version. A press now asks the plan again (`release-dialog.ts:89-94`), which is how a person retries a plan refused for a passing reason. The change of 922106099, which drops the held plan where the first press asks one, also stands. It is too narrow, and finding 1 holds what it misses.

One subject: `apps/desktop/src/daemon/github.ts` stands at 807 lines and is not changed by the fix diff. It grew from 804 by three comment lines that name the calls of `milestones.ts`, and it still holds the person's `gh` for pull requests and the runner its siblings share.

One subject: `apps/desktop/src/renderer/index.html` is not changed by the fix diff. It grew by the markup and the styles of the dialog "Open a release", one more dialog of the one page the window draws.

One subject: `apps/desktop/src/renderer/renderer.ts` is not changed by the fix diff. It grew by the dialog's import, its handlers, its redraw and its refusal, which wire one more dialog into the window's message table.

One subject: `apps/desktop/src/renderer/shared.ts` is not changed by the fix diff. It grew by the two fields `held.releases` and `held.releasesNotice` of the state the window holds.

One subject: `apps/desktop/test/screenshots-views.ts` is not changed by the fix diff. It grew by the import and the spread of `screenshots-release.ts`, and still holds the views of the screenshot run.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed were judged. The cases the fix diff added gave no line.

- The case stands: `paired view-menus.test.ts:218 / view-menus.test.ts:229`. Each case pins its own entry's label, place, action and description, "Shared workflows…" and "Open a release…". The shared condition, a records root, holds two entries, so the cases hold two facts.
- The export stands: `unreached export screenshots.ts:12 VIEWS`. `VIEWS` was exported at the base, and that file's own functions read it. The change added the member `release` to it and made no export.

The fix pass's claims of red runs and of mutation runs (7 of 7 of the dialog, 7 of 7 of the view's rows, 8 of 8 of the comparison) were read as claims. This round reran none of them. A mutation score says the units are tested, and not that they are safe: finding 1 stands in a path no mutant of those runs reached.

## Nits

| What differs | Location |
|---|---|
| The correction row dated 2026-12-15 that corrects the `to` of the operation which opens a release says "In their place:" and gives the refusal of a press with other input and the plan that "Continue" asks first, with commit ids. The rewritten `to` at `frame/design.md:113` and `:118` holds only "one more press with the same version, issues and answers, or by the release's "Continue"". The row above it says "rewritten there", and this row does not, so a settle reader cannot tell which text the operation carries. | `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/plan.md:90` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target are `unverified`. This round ran three test files and no broad gate. The fix pass's "165 narrow files passing", "typecheck, exit 0" and slowed runs are claims this round did not rerun. | the whole diff | the orchestrator, by its broad run |
| The screenshot run of the view `release`, which the fix diff's change of `release-dialog.ts` and `view/release.ts` reaches, and the shots the work item commits. | `apps/desktop/test/screenshots-release.ts`, `gaps.md` *Not verified* | the orchestrator |
| A1 and A5 on the real path: an opening on a repository on GitHub, and its version's work item's framer and crafter. | `frame/questions.md` Q4, `gaps.md` *Not verified* | the owner, after the merge by Q4's default |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view-release.test.ts test/daemon-releases.test.ts`, in `apps/desktop` at the target | `Test Files 2 passed (2)`, `Tests 23 passed (23)`, exit 0 |
| A line added through the `Edit` tool after `release-dialog.test.ts:96` that writes the version field, the first row's button text, the row's text and the remote's `release/v0.8.0` to `<scratch>/probe.json`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop`; then the line removed | `Tests 1 passed (1)`, exit 0, `dist/` built at that run from the target's code. The probe file read version `0.8.0`, button `Continue with this setup`, a row holding "Cuts release/v0.8.0 on origin from main. Makes the milestone "release: 0.8.0".", and the remote's branch at a commit. Finding 1 |
| Break 1: the hand-over's `setupCommand: opening.setupCommand` (`daemon-releases.ts:335`) replaced by `setupCommand: null` through the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts test/release-dialog.test.ts`, then restored and `node build.mjs` run again | `Tests 1 failed \| 13 passed (14)`: `daemon-releases.test.ts` passed whole, and the built-app case failed with "timed out after 30000 ms waiting for the setup of the two work items". The seam is held by the built-app file alone |
| `git status --porcelain`, in `<root>` after each restore | printed nothing |
