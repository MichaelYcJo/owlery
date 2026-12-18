# Design: #1474, the view offers "Merge" where the branch's head is a cleared commit GitHub does not hold

## Grounding

The tree as read at `d0c815568`, the merge of release 0.10.2 into `main`, from which `release/v0.10.3` was cut.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *The inspection*, the paragraph that opens **A person merges a work item's open pull request from its view while the inspection is cleared at its head, or on a hotfix branch.** | It lists where the button stands disabled with its reason, and says the button stays pressable where only the branch's head moved. That sentence becomes a third case of a disabled button, on a hotfix branch too, in both editions (`## Rule changes`). |
| `docs/design.md` *Components and their states*, the row "The merge button of a view's pull request" | It says when the button reads "Merge" at a cleared head and on a hotfix branch, says the button does not compare the two heads, and lists in its *Disabled* cell where the button stands at 45% of its strength. All three change, in both editions (`## Rule changes`). |
| `docs/aicd.md` *What holds for every workflow*, item 7 | It states the conditions a person's press of "Merge" is held by, the pull request's head on GitHub being the branch's head among them. The press keeps every condition (G3), so the item holds as it stands. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The view `merge-hotfix` of its list meets the new refusal in the screenshot run's scene (G7), so phase 2 keeps that view showing what the list says it shows. The work adds no view (`frame/plan.md` *Alternatives considered*), so the list does not change. |
| `docs/architecture.md` *Overall layout* | The work adds no subject: the refusal is one more answer of what the merge offers, the subject of `apps/desktop/src/shared/merge-offer.ts`, and the branch's head is one more field of the work item as the daemon sends it, the subject of `apps/desktop/src/shared/protocol-work-item.ts`. No file it grows nears the bound of `scripts/file-sizes.mjs` (G9). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, each changed file of the layers `process`, `daemon`, `pty` and `app` once slowed, the built-app files at the end of a phase that changed what the app is built from, and the typecheck (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks. |

**G1. What produces the symptom: the merge offer reads no branch's head, because the window receives none it could compare** (read). `apps/desktop/src/shared/merge-offer.ts` judges a cleared head by the stored pull request alone: the stage's offer, then GitHub's head as Owlery last read it against the stored `pushed`. A hotfix branch is judged by its prefix alone. Neither reads the branch's head. The work item the daemon sends (`apps/desktop/src/shared/protocol-work-item.ts`) carries no whole commit of that head: `commits` holds hashes as git shortens them, `inspection.commit` is the commit the newest verdict names, which a commit of the records alone may follow, and `reviewed` stands only where the route takes no inspection. The window draws the button from the offer (`apps/desktop/src/renderer/view/merge-pull-request.ts`). The offer stands in the repository, and it is what the issue asks to change.

**G2. The offer gives "Merge" in the issue's state, on a cleared head and on a hotfix branch alike** (executed on 2026-12-18 in a `git clone --no-local` of the worktree at `d0c815568`, in the framer's scratch directory: `mergeOffer` bundled with the worktree's `esbuild` and run with `node`). With the inspection cleared at `c2` and the stored pull request's `head` and `pushed` both `c1`, it printed `{"is":"cleared","github":null}`. With no inspection on the branch `hotfix/x` and the same pull request, it printed `{"is":"hotfix","prefix":"hotfix/","github":null}`.

