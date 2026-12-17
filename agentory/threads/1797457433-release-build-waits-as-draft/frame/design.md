# Design: the release the daemon opened says that its build waits as a draft (#1261)

## Grounding

The tree as read at `77ade5581`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **Once every work item of a release that is not archived has merged** | The dialog "Open a release" lists each release with its tag and merge commit once it closed, and publishing the GitHub Release the package workflow drafts stays the person's. So the press of *Scope* item 2 opens the draft's page and publishes nothing, and the sentence this work adds goes into that paragraph by `## Rule changes`. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the paragraph opening **The inbox shows each draft release of a repository whose person can push to it** | When the daemon reads a repository's drafts, that it reads the newest 100 releases, that a person who cannot push is shown none, and that a failed read keeps the last read that succeeded. Rows A3, A5 and A6 stand on it, and *Scope* item 5 keeps those reads as they are. |
| `docs/design.md` *Principles*, rule 8, and *Components and their states*, the row "A button" | A change that needs a form the document does not state adds its row first. The press of *Scope* item 2 takes the form of "A button", as the row's "Continue" already does, so this work adds no form (`frame/plan.md` row D8). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work changes what the dialog draws, so its pull request carries the shots of the view `release`. The paragraph opening **The screenshot run's stand-in for `gh` answers the daemon's read of the repository's draft releases** fixes the stand-in's answer and the view `drafts`, which *Scope* item 4 keeps. |
| `docs/testing.md` *The runs of a work item* | The commands of the phase's *Verified by* cell. |
| `CLAUDE.md` *Work items across sessions and machines*, the item opening **A heavy check runs where its input changed** | The screenshot run applies, because the change touches a path the `screenshots` entry of `Check inputs` selects (G8). |

- **G1** (`executed`). GitHub gives a draft's tag as the release's tag exactly. `gh api graphql -F owner='{owner}' -F name='{repo}' -f query='<DRAFTS_QUERY of apps/desktop/src/daemon/draft-releases.ts>'`, run in `<root>` on 2026-12-17, printed `ADMIN` and, among its nodes, `v0.9.0 true https://github.com/MichaelYcJo/owlery/releases/tag/untagged-ef029f1f310380d3c716`. `apps/desktop/src/shared/protocol-release.ts` names a release's tag `v<version>`. So a draft whose `tag` equals that name is the GitHub Release of the release's tag. This is a structural assumption of the plan.
- **G2** (`read`). `apps/desktop/src/shared/protocol-repository.ts` and `apps/desktop/src/daemon/daemon-drafts.ts` define what `Repository.drafts` holds, which is H1 of #811. It is absent until a read succeeds, absent from a daemon of an earlier build and from one whose switch is off, and `[]` where the person cannot push. A failed read keeps the drafts of the last read that succeeded and adds `draftsFailure`. The drafts come newest first by `createdAt`. This is a structural assumption of the plan: the window already holds every fact the join needs.
- **G3** (`read`). `apps/desktop/src/renderer/renderer.ts` draws the dialog again whenever the lists change while the dialog is open, and `apps/desktop/src/daemon/daemon-drafts.ts` sends the lists again whenever a read changes a repository's drafts. This is a structural assumption of the plan: row A6 needs no new message.
- **G4** (`read`). Why the dialog does not say it: `apps/desktop/src/renderer/view/release.ts` makes the row of a release from the `ListedRelease` alone and reads no draft. That code is what the issue asks to change, so the work changes it.
- **G5** (`read`). A `ListedRelease`'s `repo` is its repository's folder, and the dialog keeps only the releases whose `repo` is the folder of the repository it is open on (`apps/desktop/src/renderer/view/release.ts`, `apps/desktop/src/renderer/release-dialog.ts`). So the join reads the drafts of that one repository.
- **G6** (`read`). `.github/workflows/package.yml` makes a draft of a pushed tag only where no release of the tag stands, and uploads to the one that stands otherwise. Two drafts of one tag are made by a person on GitHub alone (row A2).
- **G7** (`read`). The screenshot scene at `77ade5581`. `apps/desktop/test/screenshots-scene.ts` keeps three releases: 0.1.0 closed and tagged, 0.2.0 closing, and 0.2.1 open. The stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers the drafts read with drafts of `v0.3.0`, `v0.2.1` and `v0.2.0` and a published `v0.1.0`. `apps/desktop/test/screenshots-release.ts` types the version 0.3.0. So no closed release of the scene has a draft, and *Scope* item 4 has the build give it one.
- **G8** (`read`). In `agentory/config.json`, the `screenshots` entry of `Check inputs` selects `apps/desktop/src/renderer/`, and the `test:app` entry selects `apps/desktop/src/`.
- **G9** (`executed`). `wc -l` at `77ade5581` gave 300 lines for `apps/desktop/src/renderer/release-dialog.ts`, 249 for `apps/desktop/src/renderer/view/release.ts` and 182 for `apps/desktop/test/view-release.test.ts`. `scripts/file-sizes.mjs` sets a guide of 800 lines and a limit of 1000. The work stays under both.
- **G10** (`executed`, 2026-12-17). `gh release list --limit 8` in `<root>` listed the GitHub Releases of `v0.5.0` to `v0.9.0` as `Draft`. The run on the real path in the phase's *Verified by* cell joins a version that reads draft when that run takes place.
- **G11** (`read`). The policy root `docs/` holds no index, `docs/README.md`. Each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition.
- **G12** (`read`). `docs/design.md` *Components and their states* holds no row for the dialog "Open a release". The dialog's own buttons in a release's row take the class `quiet` of `apps/desktop/src/renderer/index.html`, which is the form of "A button".

