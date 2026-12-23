# Design: a cleared inspection whose check failed says so on every surface

The tree as read at `8d525a3ee`.

In this design the two answers *stand apart* where H1 holds: the daemon reads a work item's inspection cleared, and GitHub's check `inspection` failed at the same commit, the head of its open pull request. A *surface* is a place of the window, a notification or a pane's text that says something of the inspection or offers the merge.

## Scope

Part of what issue #1542 reports does not stand in the tree. Where the two answers stand apart, the line already waits for the person and says "Check failed: inspection", and one notification says the same (`frame/grounding.md` *Facts*, F1). What stands is that neither says that Owlery reads the inspection cleared, that the line names another check where one failed before `inspection` in GitHub's list, and that every other surface of *The surfaces and their words* says "Cleared" or offers "Merge" with no word of the check.

In:

1. **The one judgment of whether the two answers stand apart** (H1). It stays in `apps/desktop/src/renderer/view/inspection-apart.ts`, the module #1387 made for it, with the words of H2, and each surface of items 2 to 5 reads it there. It takes one condition more than today: the pull request's list of checks reads that run failed, and not as waiting for a rerun.
2. **The line and the notification** (W1, W2; S1 to S6), in `apps/desktop/src/renderer/view/line.ts` and `apps/desktop/src/renderer/view/notifications.ts`.
3. **The inspection's place and the words beside it, and the approval line** (W3 to W7; S7 to S9), in the preview, on a line, on the summary, at the inspection sheet's head and in the inspector's place of `apps/desktop/src/renderer/view/approval-line.ts`.
4. **The summary's sentences, counts and order** (W8, W9; S10), in `apps/desktop/src/renderer/view/summary.ts`.
5. **The merge button's sentence** (W10; S11 to S14), in `apps/desktop/src/renderer/view/merge-pull-request.ts`. The press stays offered. `frame/plan.md` *Alternatives considered* says why, and `frame/questions.md` Q1 puts the other answer to the owner.
6. **The documents**, both editions, by `## Rule changes`.
7. **Two views of the screenshot run**, `inspection-apart` and `inspection-apart-line`, in `apps/desktop/test/screenshots-check.ts`, with the stand-in for `gh` (`apps/desktop/test/fixtures/sample-gh/gh`) answering for them. *The screenshot views* says what a person sees in each.

Out:

1. **What makes the two programs answer apart, and the other direction**, a check that passed where the daemon reads the inspection lapsed or none. #1543 holds both.
2. **The daemon's store and the protocol.** The daemon already sends every fact H1 and H2 read (F2). `apps/desktop/src/shared/merge-offer.ts` keeps its answer, since the press stays offered.
3. **The order of a line's rows** (`apps/desktop/src/shared/line-state.ts`). A failed check already comes before a cleared inspection, and each row that file lists before a failed check, such as an open question, a stopped chain or a request for changes, still comes before it.
4. **An earlier failed run beside a later success.** H1 does not hold there, since the newest run passed. #1333 holds what the line says of it.
5. **The name of a check that still runs in a merge's hold.** #1482 holds it.
6. **A notification while no window runs.** #1266 holds it.

## The surfaces and their words

"Title" is the title GitHub gives the failed run, or the description of the check's commit status. `3f2a9c1` stands for the cleared commit's first seven characters.

