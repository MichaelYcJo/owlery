# Design: a release's merge answer says every check must pass, though a skipped check lets the merge go (#1395)

## Grounding

The tree as read at `59a1f079e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening **Once every work item of a release that is not archived has merged** | The close merges where the newest run of every check and every workflow at the pull request's head has passed or was skipped, with the check `inspection` concluded `SUCCESS`. H1's words state these conditions. The rule's sentence on an answer kept under other words is the one `## Rule changes` rewrites, and *Scope* item 4 writes the operation. |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* | The Korean edition holds the same sentence, so `## Rule changes` carries an operation on it too. |
| `docs/iadd.md` *What holds for every workflow*, item 7 | An `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass. So H1 says that the inspection has passed, and it does not count the inspection among the checks a skip lets through. |
| `docs/architecture.md` *What a session survives*, the row "The app is updated" | After an update, the window of the new build works with the daemon the earlier build started, until that daemon runs nothing. Scenario *A daemon of an earlier build* stands on it. |
| `docs/testing.md` *The layers* and *The runs of a work item* | The layer of each case in *User scenarios & acceptance*, and the commands in the phase's *Verified by* cell. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed** | The screenshot run is owed, and the phase retakes the view `release` (G7). |

Facts the plan stands on:

- **G1, executed.** `git grep -n -e "releaseMergeWords" -e "releaseMergeOf" -e "every check of its pull request" -e "closes no release yet" -e "Owlery merges it into" 59a1f079e -- . ':!agentory/threads'` printed lines in these files. Each one is accounted for:
  - `apps/desktop/src/shared/protocol-release.ts`: Owlery's words, the reading of a kept answer, and their docstrings. *Scope* items 1 to 3 change them.
  - `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/daemon-releases.ts` and `apps/desktop/src/renderer/view/release.ts`: each calls the reading, and each comment, docstring and sentence there speaks of "words that do not grant it" or of words "that said Owlery closes no release". All of these still hold after H2, because only words that do not grant the close are read as asked. *Scope* item 3 keeps them.
  - `apps/desktop/test/view-release.test.ts`: two cases pin the current words of Owlery's answer as text. *Scope* item 5 changes those pins to H1. Its A14 case, which reads the words from before release 0.9.0, holds as it stands.
  - `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/daemon-releases.test.ts` and `apps/desktop/test/screenshots-scene.ts`: these build the words through the reading or keep the words from before release 0.9.0, and they hold as they stand.
  - `apps/desktop/test/releases.test.ts`: a store case keeps the words "Owlery merges it into main and tags it", which no reading of the case judges. It holds.
- **G2, read.** `apps/desktop/src/shared/protocol-release.ts` reads a kept answer that gave Owlery the merge as Owlery's only where its words equal the words this build shows for the release's default branch. Otherwise it reads the answer as asked. So a change of the words alone would read every release opened by a build of releases 0.9.0 and 0.10.0 as asked. Each reader of the answer goes through this one reading: the daemon's close, the daemon's refusal of a new answer, and the dialog's rows.
- **G3, executed.** `git log -S "once every check of its pull request has passed" -- apps/desktop/src/shared/protocol-release.ts` printed `28943e6eb` (pull request #1355) alone. `git for-each-ref --contains 28943e6eb` lists `origin/main`, `origin/release/v0.9.0`, `origin/release/v0.10.0` and `origin/release/v0.10.1`, and `git tag --contains 28943e6eb` lists `v0.9.0` and `v0.10.0`. The words from before them ("…: Owlery records this answer, and closes no release yet") came with `0423514ee` and gave no close.
- **G4, executed.** This fact is what produces the symptom, and it answers the question the issue leaves open. `git show 28943e6eb:apps/desktop/src/daemon/pull-request-checks.ts` lists `SKIPPED` among the conclusions that pass a check, and `apps/desktop/src/daemon/head-runs.ts` lets a `skipped` workflow run pass both at `28943e6eb` and at `59a1f079e`. `ee5aeacb0` (pull request #1398, issue #1375, read with `gh pr view 1398`: merged) stores a skipped check in a state of its own and leaves what passes the merge as it was. So the merge that the words of releases 0.9.0 and 0.10.0 granted has gone ahead over a skipped check since the day the words were first shown. What produces the symptom is the text of Owlery's answer in `apps/desktop/src/shared/protocol-release.ts`, and that text is what the issue asks to change. An answer kept under those words therefore grants the merge the close makes now.
- **G5, read.** `apps/desktop/src/daemon/releases.ts` keeps an answer as its three fields, who, the words and the time, and rebuilds it from those three alone when it reads the store, so the read drops any other field. H2 needs no change of the store.
- **G6, read.** Issue #1383 (`gh issue view 1383`) stores a check concluded `NEUTRAL` in a state of its own, and Owlery's merges read it as they do today, so a neutral check other than `inspection` still lets the merge go. H1 names the conditions without listing each state that lets the merge go, so its words stay true once #1383 merges.
- **G7, read.** The view `release` of the screenshot run (`apps/desktop/test/screenshots-release.ts`) draws the dialog "Open a release" with the scene's closing release, whose kept answer asks again and offers the two answers, Owlery's among them. The `screenshots` entry of `Check inputs` in `agentory/config.json` selects `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`.
- **G8, executed.** `wc -l` at `59a1f079e`: the largest file the work changes, `apps/desktop/test/daemon-releases.test.ts`, holds 396 lines. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000. No limit is met.
- **G9, executed.** `ls docs` at `59a1f079e` lists no `README.md`, so the policy root has no index. Each `file:` of `## Rule changes` names the document that states the rule.

