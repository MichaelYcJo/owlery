# Design: a pr.md after the verdict reads as lapsed (#1189)

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *A work item's directory*, the rule opening **The closing records are** | The one statement of the closing records' members in the policy root, `trail/gate.md`, `inspection.md` and `trail/refusals.md`. The work adds `pr.md` and each `pr.<lang>.md` to it (`## Rule changes`, H1). The table above the rule already calls `pr.md` "a text Owlery copies into no body", which holds. |
| `docs/aicd.md` *The three states, as Owlery reads them* and *What holds for every workflow*, item 2 | An inspection stays cleared where "nothing but the closing records changed after that commit", and lapses otherwise. The rule reads the closing records by name, so a new member changes what lapses with no change to these sentences. |
| `docs/architecture.md` *Records are committed to the repository*, the rule opening **The inspection record is the newest verdict block of `inspection.md`** | Its last sentence states the list a second time. The work makes it cite `docs/aicd.md` *A work item's directory* (`## Rule changes`, `## Removes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening **A repository names its broad gate's input in `Check inputs`** | "The closing records never are" input of the broad gate, in the daemon and in the check. A new member of the list leaves the gate's input with no change to the sentence (S5). |
| `docs/product.md` *File explorer and editor*, the rule opening **A person edits and saves a file in the Files tab** | "The closing records of a work item, which no reading of the inspection counts as a change, are never saved from the window." The rule names no member, so `pr.md` and `pr.<lang>.md` become read-only in the Files tab once they are closing records (S8, G6). |
| `pr-check/README.md` *Where the files come from* | "Owlery follows no release of AgenticSeal, and nothing holds a file here to AgenticSeal's bytes." The fix is Owlery's own change of its copy. It takes the plugin's members and pattern (G2) and keeps `trail/refusals.md`, which the plugin's list does not hold. |
| `docs/testing.md` *The runs of a work item* | The runs each phase's *Verified by* cell names: the listing of `node apps/desktop/scripts/tests-reading.mjs`, the launcher, the typecheck, and the slowed run of a `process`, `daemon`, `pty` or `app` file whose cases a phase adds or changes. |

**G1. What produces the symptom.** Executed on 2026-12-18. `gh pr view 1460 --json number,state,headRefOid,closedAt` read release 0.10.1's #1408 pull request #1460 as closed on 2026-12-17. `gh api repos/{owner}/{repo}/commits/<head>/check-runs` at its head read the check `inspection` as `failure`, titled "Inspection lapsed: a commit landed after `<cleared>`", `<cleared>` standing for the commit its verdict cleared, which no branch of `main` or of a release holds. The refusal said: "the inspection lapsed: `agentory/threads/1797483330-the-inspection-sheet-scrolls-sideways-at-least-width/pr.md` changed after the cleared commit `<cleared>`, outside the closing records; a new inspection is owed at HEAD". `git show --stat` of that head showed one changed file, the work item's `pr.md`, under the subject "chore: record the owner's answer to Q1 of #1408 in its pull request's body". This is the issue's second case, an existing `pr.md` edited after the verdict. Read: in `pr-check/skills/code-review/scripts/chain_check.py`, the list of closing records holds the gate's record, the inspection and the refusals. The inspection arm skips a path only where it is one of those three under the work item's directory, so a commit of the branch's own that changes `pr.md` after the cleared commit lapses the inspection. The producer stands in the repository and is what the issue asks to change, so the frame changes it.

**G2. What the plugin's own check lets follow the cleared commit.** Read: the AgenticSeal plugin 0.61.1, which this repository's runs use, defines the closing records in its `skills/code-review/scripts/chain_check.py` as the gate's record, `inspection.md` and `pr.md`, and each file directly in the work item's directory whose name matches `pr.*.md`, the pattern its `lib/optin.py` names. The check matches that pattern with Python's `fnmatch.fnmatchcase` on a name that holds no `/`. Its list holds no `trail/refusals.md`, which Owlery's daemon writes and the plugin does not.

**G3. When the plugin's run writes `pr.md`.** Read: the plugin 0.61.1's `skills/implement/SKILL.md` *3. The SDD file set*, the row of `pr.md`, gives its time as "once `inspection.md` reading `cleared` is committed". It calls the file the body's first part, "a report of the result that no round and no inspection reads", written with its `pr.<lang>.md` where the two language keys of `config.json` differ. So every work item this repository runs under the plugin commits `pr.md` after its cleared verdict, as #1189 and its comment of #1268 report.

