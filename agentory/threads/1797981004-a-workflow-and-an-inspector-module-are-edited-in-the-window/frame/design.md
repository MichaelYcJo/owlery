# Design: a workflow and an inspector module are edited in the window

The tree as read at `4c779c3ec`.

## Scope

Three words hold one meaning each in the frame's files. A **workflow file** is a file `agentory/workflows/<name>.json` of a work item's worktree, and a **module file** is a file `agentory/inspectors/<name>.json` of it, each directly in its folder, with a name of the grammar the loaders hold a name to. A **draft** is the text the Files tab draws of such a file, saved or not. A **reading** is what the daemon answers of a draft (H3).

**What the tree already meets of the issue's *Done when*.** `frame/grounding.md` *Facts*, its first group, holds the read behind each line.

- Item 1, a work item's view opens a workflow file and a module file in an editor of the window: met as for any file. The Files tab lists them in its tree, opens them, and edits them while nothing holds the work item. The work adds two ways in from the view's facts (item 7 below) and builds no second editor.
- Item 2, the loader's refusals in place before a save: not met. No read and no save of the Files tab calls a loader.
- Item 3, the provider, the model and the module chosen and not typed: not met.
- Item 4, a save commits as a hand commit does: met. A save of a tracked file whose head, index and disk agree commits that one path with the person's message. The second half, the window says which work items the save changes, is not met.
- Item 5, the roadmap names the editor: met in the row of the milestone `workflows: a person's own, and shared` of `docs/roadmap.md` *Milestones*, where the owner moved this issue on 2026-12-12. Row 4 does not name it and the work leaves both rows as they stand.

In:

1. **The loader's refusal carries the file and the key it names.** The refusal of `apps/desktop/src/daemon/workflow.ts` gains the two fields of H1, set at the one place that composes the keyed sentence. The sentence, and each caller that reads it, stay as they are.
2. **The reading of a draft, a new subject, in `apps/desktop/src/daemon/workflow-draft.ts`.** It answers which path of a worktree is a workflow file or a module file (H2), and what the loaders read of a draft against the commit the branch's head names (H3). It reaches the loaders of `workflow-repository.ts` and `inspector-repository.ts` through `workflow-choice.ts` and `adoption.ts`, so a stage's reading and a draft's come from one place, and it states no rule of a form itself. The read of the commit is handed the draft, so it also takes the text of a definition or a document of the workflow's folder that the draft names and the committed file does not. Its cases stand in `apps/desktop/test/workflow-draft.test.ts`.
3. **The request of a reading.** The types of H2 and H3 stand in `apps/desktop/src/shared/protocol-workflow-draft.ts`, and the request and the answer are lines of the unions of `apps/desktop/src/shared/protocol.ts`. The daemon's subject that answers the request is `apps/desktop/src/daemon/daemon-workflow-drafts.ts`, built in the builder of its group and held in the record of `apps/desktop/src/daemon/daemon-parts.ts`, and its message reaches it through the handlers' table of `apps/desktop/src/daemon/daemon-handlers.ts`. Its cases stand in `apps/desktop/test/daemon-workflow-drafts.test.ts`. The read of a worktree's file names a workflow file or a module file as one (H2), in `apps/desktop/src/daemon/file-reads.ts` and `apps/desktop/src/shared/protocol-files.ts`. The window's table of answers in `apps/desktop/src/renderer/renderer.ts` is typed by every message, so this item gives it an entry that does nothing, which item 5 replaces.
4. **Where a key stands in a JSON text, a new subject, in `apps/desktop/src/renderer/view/json-places.ts`.** From a text and a key of H1 it gives the line the key stands on, or the nearest key above it that the text holds (H4), and from a text and a list of names, the way to a value, it gives the span a choice writes over. The names come as a list and not as a joined key, since a stage's name may hold a dot. Its cases stand in `apps/desktop/test/view-json-places.test.ts`.
5. **The reading in the window, a new subject.** What the head of a workflow file or a module file says and offers stands in `apps/desktop/src/renderer/view/workflow-edit.ts`, which draws nothing, with its cases in `apps/desktop/test/view-workflow-edit.test.ts`. The page that asks for the reading and draws it stands in `apps/desktop/src/renderer/workflow-edit.ts`, with its built-app cases in `apps/desktop/test/workflow-edit.test.ts`. The Files tab hosts it in the head of the file it draws, as it hosts the edit (`apps/desktop/src/renderer/files-view.ts`, `apps/desktop/src/renderer/file-edit.ts`). A mark on a line that moves after the file was drawn, and a write over a span of the text as one edit, are the drawing's own and stand in `apps/desktop/src/renderer/diff-editor.ts`. The answer's route to the page is one entry of `apps/desktop/src/renderer/renderer.ts`, as each answer of the Files tab has one, and nothing else of the subject stands there (S1 to S17).
6. **The choices.** The reading carries what a stage's provider and model and a workflow's module may be (H5), and the head offers each as a menu whose choice writes the value into the draft (S18 to S22). The daemon's part stands in the module of item 2, and the window's in the modules of items 4 and 5, with `press.ts` and `draws.ts` of the renderer, which hold a draw back while a press or an open menu would lose it.
7. **Which work items a save changes.** A work item carries the workflow and the module its head chooses (H6), read where the daemon reads the route at the head, in `apps/desktop/src/daemon/inspection-state.ts`, and typed in `apps/desktop/src/shared/protocol-work-item.ts`. The head of a workflow file or a module file says which work items a save changes (S23 to S27), in the modules of item 5. A view's facts name the work item's workflow and module, each with "Open file" where the file is the repository's own (S28), in `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/work-item-view.ts`. A work item is given the names as it is made, in `apps/desktop/src/daemon/daemon-creation.ts`, since no read of its head follows until the head moves. Where the head's choice does not read, the head of the file says that it cannot tell what a save changes and the facts hold no row; where the workflow names no module that reads, the head says so and the facts hold the workflow's row alone. Of a file named `owl-chain` nothing is said of a save, since no work item runs it. The head of a file with a reading takes at most 65% of the file's place and scrolls, so a low window keeps the text.
8. **The screenshots.** The scene's repository holds a workflow file the loaders refuse, and the view `workflow-edit` opens it. The scene's part stands in `apps/desktop/test/screenshots-scene.ts` and the view's in `apps/desktop/test/screenshots-edit.ts`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` already names. Where the build adds another test file of the screenshot run, it names the file in that entry. The work item commits the shots of the view in the folder `screenshots/` of its directory.
9. **The documents** of `## Rule changes`, both editions of each, and the row of `## Removes`.

