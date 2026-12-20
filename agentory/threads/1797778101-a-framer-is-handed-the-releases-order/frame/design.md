# Design: a framer of a release's work item is handed the order the person gave the release (#1250)

## Grounding

The tree as read at `4e73ee74c`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **A work item's build waits until the pull request of each work item its frame says it is built after has merged into its base** | A framer judges which work a build waits for, and the daemon's code reads the `build-after:` block alone, because which item a build waits for is a judgment of meaning. So this work hands the order to the framer, and no code reads the order to hold a build (*Scope*, out, item 9). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **A person's press opens a release from a milestone's issues** | A release's work items are the repository's work items whose base branch is the release's branch, and the daemon keeps the release, with the order the person gave, in `releases.json`. *Scope* item 1 reads the release by that rule and changes none of it. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **Where the work item's routing names a framer and the branch holds no build** | In a pane the chain command hands no framer, so a pane's frame has no prompt of the daemon's to carry the order (*Scope*, out, item 10). |
| `docs/architecture.md` *Overall layout*, the bullet that opens **Each subject of the code stands in a module of its own** | Where the words of the new paragraph stand, decided in `frame/plan.md` *Alternatives considered*, row 5. |
| `docs/testing.md` *The layers*, the paragraph that opens **A behaviour is tested at the lightest layer that can show it, once** | What the paragraph holds for each input is shown by calls of the prompt in a `logic` file, and one case that starts a daemon holds that a release the daemon keeps reaches the frame stage's prompt (*User scenarios & acceptance*, the *Verifiable how* cells). |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet that opens **A unit of work stays small enough to finish, check and merge before what it stands on moves** | A probe measures a mechanism's saving before any party builds it. The read of GitHub's list of what blocks an issue was measured (G6) and is cut from this work (`frame/questions.md` Q1). |

| # | Fact | Label, and what gave it |
|---|---|---|
| G1 | What produces the gap the issue reports is what the issue asks to change. `apps/desktop/src/daemon/daemon-chain-run.ts` hands the frame stage the release that `apps/desktop/src/daemon/daemon-releases.ts` finds for the repository and the work item's base branch. `apps/desktop/src/daemon/stages-before-build.ts` takes that release's version and the issue of the version's move alone, and `apps/desktop/src/daemon/chain/prompts.ts` writes from them the line of the version's move and nothing else of the release. | read: the three files |
| G2 | The daemon reads an entry of `releases.json` as a release only where its `order` is a text, its `issues` are whole numbers and the issue of the version's move is one of them. So each release the frame stage is handed holds an order, which may be empty, and one issue or more, and no entry in an older form without `order` reads as a release. | read: `apps/desktop/src/daemon/releases.ts` |
| G3 | An opening's press is refused where the order is no text, and is taken where the order is an empty text. | read: `apps/desktop/src/daemon/release-opening.ts` |
| G4 | The tree holds a builder of a fence that no line of the quoted text closes, which the prompt of a batch of comments uses for words a person wrote. | read: `apps/desktop/src/daemon/issue-record.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts` |
| G5 | A case that starts a daemon on the fake adapter reads the prompt its frame stage hands the framer session, for the work items of a release opened against the stand-in `gh`. | read: `apps/desktop/test/daemon-releases.test.ts`, the case of scenario A5 of #919 |
| G6 | On 2026-12-20 GitHub's list of what blocks an issue was empty for each issue of this repository that the probe read: issue #917, each open issue of the milestone `release: 0.15.0`, and the repository's 100 newest issues, none of which held an entry in either direction. | executed: `gh api repos/:owner/:repo/issues/<N>/dependencies/blocked_by --jq length` for #917 and for each issue `gh issue list --milestone "release: 0.15.0"` printed; `gh api graphql` over `repository.issues(first: 100, orderBy: {field: CREATED_AT, direction: DESC})` with `blockedBy(first: 1) { totalCount }` and `blocking(first: 1) { totalCount }` |
| G7 | The places that state what a framer judges the `build-after:` block from, or what the frame stage's prompt carries of a release, are: `apps/desktop/role-bundle/agents/framer.md` *A frame names the work its build waits for* (*Scope* item 2); `docs/architecture.md` and `docs/architecture.ko.md`, the paragraph of the first row of the table above (`## Rule changes`); the comments above the units of `apps/desktop/src/daemon/chain/prompts.ts` and `apps/desktop/src/daemon/stages-before-build.ts` that build the frame stage's prompt (*Scope* item 5); and the cases of `apps/desktop/test/chain-prompts.test.ts` and `apps/desktop/test/role-bundle-frame.test.ts` (*Scope* item 4). `apps/desktop/role-bundle/skills/implement/framing.md` *Order of work*, step 2, holds as it stands, since it sends the judgment of the block to the definition's rule and names no source of its own. `docs/aicd.md` *The record blocks* holds as it stands, since it states the block's form and who reads it. The search is a sample (`frame/plan.md` *Alternatives considered*, row 12). | executed: `git grep -n "build-after" -- apps/desktop/role-bundle apps/desktop/src docs/aicd.md docs/architecture.md docs/roadmap.md`, and `grep -n "frame stage" docs/architecture.md docs/aicd.md docs/roadmap.md docs/testing.md`; each place it printed was read |
| G8 | `scripts/file-sizes.mjs` names a file under `apps/desktop/src` and `apps/desktop/test` past 800 lines and refuses one past 1,000. At the commit read, `apps/desktop/test/chain-prompts.test.ts` holds 758 lines, `apps/desktop/src/daemon/chain/prompts.ts` 732, `apps/desktop/src/daemon/stages-before-build.ts` 607 and `apps/desktop/src/daemon/release-opening.ts` 163. | read: `scripts/file-sizes.mjs`; executed: `wc -l` on the four files |
| G9 | Issue #1239, the owner's opening of a release from the built app against GitHub itself, was open on 2026-12-20. | executed: `gh issue view 1239` |