**G4. Owlery writes no `pr.md`.** Read: `apps/desktop/role-bundle/skills/implement/SKILL.md`, the row of `pr.md`: "nobody: Owlery writes no `pr.md`, and composes the pull request's body from the records the head commit holds, its inspection section first", and "a `pr.md` a person commits is a record Owlery copies into no body". The body arm of `chain_check.py` compares the body's inspection section with `inspection.md` alone. So no reader of Owlery's, and no arm of its check, takes a `pr.md` into anything it judges after the verdict.

**G5. Where the daemon reads the closing records.** Read: `apps/desktop/src/daemon/chain/record-names.ts` holds the daemon's list as the same three files, and its docstring says that the check "holds the same list". Every reading of the list goes through one of two forms. The first compares a path with each member under the directory, in `apps/desktop/src/daemon/chain/step.ts`, which the order's reading of the inspection there, `apps/desktop/src/daemon/inspection-state.ts` and `apps/desktop/src/daemon/hand-save.ts` call. The second is a literal excluding git pathspec built from each member, which `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/inspection-sheet-records.ts` and `apps/desktop/src/daemon/build-stages.ts` hand to the walks of the branch's commits in `apps/desktop/src/daemon/commit-reads.ts`. A literal pathspec cannot name the files matching `pr.*.md`, so the second form needs more than a new member. This is a structural assumption of *Scope* item 2.

**G6. Why the Files tab refuses a closing record.** Read: the frame of #1213, in the commit `c1dc81e7b` that merged it, decided that the closing records are read-only in the window, since "a save of one would be the one edit from the window that reaches the branch with the inspection still cleared", and it rejected a split reading for the window, since the check would then give another answer. Its cases stand in `apps/desktop/test/hand-save.test.ts` and in `apps/desktop/test/daemon-hand-save.test.ts`, the case opening "keeps the inspection cleared after a refused save of a closing record". The same grounds hold for `pr.md` once it is a closing record, so this work does not argue them again.

**G7. Which copy of the check judges this repository's pull requests.** Read: `.github/workflows/owlery-inspection.yml` at `90c6132ee` clones the check at the tag `v0.10.1`, or the branch `release/v0.10.1` where the tag is absent, and runs that copy's `chain_check.py`. The milestone `release: 0.10.2`, read with `gh api repos/{owner}/{repo}/milestones/39` on 2026-12-18, gives the move of the workflow's pin to v0.10.2 to the release's first pull request. Executed on 2026-12-18: `git ls-remote origin refs/tags/v0.10.1 refs/tags/v0.10.2 refs/heads/release/v0.10.2` listed the tag `v0.10.1` and the branch `release/v0.10.2`, and no tag `v0.10.2`. So a pull request of this repository runs this work's change only where the workflow's pin names a ref that holds it. This work's own pull request runs the copy its base's pin names (*Overlap with the release* of `frame/plan.md`).

**G8. Every place that states the list.** Executed: `git grep -n "trail/refusals.md" 90c6132ee -- ':!agentory/threads'`, `git grep -n "REFUSALS_FILE" 90c6132ee -- ':!agentory/threads'` and `git grep -n "CLOSING_RECORDS\|closing records\|closing record" -- ':!agentory/threads'`, and a read of each line they printed. The places that state the three members as the closing records are each named by a *Scope* item, a `## Rule changes` operation or a `## Removes` row:

- `pr-check/skills/code-review/scripts/chain_check.py`: the list, the comment above it, and the usage text's `inspection` paragraph (*Scope* item 1).
- `apps/desktop/src/daemon/chain/record-names.ts`: the list and its docstring (*Scope* item 2).
- `apps/desktop/src/shared/protocol-chain.ts`: the comment that says when a chain rests, which restates the three (`## Removes`).
- `apps/desktop/role-bundle/agents/inspector.md` *Rules*, the rule opening **The inspection covers the audited commit, and a later run audits what came after**, and `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection*, the rule opening **A ready pull request passes only where** (*Scope* item 4).
- `docs/aicd.md` *A work item's directory* and `docs/architecture.md` *Records are committed to the repository*, with their `.ko.md` editions (`## Rule changes`).
- Cases: `apps/desktop/test/role-bundle-review.test.ts` pins the two role texts' sentences (*Scope* item 4). `apps/desktop/test/hand-save.test.ts` names the three in a comment and in the loop of its read-only case (*Scope* item 3). `apps/desktop/test/chain.test.ts` builds a list of the three for its cases of the step owed, which hold as they stand, since a list that leaves out a member still holds each case it feeds.