Out:

- **Every refusal of a draft at once.** The loaders stop at their first refusal, and the head says that one (`frame/plan.md` *Alternatives considered*, row 2).
- **A hold on a save while the loaders refuse the draft.** A refused draft saves as any file does (S17, `frame/plan.md` *Alternatives considered*, row 5).
- **A reading of an agent definition or a document of a workflow's or a module's folder as the file being edited.** The issue names the two JSON files. A workflow's reading reads the definitions and documents its file names as the head's commit holds them, so a refused definition shows once it is committed and the workflow file is opened (S10).
- **A reading of the row `Workflow` of `routing.md` and of the key `Workflow` of `config.json` as they are edited.** They choose a workflow and are no workflow file. Issue #759 holds the choice in the window.
- **A choice of the skeleton, and of a stage's agent and documents.** The issue names the provider, the model and the module.
- **A new workflow file or module file made in the window.** The Files tab makes no file. A person adopts one in the dialog of the shared workflows or makes the file in another tool, and edits it here.
- **A package the window's bundle does not hold.** The mark and the menus are drawn with what the bundle holds (`frame/plan.md` *Alternatives considered*, rows 3 and 4).
- **The refusal on the repository's line, in the chain command and on the work item's line.** Issues #758, #757 and #769 hold them, and each reads H1 once this work merges.

## User scenarios & acceptance *(mandatory)*

