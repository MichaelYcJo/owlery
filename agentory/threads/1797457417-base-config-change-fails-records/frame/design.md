# Design: #1373, a base change to `agentory/config.json` fails a pull request's records and inspection

## Grounding

The tree as read at `04eb99d86`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *The inspection and its check* | The check `inspection` shows the inspection's state on the pull request's head commit. The decision of *Scope* item 1 makes the job judge that commit, the one it posts on. |
| `docs/architecture.md` *Records are committed to the repository* | The paragraph opening **Whether an inspection is cleared is read from the branch's head commit alone** has the daemon and the check read the same records at the head, and the broad gate arm compare the newest run's tree with HEAD's as the daemon's gate does. The rule change of this work stands in the same section, on the paragraph opening **The PR check runs on GitHub without the app**. |
| `docs/iadd.md` *The three states, as Owlery reads them* | A merge of the base that the branch commits is read by this rule, and this work leaves it as it stands (*User scenarios & acceptance* row S2). |
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | What produces the refusal stands in this repository (G4), so the frame changes it. Merging the base by hand before each pull request, as release 0.9.0's orchestrator did, is the symptom's workaround and no part of the work. |
| `docs/testing.md` *The runs of a work item* | The commands of phase 1's *Verified by* cell. |

**G1, where the refusal comes from (read).** The job `records` stands in `.github/workflows/owlery-inspection.yml`, the workflow `inspection`, and not in `.github/workflows/check.yml`, which holds no such job. Its checkout step is `actions/checkout@v4` with `fetch-depth: 0` and no `ref:`. Its next step clones this repository, Owlery's own, at the tag `v0.9.0`, or at `release/v0.9.0` where the tag is missing. Its last step runs `pr-check/skills/code-review/scripts/chain_check.py --baseline "origin/${{ github.base_ref }}" --post` from that clone. So the check is this repository's own code under `pr-check/`, and no file of the AgenticSeal plugin runs in the job. `pr-check/README.md` *Where the files come from* says the scripts started from AgenticSeal 0.38.4 and have been Owlery's own since that day.

**G2, the job judged GitHub's merge commit (executed).** `gh run view 49783121637 --log` prints the log of the run of `inspection` on #1367 of 2026-12-16. In it the checkout step fetched `refs/pull/1367/merge` and printed `HEAD is now at` a commit titled `Merge` #1367's head `into d37f987c6`. The check then printed the error `the newest gate run is behind HEAD: agentory/config.json changed after the commit it names, ..., which holds the broad gate's command and its input, Check inputs`. So the job judged the merge of the pull request's head into its base that GitHub prepares for a pull request, not the head.

**G3, the job posts on the head (read).** `chain_check.py`'s usage text says `--post` sends the outcome as the check `inspection` on the event payload's `pull_request.head.sha`. So the job judged one commit and posted its verdict on another.

**G4, what produces the refusal (read).** In `pr-check/skills/code-review/scripts/chain_check.py`, the broad gate arm compares the tree of the commit the newest gate run names with HEAD's tree, at each path of the gate's input and at the records root's `config.json`. A merge of the base after the run therefore owes a run at the merge, which the script's usage text and `README.md` *The inspection check on GitHub* state for a merge the branch commits. Under the job's checkout, HEAD is GitHub's merge, whose tree holds every change the base gained since the branch forked. `Check inputs` of `agentory/config.json` names `:(exclude)agentory/threads/` for `Broad gate`, so every path outside `agentory/threads/` is input. The producer is the checkout's choice of commit: any change the base gained outside `agentory/threads/` after the branch's gate run refuses the pull request, and `agentory/config.json` is the path git's order names first.

**G5, the class is every path of the gate's input (executed).** In a `git clone --no-local` of the worktree under the framer's scratch directory, `git diff --name-only <the commit #1367's newest gate run names> <GitHub's merge commit of #1367> -- ':(exclude)agentory/threads/'` names 75 paths, `agentory/config.json` first and `apps/desktop/src/daemon/accounts.ts` second. The merge commit was fetched by its hash from GitHub, and its tree equals that of `git merge --no-ff` of #1367's head into `d37f987c6` made in the clone.

**G6, the same check at the head refuses nothing (executed).** In the same clone, with `origin/release/v0.9.0` set to `d37f987c6`, `pr-check/` written from the tag `v0.9.0`, and `GITHUB_HEAD_REF` set to #1367's branch, the probe `<scratch>/test_tmp_check.sh <commit>` ran `python3 <scratch>/check-0.9.0/pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0`. At GitHub's merge commit it printed the refusal of G2 on `trail/gate.md`. At #1367's head commit, as `gh pr view 1367 --json headRefOid` gave it, it printed no refusal, only the two lines that say no event payload was read. Both runs exited 0, since a run with no payload judges no ready pull request.

