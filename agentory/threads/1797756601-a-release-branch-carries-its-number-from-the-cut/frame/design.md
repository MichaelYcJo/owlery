# Design: a release branch carries its number from the cut (#1122, its first part)

## Grounding

The tree as read at `5db719b3c`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **Each release is built on a release branch of its own.** | It is the rule the issue asks to change: the branch `release/v<version>`, the first pull request's move of the version, and the number that stays after the cut because of the pin. *Scope* item 6 replaces it. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A work item's pull request never merges into `main`** | It already gives the model's edges on the owner's word of 2026-11-27: one integration branch with no number in its name, `main` taking one tagged merge commit for each release, and the number decided at the release's close. The frame keeps those edges and decides what the bullet left open. |
| `docs/roadmap.md` *Releases and the tracker*, the paragraph that opens **A release takes an issue on by moving it from its goal's milestone to the release's.** | The owner's words of 2026-12-01 keep a milestone that is made, with a number and the release's issues, before the work starts. The decision that a planned number names the milestone, in `frame/plan.md` *Alternatives considered*, stands on it, and Q3 of `frame/questions.md` offers the other reading. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A public release's number comes from the change since the last public release that a person feels most.** | It is the measure the number is decided by, and rule 2 of #278. The work moves the moment of the decision and leaves the measure as it stands. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A release's pull requests merge into its branch by squash** | The integration branch takes squash merges alone, so a branch cut from it cannot be merged back with its history. The decision against a stabilization branch stands on it. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A settle runs the `Broad gate` after the version moves, and not before.** | It already names a settle whose commit moves the version. The decision that the settle's commit carries the number stands on it. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **An issue holds work that one pull request finishes** | The issue's *Done when* falls into parts that merge on their own. *Scope* keeps one part, and Q1 of `frame/questions.md` names the others. |
| `docs/testing.md` *A document the suite reads* | A case that opens a document makes every change of that document run the case's file. `docs/roadmap.md` changes at each settle, so the decision that no case opens it stands on this clause. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A file under `apps/desktop/src` stands around 800 lines and never passes 1000. G9 gives the measure of the file this work grows. |

Each fact below is labelled `executed` or `read`, with the command or the file that gave it. `<scratch>` is the framer's scratch directory, outside the repository.

