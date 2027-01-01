# Review round 28: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 2d13a7ae47b9279efaa3a367fa4895b549e8fd77, fixes 0f34bdd2db622edd88a7a12c1b257b6d086fa2b4..2d13a7ae47b9279efaa3a367fa4895b549e8fd77
```

The round reads the repair of the two sentences the inspection withheld on at `66eb44fce`, and then every sentence this part wrote in both editions of `docs/design.md`, `docs/architecture.md` and `docs/product.md` and in the changelog, against `renderer/board.ts`, `renderer/view/board.ts` and `index.html`. The repairs are right. No sentence with "only" or "alone" says less than the code holds. Five sentences give one case where the code has more, in both editions alike: two that another document contradicts, in finding 1, and three in finding 2. Every fix is words in a document. No code is wrong.

## Findings

### 1. Two sentences give every lane what one kind of lane has, and `docs/product.md` says otherwise

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:398`, `docs/architecture.ko.md:398`, `docs/design.md:504`, `docs/design.ko.md:504`
evidence: read `apps/desktop/src/renderer/view/board.ts:228-239`, `apps/desktop/src/renderer/view/board.ts:253-268`, `apps/desktop/src/renderer/board.ts:116-129`, `docs/product.md:108`; executed `git grep -c -F -e "each lane of the board" -e "보드의 줄마다" -e "The release's lane is the last" -e "릴리스의 줄은 맨 끝" -- docs apps/desktop`, which names these four files alone
```

Why it matters: these are the second kind the inspection withheld on, and `docs/product.md:108` states the other cases, so two documents disagree.

- `docs/architecture.md:398`: "each lane of the board shows that of one work item", "보드의 줄마다 작업 하나의 경로가 보이며". The lane of an issue with no work item shows no path, and the last lane shows the release's steps.
- `docs/design.md:504`: "The release's lane is the last. Its steps are "Settle", "Release pull request" and "Tag"" and "Under them stands the whole sentence of what the close waits for". Where Owlery opened no release for the milestone, or a later build keeps the release in a state this one does not know, the lane holds a sentence and no step. While the release is being opened, or where its opening stopped, the sentence under the steps says that. The row also says "The title and each step that leads somewhere are buttons", and names the archived work item alone as the one whose title is words. The release's title is words too.

```markdown
docs/architecture.md:398: The strip under the approval line shows the path, in a work item's view and in the previews of the lists, each work item's lane on the board shows that of its work item, and a pull request's body carries it as a drawing.
docs/architecture.ko.md:398: 경로는 작업 화면과 목록의 미리보기에서 승인 줄 아래에 보이고, 보드에서는 작업의 줄마다 그 작업의 경로가 보이며, PR의 본문에는 그림으로 실립니다.