| # | Surface | Says today where the answers stand apart | Says after this work |
|---|---|---|---|
| W1 | A line's second row, in the inbox | "Check failed: " and the first failed check of GitHub's list, `inspection` or another | `Check failed: inspection, though Owlery reads it cleared`, whichever other check failed too. The line's state stays "Needs you" |
| W2 | The notification of the failed check `inspection` | `Check failed: inspection` | `Check failed: inspection, though Owlery reads it cleared` |
| W3 | What the inspection's place says to a pointer and a screen reader: on a line, on the summary's line, in the preview, on the approval line | `Cleared at 3f2a9c1`, the mark lit | `Cleared at 3f2a9c1, but the check "inspection" failed on GitHub`. The mark stays lit, since it draws the daemon's answer |
| W4 | The words beside the mark in the preview | `Cleared at 3f2a9c1` | The words of W3 |
| W5 | The head of the inspection sheet, with its mark | `Cleared at 3f2a9c1` | The words of W3 |
| W6 | A view's foot | `Cleared at 3f2a9c1` as its head, and #1387's sentence with the title under it | Unchanged; its mark says its head's words |
| W7 | The inspector's place of the approval line, in the preview and in the view | The finished mark and "Cleared" | The mark of a wait, the note "Check failed", the words of W3 with the role's name before them, and under the places `Inspector: ` and #1387's sentence with the title |
| W8 | A change's sentence on the summary, where the inspection cleared since the look | `Cleared at 3f2a9c1 after 2 review rounds.` | The same, then `The check "inspection" failed on GitHub at the pull request's head.`, before what came back where that is said |
| W9 | The summary's counts and order | Counted as "cleared", among the first lines | Counted and ordered by its line's state, as "1 needs you". The change's field that says since when the inspection is cleared, `Change.inspectionSince`, is null there |
| W10 | The merge button of the view | "Merge", pressable, and `Merges pull request #12 into main through your gh, at the head where the inspection is cleared.` | "Merge", pressable. After that sentence stands #1387's sentence with the title, ended with a full stop where the title ends with no `.`, `?` or `!`, then GitHub's sentence and the one on requested changes as they stand today |
| W11 | The sidebar's item | The mark of a wait and no inspection's place, which it draws only where the line is cleared or lapsed | Unchanged |
| W12 | The bell, the filter, the inbox's sentence, the groups' headings, and the state at the head of the preview and of the view | Follow the line's state, "Needs you" | Unchanged |
| W13 | The row of the check `inspection` and the hold of a delegated merge, in the pull request section | "Failed", with "Show output"; `The check inspection failed on the pull request's head, so Owlery does not merge it.` | Unchanged |
| W14 | The mark "Cleared" on a commit's row, and the inspection's place before it | What the records say of that commit | Unchanged: it says what the inspector did, and not what holds now |
| W15 | The sentence of the daemon's chain at the view's foot | `The inspector cleared 3f2a9c1, after round 2.` | Unchanged: it says what that run ended with |
| W16 | A pane: the chain command's answer `cleared`, and its refusal "nothing more: the branch is cleared" | What the records at the branch's head owe | Unchanged: the command reads the records and asks no GitHub. The pane's own marks and tabs say nothing of an inspection |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The line | Given a cleared work item whose open pull request stands at the branch's head and whose checks passed, when a read finds the check `inspection` failed there, then its line waits for the person and says W1. | logic cases of `line.ts`; a built-app case |
| S2 Another check failed too | Given the two answers apart and another check that GitHub lists failed before `inspection`, then the line says W1, and each failed check has its own notification. | logic cases |
| S3 A row that comes first | Given the two answers apart and a row that `line-state.ts` lists before a failed check, such as an open question, a stopped chain, a pane that waits or works, or a request for changes, then the line says that row's words as today, and the surfaces W3 to W7 and W10 say theirs. An open question the inspector asks, or a chain's stage of the inspector that runs or failed, keeps the inspector's place, as it does today over a cleared inspection. | logic cases |
| S4 The one notification | Given a window that held the work item without this failure, when the lists bring the failed-check event of `inspection` and the two answers stand apart in them, then one notification titled with the work item's title says W2. Later lists that hold the same event raise none, whatever its title or its output reads by then. | logic cases of `notifications.ts` |
| S5 When it comes again | It comes again for each new event of the check: a later run that fails at the same head, a status posted failed again, and a failure at a new head. None is raised for an event the window finds as it connects, as for every failed check: the line says it. A work item that a later list adds with the event is told of it. A pass between two failures raises no notification of this kind. | logic cases; the event's rule is `apps/desktop/src/daemon/check-failures.ts` as it stands |
| S6 When it does not come | None is raised for a muted work item, an archived one, or the one whose view is in front of a focused window. Where the event was told before the answers stood apart, as where the daemon had not read the branch yet, it said "Check failed: inspection" and no second one follows; the line says W1 from then on. | logic cases |
| S7 The inspection's place | Given the two answers apart, then the preview's words, the sheet's head and every mark of W3 say W3's words, the marks stay lit, and the view's foot says what it says today. | logic cases; a built-app case |
| S8 The approval line | Given the two answers apart and nothing of S3 on the inspector's place, then it says W7 in the preview and in the view. | logic cases of `approval-line.ts` |
| S9 The check passes, runs again, or the head moves | Given the two answers apart, when a read finds the newest run passed, pending, neutral or skipped, the pull request merged, closed or at another head, or the inspection lapsed, then every surface says what it says today of that state. | logic cases of `inspection-apart.ts` |
| S10 The summary | Given an inspection cleared since the look and the two answers apart, then the change says W8 and is counted and ordered by W9. A work item listed for another change says the state of its line as today. | logic cases of `summary.ts` |
| S11 The merge offer | Given the two answers apart and nothing else that refuses the merge, then `mergeOffer` answers `cleared`, the button is pressable, and its sentence says W10. | a case of `apps/desktop/test/merge-offer.test.ts` for the offer, a logic case of the button's sentence, a built-app case |
| S12 A base whose rules require the check | Given S11 and GitHub reporting the merge blocked, then the sentence names the failed check first and goes on with "GitHub reports that the rules of main block the merge." A press GitHub refuses shows GitHub's reason under the button, as today. | a logic case |
| S13 The merge is refused for another reason | Given the two answers apart and a draft, a stopped pull request stage, a body that does not carry the inspection, or a named check that did not pass, then the button is disabled with that reason alone, as today. | logic cases |
| S14 The press | A press reads the branch and the pull request again and merges on the conditions it has today. A check `inspection` that failed at that read stops no press, also where the button had not said so yet. | the cases of `apps/desktop/test/daemon-merge-pull-request.test.ts` as they stand, and one that merges with the check failed |
| S15 No title | Given the two answers apart and no title read, then W7 and W10 say `The check "inspection" failed on GitHub at the pull request's head, and Owlery holds no title of that run.` | logic cases |
| S16 A run that waits for a rerun | Given a repository whose own job is named `inspection`, whose run failed because no hosted runner took a job of it, then while Owlery reads that run as still running, no surface says that the two answers stand apart, the view's foot among them, also where another check failed, but for the one state H1 names. | a logic case |
| S17 A failed read, and an older daemon | Given a read of the pull request that failed after the two answers stood apart, then the surfaces go on saying so from the read before it. Given a daemon that sends no reading of the check or no head of the branch, then every surface says what it says today. | logic cases |