**G3. The daemon's press already refuses where GitHub's head is not the branch's head, for every offer, and its first judgment of the offer reads no branch's head** (read). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` reads the branch's head with git, judges the offer once over the stored work item with the stored pull request's `head` set to its `pushed`, then reads the pull request with `gh pr view`. It refuses where GitHub's head is not the branch's head, with the sentence that names both heads and says to push the branch, or bring GitHub's head into it, and only then judges the offer a second time. The stored work item it passes is the store's, which holds no field of the daemon's reading of the branch. So the press refuses the issue's state on a cleared head and on a hotfix branch alike, before any `gh pr merge`.

**G4. The daemon's reading of a branch holds the branch's head whole** (read). `apps/desktop/src/daemon/branch-since-base.ts` reads the head with `git for-each-ref` and the field `%(objectname)` (`apps/desktop/src/daemon/worktree-bases.ts`), or with `git rev-parse` where that read fails. `apps/desktop/src/daemon/daemon-reads.ts` keeps it as the head of the reading, at which it reads the inspection, the commits and the records. `apps/desktop/src/daemon/daemon-work-items.ts` sends the inspection and the other fields of that reading with the work item, and sends no head.

**G5. Under `Destination` "stop before the pull request" nothing pushes the branch after the way back, and the watch reads such a pull request every five minutes** (read). `apps/desktop/src/daemon/chain/routing.ts` says of that destination that the branch stays where the chain leaves it. `apps/desktop/src/daemon/daemon-pull-request.ts` reads an open pull request again after `PR_POLL_MS`, 30 s, while its checks are pending or GitHub's head is not `pushed`, and after `PR_REST_POLL_MS`, 5 minutes, otherwise (`apps/desktop/src/daemon/github.ts`). So after the way back, GitHub's head as Owlery last read it stays the commit sent before. After the person pushes the branch, Owlery reads GitHub's new head at its next read, up to 5 minutes later.

**G6. The inspection is cleared at a head that commits of the records alone follow** (read). `apps/desktop/src/shared/protocol-chain.ts` defines `Inspection.commit` as the commit the newest verdict block's `target:` names, and `docs/aicd.md` *What holds for every workflow* item 7 and the press merge at the branch's head, not at that commit. A pull request's head on GitHub is therefore often a commit after `inspection.commit`.

**G7. The screenshot run's view `merge-hotfix` moves the branch's head and not GitHub's** (read). In `apps/desktop/test/screenshots-views.ts`, the view commits a file on the finished work item's branch, names the hotfix prefix in the base, and waits for "Merge" pressable with the hotfix sentence. The scene stores the pull request at the cleared head (`apps/desktop/test/screenshots-app.ts`), and the stand-in for `gh` (`apps/desktop/test/fixtures/sample-gh/gh`) answers `pr view` with the worktree's `HEAD` as `headRefOid`, which the daemon stores only at the watch's next read. The view's restore resets the branch and waits for "Merge" pressable at the cleared head. The other pull requests of the scene, the finished, stopped, unrewritten and merged work items', are stored at their branch's head as the scene commits it (read; a sample, which `frame/plan.md` leaves by a row).

**G8. One built-app case asserts that "Merge" stands pressable after the way back** (read). `apps/desktop/test/merge-pull-request-way-back-view.test.ts` stores a pull request whose `head` and `pushed` are the commit that lapsed the inspection, runs the way back with `Destination` "stop before the pull request", asserts "Merge" pressable with the sentence of a cleared head, presses it, and asserts the refusal of #1388's stale body and no `gh pr merge`. That state is the issue's. `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts` and `apps/desktop/test/new-inspection-view.test.ts` store their pull request at the branch's head.

**G9. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `d0c815568`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/shared/merge-offer.ts` stands at 95, `apps/desktop/src/renderer/view/merge-pull-request.ts` at 95, `apps/desktop/src/shared/protocol-work-item.ts` at 361, `apps/desktop/src/daemon/daemon-work-items.ts` at 687, `apps/desktop/test/merge-offer.test.ts` at 150, `apps/desktop/test/view-merge-pull-request.test.ts` at 119 and `apps/desktop/test/merge-pull-request-way-back-view.test.ts` at 117.

