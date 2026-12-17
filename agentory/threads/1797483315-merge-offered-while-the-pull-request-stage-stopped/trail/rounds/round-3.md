# Review round 3: 1797483315-merge-offered-while-the-pull-request-stage-stopped

```iadd
target: 20cbc8848, fixes 4deaf4d63..20cbc8848
```

This round verifies the fix pass of round 2. That pass is `1f35798bf`, with its close blocks in `c425633be`, and the orchestrator's commit `20cbc8848`, which adds correction row 64 of `frame/plan.md` *Judgments of the run* and closes the row of builds of different ages in `gaps.md`. The range holds no merge of the base. The fix diff changes no line of code. It changes the docstrings of three source files, the merge button's paragraph of `docs/product.md` and its row of `docs/design.md` with their Korean editions, and the changelog.

Facts carried from rounds 1 and 2 and not re-established: under `Destination` `stop`, the way back pushes nothing, so after it the branch's head is a cleared commit that GitHub does not hold, and the stored pull request's `head` and `pushed` are still the commit sent before. Where `adopt` stores `pushed` (`apps/desktop/src/daemon/daemon-pull-request.ts:655`). Round 1's two breaks of the press's seams, since no code changed after them. This round opened again the offer (`apps/desktop/src/shared/merge-offer.ts:80-95`), the press (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:145-177`) and item 7 of `docs/iadd.md` (line 246).

Chain of findings, for the repository's rule on a chain's third finding: finding 1 below reopens round 2's finding 1, which was a regression of round 1's finding 3. It is the third finding of that chain. Round 2's finding 2, a regression of round 1's finding 1, is confirmed, so that chain ends.

## Findings

### 1. The design row still says the button stands disabled where the branch's head is a cleared commit GitHub does not hold, and the product paragraph says it both ways

```iadd
severity: should
kind: unforeseen defect
location: `docs/design.md:477`, `docs/design.ko.md:477`, `docs/product.md:112`, `docs/product.ko.md:112`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:10`
evidence: read `docs/iadd.md:246`, `apps/desktop/src/shared/merge-offer.ts:80-90`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:153`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:161`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:176-177`; executed `git grep -n -F "commit the pull request stores as sent" -- docs`, `git grep -n -F "보냈다고 저장한 커밋" -- docs`
reopens: round-2#1
```

Why it matters: round 2's finding 1 found that the documents said the button is disabled in a state where the window draws it pressable. That state is the one after the way back to a cleared inspection with `Destination` `stop`. The branch's head is then a new cleared commit, and GitHub's head is still the stored `pushed`. The close does not hold for `docs/design.md`, and `docs/product.md` now states it both ways.

The fix names "the conditions item 7 gives on the work item's chain and on the commit the pull request stores as sent". Item 7 (`docs/iadd.md:246`) states the second of these as "that head is the commit the pull request stores as sent". There, "that head" is the branch's head, which the condition before it sets equal to GitHub's head. In the state above, the branch's head is not `pushed`, so that condition refuses a press. `mergeOffer` does not read the branch's head. It compares the stored `head`, GitHub's head as last read, with `pushed` (`apps/desktop/src/shared/merge-offer.ts:89`). In that state both are the commit sent before, so the offer gives `cleared`. The press refuses at the head check (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:176`).

So `docs/design.md:477` says the button says "Merge" only where neither condition refuses a press. Its *Disabled* cell says the button is drawn at 45% where one of them would refuse a press. Both put the state above among the disabled ones, and the window draws "Merge" pressable there. `docs/design.ko.md:477` says the same. `docs/product.md:112` first says the button stands disabled where a press would be refused by those two conditions. The next sentence says that where GitHub's head is not the branch's head the button stays pressable. A reader who follows item 7 gets the first answer, and a reader who follows the next sentence gets the second. `docs/product.ko.md:112` is the same. Correction row 64 of `frame/plan.md` *Judgments of the run* names the second condition as "GitHub's head against the commit stored as sent". Item 7 does not state that condition; it is what the view compares. So the reading of the row and the reading of item 7 give different answers in this state.