docs/design.md:504, for "The release's lane is the last. Its steps are": The release's lane is the last, and its title is words. Where Owlery opened a release for the milestone, its steps are
docs/design.md:504, for "Under them stands the whole sentence of what the close waits for.": Under them stands the whole sentence of what the close waits for, or of an opening that is under way or stopped. Where the lane has no steps, as where Owlery opened no release for the milestone, a sentence stands in their place.
docs/design.ko.md:504, for "릴리스의 줄은 맨 끝입니다. 그 걸음은": 릴리스의 줄은 맨 끝이고, 제목은 글입니다. Owlery가 그 마일스톤에 릴리스를 열었으면 그 걸음은
docs/design.ko.md:504, for "걸음들 아래에는 릴리스를 닫는 일이 기다리는 것이 온전한 문장으로 섭니다.": 걸음들 아래에는 릴리스를 닫는 일이 기다리는 것이 온전한 문장으로 서고, 릴리스를 여는 중이거나 여는 일이 멈췄으면 그 말이 섭니다. Owlery가 그 마일스톤에 연 릴리스가 없을 때처럼 걸음이 없으면 그 자리에 문장이 섭니다.
```

```aicd
verdict: fixed 0bc781091
answer: The four places read as the round wrote them.
```

### 2. Three sentences leave out a case of the board that a person meets

```aicd
severity: should
kind: unforeseen defect
location: `docs/design.md:503`, `docs/design.ko.md:503`, `docs/design.md:504`, `docs/design.ko.md:504`, `docs/product.md:108`, `docs/product.ko.md:108`, `docs/architecture.md:603`, `docs/architecture.ko.md:603`
evidence: read `apps/desktop/src/renderer/board.ts:264-270`, `apps/desktop/src/renderer/view/board.ts:147-152`, `apps/desktop/src/renderer/board.ts:480-486`, `apps/desktop/src/shared/path-live.ts:156`, `apps/desktop/test/view-board.test.ts:133`, `apps/desktop/test/board.test.ts:475`; executed `git grep -c -F -e "where its issues could not be read" -e "그 이슈를 읽지 못했을 때" -e "opens the view at that step" -e "걸음은 작업 화면을 그 걸음에서" -e "A press on a step opens the work item's view at that step" -e "걸음을 누르면 그 작업의 화면이" -e "as a person opens the board" -e "사람이 보드를 열 때에는" -- docs apps/desktop`, which names the six documents alone
```

Why it matters: each sentence lists the cases, so a reader takes the list as whole.

- `docs/design.md:503`: "Before a milestone is picked, and where its issues could not be read, a sentence in `--ink-muted` stands there". `notesNow` has two more: "Asking GitHub for the issues of this milestone…" while they are first asked for, and "GitHub may hold more issues of this milestone than the board shows."
- `docs/design.md:504`: "A step opens the view at that step, a group the view alone, and the pull request opens on GitHub", and `docs/product.md:108`: "A press on a step opens the work item's view at that step, and a press on the pull request opens it on GitHub". `opensOf` opens the view alone for a node of what happens now, and for a wait that names another work item by its title the view of that one. The row on a work item's path, `docs/design.md:517`, says the second of the strip. `docs/product.md` leaves out the group too. In the same row of `docs/design.md`, "its title and its steps are words" stands of an archived work item, whose pull request is a button.
- `docs/architecture.md:603`, which lists what the daemon calls `gh` for: "to list the milestones of each repository the sidebar shows as a person opens the board". `redrawBoard` also asks for a repository that comes to the sidebar while the board is in front.

```markdown
docs/design.md:503: A sentence in `--ink-muted` stands over them before a milestone is picked, while its issues are first asked for, where they could not be read, with "Read again" after it, and where GitHub may hold more of them than the board shows.
docs/design.ko.md:503: 마일스톤을 고르기 전, 그 이슈를 처음 묻는 동안, 이슈를 읽지 못했을 때, GitHub에 보드가 보이는 것보다 이슈가 더 있을 수 있을 때는 줄들 위에 문장이 `--ink-muted`로 서고, 이슈를 읽지 못했으면 "Read again"이 뒤따릅니다.

docs/design.md:504: A step that ended opens the view at that step, and a group and what happens now open the view alone. A wait that names another work item by its title opens that one's view, and the pull request, its checks and its merge open on GitHub. An archived work item has no view, so its title and its steps are words, and only its pull request opens.
docs/design.ko.md:504: 끝난 걸음은 작업 화면을 그 걸음에서 열고, 묶음과 지금 일어나는 일은 작업 화면만 엽니다. 기다리는 다른 작업의 제목이 적힌 자리는 그 작업의 화면을 열고, PR과 그 검사와 머지는 GitHub에서 열립니다. 보관한 작업은 화면이 없으므로 제목과 걸음이 글이고, PR만 열립니다.

docs/product.md:108: A press on a step that ended opens the work item's view at that step, and one on a group of steps or on what happens now opens the view alone. A press on a wait that names another work item by its title opens that one's view, and one on the pull request opens it on GitHub.
docs/product.ko.md:108: 끝난 걸음을 누르면 그 작업의 화면이 그 걸음에서 열리고, 걸음의 묶음이나 지금 일어나는 일을 누르면 작업의 화면만 열립니다. 기다리는 다른 작업의 제목이 적힌 자리를 누르면 그 작업의 화면이 열리고, PR을 누르면 GitHub에서 열립니다.

