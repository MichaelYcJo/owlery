# Review round 29: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: aa550c8481b5baa8eee644f825e5330aa3dbf9ff, fixes 2d13a7ae47b9279efaa3a367fa4895b549e8fd77..aa550c8481b5baa8eee644f825e5330aa3dbf9ff
```

The round answers the two findings of round 28, which `0bc781091` fixes in the documents. Both closes hold. One finding is open, and two thirds of it is round 28's own text: its sentence for `docs/product.md` forgot the checks and the merge, which its sentence for `docs/design.md` names. The changelog's new sentence has the same gap.

## Findings

### 1. `docs/product.md` and the changelog say that a press on what happens now opens the work item's view, where the checks and the merge open GitHub

```aicd
severity: must
kind: unforeseen defect
location: `docs/product.md:108`, `docs/product.ko.md:108`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:13`
evidence: read `apps/desktop/src/shared/path-live.ts:190`, `apps/desktop/src/shared/path-live.ts:199-203`, `apps/desktop/src/shared/path-live.ts:156`, `apps/desktop/src/renderer/view/board.ts:147-152`, `docs/design.md:504`
regression: round-28#2
```

Why it matters: the checks and what holds the merge are parts of what happens now, and a press on either opens the pull request on GitHub. `docs/design.md:504` says so, and `docs/product.md:108` now says that what happens now "opens the view alone", with the pull request as the one exception on GitHub. So the two documents disagree. The changelog says "what happens now to open that view", which also leaves out the wait that opens another work item's view. It is the kind of sentence the inspection withheld on.

Before the fix the sentences were silent here and said nothing false. Taking out the words on what happens now would be true again. The text below keeps them.

```markdown
docs/product.md:108: A press on a wait that names another work item by its title opens that one's view, and one on the pull request, its checks or its merge opens the pull request on GitHub.
docs/product.ko.md:108: 기다리는 다른 작업의 제목이 적힌 자리를 누르면 그 작업의 화면이 열리고, PR이나 그 검사나 머지를 누르면 GitHub에서 PR이 열립니다.
changelog.md:13, for "Press a finished step to open it in the work item's view, what happens now to open that view, or a pull request to open it on GitHub.": Press a finished step to open it in the work item's view. A press on what happens now opens that view too, but a wait that names another work item opens that one, and the pull request, its checks and its merge open on GitHub.
```

```aicd
verdict: fixed a39bdf2b0
answer: The three sentences read as the round wrote them.
```

## Confirmations

```aicd
confirms: round-28#1
```
What holds: both editions of `docs/architecture.md` give the path to the lane of a work item alone. Both editions of `docs/design.md` say that the release's title is words, that its steps stand where Owlery opened a release, and what stands where there are none or the opening is under way or stopped.

```aicd
confirms: round-28#2
```
What holds: each case the finding named is said in both editions: the four sentences over the lanes, the group, what happens now and the wait that names another work item, and the repository that comes to the sidebar while the board is in front. What the new words leave out is finding 1.

**The words beside round 28's.** What matched: a work item with no issue stands after the others (`workItemsOf`, `boardLanes`). The milestone picked keeps its entry where its repository's list could not be read (`milestoneGroups`). An added issue shows after a turn to another milestone and back, since `turnTo` lets the reading go and `pick` asks anew. The two editions say the same in each changed line, and each reads on from the sentence before it and into the one after.

**`docs/architecture.ko.md:603`.** What matched: the line is whole. Against the merge base it holds every character of the base's line and, in one place, what this part adds on the milestones and their issues. The English line, and line 398 in both editions, are the same: one addition each and nothing lost.

Cases that drive another program: none. The range changes no test file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| Each changed line of the range split into its sentences and compared with `2d13a7ae4`, and lines 398 and 603 of both editions of `docs/architecture.md` compared with the merge base by their characters | the results stand above |