**G10. The work changes what the built app is built from and what the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/shared/`, `apps/desktop/src/renderer/` and the screenshot run's files for `screenshots`. So the built-app files run in phase 1, and the screenshot run in phase 2.

**G11. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition.

**G12. The sentences that say the button does not compare the two heads stand in the four documents alone** (executed at `d0c815568`: `git grep --no-color -n -P -e "does not compare GitHub's head with the branch's head" -e "GitHub의 head와 브랜치의 head를 견주지 않으므로" d0c815568 -- . ':!agentory/threads'`). It printed one line in each of `docs/product.md`, `docs/product.ko.md`, `docs/design.md` and `docs/design.ko.md`, and each is taken out by an operation of `## Rule changes`. `docs/roadmap.md` names the merge button's documents of #1466 in the row of release 0.10.1, a released row that holds as it stands.

**G13. Each `from` of `## Rule changes` stands once in its section** (executed on 2026-12-18 in the framer's scratch directory: the plugin's `skills/settle/scripts/rule_changes.py`, its parse over this design and its apply of each operation over each document as `d0c815568` holds it, which printed no error and placed each operation).

**G14. The look keeps the fields it names and no other** (read). `apps/desktop/src/daemon/last-look.ts` writes each work item of a look from a list of named fields, so a field the list does not name is not kept.

## Scope

In:

1. **The daemon sends the branch's head with its reading of the branch** (H1), in `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/daemon/daemon-work-items.ts` (S8).
2. **The merge offer refuses where the branch's head is not GitHub's head**, in `apps/desktop/src/shared/merge-offer.ts` (H2), at a cleared head and on a hotfix branch alike (S1, S3, S4). The window draws the button from it, so the view stands "Merge" disabled with the offer's sentence.
3. **The cases of each arm**: the offer's, the view's words and the lists' field (S1 to S8). The built-app case of the way back asserts the disabled button after the way back (G8, `## Removes`).
4. **The comments and docstrings that state what the merge offers.** `git grep -n -P "stored .pushed.|its stored|is not its .pushed." d0c815568 -- apps/desktop/src` (executed) prints, of the merge offer's statements, the head comment and the docstring of `MergeOffer` in `apps/desktop/src/shared/merge-offer.ts`, and the head comment and the docstring of `mergeShown` in `apps/desktop/src/renderer/view/merge-pull-request.ts`. With them goes the docstring of `mergeOffer`, which lists the offer's arms (read). The comments of `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/renderer/merge-pull-request.ts` name the offer without its arms, and hold as they stand. `frame/plan.md` leaves each further place by a row.
5. **The screenshot run's view `merge-hotfix` shows what it showed** (S9, G7): "Merge" pressable with the hotfix sentence and its count, and its restore offers "Merge" at the cleared head again.
6. **The operations of `## Rule changes`**, written by phase 1.

Out:

1. **The daemon's press**: it already refuses the issue's state (G3), and its first judgment of the offer carries no branch's head, so H2 changes none of what it does (`frame/plan.md` *Alternatives considered*).
2. **A sooner read of the pull request after the person pushes**: the view says the refusal until the watch's next read (S2, G5). Reading again when the branch reaches GitHub is a part of *What the daemon could do beyond the issue*.
3. **A control in the view that pushes the branch**: the issue asks the view to say to push, and adds no act. It is a part of *What the daemon could do beyond the issue*.
4. **Owlery's delegated merge**: its stage pushes the cleared head before it merges (`apps/desktop/src/daemon/pull-request-send.ts`), and it reads no merge offer.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The issue's state: the way back cleared a head nobody pushed | Given a work item whose pull request is open and no draft, whose inspection is cleared at its branch's head, whose chain does not stand stopped at a failed pull request stage, and whose branch's head, as the daemon last read it, is not the pull request's head on GitHub as Owlery last read it, which is also the stored `pushed`. Then the view's button reads "Merge" and stands disabled. Its sentence names GitHub's head as Owlery last read it and the branch's head, each by its first seven characters, says that the pull request does not merge, and tells the person to push the branch, or bring GitHub's head into it. No "Retry pull request" stands. A press from a window of an earlier build is refused as today (G3). | cases of `apps/desktop/test/merge-offer.test.ts` and of the view's words; the built-app case of the way back; the run on the real path of `frame/plan.md` *Phases* row 1 |
| S2. After the person pushes the branch | Given S1, after the person pushed the branch. Until Owlery's next read of the pull request, up to 5 minutes later (G5), the view keeps S1's sentence, which names GitHub's head as Owlery last read it. After that read, GitHub's head is the branch's head and is not the stored `pushed`, so the view says #1388's sentence of a body that does not carry the inspection, until the watch's rewrite of the body goes. Then "Merge" stands enabled. | a case of the offer with the branch's head equal to GitHub's head and not to `pushed`; the run on the real path |
| S3. A hotfix branch | Given a work item on a hotfix branch whose head holds no cleared inspection, with an open pull request that is no draft. Where the branch's head is not GitHub's head, the button stands disabled with S1's sentence. Where the two are one, it reads "Merge" with the hotfix sentence, as today. | cases of the offer and of the view's words |
| S4. Two refusals at once | Where the chain stands stopped at a failed pull request stage and the branch's head is not GitHub's, the view says the stopped stage's sentence and offers "Retry pull request", whose run pushes the head. Where the branch's head is not GitHub's head and GitHub's head is not `pushed`, the view says S1's sentence, as the press does. | cases of the offer |
| S5. The states that do not change | A draft, a lapsed inspection on a branch that is no hotfix branch, a route that took no inspection, no inspection at all, a merged pull request, and a cleared head whose branch's head is GitHub's head each give the offer they give today. | the existing cases of `apps/desktop/test/merge-offer.test.ts` and of the view's words, which stand as they are |
| S6. Builds of different ages | A window of this build against a daemon of an earlier build receives no branch's head, takes no refusal of S1, and draws the button as today, and the press refuses as today. A window of an earlier build against this daemon ignores the field and draws the button as today, and the press refuses with its sentence. | a case of the offer with no branch's head |
| S7. Concurrency and interruption | The view compares two readings of the daemon's: the branch's head, read again at each move of the head, and GitHub's head, read at each read of the watch. A commit made on the branch moves the button at the daemon's next read of the branch, and a push moves it at the watch's next read (S2). The daemon stores no new value on disk, so its end and its next start leave the offer as its next readings give it. | the cases of S1 and S2 |
| S8. The lists carry the branch's head | Where the daemon holds a reading of the work item's branch, the work item it sends carries the head of that reading whole, the head its `inspection` was read at. Where it holds none, the field is absent, as `inspection` is. The look keeps none of it (G14). | a case of the daemon's lists |
| S9. The screenshots | The screenshot run's views show what `docs/design.md` *A pull request that changes the window carries its screenshots* says they show, `merge-hotfix` among them: "Merge" pressable with the hotfix sentence and its count. | `apps/desktop/test/screenshots.test.ts` and the screenshot run |
| S10. The documents | `docs/product.md` *The inspection* and `docs/design.md` *Components and their states*, with their `.ko.md` editions, say that the button stands disabled where the branch's head is not GitHub's head, and no sentence says it stays pressable there. | the search of `frame/plan.md` *Phases* row 1 over the documents in the tree |

## User flow

The person who merges a work item's pull request from its view follows a changed flow. Where the branch's head is not the pull request's head on GitHub, as after a way back to a cleared inspection that pushed nothing, the person now sees "Merge" disabled with why, pushes the branch, waits for Owlery's next read of the pull request and for its rewrite of the body, and only then presses "Merge". Before, the person pressed "Merge" and learned from the refusal. So the work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem.branchHead?: string` in `apps/desktop/src/shared/protocol-work-item.ts`: the head of the daemon's last reading of the work item's branch, whole as git names it (G4), the commit the work item's `inspection`, `commitMarks` and `cameBack` were read at. It stands wherever `inspection` stands. It is absent where the daemon holds no reading of the branch, and from a daemon of an earlier build, and a client reads its absence as a head it does not know. The daemon stores none of it, and the look keeps none of it. | `mergeOffer` in the window (H2); a window of another build |
| H2 | `mergeOffer` of `apps/desktop/src/shared/merge-offer.ts` reads `branchHead` beside the fields it reads today. Where `branchHead` is present and is not the pull request's `head`, it gives `{ is: "refused", why }`, `why` being S1's sentence, exported from the same file. At a cleared head this arm stands after the stopped stage's arm and before the arm of a `head` that is not `pushed`. Where the inspection is not cleared and the branch is a hotfix branch, this arm stands before the hotfix offer. Where `branchHead` is absent, the arm gives no refusal, so a caller that passes none, as the daemon's press does (G3), is judged as today. Every other arm, and the order between them, stands as today. | the window's merge button (`apps/desktop/src/renderer/view/merge-pull-request.ts`); the daemon's press (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`), which passes no `branchHead`; phase 2's screenshot run |