docs/architecture.md:603: to list the milestones of each repository the sidebar shows as a person opens the board, and of one that comes to the sidebar while the board is in front,
docs/architecture.ko.md:603: 사람이 보드를 열 때에는 사이드바에 보이는 저장소마다, 보드가 앞에 있는 동안에는 사이드바에 새로 나타난 저장소의 마일스톤을 찾고,
```

```aicd
verdict: fixed 0bc781091
answer: The eight places read as the round wrote them. Of the table of sentences silent on a case, the order of a work item with no issue, the entry of a repository whose list could not be read and the changelog's press are said too, and the nit on `gaps.md` is mended.
```

## Confirmations

Round 27 left no finding, so there is no close to confirm.

**The repairs of `2d13a7ae4`.** What matched:

- `docs/architecture.ko.md:940` says that the window keeps the milestone picked and its issues, with no "only". It keeps the lists of milestones too, and the sentence no longer denies it. It now says what the English one says.
- `docs/design.md:504` and its twin: the title stands in 30% of the line's width (`index.html:891`), an archived work item and an issue have no mark of a state (`headOf`), and the line of a closed issue has the words the code gives it.
- The changelog gives "No work item yet" to an open issue alone, as `boardLanes` does.
- The new limit in `gaps.md` is true: `pickSays` says "Add a repository first." where no repository is shown, and `.lane-facts` takes no `--font-fact`. Row 7 of `frame/plan.md` points to it, and it is the last limit there.

**The sentences with "only" or "alone", each read against the code.** What matched: the board holds the paths only while it is in front (`leaveBoard`, `tookPath`); an archived work item opens its pull request alone (`opensOf`, `onGitHub`); the issues change by themselves only where Owlery opened the release and it is open (`daemon-release-milestones.ts:112`); and a group opens the view alone.

**True, and silent on a case.** These say nothing false, and no reader is led wrong by them, so none is a finding. They are here because the round was asked for every one.

| Words | What they leave out |
|---|---|
| `docs/product.md:108`, "in the order of their issues' numbers" | A work item with no issue stands after the others |
| `docs/design.md:503`, "keeps its entry in the menu once it is closed, and once its repository is hidden in the sidebar" | So does one whose repository's list could not be read |
| `docs/design.md:504`, "A lane opens at its end, where what happens now stands" | The release's lane ends in its tag, and a lane with records that did not read ends in the sentence that says so |
| `docs/architecture.md:940`, "because the person left it or picked another milestone" | Nor is a path asked for once its work item left the milestone |
| `docs/product.md:108` and `changelog.md:13`, on when Owlery asks GitHub for the milestones | The repository that comes while the board is in front, as in finding 2 |
| `changelog.md:13`, "Press a step to open it in the work item's view" | What happens now and a wait that names another work item, as in finding 2 |
| `changelog.md:13`, "the steps it took and what happens now, also when it is archived" | Of an archived one the pull request stands there, as Owlery last read it |

Cases that drive another program: none. The range changes no test file.

## Nits

| What differs | Location |
|---|---|
| The limit says that an added issue shows once the person "picks the milestone again". A pick of the one that is picked already asks for nothing (`board.ts#pick`). It shows once they turn to another milestone and back | `gaps.md:105` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the broad run at `66eb44fce` still stands for the head, since documents and records alone changed after it | `trail/gate.md` | the records check and the inspector |

## Probes

| Command | Result |
|---|---|
| Each sentence of the six documents and the changelog that the merge base with `origin/release/next` does not hold, listed by a script that splits each changed line into its sentences, and each read against the code | the two findings and the table above |
| The two searches of the findings | the files their `evidence:` lines name |