- **G1, what produces the symptom** (`read`: `docs/roadmap.md` *Releases and the tracker*; `apps/desktop/src/daemon/records-place.ts`; `.github/workflows/owlery-inspection.yml`). The issue reports that a release's number is fixed before its content is known. Three things in the repository produce it. The release branch's name carries the number. The release's first pull request writes the number into `apps/desktop/package.json`. The clone step the app writes into a connected repository's workflow fetches the tag `v<version>` and falls back to the branch `release/v<version>`, so a branch of that name has to stand from the first build of a release to its tag. All three are what the issue asks to change, so the frame frames that change as the issue asks.
- **G2, the pin is of Owlery's own repository** (`read`: `apps/desktop/src/daemon/records-place.ts`). The clone step names `https://github.com/MichaelYcJo/owlery.git`, whichever repository holds the workflow. The branch it falls back to is therefore a branch of this repository, and how the daemon names the branch of a connected repository's own release (`apps/desktop/src/shared/protocol-release.ts`) is another subject.
- **G3, what an earlier build does with a pin it cannot read** (`read`: `apps/desktop/src/daemon/records-place.ts`; `executed`: `git diff --quiet v0.13.0 HEAD -- apps/desktop/src/daemon/records-place.ts` exited 0). The reader of the pin returns no version where the fallback line `--branch release/v<version> \` is missing. A plan with no pinned version offers no move of the check and writes the workflow only where none stands. So a build of release 0.13.0 that meets a workflow in the spelling of H1 leaves the file as it stands and says nothing of an older check.
- **G4, a version with a suffix already has an order** (`read`: `apps/desktop/src/daemon/records-place.ts`; `apps/desktop/test/records-place-workflow-text.test.ts`). The comparison of two versions reads three numbers and an optional suffix that starts at `-`. A version with a suffix is older than the same numbers without one, and its numbers are compared first. So `0.14.1-next` is newer than `0.14.0` and older than both `0.14.1` and `0.15.0`. The reader of the pin takes a version with a suffix, as its case of `0.1.0-rc.1` holds.
- **G5, the check changes inside a release** (`executed`: `git log --oneline --no-merges <a>..<b> -- pr-check` for each pair of tags from `v0.10.2` to `v0.13.0`). The span `v0.10.2..v0.10.3` holds one commit that changes `pr-check/`, and so does `v0.12.0..v0.13.0`, which is `a316e7ff3`, pull request #1663 (`gh pr view 1663`: merged 2026-12-19 into the branch of release 0.13.0). The three spans between hold none. A pull request that merged after such a commit was judged by the changed check only because the fallback branch held it.
- **G6, GitHub's rules on this repository** (`executed`: `gh api repos/MichaelYcJo/owlery/rulesets/<id>` for each ruleset; `gh api repos/MichaelYcJo/owlery`). The ruleset "release branches: squash only" covers `refs/heads/release/*`, allows the squash merge alone, requires the status `inspection`, and does not enforce that status on a branch's creation. The ruleset "main: merge commit only" covers the default branch. A repository administrator bypasses both. The owner of the repository is a user account. `release/next` matches the first ruleset's pattern, so the work changes no ruleset.
- **G7, what CI and the gate read of a release branch's name** (`read`: `.github/workflows/check.yml`; `scripts/gate-course.mjs`; `scripts/gate.mjs`). `check` runs for a pull request into `main` and into `release/**`, and treats each base that is not `main` as a release branch. The gate reads `origin/main` and each `origin/release/*`. Each of them takes `release/next` as it stands, so the work changes none of them.
- **G8, the remote on 2026-12-20** (`executed`: `git ls-remote origin`; `gh pr list --state open`; `gh api repos/MichaelYcJo/owlery/milestones`). The remote holds no branch `release/next` and no tag `v0.14.0`. It holds the tag `v0.13.0` and a branch `release/v<version>` for each release from 0.6.0 on. No pull request is open. The open milestones whose titles open with `release:` are those of 0.14.0, 0.15.0 and 0.16.0, so a release's milestone already stands under a planned number before its work starts.
- **G9, the size of the file the work grows** (`executed`: `wc -l`). `apps/desktop/src/daemon/records-place.ts` holds 796 lines against the guide of 800 and the limit of 1000 (`scripts/file-sizes.mjs`). The work can take it past the guide and not to the limit. The notice names a file past its guide, and the proofer judges it.
- **G10, two branch models run on a scratch repository** (`executed`: `bash <scratch>/test_tmp_branch_models.sh <scratch>`, git alone, on 2026-12-20). In the model of this frame, an integration branch took a marker, two commits of work and a release's number three times over, and merged into `main` by a merge commit each time with exit 0. It took no merge of `main` back. After the third release the two branches held the same tree, and `git log <last tag>..<integration branch>` listed exactly the commits made since that tag. In the other model, each release was cut onto a branch of its own, merged into `main`, and brought back into the integration branch by a squash. The second release's merge into `main` then stopped on a conflict in the version's line of `package.json`.
- **G11, how long a close has taken** (`executed`: `gh pr list --state merged --base main --limit 8 --json number,createdAt,mergedAt`). The pull requests of releases 0.10.0 to 0.13.0 into `main`, #1415 to #1669, each merged between 15 minutes and 3 hours 41 minutes after they opened. The limits outside the repository that this time stands within are GitHub's hosted macOS runners, which `check` asks for on a pull request into `main`, and their count of jobs at once on this plan. This frame did not read that count: `CLAUDE.md` *Framing and research* gives five from #1070, and the orchestrator answers it where a close waits. The frame sets no number from these runs. They ground the decision on the freeze.
- **G12, the places that spell a numbered release branch** (`executed`: `git grep -n -I 'release/v' -- . ':(exclude)agentory/threads'` at `5db719b3c`). The lines fall into these groups. The clone step and its reader's docstring in `apps/desktop/src/daemon/records-place.ts`, the clone step of `.github/workflows/owlery-inspection.yml`, and the cases of `apps/desktop/test/records-place-workflow-text.test.ts` are *Scope* items 1 to 4. The bullet of `docs/roadmap.md` and of `docs/roadmap.ko.md` is *Scope* item 6. `apps/desktop/src/shared/protocol-release.ts`, the paragraph of `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges* on a release's opening, and the test files and screenshots of the daemon's releases name the branch the daemon cuts for a connected repository's release, which this work leaves (*Scope*, *Out*). `apps/desktop/test/daemon-repositories-records-place.test.ts` writes a pin in the earlier spelling, which H2 still reads. The other test files use such a name as a sample base branch and read no rule of this work. `apps/desktop/measurements/built-app-launch.md` and `apps/desktop/test/fixtures/rerun-unstarted/github.json` state a dated run. The search is a sample of the fact's spellings, and `frame/plan.md` *Alternatives considered* leaves each further place to the build.
- **G13, the documents the suite's cases open** (`read`: `scripts/suite-reads.mjs`). The list names `.github/workflows/owlery-inspection.yml` with `apps/desktop/test/records-place-workflow-text.test.ts` as its reader, and names neither `docs/roadmap.md` nor `docs/roadmap.ko.md`.
- **G14, the repository holds no index of its policy root** (`executed`: `ls docs`). `docs/README.md` does not stand, so each `file:` of *Rule changes* is a document of `docs/` named directly.

## Scope

### The moment a release takes its number

A release takes its number at its cut. The cut is the moment the release's close starts: the settle's pull request opens into the integration branch, and its commit writes the number into the version file. The number is decided then, from what has merged into the integration branch since the last release's tag. H4 states it for the parties that read it.

Before the cut a release has a planned number. It is decided when the work on the release starts, from the issues the release takes on, and it names the release's milestone alone. No branch, no version file, no tag and no pin carries it, so the cut changes it by renaming the milestone.

Between a release's tag and the next release's cut, the version file reads a marker, H3, which names no release.

### From which release the model applies

Release 0.14.0 was cut on a numbered branch, and the pull request that merged first into it wrote its number into the version file. It keeps that number. Its work moves onto the integration branch, which the orchestrator cuts at the tip of the release's numbered branch before this work's build starts, and the release closes from the integration branch (H5). The first release that takes its number at the cut is the one after it. Q2 of `frame/questions.md` offers the other start.

### In

1. The clone step that `apps/desktop/src/daemon/records-place.ts` writes into a connected repository's workflow falls back to Owlery's integration branch, as H1 and H2 state. Scenario A1.
2. The reader of the pin in the same file reads a workflow in the spelling of H2 and one in the spelling an earlier build wrote. Scenarios A2 to A4.
3. `.github/workflows/owlery-inspection.yml` reads as the app writes the workflow for the version file's version. Scenario A5.
4. The case that holds A1 and A5 stands in `apps/desktop/test/records-place-workflow-text.test.ts`, which the check line of the roadmap's bullet names (*Rule changes*) and which the list of G13 names as the reader of this repository's own workflow. The files of the other cases are the build's.
5. `docs/architecture.md` and `docs/architecture.ko.md` *Records are committed to the repository* state the fallback, by their operations of *Rule changes*.
6. `docs/roadmap.md` and `docs/roadmap.ko.md` *Releases and the tracker* state the model, by their operations of *Rule changes*: the integration branch, the moment of the number, the planned number, the marker, the freeze, that a release takes no stabilization branch, and from which release the model applies. Scenario P1.
7. Each docstring and comment of `apps/desktop/src/daemon/records-place.ts` that states the numbered fallback states H1 and H2.

### Out, and why

- **The branch the daemon cuts for a connected repository's release**, with the dialog "Open a release" and every reader of `apps/desktop/src/shared/protocol-release.ts`. The daemon names that branch, the milestone and the tag from the version a person types at the opening, and its close and its settle read the release by that branch. Changing it merges on its own and touches the dialog #1237 builds on. Q1 of `frame/questions.md` names it as a new issue.
- **The daemon's close taking the number at the cut**: a proposal from what the branch holds, the milestone's rename, and a settle commit that moves the version. It stands on the part above and on #1237's proposal. Q1 names it as a new issue.
- **The sentence #277 asks for** where a clone step finds neither ref. #277 keeps its own *Done when* in its own milestone. This work makes the fallback a branch that no release's close deletes, which removes the case #277 was found in for a workflow written from this work on.
- **A queue of cleared pull requests and a freeze the daemon holds.** #1081 holds both.
- **A fix of a published release while the integration branch holds work that is not released.** No rule of the roadmap gives it today, and this work adds none. *What the daemon could do beyond the issue* names it.
- **The numbered branches that stand on the remote.** Each stays as it stands. A workflow written by a build of the release that carries this work, made before this work merged, falls back to that release's numbered branch until its tag.
- **The rulesets, `check.yml` and the gate's scripts.** G6 and G7 show each takes `release/next` as it stands.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1, the workflow a setup writes | Given a version. When the app writes Owlery's workflow for it. Then the clone step reads as H2 gives it, and the text names no branch `release/v<version>`. | The case of *Scope* item 4. |
| A2, the pin in the spelling of H2 | Given a workflow as A1 writes it, for a release's number and for a marker of H3. When the app reads its pin. Then it reads that version. | A case. |
| A3, the pin an earlier build wrote | Given a workflow whose fallback line is `--branch release/v<version> \` with the version of its tag line. When the app reads its pin. Then it reads that version, and where that version is older than the app's, the plan of the records' place moves the check and writes the workflow as A1 gives it. | A case for the read, and a case for the move that writes the earlier spelling as its own text, in a temporary repository. The cases of the move at `5db719b3c` write the earlier workflow through the app's text, which this work changes, so none of them holds the earlier spelling after it. |
| A4, a pin the app does not read | Given no workflow; a workflow with no tag line; one whose tag lines name different versions; one with no fallback line; one whose numbered fallback line names another version than its tag line; and a step a person rewrote. When the app reads its pin. Then it reads none, offers no move and leaves the file. A workflow that holds a fallback line of each spelling, the numbered one naming the tag line's version, reads that version. | Cases, one input of the list each or several in one, as the build takes it. |
| A5, this repository's own workflow | Given the tree. Then `.github/workflows/owlery-inspection.yml` is the text A1 gives for the version of `apps/desktop/package.json`. | The case of `apps/desktop/test/records-place-workflow-text.test.ts` that holds this repository's own workflow to the one a setup writes. |
| A6, the step against GitHub itself | Given the integration branch on the remote (H5) and no tag of the version file's version. When the clone step of A1's text runs in a shell. Then it exits 0 and the clone holds `pr-check/skills/code-review/scripts/chain_check.py`. | The run on the real path of phase 1, `frame/plan.md` *Phases*. |
| A7, an earlier build meets the spelling of H2 | Given a build of release 0.13.0 or earlier and a workflow as A1 writes it. Then that build reads no pin, offers no move and leaves the file. | G3, a read of that build's code. No case of this tree runs an earlier build. |
| A8, neither ref stands | Given a pinned version with no tag and a remote the fallback branch cannot be read from. Then the step fails with git's own message, as it does at `5db719b3c`. | #277 holds the sentence. This work changes nothing here. |
| P1, the roadmap states the model | Given the tree after the build. Then `docs/roadmap.md` *Releases and the tracker* and its Korean edition hold each `to` of *Rule changes* and no `from`, and so do the two editions of `docs/architecture.md`. | The round's read of the diff against *Rule changes*, and the documents' leg of the broad gate, `node scripts/documents-check.mjs`. |

The work reads no state that two runs share, and starts no process that an interruption leaves half done.

## User flow

The work changes no flow a person follows in the app: the dialogs, the lists and the work item's view stay as they stand. The steps of a release of this repository are the roadmap's rules, which *Rule changes* states.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The integration branch of Owlery's repository is `release/next`. Every pull request of a release of this repository merges into it. It is never deleted and takes no merge of `main`. | The runner of a connected repository's workflow, through H2. Phase 2, whose text spells it. The orchestrator, which cuts it and opens each pull request into it. The framer of #1237 and of each issue Q1 names. |
| H2 | The clone step the app writes is two commands joined by `\|\|`. The first reads `git clone --quiet --depth 1 --branch v<version> \` and the second `git clone --quiet --depth 1 --branch release/next \`, each followed by the line that names `https://github.com/MichaelYcJo/owlery.git` and `"$RUNNER_TEMP/owlery"`, as the step stands at `5db719b3c` but for the second branch's name. The app reads a workflow's pin as the one version every line `--branch v<version> \` names, where the text also holds a fallback line: `--branch release/next \`, or `--branch release/v<version> \` naming that same version on each such line. It reads no pin for each case A4 lists. | The runner, which runs the step. The app of this build and of each later one, which reads the pin. A build of an earlier release, which reads none (A7). |
| H3 | The marker is `<X>.<Y>.<Z+1>-next`, where `<X>.<Y>.<Z>` is the release last tagged: that release's numbers with the patch number one higher, and the suffix `-next`. It is the value of the version file between a release's tag and the next release's cut. It sorts after the release last tagged and before every number the next release can take (G4), and no tag carries it. | Phase 2, whose text spells it. The comparison of versions in `apps/desktop/src/daemon/records-place.ts`. The orchestrator, at the first pull request after a tag. The framer of #1237. |
| H4 | A release takes its number at its cut, the moment its settle's pull request opens into the integration branch. The orchestrator decides the number then, by the roadmap's measure, from the commits and the changelog fragments of `git log <last release's tag>..origin/release/next`. The settle's commit writes it into `apps/desktop/package.json` and into `.github/workflows/owlery-inspection.yml`. The planned number, decided when the work starts, names the milestone `release: <version>` alone, and the milestone is renamed at the cut where the two differ. | The framer of #1237 and of each issue Q1 names. The orchestrator at each release's opening and close. |
| H5 | Before phase 1's spawn the orchestrator pushes `release/next` at the tip of the numbered branch of the release that carries this work. From then on each pull request of that release opens into `release/next`, this work's among them, and the release closes from it under the number its version file holds. | The orchestrator. The crafter of phase 1, whose run A6 needs the branch on the remote. |

## What the daemon could do beyond the issue

- **Propose the number at the cut.** The daemon holds each merged work item of a release with its changelog fragment and its cost, so it can read what the integration branch gained since the last tag and hand it to the judgment #1237 builds. It is the second new issue Q1 names.
- **Hold the freeze itself.** The daemon knows when a release reads `closing`, and it merges the work items whose merge a person gave it. It can withhold those merges until the tag. This belongs to #1081.
- **Say when the version file names a release the tree has passed.** The daemon can compare the version file with the remote's tags and say on the release's line that the marker of H3 has not merged yet, so a build made from that tree would pin the last release's check.
- **Read a pin's refs before GitHub does.** At the read of a connected repository's pin, the daemon can ask Owlery's repository whether the tag or the fallback branch stands, and say so in the window. This belongs to #277.
- **Offer a branch for a fix of a published release.** The daemon holds each release's tag and merge commit, so it can cut a branch at a tag for a fix that cannot wait for what the integration branch holds. No rule gives that case today.
- **List the numbered branches whose release is tagged.** They stand on the remote and nothing reads them once the tag exists.

## Rule changes

- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: A release holds what has merged when it is cut, and from issue #279 on it takes its number then. Until #279 lands, a release takes its number when its branch is cut, as the release branch bullet below states.
  to: A release holds what has merged into the integration branch when it is cut, and it takes its number then. The cut is the moment the release's close starts: the settle's pull request opens, and its commit moves the version. The bullets below on the number and on the integration branch state both.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 릴리스는 그것을 끊을 때까지 머지된 것을 담고, 이슈 #279 뒤로는 번호도 그때 받습니다. #279가 들어오기 전까지는 릴리스가 자기 브랜치를 딸 때 번호를 받고, 아래의 릴리스 브랜치 항목이 그것을 말합니다.
  to: 릴리스는 그것을 끊을 때까지 통합 브랜치에 머지된 것을 담고, 번호도 그때 받습니다. 릴리스를 끊는 때는 릴리스를 닫는 일이 시작되는 때입니다. 그때 settle의 PR이 열리고, 그 커밋이 버전을 올립니다. 아래의 번호 항목과 통합 브랜치 항목이 이 둘을 말합니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: A release's milestone, `release: <version>`, opens when the release's branch is cut and holds the issues the release takes on: its open issues are what the release still owes, and its closed ones what it shipped.
  to: A release's milestone, `release: <version>`, opens when the work on the release starts, under the number the release is planned to take, and holds the issues the release takes on: its open issues are what the release still owes, and its closed ones what it shipped. It is renamed at the cut where the release takes another number.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 릴리스의 마일스톤 `release: <버전>`은 릴리스 브랜치를 딸 때 열리고, 그 릴리스가 맡은 이슈를 담습니다.
  to: 릴리스의 마일스톤 `release: <버전>`은 그 릴리스의 일을 시작할 때 릴리스가 받을 것으로 계획한 번호로 열리고, 그 릴리스가 맡은 이슈를 담습니다. 릴리스가 끊을 때 다른 번호를 받으면 마일스톤의 이름을 그 번호로 바꿉니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: What a release holds is read from what has merged into its branch, and what a milestone holds is counted on GitHub, not from these tables.
  to: What a release holds is read from what has merged into the integration branch since the tag of the release before it, and what a milestone holds is counted on GitHub, not from these tables.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 릴리스에 무엇이 담겼는지는 그 브랜치에 머지된 것에서 읽고, 마일스톤에 무엇이 담겼는지는 이 표가 아니라 GitHub에서 셉니다.
  to: 릴리스에 무엇이 담겼는지는 앞 릴리스의 태그 뒤로 통합 브랜치에 머지된 것에서 읽고, 마일스톤에 무엇이 담겼는지는 이 표가 아니라 GitHub에서 셉니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: When the branch is cut, the orchestrator decides the release's number and the issues it takes on, opens the milestone, moves the issues into it, and writes in the milestone's description the number's grounds and the order the issues run in, with each issue's grounds in one line.
  to: When the work on a release starts, the orchestrator decides the issues it takes on and the number it is planned to take, opens the milestone under that number, moves the issues into it, and writes in the milestone's description the planned number's grounds and the order the issues run in, with each issue's grounds in one line. The planned number names the milestone alone: no branch, no version file and no tag carries it, and the release takes its number at the cut.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 브랜치를 딸 때 오케스트레이터가 릴리스의 번호와 맡을 이슈를 정하고, 마일스톤을 열어 그 이슈를 옮기며, 마일스톤의 설명에 번호의 근거와 이슈를 돌릴 순서를 쓰고 이슈마다 근거를 한 줄씩 적습니다.
  to: 릴리스의 일을 시작할 때 오케스트레이터가 맡을 이슈와 릴리스가 받을 것으로 계획한 번호를 정하고, 그 번호로 마일스톤을 열어 이슈를 옮기며, 마일스톤의 설명에 계획한 번호의 근거와 이슈를 돌릴 순서를 쓰고 이슈마다 근거를 한 줄씩 적습니다. 계획한 번호는 마일스톤의 이름에만 붙습니다. 브랜치에도, 버전 파일에도, 태그에도 붙지 않으며, 릴리스는 끊을 때 번호를 받습니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: The orchestrator decides the number and writes its grounds into the release's milestone, when the release branch is cut until issue #279 lands and at the release's close from then on, as the two bullets below state, and the owner changes it where the owner reads it otherwise.
  to: The orchestrator decides the number at the cut, from what has merged into the integration branch since the tag of the release before it: it reads the commits and the changelog fragments of that span, writes the number and its grounds into the release's milestone, and renames the milestone where the number is not the planned one. The owner changes it where the owner reads it otherwise.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: orchestrator가 번호를 정하고 그 근거를 릴리스의 마일스톤에 쓰며, 그 때는 이슈 #279가 들어오기 전까지는 릴리스 브랜치를 딸 때이고 그 뒤로는 릴리스를 마칠 때입니다. 아래의 두 항목이 그것을 말합니다. 저장소 소유자는 달리 읽는 곳에서 번호를 바꿉니다.
  to: orchestrator는 릴리스를 끊을 때, 앞 릴리스의 태그 뒤로 통합 브랜치에 머지된 것을 보고 번호를 정합니다. 그 구간의 커밋과 changelog 조각을 읽고, 번호와 그 근거를 릴리스의 마일스톤에 쓰며, 번호가 계획한 번호와 다르면 마일스톤의 이름을 바꿉니다. 저장소 소유자는 달리 읽는 곳에서 번호를 바꿉니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: **Each release is built on a release branch of its own.** The branch `release/v<version>` is cut from `main` when the work on the release starts, after the release before it has merged there, and every pull request of the release merges into it. The first of those pull requests moves the version. When the release is done, one pull request merges the branch into `main` and closes the release's issues, and that merge is tagged `v<version>`. So `main` always holds the last release. Until issue #279 lands, the orchestrator decides the number when it cuts the branch, by the measure above and from the issues the release is cut for. The number stays after the cut, because a connected repository's check clones the branch `release/v<version>` of its pinned version until the tag exists (`apps/desktop/src/daemon/records-place.ts`).
  to: **Every release is built on one integration branch, `release/next`, whose name carries no number.** Every pull request of a release merges into it, and it is never deleted, so a pull request has one base whichever release is open. Where another rule says the release branch, it is this branch. When a release is done, the settle's pull request merges into the branch with the commit that moves the version to the release's number, one pull request then merges the branch into `main` and closes the release's issues, and that merge is tagged `v<version>`. So `main` always holds the last release. The branch takes no merge of `main` back, since `main` holds nothing the branch does not, and what a release holds is `git log <the last release's tag>..origin/release/next`. The first pull request that merges into the branch after a release's tag moves the version to the marker `<X>.<Y>.<Z+1>-next`, where `<X>.<Y>.<Z>` is the release just tagged: that release's numbers with the patch number one higher, and a suffix no tag carries. The marker names no release. It says that the tree has passed the release last tagged, and it sorts before every number the next release can take. A connected repository's check clones `pr-check/` at the tag `v<version>` of its pinned version and, where no such tag stands, at `release/next` (`apps/desktop/src/daemon/records-place.ts`). So a build made between two releases finds the check that reads its records, and a build of a release finds its tag. Through the release that carries issue #1122, each release was built on a branch named `release/v<version>`, cut from `main`, whose first pull request moved the version to that number, which fixed the number before the release's content was known. A release cut so keeps its number: its work moves onto `release/next`, cut at the tip of its numbered branch, and it closes from there.
      check: apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: **릴리스마다 자기 릴리스 브랜치 위에서 만듭니다.** 앞 릴리스가 `main`에 머지된 뒤 그 릴리스의 일을 시작할 때 `main`에서 `release/v<버전>` 브랜치를 따고, 그 릴리스의 PR은 모두 이 브랜치로 머지합니다. 그 가운데 첫 PR이 버전을 올립니다. 릴리스가 끝나면 PR 하나로 이 브랜치를 `main`에 머지해 그 릴리스의 이슈를 닫고, 그 머지에 `v<버전>` 태그를 답니다. 그래서 `main`은 늘 마지막 릴리스입니다. 이슈 #279가 들어오기 전까지는 orchestrator가 브랜치를 딸 때 위의 기준에 따라 그 릴리스에 담으려는 이슈를 보고 번호를 정합니다. 번호는 브랜치를 딴 뒤에 바뀌지 않습니다. 연결한 저장소의 검사는 고정한 버전의 태그가 생기기 전까지 그 버전의 `release/v<버전>` 브랜치를 클론하기 때문입니다(`apps/desktop/src/daemon/records-place.ts`).
  to: **모든 릴리스는 이름에 번호가 없는 통합 브랜치 하나, `release/next` 위에서 만듭니다.** 릴리스의 PR은 모두 이 브랜치로 머지하고, 이 브랜치는 지우지 않습니다. 그래서 어느 릴리스가 열려 있든 PR의 base는 하나입니다. 다른 규칙이 릴리스 브랜치라고 하면 이 브랜치입니다. 릴리스가 끝나면 settle의 PR이 버전을 그 릴리스의 번호로 올리는 커밋과 함께 이 브랜치에 머지되고, 이어서 PR 하나로 이 브랜치를 `main`에 머지해 그 릴리스의 이슈를 닫으며, 그 머지에 `v<버전>` 태그를 답니다. 그래서 `main`은 늘 마지막 릴리스입니다. `main`에는 이 브랜치에 없는 것이 없으므로 이 브랜치는 `main`을 되받아 머지하지 않고, 릴리스에 담긴 것은 `git log <앞 릴리스의 태그>..origin/release/next`입니다. 릴리스의 태그 뒤에 이 브랜치로 머지되는 첫 PR이 버전을 표식 `<X>.<Y>.<Z+1>-next`로 올립니다. `<X>.<Y>.<Z>`는 방금 태그를 단 릴리스이고, 표식은 그 번호에서 patch 번호를 하나 올리고 어느 태그에도 없는 접미사를 붙인 것입니다. 표식은 어느 릴리스의 이름도 아닙니다. 트리가 마지막으로 태그를 단 릴리스를 지났다는 것만 말하고, 다음 릴리스가 받을 수 있는 어느 번호보다도 앞에 놓입니다. 연결한 저장소의 검사는 고정한 버전의 태그 `v<버전>`에서 `pr-check/`를 클론하고, 그 태그가 없으면 `release/next`에서 클론합니다(`apps/desktop/src/daemon/records-place.ts`). 그래서 두 릴리스 사이에 만든 빌드는 자기 기록을 읽는 검사를 찾고, 릴리스의 빌드는 자기 태그를 찾습니다. 이슈 #1122를 담은 릴리스까지는 릴리스마다 `main`에서 딴 `release/v<버전>` 브랜치 위에서 만들었고, 그 첫 PR이 버전을 그 번호로 올렸습니다. 그래서 릴리스에 무엇이 담길지 알기 전에 번호가 정해졌습니다. 그렇게 딴 릴리스는 자기 번호를 그대로 갖습니다. 그 릴리스의 일은 번호 있는 브랜치의 끝에서 딴 `release/next`로 옮겨 가고, 릴리스는 거기서 닫습니다.
      check: apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: **A work item's pull request never merges into `main`, and from issue #279 on it merges into one integration branch behind a merge queue.** Today every work item's pull request merges into the numbered release branch of the bullet above, and only the release's pull request merges into `main`, so the rule holds already. Issue #279 makes that branch one with no number in its name, puts a merge queue in front of it so that merges happen one at a time, and proposes the release's number when the release is cut, and `main` then takes one tagged merge commit for each release. The owner set this on 2026-11-27, when the issue's body was rewritten on the owner's word. The pin of the check `inspection` and the settle change with it, and the orchestrator's decision of the number moves to the release's close.
  to: **A work item's pull request never merges into `main`: it merges into the integration branch of the bullet above, and only a release's pull request merges into `main`.** So `main` takes one tagged merge commit for each release. The owner set this on 2026-11-27, when the body of issue #279 was rewritten on the owner's word. From the moment a release's settle pull request opens until the release's tag, nothing else merges into the integration branch, so the release that is gated, settled and tagged is the one that ships. The orchestrator merges each work item, and holds that freeze by merging nothing; a cleared pull request that waits keeps its inspection. A release takes no stabilization branch of its own. A branch cut from the integration branch for the close has to come back into it, and the ruleset of the release branches allows the squash merge alone: on a scratch repository, the second release cut that way stopped on a conflict in the version's line when it merged into `main` (issue #1122). The pull requests of releases 0.10.0 to 0.13.0 into `main` each merged between 15 minutes and 3 hours 41 minutes after they opened, and one party merged, so the freeze held little back. A queue that merges the cleared pull requests one at a time and holds them through the freeze is issue #1081.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: **작업의 PR은 `main`에 머지하지 않고, 이슈 #279부터는 머지 큐 뒤의 통합 브랜치 하나로 머지합니다.** 지금도 작업의 PR은 모두 위 항목의 번호 있는 릴리스 브랜치로 머지하고, `main`에 머지하는 것은 릴리스의 PR 하나뿐이므로, 이 규칙은 이미 지켜지고 있습니다. 이슈 #279는 그 브랜치를 이름에 번호가 없는 브랜치 하나로 만들고, 그 앞에 머지 큐를 두어 머지가 한 번에 하나씩 이루어지게 하며, 릴리스를 끊을 때 그 릴리스의 번호를 제안하게 합니다. 그러면 `main`은 릴리스마다 태그가 달린 머지 커밋 하나씩만 받습니다. 저장소 소유자가 2026-11-27에 정했고, 그날 이슈의 본문이 저장소 소유자의 말에 따라 다시 쓰였습니다. 검사 `inspection`이 고정하는 버전과 settle도 함께 바뀌고, orchestrator가 번호를 정하는 때는 릴리스를 마칠 때로 옮겨 갑니다.
  to: **작업의 PR은 `main`에 머지하지 않습니다. 위 항목의 통합 브랜치로 머지하고, `main`에 머지하는 것은 릴리스의 PR뿐입니다.** 그래서 `main`은 릴리스마다 태그가 달린 머지 커밋 하나씩만 받습니다. 저장소 소유자가 2026-11-27에 정했고, 그날 이슈 #279의 본문이 저장소 소유자의 말에 따라 다시 쓰였습니다. 릴리스의 settle PR이 열린 때부터 그 릴리스의 태그를 달 때까지는 다른 어떤 것도 통합 브랜치에 머지하지 않습니다. 그래서 게이트를 돌리고 settle을 하고 태그를 단 바로 그 릴리스가 나갑니다. 작업마다의 머지는 orchestrator가 하므로, orchestrator가 아무것도 머지하지 않는 것으로 이 동결을 지킵니다. 그동안 기다리는 합격한 PR의 검수는 그대로 유효합니다. 릴리스는 자기만의 안정화 브랜치를 갖지 않습니다. 릴리스를 닫으려고 통합 브랜치에서 딴 브랜치는 통합 브랜치로 돌아와야 하는데, 릴리스 브랜치의 규칙 세트는 squash 머지만 허용합니다. 임시 저장소에서 그렇게 끊은 두 번째 릴리스는 `main`에 머지할 때 버전 줄의 충돌로 멈췄습니다(이슈 #1122). 릴리스 0.10.0~0.13.0의 `main`으로 가는 PR은 저마다 열린 뒤 15분에서 3시간 41분 사이에 머지되었고 머지하는 쪽은 하나였으므로, 동결이 붙잡아 둔 것은 많지 않았습니다. 합격한 PR을 한 번에 하나씩 머지하고 동결 동안 붙잡아 두는 큐는 이슈 #1081입니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: **A release's pull requests merge into its branch by squash, and the release branch merges into `main` by a merge commit.**
  to: **A release's pull requests merge into the integration branch by squash, and that branch merges into `main` by a merge commit.**
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: **릴리스의 PR은 squash로 릴리스 브랜치에 머지하고, 릴리스 브랜치는 머지 커밋으로 `main`에 머지합니다.**
  to: **릴리스의 PR은 squash로 통합 브랜치에 머지하고, 통합 브랜치는 머지 커밋으로 `main`에 머지합니다.**
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: Where the settle is the commit that moves the version, the gate runs after that move. Where the release's first pull request moved it, the gate the settle runs stands after the settle's own changes.
  to: The settle's commit moves the version to the release's number, and with it the clone step of `.github/workflows/owlery-inspection.yml`, so the gate runs after that move. In a release whose first pull request moved the version to its number, as each release cut on a numbered branch did, the gate the settle runs stands after the settle's own changes.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: settle이 버전을 올리는 커밋이면 게이트는 그 이동 뒤에 돌고, 릴리스의 첫 PR이 이미 올렸다면 settle이 돌리는 게이트는 settle 자신의 변경 뒤에 섭니다.
  to: settle의 커밋이 버전을 그 릴리스의 번호로 올리고 `.github/workflows/owlery-inspection.yml`의 클론 단계도 함께 옮기므로, 게이트는 그 이동 뒤에 돕니다. 번호 있는 브랜치에서 딴 릴리스처럼 첫 PR이 버전을 그 번호로 이미 올린 릴리스에서는, settle이 돌리는 게이트가 settle 자신의 변경 뒤에 섭니다.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: A number set when a release's branch is cut is set for that one release alone, and from issue #279 on a number set when the release is cut follows what merged.
  to: A number set when a release's branch was cut, the rule until issue #1122, was set for that one release alone and still before its content was known, and a number set when the release is cut follows what merged.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: 릴리스 브랜치를 딸 때 정하는 번호는 그 릴리스 하나에만 붙고, 이슈 #279 뒤로 릴리스를 끊을 때 정하는 번호는 머지된 것을 따릅니다.
  to: 이슈 #1122 전까지의 규칙대로 릴리스 브랜치를 딸 때 정한 번호는 그 릴리스 하나에만 붙었지만 여전히 무엇이 담길지 알기 전에 정해졌고, 릴리스를 끊을 때 정하는 번호는 머지된 것을 따릅니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: It fetches `pr-check/` from Owlery's repository at the tag of the release that last wrote the workflow, and runs `chain_check.py` against the base branch on Python 3.12 or newer. Until that tag exists it fetches the release's branch.
  to: It fetches `pr-check/` from Owlery's repository at the tag of the version of the build that last wrote the workflow, and runs `chain_check.py` against the base branch on Python 3.12 or newer. Where no such tag stands, as for a build made between two releases, it fetches Owlery's integration branch, `release/next` ([docs/roadmap.md *Releases and the tracker*](roadmap.md#releases-and-the-tracker)). A workflow that a build before issue #1122 wrote falls back to the branch `release/v<version>` of its pinned version, and the app reads the pin of either spelling.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그리고 그 워크플로를 마지막으로 쓴 릴리스의 태그에서 Owlery 저장소의 `pr-check/`를 받아, Python 3.12 이상에서 `chain_check.py`를 기준 브랜치에 대해 실행합니다. 그 태그가 생기기 전에는 그 릴리스의 브랜치에서 받습니다.
  to: 그리고 그 워크플로를 마지막으로 쓴 빌드의 버전 태그에서 Owlery 저장소의 `pr-check/`를 받아, Python 3.12 이상에서 `chain_check.py`를 기준 브랜치에 대해 실행합니다. 두 릴리스 사이에 만든 빌드처럼 그 태그가 없으면 Owlery의 통합 브랜치 `release/next`에서 받습니다([docs/roadmap.ko.md *릴리스와 트래커*](roadmap.ko.md#릴리스와-트래커)). 이슈 #1122 전의 빌드가 쓴 워크플로는 고정한 버전의 `release/v<version>` 브랜치로 내려가고, 앱은 두 표기의 고정 버전을 모두 읽습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The fallback clone of the branch `release/v<version>` in the workflow a setup writes | `apps/desktop/src/daemon/records-place.ts#workflowText` | The fallback of H2 takes its place. A workflow that already holds the numbered fallback is still read (A3). |
| The same fallback in this repository's own workflow | `.github/workflows/owlery-inspection.yml` | The text of A5 takes its place. |
| The rule that a release's first pull request moves the version to the release's number, and that the number stays after the branch's cut | `docs/roadmap.md` *Releases and the tracker*, and `docs/roadmap.ko.md` *릴리스와 트래커* | The operations of *Rule changes* on the bullet that opens **Each release is built on a release branch of its own.** write the marker of H3 and the number at the cut in its place. |
| The sentences that wait for issue #279 | `docs/roadmap.md` *Releases and the tracker*, and `docs/roadmap.ko.md` *릴리스와 트래커* | #279 closed into #1081, #1122 and #1123 on 2026-12-09. Each operation of *Rule changes* states the rule that now holds, and the queue's sentence cites #1081. |

The marker of H3 and the freeze are the rules the work adds. The marker takes the place of the first pull request's move of the version to the release's number, which the third row removes. The freeze takes out no rule: the roadmap held none on what merges while a release closes, and the orchestrator held the freeze without one.

Framed 2026-12-20 by framer, before the build.