## Scope

In:

1. The frame stage's prompt of a work item of a release gains one paragraph that carries the order the person gave the release and the release's issues in that order, with the results A1 to A6. The release is the one the frame stage is handed today (G1). The paragraph's words stand in `apps/desktop/src/daemon/release-opening.ts`, `apps/desktop/src/daemon/chain/prompts.ts` places them, and `apps/desktop/src/daemon/stages-before-build.ts` hands the prompt the release's order and issues.
2. The rule *A frame names the work its build waits for* of `apps/desktop/role-bundle/agents/framer.md` says what A7 states.
3. The operations of `## Rule changes`, written into `docs/architecture.md` and `docs/architecture.ko.md`.
4. The cases that hold A1 to A8, and the assertion of `apps/desktop/test/role-bundle-frame.test.ts` that quotes the rule of item 2, which takes the rule's new text.
5. The comments of the units the build changes that state what the frame stage's prompt carries.

Out:

6. The read of GitHub's own list of what blocks an issue, which the issue's last line asks for. The list was empty for each issue the probe read (G6), so the read would hand a framer of this repository nothing today, and it is one more input with failures of its own: a `gh` that is absent or not signed in, a host that keeps no such list, and a read that fails. `frame/questions.md` Q1 holds the cut.
7. The prompt of the reframe after a round. The issue names the frame stage's prompt, and a reframe folds a round's findings into a frame whose block a framer already judged with the order.
8. Which release a work item belongs to. This work reads the release the frame stage is handed and changes no rule of it. Issue #1672 changes that rule (`frame/plan.md` *Overlap with the release*).
9. Code that reads the order to hold a build, or to check a frame's block against it. The first *Grounding* clause gives that judgment to the framer.
10. A chain in a pane, which hands no framer and has no prompt (the third *Grounding* clause).
11. The window. No view, dialog or message of a client changes.

## User scenarios & acceptance *(mandatory)*

In each row the frame stage is the daemon's, and "the paragraph" is the paragraph of *Scope* item 1.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1, a work item of a release | Given a release the daemon keeps whose order is a text that is not blank, and a work item of the repository whose base branch is the release's branch. When the daemon builds its frame stage's prompt. Then the prompt holds the paragraph: it names the text as the order the person gave the release, quotes the text whole, each line as the release keeps it, and lists the release's issues in the release's order, each as `#<N>`. It stands before the ask for the `build-after:` block. | A case of the prompt in a `logic` file, and one case that starts a daemon which keeps a release and reads the prompt its frame stage hands the framer session (G5). |
| A2, an order alone is no prerequisite | Given A1. Then the paragraph says that the order is one more source for the `build-after:` block, and that a place earlier in the order alone holds no build back. | The case of the prompt of A1. |
| A3, a work item of no release | Given a work item for whose repository and base branch the daemon keeps no release: a base branch that is no release's, no base branch, or a `releases.json` the daemon set aside at its start. Then the prompt is, byte for byte, the prompt it is at the commit read, and holds no word of the paragraph. | A case of the prompt in a `logic` file that compares the two prompts. |
| A4, the person gave no order | Given a release whose order is empty or holds white space alone. Then the paragraph says that the person gave the release no order, quotes nothing, and lists the release's issues in the release's order. | A case of the prompt. |
| A5, an order that holds a fence | Given an order that holds a line of backticks, or lines a reader of Markdown takes for a heading or a list. Then the quoted text ends where the order ends, and the prompt's paragraphs after it read as they do in A1. | A case of the prompt. |
| A6, the same for each work item of the release | Given the work item whose issue the release names for the version's move, a work item whose issue is none of the release's issues, and a work item that names no issue. Then each one's prompt holds the same paragraph, and the first also holds the line of the version's move, unchanged. The paragraph stands whatever state the release is in. | A case of the prompt. |
| A7, the framer's definition | The rule *A frame names the work its build waits for* of `apps/desktop/role-bundle/agents/framer.md` says that the order a prompt carries is one more source the block is judged from, that a dependency no issue states may be written there, and that an order alone is no prerequisite, because the tracks of a release run beside each other: the framer names an issue of the order only where the build cannot start without its work. | A case that reads the definition in the tree, in `apps/desktop/test/role-bundle-frame.test.ts`. |
| A8, an order that changes, and a stage that starts again | Given a release whose order or issues change between two frame stages of a work item, or a frame stage that was stopped and starts again. Then each prompt carries what the release holds when that prompt is built. | The daemon case of A1 builds the prompt from the kept release; review reads that the prompt is built from the release at each stage and that nothing stores the paragraph. |

