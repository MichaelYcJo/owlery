# Review round 6: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 00fc43398, fixes 33921a3c6..00fc43398
```

The round reads each sentence this work item adds as a claim that has to hold in every case. The code is unchanged in the range but for its comments. The findings are of sentences alone, grouped by the text that holds them. Each replacement of a document goes into the `to:` text of `frame/design.md` as well.

## Findings

### 1. The product document's rule of the refusal in place says more than the loaders do, at five places

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:175`, `docs/product.ko.md:175`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:108`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:113`
evidence: executed `node test_tmp_words.mjs` in the round's clone, a probe that calls `draftReading`, `workItemWorkflow` and `refusedLine`; read `apps/desktop/src/daemon/workflow-repository.ts:75`, `apps/desktop/src/daemon/workflow-draft.ts:28`, `apps/desktop/src/daemon/adoption.ts:100`
```

- "A document or a definition the file names that no commit holds is refused, since Owlery follows no change that no commit holds." A document of the role bundle, which a file names with no `./`, is held by no commit and reads. A document that only another branch's commit holds is refused, though a commit holds it.
- "An inspector module is read under the Owl Chain's skeleton." The module a workflow's draft names is read under that workflow's skeleton: under `inspection-alone` the probe's sentence names `inspection-alone`. The claim holds of the module's own file alone.
- "the one a stage would stop with were the text committed." No stage stops on a file no work item runs, and a stage may stop on something it reads before the file. The sentence is the one a stage's start gives where it stops on the file.
- The list of what marks no line leaves out a key of the file's top that the text lacks. `{}` is refused at `workflow` and a text with no `stages` at `stages`, and neither marks a line, though each sentence names a key.
- "For a file `agentory/workflows/<name>.json`" holds for a name of the loaders' grammar alone. `My_Team.json` gets no reading.

Replace the item of `docs/product.md`, from "For a file" to its end:

```text
For a file `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json` of the worktree, where `<name>` is lower-case letters and digits in parts joined by single hyphens, the daemon reads the text the tab draws, saved or not, with the loaders a stage's start reads the committed file with, against what the commit at the branch's head holds beside it. The file's head says the loader's sentence whole, the one a stage's start gives where it stops on the file once the text is committed, with one difference: an inspector module's own file is read under the Owl Chain's skeleton, and a stage of a workflow of another skeleton names that skeleton where it refuses the module's role. The line of the key the refusal names is marked, or of the nearest key above it that the text holds, and a refusal of the module a workflow names marks the line of `inspector`. The loaders stop at their first refusal, so the head says one at a time. Every other refusal is said in the head alone, as that of a text that holds no JSON, one at the file's top, one at a key that the text holds neither itself nor any key above, and that of a file named `owl-chain`. A document or a definition that the file names in its own folder, by a path that opens with `./`, is read as the commit at the branch's head holds it, and is refused where that commit does not hold it, since a stage reads what is committed. The reading is taken again as the text changes and where the branch's head moves, and a refusal holds no save.
```

Replace the same part of `docs/product.ko.md`, from "워크트리의" to its end:

```text
워크트리의 `agentory/workflows/<name>.json`이나 `agentory/inspectors/<name>.json` 파일이고 `<name>`이 소문자와 숫자로 된 부분을 하이픈 하나씩으로 이은 이름이면, 데몬은 탭이 그린 글을 저장했든 아니든 읽습니다. 단계가 시작할 때 커밋된 파일을 읽는 바로 그 코드로 읽고, 그 파일 옆의 것은 브랜치의 head 커밋이 가진 대로 읽습니다. 파일의 머리는 읽는 쪽의 문장을 그대로 말합니다. 그 글이 커밋된 뒤 단계가 시작하다가 이 파일에서 멈추면 하는 말과 같은 문장이고, 다른 점은 하나입니다. 검수자 모듈 자신의 파일은 Owl Chain의 skeleton으로 읽으므로, 다른 skeleton을 쓰는 워크플로의 단계가 모듈의 역할을 거절할 때는 그 skeleton을 가리킵니다. 거절이 가리키는 키의 줄에는 표시가 서고, 글에 그 키가 없으면 글에 있는 가장 가까운 윗키의 줄에 서며, 워크플로가 가리키는 모듈이 거절되면 `inspector`의 줄에 섭니다. 읽는 쪽은 첫 거절에서 멈추므로 머리는 한 번에 하나를 말합니다. 그 밖의 거절은 머리에서만 말합니다. JSON이 아닌 글, 파일의 맨 위에서 난 거절, 글에 그 키도 윗키도 없는 거절, 이름이 `owl-chain`인 파일의 거절이 그렇습니다. 파일이 `./`로 여는 경로로 가리키는 자기 폴더의 문서나 정의는 브랜치의 head 커밋이 가진 대로 읽고, 그 커밋이 갖고 있지 않으면 거절됩니다. 단계는 커밋된 것을 읽기 때문입니다. 글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 거절은 저장을 막지 않습니다.
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

