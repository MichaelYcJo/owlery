# Design: Owlery still writes the records root's marker as IADD after its readers take the AICD line (#1480)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The root and its configuration*, the bullet opening **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** | It says the IADD line is the marker Owlery writes. Once the setup and the move write the AICD line, the bullet states the wrong writer, so `## Rule changes` rewrites it in both editions (*Scope* item 7). |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **When a repository is first connected, the place for records and the PR check are created together, in one commit the person reads first.** | It says a committed file is kept as it is. The setup now writes Owlery's workflow over a committed one pinned before the first release whose check takes the AICD line (*Scope* item 2), so `## Rule changes` adds that exception in both editions. The bullet names the marker by its role ("AICD's marker") and spells no line, so the rest of it holds. |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **A repository whose records stand in the earlier form moves to AICD's forms in one commit the person reads first.** | It says the move "rewrites its marker" and spells no line, so it holds when the move writes the AICD line (*Scope* item 1). |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **A repository whose workflow fetches the check of an older Owlery than the app says so on its row, and a commit the person reads first moves the check.** | It lists what the move's sentence says of an older check. The sentence of H4 joins that list, so `## Rule changes` adds it in both editions (*Scope* item 3). |
| `docs/architecture.md` *What each session loads*, the rule opening **Where the person's Claude Code also loads a plugin that routes the work, a pane's route is still the one Owlery asks, and Owlery's two heads say so.** | It says "Owlery's root opens with the same marker" as the plugin's release 0.42.1 reads. A root the setup writes after this work opens with the AICD line, which that release does not read (G9), so `## Rule changes` rewrites the clause in both editions. |
| `docs/testing.md` *The runs of a work item* | The runs each phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, the slowed run of a `process` or `daemon` file whose cases a phase adds or changes, and the built-app files in one batch where a phase changes `apps/desktop/src/` or `apps/desktop/role-bundle/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` selects. |

**G1. What writes the IADD line.** Executed: `git grep -n -e 'keeps in agentory' --or -w -e MARKER --or -w -e ROOT_MARKERS --or -w -e MARKERS d0c815568 -- . ':!agentory/threads' ':!apps/desktop/test'`, each line read. One constant in `apps/desktop/src/shared/protocol-repository.ts` holds `# What IADD keeps in agentory/` as the line Owlery writes, and two writers take it: `apps/desktop/src/daemon/records-place.ts`, for the `README.md` of a root the setup creates, and `apps/desktop/src/daemon/records-migration.ts`, for the first line of a root's `README.md` the move from the earlier form rewrites. No other file under `apps/desktop/src`, `pr-check` or `scripts` writes a root's first line. The other names the search printed, in `apps/desktop/src/daemon/github.ts` and `pr-check/.github/scripts/rules.py`, are markers of other forms. This producer stands in the repository and is what the issue asks to change, so the frame changes it.