The fix below names the view's own comparison in place of item 7's second condition. Item 7 states the press's conditions, and the view's comparison is not one of them, so naming it copies nothing round 1's finding 3 asked to keep in one place. The condition on the chain stays cited. The two searches on the `evidence:` line are a sample under contract rules 12 and 19. They printed `docs/iadd.md:246`, `docs/product.md:112` and `docs/design.md:477`, and the Korean edition of each. Item 7 states the press and stays as it is. The changelog's sixth bullet (`changelog.md:10`) then needs its words changed too, which the fix covers. Correction row 64 needs another correction row after the fix, and that row is the orchestrator's.

```markdown
docs/product.md, The inspection, replace
  "At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain or on the commit the pull request stores as sent, and "Retry pull request" stands above it where the work item's pull request stage stopped, which runs that stage again. The button does not read the branch's head, so where GitHub's head is not that head it stays pressable, and the press refuses."
with
  "At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the condition [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain, with "Retry pull request" above it, which runs the stopped pull request stage again, or where the pull request's head on GitHub, as Owlery last read it, is not the commit the pull request stores as sent. The button does not compare GitHub's head with the branch's head. So where only the branch's head moved past GitHub's, as after the way back while Owlery does not push, it stays pressable, and the press refuses."

docs/product.ko.md, 검수, replace
  "[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건이나 PR이 보냈다고 저장한 커밋에 대한 조건에 누름이 거절당할 때는"
with
  "[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 작업의 체인에 대해 말하는 조건에 누름이 거절당하거나, Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이 아닐 때는"
and replace
  "단추는 브랜치의 head를 읽지 않으므로, GitHub의 PR head가 그 head가 아닐 때 단추는 그대로 눌리고 누름이 거절됩니다."
with
  "단추는 GitHub의 PR head를 브랜치의 head와 대 보지 않습니다. 그래서 Owlery가 푸시하지 않는 동안 검수로 돌아간 뒤처럼 브랜치의 head만 GitHub의 head보다 앞서 나갔을 때는 단추가 그대로 눌리고 누름이 거절됩니다."

docs/design.md, the row "The merge button of a view's pull request", replace
  "and neither of the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain and on the commit the pull request stores as sent refuses a press,"
with
  "the condition [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain does not refuse a press, and the pull request's head on GitHub, as Owlery last read it, is the commit the pull request stores as sent, whatever the branch's head,"
and in its Disabled cell replace
  "one of those two conditions would refuse a press,"
with
  "the condition on the work item's chain would refuse a press or GitHub's head is not the commit the pull request stores as sent,"

docs/design.ko.md, the row "작업 화면 PR의 머지 단추", replace
  "[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건과 PR이 보냈다고 저장한 커밋에 대한 조건이 누름을 거절하지 않으면,"
with
  "[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 작업의 체인에 대해 말하는 조건이 누름을 거절하지 않고, 브랜치의 head가 무엇이든 Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이면,"
and in its Disabled cell replace
  "그 두 조건 가운데 하나가 누름을 거절하게 되면,"
with
  "작업의 체인에 대한 그 조건이 누름을 거절하게 되거나 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이 아니면,"

agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md, sixth bullet, replace
  "**`docs/iadd.md`, `docs/product.md` and `docs/design.md` cite the conditions of the press that `docs/iadd.md` item 7 states**, each with its Korean edition."
with
  "**`docs/iadd.md` item 7 states the conditions of the press, and `docs/product.md` and `docs/design.md` cite its condition on the chain and name what the button compares**, each with its Korean edition."
```

```iadd
verdict: deferred #1466
answer: The finding holds. It is the third finding of one chain over the sentences of docs/product.md and docs/design.md on the merge button's conditions (round-1#3, round-2#1, round-3#1), so by this repository's rule the fix stops here and the finding goes to issue #1466, whose body names the defect and points at this record's fix. No document changes in this work item.
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: the head comment and `bodyStaleSays`'s docstring in `apps/desktop/src/shared/merge-offer.ts` (lines 12 and 31), the docstring of `mergeShown` (`apps/desktop/src/renderer/view/merge-pull-request.ts:62`) and the docstring of `press` (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:132`) now name `pushed` as the commit Owlery last sent with the body or found open. The changelog's second bullet (`changelog.md:6`) says the same. That covers each case of the field's home definition (`apps/desktop/src/shared/protocol-github.ts:53`), the head whose body the watch rewrote among them, since the rewrite sends the body at that head (read). The round re-ran the search of the evidence line, `git grep -n -F "last pushed" -- apps/desktop/src docs`. It printed no line of this fact; its lines are of other subjects in `chain/pull-request.ts`, `shared-search.ts`, `adoptions.ts`, `protocol-adoption.ts` and the home definition itself (executed).

