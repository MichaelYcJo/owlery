# Design: a failed rewrite of a pull request's body is only logged (#1435)

## Grounding

The tree as read at `90c6132ee`, the base of `release/v0.10.2`. No sibling of the release had a branch on `origin` when this frame was drawn on 2026-12-18 (executed: `git fetch --all --prune`, then `git log origin/release/v0.10.2..origin/<branch>` for #1463, #1466, #1420, #1441 and #1335, each of which printed nothing and named no ref), so #1463's frame was not read, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph that opens **The check posts its verdict on the pull request's head commit as a check run the job writes, and a pull request's body shows the inspection as its record holds it.** | It says the daemon rewrites the body's sections each time the watch reads an open pull request at a cleared head the daemon did not send, and says nothing of a rewrite that does not go. The work adds that rule, in both editions (`## Rule changes`). |
| `docs/design.md` *Components and their states*, the row that opens "A row of a list of records" | It states the form of a view's facts, a sentence in `--state-failed` among them, and states no sentence under a view's pull request. The work states the sentence of a failed read there with the one it adds, in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work changes what a work item's view draws under its pull request, so the pull request carries a shot of that view, and the run's list and its scene name it (*Scope* item 6). |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G9). The work adds no subject: the sentence and when it stands are decisions of the watch, the subject of `apps/desktop/src/daemon/pull-request-watch.ts` (`frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the built-app files where it changed what the app is built from, the typecheck, and each changed file of the layers `process`, `daemon`, `pty` and `app` once slowed (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks, and no row of `frame/questions.md` offers a narrowing. |

**G1. What produces the symptom: the watch's rewrite writes its failure to the daemon's log alone, and its outcomes that do not go write nothing** (read). `apps/desktop/src/daemon/daemon-pull-request.ts`, `followHead`, catches a rewrite that threw, keeps the head and the machine's clock in a map held in memory for the rest wait, and writes one line with `console.error`. It gives the pull request as the read gave it, so nothing of the failure reaches the store or a client. Where `apps/desktop/src/daemon/pull-request-watch.ts`, `rewriteOf`, finds no directory of the work item's records, and where `apps/desktop/src/daemon/pull-request-send.ts`, `followCleared`, lists other than one open pull request of the branch and answers `false`, it writes no line at all. The issue asks to change exactly that, so the frame changes it.

**G2. A failed read already stands under the pull request** (read). `apps/desktop/src/shared/protocol-github.ts` defines `PullRequest.failure` as the sentence of a failed read. `apps/desktop/src/daemon/daemon-pull-request.ts`, `readPullRequest`, stores it, keeping the facts of the read before. `apps/desktop/src/renderer/view/facts.ts`, `pullRequestFacts`, words it, and `apps/desktop/src/renderer/column.ts` draws it in `#pull-request-failure` of `apps/desktop/src/renderer/index.html`, wrapped, selectable and in `--state-failed`, after the sentence of a held merge and before the control that retries a stopped pull request stage and the merge button.

**G3. The outcomes of a rewrite the watch owes, built from what produces them** (read). A read owes a rewrite where `rewriteOf`'s conditions before its rest wait hold: the pull request is open, its head on GitHub is not its `pushed`, the work item has a branch, and the daemon's last read of the branch found that head with a cleared inspection. From there the read ends in one of these, read from `rewriteOf`, `followHead`, `followCleared`, `replaceSections` in `apps/desktop/src/daemon/pull-request-send.ts`, `clearedBody`, `refuseUnlinked` in `apps/desktop/src/daemon/shot-links.ts`, and `openPullRequests` and `editPullRequest` in `apps/desktop/src/daemon/github.ts`:
- the rest wait after a failed try at the same head holds, and nothing is asked;
- the worktree holds no one directory of records that names the branch (`apps/desktop/src/daemon/decision-record.ts`, `workItemDirectory`: none, more than one, or no records root);
- `gh pr list` fails or prints no list Owlery reads;
- GitHub lists no open pull request of the branch, or more than one;
- the cleared head's body cannot be composed from the records;
- the open body holds a section's markers otherwise than once each, or a committed screenshot has no link;
- `gh pr edit` fails;
- the body is sent, and `pushed` becomes the head.

Every throwing step throws with the second half of a sentence, `gh`'s first line where `gh` failed (`ghCall` in `apps/desktop/src/daemon/github.ts`).

**G4. A field the store and the window do not know is dropped, and an absent one reads as none** (read). `apps/desktop/src/daemon/github.ts`, `isPullRequest`, checks only the fields it names, and `pullRequestOf` copies only those, so a daemon of an earlier build that reads a store this build wrote drops the new field. `apps/desktop/src/daemon/last-look.ts` copies a pull request through the same two. Optional fields such as `held` are accepted absent, null or a string and copied only where they hold a string.

**G5. Every store of a pull request other than the watch's either builds a fresh one or keeps the stored fields** (read). The pull request stage and a person's open press store through `storeRead` in `apps/desktop/src/daemon/daemon-pull-request.ts`, from what `gh pr view` gave with `failure: null`, so a field of the watch alone does not survive them. Since #1463 merged (#1506) the look's adoption stores `pushed` as `""` and goes through the watch's follow of the head, so it stores what that follow gives, as *Scope* *Out* item 4 foresaw. The press of "Merge" stores through `store` in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, which sets its own fields over the stored pull request and keeps the rest, so a pull request it stores merged can keep a sentence the watch stored while it was open (S6).

**G6. The stand-in for `gh` the daemon's cases use refuses `gh pr edit` on a case's word** (read). `apps/desktop/test/daemon-open-pull-request.test.ts` holds the watch's rewrite of a pull request the press opened, its failure through `stood.gh.answer("edit", { exit: 1, err: … })` from `apps/desktop/test/chain-run.ts`, and the branch with two open pull requests, and asserts only `gh`'s calls and `pushed`. So the cases this work adds have their stand-in.

**G7. The screenshot run's stand-in answers `gh pr list` with no pull request** (read: the head comment of `apps/desktop/test/fixtures/sample-gh/gh`). The scene stores its pull requests before the app starts (`apps/desktop/test/screenshots-app.ts`), each with `pushed` equal to its head. So a scene work item whose pull request's head on GitHub is not its `pushed` at a cleared head reaches an outcome of G3 that does not go without a change of the stand-in; which outcome the shot shows is left to the build (`frame/plan.md` *Alternatives considered*).

**G8. The diff changes what the built app is built from and what the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and the screenshot files for `screenshots`. So the built-app files belong to phase 1, and the screenshot run to phase 2.

**G9. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `90c6132ee`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 830, past the guide, `apps/desktop/test/view-line.test.ts` at 908 and `apps/desktop/test/screenshots-views.ts` at 892, both past it, `apps/desktop/src/daemon/github.ts` at 788, `apps/desktop/test/screenshots-app.ts` at 726, `apps/desktop/test/screenshots-scene.ts` at 612, `apps/desktop/src/renderer/view/facts.ts` at 504, `apps/desktop/src/renderer/column.ts` at 482, `apps/desktop/test/daemon-open-pull-request.test.ts` at 448, `apps/desktop/test/pull-request-watch.test.ts` at 200, `apps/desktop/src/daemon/pull-request-watch.ts` at 172 and `apps/desktop/src/shared/protocol-github.ts` at 167. The work adds a field, a sentence and the decision of when it stands, far under the room left; the proofer judges each file the notice names, as `CLAUDE.md` *Review* asks.

**G10. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition, as release 0.10.1's frames wrote their operations.

**G11. Each `from` of `## Rule changes` stands once in its file, in the section the operation names** (executed: `grep -c -F` of each `from` over its file at `90c6132ee`, each printing 1; and the probe of G13). The check line under the paragraph of `docs/architecture.md` names `apps/desktop/test/daemon-open-pull-request.test.ts` and `apps/desktop/test/pull-request-watch.test.ts`, and the one under `docs/design.md` *A pull request that changes the window carries its screenshots* names `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshot-command.test.ts` (read), so no check line changes.

**G12. The scene's count of work items is stated in three places outside the policy root** (executed: `git grep -n -i "twenty-five" 90c6132ee -- apps scripts docs`). The head comment and a comment of `apps/desktop/test/screenshots.test.ts` and a comment of `apps/desktop/test/screenshots-views.ts` say "twenty-five", beside `docs/design.md` and `docs/design.ko.md` (`## Rule changes`).

**G13. Every operation of `## Rule changes` reads and places** (executed on 2026-12-18: a probe in the framer's scratch directory ran the plugin's `skills/settle/scripts/rule_changes.py`, its `parse` over this design and its `apply_op` over each document as the worktree held it at `90c6132ee`, in the order of the operations, and printed no error, nothing unread, and each of the ten operations placed).

**G14. The watch's turns are held in memory, so a start reads every followed pull request at once** (read). `apps/desktop/src/daemon/daemon-pull-request.ts` keeps each work item's next read in `pullRequestDue`, a map the root passes it, and takes a work item that map holds no time for as due now. The rest wait of a failed rewrite is held beside it in `follows`, so after a start the first read tries the rewrite again (S5).

## Scope

In:

1. **The outcome of a rewrite the watch owes, stored with the pull request** (H1). At a read of the watch that owes a rewrite (G3) and whose rewrite did not go, whether a step failed or it could not go, the stored pull request holds one sentence that says why (S1 to S3). At a read that sends the body, or owes no rewrite at GitHub's head, it holds none (S4). Within the rest wait the sentence of the failed try stands (S1). The sentence and the decision of when it stands are the watch's, in `apps/desktop/src/daemon/pull-request-watch.ts`; the store is the subject's, in `apps/desktop/src/daemon/daemon-pull-request.ts`.
2. **The field of H1 on `PullRequest`, and its reading and copying by the store** (`apps/desktop/src/shared/protocol-github.ts`; `isPullRequest` and `pullRequestOf` in `apps/desktop/src/daemon/github.ts`, G4).
3. **The view's sentence under the pull request** (S1, S6), drawn from H1 by `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/column.ts`, in the form of the failed read's sentence (G2).
4. **The cases**: the daemon's, with the stand-in refusing `gh pr edit` and with each outcome of G3 that does not go; the view's words; and the one case *Done when* asks for, which holds the stand-in's refusal and the sentence the view shows (`frame/plan.md` *Phases* row 1).
5. **The comments and docstrings that state what a failed rewrite does.** `git grep -n -i "rewrit" 90c6132ee -- apps/desktop/src` (executed) prints, among lines of other subjects, the head comment, the `follows` comment and the docstrings of `readPullRequest` and `followHead` in `apps/desktop/src/daemon/daemon-pull-request.ts`; the head comment, `FailedRewrite`, `RewriteReads` and the docstring of `rewriteOf` in `apps/desktop/src/daemon/pull-request-watch.ts`; and the head comment and the docstring of `followCleared` in `apps/desktop/src/daemon/pull-request-send.ts`. Each is corrected where it says the failure is only logged or omits the stored sentence. With them go the docstrings of `PullRequest` in `apps/desktop/src/shared/protocol-github.ts`, of `pullRequestOf` in `apps/desktop/src/daemon/github.ts` and of `pullRequestFacts` in `apps/desktop/src/renderer/view/facts.ts`, which list the fields and facts. `frame/plan.md` leaves each further place by a row.
6. **The screenshot run's scene gains a work item whose pull request's body the watch did not rewrite**, and its view is added to the run's list (S9), with the comments of G12.
7. **The operations of `## Rule changes`**, each written by the phase that `frame/plan.md` *Phases* names.

Out:

1. **The pull request stage's own failure to edit the body.** The stage stops its chain, and #1374's "Retry pull request" and #1388's refusal of the merge say so in the view already.
2. **How often the watch asks `gh`, and its rest wait.** They stand as they are (S7): the work stores what the read already learns.
3. **The work item's line, a notification, and a control that tries the rewrite now.** The issue's *Done when* names the view alone; each is drafted as a follow-up (*What the daemon could do beyond the issue*).
4. **Whether a pull request the look found open gets its body written.** That is #1463's. Where #1463 makes the watch rewrite such a body, the outcome is stored by this work as any other (`frame/plan.md` *Overlap with the release*).
5. **The daemon's log line of a failed rewrite.** It stays as it is (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A step of the rewrite failed | Given a work item whose pull request is open, whose head on GitHub is a commit Owlery did not send with the body, and which the daemon's last read of the branch found at the branch's head with a cleared inspection. When the watch reads it and a step of the rewrite fails, as `gh pr edit` refused. Then the stored pull request holds a sentence that names GitHub's head by its first seven characters, says Owlery did not rewrite the pull request's body for it, and gives the step's own sentence, `gh`'s first line where `gh` failed. The work item's view shows it under the pull request. It stands at each read within the rest wait, and the try after the rest wait stores its own outcome. | the case of *Done when*, with the stand-in refusing `gh pr edit`; a case of the view's words; the run on the real path of `frame/plan.md` *Phases* row 1 |
| S2. The rewrite cannot go: no directory | Given S1's pull request, where the worktree holds no one directory of the work item's records that names the branch. Then the sentence says that, in place of a step's sentence. | a case of the daemon or of the watch's decision |
| S3. The rewrite cannot go: not one open pull request | Given S1's pull request, where GitHub lists no open pull request of the branch, or more than one, the watch asking under the name the remote holds the branch under, as the look found the pull request by (`pull-request-find.ts#pushedAs`), or under its local name where git holds none, and leaving out a fork's pull request of that name other than the one the watch follows. Then the sentence names that branch, says how many GitHub lists, and that Owlery rewrites the body only where it lists one. A branch pushed under another name whose one open pull request GitHub lists has its body rewritten. | a case of the daemon, from the existing case of two open pull requests (G6), and a case of a branch pushed under another name |
| S4. The sentence goes | Given a stored sentence. When a later read sends the body, so `pushed` becomes GitHub's head, or reads a head that owes no rewrite, as the pushed commit again, a head whose inspection is not cleared, or a head git does not answer as the branch's head at that read, then the stored pull request holds no sentence, and the view shows none. When the pull request stage or a person's open press stores the pull request (G5), it holds none either; the look's adoption stores what its first follow of the head gave, a sentence among it where the rewrite it owed did not go (*Scope* *Out* item 4). | cases of the daemon and of the watch's decision |
| S5. A failed read, and a daemon's end | A read of the watch that fails keeps the sentence of the read before, as it keeps every fact of that read, and its own sentence stands beside it (G2). The rest wait is held in memory, so after the daemon's end and its next start the stored sentence stands until the first read, which tries the rewrite again and stores its outcome. A read that a stage, a press or a store of another part of the daemon overtook stores nothing, as today, and the next read judges again. | a case of the daemon |
| S6. Where the view shows it | The sentence stands under the pull request's facts, after the sentence of a failed read where both stand, and before the control that retries a stopped pull request stage and the merge button, wrapped, in `--state-failed`, and the person can select it. It stands only under an open pull request: once the pull request merged or closed, the view shows none, whatever the store keeps (G5). | a case of the view's words; the screenshot of S9 |
| S7. What does not change | The watch asks `gh` at the same reads and no more often: no call is added, and the rest wait after a failed try at a head stands as it is. The merge offer, its sentences and the press of "Merge" stand as they are. | the existing cases of `apps/desktop/test/daemon-open-pull-request.test.ts` and `apps/desktop/test/pull-request-watch.test.ts`, which stand as they are |
| S8. Builds of different ages | A window of an earlier build ignores the field, and shows what it shows today. A daemon of an earlier build sends no field, and a window of this build shows no sentence. A store this build wrote is read by a daemon of an earlier build without the field (G4), and a store an earlier build wrote is read by this one as holding no sentence. | a case of the store's reader |
| S9. The screenshots | The screenshot run's scene holds a work item whose pull request is open at a cleared head that is not its `pushed`, whose rewrite by the watch did not go, and its view shows the sentence under the pull request, with "Merge" standing disabled with #1388's sentence. | `apps/desktop/test/screenshots.test.ts` and the screenshot run |

## User flow

The work changes no flow a user follows. It adds a sentence the view shows while a flow #1388 already gives stands, "Merge" disabled at a head whose body Owlery has not rewritten, and the person's steps through that flow do not change.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `PullRequest` in `apps/desktop/src/shared/protocol-github.ts` gains the optional field `rewriteFailure?: string`: the sentence of S1, S2 or S3, one sentence ending with a full stop. On an open pull request it stands only where the watch's last read that stored owed a rewrite at GitHub's head and that rewrite did not go, and is absent otherwise. A pull request the press of "Merge" stored merged may still hold it (G5), and a client reads it only on an open pull request (S6). `isPullRequest` in `apps/desktop/src/daemon/github.ts` accepts it absent, null or a string, and `pullRequestOf` copies it only where it holds a string, as they treat `held`. A client and a daemon read its absence as no sentence. | the window, through `apps/desktop/src/renderer/view/facts.ts` (phase 1); the daemon's store and the person's last look (`apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/daemon/last-look.ts`); a window and a daemon of another build (S8); phase 2's scene |

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: so neither falls behind the records whatever `Destination` the routing names.
  to: so neither falls behind the records whatever `Destination` the routing names. Where the watch's rewrite fails, or cannot go because the worktree holds no one directory of the work item's records that names the branch or GitHub lists other than one open pull request of the branch, the daemon stores why with the pull request, and the work item's view says it under the open pull request until a read of the watch sends the body or owes no rewrite at GitHub's head.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 라우팅의 `Destination`이 무엇이든 어느 쪽도 기록보다 뒤처지지 않습니다.
  to: 라우팅의 `Destination`이 무엇이든 어느 쪽도 기록보다 뒤처지지 않습니다. 감시의 다시 쓰기가 실패하거나, 작업 트리에 브랜치를 가리키는 작업 기록 디렉터리가 꼭 하나 있지 않거나 GitHub가 그 브랜치의 열린 PR을 하나가 아닌 수로 내놓아 다시 쓰기를 할 수 없으면, 데몬은 그 까닭을 PR과 함께 저장하고, 작업의 화면은 감시의 읽기가 본문을 보내거나 GitHub의 head에서 다시 쓸 것이 없어질 때까지 그 까닭을 열린 PR 아래에 보입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A line of the work item's record that was not read stands under the decisions in `--state-failed`.
  to: A line of the work item's record that was not read stands under the decisions in `--state-failed`. Under an open pull request's facts in a work item's view, before the control that retries a stopped pull request stage and the merge button, a sentence says why the last read of the pull request failed where it failed, and after it a sentence says why Owlery's rewrite of the pull request's body for its head on GitHub did not go where it did not, each whole and wrapped in `--state-failed`, and the person can select them.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업의 기록에서 읽지 못한 줄은 결정 아래에 `--state-failed`로 나옵니다.
  to: 작업의 기록에서 읽지 못한 줄은 결정 아래에 `--state-failed`로 나옵니다. 작업 화면에서 열린 PR의 사실 아래, 멈춘 PR 단계를 다시 돌리는 조작과 머지 단추 앞에는, PR의 마지막 읽기가 실패했으면 그 까닭을 말하는 문장이 서고, 그 뒤에는 Owlery가 GitHub에 있는 PR의 head에 맞춰 본문을 다시 쓰지 못했으면 그 까닭을 말하는 문장이 섭니다. 둘 다 줄을 바꿔 온전히 `--state-failed`로 나오고, 사람이 고를 수 있습니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: which offers "Retry pull request" above "Merge" standing disabled, and the view of a work item on a hotfix branch
  to: which offers "Retry pull request" above "Merge" standing disabled, the view of a work item whose pull request's body the watch did not rewrite for its head on GitHub, which says why under the pull request, and the view of a work item on a hotfix branch
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: "Retry pull request" 아래에 "Merge"가 눌리지 않고 서는 작업의 화면,
  to: "Retry pull request" 아래에 "Merge"가 눌리지 않고 서는 작업의 화면, 감시가 GitHub에 있는 PR의 head에 맞춰 본문을 다시 쓰지 못해 그 까닭을 PR 아래에 말하는 작업의 화면,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: so its view offers "Retry pull request" above "Merge" standing disabled, one holds one commit and its routing
  to: so its view offers "Retry pull request" above "Merge" standing disabled, one holds a cleared inspection at its head and an open pull request whose head on GitHub is a commit Owlery did not send with its body, and the watch's rewrite of that body did not go, so its view says why under the pull request, one holds one commit and its routing
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 화면이 "Retry pull request" 아래에 눌리지 않는 "Merge"를 내놓고, 하나는 커밋 하나와 라우팅을 담고
  to: 화면이 "Retry pull request" 아래에 눌리지 않는 "Merge"를 내놓고, 하나는 머리에 통과한 검수와 열린 풀 리퀘스트가 있는데 GitHub에 있는 그 PR의 head가 Owlery가 본문과 함께 보낸 커밋이 아니고 감시가 그 본문을 다시 쓰지 못해 화면이 그 까닭을 PR 아래에 말하고, 하나는 커밋 하나와 라우팅을 담고
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The app opens on a temporary repository with twenty-five invented work items:
  to: The app opens on a temporary repository with twenty-six invented work items:
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 앱은 지어낸 작업 스물다섯 개가 있는 임시 저장소에서 열립니다.
  to: 앱은 지어낸 작업 스물여섯 개가 있는 임시 저장소에서 열립니다.

## Removes

- nothing
  why: The work adds a field of the stored pull request, its sentence in the view and a work item of the screenshot run's scene, and takes nothing out of the tree. The log line of a failed rewrite stays, and each existing case of the watch's rewrite keeps what it asserts (S7).

## What the daemon could do beyond the issue

The daemon sees every work item's pull request it follows and every call of the person's `gh` it makes, so it knows more of why a body stays stale than one pull request's view says.

- **Taken here, inside the scope, cheap: every outcome that does not go, not only a failed step** (G3, S2, S3). The issue names a failed rewrite and one that cannot go for want of a directory. The same read also gives up where GitHub lists other than one open pull request of the branch, which is the "second open pull request" the issue names among the causes a person needs to see, so its sentence is stored the same way.
- **Taken here, inside the scope, cheap: the sentence goes where the body is sent by any party** (S4). The stage's and the presses' stores already build a fresh pull request (G5), so no sentence outlives a body Owlery sent.
- **Beyond the scope: the work item's line and a notification say that a body stays stale.** The line and the notifications read the stored pull request (`apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/renderer/view/notifications.ts`), so a person who does not open the view does not learn it. Drafted as a follow-up.
- **Beyond the scope: one sentence for a cause every pull request of a repository shares.** An expired login or a missing permission fails the rewrite of every followed pull request of the person's `gh` at once, and the daemon could say it once for the repository, as it says a failed read of the repository's releases in the inbox. Drafted in the same follow-up.

Framed 2026-12-18 by framer, before the build.