In each row the work item is one that nothing holds, in a repository whose commit at the branch's head holds `agentory/workflows/team.json`, a workflow file the loaders read, unless the row says otherwise. "The head" is the head of the file the Files tab draws. The built-app cases stand in `apps/desktop/test/workflow-edit.test.ts`, and each starts the built app on a temporary repository with a real daemon and the person's git.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A refused key is marked before a save | When the person types, as a stage's `model`, a name the loaders refuse, then with nothing saved the head says the loader's sentence whole, the same text a stage's start would stop with were the draft committed, and the line of that key is marked. | A built-app case; a case of `workflow-draft.test.ts` that compares the reading's sentence with the sentence the reading of the work item's workflow gives at a commit that holds the same text |
| S2 A draft that reads says so | When the draft holds to the form, the head says that the loaders read it and names what they read: a workflow's skeleton and module, a module's checks. No line is marked. | A built-app case; `view-workflow-edit.test.ts` |
| S3 A key the text does not hold | When the loaders refuse at a key the draft does not hold, as a stage the skeleton holds and the file lacks, the line of the nearest key above it that the draft holds is marked. When they refuse at the file's top, or no key above is held, no line is marked and the head alone says the sentence. | `view-json-places.test.ts` |
| S4 A draft that holds no JSON | The head says the loader's sentence, which holds the parser's own words, and no line is marked. An empty draft is such a draft. | `workflow-draft.test.ts`; `view-workflow-edit.test.ts` |
| S5 The module a workflow names is refused | Given the head's commit holds a module file the loaders refuse, when the draft of a workflow file names that module, the head says the loader's sentence, which names the module's file, and the line of the draft's `inspector` is marked. A module the commit does not hold is refused at `inspector` the same way. | `workflow-draft.test.ts`; `view-workflow-edit.test.ts` |
| S6 A module file's draft | The draft of a module file is read alone, under the Owl Chain's skeleton, as the listing of a shared source reads a module, and its refusal is said and marked as a workflow file's is. Where the commit holds another file of the name `owl-chain` that a stage would stop at, the reading of any draft gives that sentence, for a workflow file and a module file alike. | `workflow-draft.test.ts` |
| S7 A file named `owl-chain` | For a draft of `agentory/workflows/owl-chain.json` or `agentory/inspectors/owl-chain.json`, the head says the loader's sentence that the name is the Owl Chain's and that no stage starts while the file stands. No line is marked. | `workflow-draft.test.ts` |
| S8 A file that is neither | For a file of a workflow's own folder, a file of either folder whose name does not hold to the grammar, a file of another extension and a file of a folder of the same names below another folder, the read names no workflow file and no module file, the window asks for no reading, and the file is drawn and edited as before. | `workflow-draft.test.ts`; a built-app case for one of them |
| S9 A draft past the loaders' bound | A draft of more bytes than the loaders read of a file of a repository is refused with the loader's sentence of the bound. | `workflow-draft.test.ts` |
| S10 A document no commit holds | When the draft names, by a path that opens with `./`, a document or a definition that the worktree holds and the head's commit does not, or holds changed, the reading is of what the commit holds: the loader's sentence that the commit holds no such file, or the refusal of the committed definition. | `workflow-draft.test.ts` |
| S11 An answer for an older text | An answer that arrives for a text that is no longer the one the drawing holds changes nothing the head says or marks. The window asks 250 ms after the last change, with one ask of a file on its way at a time. Until the newer text's answer comes, the sentence before it stays, muted, and the mark stays on its line. While a syllable is composed, the mark waits for the composition's end. | `view-workflow-edit.test.ts`; a built-app case slowed |
| S12 The head's commit moves | When the work item's head moves while the file is drawn, by a session's commit, a hand commit or a merge, the window asks for the reading again. | A built-app case |
| S13 The file is held read-only | While something holds the work item, the reading of the text the tab draws, an unsaved text among it, is said and marked as before, and the menus of S18 are disabled. | A built-app case |
| S14 A reload, a quit and a restart | After a reload of the page, a quit of the app or a restart of the daemon, the tab draws the kept text as it does for any file, and asks for its reading. The work adds nothing a person can lose: the draft is the one state, and the head and the menus are drawn again from it. | A built-app case for the reload |
| S15 A daemon of an earlier build | Its read of a file names no workflow file and no module file, so the window asks for no reading and the file is drawn and edited as before. A window of an earlier build sends no request. | `view-workflow-edit.test.ts` |
| S16 No reading can be made | Where the daemon was given no role bundle, or git cannot read the head's commit, the head says that no reading was made and why, marks no line, and the file is edited and saved as before. An ask the daemon refuses is said the same way. A file gone from the disk under an unsaved edit is drawn with no reading after a reload, since H2 names a workflow file or a module file only where the read holds a text. | `daemon-workflow-drafts.test.ts` |
| S17 A save of a refused draft | A save of a draft the loaders refuse writes and commits as a save of any file does, and the head goes on saying the refusal of the saved text. | A built-app case |
| S18 A value is chosen | The head offers a menu for the provider and one for the model of each stage the draft holds, and for a workflow file one for its module. A choice writes the value into the draft as one edit, which undo takes back, the file is unsaved, and the reading is asked again. | A built-app case; `view-json-places.test.ts` |
| S19 A value that is none of the choices | A menu shows the value the draft holds, named as not offered, and the draft is rewritten only at the person's choice. | `view-workflow-edit.test.ts` |
| S20 No JSON, no menus | While the draft holds no JSON, or holds no object where a stage or the file's top stands, the menus of what cannot be found are not offered and the head says why. | `view-workflow-edit.test.ts` |
| S21 The modules offered | The module's menu holds `owl-chain` and each module file the head's commit holds as a plain file, by its name. A link is left out, since the loaders refuse one. A module file that only the worktree holds is not offered, since the loaders would refuse it. | `workflow-draft.test.ts` |
| S22 A choice while typing in Korean | A choice made while a syllable is composing in the drawing writes the value, and the syllable stays in the text as the composition's end leaves it. | A built-app case that replays the composition |
| S23 The work item runs the file | Where the work item's head chooses the workflow the file is, or its workflow names the module the file is, the head says that a save changes this work item, at its next step. | `view-workflow-edit.test.ts`; a built-app case |
| S24 The work item does not run the file | The head says that a save changes no work item now, and why: each work item reads its own branch. | `view-workflow-edit.test.ts` |
| S25 The other work items | The head names each other work item of the repository whose head chooses a workflow, or whose workflow names a module, of the file's name, and says that each reads what its own branch holds, the file or none, until the commit reaches its branch through its base. Where there is none, it names none. | `view-workflow-edit.test.ts`; a built-app case with two work items |
| S26 The module the work item is inspected under | For the module file the work item's workflow names, the head also says that a commit of the branch that changes the module stops this work item's broad gate and inspection until the change merges through another branch. | `view-workflow-edit.test.ts` |
| S27 A save that commits nothing | For a file whose save commits nothing, an untracked file or one that held uncommitted work, the head says that no work item changes until the file is committed. A file that takes no save at all, as one whose line breaks are of two kinds, is spoken of as a committed file, since the commit holds it. | `view-workflow-edit.test.ts` |
| S28 The ways in from the view | A view's facts name the work item's workflow and its module. Each of the repository's own carries "Open file", which opens its file in the Files tab, also where the loaders refuse it. The Owl Chain's carry none, since the app holds their files. A file opened with no line asked for stands, at its first reading, with the marked line in sight, and no later reading moves what is in sight. | `view-facts.test.ts`; a built-app case |
| S29 A work item of a daemon that sends no field | Where a work item carries no field of H6, from a daemon of an earlier build or before the branch was read, the facts hold no such row and the head says nothing of which work items a save changes. | `view-workflow-edit.test.ts`; `view-facts.test.ts` |