### 2. The sentences on the menus claim a menu, or a sentence in its place, where neither stands

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:177`, `docs/product.ko.md:177`, `docs/design.md:533`, `docs/design.ko.md:533`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:118`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:123`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:154`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:158`, `apps/desktop/src/renderer/index.html:726`
evidence: executed `node test_tmp_words.mjs` in the round's clone, which calls `choicesShown` with the answer of a reading that was not made and with a value of 60 characters; read `apps/desktop/src/renderer/view/workflow-edit.ts:135`, `apps/desktop/src/daemon/workflow-draft.ts:47`
```

- The design's row and the comment in `index.html` say that a sentence stands where the menus cannot be offered. Before the first answer, and where no reading was made, the daemon gives no choices and `choicesShown` gives null: no menu and no sentence stands.
- "are chosen from menus ... and not typed": a person can still type each of them, and has to where the text lacks the key, since a menu stands only over a value the text holds.
- "each module the commit at the branch's head holds": a module held as a link is not offered.
- "is shown as the file holds it": the menu cuts a value at 40 characters, and adds "(not offered)".

Replace the item of `docs/product.md`, up to its `check:` line:

```text
- **A stage's provider and model, and the inspector module a workflow names, can be chosen from menus in the file's head in place of typing them.** The menus hold what the daemon knows: the providers and the models a stage of a repository's own file may name, and, for the module, `owl-chain` and each module file the commit at the branch's head holds as a plain file. A choice writes the value into the file's text as one edit, which undo takes back, so the text stays the one thing a save writes. A value the file holds that is none of the choices stands in its menu, named as not offered and cut where it is long, and no menu rewrites it before the person chooses. A menu stands only where the text holds the value it writes over, so none stands while the text holds no JSON.
```

And of `docs/product.ko.md`:

```text
- **단계의 provider와 모델, 그리고 워크플로가 가리키는 검수자 모듈은 손으로 치는 대신 파일 머리의 메뉴에서 고를 수 있습니다.** 메뉴에는 데몬이 아는 것이 섭니다. 저장소 자신의 파일의 단계가 가리킬 수 있는 provider와 모델이 서고, 모듈 자리에는 `owl-chain`과 브랜치의 head 커밋이 보통 파일로 가진 모듈 파일이 하나씩 섭니다. 고르면 그 값이 파일의 글에 한 번의 편집으로 쓰이고, 되돌리기가 그것을 물립니다. 그래서 저장이 쓰는 것은 여전히 글 하나뿐입니다. 파일에 적힌 값이 고를 수 있는 것 가운데 없으면 고를 수 없는 값이라는 말과 함께 메뉴에 서고, 길면 잘려 보이며, 사람이 고르기 전에는 어떤 메뉴도 그 값을 다시 쓰지 않습니다. 메뉴는 고쳐 쓸 값이 글에 있는 자리에만 서므로, 글이 JSON이 아닌 동안에는 하나도 서지 않습니다.
```

In `docs/design.md:533`, replace "Where the menus cannot be offered, one sentence in `--ink-muted` stands in their place.":

```text
Where the text holds no place for a menu, one sentence in `--ink-muted` stands in its place. Before the first reading, and where no reading was made, neither a menu nor such a sentence stands.
```

In `docs/design.ko.md:533`, replace "메뉴를 내놓을 수 없으면 그 자리에 `--ink-muted`로 한 문장이 섭니다.":

```text
글에 메뉴가 고쳐 쓸 자리가 없으면 그 자리에 `--ink-muted`로 한 문장이 섭니다. 첫 읽기가 오기 전과 읽지 못한 때에는 메뉴도 그 문장도 서지 않습니다.
```

In the comment of `apps/desktop/src/renderer/index.html:726`, replace "and a sentence in the muted ink where a menu cannot be offered":

