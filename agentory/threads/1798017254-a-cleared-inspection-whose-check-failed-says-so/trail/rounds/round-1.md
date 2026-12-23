# Review round 1: 1798017254-a-cleared-inspection-whose-check-failed-says-so

```aicd
target: d14a7a46d against release/next
```

## Findings

### 1. While the failed run of `inspection` waits for a rerun, every surface says that it failed as soon as another check failed too

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/view/inspection-apart.ts:58`, `apps/desktop/test/inspection-apart.test.ts`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_mixed.test.ts` (the first row of `## Probes`)
```

Why it matters: `inspectionApart` reads whether the run waits for a rerun from `pullRequest.checks`, which is the state of all the checks together. `apps/desktop/src/daemon/pull-request-checks.ts#checksOf` reads a waiting run as `pending` in the list, and still answers `failed` for the whole where any other check failed. So the condition holds only while no other check failed.

The probe gave the daemon's own readers a rollup with a job `inspection` that no hosted runner took, which waits for its rerun, and a job `build` of another workflow run that failed. The window then contradicts itself at one moment:

- the row of the check `inspection` reads as running, and the one notification is "Check failed: build";
- the line says "Check failed: inspection, though Owlery reads it cleared" and does not name `build`;
- the inspection's place, the view's foot, the approval line and the merge button say that `inspection` failed, and the last three that Owlery holds no title of the run. Owlery reads no title there, since a pending check makes no failed-check event.

S16 of `frame/design.md` promises that no surface says so while Owlery reads that run as still running. `docs/architecture.md` line 398 and the row "The inspection's place" of `docs/design.md`, both changed here, state the same rule and are right as they stand. H1 is what falls short: its fifth condition names `checks` alone. The case of S16 holds only a rollup with no other failure.

The snippet keeps the condition on `checks` and adds the run's own reading. The list gives that reading, since `checksOf` turns a waiting run to `pending` there and leaves `inspectionCheck` at `failed`. The list holds 50 checks at most, the failed ones first, so a waiting run can miss from it only where more than 50 checks failed or are pending. The new case is red without the change and the file passes with it (the second row of `## Probes`). The fix pass also owes H1, whose fifth condition gains "and its list does not read that run as pending", and the row of *Alternatives considered* in `frame/plan.md` that opens "H1 also asks that the pull request's checks read failed".

```ts
// apps/desktop/src/renderer/view/inspection-apart.ts, inspectionApart
  if (check?.state !== "failed" || pullRequest.checks !== "failed") return null;
  // The list reads a run that waits for a rerun as pending, also while another check's failure makes the checks together read failed.
  if (pullRequest.list.some((listed) => listed.name === INSPECTION_CHECK && listed.link === check.link && listed.state === "pending")) return null;

// its docstring: "the newest run of the check `inspection` there failed, the pull request's checks together
// read failed, and their list does not read that run as pending."

// apps/desktop/test/inspection-apart.test.ts, the list `others` of the S9, S16 and S17 case, after the job no hosted runner took
      item({ list: [BUILD, { ...FAILED, state: "pending" }], listCount: 2 }, {}, [BUILD_EVENT]),
```

```aicd
verdict: fixed cec2b3d90
answer: The condition is on the check itself, not beside the one on all the checks as the snippet keeps it. `inspectionApart` finds the newest run in the pull request's `list` by its name and its address and asks that it reads failed there, and only where the cut list does not hold the run does it read `checks` in its place. What the replaced reading of `checks` handled: a waiting run with no other failure, kept and held by "says nothing where only one answer stands" and "says what it said before on every surface"; a failed run beside checks that read failed, kept and held by the case of S1 and S2; and a waiting run that the cut list lacks while no check failed, kept and held by the last item added to "says what it said before on every surface". The round's case is planted there, and a new case holds two listed runs of the name told apart by their address and a list that lacks the run. Five mutants of the unit, the old reading among them, are red. One state stays: where 50 or more checks failed, the list can lack a waiting run and `checks` reads failed, so the surfaces say it failed, as the round's snippet would; the daemon sends nothing that tells it. H1, *Scope* item 1 and S16 of `frame/design.md`, the row of `frame/plan.md` and both editions of `docs/architecture.md` say the condition. The reads of `checks` elsewhere in `apps/desktop/src`, in the line's state and words, the delegated merge, a release's close and settle, the base's bring-up and the watch's wait, mean all the checks and stand.
location: `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/plan.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. The documents and S5 promise a notification for every failure, and a failure the window finds as it connects is told by none