## User flow

The work changes no flow a user follows: it changes the text the daemon hands a framer session, and no step a person takes in the window or in a terminal.

## Data & interfaces

The work has no handover. Its one phase writes the paragraph and the rule of the definition together, the definition names the order by what the prompt carries and matches no spelling of the paragraph, and no program reads the prompt's text.

## What the daemon could do beyond the issue

| Part | Cheap and inside the issue's scope |
|---|---|
| The daemon reads GitHub's own list of what blocks an issue and hands it to the framer beside the order. The issue's last line asks for it. | No. *Scope*, out, item 6, and `frame/questions.md` Q1. |
| The prompt of the reframe after a round carries the order too, so a reframe that rewrites the block judges it with the order as it stands then. | Cheap, and outside the issue's items (*Scope*, out, item 7). |
| At a frame's commit the daemon names, as a notice that refuses nothing, each issue the release's order places before the work item's own in one track and the block does not name. | No. It needs the tracks in a form the code reads, which the order as a person's text is not, and a reading guessed from words is reported and never used to block. |
| Where a release's order or issues change after a work item's frame is committed, the daemon names each committed frame that was judged against the earlier order. | No. It needs the order each frame was judged against kept with the frame. |
| The frame stage's prompt carries each sibling's committed `build-after:` block, which the daemon already reads, so a framer sees at the frame that two work items would wait for each other. | No. It adds a read of each sibling's plan to the frame stage and a paragraph of its own. |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A framer reads its work item's issue, the issue and the frame of each other work item of the base, and its own *Overlap with the release*, and judges which of them the build cannot start without: an item whose work the build reads, changes or adds to.
  to: A framer reads its work item's issue, the issue and the frame of each other work item of the base, the order the person gave the release where the work item is a release's, and its own *Overlap with the release*, and judges which of them the build cannot start without: an item whose work the build reads, changes or adds to. The frame stage's prompt of a release's work item carries that order as the release keeps it, with the release's issues in the person's order, because a dependency that no issue states is written there, and the prompt of a work item of no release carries neither. Where the release took a milestone that stood on GitHub, the prompt also quotes the description a person wrote on that milestone, with its title and address, since a release's order may be written there before the release opens: the opening keeps that description on the release as it read it before adding its paragraph, so the frame stage makes no call to GitHub for it. An order alone is no prerequisite: the tracks of a release run beside each other, so a framer names an issue of the order only where the build cannot start without its work.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts
  to: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: framer는 자기 작업의 이슈, 같은 base의 다른 작업마다의 이슈와 설계, 자기 설계의 *Overlap with the release*를 읽고, 그 가운데 무엇이 없으면 구현을 시작할 수 없는지 판단합니다. 구현이 읽거나 바꾸거나 덧붙이는 대상을 만드는 작업이 그런 작업입니다.
  to: framer는 자기 작업의 이슈, 같은 base의 다른 작업마다의 이슈와 설계, 작업이 릴리스의 작업이면 사람이 그 릴리스에 준 순서, 자기 설계의 *Overlap with the release*를 읽고, 그 가운데 무엇이 없으면 구현을 시작할 수 없는지 판단합니다. 구현이 읽거나 바꾸거나 덧붙이는 대상을 만드는 작업이 그런 작업입니다. 릴리스의 작업이면 설계 단계의 프롬프트가 그 순서를 릴리스가 보관한 그대로, 릴리스의 이슈를 사람이 준 순서대로 함께 담습니다. 어느 이슈에도 적히지 않은 의존 관계가 그 순서에 적히기 때문입니다. 릴리스의 작업이 아닌 작업의 프롬프트는 둘 다 담지 않습니다. 릴리스가 GitHub에 이미 있던 마일스톤을 썼으면 프롬프트는 사람이 그 마일스톤에 적은 설명도 마일스톤의 제목, 주소와 함께 인용합니다. 릴리스가 열리기 전에 릴리스의 순서가 거기에 적힐 수 있기 때문입니다. 릴리스를 열 때 그 설명을 자기 문단을 붙이기 전에 읽은 그대로 릴리스에 보관하므로, 설계 단계는 그 설명 때문에 GitHub를 부르지 않습니다. 순서만으로는 선행 조건이 되지 않습니다. 릴리스의 트랙들은 나란히 진행되므로, framer는 그 작업이 없으면 구현을 시작할 수 없을 때에만 순서에 있는 이슈를 적습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts
  to: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/release-opening.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/role-bundle-frame.test.ts

## Removes

- nothing
  why: the work adds a paragraph to a prompt, a sentence to a rule and a field to a taken milestone's record, and takes no code, case, rule or copy out of the tree. It adds no gate, check, hook, CI step, line grammar, label or mark, so it owes no removal in return.

Framed 2026-12-20 by framer, before the build.