```text
and a sentence in the muted ink where the text holds no place for a menu
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

### 3. The sentences on what a save changes hold only for a save that commits, in a work item whose choice reads

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:179`, `docs/product.ko.md:179`, `docs/design.md:534`, `docs/design.ko.md:534`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:128`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:133`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:162`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:166`
evidence: executed `node test_tmp_words.mjs` in the round's clone, which calls `savesSays` for a save that commits nothing, a choice that does not read, a file named `owl-chain` and a work item with no field; read `apps/desktop/src/renderer/view/workflow-edit.ts:182`, `apps/desktop/src/renderer/view/facts.ts:190`, `apps/desktop/src/daemon/hand-save.ts:9`, `apps/desktop/src/daemon/daemon-reads.ts` on `tookOf`
```

- "the one whose branch the save commits to" and "So a save changes the work item it is made in ... where that work item runs the file": a save of an untracked file, or of one that held uncommitted work, commits nothing and changes no work item, though the work item runs the file. The head then says so.
- "The head says whether the work item runs the file": it says that it cannot tell where the choice does not read, says nothing of it for a save that commits nothing, and says nothing at all for a file named `owl-chain` or before the branch was read.
- "until the commit reaches that work item's branch through its base": a branch can also take the commit from the other branch itself, which the daemon reads as work taken from another work item's branch (`daemon-reads.ts#ReadsSubject.tookOf`).
- "A work item's view names its workflow and its module among its facts": no row stands where the choice does not read, and none for the module where the workflow names none that reads.

Replace the item of `docs/product.md`, up to its `check:` line:

```text
- **The head of a workflow file or an inspector module says which work items a save changes.** Each work item reads its workflow and its module at the head of its own branch ([Where a workflow is stored, and how one is shared](aicd.md#where-a-workflow-is-stored-and-how-one-is-shared)). So a save that commits changes the work item it is made in, at that work item's next step, where that work item runs the file, and changes no other work item until the commit reaches that work item's branch. A save that commits nothing, as that of an untracked file, changes no work item until the file is committed. Once the daemon has read the work item's branch, the head says which of these holds, or that Owlery cannot read which workflow the work item runs. It names the repository's other work items whose own branch chooses a workflow or a module of the same name, and, for the module the work item is inspected under, says that a commit of the branch that changes it stops the work item's broad gate and inspection ([What holds for every workflow](aicd.md#what-holds-for-every-workflow) 1). For a file named `owl-chain` it says none of this, since no work item runs one. A work item's view names among its facts the workflow its branch chooses, where that choice reads, and the inspector module that workflow names, where a module's name can be read there, each with "Open file" where the file is the repository's own.
```

And of `docs/product.ko.md`:

```text
- **워크플로 파일이나 검수자 모듈의 머리는 저장이 어느 작업 항목을 바꾸는지 말합니다.** 작업 항목은 저마다 자기 브랜치의 head 커밋에서 워크플로와 모듈을 읽습니다([워크플로를 두는 곳과 나누는 법](aicd.ko.md#워크플로를-두는-곳과-나누는-법)). 그래서 커밋되는 저장은 그 저장을 한 작업 항목이 그 파일을 돌릴 때 그 작업 항목을 다음 단계부터 바꾸고, 다른 작업 항목은 그 커밋이 그 작업 항목의 브랜치에 닿기 전까지 바꾸지 않습니다. 추적하지 않는 파일의 저장처럼 아무것도 커밋하지 않는 저장은, 그 파일이 커밋되기 전까지 어떤 작업 항목도 바꾸지 않습니다. 데몬이 작업 항목의 브랜치를 읽고 나면, 머리는 이 가운데 어느 것인지 말하거나, 이 작업 항목이 어느 워크플로를 돌리는지 Owlery가 읽지 못한다고 말합니다. 저장소의 다른 작업 항목 가운데 자기 브랜치가 같은 이름의 워크플로나 모듈을 고르는 것의 이름을 대고, 이 작업 항목을 검수하는 모듈이면 브랜치의 커밋이 그 모듈을 바꿀 때 이 작업 항목의 전체 검사와 검수가 멈춘다는 것도 말합니다([모든 워크플로에 성립하는 것](aicd.ko.md#모든-워크플로에-성립하는-것) 1). 이름이 `owl-chain`인 파일에는 이런 말을 하지 않습니다. 그 파일을 돌리는 작업 항목이 없기 때문입니다. 작업 항목의 화면은 브랜치가 고른 워크플로를 그 선택이 읽힐 때, 그 워크플로가 가리키는 검수자 모듈을 모듈의 이름이 읽힐 때 사실 가운데 적고, 파일이 저장소 자신의 것이면 "Open file"을 붙입니다.
```