```aicd
severity: must
kind: promise not shown
location: `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md:61`, `docs/product.md:114`, `docs/product.ko.md`, `apps/desktop/src/renderer/view/notifications.ts:124`, `apps/desktop/test/inspection-apart.test.ts`
evidence: read `apps/desktop/src/renderer/renderer.ts:394`, `apps/desktop/src/renderer/renderer.ts:452`; executed `git grep -n 'pullRequestNotifications(' -- apps/desktop/src`; executed `git grep -n -F 'first holds' -- apps/desktop/src/renderer apps/desktop/test docs`
```

Why it matters: S5 says that the notification "comes once more where a window starts and first holds the event, as every failed check's does". The code does the opposite. `pullRequestNotifications` has one caller, `takeLists`, which runs at an `inbox` message. The handler of `ready`, the first message a window gets, puts the daemon's work items in `held.workItems` under the comment "The states as the window finds them, so no notification". The lists before the first `inbox` therefore hold the failure already, and it is told by nothing. The same holds after a reconnect. The case of S5 calls the function with an empty `before`, which stands for a work item that a later list adds and not for a window's start, so it cannot see this.

`docs/product.md` tells a person that "One notification comes for each failure of the check", with only a muted work item and one in front excepted. A check that fails while the app is closed breaks that sentence. The behaviour is that of every failed check and #1266 holds the notification while no window runs, so the text is what changes here, and no code.

The next sentence of `docs/product.md` names one case of the plain words, "before Owlery had read the branch". The words are plain in every case where the two answers do not stand apart yet when the failure is told: also where the branch's head in Owlery's reading is not yet the pull request's head, and where the inspection there is not read cleared yet.

The search on "first holds" printed the sentence of `notifications.ts` at line 124 inside the paragraph this change amends, the one on writing at line 131, and the comments of `apps/desktop/test/view-line.test.ts:867` and `apps/desktop/test/view-line-state.test.ts:130`, which stood before and say the same of a window's start. The search is a sample of the fact's wordings. `changelog.md` states no such rule.

```text
frame/design.md, S5, in place of "It comes once more where a window starts and first holds the event, as every failed check's does.":
None is raised for an event the window finds as it connects, as for every failed check: the line says it. A work item that a later list adds with the event is told of it.

docs/product.md, in place of "One notification comes for each failure of the check and says the same words, but for a work item whose notifications are muted or whose view is in front. A failure told before Owlery had read the branch says "Check failed: inspection" and is not told again, and the line says the rest.":
While a window is connected, one notification comes for each failure of the check and says the same words, but for a work item whose notifications are muted or whose view is in front of a focused window. A failure that the window finds as it connects raises none, and the line says it. A failure told while Owlery did not yet read the inspection cleared at that head, as before it had read the branch, says "Check failed: inspection" and is not told again, and the line says the rest.

docs/product.ko.md, the same three sentences:
창이 연결되어 있는 동안에는 검사가 실패할 때마다 같은 말을 하는 알림이 하나 오고, 알림을 끈 작업과 화면이 초점을 가진 창의 앞에 있는 작업에는 오지 않습니다. 창이 연결될 때 이미 있던 실패는 알리지 않고 줄이 말합니다. Owlery가 그 head에서 검수를 아직 합격으로 읽지 않았을 때, 이를테면 브랜치를 읽기 전에 알린 실패는 "Check failed: inspection"이라고 말하고 다시 알리지 않으며, 나머지는 줄이 말합니다.

apps/desktop/src/renderer/view/notifications.ts, in place of "so is each event of a pull request the window first holds, as at its start":
so is each event of a work item that a later list adds. The lists a window finds as it connects are its first `before`, so what they hold is told by none

apps/desktop/test/inspection-apart.test.ts, the title of the S5 case, in place of "and at a window's first lists":
and for a work item a later list adds
```