## User flow

The work changes the flow of a person who writes a workflow file or a module file of their repository. Today they open the file from the Files tab's tree, type, save, and learn that the loaders refuse it when a stage of a work item stops. After the work they open the file from the tree or from the view's facts, read the loader's refusal at its key while they type, choose a provider, a model and a module from menus, read which work items a save changes, and save. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The refusal class of `apps/desktop/src/daemon/workflow.ts` carries two fields beside its message. `file` is the path the sentence names the refused file by, and null for a refusal that names no file of a form: a row or a key of a choice, a name with no file, and the sentence of the name `owl-chain`. `key` is the key as the sentence names it, names and list positions joined by dots, the empty string for the file's top, and null where the refusal names no key: a file that cannot be read or holds no JSON or no JSON object, and each refusal whose `file` is null. The message is unchanged. | Phase 1's reading; the code of issues #757, #758 and #769 after this work |
| H2 | `WorktreeFileRead` of `apps/desktop/src/shared/protocol-files.ts` gains `draft?: { kind: "workflow" \| "inspector"; name: string } \| null`. It is set for a path, from the worktree's top, that is `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json`, where `<name>` holds to the loaders' grammar of a name, `owl-chain` among the names, and the read holds a text. It is null for every other path, and absent from a daemon of an earlier build. A client asks for a reading only where it is set. | Phase 2's page; a client of another build |
| H3 | The request is `{ type: "readWorkflowDraft"; requestId: number; workItemId: number; path: string; text: string }`, where `text` is the draft as a save would send it. The answer is `{ type: "workflowDraft"; requestId: number; workItemId: number; path: string; kind: "workflow" \| "inspector"; name: string; head: string \| null; refusal: { says: string; file: string \| null; key: string \| null } \| null; reads: SharedRead \| null; unread: string \| null }`. Exactly one of `refusal`, `reads` and `unread` is not null. `refusal` is the loader's refusal, `says` its message whole and `file` and `key` as H1 gives them. `reads` is what the loaders read, in the type the listing of a shared source already sends (`apps/desktop/src/shared/protocol-adoption.ts`). `unread` is the daemon's sentence of why no reading was made. `head` is the commit the draft was read against, null where none was read. The reading is of the head's commit with `text` in the place of the file at `path`, whatever the index and the disk hold. The daemon answers with an `error` for an id it lists no work item under, a worktree that is gone, a path H2 sets no `draft` for, and a request with no text. A daemon of an earlier build answers with an `error` whose `unknown` is true. The daemon keeps nothing of a reading. | Phase 2's page |
| H4 | A key of H1 is found in a draft name by name from the text's top. At an object, the name taken is the longest name of the object that the rest of the key opens with, whole or before a dot. At a list, it is the position. Where a name or a position is not held, the place is the last one found, and where none was found there is no place. A refusal whose `file` is not the draft's path is placed at the draft's `inspector`. | Phase 2's and phase 3's page; the person, as the marked line |
| H5 | The answer of H3 gains `choices?: { providers: string[]; models: string[]; inspectors: string[] }`, present wherever `unread` is null. `providers` and `models` are what the loaders let a stage of a repository's own file name, read from the lists the loaders refuse by. `inspectors` is `owl-chain`, then the name of each module file the head's commit holds as a plain file, in the order of the names, without a file named `owl-chain`. A client offers no menu where the field is absent. | Phase 3's page; a client of another build |
| H6 | `WorkItem` of `apps/desktop/src/shared/protocol-work-item.ts` gains `workflow?: { name: string; inspector: string \| null } \| null`. `name` is the workflow the branch's head chooses, by the row, otherwise the key, otherwise `owl-chain`, whether or not its file reads. `inspector` is `owl-chain` under the Owl Chain, and otherwise the module the workflow's file names at the head, null where the file is not held or does not read that far. The field is null where the choice does not read or git could not say, and absent where the daemon holds no reading of the branch and from a daemon of an earlier build. It is read with the route at each read of the branch, and the daemon stores none of it. | Phase 4's page; a client of another build |
| H7 | The view of the screenshot run is named `workflow-edit`, and the test files are named as *Scope* items 2 to 5 name them. The `check:` lines of `## Rule changes` cite those names. | Each phase's build; `scripts/documents-check.mjs` and the settle, through the `check:` lines |