Every other line the searches printed names `trail/refusals.md` as a file of its own, as a writer, a reader or a migration of it, or says "closing records" without naming the members. Each holds as it stands. The searches are a sample of the class, and `frame/plan.md` *Alternatives considered* leaves each further place outside the policy root to the build.

**G9. The check and the daemon have been held to one answer by a case before.** Read: `apps/desktop/test/hotfix-prefix.test.ts`, the case opening "reads each object a base can hold at `agentory/config.json`", loads `chain_check.py` with `python3` beside the daemon's own reading of the same repository and expects the two to agree. `pr-check/README.md` says "The app does not ship this folder and the daemon runs none of it", and no module under `apps/desktop/src` imports from `pr-check/`.

**G10. The sizes a check holds.** Executed: `wc -l` at `90c6132ee` gives `chain_check.py` 3520, `record-names.ts` 210, `chain/step.ts` 646, `commit-reads.ts` 629, `chain/standing.ts` 517, `inspection-sheet-records.ts` 271, `build-stages.ts` 528, `hand-save.ts` 330, `protocol-chain.ts` 129, `pr-check-records.test.ts` 718, `pr-check-gate.test.ts` 583, `inspection-state.test.ts` 473, `hand-save.test.ts` 371, `daemon-hand-save.test.ts` 270, `role-bundle-review.test.ts` 581 and `chain.test.ts` 820. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 for `apps/desktop/src` and `apps/desktop/test`. `chain.test.ts` already stands past the guide, and this work adds no case to it. `pr-check/` is outside those folders.

**G11. The policy root has no index.** Read: `docs/` holds no `README.md`, so each `file:` of `## Rule changes` is the document whose section states the rule, with its `.ko.md` edition.

## Scope

In:

1. **The check's closing records take `pr.md` and each `pr.<lang>.md`.** In `pr-check/skills/code-review/scripts/chain_check.py`, the closing records are the members H1 states. Every reading of the check that asks whether a path is a closing record reads one answer: the inspection arm, the broad gate arm, and the walk of the commits after the gate's run. The comment above the list and the usage text's `inspection` paragraph state the new members. H1. S1, S2, S3 and S5.
2. **The daemon's closing records are the same members.** `apps/desktop/src/daemon/chain/record-names.ts` holds them, with its docstring citing the check's list. Each reading G5 names reaches the pattern member too: the comparison of a path, and the pathspecs that leave the closing records out of a walk of the branch's commits. H1. S6 and S7.
3. **The Files tab takes the daemon's list as it stands.** `apps/desktop/src/daemon/hand-save.ts` reads closing records through the comparison in `apps/desktop/src/daemon/chain/step.ts` (G5), so `pr.md` and each `pr.<lang>.md` become read-only with the sentence every closing record gets (G6). The comment and the read-only case of `apps/desktop/test/hand-save.test.ts` name the new members. S8.
4. **The role texts state the same members.** `apps/desktop/role-bundle/agents/inspector.md` *Rules*, the rule opening **The inspection covers the audited commit, and a later run audits what came after**, names them among the commits that owe no new run. `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection*, the rule opening **A ready pull request passes only where**, names them and gives the reason: `pr.md` and `pr.<lang>.md` are a text Owlery copies into no body, which a run under the AgenticSeal plugin writes after the cleared verdict as a report that no party clears. `apps/desktop/test/role-bundle-review.test.ts` pins the new sentences in place of the old. S9.
5. **One case holds the check and the daemon to one answer.** It stands in `apps/desktop/test/inspection-state.test.ts`, which `## Rule changes` names on the rule's check line. It runs the check's `chain_check.py` from the tree with `python3`, as G9's case does, beside the daemon's reading of the inspection on the same repository. S7.
6. **The policy documents state the members once.** The four operations of `## Rule changes`.

Out:

- **The plugin's rule and its check.** Its check already lets `pr.md` and `pr.<lang>.md` follow (G2), and its run writes `pr.md` after the verdict by its own rule (G3). This work changes neither, and adds no rule of this repository that moves `pr.md` before the inspection (`frame/plan.md` *Alternatives considered*).
- **Which release's copy of the check judges a pull request, and naming a refusal before GitHub does.** These are the other parts of #1289: #735, #1148, #609 and #610, and #748 for the release a script was taken from.
- **The workflow and its pin.** This work changes no workflow (G7). The item that carries the release's version move moves the pin.
- **Other records the orchestrator writes after the verdict**, such as a row of `frame/plan.md` *Judgments of the run* or the `Status` cell of `frame/questions.md`, stay outside the closing records. The plugin's list lets `pr.md` alone follow (G2), and a later round, the inspector and the settle read those records.
- **`trail/refusals.md` stays a closing record** although the plugin's list does not hold it. Owlery's daemon writes it with the verdict (`docs/aicd.md` *A work item's directory*).
- **Owlery's daemon writes no `pr.md`** after this work either (G4).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 `pr.md` after the verdict | Given a ready pull request whose work item's newest verdict block clears commit C, when a commit of the branch's own after C adds the work item's `pr.md` and changes nothing else, then the check `inspection` passes, titled as cleared at C, and refuses nothing at `inspection.md`. | `apps/desktop/test/pr-check-records.test.ts`, running `chain_check.py` with `python3` as GitHub runs it |
| S2 Edited, translated or removed after the verdict | As S1, where `pr.md` stood at C and a commit after C edits it, removes it, or adds or edits a `pr.<lang>.md` directly in the work item's directory, such as `pr.ko.md`: the check passes as S1 says. | `apps/desktop/test/pr-check-records.test.ts` |
| S3 A name that only looks like one | As S1, where the commit after C changes instead the work item's `trail/pr.md`, its `PR.md`, its `pr.md.txt`, a `pr.ko.md` in a folder under its directory, or another directory's `pr.md`: the check fails titled "Inspection lapsed", and its refusal names that path "outside the closing records", as it does today. | `apps/desktop/test/pr-check-records.test.ts` |
| S4 Another commit beside it | As S1, where a commit after C changes `pr.md` and a file outside the work item's directory: the check fails titled "Inspection lapsed" and names the other file. | `apps/desktop/test/pr-check-records.test.ts` |
| S5 The broad gate's input | Given `Check inputs` whose `Broad gate` entry selects the work item's directory, when a commit after the gate's newest run changes `pr.md` alone, then the check's gate arm and the daemon owe no new run of the gate, as for every closing record. | `apps/desktop/test/pr-check-gate.test.ts`, the case of a commit of a closing record alone, for the check; `apps/desktop/test/inspection-state.test.ts`, the step the daemon owes read from the standing of such a repository, for the daemon |
| S6 The window and the order | Given the records of S1 or S2 at the branch's head, the daemon reads the work item's inspection as cleared at C, owes no new inspection, and marks no commit "Lapsed it". | `apps/desktop/test/inspection-state.test.ts`; `apps/desktop/test/daemon-hand-save.test.ts` through a started daemon |
| S7 One list | For each path of S1, S2 and S3, and for `trail/gate.md`, `inspection.md` and `trail/refusals.md`, committed alone after a cleared commit, the check's verdict and the daemon's reading of the inspection agree: both cleared, or both lapsed at that path. | the parity case of *Scope* item 5 in `apps/desktop/test/inspection-state.test.ts` |
| S8 The Files tab | A work item's `pr.md` and a `pr.<lang>.md` of its directory are drawn read-only with the sentence "`<path>` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.", a save of either is refused with nothing written, and the inspection stays cleared. A `pr.md` outside the work item's directory saves as any file does. | `apps/desktop/test/hand-save.test.ts`; `apps/desktop/test/daemon-hand-save.test.ts` |
| S9 The role texts | The inspector's definition and the inspection's form name the same closing records as the check, in the files of the role bundle in the tree. | `apps/desktop/test/role-bundle-review.test.ts` |
| S10 Older builds | A pull request whose workflow fetches the check from a release without this change still lapses at a `pr.md` after the verdict, and an app built without it still reads the inspection as lapsed. This work changes no workflow and no pin (G7). | the proofer's read of the diff, which holds no file under `.github/` |

## User flow

The work changes no flow a user follows: a person's flow through a pull request and the Files tab keeps its steps, and the tab's refusal of a closing record, a step that stands today, names two more files.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The closing records of a work item whose directory is `<dir>`, a path from the repository's top: `<dir>/trail/gate.md`, `<dir>/inspection.md`, `<dir>/trail/refusals.md`, `<dir>/pr.md`, and each path `<dir>/<name>` where `<name>` holds no `/` and matches the pattern `pr.*.md` as Python's `fnmatch.fnmatchcase` matches it: case-sensitive, `*` standing for any run of characters, the empty run among them. A path is compared with the members letter for letter, as git prints it. | The check's arms (phase 1); the daemon's readers of G5, the Files tab and the parity case (phase 2); the role texts and the policy documents (phase 2); the inspector, through the role texts |

## Rule changes

- change
  file: docs/aicd.md
  section: A work item's directory
  from: **The closing records are `trail/gate.md`, `inspection.md` and `trail/refusals.md`.**
  to: **The closing records are `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md`, and each file directly in the work item's directory whose name matches `pr.*.md`, the `pr.<lang>.md` beside `pr.md`, each path compared letter for letter.** Owlery's code writes the first three: the broad gate's run, the verdict, and the calls the inspector's role was refused. `pr.md` and `pr.<lang>.md` are a text Owlery copies into no body, which a run under the AgenticSeal plugin writes after the cleared verdict as a report that no party clears. The pull request check and the daemon read the one list, so a `pr.md` committed after the verdict keeps the inspection on GitHub and in the window alike (#1189).
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-hand-save.test.ts
- change
  file: docs/aicd.ko.md
  section: 작업의 디렉터리
  from: **마감 기록은 `trail/gate.md`, `inspection.md`, `trail/refusals.md`입니다.**
  to: **마감 기록은 `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md`, 그리고 작업 디렉터리 바로 아래에서 이름이 `pr.*.md`에 맞는 파일, 곧 `pr.md` 옆의 `pr.<lang>.md`이며, 경로는 글자 그대로 맞춰 봅니다.** 앞의 셋은 Owlery의 코드가 씁니다. 전체 검사의 실행, 판정, 그리고 검수자의 역할이 거절당한 호출입니다. `pr.md`와 `pr.<lang>.md`는 Owlery가 어느 본문에도 옮기지 않는 글이고, AgenticSeal 플러그인 아래의 실행은 합격 판정 뒤에 어느 쪽도 검수하지 않는 보고로 이것을 씁니다. PR의 검사와 데몬은 같은 목록을 읽으므로, 판정 뒤에 커밋한 `pr.md`는 GitHub에서도 창에서도 검수를 그대로 둡니다(#1189).
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-hand-save.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Only the closing records follow the inspected commit: `trail/gate.md`, `inspection.md` and `trail/refusals.md`.
  to: Only the closing records follow the inspected commit, as [docs/aicd.md *A work item's directory*](aicd.md#a-work-items-directory) lists them.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검수한 커밋 뒤에는 마감 기록인 `trail/gate.md`, `inspection.md`, `trail/refusals.md`만 올 수 있습니다.
  to: 검수한 커밋 뒤에는 [docs/aicd.ko.md *작업의 디렉터리*](aicd.ko.md#작업의-디렉터리)가 늘어놓는 마감 기록만 올 수 있습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The second statement of the closing records' members, in the sentence that ends the rule on the inspection record | `docs/architecture.md` *Records are committed to the repository*, and `docs/architecture.ko.md` *기록은 저장소에 커밋합니다* | `docs/aicd.md` *A work item's directory* and its `.ko.md` edition state the members, and the sentence cites them (`## Rule changes`) |
| The restatement of the three members in the comment that says when a chain rests | `apps/desktop/src/shared/protocol-chain.ts` | `apps/desktop/src/daemon/chain/record-names.ts` holds the list, and the comment names the closing records by citing it |

## What the daemon could do beyond the issue

1. **The window says what the check says of a `pr.md` after the verdict.** The daemon reads the inspection at every branch's head on the machine, whichever session wrote the records, so once its list is the check's, the work item's line, the "Lapsed it" mark and the order give GitHub's answer before the pull request runs its check. *Scope* item 2 delivers this. Inside the scope, cheap.
2. **The daemon names the copy of the check a pull request will run.** It reads each repository's `.github/workflows/owlery-inspection.yml` and could say on a work item's line where the pinned copy's closing records differ from its own, so a session learns before GitHub that a `pr.md` after the verdict will still lapse there (S10). Beyond the scope: #735, #1148 and #609 hold the question of which copy judges a record and how a session sees its refusal.
3. **The daemon tells a session which records it may still write after the verdict.** It knows the verdict's commit and every commit after it, so it could answer a pane's session, before a commit, whether that commit would lapse the inspection. Beyond the scope: it is a new act of the daemon, and #609 asks for the daemon to name what the check will refuse.

Framed 2026-12-18 by framer, before the build.