## Scope

In:

1. The words of Owlery's answer on who merges the release and tags it become H1, in `apps/desktop/src/shared/protocol-release.ts`. The dialog offers them, and a release opened or answered again with them keeps them (scenario *New words*).
2. The reading of a kept answer becomes H2, in the same file. Each reader goes through it (G2), so the daemon's close, its refusal of a new answer and the dialog's rows read a release kept with the words of releases 0.9.0 and 0.10.0 as Owlery's merge with no change of their own (scenarios *A release opened before the change* and *Other words*).
3. The docstrings in `apps/desktop/src/shared/protocol-release.ts` that state the words or the reading say what H1 and H2 state. The other places G1 lists hold as they stand.
4. `## Rule changes` is written into `docs/architecture.md` and `docs/architecture.ko.md`. The paragraph's check line stays as it stands, since it already names the files of the daemon and logic cases.
5. The cases each row of *User scenarios & acceptance* names. The logic cases that pin Owlery's words as text pin H1 (contract rule 14).
6. The view `release` of the screenshot run, retaken, since it draws Owlery's answer (G7).

Out:

- Which checks let the merge go. Issue #1375 settled it, and the policy states it. This work changes the words, and the merge does nothing new.
- What a daemon of an earlier build reads from an answer kept with H1. That is the earlier build's code (scenario *A daemon of an earlier build*).
- A window of an earlier build working with this build's daemon, which only a downgrade makes. The earlier window reads H1 as asked and offers the answers again, and this daemon refuses the new answer with its sentence. No release changes, and nothing merges.
- The sentence of a release whose answer is read as asked. It says the answer was given "under words that said Owlery closes no release", and after H2 only such words, or words no build showed, are read as asked.
- The parts of *What the daemon could do beyond the issue* that are marked `beyond the scope`.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| New words | Given a repository whose default branch the dialog's plan names, when the person opens "Open a release", then Owlery's answer reads as H1 for that branch. When the person opens the release with it, the release keeps H1's words and reads as Owlery's merge: its row offers no answer again, and its close merges and tags as it does today. | A logic case pins the options and the opening's words as H1's text. The built-app case of the dialog shows Owlery's answer with H1's words (the run on the real path for the issue's first *Done when* item). |
| A release opened before the change | Given an open or closing release whose answer gave Owlery the merge under the words of releases 0.9.0 and 0.10.0 for its default branch, when this build's daemon reads its close, then the close merges the release's pull request and tags it under the same conditions as for H1. The dialog lists the release with its close sentence and no answers, and the daemon refuses a new answer for it, saying it asks none. | A logic case of the reading and of the dialog's rows. A daemon case in which the close merges and tags a release kept with those words, against the stand-in for gh. The built-app run on the real path for the issue's second *Done when* item: the app starts on a run folder whose releases file holds such an open release, and the dialog lists it without the asked sentence and offers no answer. |
| Other words | Given an answer that gave Owlery the merge under the words from before release 0.9.0, under the words of releases 0.9.0 and 0.10.0 for a branch other than the release's default branch, or under words no build showed, then it reads as asked, as it does today. Given an answer the person kept, then it reads as the person's. | A logic case of the reading names the branch case. The cases that already hold the words from before release 0.9.0 at the logic, daemon and app layers hold the rest as they stand (G1). |
| A daemon of an earlier build | Given the app updated to this build while the daemon of an earlier build still runs, when the person opens a release in the new window with Owlery's answer, then the earlier daemon keeps H1's words and reads them as asked. Its close leaves the merge and the tag to the person and never merges without a grant it reads. Once this build's daemon replaces it, the release reads as Owlery's merge. | Read: the reading in `apps/desktop/src/shared/protocol-release.ts` at `59a1f079e`, which this work cannot change. No case is written. |

## User flow

The work changes no flow a user follows: the dialog asks the same question with the same two answers, and a release opened before the change goes on as it went before.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Owlery's answer for a release whose default branch is `<into>` reads, exactly: `Owlery merges it into <into> and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go`. The person's answer stays `I merge it into <into> and tag it`. | The person, in the dialog "Open a release". The releases file of the daemon's run folder, which keeps the words with the answer. Each later build, through H2. |
| H2 | A kept answer on the release's merge reads as `person` where the person kept it. It reads as `owlery` where it gave Owlery the merge and its words equal, for the release's default branch, either H1 or the words of releases 0.9.0 and 0.10.0, exactly: `Owlery merges it into <into> and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them`. Every other answer reads as `asked`. The comparison is exact equality of text, and no part of the words is matched alone. A later build that changes H1 keeps H1 among the words read as `owlery`, as the rule `## Rule changes` writes states. | The daemon's close of a release, the daemon's refusal of a new answer, the dialog's rows, and each later build that changes the words. |

## What the daemon could do beyond the issue

- `inside the scope, cheap`: a logic case of H2 that lists each set of words that has granted the close. A later change of the words that drops one then fails the suite, and no release opened before that change is asked again unseen. *Scope* item 5 holds it as the case of the reading.
- `beyond the scope`: the close's sentence, once it has merged a release over a check GitHub skipped, names those checks. The person then reads which checks never ran on the release's pull request, which the release's row does not show today.
- `beyond the scope`: the dialog's row of an open release quotes the words its kept answer carries where they differ from the words the dialog shows now, so the person reads what they granted the merge under.
- `beyond the scope`: at its start the daemon counts the releases on the machine whose answer reads as asked and names them in the inbox, so a close that waits for the person's answer does not wait unseen until the person opens the dialog.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: An answer that gave Owlery that merge under other words than the ones the dialog shows for it now, as a release an earlier build of Owlery opened keeps, is read as the person's: the close leaves the merge and the tag to the person, and the dialog lists the release with the question again and keeps the new answer in its place.
  to: An answer that gave Owlery that merge is read as Owlery's under the words the dialog shows for it now, and under each earlier wording of that answer that granted the same merge. The builds of releases 0.9.0 and 0.10.0 said that the merge waits until every check of the pull request has passed. Their merge still went ahead over a check GitHub skipped, as the merge does now, since release 0.9.0 read such a check as passed (issue #1395). An answer that gave Owlery that merge under any other words, as a release opened by a build before release 0.9.0 keeps, is read as the person's: the close leaves the merge and the tag to the person, and the dialog lists the release with the question again and keeps the new answer in its place.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: Owlery에 그 머지를 맡긴 답이 대화 상자가 지금 그 답에 보이는 말과 다른 말로 남아 있으면, 그 답은 사람의 답으로 읽힙니다. Owlery의 이전 빌드가 연 릴리스가 그런 답을 남깁니다. 그러면 닫는 일은 머지와 태그를 사람에게 남기고, 대화 상자는 그 릴리스를 질문과 함께 다시 보이며, 새 답을 그 자리에 남깁니다.
  to: Owlery에 그 머지를 맡긴 답은 대화 상자가 지금 그 답에 보이는 말로 남아 있을 때 Owlery의 답으로 읽힙니다. 같은 머지를 맡긴 그 답의 이전 말로 남아 있을 때도 그렇습니다. 릴리스 0.9.0과 0.10.0의 빌드는 PR의 모든 검사가 통과할 때까지 머지가 기다린다고 말했습니다. 그래도 그 머지는 지금의 머지처럼 GitHub가 건너뛴 검사를 넘어 진행했습니다. 릴리스 0.9.0은 그런 검사를 통과로 읽었기 때문입니다(이슈 #1395). Owlery에 그 머지를 맡긴 답이 그 밖의 말로 남아 있으면, 그 답은 사람의 답으로 읽힙니다. 릴리스 0.9.0 이전의 빌드가 연 릴리스가 그런 답을 남깁니다. 그러면 닫는 일은 머지와 태그를 사람에게 남기고, 대화 상자는 그 릴리스를 질문과 함께 다시 보이며, 새 답을 그 자리에 남깁니다.

## Removes

- nothing
  why: The work keeps the words of releases 0.9.0 and 0.10.0 as words read as Owlery's merge and rewrites one rule's sentence in place, so it takes nothing out of the tree. No case is removed or narrowed, since the pins of the current words change their text and keep what they assert.

Framed 2026-12-17 by framer, before the build.