## What the daemon could do beyond the issue

- **Open the file from a stage that stopped on it.** The daemon knows, from H1, the file and the key a stopped stage's sentence names. The stop in the view could carry "Open file" at that key. No open issue holds it. It is cheap after phase 1 and stands outside the issue, since the stop's record carries a sentence and no field.
- **Name a refused workflow file on the repository's line**, before any work item runs it. Issue #758 holds it, and H1 and the module of *Scope* item 2 are what it calls.
- **Print the same reading from the chain command**, for a file of the working tree. Issue #757 holds it.
- **Say on the work item's line that its branch changed its own module.** Issue #769 holds it. S26 says the rule in the editor before the save and leaves the line to that issue.
- **Tell the work items that run a workflow when their base comes to hold a newer file of it.** The daemon reads every work item's head and base, so it could say on a line that the base's `team` differs from the branch's. No open issue holds it.
- **Read a definition or a document of a workflow's folder as it is edited**, with the refusal of the definition's form in place. No open issue holds it for the window. A comment of issue #757 holds it for the chain command.
- **Make a workflow file from the Owl Chain's**, as a copy a person then edits. No open issue holds it. Issue #759 holds the choice of a workflow for a work item.
- **Name the workflow a stage ran under in the ledger and on the inspection sheet.** Issue #760 holds it, and H6 gives the view the name at the head and not the stage's.

## Rule changes