```aicd
verdict: fixed cec2b3d90
answer: S5, its row of `## Rule changes`, both editions of `docs/product.md`, the docstring and the case's title say what holds, and no code changed. The docstring names the exact condition, that `before` holds no pull request of the work item, in place of the record's words for a later list alone. Its sentence on a person's writing and the comments of the two other test files said the same of a window's start and are corrected with it. Commit 1ca604a6b also corrects the older sentence of `docs/architecture.md`, "The window raises one notification for each event", in both editions. The search on "first holds" still prints line 75 of `notifications.ts`, which says that an inspection lapsed at a window's start raises none and is true, and sentences of other tests and of `docs/aicd.md` on other subjects.
location: `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-line-state.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. The changelog says that every other surface said "Cleared" with no word of the check, and the line, the notification and the check's row named it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/changelog.md:3`
evidence: read `apps/desktop/src/shared/line-state.ts:98`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/grounding.md:16`
```

Why it matters: the opening paragraph goes into the pull request's body and the release note. Before this change a pull request whose check failed already gave the line the state "Needs you" and the words "Check failed: inspection", or the name of another failed check, and one notification said the same. F1 of `frame/grounding.md` measured it, and *Scope* of `frame/design.md` opens with it. A person who reads the note learns of a defect that did not stand on those surfaces.

```markdown
Issue #1542: where Owlery read a work item's inspection cleared and GitHub's check `inspection` failed at the same commit, only the work item's view said both. The line and its notification said that a check failed and not that Owlery reads the inspection cleared, and the preview, the approval line, the inspection sheet, the summary and "Merge" said "Cleared" with no word of the check.
```

```aicd
verdict: fixed cec2b3d90
answer: The opening says what each surface said, in the record's sense and split into sentences. "Merge" is said to have named the cleared head, since its sentence was "at the head where the inspection is cleared" and never the word "Cleared".
```

### 4. The rule that every surface says both leaves out sentences that name the cleared commit alone, and the document on the shots says words the shots cut

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:398`, `docs/architecture.ko.md:398`, `docs/architecture.md:478`, `docs/architecture.ko.md:478`, `docs/design.md:689`, `docs/design.ko.md`
evidence: read `apps/desktop/src/renderer/view/pull-request-retry.ts:45`, `apps/desktop/src/shared/merge-offer.ts:39`, the six images of `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/screenshots/`; executed `git grep -n -i cleared -- apps/desktop/src/renderer apps/desktop/src/shared`
```

Why it matters: `docs/architecture.md` now says that "each surface of the window that says whether the inspection is cleared there says both", then lists what does not: a commit's row, the chain's sentence and the chain command, "none of the three". The search found two more, which the table of sixteen surfaces in the frame does not name either:

- The sentence of "Retry pull request" says that "a press runs it again at the cleared commit". It stands where the chain stopped at its pull request stage, which can have an open pull request at the branch's head whose check `inspection` failed, the state the case of S13 builds.
- The disabled "Merge" of a pull request whose body does not carry the inspection says that the body "does not carry the inspection cleared there" (`bodyStaleSays`).

Neither misleads a person, because the foot of the same view says both answers and neither button there merges. So the document takes the exception, and no code changes.

Line 478 of the same document says which surface shows the title of the check: "the work item's view shows the title". The preview's approval line shows it now as well.

`docs/design.md` says that the second row of the line in the view `inspection-apart-line` "says that the check failed though Owlery reads it cleared". In each of the four committed shots of that view the row reads "Check failed: inspection, t..." and the rest is cut. The preview beside it says both answers whole.