**G7, what keeps the landed tree tested, checked (read).** The daemon reads a work item's records at the branch's head, and its gate compares the newest run's tree with the head's as the check's gate arm does (`apps/desktop/src/daemon/chain/step.ts`, and `docs/architecture.md` *Records are committed to the repository*). Owlery's merge of a pull request waits until the head holds the base's tip, since GitHub runs no check again when a base moves (`apps/desktop/src/daemon/base-tip.ts`, read by the merge decision of `apps/desktop/src/daemon/chain/pull-request.ts`). Where the branch then merges the base, the gate's run lapses at each path of its input the merge brought, in the daemon and in the check alike, and the gate runs at the merge. So the tree Owlery merges has passed the gate without the job reading GitHub's merge. A reading of GitHub's merge held that only for a run started after the base moved, since GitHub starts no run of `inspection` when a base moves.

**G8, the workflow is written by the app (read).** `apps/desktop/src/daemon/records-place.ts` writes this workflow's text for a version of Owlery. `apps/desktop/test/records-place-workflow-text.test.ts` holds this repository's `.github/workflows/owlery-inspection.yml` to the text written for the app's version. The same source file moves a connected repository's workflow whose pinned version is older than the app's by writing the text of the app's version whole, and of the old text it reads only the two clone lines, for the version they pin.

**G9, the version move (read).** The description of the milestone `release: 0.10.0`, read with `gh api repos/MichaelYcJo/owlery/milestones` on 2026-12-17, says the first pull request of the release moves the version to 0.10.0 and the workflow's pin to `v0.10.0`. Until that tag exists the clone falls back to the release's branch, so once the move merges, pull requests into the release branch run `pr-check/` as that branch holds it.

**G10, the files the work grows (executed).** `wc -l` gives 762 lines for `apps/desktop/src/daemon/records-place.ts`, 555 for `apps/desktop/test/pr-check-gate.test.ts` and 107 for `apps/desktop/test/records-place-workflow-text.test.ts`. `scripts/file-sizes.mjs` names a guide of 800 lines and a limit of 1000 for files under `apps/desktop/src` and `apps/desktop/test`.

**G11, the plugin's own workflow (read).** `.github/workflows/` of this repository holds `check.yml`, `owlery-inspection.yml`, `package.yml` and `rerun-unstarted.yml` (`ls`, executed), so the plugin's workflow `hygiene.yml` does not run here. The plugin's template of it, `templates/setup/hygiene.yml` of AgenticSeal 0.60.2, also checks out with no `ref:`. Whether the plugin's own check then refuses a base change as this one did is `unverified`, and the plugin's maintainer answers it through the follow-up draft the framer hands back.

**G12, GitHub's side of the run (unverified).** Two behaviours of GitHub's runner stand under phase 1, and the orchestrator's run on the real path in its *Verified by* cell answers both: that a `pull_request` run takes the workflow file as GitHub's merge commit holds it, so a pull request from a branch that changes the file runs the changed file; and that `actions/checkout@v4` with a commit's hash as `ref:` and `fetch-depth: 0` checks that commit out with `origin/<base>` fetched.

**G13, the places that state the job's checkout (executed).** `git grep -n -e "actions/checkout" -e "checks out" -e "체크아웃" -e "merge ref" -e "GitHub's merge" 04eb99d86 -- docs README.md README.ko.md pr-check apps/desktop/src .github CLAUDE.md` names four places that state which commit the job `records` checks out: the paragraph opening **The PR check runs on GitHub without the app** of `docs/architecture.md` and of `docs/architecture.ko.md` (`## Rule changes`), `.github/workflows/owlery-inspection.yml` (*Scope* item 2) and `apps/desktop/src/daemon/records-place.ts` (*Scope* item 1). Each other line it prints is the checkout of another workflow (`check.yml`, `package.yml`, `rerun-unstarted.yml`), a checkout of a worktree or a branch on the person's machine, or the README's title of a check that could not read its checkout, and each holds as it stands. `README.md`, `README.ko.md` and `pr-check/README.md` state no commit the job checks out, and *Scope* item 5 gives each the sentence.

## What the daemon could do beyond the issue