- add
  file: docs/product.md
  section: File explorer and editor
  to: - **A workflow file and an inspector module open in the Files tab with the loader's refusal in place, before a save.** For a file `agentory/workflows/<name>.json` or `agentory/inspectors/<name>.json` of the worktree, the daemon reads the text the tab draws, saved or not, with the loaders a stage's start reads the committed file with, against what the commit at the branch's head holds beside it. The file's head says the loader's sentence whole, the one a stage would stop with were the text committed. An inspector module is read under the Owl Chain's skeleton, so where the workflow that names it runs another skeleton, a stage's sentence on the module's role names that one. The line of the key the refusal names is marked, or of the nearest key above it that the text holds, and a refusal of the module a workflow names marks the line of `inspector`. The loaders stop at their first refusal, so the head says one at a time. Every other refusal is said in the head alone, as that of a text that holds no JSON, one at the file's top and that of a file named `owl-chain`. A document or a definition the file names that no commit holds is refused, since Owlery follows no change that no commit holds. The reading is taken again as the text changes and where the branch's head moves, and a refusal holds no save.
    check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/daemon-workflow-drafts.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- add
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  to: - **워크플로 파일과 검수자 모듈은 Files 탭에서 열리고, 저장하기 전에 읽는 쪽의 거절이 그 자리에 보입니다.** 워크트리의 `agentory/workflows/<name>.json`이나 `agentory/inspectors/<name>.json` 파일이면, 데몬은 탭이 그린 글을 저장했든 아니든 읽습니다. 단계가 시작할 때 커밋된 파일을 읽는 바로 그 코드로 읽고, 그 파일 옆의 것은 브랜치의 head 커밋이 가진 대로 읽습니다. 파일의 머리는 읽는 쪽의 문장을 그대로 말합니다. 그 글이 커밋되었다면 단계가 멈추면서 말했을 문장입니다. 검수자 모듈은 Owl Chain의 skeleton으로 읽으므로, 그 모듈을 가리키는 워크플로가 다른 skeleton을 돌리면 모듈의 역할을 두고 단계가 말하는 문장은 그 skeleton을 가리킵니다. 거절이 가리키는 키의 줄에는 표시가 서고, 글에 그 키가 없으면 글에 있는 가장 가까운 윗키의 줄에 서며, 워크플로가 가리키는 모듈이 거절되면 `inspector`의 줄에 섭니다. 읽는 쪽은 첫 거절에서 멈추므로 머리는 한 번에 하나를 말합니다. 그 밖의 거절은 머리에서만 말합니다. JSON이 아닌 글, 파일의 맨 위에서 난 거절, 이름이 `owl-chain`인 파일의 거절이 그렇습니다. 파일이 가리키는 문서나 정의를 어떤 커밋도 갖고 있지 않으면 거절됩니다. Owlery는 커밋에 없는 변경을 따르지 않기 때문입니다. 글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 거절은 저장을 막지 않습니다.
    check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/daemon-workflow-drafts.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- add
  file: docs/product.md
  section: File explorer and editor
  to: - **A stage's provider and model, and the inspector module a workflow names, are chosen from menus in the file's head and not typed.** The menus hold what the daemon knows: the providers and the models a stage of a repository's own file may name, and, for the module, `owl-chain` and each module the commit at the branch's head holds. A choice writes the value into the file's text as one edit, which undo takes back, so the text stays the one thing a save writes. A value the file holds that is none of the choices is shown as the file holds it, and is rewritten only at the person's choice. While the text holds no JSON the menus are not offered.
    check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- add
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  to: - **단계의 provider와 모델, 그리고 워크플로가 가리키는 검수자 모듈은 파일 머리의 메뉴에서 고르고, 손으로 치지 않습니다.** 메뉴에는 데몬이 아는 것이 섭니다. 저장소 자신의 파일의 단계가 가리킬 수 있는 provider와 모델이 서고, 모듈 자리에는 `owl-chain`과 브랜치의 head 커밋이 가진 모듈이 하나씩 섭니다. 고르면 그 값이 파일의 글에 한 번의 편집으로 쓰이고, 되돌리기가 그것을 물립니다. 그래서 저장이 쓰는 것은 여전히 글 하나뿐입니다. 파일에 적힌 값이 고를 수 있는 것 가운데 없으면 파일에 적힌 그대로 보이고, 사람이 골랐을 때만 다시 쓰입니다. 글이 JSON이 아닌 동안에는 메뉴가 서지 않습니다.
    check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- add
  file: docs/product.md
  section: File explorer and editor
  to: - **The head of a workflow file or an inspector module says which work items a save changes: the one whose branch the save commits to, and no other.** Each work item reads its workflow and its module at the head of its own branch ([Where a workflow is stored, and how one is shared](aicd.md#where-a-workflow-is-stored-and-how-one-is-shared)). So a save changes the work item it is made in, at that work item's next step, where that work item runs the file, and changes no other work item until the commit reaches that work item's branch through its base. The head says whether the work item runs the file, names the repository's other work items whose own branch chooses a workflow or a module of the same name, and, for the module the work item is inspected under, says that a commit of the branch that changes it stops the work item's broad gate and inspection ([What holds for every workflow](aicd.md#what-holds-for-every-workflow) 1). A work item's view names its workflow and its module among its facts, each with "Open file" where the file is the repository's own.
    check: apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/workflow-edit.test.ts
- add
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  to: - **워크플로 파일이나 검수자 모듈의 머리는 저장이 어느 작업 항목을 바꾸는지 말합니다. 저장이 커밋되는 브랜치의 작업 항목 하나이고, 다른 것은 없습니다.** 작업 항목은 저마다 자기 브랜치의 head 커밋에서 워크플로와 모듈을 읽습니다([워크플로를 두는 곳과 나누는 법](aicd.ko.md#워크플로를-두는-곳과-나누는-법)). 그래서 저장은 그 저장을 한 작업 항목이 그 파일을 돌릴 때 그 작업 항목을 다음 단계부터 바꾸고, 다른 작업 항목은 그 커밋이 base를 거쳐 그 작업 항목의 브랜치에 닿기 전까지 바꾸지 않습니다. 머리는 이 작업 항목이 그 파일을 돌리는지 말하고, 저장소의 다른 작업 항목 가운데 자기 브랜치가 같은 이름의 워크플로나 모듈을 고르는 것의 이름을 댑니다. 이 작업 항목을 검수하는 모듈이면, 브랜치의 커밋이 그 모듈을 바꾸면 이 작업 항목의 전체 검사와 검수가 멈춘다는 것도 말합니다([모든 워크플로에 성립하는 것](aicd.ko.md#모든-워크플로에-성립하는-것) 1). 작업 항목의 화면은 그 워크플로와 모듈을 사실 가운데 적고, 파일이 저장소 자신의 것이면 "Open file"을 붙입니다.
    check: apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/workflow-edit.test.ts
- remove
  file: docs/aicd.md
  section: What no code reads yet
  from: The window's editor of a workflow and of an inspector module is issue #350's, in the milestone `workflows: a person's own, and shared`.
- remove
  file: docs/aicd.ko.md
  section: 아직 어떤 코드도 읽지 않는 것
  from: 창에서 워크플로와 검수자 모듈을 고치는 편집기는 마일스톤 `workflows: a person's own, and shared`에 있는 이슈 #350의 것입니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | The reading of a workflow file or an inspector module | In the head of the file being edited, on a line of its own under the head's other lines, for a file the daemon names as a workflow file or an inspector module: one sentence the person can select. Where the loaders read the text, it says so in `--ink-muted` and names what they read. Where they refuse it, it is the loader's sentence in `--state-failed`, and the line the refusal marks, where it marks one, stands on `--mark`, as a finding's lines do. Where no reading was made, it says why in `--ink-muted`. Before the first answer it says in `--ink-muted` that the text is being read. While a changed text waits for its reading, the sentence of the text before it stays in `--ink-muted`, and the mark stays on its line. | — | — | — | — | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 워크플로 파일이나 검수자 모듈의 읽기 | 고치는 파일의 머리에서, 머리의 다른 줄들 아래 따로 선 줄입니다. 데몬이 워크플로 파일이나 검수자 모듈이라고 밝힌 파일에 서고, 사람이 골라 잡을 수 있는 한 문장입니다. 읽는 쪽이 글을 읽으면 `--ink-muted`로 그렇다고 말하고 읽은 것을 댑니다. 읽는 쪽이 거절하면 그 문장이 `--state-failed`로 서고, 거절이 표시하는 줄이 있으면 그 줄은 발견의 줄처럼 `--mark` 위에 섭니다. 읽지 못했으면 `--ink-muted`로 그 까닭을 말합니다. 첫 답이 오기 전에는 글을 읽는 중이라고 `--ink-muted`로 말합니다. 바뀐 글이 읽기를 기다리는 동안에는 그 앞 글의 문장이 `--ink-muted`로 남고, 표시도 그 줄에 남습니다. | — | — | — | — | — |
- add
  file: docs/design.md
  section: Components and their states
  to: | The choices of a workflow file or an inspector module | Under the reading, one row for each stage the text holds: the stage's name in `--font-fact` and `--ink-muted`, then a menu for its provider and one for its model, each in the form of a field. A workflow file's rows end with one for its inspector module. A value the file holds that is none of the choices stands in its menu, named as not offered. Where the menus cannot be offered, one sentence in `--ink-muted` stands in their place. | As a field | As a field | — | The ring on a menu. Tab moves through the menus in the order of the rows. | Each menu while the file is read-only |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 워크플로 파일이나 검수자 모듈에서 고르는 것 | 읽기 아래에, 글에 있는 단계마다 한 줄이 섭니다. 단계의 이름이 `--font-fact`와 `--ink-muted`로 서고, 그 뒤에 provider의 메뉴와 모델의 메뉴가 각각 필드의 꼴로 섭니다. 워크플로 파일이면 마지막 줄에 검수자 모듈의 메뉴가 섭니다. 파일에 적힌 값이 고를 수 있는 것 가운데 없으면, 그 값이 고를 수 없는 값이라는 말과 함께 메뉴에 섭니다. 메뉴를 내놓을 수 없으면 그 자리에 `--ink-muted`로 한 문장이 섭니다. | 필드와 같습니다 | 필드와 같습니다 | — | 메뉴에 고리가 섭니다. Tab은 줄의 순서대로 메뉴를 옮겨 갑니다. | 파일이 읽기 전용인 동안 모든 메뉴 |
- add
  file: docs/design.md
  section: Components and their states
  to: | What a save of a workflow file or an inspector module changes | In the head of the file, under the reading and the choices: in `--ink-muted`, whether a save changes this work item, then the titles of the other work items whose own branch chooses a file of the same name. They take a little over three lines at most, the last one cut, and scroll past them. Where the file is the module the work item is inspected under, a sentence in `--state-waiting` follows. In a low window the whole head takes at most 65% of the file's place and scrolls, so the text keeps the rest. In a view's facts, the rows of the work item's workflow and of its inspector module, each a fact of a view, with "Open file", a button and not the main button, at the row's end where the file is the repository's own. | — | "Open file" on `--pressed` | — | The ring on "Open file" | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 워크플로 파일이나 검수자 모듈의 저장이 바꾸는 것 | 파일의 머리에서, 읽기와 고르는 것 아래에 섭니다. 저장이 이 작업 항목을 바꾸는지와, 자기 브랜치가 같은 이름의 파일을 고르는 다른 작업 항목들의 제목이 `--ink-muted`로 섭니다. 많아도 세 줄을 조금 넘는 높이까지만 차지하고, 마지막 줄은 잘려 보이며, 그 뒤는 스크롤됩니다. 파일이 이 작업 항목을 검수하는 모듈이면 그 아래에 한 문장이 `--state-waiting`으로 섭니다. 낮은 창에서는 머리 전체가 파일 자리의 65%까지만 차지하고 스크롤되어, 나머지는 글이 차지합니다. 화면의 사실에는 작업 항목의 워크플로와 검수자 모듈의 줄이 화면의 사실 한 줄의 꼴로 서고, 파일이 저장소 자신의 것이면 줄 끝에 주 단추가 아닌 단추 "Open file"이 섭니다. | — | "Open file"이 `--pressed` 위에 섭니다 | — | "Open file"에 고리가 섭니다 | — |
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: a file of the work item at work held read-only,
  to: a file of the work item at work held read-only, a workflow file the loaders refuse open in a work item's Files tab,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 일하는 중인 작업의 파일을 읽기 전용으로 붙든 화면,
  to: 일하는 중인 작업의 파일을 읽기 전용으로 붙든 화면, 읽는 쪽이 거절하는 워크플로 파일을 작업의 Files 탭에 연 화면,
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a workflow file of the repository's own that the loaders refuse.** Before the app starts, the run commits, in one work item's worktree, a workflow file whose stage names a model the loaders refuse. The view `workflow-edit` opens that file in the work item's Files tab, so the shot shows the loader's sentence in the file's head and the marked line, with whatever else the head holds of the file.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 읽는 쪽이 거절하는, 저장소 자신의 워크플로 파일이 있습니다.** 앱이 시작하기 전에, 실행은 한 작업의 워크트리에 워크플로 파일 하나를 커밋합니다. 그 파일의 단계는 읽는 쪽이 거절하는 모델을 가리킵니다. 화면 `workflow-edit`는 그 파일을 그 작업의 Files 탭에 엽니다. 그래서 사진에는 파일 머리에 선 읽는 쪽의 문장과 표시된 줄이, 머리가 그 파일에 대해 가진 다른 것과 함께 보입니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that the window's editor of a workflow and of an inspector module is this issue's and not yet built | `docs/aicd.md` *What no code reads yet*, and `docs/aicd.ko.md` under its Korean twin of that heading | The three items of `## Rule changes` on `docs/product.md` *File explorer and editor* state what the window then does. |

Framed 2026-12-23 by framer, before the build.