```text
docs/architecture.md, line 398, in place of "so none of the three names the check.":
so none of the three names the check. Nor does a sentence that says why "Merge" is refused for another reason, or what "Retry pull request" runs, which may name the cleared commit: the view's foot says both answers beside it.

docs/architecture.ko.md, line 398, after "이 셋은 검사를 말하지 않습니다.":
다른 까닭으로 "Merge"를 거절하는 문장과 "Retry pull request"가 무엇을 돌리는지 말하는 문장도 합격한 커밋을 말할 수 있지만 검사는 말하지 않습니다. 같은 화면의 아래쪽이 두 답을 말하기 때문입니다.

docs/architecture.md, line 478, in place of "and the work item's view shows the title of the check `inspection` beside the daemon's own answer where the two answer apart":
and the work item's view and the inbox's preview show the title of the check `inspection` beside the daemon's own answer where the two answer apart

docs/architecture.ko.md, line 478, in place of "작업 화면은 `inspection` 검사의 제목을":
작업 화면과 작업함의 미리 보는 칸은 `inspection` 검사의 제목을

docs/design.md, line 689, in place of "whose second row says that the check failed though Owlery reads it cleared, beside its lit mark, and the preview, whose inspector's place waits.":
whose second row opens with "Check failed: inspection" and is cut where the row's other parts leave it no room, beside its lit mark, and the preview, which says both answers whole and whose inspector's place waits.

docs/design.ko.md, in place of "줄의 둘째 행은 불이 든 검수 표식 옆에서 검사가 실패했지만 Owlery는 통과로 읽는다고 말하고, 미리보기의 검수자 자리는 기다립니다.":
줄의 둘째 행은 불이 든 검수 표식 옆에서 "Check failed: inspection"으로 시작하고, 행의 다른 부분이 자리를 남기지 않는 데서 잘립니다. 미리보기는 두 답을 온전히 말하고, 그 검수자 자리는 기다립니다.
```

```aicd
verdict: fixed cec2b3d90
answer: The exception is written wider than the record's: a sentence that says why a press is refused, since the refusal of a new inspection names the cleared head too, and what "Retry pull request" runs. The approval line of the preview shows the title only where nothing that comes before the failed check holds the inspector's place, and the sentence says so. The words on the shots are the record's. The search on "cleared" over the renderer and the shared folder printed no further sentence that stands beside a failed check. Reading every sentence the work item adds once more found others, corrected in both editions: the line "names the first that failed" (`docs/architecture.md`, commit 1ca604a6b), which this work made false where the two answers stand apart; the notification that says both only where Owlery reads the inspection cleared as it tells the failure; and the sentences of `docs/product.md` that said a check failed where Owlery may still read it as running.
location: `docs/product.md`, `docs/product.ko.md`
```

### 5. A docstring says that the check failed at the cleared commit, and it fails at the head that follows it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/inspection-words.ts:46`, `apps/desktop/test/screenshots.ts:12`
evidence: read `apps/desktop/src/shared/protocol-chain.ts:128`, `apps/desktop/src/renderer/view/inspection-apart.ts:56`; executed `git grep -n -E 'cleared commit|cleared head|its foot and above' -- apps/desktop/src/renderer/view apps/desktop/src/shared/line-state.ts apps/desktop/test`
```

Why it matters: the docstring of `inspectionShown` says "Where `apart` says that GitHub's check `inspection` failed at the cleared commit". `Inspection.commit` is the commit the verdict names, and the closing records are committed after it, so in the usual case the check ran at a later commit. The committed shots show it: the place names `b0c8216`, and the head is `610947d`. `inspectionApart` compares the branch's head and never `Inspection.commit`. A crafter who reads this sentence would compare the wrong commit, which is the trap the phase 1 record warns phase 2 of. The other comments the search printed say "a cleared head", which holds.

The comment of `VIEWS` places the check's sentence "under its foot". It stands in the foot, under the foot's head, as `docs/design.md` says and the shots show.

```text
apps/desktop/src/renderer/view/inspection-words.ts, in place of "failed at the cleared commit (`inspection-apart.ts`)":
failed at the head where the inspection holds, which may be a commit of closing records after the cleared one (`inspection-apart.ts`)