## Rule changes

- change
  file: docs/product.md
  section: The inspection
  from: At a cleared head it stands disabled too, with the reason under it, in two cases.
  to: At a cleared head it stands disabled too, with the reason under it, in three cases.
- change
  file: docs/product.md
  section: The inspection
  from: The button does not compare GitHub's head with the branch's head, so where only the branch's head moved past GitHub's it stays pressable, and the press refuses, naming both heads and telling the person to push the branch, or bring GitHub's head into it.
  to: The third is where the branch's head, as Owlery last read it, is not the pull request's head on GitHub, as Owlery last read it, as after a way back to a cleared inspection that pushed nothing, and the reason names both heads and tells the person to push the branch, or bring GitHub's head into it.
- change
  file: docs/product.md
  section: The inspection
  from: and the view and the dialog "Records and check" show how many pull requests have merged that way in the repository.
  to: and the view and the dialog "Records and check" show how many pull requests have merged that way in the repository. There too it stands disabled, with the third case's reason, where the branch's head is not the pull request's head on GitHub.
- change
  file: docs/product.ko.md
  section: 검수
  from: 합격한 head에서도 두 경우에는 단추가 눌리지 않고 그 밑에 까닭이 섭니다. 하나는 [docs/aicd.ko.md
  to: 합격한 head에서도 세 경우에는 단추가 눌리지 않고 그 밑에 까닭이 섭니다. 첫째는 [docs/aicd.ko.md
- change
  file: docs/product.ko.md
  section: 검수
  from: 다른 하나는 Owlery가 마지막으로 읽은 GitHub의 PR head가
  to: 둘째는 Owlery가 마지막으로 읽은 GitHub의 PR head가
- change
  file: docs/product.ko.md
  section: 검수
  from: 단추는 GitHub의 head와 브랜치의 head를 견주지 않으므로, 브랜치의 head만 GitHub의 head보다 앞서 움직였을 때 단추는 그대로 눌리고, 누름은 두 head를 대며 거절되고, 브랜치를 push하거나 GitHub의 head를 브랜치에 가져오라고 알립니다.
  to: 셋째는 Owlery가 마지막으로 읽은 브랜치의 head가 Owlery가 마지막으로 읽은 GitHub의 PR head가 아닐 때로, 합격한 검수로 돌아간 뒤 아무것도 push하지 않았을 때가 그렇습니다. 이때 까닭은 두 head를 대고, 브랜치를 push하거나 GitHub의 head를 브랜치에 가져오라고 알립니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 작업 화면과 "Records and check" 대화 상자는 그 저장소에서 이렇게 머지된 PR이 몇 개인지 보입니다.
  to: 작업 화면과 "Records and check" 대화 상자는 그 저장소에서 이렇게 머지된 PR이 몇 개인지 보입니다. 이 브랜치에서도 브랜치의 head가 GitHub의 PR head가 아니면, 단추는 셋째 경우의 까닭을 밑에 두고 눌리지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: and the pull request's head on GitHub, as Owlery last read it, is the commit the pull request stores as sent, the button says "Merge"
  to: the pull request's head on GitHub, as Owlery last read it, is the commit the pull request stores as sent, and the branch's head, as Owlery last read it, is that head on GitHub, the button says "Merge"
- change
  file: docs/design.md
  section: Components and their states
  from: On a hotfix branch whose head holds no cleared inspection, the button says "Merge" too
  to: On a hotfix branch whose head holds no cleared inspection, where the branch's head, as Owlery last read it, is the pull request's head on GitHub, as Owlery last read it, the button says "Merge" too
- remove
  file: docs/design.md
  section: Components and their states
  from: The button does not compare GitHub's head with the branch's head, so where only the branch's head moved past GitHub's it stays pressable, and the press refuses.
- change
  file: docs/design.md
  section: Components and their states
  from: is not the commit the pull request stores as sent, so the body does not carry the inspection, with the control that retries
  to: is not the commit the pull request stores as sent, so the body does not carry the inspection, or, on any branch where it would say "Merge" otherwise, the branch's head, as Owlery last read it, is not the pull request's head on GitHub, as Owlery last read it, with the control that retries
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이면, 단추는 "Merge"라고 말하고
  to: Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이고, Owlery가 마지막으로 읽은 브랜치의 head가 그 GitHub의 head이면, 단추는 "Merge"라고 말하고
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: head에 합격한 검수가 없는 hotfix 브랜치에서도 단추는 "Merge"라고 말하고,
  to: head에 합격한 검수가 없는 hotfix 브랜치에서도 Owlery가 마지막으로 읽은 브랜치의 head가 Owlery가 마지막으로 읽은 GitHub의 PR head이면 단추는 "Merge"라고 말하고,
- remove
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 단추는 GitHub의 head와 브랜치의 head를 견주지 않으므로, 브랜치의 head만 GitHub의 head보다 앞서 움직였을 때 단추는 그대로 누를 수 있고 누름이 거절됩니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: PR이 보냈다고 저장한 커밋이 아니어서 본문이 검수를 담지 않으면, 그 단계가
  to: PR이 보냈다고 저장한 커밋이 아니어서 본문이 검수를 담지 않거나, 어느 브랜치에서든 단추가 달리 "Merge"라고 말할 자리에서 Owlery가 마지막으로 읽은 브랜치의 head가 Owlery가 마지막으로 읽은 GitHub의 PR head가 아니면, 그 단계가

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| A test pin: the press of "Merge" after the way back, refused with #1388's sentence of a stale body and calling no `gh pr merge`, which the built-app case of the way back asserts after "Merge" stands pressable | `apps/desktop/test/merge-pull-request-way-back-view.test.ts` | After the way back the button stands disabled (S1), so the case asserts that and presses nothing. A press refused, with no `gh pr merge`, where GitHub's head is not the branch's head stays held by the case of `apps/desktop/test/daemon-merge-pull-request.test.ts` that opens "refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both", and where GitHub's head is not `pushed`, by the case of that file that opens "refuses with the sentence of the body that does not carry the inspection". The press does not change (*Scope*, out item 1). |

## What the daemon could do beyond the issue

The daemon reads every work item's branch and every pull request it follows, so it knows where a branch stands against GitHub before the person presses anything.

- **Taken here, inside the scope, cheap: the hotfix branch** (S3). The press refuses there for the same cause (G3), and the offer's arm covers it with the same comparison.
- **Beyond the scope: a sooner read after a push.** After the person pushes, the view keeps the refusal until the watch's next read, up to 5 minutes (G5, S2). The daemon could read the pull request again once its reading of the branch's remote-tracking ref reaches the branch's head, rather than every 30 s while the two heads differ, which would cost a call of `gh` every 30 s for each branch left unpushed. Its draft stands in the follow-ups.
- **Beyond the scope: a control that pushes the branch.** The view could offer "Push" beside the refused merge, through the person's git, as "Open pull request" pushes a cleared head. Its draft stands in the follow-ups, as an idea.

Framed 2026-12-18 by framer, before the build.