In `docs/design.md:534`, replace "in `--ink-muted`, whether a save changes this work item, then the titles of the other work items whose own branch chooses a file of the same name. They take a little over three lines at most, the last one cut, and scroll past them.":

```text
in `--ink-muted`, whether a save changes this work item, or that Owlery cannot tell, then the titles of the other work items whose own branch chooses a file of the same name. These lines take a little over three lines at most, and where they are more, the last one in sight is cut and they scroll. Nothing of this stands for a file named `owl-chain`, nor before the daemon has read the work item's branch.
```

In the same row, replace "the rows of the work item's workflow and of its inspector module, each a fact of a view":

```text
the rows of the work item's workflow and of its inspector module, each where its name was read and each a fact of a view
```

In `docs/design.ko.md:534`, replace the two sentences from "저장이 이 작업 항목을 바꾸는지와" to "그 뒤는 스크롤됩니다.":

```text
저장이 이 작업 항목을 바꾸는지 또는 Owlery가 알 수 없다는 말과, 자기 브랜치가 같은 이름의 파일을 고르는 다른 작업 항목들의 제목이 `--ink-muted`로 섭니다. 많아도 세 줄을 조금 넘는 높이까지만 차지하고, 그보다 많으면 보이는 마지막 줄이 잘려 보이며 스크롤됩니다. 이름이 `owl-chain`인 파일과, 데몬이 작업 항목의 브랜치를 읽기 전에는 이 가운데 아무것도 서지 않습니다.
```

In the same row, replace "작업 항목의 워크플로와 검수자 모듈의 줄이 화면의 사실 한 줄의 꼴로 서고":

```text
작업 항목의 워크플로와 검수자 모듈의 줄이, 그 이름을 읽은 것에 한해 화면의 사실 한 줄의 꼴로 서고
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

### 4. The changelog and the user flow promise a marked line, a changed work item and two facts in cases that have none

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/changelog.md:5`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/changelog.md:6`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/changelog.md:7`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/changelog.md:8`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/user-flow.md:14`
evidence: executed `node test_tmp_words.mjs` in the round's clone; read `apps/desktop/src/renderer/view/workflow-edit.ts:65`, `apps/desktop/src/renderer/view/facts.ts:190`
```

- Changelog line 5 and the flow's node say that a line is marked wherever the reason names a key. A text with no `stages` names that key and marks no line. A refused module of a workflow marks the line of `inspector`, which is not the key the reason names.
- Line 6 gives every stage both menus. A stage that lacks `model` has a sentence in place of that menu.
- Line 7 opens with "A save commits". A save of a file that git does not hold yet, or that held uncommitted work, commits nothing. The head cannot say whether the work item runs the file where the choice does not read.
- Line 8 puts both names among the facts always, and "Open file" beside each. The Owl Chain's names carry no "Open file", and a name that was not read has no row. A line comes in sight only where one is marked.

Replace the four items of `changelog.md`:

```text
- **The Files tab says what is wrong with the file before you save it.** Open `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json` in a work item's Files tab, and the head of the file says whether Owlery reads the text as it stands, saved or not. Where it does not, you read why, in the words a stage gives when it stops on the file, and where Owlery could not make the reading, the head says why. The line of the key the reason names is marked, or of the nearest one above it that the text holds, and for a refused inspector module that a workflow names, the line of `inspector`. A reason with no such line, as that of a text that is no JSON, stands in the head alone. An inspector module's own file is read as the Owl Chain runs it: where your workflow runs its stages in another order, a stage may refuse the module's role in other words. The head names one mistake at a time, and the next shows once the first is fixed. A refused file can still be saved.
- **The provider, the model and the inspector module can be chosen from menus.** Under that sentence stands a row for each stage of the text, with a menu for its provider and one for its model, and a row for the inspector module of a workflow. Where the text lacks one of these, or holds no JSON, a sentence stands in place of the menu. A choice is written into the text, and ⌘Z takes it back. A value you typed that is not offered stays as you wrote it until you choose another.
- **The head says which work items a save changes.** Each work item reads its own branch, so a save that commits changes the work item you are in, at its next step, where it runs the file, and no other. The head says whether it does, that the save commits nothing, or that Owlery cannot read which workflow the work item runs. It names the other work items of the repository whose branch chooses the same file, which read what their own branches hold until your commit reaches them. For the inspector module your work item is inspected under, it also says that a commit that changes the module stops the work item's broad gate and inspection until the change merges through another branch. For a file named `owl-chain`, which no work item runs, it says none of this.
- **A work item's view names its workflow and its inspector module.** Each stands among the facts at the right where Owlery could read its name. "Open file" beside a file of your repository opens it in the Files tab, also where Owlery refuses the file, and brings the marked line in sight where one is marked.
```

Replace the node of `user-flow.md`:

```text
    reads -->|"No"| refused["The head says the refusal, and where the refusal points at a line of the text, that line is marked"]
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