**G2. Every reader already takes both lines, apart from the written one.** Read at `d0c815568`: `apps/desktop/src/shared/protocol-repository.ts` holds the daemon's list of the lines read, the IADD and the AICD line, each spelt as its own literal and none taken from the written line, and `pr-check/lib/optin.py` holds the check's list in the same way. Every reader of the daemon, the chain command among them, goes through the one comparison of `records-place.ts` (#1448's G2, read at `b21328f30`, the merge of #1448's pull request #1504, which `origin/main` holds). A structural assumption of *Scope* item 1: a change of the written line changes no line any reader takes.

**G3. The first release whose check reads both lines.** Executed: `gh pr view 1504` gives the merge commit `b21328f309edcf44c47d509ea2bb6e8c614d98ad` into `release/v0.10.2`, and `git tag --contains b21328f309edcf44c47d509ea2bb6e8c614d98ad` prints `v0.10.2` alone. So 0.10.2 is the first release of Owlery whose check takes the AICD line (H2).

**G4. What a check of an earlier release does under a root that opens with the AICD line.** This answers the row #1448's settle re-homed to this issue (its comment of 2026-12-18). Executed on 2026-12-18, two probes under the framer's scratch folder, each run on `pr-check/` as `git archive` of the tags `v0.9.0`, `v0.10.1` and `v0.10.2` writes it, which are the files a connected repository's workflow clones at those tags:

- `test_tmp_marker_check.sh` builds, for each line, a repository whose `main` commits a root with that line and whose branch `feature` declares a work item through the review chain with no round record, and runs each build's `chain_check.py --baseline main` with a payload of a ready and of a draft pull request. Every build gave the same exit and the same four lines under both lines: exit 1 for the ready pull request and exit 0 for the draft, each naming the work item's missing round record, gate record and inspection.
- `test_tmp_marker_home.py` loads each build's `lib/optin.py` and `lib/config.py` and asks where the root stands and which policy root `config.json` gives, on a root whose `config.json` sets `Policy root` to `policy`. It printed:

```
IADD v0.9.0 home_at: root policy_root: policy
IADD v0.10.1 home_at: root policy_root: policy
IADD v0.10.2 home_at: root policy_root: policy
AICD v0.9.0 home_at: none policy_root: docs
AICD v0.10.1 home_at: none policy_root: docs
AICD v0.10.2 home_at: root policy_root: policy
```

Read: `chain_check.py` reads the declarations under the name `agentory` where no root opens with a line it takes, and it reads the root it resolves for two keys of `config.json`, `Policy root` and `Small change` (`pr-check/lib/small_change.py`, which reads the defaults where it is given no root). Executed: a `git grep` of each tag shows that fallback to the name `agentory` in every tag from `v0.0.2` to `v0.10.2`, the reader of `Small change` from `v0.3.3`, and no `pr-check/` at `v0.0.1`. So a check before 0.10.2 does not find a root under the AICD line, as the issue says, and still judges each declared work item's records under `agentory/`; what it reads otherwise is `Policy root` and `Small change` of the root's `config.json`, as unset. The hosted runner runs the same files with Python 3.12 or newer, and the probe ran Python 3.15.0; no run of this frame reached a hosted check of another repository, and none is owed, since the files the workflow clones are the ones the probe ran. H4 states what the dialog says on these grounds.

**G5. When the setup and the move write the workflow today.** Read in `apps/desktop/src/daemon/records-place.ts`: the plan of a setup moves Owlery's workflow to the app's version only where it writes no other file, so a setup that creates a root keeps a committed workflow at its pin, and the repository's row offers the move after the setup's commit. The plan reads the pin from the workflow's clone step in the one spelling the app writes, and reads none from a step a person rewrote, which gets no move. The setup writes over the workflow only in a plan that moves it, and refuses where the file changed since the plan was read. Read in `apps/desktop/src/daemon/records-migration.ts`: the move from the earlier form writes Owlery's workflow only where the commit holds none, and keeps a committed one at its pin. Structural assumptions of *Scope* item 2 and of the `rejected` row of the move from the earlier form.

**G6. Where the AICD line reaches a repository.** Read in the same two files: the setup writes a `README.md` only where the commit holds nothing at `agentory/`, keeps a committed root's `README.md` as it stands, and refuses where an earlier root stands; the move from the earlier form rewrites the `README.md` of a whole earlier root and moves no `README.md` where a branch kept only that root's `threads/`. So after this work the AICD line reaches a repository in a root the setup creates and in a root moved whole, and every root Owlery wrote before keeps the IADD line. A workflow of Owlery committed beside no root, or beside an earlier root, is one a person or a merge put there.

**G7. How the dialog draws a plan.** Read in `apps/desktop/src/renderer/view/records.ts`: the dialog of the records place draws a move from the earlier form, a move of the check, or a setup. It draws a move of the check wherever a plan carries a move, showing each written file as written over the committed one and no field for the broad gate. The move's sentence adds a clause for each of `Accepted inspectors`, `Hotfix prefix` and the AICD spellings of trailers and blocks that the older check does not read, from three flags the daemon sends with the move. A structural assumption of *Scope* item 3: a setup that also moves the workflow needs a form of its own in the dialog.

**G8. The list of work items beside a move.** Read in `apps/desktop/src/daemon/daemon-repositories.ts`: the daemon fills the plan's list of work items whose records the app's readers refuse or did not read for every plan that carries a move. A setup that moves the workflow gets that list by the same path (S3).

**G9. The sessions of this repository and the plugin's releases.** Read: the plugin directory this framer's session loads names AgenticSeal release 0.61.1, and `routing.md` names the same release. Executed: `gh release list -R MichaelYcJo/AgenticSeal -L 4` lists 0.63.0 (2026-12-17) and 0.63.1 (2026-12-17) after 0.61.1. Read at `b21328f30`: #1448's frame probed the plugin's `lib/optin.py` at 0.61.1, which takes the IADD line alone, and at 0.63.0, which takes both (#1448's G4). Executed: `gh api` of the plugin's `lib/optin.py` at `v0.63.0` shows its written line is still the IADD one, beside a list of both. So on 2026-12-18 not every session of this repository runs 0.63.0 or later, the condition the issue's third *Done when* item sets for moving this repository's own `agentory/README.md` does not hold, and that file keeps the IADD line in this work (*Scope* item 5). Read: `docs/architecture.md` *What each session loads* says Owlery reads none of the person's plugins for a pane, and #1447 (`backlog: ideas`) holds the notice for a pane whose plugin reads the IADD line alone.

**G10. The places that state which line Owlery writes.** Executed: the search of G1, and `git grep -n -i -e 'IADD one' -e 'IADD line' -e 'writes the IADD' -e 'no writer of Owlery' -e 'MARKER there' -e "is no reader's list" d0c815568 -- . ':!agentory/threads'`, each line read. The places that say the IADD line is the one Owlery writes are:

- in the policy root, the bullet of `docs/aicd.md` *The root and its configuration* and its `.ko.md` edition's (*Scope* item 7);
- `apps/desktop/role-bundle/skills/core/SKILL.md` *The core*, whose sentence ends "and Owlery writes the IADD one.", which `apps/desktop/test/role-bundle-texts.test.ts` pins (*Scope* item 6);
- the comment of `pr-check/lib/optin.py` on its list of lines, the docstring of the written line in `apps/desktop/src/shared/protocol-repository.ts`, and the comment of the AICD line in `apps/desktop/test/pr-check-cases.ts`, which says no writer of Owlery writes it (*Scope* item 6);
- `apps/desktop/test/records-place-workflow-text.test.ts`, which holds this repository's own `agentory/README.md` to the written line (*Scope* item 5).

The other lines the searches printed hold as they stand. The test names of #1448's cases describe the readers, and `docs/roadmap.md`'s rows of 0.10.1 and 0.10.2 describe published releases. `agentory/README.md` *The first line of this file is the marker* describes the plugin's reader. Executed: `git grep -l` of the search of G1 over `apps/desktop/test` lists 71 files on 2026-12-18; each builds a root with the written line, which every reader takes after this work as before (G2). The searches are a sample of the places that state the fact, and `frame/plan.md` *Alternatives considered* leaves the further places.

**G11. The sizes a check holds.** Executed: `wc -l` at `d0c815568` gives `apps/desktop/src/daemon/records-place.ts` 773, `apps/desktop/src/daemon/records-migration.ts` 610, `apps/desktop/src/shared/protocol-repository.ts` 159, `apps/desktop/src/renderer/view/records.ts` 234, `apps/desktop/src/daemon/chain/record-names.ts` 227 and `pr-check/lib/optin.py` 299. Read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. `records-place.ts` can pass the guide with *Scope* item 2, which is a notice the proofer judges (`CLAUDE.md` *Review*), and no file reaches the limit with the tens of lines the work adds.

**G12. The screenshots.** Read: the `screenshots` entry of `Check inputs` in `agentory/config.json` selects `apps/desktop/src/renderer/`, so phase 1, which changes the dialog, owes the screenshot run (`CLAUDE.md` *Work items across sessions and machines*).

**G13. The policy root has no index.** Executed: `ls docs` lists no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

## Scope

In:

1. **The setup and the move from the earlier form write `# What AICD keeps in agentory/`**: the constant of the written line in `apps/desktop/src/shared/protocol-repository.ts` becomes the AICD line, which both writers of G1 take. The readers' lists do not change (G2). H1. S1 and S2.
2. **A setup that creates a root moves Owlery's committed workflow pinned before the release of H2**, in `apps/desktop/src/daemon/records-place.ts`, in the setup's one commit, as H5 states. H2 and H5. S3, S4, S5 and S11.
3. **Every plan that moves the workflow says whether the check it moves from takes the root's first line, and the dialog says what that check reads otherwise**: the field of H3 in `apps/desktop/src/shared/protocol-repository.ts`, set by the plan of `records-place.ts`, and the dialog of `apps/desktop/src/renderer/view/records.ts`, which draws a setup that also moves the workflow as a setup (G7) and says the sentence of H4. H3 and H4. S3, S6 and S7.
4. **The release of H2 stands in the daemon as one value**, beside the other first releases the move reads, and the plan of *Scope* item 2 and the field of H3 compare the pin with it.
5. **This repository's own `agentory/README.md` keeps the IADD line**, since the condition of the issue's third *Done when* item does not hold (G9). The case of `apps/desktop/test/records-place-workflow-text.test.ts` that holds the file holds it to the IADD line, spelt as its own literal and no longer as the written line. S8.
6. **Each place G10 lists outside the policy root says Owlery writes the AICD line**: the sentence of the role bundle's core with its pin, which reads that Owlery writes the AICD one, and the comments and docstrings of `pr-check/lib/optin.py`, `apps/desktop/src/shared/protocol-repository.ts` and `apps/desktop/test/pr-check-cases.ts`. `apps/desktop/role-bundle/taken.json` does not change, since the sentence is Owlery's own and weighs no AgenticSeal change (#1448's G11). S9.
7. **The policy root states the line Owlery writes, what a setup does under an older workflow, and the move's sentence**, as `## Rule changes` writes them.

Out:

- **A move of the workflow in the move from the earlier form.** The issue's second *Done when* item names the setup's plan, and `frame/plan.md` *Alternatives considered* holds the row with its grounds (G5, G6).
- **Rewriting the first line of a root that stands.** No reader needs it (G2), and a commit in every connected repository would leave a pane whose plugin reads the IADD line alone finding no root there (G9). `What the daemon could do beyond the issue` names it.
- **The move of this repository's own `agentory/README.md`.** It waits for every session of this repository to run AgenticSeal 0.63.0 or later (G9), an act after this pull request merges; a draft for it stands in the follow-ups of this work item.
- **A notice for a pane whose plugin reads the IADD line alone**, which #1447 holds.
- **A move for a workflow whose clone step the app does not read**, which no plan makes today (G5); `frame/plan.md` *Alternatives considered* holds the row.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A new root opens with the AICD line | Given a repository whose commit holds nothing at `agentory/`, when the person confirms the setup, then the committed `agentory/README.md` opens with `# What AICD keeps in agentory/`, and the daemon, the chain command and this tree's check read the root, the check judging a declared work item there. | a case of the layer `daemon` that starts the daemon, plans and makes the setup, and runs this tree's `chain_check.py` with `python3` on the repository |
| S2. A moved root opens with the AICD line | Given a commit that holds a whole root in the earlier form, when the person confirms the move from the earlier form, then the moved `agentory/README.md` opens with the AICD line and every other line of it stands as it was. Where a branch kept only the earlier root's `threads/`, no `README.md` is written, as before. | a case of the move from the earlier form on a real repository |
| S3. A setup under a workflow pinned before 0.10.2 | Given a commit that holds nothing at `agentory/` and Owlery's workflow as a file whose clone step names a release before H2's, when the daemon plans the setup, then the plan writes the root's `README.md` and `config.json` and writes Owlery's workflow for the app's version over the committed one, with a move from the pinned release to the app's that says the pinned check does not take the root's first line (H3), and the commit's subject is the setup's. The dialog shows the setup's files with the field of the broad gate, says of the workflow that the commit writes it over the committed file, says the move with the sentence of H4 and each other sentence an older check owes, and lists the work items whose records the app's readers refuse or did not read, as for a move (G8). Confirming makes one commit that holds the three files. | a case of the plan and the setup on a real repository, and a case of the window that draws the dialog from such a plan |
| S4. A setup under a workflow that reads the line | Given the same commit with a workflow pinned at 0.10.2 or later, when the daemon plans the setup, then the plan keeps the workflow as before this work, and the repository's row names an older check after the setup's commit where the pin is older than the app. | a case of the plan on a real repository |
| S5. A setup under a workflow the app does not read | Given the same commit with Owlery's workflow whose clone step a person rewrote, so the app reads no release from it, then the plan keeps the workflow and says nothing of its check, as before this work. | a case of the plan on a real repository |
| S6. A move of the check says whether its check takes the root's line | Given a kept root and a workflow pinned older than the app, when the daemon plans the move, then the move says the pinned check does not take the root's first line exactly where that line is the AICD one and the pin is before 0.10.2, and the dialog then says the sentence of H4. Under an IADD root, or a pin at 0.10.2 or later, it says the check takes it, and the dialog says nothing of the line. | a case of the plan and a case of the window's dialog |
| S7. A daemon of an earlier build | Given a plan whose move carries no field of H3, then the dialog says nothing of the root's line. | a case of the window's dialog |
| S8. This repository's root keeps the IADD line | Given the tree, then `agentory/README.md` opens with `# What IADD keeps in agentory/`. | the case of `apps/desktop/test/records-place-workflow-text.test.ts`, reading the file in the tree |
| S9. The role bundle and the documents name the AICD line as the one Owlery writes | Given the tree, then the role bundle's core says a root is told by either line and that Owlery writes the AICD one, and `docs/aicd.md` *The root and its configuration* says so in its `to` of `## Rule changes`. | the pin of `apps/desktop/test/role-bundle-texts.test.ts`, rewritten, and a case that reads `docs/aicd.md` in the tree |
| S10. A check of an earlier release under an AICD root | Given a connected repository whose workflow names a release before 0.10.2 and whose root opens with the AICD line, then that check judges each declared work item's records under `agentory/` as it does under the IADD line, and reads `Policy root` and `Small change` of the root's `config.json` as unset. | the framer's probes, G4; no case of this repository, since the behaviour is that of published releases |
| S11. A setup that moves the workflow fails | Given the plan of S3, when the person edits the workflow after the plan was read, or a hook refuses the commit, then the setup is refused, the workflow stands as it stood, and the files and folders the setup created are removed, as for a setup and a move today. | a case of the setup on a real repository |

## User flow

The work changes the flow of a person who connects a repository whose commit holds Owlery's workflow pinned before release 0.10.2 and no records root: the dialog of the records place now offers the setup together with the move of that workflow, in one commit. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The line Owlery writes.** The `README.md` a setup creates in a new root, and the `README.md` the move from the earlier form writes for a root it moves whole, open with `# What AICD keeps in agentory/`. The lines every reader of Owlery takes stay the two of #1448's H1, the IADD line and the AICD line, each spelt apart from the written line. No root that stands is rewritten, so a root Owlery wrote before this work keeps the IADD line. This repository's own `agentory/README.md` keeps the IADD line until every session of this repository runs AgenticSeal 0.63.0 or later. | phase 2's texts; Owlery's check of each release (G4) and the plugin's readers from 0.63.0, which read the roots Owlery writes; a person who opens a root |
| H2 | **The first release whose check takes the AICD line.** The check of an Owlery release takes the IADD line as a root's first line in every release, and the AICD line from release 0.10.2 on, the tag that holds #1448's merge commit (G3). The daemon holds 0.10.2 as one value and compares a workflow's pin with it by the ordering of versions the move of the check already uses. | phase 1's plan of a setup and field of H3; phase 2's texts |
| H3 | **Whether the check a move leaves takes the root's line.** The move of a plan of the records place carries `readsRoot`, a boolean: true where the check of the release the move starts from takes the first line that `agentory/README.md` holds once the plan's commit lands, the line the plan writes or the committed one, and false otherwise, by H2. A daemon of an earlier build sends none, and a client reads its absence as unknown and says nothing of the line. | the window's dialog of the records place |
| H4 | **What the dialog says where `readsRoot` is false.** One sentence, after the move's sentence that names the two releases and beside the sentences of the other keys an older check does not read, that says three things: that the check of the release the move starts from does not take `# What AICD keeps in agentory/` as the first line of a records root; that until the move it reads `Policy root` and `Small change` of `agentory/config.json` as unset; and that it still judges each work item's records under `agentory/`. The words are the build's. | the person who reads the dialog |
| H5 | **A setup that moves the workflow.** Where a setup's plan writes a new root's `README.md`, and the commit holds Owlery's workflow as a file whose clone step the app reads as naming a release before H2's, the plan writes the workflow for the app's version over the committed one in the setup's commit and carries the move from that release to the app's, with each flag the move carries today and the one of H3. Its subject is the setup's. The setup writes over the workflow only where the file still holds the text read before the plan was made again, as a move of the check does, and a failure writes it back as it stood. A plan that keeps a root, or reads no release from the clone step, moves no workflow by this rule. | the window's dialog, which draws a plan that both creates a root and moves the workflow as a setup; the person who confirms it |

## What the daemon could do beyond the issue

- `inside the scope, cheap`: the field of H3 on every move of the check and not only on a setup's (S6). A root the plugin or a person wrote with the AICD line under a workflow pinned before 0.10.2 meets the same older check, and the daemon already reads both the pin and the committed line when it plans the move.
- `beyond the scope`: the daemon knows each connected repository's pin, and with #1447 it would know each pane's plugin release. It could offer, in a commit the person reads first, to rewrite an existing root's first line to the AICD line once the repository's check and the plugin releases its panes load all take it. A draft stands in the follow-ups of this work item.
- `beyond the scope`: with the same reading of #1447, the daemon could say when every pane of a repository loads a plugin release that takes the AICD line, which is the condition this repository's own root waits for (*Scope* item 5). It is a part of #1447, and the follow-ups name it so.

## Rule changes

- change
  file: docs/aicd.md
  section: The root and its configuration
  from: **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** That line is the marker Owlery writes. The daemon, the chain command and the pull request check also read a `README.md` that opens with `# What AICD keeps in agentory/`, the marker in the method's new name, as a root's, and each spells the two lines it reads apart from the line Owlery writes. A repository that keeps an `agentory/` of its own whose `README.md` opens with neither line is refused at the setup. Connecting a repository writes the folder with its `README.md` and `config.json`. The root is committed, and Owlery keeps no root outside the tree.
  to: **`agentory/README.md` opens with the line `# What AICD keeps in agentory/` or `# What IADD keeps in agentory/`.** Either line is the marker. Owlery writes the AICD line, in the method's name, into a root its setup creates and into a root it moves from the earlier form, and rewrites no root that stands. The daemon, the chain command and the pull request check read a `README.md` that opens with either line as a root's, and each spells the two lines it reads apart from the line Owlery writes. The check of an Owlery release before 0.10.2 takes the IADD line alone, so a setup that creates a root where Owlery's workflow is pinned to such a release moves the workflow in the same commit. A repository that keeps an `agentory/` of its own whose `README.md` opens with neither line is refused at the setup. Connecting a repository writes the folder with its `README.md` and `config.json`. The root is committed, and Owlery keeps no root outside the tree.
- change
  file: docs/aicd.ko.md
  section: 루트와 그 설정
  from: **`agentory/README.md`는 `# What IADD keeps in agentory/` 줄로 시작합니다.** 이 줄이 Owlery가 쓰는 표식입니다. 데몬과 체인 명령, PR 검사는 방법론의 새 이름으로 쓴 표식인 `# What AICD keeps in agentory/` 줄로 시작하는 `README.md`도 루트의 것으로 읽고, 저마다 읽는 두 줄을 Owlery가 쓰는 줄과 따로 적습니다. 자기 `agentory/`를 두면서 그 `README.md`가 두 줄 어느 것으로도 시작하지 않는 저장소는 설정에서 거절됩니다. 저장소를 연결하면 이 폴더와 그 안의 `README.md`, `config.json`을 씁니다. 루트는 커밋되고, Owlery는 트리 밖에 루트를 두지 않습니다.
  to: **`agentory/README.md`는 `# What AICD keeps in agentory/` 줄이나 `# What IADD keeps in agentory/` 줄로 시작합니다.** 두 줄 모두 표식입니다. Owlery는 설정이 새로 만드는 루트와 예전 형식에서 옮기는 루트에 방법론의 이름으로 쓴 AICD 줄을 쓰고, 이미 있는 루트는 고쳐 쓰지 않습니다. 데몬과 체인 명령, PR 검사는 두 줄 가운데 어느 것으로 시작하는 `README.md`든 루트의 것으로 읽고, 저마다 읽는 두 줄을 Owlery가 쓰는 줄과 따로 적습니다. 0.10.2보다 앞선 Owlery 릴리스의 검사는 IADD 줄만 받으므로, 설정이 루트를 새로 만들 때 Owlery 워크플로가 그런 릴리스에 고정되어 있으면 같은 커밋에서 그 워크플로를 옮깁니다. 자기 `agentory/`를 두면서 그 `README.md`가 두 줄 어느 것으로도 시작하지 않는 저장소는 설정에서 거절됩니다. 저장소를 연결하면 이 폴더와 그 안의 `README.md`, `config.json`을 씁니다. 루트는 커밋되고, Owlery는 트리 밖에 루트를 두지 않습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A file that is committed is kept as it is.
  to: A file that is committed is kept as it is, except Owlery's workflow where the setup creates the root and the workflow's clone step names a release before 0.10.2, whose check does not take the first line the setup writes into the root's `README.md`: the commit then writes the workflow for the app's version over it, and the dialog shows that move as it shows the move of the check below.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 커밋되어 있는 파일은 그대로 둡니다.
  to: 커밋되어 있는 파일은 그대로 둡니다. 다만 설정이 뿌리를 새로 만들고 Owlery 워크플로의 클론 단계가 0.10.2보다 앞선 릴리스를 가리키면, 그 릴리스의 검사는 설정이 루트의 `README.md`에 쓰는 첫 줄을 받지 못하므로, 커밋은 그 위에 앱의 버전의 워크플로를 쓰고, 대화 상자는 아래의 검사 옮기기처럼 그 옮기기를 보여 줍니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where the check of the version the workflow names reads no AICD spelling, which `FIRST_AICD_VERSION` of `chain/record-names.ts` dates, the move's sentence says that this check reads no record or commit in the spelling the app writes and fails the pull request of each work item the app records until the move, as it says of `Accepted inspectors` and `Hotfix prefix`.
  to: Where the check of the version the workflow names reads no AICD spelling, which `FIRST_AICD_VERSION` of `chain/record-names.ts` dates, the move's sentence says that this check reads no record or commit in the spelling the app writes and fails the pull request of each work item the app records until the move, as it says of `Accepted inspectors` and `Hotfix prefix`. Where the root's `README.md` opens with `# What AICD keeps in agentory/` and the version the workflow names is before 0.10.2, whose check takes the IADD line alone, the move's sentence says that this check does not take the root's first line as a root's, so until the move it reads `Policy root` and `Small change` of the root's `config.json` as unset, and that it still judges each work item's records under `agentory/`.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 워크플로가 가리키는 버전의 검사가 AICD 철자를 읽지 못하면(`chain/record-names.ts`의 `FIRST_AICD_VERSION`이 그 버전을 가립니다) 옮기기의 문장은 그 검사가 앱이 쓰는 철자의 기록이나 커밋을 읽지 못하고, 옮길 때까지 앱이 기록하는 작업마다 그 PR을 실패시킨다고 말합니다. `Accepted inspectors`와 `Hotfix prefix`에 말하는 것과 같습니다.
  to: 워크플로가 가리키는 버전의 검사가 AICD 철자를 읽지 못하면(`chain/record-names.ts`의 `FIRST_AICD_VERSION`이 그 버전을 가립니다) 옮기기의 문장은 그 검사가 앱이 쓰는 철자의 기록이나 커밋을 읽지 못하고, 옮길 때까지 앱이 기록하는 작업마다 그 PR을 실패시킨다고 말합니다. `Accepted inspectors`와 `Hotfix prefix`에 말하는 것과 같습니다. 루트의 `README.md`가 `# What AICD keeps in agentory/` 줄로 시작하고 워크플로가 가리키는 버전이 IADD 줄만 받는 0.10.2보다 앞선 버전이면, 옮기기의 문장은 그 검사가 루트의 첫 줄을 루트의 것으로 받지 못해 옮길 때까지 루트의 `config.json`에 있는 `Policy root`와 `Small change`를 정해지지 않은 것으로 읽고, 작업마다 `agentory/` 아래의 기록은 그대로 판정한다고 말합니다.
- change
  file: docs/architecture.md
  section: What each session loads
  from: printed its core into every session whose repository holds an `agentory/` root that opens with its marker, and Owlery's root opens with the same marker.
  to: printed its core into every session whose repository holds an `agentory/` root that opens with its marker, the IADD line. A root Owlery wrote before it wrote the AICD line opens with that marker, and a root it writes since opens with `# What AICD keeps in agentory/`, which that release does not read.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 자기 표지로 시작하는 `agentory/` 뿌리를 가진 저장소의 모든 세션에 자기 core를 찍었고, Owlery의 뿌리도 같은 표지로 시작합니다.
  to: 자기 표지인 IADD 줄로 시작하는 `agentory/` 뿌리를 가진 저장소의 모든 세션에 자기 core를 찍었습니다. Owlery가 AICD 줄을 쓰기 전에 쓴 뿌리는 그 표지로 시작하고, 그 뒤에 쓰는 뿌리는 그 릴리스가 읽지 않는 `# What AICD keeps in agentory/` 줄로 시작합니다.

## Removes

- nothing
  why: The work changes the line two writers write and adds a move to the setup, and it takes no reader, case or rule out of the tree. The readers keep both lines (G2), and the case that holds this repository's own root keeps asserting the IADD line, spelt as its own literal (*Scope* item 5).

Framed 2026-12-18 by framer, before the build.