## Scope

1. **In.** `apps/desktop/src/renderer/view/release.ts` makes the row of a closed release say rows A1 to A7. It joins the release to the draft releases of the dialog's repository by the release's tag, and it gives the address the press opens. `frame/plan.md` row D6 places the join in this file.
2. **In.** `apps/desktop/src/renderer/release-dialog.ts` draws the press in the release's row, in the form of "A button". The press opens the draft's address through the window's `openLink`, as the inbox's draft row does in `apps/desktop/src/renderer/drafts.ts`.
3. **In.** The operations of `## Rule changes`, which the build writes into both editions of `docs/architecture.md`.
4. **In.** The screenshot run's view `release` shows a closed release whose tag a draft of the stand-in names, with its sentence and its press. The stand-in's answer to the drafts read and the view `drafts` stay as `docs/design.md` *A pull request that changes the window carries its screenshots* states them. The shots go under the work item's `screenshots/`.
5. **Out: the daemon.** The work adds no read, no message and no field of `Repository` or `ListedRelease`, and it does not change when the daemon reads drafts. The dialog draws from the lists the daemon already sends (G2, G3, `frame/plan.md` row D1).
6. **Out: the count of the work items merged since the last published release.** The issue's opening names that count, but its *Done when* does not, and the count needs a read of what was published, which the drafts read throws away. It is drafted as a follow-up.
7. **Out: publishing a draft from the window.** #1259 holds that, and Owlery publishes no release (`docs/product.md`).
8. **Out: a tag whose package run failed.** #1260 holds that, and `frame/plan.md` *Overlap with the release* orders the two.
9. **Out: a row of `docs/design.md` for the dialog "Open a release" as a whole.** The dialog has had no row since #919 (G12). The press needs no new form (`frame/plan.md` row D8), and the missing row is drafted as a follow-up.
10. **Out: the inbox's group of drafts.** It keeps listing every draft, those this work names in the dialog among them.

## What the daemon could do beyond the issue