## The screenshot views

Both draw the finished work item of the scene, whose inspection is cleared, while the stand-in for `gh` reads the check `inspection` failed at its pull request's head as a commit status with a title. Each is captured in Night watch's dark and light appearances, and in each other theme that draws a changed part differently, by `docs/design.md` *A pull request that changes the window carries its screenshots*. The two views' shots are committed. A view already in the run changes no words, since no other work item of the scene has the two answers apart.

| View | What a person sees |
|---|---|
| `inspection-apart` | The work item's view, scrolled so its right column shows the foot and the pull request section. The foot says "Cleared at" the commit with the check's sentence under it. The row `inspection` says "Failed". "Merge" stands pressable, and the sentence above it names the check and its title |
| `inspection-apart-line` | The inbox with that work item's line picked under "Needs you". Its second row says W1, cut to the row's width, and its inspection's mark is lit. The preview beside it says the words of W4, and its approval line shows the inspector's place with the mark of a wait, "Check failed", and the sentence with the title under the places |

## User flow

The work changes no flow a user follows: words change on surfaces that stand, and no press and no step is added or taken away.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The two answers stand apart exactly where all of these hold of a work item as the daemon sends it: its `inspection` reads `cleared`; its pull request is open; its `branchHead` is the pull request's `head`; the pull request's `inspectionCheck` reads `failed`; and the run of that name and that address in the pull request's `list` reads `failed`, whatever the other checks read. A run that waits for a rerun reads `pending` there. The list is cut, with its failed checks first, so where it does not hold the run, the last check it holds reads `failed` in its place. One state stays untold: where the 50 checks the list holds all failed, a run left out of it that waits for a rerun is taken as failed. The title is the one #1387 gives it: that of the failed-check event named `inspection` at that head and at the address of `inspectionCheck`, where it holds more than white space, and none otherwise. | phase 2; every surface of W1 to W10 |
| H2 | The words of W1 to W4, W7, W8 and W10, letter for letter. The sentence with the title is the one the view's foot says today, `The check "inspection" failed on GitHub at the pull request's head: <title>`, and S15's where there is no title. | phase 2, whose views wait for them; a person |

## Rule changes

Each row names both editions, and the build writes both.

| Rule | Document |
|---|---|
| change: where the daemon and the check answer apart at an open pull request's head, every surface that says the inspection's state says so, and not the work item's view alone, but for the marks and the sentences the document names. | `docs/architecture.md`, *Records are committed to the repository*; `docs/architecture.ko.md`, *기록은 저장소에 커밋합니다* |
| add: a cleared inspection whose check `inspection` failed at the same head of an open pull request makes the line wait and raises one notification for each failure of the check that comes while a window is connected, and both say that Owlery reads the inspection cleared. | `docs/product.md`, *The inspection*, the item on the inspection on the PR; `docs/product.ko.md`, *검수* |
| change: the summary counts and orders a work item cleared since the look by its line's state where the check `inspection` failed at that head of an open pull request, and its sentence names the check. | `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule on what the summary leads with; `docs/product.ko.md`, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| add: a failed check `inspection` at a cleared head leaves "Merge" pressable, since the merge is the person's own and GitHub refuses where the base's rules require the check, and the button's sentence names the check and its title. The check line of this rule also names the test file that holds the sentence. | `docs/product.md`, *The inspection*, the rule on a person's merge from the view; `docs/product.ko.md`, *검수* |
| change: the rows of the merge button, of the inspection's place, of the approval line and of the inspection sheet say the words of W3 to W7 and W10. The inspector's place says "Cleared" only where the inspection is cleared and the two answers do not stand apart. The view's foot says the check's sentence only while Owlery reads the check as failed and not as waiting for a rerun. | `docs/design.md`, *Components and their states*; `docs/design.ko.md`, *부분과 그 상태* |
| add: the screenshot run draws the views `inspection-apart` and `inspection-apart-line`, with what each shows and how the scene makes and takes back the failed check. | `docs/design.md`, *A pull request that changes the window carries its screenshots*; `docs/design.ko.md`, *창을 바꾸는 PR은 스크린샷을 싣습니다* |

## Removes

- nothing
  why: each surface keeps its place and gains words, and no case is deleted. Cases that pin today's words of a surface whose words change are rewritten in place.

## What the daemon could do beyond the issue

- **Say whether the base's rules require the check `inspection`.** The daemon already asks GitHub for the base's rules at a merge, so the button could say before a press whether GitHub will refuse. It is outside this work, because it needs a read of the rules at each look and not at a merge alone. #1655 asks for the required check GitHub counts missing, and this belongs beside it.
- **Name the likely cause where the two answers stand apart**, and say the other direction. #1543 holds both.
- **Tell the person of a failed check while no window runs.** #1266 holds it.
- **Offer a rerun of the check in place of a way back of agent stages.** #1361 holds it.

Framed 2026-12-23 by framer, before the build.