- The records dialog's line on a move of the workflow says what the older check gets wrong until the move, for `Accepted inspectors` and `Hotfix prefix`. It could say the same of an older check that reads GitHub's merge, so a person whose pull requests fail as #1367's did sees why before the move. This adds a field to the move's protocol and a screenshot, and is drafted as a follow-up.
- The daemon reads the `inspection` check GitHub lists on a pull request's head. Where that check failed while the daemon's own reading at the same head is cleared, the work item's view could show the check's title beside the daemon's state, since two programs that read the same records answer apart only on records no code of Owlery's wrote. #1367's refusal would have shown at once. This is drafted as a follow-up.
- Bringing every open pull request of a release up to its base's tip in turn, so that only one runs the gate at the merge at a time, is #1081's.

## Scope

In:

1. `apps/desktop/src/daemon/records-place.ts`: the workflow text it writes holds the checkout step that H1 states, with a comment in the workflow that says why the job checks out the head. The source's own comment on that text says the same.
2. `.github/workflows/owlery-inspection.yml`: the checkout step of H1, so the file stays the text written for the app's version (G8).
3. The cases. `apps/desktop/test/records-place-workflow-text.test.ts` holds H1 in the written workflow text. `apps/desktop/test/pr-check-gate.test.ts` holds row S1: a branch whose gate record and cleared inspection stand at its head, and a base that gains a change to `agentory/config.json` after that record. The check run at the commit the workflow's checkout names passes. Row S2, the same base merged by the branch, is held by that file's existing cases of a merge of the base, and the build adds a case for it only where none of them merges a path of the gate's input after the gate record. The S1 case is shown red against the workflow text as it stood before the change, whose checkout names no `ref:` and so takes GitHub's merge.
4. The rule changes of `## Rule changes`, written into `docs/architecture.md` and `docs/architecture.ko.md`.
5. The other places that state which commit the job checks out: `README.md` *The inspection check on GitHub*, `README.ko.md` *GitHub의 검수 검사* and the opening paragraphs of `pr-check/README.md`, each given one sentence. The sentence says the job checks out the pull request's head commit and never GitHub's merge of it into the base. So a change the base gained that the branch has not merged lapses neither the inspection nor the broad gate's run.

Out:

- `pr-check/`'s scripts. They read HEAD, and HEAD becomes the commit they post on (G6), so no arm changes.
- The second *Done when* item of #1373, the daemon's pull request stage merging the base before it opens or updates a pull request. The issue asks for it only where a base change lapses the gate, and under this frame none does. Owlery's merge already waits for the head to hold the base's tip (G7), and bringing open pull requests up to their base is #1081's.
- A refusal that names the base's commit. After the change the gate lapses only at a merge of the base that the branch committed, and the branch's own log holds that merge.
- `.github/workflows/check.yml`, whose jobs check out GitHub's merge. Its suite into `main` tests the merged tree by design (`docs/testing.md` *`check` on GitHub*), and its leg into a release branch reads only whether a change holds documents alone.
- The plugin's `hygiene.yml` and its check (G11), drafted as a follow-up for the plugin.
- The two items of *What the daemon could do beyond the issue*, drafted as follow-ups.
- A pull request from a fork, for which `README.md` *The inspection check on GitHub* says GitHub posts no `inspection` check. Row Q1 of `frame/questions.md` holds the run that would show the `records` job's own result there.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A base change after the gate | Given a ready pull request whose head holds its work item's newest gate run and a cleared inspection, when the base gains a commit that changes `agentory/config.json`, or any other path of the broad gate's input, and an event of the pull request then runs the workflow, then `inspection` passes with the cleared title and the job `records` passes. Neither names the base's change. | The S1 case of *Scope* item 3; G6; phase 1's run on the real path |
| S2 The branch merges the base | Given the same pull request, when the branch commits a merge of the base that brings a path of the gate's input, then the check fails until the broad gate runs at the merge, under the lapsed title `README.md` *The inspection check on GitHub* gives, as it does today. | The cases of `apps/desktop/test/pr-check-gate.test.ts` that merge the base, as *Scope* item 3 states |
| S3 One commit judged and posted | When the workflow runs on a pull request event, then its checkout step checks out the commit the event names as the pull request's head, which is the commit the check posts `inspection` on, and no merge commit. | The case of *Scope* item 3 in `apps/desktop/test/records-place-workflow-text.test.ts`; phase 1's run on the real path |
| S4 Concurrent runs | Given a run in progress, when the branch gains a push, then the workflow's concurrency group cancels the older run as today, and each run judges the head its own event names, so no run posts on a commit it did not judge. | Read: the concurrency block of the workflow text is unchanged, and H1 names the event's own head |
| S5 Older builds | Given a connected repository whose workflow pins an earlier version of Owlery, then it reads GitHub's merge until the app's move writes the workflow whole for the app's version, after which it checks out the head. A workflow whose clone lines a person rewrote reads no version and gets no move, as today. | The existing move cases of `apps/desktop/test/records-place-workflow.test.ts`, whose moved text is the text written for the app's version |
| S6 This repository's own pull requests | Once the change merges into the release branch, every later pull request into that branch runs the changed workflow, since GitHub takes the workflow file from its merge commit (G12). | Phase 1's run on the real path |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The checkout step of the job `records`, in `workflowText`'s text and in `.github/workflows/owlery-inspection.yml`, is `actions/checkout@v4` with two inputs under `with:`: `ref: ${{ github.event.pull_request.head.sha }}` and `fetch-depth: 0`. The comment beside `fetch-depth` stays. | GitHub's runner, which checks the commit out; `chain_check.py`, which reads HEAD as that commit and posts on the same `pull_request.head.sha`; every connected repository whose workflow the app writes or moves |

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The workflow checks out the pull request, fetches `pr-check/` from Owlery's repository at the tag of the release that last wrote the workflow, and runs `chain_check.py` against the base branch on Python 3.12 or newer. Until that tag exists it fetches the release's branch. A pull request whose branch no `routing.md` of the records names declares nothing: the check examines nothing and passes it.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  to: The workflow checks out the pull request's head commit, which is the commit the check posts its verdict on, and never the merge of that commit into the base that GitHub prepares for a pull request. It fetches `pr-check/` from Owlery's repository at the tag of the release that last wrote the workflow, and runs `chain_check.py` against the base branch on Python 3.12 or newer. Until that tag exists it fetches the release's branch. A pull request whose branch no `routing.md` of the records names declares nothing: the check examines nothing and passes it. So the check judges the commit the daemon judges, and a change the base gained after the branch's newest gate run, which the branch has not merged, lapses neither that run nor the inspection. A merge of the base that the branch commits is read as [The three states, as Owlery reads them](iadd.md#the-three-states-as-owlery-reads-them) states. Until #1373 the workflow checked out GitHub's merge, and on 2026-12-16 the check refused the gate run of #1367 for a change of `agentory/config.json` that only its base had made.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/pr-check-gate.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 워크플로는 PR을 체크아웃하고, 그 워크플로를 마지막으로 쓴 릴리스의 태그에서 Owlery 저장소의 `pr-check/`를 받아, Python 3.12 이상에서 `chain_check.py`를 기준 브랜치에 대해 실행합니다. 그 태그가 생기기 전에는 그 릴리스의 브랜치에서 받습니다. 기록의 어느 `routing.md`도 가리키지 않는 브랜치의 PR은 아무것도 선언하지 않은 것입니다. 검사는 아무것도 살피지 않고 그 PR을 통과시킵니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts
  to: 워크플로는 PR의 head 커밋을 체크아웃합니다. 검사가 판정을 올리는 바로 그 커밋이고, GitHub가 PR마다 마련하는, 그 커밋을 기준 브랜치에 합친 머지 커밋은 체크아웃하지 않습니다. 그리고 그 워크플로를 마지막으로 쓴 릴리스의 태그에서 Owlery 저장소의 `pr-check/`를 받아, Python 3.12 이상에서 `chain_check.py`를 기준 브랜치에 대해 실행합니다. 그 태그가 생기기 전에는 그 릴리스의 브랜치에서 받습니다. 기록의 어느 `routing.md`도 가리키지 않는 브랜치의 PR은 아무것도 선언하지 않은 것입니다. 검사는 아무것도 살피지 않고 그 PR을 통과시킵니다. 그래서 검사는 데몬이 판정하는 커밋을 판정합니다. 브랜치의 가장 새 게이트 실행 뒤에 기준 브랜치가 얻었고 브랜치가 아직 머지하지 않은 변경은 그 실행도 검수도 무효로 만들지 않습니다. 브랜치가 커밋한 기준 브랜치의 머지는 [Owlery가 읽는 세 상태](iadd.ko.md#owlery가-읽는-세-상태)가 정한 대로 읽습니다. #1373 전까지 워크플로는 GitHub의 머지 커밋을 체크아웃했고, 2026-12-16 검사는 기준 브랜치만 바꾼 `agentory/config.json` 때문에 #1367의 게이트 실행을 거절했습니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/pr-check-gate.test.ts

## Removes

- nothing
  why: The work changes the commit one job checks out and adds sentences and cases. No reader, copy, rule sentence or test pin of the tree goes, and the hand merge of the base it makes unneeded was an act of a run, not a part of the tree.

Framed 2026-12-17 by framer, before the build.