What matched: the fix diff changes no line of code, so what the change does for the issue and what worked before are as rounds 1 and 2 found them. `git diff 4deaf4d63 20cbc8848 -- apps` shows three docstring lines and nothing else (executed). The code has not changed since `fb1e3d00c`, the build the closed row of the run on the real path names: `git diff fb1e3d00c HEAD -- apps/desktop/src` holds only comment lines (executed).

What matched: the fix diff touches no seam, so it owes no break.

One subject: `apps/desktop/test/screenshots-views.ts` the file holds how the screenshot run brings each view of its list to the front, and the lines the change adds are one more such view, `merge-stopped`.

Case candidate `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands: `VIEWS` is read in its own file, where `View` is typed from it and the shots are listed from it (`apps/desktop/test/screenshots.ts:13`, `:44`, read). The export stood at the base, and the change only adds the member `merge-stopped`.

The chain check prints four notices at `frame/design.md:93`, `:103`, `:113` and `:123`, each that a `to` of `## Rule changes` repeats a passage of a document, as "this `to` repeats a passage of `docs/iadd.md`: 2 of its runs of 15 words stand there". Each quotes a `to` as the framer wrote it. Correction rows 62 and 64 of `frame/plan.md` *Judgments of the run* correct those `to`s to the text the tree holds, and the documents at the target do not hold the quoted runs outside item 7 of `docs/iadd.md` (`git grep -n -i -F "last sent with" -- docs`, executed). So the notices give no finding. The `to`s that correction row 64 adopts change again with finding 1's fix.

## Nits

| What differs | Location |
|---|---|
| Correction row 64 says the documents "say the button does not read the branch's head, so where GitHub's head is not that head it stays pressable". Only `docs/product.md` and its Korean edition say that. `docs/design.md` and its Korean edition do not, which is part of finding 1. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/plan.md:64` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. No record labels a whole run as passed at the target. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/trail/gate.md` | the orchestrator |
| The base. At this round, the remote release branch held a commit that the target does not hold, `0eadde94b` (#1462). `git merge-tree` of the target with it reported no conflict. The merge of the base, and the runs it owes, were not taken. | `origin/release/v0.10.1` | the orchestrator |
| Round 1's row on whether the check `inspection` refuses a body whose inspection section is no work item's newest verdict at the head (G6). The fix diff does not touch it, and this round did not open the check's code. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md` *Grounding* G6 | the orchestrator |
| The run on the real path that the closed row of `gaps.md` records. This round read the row and did not repeat the run. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, at `<root>` | One line: `apps/desktop/test/screenshots-views.ts` at 892 lines, past the guide of 800, 883 at the merge base. Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, at `<root>` | One line: `unreached`, `export`, `apps/desktop/test/screenshots.ts:12`, `VIEWS`. Exit 0. |
| `git grep -n -F "commit the pull request stores as sent" -- docs` and `git grep -n -F "보냈다고 저장한 커밋" -- docs` | `docs/iadd.md:246`, `docs/product.md:112`, `docs/design.md:477`, and the Korean edition of each at the same line. |
| `git grep -n -F "last pushed" -- apps/desktop/src docs` | No line of the stored `pushed` in the comments the fix changed. Lines of other subjects only, and the home definition at `apps/desktop/src/shared/protocol-github.ts:53`. |
| `git diff 4deaf4d63 20cbc8848 -- apps` and `git diff fb1e3d00c HEAD -- apps/desktop/src` | Comment and docstring lines only. |
| `git merge-tree --write-tree --name-only HEAD origin/release/v0.10.1` | Exit 0, no conflicted file. |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.1 --root <root> --worktree`, `<plugin>` being the plugin's root, after this record was written | Exit 0. It refused finding 1 as open, for having no close block, said that no gate record and no inspection stand yet, and printed the four notices at `frame/design.md:93`, `:103`, `:113` and `:123` weighed above. |