### 5. Three handover rows of the frame say what the code does not do

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:84`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:86`, `agentory/threads/1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window/frame/design.md:87`
evidence: executed `node test_tmp_words.mjs` in the round's clone; read `apps/desktop/src/daemon/daemon-workflow-drafts.ts:75`, `apps/desktop/src/daemon/workflow-choice.ts:161`, `apps/desktop/src/renderer/view/workflow-edit.ts:67`
```

H1 is read by the work of #757, #758 and #769 after this one, and H3 by a client of another build.

- H1 gives a file that holds no JSON object a null `key`. The loaders refuse `[]` at the file's top with the empty string. Only `inspectorChoiceAt`, which reads the module's name alone, gives null there.
- H3 answers with an `error` for "a path H2 sets no `draft` for". H2 sets none for a workflow file that is not on the disk, and the daemon answers that ask with a reading. This is the condition the inspection named in `protocol.ts`.
- H4 places a refusal whose `file` is not the draft's path at `inspector`. The refusal of a file named `owl-chain` has a null `file` and marks nothing.

In H1, replace "a file that cannot be read or holds no JSON or no JSON object, and each refusal whose `file` is null":

```text
a file that cannot be read or holds no JSON, a workflow file that holds no JSON object where its module's name alone is read (`workflow-choice.ts#inspectorChoiceAt`), and each refusal whose `file` is null
```

In H3, replace "a path H2 sets no `draft` for":

```text
a path that is neither a workflow file's nor a module file's by H2, whether or not the worktree holds the file
```

In H4, replace "A refusal whose `file` is not the draft's path is placed at the draft's `inspector`.":

```text
A refusal whose `file` is another file than the draft's is placed at the draft's `inspector`, and one whose `file` is null has no place.
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

### 6. Six comments state a condition the code does not have

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-workflow-draft.ts:10`, `apps/desktop/src/shared/protocol-workflow-draft.ts:22`, `apps/desktop/src/shared/protocol-workflow-draft.ts:31`, `apps/desktop/src/daemon/workflow-draft.ts:8`, `apps/desktop/src/renderer/view/workflow-edit.ts:181`, `apps/desktop/src/renderer/view/workflow-edit.ts:194`
evidence: executed `node test_tmp_words.mjs` in the round's clone; read `apps/desktop/src/daemon/daemon-workflow-drafts.ts:75`, `apps/desktop/src/daemon/workflow-repository.ts:131`, `apps/desktop/src/renderer/view/workflow-edit.ts:182`
```

- `protocol-workflow-draft.ts:10`: a repository's file can take the name `owl-chain`, and that is what the loaders refuse.
- `protocol-workflow-draft.ts:22`: the ask is answered for a file whose read sets no `draft`, because the disk does not hold it. It is the twin of the sentence `00fc43398` corrected in `protocol.ts`.
- `protocol-workflow-draft.ts:31` and `workflow-draft.ts:8`: as in finding 1, a stage gives the sentence only where it stops on the file.
- `view/workflow-edit.ts:181`: the function also says that it cannot tell. `view/workflow-edit.ts:194`: a save may commit nothing, which the function takes as `commits`.

`protocol-workflow-draft.ts:10`:

```ts
/** The name of the workflow and of the inspector module the app holds itself. A file of a repository that takes it stops every stage of a work item whose commit holds the file. */
```

`protocol-workflow-draft.ts:22`:

```ts
/** A client's ask for the reading of a draft. `path` is the path from the worktree's top, as a `readWorktreeFile` takes one, of a workflow file or an inspector module file (`src/daemon/workflow-draft.ts#draftNamed`), whether or not the worktree holds it. `text` is the draft as a save would send it. */
```

`protocol-workflow-draft.ts:31`, in place of "the one a stage would stop with were the draft committed, but that a module's draft is read":

```ts
the one a stage's start gives where it stops on the file once the draft is committed, but that the draft of a module's own file is read
```

`workflow-draft.ts:8`, in place of "so a stage's start on a commit of the same text stops with the same sentence":

```ts
so a stage's start that stops on the file at a commit of the same text gives the same sentence
```

`view/workflow-edit.ts:181`:

```ts
/** Whether a save of the file changes the work item it is made in, and where it does not, or Owlery cannot tell, why (S23, S24, S27). `commits` is whether the save commits. */
```

`view/workflow-edit.ts:194`, in place of "a save commits to that one's branch":

```ts
a save that commits does so on that one's branch
```

```aicd
verdict: fixed 52080ea5b
answer: each place says the replacement text the finding gives.
```

## Confirmations

What matched: the inspection's five reasons against the target. The sentences `00fc43398` wrote for the marked line in `docs/design.md`, for the error in `protocol.ts` and for `lineOfKey` hold in each case the probe ran. Those on the stage's sentence and on the skeleton, in the product document and in two comments, still say more than the code does, and stand in findings 1 and 6. The condition corrected in `protocol.ts` still stands in H3 and in the doc of `ReadWorkflowDraft`, findings 5 and 6.

What matched: the reading against the stage's. In each case of a workflow file the probe ran, `workItemWorkflow` at a commit of the same text gave the same sentence: no JSON, `[]`, `{}`, no `stages`, a stage with no `model`, a document another branch alone holds, a refused module with a key and without one, a module the commit lacks, a module of a wrong role under each skeleton, and a text with a byte order mark.

What matched: the two languages. The items of `docs/product.md` and the rows and the rule of `docs/design.md` say the same as their Korean editions, the false claims included. Each `to:` text of `frame/design.md` `## Rule changes` stands in its document letter for letter, and neither text to remove stands any more.

What matched: every other comment the work item adds under `apps/desktop/src`, read against the code beside it. No further sentence was found false.

One subject: `apps/desktop/src/renderer/index.html` this work's part of it is unchanged since round 4 and holds markup and style with no logic.

The two lines of `case-candidates.mjs`, `EditView` and `VIEWS`, are those of the earlier rounds. They name no case, and both stand.

## Nits

| What differs | Location |
|---|---|
| S1 calls the sentence "the same text a stage's start would stop with were the draft committed". Replace with "the same text a stage's start gives where it stops on the file once the draft is committed". Row 2 of *Alternatives considered* says "the one a stage would stop with", and takes "the one a stage that stops on the file gives". | `frame/design.md:46`, `frame/plan.md:8` |
| S27 grounds "is spoken of as a committed file" on "since the commit holds it". A file with line breaks of two kinds may be untracked. Replace the end with "is spoken of as a file whose save commits, so the head says what a commit of it changes". | `frame/design.md:72` |
| *Scope* item 7 says that the head cannot tell what a save changes where the choice does not read. For a save that commits nothing, the head says that instead. Open the sentence with "For a file whose save commits, where the head's choice does not read,". | `frame/design.md:25` |
| The row of the reading says that the mark stays on its line. Where a person deletes that line's whole text, the mark goes. Replace with "and the mark stays on its line while any of that line's text stands", and in Korean "표시도 그 줄의 글이 남아 있는 동안 그 줄에 남습니다". | `docs/design.md:532`, `docs/design.ko.md:532`, `frame/design.md:146`, `frame/design.md:150` |
| The head comment says that the sentence stands "at the head's end". The menus and what a save changes stand under it. Replace with "under the head's other lines". | `apps/desktop/src/renderer/workflow-edit.ts:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the rewording of the documents, once made, passes `node scripts/documents-check.mjs` | `docs/product.md`, `docs/design.md` | the crafter of the fix |
| Whether the window's sentence "Until a commit of the file reaches its branch through its base" should drop "through its base" as the documents do. It is not false, since the other work item reads its own branch either way, and a change of it changes cases. | `apps/desktop/src/renderer/view/workflow-edit.ts:208` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_words.mjs`, a bundle of a script in the round's clone at the target that reads 16 drafts on a temporary repository, and calls the window's functions on their answers | The results the findings and the confirmations name. |
| A script that looks for each `to:` and `from:` text of `## Rule changes` in its document | Every `to:` text stands, and the two removed texts are gone. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2142 lines from 2122. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`. |