- The daemon first sees a closed release's new draft at its next read of drafts. It could read the repository's drafts once a run of the package workflow of a release's tag ends, so the dialog and the inbox show the draft minutes earlier. That read of the workflow's run is #1260's subject, so it is offered to #1260's frame and not built here.
- The drafts read already brings the newest 100 releases, the published ones among them, and throws the published ones away. Kept, they would let the dialog say that a closed release's build was published, and when. They would also give the count of the work items merged since the last published release that *Scope* item 6 leaves out. This is drafted as one follow-up.
- The inbox's draft row could name the release Owlery closed for that draft, which is the same join read the other way. That changes the inbox's group, which #1260 also changes, so it is drafted as a follow-up and not taken here.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The build waits as a draft | Given a release in state `closed`, and the repository's drafts as the daemon last read them hold one whose `tag` equals the release's tag `v<version>`. When the dialog "Open a release" lists it, then its row still says its tag and merge commit, and then says that its build waits as a draft on GitHub to be published. The row offers one press, and the press opens that draft's page in the browser. The press says to a pointer what it opens. | A case of `apps/desktop/test/view-release.test.ts`; the view `release` of the screenshot run; the run on the real path of the phase's *Verified by* cell |
| A2 Two drafts of one tag | Given two drafts of the release's tag, when the dialog lists the release, then the row says A1 once, and its press opens the newest draft by when GitHub made it, which is the first of the drafts in the order the daemon sends them. | A case of `apps/desktop/test/view-release.test.ts` |
| A3 No draft of the tag | Given a closed release whose tag no draft names, then its row says what it says at `77ade5581` and offers no press. That holds where the release's GitHub Release is published or was never made. It also holds where `drafts` is `[]` because the person cannot push, and where `drafts` is absent: before a read succeeded, from a daemon of an earlier build, or from one whose switch is off. | A case of `apps/desktop/test/view-release.test.ts`; the closed release of the screenshot scene whose stand-in release is published |
| A4 A release not closed | Given a release in state `opening`, `open` or `closing`, or in a state a later build gave it, whose tag a draft names, then its row says nothing of the draft and offers no press for it. The inbox's group still lists the draft. | A case of `apps/desktop/test/view-release.test.ts`; the closing and the open release of the screenshot scene, whose tags the stand-in's drafts name |
| A5 A read that failed | Given the latest read of the repository's drafts failed, then the row says A1 or A3 from the drafts of the last read that succeeded, and the dialog says nothing of the failure. The inbox's group says it. | The built-app case of `apps/desktop/test/draft-releases-view.test.ts` that reads a failed read with the dialog open |
| A6 Published while the dialog is open | Given the dialog is open on a row that says A1. When the person publishes the draft on GitHub and the daemon's next read succeeds, then the row loses the sentence and the press without the dialog being closed and opened again. When a read brings a draft of a closed release's tag, the row gains them the same way. | G3 for the redraw; the built-app case of `apps/desktop/test/draft-releases-view.test.ts` that publishes the draft with the dialog open, and a case of `apps/desktop/test/view-release.test.ts` for the row before and after the drafts change |
| A7 Another repository's draft | Given another repository holds a draft of the same tag, then the row of this repository's release does not take it. | The built-app case of `apps/desktop/test/draft-releases-view.test.ts` whose second repository holds a draft of the same tag |
| A8 Owlery publishes nothing | A press opens the draft's page alone. Owlery publishes, edits and deletes no release, and the press makes no call of `gh`. | Reading `apps/desktop/src/renderer/release-dialog.ts` at review; the rule of `docs/product.md` cited in `## Grounding` |

## Data & interfaces

The work has no handover. It reads `Repository.drafts` as H1 of #811 defines it (G2) and `ListedRelease` as #919 and #1107 define it. It writes nothing that another phase or another program reads, and a person reads only the window's words, which rows A1 to A8 state.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The dialog lists each release with what its close waits for, its pull request while it closes, and its tag and merge commit once it closed.
  to: The dialog lists each release with what its close waits for, its pull request while it closes, and its tag and merge commit once it closed. Where the repository's draft releases, as the daemon last read them, hold one of a closed release's tag, the release's row also says that its build waits as a draft on GitHub to be published, and offers a press that opens the newest such draft's page in the browser. A release that has not closed says nothing of a draft of its tag, since no build of the tag stands before the close tags it.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 대화 상자는 릴리스마다 닫는 일이 기다리는 것과, 닫는 동안의 PR과, 닫힌 뒤의 태그와 머지 커밋을 보입니다.
  to: 대화 상자는 릴리스마다 닫는 일이 기다리는 것과, 닫는 동안의 PR과, 닫힌 뒤의 태그와 머지 커밋을 보입니다. 데몬이 마지막으로 읽은 저장소의 초안 릴리스 가운데 닫힌 릴리스의 태그로 된 것이 있으면, 그 릴리스의 행은 빌드가 GitHub에서 초안으로 공개를 기다린다고도 말하고, 그런 초안 가운데 가장 새것의 페이지를 브라우저로 여는 버튼을 둡니다. 닫히지 않은 릴리스는 제 태그의 초안을 말하지 않습니다. 닫는 일이 태그를 달기 전에는 그 태그의 빌드가 없기 때문입니다.

## Removes

- nothing
  why: The work adds a sentence and a press to the row of a closed release and takes nothing out of the tree. It adds no gate, check, hook, mark or rule.

Framed 2026-12-17 by framer, before the build.