apps/desktop/test/screenshots.ts, in place of "that work item's view with the check's sentence under its foot and above "Merge"":
that work item's view with the check's sentence under the head of its foot and above "Merge"
```

```aicd
verdict: fixed cec2b3d90
answer: Both comments take the record's words. The comment of `APART_SAYS` in `screenshots-check.ts` also placed the sentence under the view's foot, and commit 1ca604a6b corrects it. The round's search still prints the sentences on the commit a verdict names and on a cleared head that the round read and found to hold, and none of them says that the check failed at the cleared commit.
location: `apps/desktop/test/screenshots-check.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. The line waits and says the check failed, one judgment in `apps/desktop/src/renderer/view/inspection-apart.ts` gives every surface its words, the merge button names the check and its title and the frame decides that it stays pressable, and the cases of S1 and S11 hold the line and the offer. The exceptions are findings 1 and 2.

What matched: whether what worked before still works. `Change.inspectionSince` is read by `summaryOrder` and `summarySentence` of `apps/desktop/src/renderer/view/summary.ts` alone, and both want the line's state here. A change's sentence and whether it differs read the value before it is made null. A failed read, a moved head, a pull request that is no longer open and a title that arrives late each go through the one function, so they reach every surface together. The sidebar draws the inspection's place only for a line that is cleared or lapsed, which a failed check rules out.

What matched: whether the tests protect the change. Each of the five conditions of H1, broken once, turns a case red (the third row of `## Probes`). The seams of the drawing are held by the breaks the phase 1 record names, which this round read and did not run again.

What matched: whether the scene takes the failed check back. The leave of each of the two views removes the file and presses the refresh, and waits on the screen in front until the check's words are gone. A leave that finds them still there fails the run, so no later view draws them.

What the shots show a person who has to act: the preview names both answers, the inspector's place waits and the title tells what to look into. On the line the part that stays in view, "Check failed: inspection", is the part that asks for the person, and the lit mark beside it gives the other answer, so the cut costs nothing a person needs. In the view the check is said twice above "Merge", and the two sentences answer two questions: why Owlery does not merge by itself, and what the person's own press merges over. Dropping either would leave one unanswered.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `unreached` for the export `VIEWS` of `apps/desktop/test/screenshots.ts`. It stands: it is the list the run captures from, which `shots` and the type `View` in the same file read, and the change adds two entries to it.

## Nits

| What differs | Location |
|---|---|
| W1 says that the words stand on a line "in the inbox and the history". The history lists the lines that finished or are cleared alone (`apps/desktop/src/renderer/view/lists.ts:100`), and this line waits, so it stands in the inbox. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md` *The surfaces and their words* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. This round ran the logic file of the change alone. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the broad run |
| The words on a real pull request whose check failed at a cleared head. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the orchestrator, before the preflight |
| Whether "Merge" stays pressable, which Q1 leaves to a person with this build as its default. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/questions.md` | a person |
| That the built-app case and the screenshot run pass. The round read both and ran neither. | `apps/desktop/test/pull-request-comments-view.test.ts`, `apps/desktop/test/screenshots-check.ts` | the broad run and the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_mixed.test.ts`, in `apps/desktop` of a clone at the target. The file gave `checksOf`, `inspectionCheckIn` and `failuresAfter` a rollup of two completed check runs of two workflow runs: `inspection`, concluded `CANCELLED` and named in `unplaced` one minute after it ended, and `build`, concluded `SUCCESS` and then `FAILURE`. It printed what each surface says of a cleared work item at that head. | With `build` passed: `checks` is `pending`, no surface names the check, the line says "Checks running". With `build` failed: `checks` is `failed`, the list reads `inspection` as `pending`, and the line, the place, the foot and the merge say that `inspection` failed. The one notification is "Check failed: build". |
| `node scripts/test-in-electron.mjs test/inspection-apart.test.ts`, in the clone, with the case of finding 1 added, once with its fix and once without | With the fix the 17 cases passed. Without it the case of S9, S16 and S17 failed and 16 passed. |
| `agentic mutate apps/desktop/src/renderer/view/inspection-apart.ts --tests "node scripts/test-in-electron.mjs test/inspection-apart.test.ts --bail 1" --cwd apps/desktop`, with one `--replace` that takes out each condition of `inspectionApart`: the inspection cleared, the pull request open, the branch's head, the check failed, the checks failed | 5 mutants, 5 red, 0 survived |
