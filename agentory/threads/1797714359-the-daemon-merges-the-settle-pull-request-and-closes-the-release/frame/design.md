# Design: the daemon merges the settle pull request and closes the release (#1107, what remains)

## Grounding

The tree as read at `ef4215359`, the work item's branch with its routing commit, cut from the release branch after #918 merged into it.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7 | Owlery merges a pull request only under the conditions the item lists. It says of the settle's pull request that the person merges it, that the close's one merge into a branch the person merges is the release's pull request, and that the close reads no base again before its merge. This work changes those three sentences (`## Rule changes`), so each is an operation and none is written past the item. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Once every work item of a release that is not archived has merged" | The conditions of Owlery's merge of the release's pull request. The settle's merge takes the same ones, with the one difference H2 states (*Scope* item 1), and the rule gains the base read again (*Scope* item 3). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Where a repository's setting" | The settle's pull request declares no work item and the person merges it. This work adds Owlery's merge of it, as an operation of `## Rule changes`. The settle stays the removal code decides, so a settle that judges stays out (*Out, and why*, item 3). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens "A release of this repository is settled with the AgenticSeal plugin's" | This repository leaves the setting off, so no release of this repository runs the settle's merge, and its run on the real path is a person's on a repository whose setting is on (`frame/questions.md` Q1). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phase 3 changes the sentence under a box of the dialog "Repository settings", so it runs the screenshot run and commits the shots of the view `settings`. |
| `docs/testing.md` *The runs of a work item* | Each phase runs the test files that read its paths and the typecheck once before it hands back. The commands stand in each *Verified by* cell. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet that opens "A unit of work stays small enough to finish" | What remains of the issue is cut to what one pull request finishes, and the rest is named for follow-up issues (*Scope*, *What remains of the issue*). |

| # | Fact | Label | Read or run |
|---|---|---|---|
| G1 | **What the issue's first *Done when* item still lacks: Owlery's merge of the settle's pull request.** Where the settle's pull request of the tip is open, the settle's decision gives the sentence that it waits for the person's merge, whoever holds the release's merge, and no code of the daemon merges a settle's pull request. The issue's body states that the delegation read for the release's pull request covers the settle's pull request too, the owner's decision of 2026-11-29 on #239, and that it is read from the release's record. The producer of the wait is what the issue asks to change. | read; the issue executed | `apps/desktop/src/daemon/release-settle.ts`, `apps/desktop/src/daemon/daemon-release-settle.ts`; `gh issue view 1107 --json body` on 2026-12-20 |
| G2 | **What the first item still lacks: the base of the release's pull request read again.** The close's merge reads, in its turn of the base, the reviews, the method, the runs at the head and whether the head holds the base's tip, and then calls `gh pr merge`. It judged the pull request's base on a read made before it read the close again and before it waited for its turn, and it reads no base after that. The read #918 built is called by the watch's merge and by the press of "Merge" alone. | read; executed | `apps/desktop/src/daemon/daemon-release-close.ts`; `grep -rn "readBaseAgain" apps/desktop/src` printed `base-again.ts`, `daemon-pull-request.ts` and `daemon-merge-pull-request.ts` |
| G3 | **The third *Done when* item holds in the tree.** The close reads the release's pull request by its own address through `gh pr view`, whose checks are those of the pull request's head, and reads the workflows' runs and the comparison with the base at that head. The close's rule states "at the pull request's own head". The issue's evidence was a wait of the plugin's that read the default branch's head, which is no code of this repository. This work builds nothing for the item. | read | `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/github.ts`; `docs/architecture.md` *Code runs the order, the orchestrator judges* |
| G4 | **The rest of the first item, and the second item, hold in the tree.** The close opens the release's pull request, merges it where the release's answer gave Owlery the merge, tags the merge commit and never publishes a release. The settle's trigger, its commit, its branch and its pull request stand behind the repository's setting. | read | `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-close-github.ts`, `apps/desktop/src/daemon/daemon-release-settle.ts` |
| G5 | **The issue's comment deferred from #919's review, on the list of the run folder's files, is answered.** The doc of the daemon's run folder names `releases.json` and states no count of the stores. | executed | `grep -n "releases.json" apps/desktop/src/daemon/daemon.ts` |
| G6 | **Who holds the release's merge is one reading.** The release keeps the person's answer with its words, and one function reads it as Owlery's, the person's, or asked again where an earlier build's words do not grant the merge. The close's merge and its tag read that function. | read | `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/src/daemon/daemon-release-close.ts` |
| G7 | **The settle's commit can be read exactly, and the code that reads it stands.** The settle's push takes a branch of the settle's name only where its commit's one parent is the tip and its tree is the tip's tree without the directories the removal removes, and reads any other commit as another. So whether a pull request's head is the settle's commit of a tip is a reading of git's objects and no judgment. | read | `apps/desktop/src/daemon/release-settle-github.ts` |
| G8 | **A pull request that removes records and declares no work item gets the check `inspection` concluded `SUCCESS` in this repository.** Pull request #1647, the settle of release 0.12.0 into its release branch, reads merged with `changes`, `records`, `check` and `inspection` concluded `SUCCESS`. The check passes such a pull request as not judged (item 7 of the first policy row), so its `SUCCESS` says that the workflow ran and found no work item declared, and says nothing of the diff. | executed | `gh pr view 1647 --json state,baseRefName,statusCheckRollup` on 2026-12-20 |
| G9 | **The turns of the merges into a base are shared.** The close takes its turn of the merges into a base from the same turns the watch's merges and the press take, keyed by the repository's folder and the base's name. A merge of the settle's pull request into the release branch therefore takes its turn behind a work item's merge into that branch with no new mechanism. | read | `apps/desktop/src/daemon/merge-turns.ts`, `apps/desktop/src/daemon/daemon-release-close.ts` |
| G10 | **The branches the person merges.** A work item's merge is held where its base is the default branch or matches a pattern of the repository's setting "Branches you merge". The close's merge of the release's pull request reads no pattern, since the release's answer grants it. Whether a pattern that matches the release branch holds the settle's merge is `frame/questions.md` Q2. | read | `apps/desktop/src/shared/protocol-route.ts`, `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/release-close.ts` |
| G11 | **Other places that state who merges the settle's pull request, or that the close reads no base again.** The search printed: item 7 of `docs/aicd.md` and the settle's rule of `docs/architecture.md`, with their Korean editions, which `## Rule changes` changes; the settle's decision and its sentence in `apps/desktop/src/daemon/release-settle.ts`, with their cases in `apps/desktop/test/release-settle.test.ts` and `apps/desktop/test/daemon-release-settle.test.ts` (*Scope* item 2); and the sentence under the box of the settings dialog, in `apps/desktop/src/renderer/view/settings.ts`, with its case in `apps/desktop/test/view-settings.test.ts` and its row of `docs/design.md` (*Scope* item 5). The search is a sample. | executed | `git grep -n -i "merges no settle\|person merges it\|settle's pull request\|does not read the release's pull request's base\|one merge into a branch the person merges" ef4215359 -- apps/desktop/src apps/desktop/role-bundle apps/desktop/test docs README.md README.ko.md scripts CLAUDE.md`; `grep -n -i "Settle a release once" -r apps/desktop/src docs/design.md` |
| G12 | **The bound on a file's size.** `scripts/file-sizes.mjs` gives a guide of 800 lines and a limit of 1000 for `apps/desktop/src` and `apps/desktop/test`. At `ef4215359`: `apps/desktop/src/daemon/daemon-release-close.ts` 379, `apps/desktop/src/daemon/daemon-release-settle.ts` 67, `apps/desktop/src/daemon/release-settle.ts` 146, `apps/desktop/src/daemon/release-settle-github.ts` 146, `apps/desktop/test/daemon-release-close.test.ts` 463, `apps/desktop/test/daemon-release-settle.test.ts` 438, `apps/desktop/test/release-settle.test.ts` 158, `apps/desktop/test/release-settle-github.test.ts` 204. No file the work grows stands near the guide. | executed | `wc -l` of each path at `ef4215359`; `scripts/file-sizes.mjs` read |
| G13 | **The limit outside the repository on the close's reads.** The interval between two timed reads of a release's close is set in `apps/desktop/src/daemon/daemon-release-close.ts`, whose comment counts the requests a read asks of GitHub against the person's 5,000 requests an hour. This work sets no number. It adds requests to a read while a settle's pull request is open and Owlery holds its merge: the pull request's view at each such read, and the merge's reads only where the merge is owed on every other condition. The comment's count is corrected to hold them (*Scope* item 6). | read; the 5,000 executed | `apps/desktop/src/daemon/daemon-release-close.ts`; `gh api rate_limit --jq .resources.core.limit` printed `5000` on 2026-12-20 |
| G14 | **The note #1259 composes is read from a tag.** On #1259's branch as read on 2026-12-20, the composition stands in `apps/desktop/src/daemon/release-note.ts` and its frame's H3 gives the range as the commits a tag reaches past the release tag before it. The release's pull request opens before its tag stands, and #1259 had not merged at the read. So the body cannot carry the note without a composition over a range that ends at the release branch's tip, on code this branch does not hold (`frame/plan.md` *Alternatives considered* row 7). | read | `git show origin/feat/1259-a-person-publishes-a-draft-release-from-the-window:<path>` for its `frame/design.md` and `git ls-tree` of its `apps/desktop/src/daemon`, on 2026-12-20; `gh issue view 1259 --json state` printed `OPEN` |
| G15 | **The person's first run of a release's close on GitHub is an open issue, and stays one.** #1354 reads open in the milestone `owner: by hand`. | executed | `gh issue view 1354 --json number,title,state,milestone` on 2026-12-20 |

## Scope

### What remains of the issue

The daemon's close of a release merged in release 0.9.0 as part of this issue, #239 added the settle's trigger and its pull request, and #918 added the base read before a work item's merge. Read against the tree (G1 to G5), the issue's *Done when* still lacks two things, and this design frames both in one pull request:

1. Owlery's merge of the settle's pull request where the person gave Owlery the release's merge (G1).
2. The base of the release's pull request read again before its merge (G2).

With them, each *Done when* item holds in code. What stays open past this pull request is named here so the orchestrator can file or place each, and nothing of it is built:

- **The person's first real close on GitHub**, #1354 (G15), with the settle's merge on a repository whose setting is on (`frame/questions.md` Q1).
- **The release's pull request carries the note #1259 composes.** A follow-up issue that stands on #1259's merge (G14).
- **A settle's pull request of an earlier tip that stays open.** After the tip moved, that pull request holds the close as each open pull request into the branch does, and Owlery merges none whose head is not the settle's commit of the tip (H2). A follow-up issue decides whether Owlery closes it.
- **A settle that judges**, which is what is left of #139.

### In

1. **Owlery merges the settle's pull request** (H1, H2; A1 to A12). Where the repository's setting has the daemon start the settle of its releases, the release's answer gave Owlery the release's merge (G6), and the settle's pull request of the tip is open, the daemon merges it in the read of the release's close, under H1's conditions and H2's reading of its head.
2. **What the release's row says while that merge waits, and after it** (A3 to A9). The sentence the close keeps for the release says what Owlery's merge of the settle's pull request waits for, or why Owlery does not merge it and that the person does. The settle's decision in `apps/desktop/src/daemon/release-settle.ts` and its sentence of a pull request that waits for the person's merge keep that reading where the person holds the release's merge, and the comment there that says Owlery merges no settle's pull request is rewritten with the decision.
3. **The release's merge reads its pull request's base again** (H1; A13, A14). The close's merge of the release's pull request into the default branch takes the read #918 built (`apps/desktop/src/daemon/base-again.ts`) as its last read of GitHub before the merge call, and merges nothing where the base is no longer the default branch or the read fails.
4. **Where the new subject lives.** A delegated merge of a pull request that declares no work item, which is its turn of the base, the reads a merge takes in that turn, the base read again and the merge call, stands in `apps/desktop/src/daemon/release-merge.ts`. The close's merge of the release's pull request and the settle's merge both go through it (`frame/plan.md` *Alternatives considered* row 4). Its cases stand in `apps/desktop/test/release-merge.test.ts`, which the check lines of the rules it serves name (`## Rule changes`). Whether the settle's merge is owed and its sentences are decisions of the settle and stand in `apps/desktop/src/daemon/release-settle.ts` (row 5). The reading of the head (H2) is a reach to git and stands in `apps/desktop/src/daemon/release-settle-github.ts`, beside the same reading of the settle's branch.
5. **The sentence under the box of the dialog "Repository settings"** (A15). It says that the person merges the settle's pull request, or Owlery where the person gave Owlery the release's merge. The row of `docs/design.md` is an operation of `## Rule changes`, and the work item commits the shots of the view `settings`.
6. **The comment that counts a read's requests** (G13), in `apps/desktop/src/daemon/daemon-release-close.ts`, holds the settle's merge.
7. **The documents.** The operations of `## Rule changes`.

### Out, and why

1. **The note #1259 composes, in the body of the release's pull request.** It needs a composition over a range with no tag, on code that had not merged at the read (G14). A follow-up issue, named above.
2. **A settle's pull request of an earlier tip.** Its head lacks the tip, so H2 gives Owlery no merge of it, and closing a pull request is an act the issue does not ask for. A follow-up issue, named above.
3. **A settle that judges the policy documents.** #139's. The merge this work adds is granted by H2's exact reading, which a settle that writes rule changes would not pass.
4. **A merge of a settle's pull request where the repository's setting is off.** With the setting off the daemon reads no settle (#239's A16), so it finds no settle's pull request to merge, and the person merges one that stands.
5. **Deleting the settle's branch after Owlery's merge.** #239's frame left it to GitHub's setting, and this work keeps that.
6. **The first real close on GitHub.** #1354, a person's run (G15).
7. **A change of the release's store or of the protocol.** The merge reads the answer the release already keeps (G6) and the sentence the release's close already carries, so `releases.json` and the messages keep their form.
8. **Each part of *What the daemon could do beyond the issue*.**

## What the daemon could do beyond the issue

The daemon outlives the window and sees each release, pull request, check and record of the machine. Past this work it could do the following. None is taken into this work: each needs code that has not merged, an act on GitHub the issue does not ask for, or a surface this work does not build.

- **Put the note of what the release ships into the body of the release's pull request**, and write it again when the release branch's tip moves, so the person reads what goes out before the merge and the tag. It stands on #1259's composition (G14).
- **Close a settle's pull request of an earlier tip once the tip moved**, with a comment that names the settle of the new tip, so a release does not wait on a pull request nobody will merge.
- **Show a release whose close or settle waits for the person in the inbox**, beside the draft releases: a settle's pull request Owlery does not merge, a request for changes on the release's pull request, a tag on another commit. #239's frame named the same part.
- **Keep, with the release, each merge Owlery made for it**: the settle's pull request and the release's, with the head it named, the method and the time, so the person reads after the close what was merged without them and the ledger can count a release's hosted runs.
- **Say before the person delegates what the close would do now**: a read-only pass of the close's reads for a release, printed in the dialog "Open a release", which would make #1354's first run a reading before it is an act.
- **Delete the settle's branch on the remote once Owlery merged its pull request**, where the repository's setting does not.

## User scenarios & acceptance *(mandatory)*

In each row the repository holds a release the person opened in the dialog "Open a release", the daemon runs with the close turned on, and, in A1 to A12, the repository's setting "Settle a release once its work has merged" is on.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. Owlery merges the settle | Given the release's answer gave Owlery the merge, each work item of the release that is not archived merged, the settle's pull request of the tip open into the release's branch with no other pull request open into it, its head the settle's commit of the tip (H2), and H1's conditions holding. When the close is read. Then the daemon asks GitHub to merge it with H1's call, the pull request reads merged, and by the next read of the close at the latest the tip reads settled and the close opens the release's pull request, with no act of the person. | A case of the daemon on a repository with a bare remote and the `gh` stand-in, through to the release's pull request; `frame/questions.md` Q1 for the run on GitHub |
| A2. The person holds the merge | Given the release's answer kept the merge with the person, or gave Owlery the merge under words that no longer grant it (G6). When the close is read. Then the daemon asks no merge of the settle's pull request, and the release's sentence is the one that names the pull request and says it waits for the person's merge, as before this work. | A case of the settle's decision; a case of the daemon with the stand-in's calls read |
| A3. A head that is not the settle's commit | Given A1, but the settle's pull request's head is a commit H2 does not read as the settle's commit of the tip, as after a person pushed a commit onto the settle's branch. When the close is read. Then the daemon asks no merge, and the release's sentence names the pull request, says that its head is not the settle Owlery made and that the person merges it. | A case of the reach on a real repository; a case of the daemon |
| A4. Checks that still run or failed | Given A1, but a check on the pull request's head still runs, or one failed, or GitHub lists no check `inspection` that concluded `SUCCESS` there. When the close is read. Then the daemon asks no merge and makes none of the merge's reads of H1, and the release's sentence names the pull request and says which of these holds the merge, naming a failed check. | Cases of the settle's decision |
| A5. A hold found in the merge's turn | Given A1, but a request for changes stands among the pull request's reviews, or the reviews do not read, or no method is allowed, or the head lacks the base's tip, or a workflow's run at the head has not ended and passed. When the close is read. Then the daemon asks no merge, and the release's sentence is that hold's, the request for changes first and naming who requested it. | Cases of the settle's decision; a case of the daemon for the request for changes |
| A6. A base that changed, or a base read that fails | Given A1, but GitHub names another base for the settle's pull request at the read of H1's step 4, or that read fails. When the close is read. Then the daemon asks no merge, and the release's sentence is the read's own (`apps/desktop/src/daemon/base-again.ts`). | A case of the daemon with the stand-in answering another base, and one with the call failing |
| A7. A draft | Given A1, but the settle's pull request was made a draft. When the close is read. Then the daemon asks no merge, and the sentence says Owlery merges it once it is no draft. | A case of the settle's decision |
| A8. GitHub refuses the merge | Given A1, and GitHub refuses the merge call, as where the head moved after the read or a rule of the branch holds it. When the close is read. Then the release's sentence carries GitHub's words, nothing else changed, and the next read judges the pull request again. | A case of the daemon with the stand-in refusing |
| A9. The merge just made | Given A1's merge made in a read. When that read ends. Then the release's sentence does not say that the settle's pull request waits for a merge, the person's or Owlery's. | The case of A1, read at the end of the read that merged |
| A10. Interrupted, or two daemons | Given a daemon that ended after the merge call and before it read the pull request again, or a second daemon that holds the same release and reads the close at the same time. When the close is read. Then the pull request that reads merged is taken as merged, the daemon asks no second merge of it, and the close goes on. A second merge call that GitHub refuses is A8. | A case of the daemon that starts with the settle's pull request merged; A8's case |
| A11. One merge into the base at a time | Given A1, and a work item's pull request whose merge into the release's branch the daemon holds a turn for. When both are owed. Then the settle's merge asks nothing of GitHub for the merge before the turn taken before it has ended (G9). | A case of the new module with a turn taken before it |
| A12. Work that came later | Given a release that reads `closing` whose merge Owlery holds, and a work item made later that merged into its branch, so the tip holds a directory the settle removes. When the close is read before the release's merge. Then the settle of that tip starts as #239 built it, Owlery merges its pull request as A1 gives, and the release's merge goes on once the release's pull request's head holds that merge and its checks passed. | A case of the daemon |
| A13. The release's base changed | Given a release whose merge Owlery holds, its pull request open with every condition of its merge holding, and GitHub naming another base for it at the read of H1's step 4. When the close is read. Then the daemon asks no merge, and the release's sentence is the read's own, naming both bases. | A case of the daemon with the stand-in answering another base |
| A14. The release's base read fails | Given A13, but the read of the base fails or prints no base. When the close is read. Then the daemon asks no merge, the sentence says the base was not read again, with the call's words, and the next read tries again. | A case of the daemon with the call failing |
| A15. The settings' sentence | Given the dialog "Repository settings" against a daemon that sends the setting. When it opens. Then the sentence under the box "Settle a release once its work has merged" says that the person merges the settle's pull request, or Owlery where the person gave Owlery the release's merge. | A case of the dialog's view; the shots of the view `settings` |
| A16. A daemon or a window of an earlier build | A daemon of an earlier build that holds the same release asks no merge of the settle's pull request and keeps its sentence that the pull request waits for the person. A window of an earlier build shows the release's sentence of this build as it shows each sentence of a close. `releases.json` and `repositories.json` keep their form, so either build reads what the other wrote. | Read from *Scope*, out item 7; no case |

## User flow

The work changes a flow a user follows, so it owes `user-flow.md`. The user is the person who closes a release of a repository whose setting "Settle a release once its work has merged" is on, and who gave Owlery the release's merge in the dialog "Open a release". Today, once the release's work has merged, Owlery opens the settle's pull request, the person reads and merges it, and Owlery then opens the release's pull request, merges it and tags it. With this work Owlery merges the settle's pull request too, so the person's next act after the last work item merged is publishing the draft release, and the release's row says what each merge waits for until then.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A delegated merge of a pull request that declares no work item**, which the close makes of the release's pull request and of its settle's. In this order: (1) the caller judges the pull request from its view and from git, with no further read of GitHub, and goes on only where the merge is owed on those; (2) the merge takes its turn of the merges into the pull request's base, as `apps/desktop/src/daemon/merge-turns.ts` gives turns, and asks nothing of GitHub before the turn is ready; (3) in the turn it reads every review of the pull request, the method the repository and the base's rules allow, the newest run of each workflow at the head, and whether the head holds the base's tip, and the caller judges those reads, a request for changes first; (4) it reads the pull request's base again with `apps/desktop/src/daemon/base-again.ts`, against the base step 1 judged, as its last read of GitHub; (5) it calls `gh pr merge <the pull request's address> --<method> --match-head-commit <the head step 1 read>`; (6) it ends the turn, whatever came of steps 3 to 5, and reads the pull request again. No call of `gh` stands between step 4 and step 5. Where a step holds, no later step runs and the hold's sentence is the release's. Where step 5 fails, the sentence carries GitHub's words. | Phase 2; GitHub and `gh`; the `gh` stand-ins of the cases, which match the calls by their arguments; the person's run of `frame/questions.md` Q1 |
| H2 | **The settle's commit of a tip, as the merge reads a pull request's head.** The head of the settle's pull request, as GitHub names it, is the settle's commit of the tip where its one parent is the release branch's tip as the read's fetch gave it, and its tree is that tip's tree without the directories the removal removes at that tip, read again at this read. A head with another parent, more parents or another tree is not, and neither is one whose objects the clone cannot read after a fetch of the settle's branch. Owlery merges the settle's pull request only at such a head, and names that head in H1's step 5. This reading stands in the place of an inspection: the check `inspection` judges nothing of a pull request that declares no work item (G8), and without the reading Owlery would merge any commit pushed to a branch of the settle's name. | Phase 2's decision and its cases; the person, who reads why Owlery did not merge (A3); the rule of `docs/aicd.md` item 7 |
| H3 | **When the settle's merge is owed, before H1's turn.** Each of these holds, read in this order, and the first that does not hold gives the sentence: the release's answer reads as Owlery's (G6); the settle's pull request of the tip is open, as #239's H4 finds it, and no other pull request is open into the release's branch; its base is the release's branch; it is no draft; no newest run of a check GitHub lists at its head still runs or failed; the check `inspection` concluded `SUCCESS` there; and its head is the settle's commit of the tip (H2). Where the answer does not read as Owlery's, the sentence is the one of a pull request that waits for the person's merge. A pattern of the repository's setting "Branches you merge" that matches the release's branch does not hold this merge (`frame/questions.md` Q2). | Phase 2's cases; the person, through the release's row; `docs/architecture.md`, whose rule states it |

## Rule changes

- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: Its commit only removes work records that Owlery's settle reader does not keep, which code reads exactly, so an inspection would have no judgment to make of it, and the person merges it.
  to: Its commit only removes work records that Owlery's settle reader does not keep, which code reads exactly, so an inspection would have no judgment to make of it. The person merges it, or Owlery does where the person gave Owlery the release's merge and its tag in the dialog "Open a release", an answer that covers the settle's pull request too (issue #1107). Owlery merges it only where its head is the settle's commit as Owlery's code reads it again, under the conditions [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states, what that commit is among them. That reading stands in the place of an inspection, since the check `inspection` passes a pull request that declares no work item without judging it.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그 커밋은 Owlery의 settle 판독기가 남기지 않는 작업 기록만 지우고, 이는 코드가 정확히 읽으므로 검수가 판단할 것이 없으며, 사람이 머지합니다.
  to: 그 커밋은 Owlery의 settle 판독기가 남기지 않는 작업 기록만 지우고, 이는 코드가 정확히 읽으므로 검수가 판단할 것이 없습니다. 이 PR은 사람이 머지하거나, 사람이 "Open a release" 대화 상자에서 릴리스의 머지와 태그를 Owlery에 맡겼으면 Owlery가 머지합니다. 그 답은 settle의 PR에도 미칩니다(이슈 #1107). Owlery는 그 PR의 head가 Owlery의 코드가 다시 읽은 settle의 커밋일 때에만, [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)가 말하는 조건에서 머지하며, 그 커밋이 무엇인지도 거기서 말합니다. 검사 `inspection`은 작업을 선언하지 않는 PR을 판정하지 않고 통과시키므로 이 읽기가 검수의 자리에 섭니다.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: Its one merge into a branch the person merges is a release's pull request into the default branch,
  to: Its only merges into a branch the person merges are a release's pull request into the default branch and, where the release branch is such a branch, the pull request of that release's settle into it,
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 사람이 머지하는 브랜치로 Owlery가 머지하는 것은 기본 브랜치로 가는 릴리스의 PR 하나뿐입니다.
  to: 사람이 머지하는 브랜치로 Owlery가 머지하는 것은 기본 브랜치로 가는 릴리스의 PR과, 릴리스 브랜치가 그런 브랜치일 때 그 브랜치로 가는 그 릴리스의 settle PR뿐입니다.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: The close of a release does not read the release's pull request's base again before its merge.
  to: The close of a release reads the base again the same way before it merges the release's pull request, and before it merges the pull request of the release's settle.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 릴리스를 닫는 일은 릴리스의 PR을 머지하기 전에 그 base를 다시 읽지 않습니다.
  to: 릴리스를 닫는 일도 릴리스의 PR을 머지하기 전에, 그리고 릴리스의 settle PR을 머지하기 전에 같은 방식으로 base를 다시 읽습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: read as [docs/aicd.md *What holds for every workflow*](aicd.md#what-holds-for-every-workflow) 7 reads a pull request's reviews.
  to: read as [docs/aicd.md *What holds for every workflow*](aicd.md#what-holds-for-every-workflow) 7 reads a pull request's reviews. In that turn, as its last read of GitHub, it reads the pull request's base once more, and it merges nothing where that base is no longer the default branch or that read fails.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 브랜치로 가는 머지들 가운데 제 차례에, 기본 브랜치의 규칙이 허락하는 방식과 `--match-head-commit`으로 머지합니다.
  to: 그 브랜치로 가는 머지들 가운데 제 차례에, 기본 브랜치의 규칙이 허락하는 방식과 `--match-head-commit`으로 머지합니다. 그 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고, 그 base가 기본 브랜치가 아니거나 그 읽기가 실패하면 아무것도 머지하지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The pull request declares no work item, and the person merges it.
  to: The pull request declares no work item. The person merges it, or the daemon does where the person answered in the dialog "Open a release" that Owlery merges the release and tags it. The daemon merges it in its read of the release's close, in its turn of the merges into the release branch, with the method that branch's rules allow and `--match-head-commit`, only once no other pull request is open into the release branch, the pull request is no draft, the newest run of every check and of every workflow at its head has passed, concluded neutral or was skipped, the check `inspection` having concluded `SUCCESS` among them, its head is the settle's commit as the daemon reads it again, a commit whose one parent is the release branch's tip and whose tree is that tip's tree without the directories the removal takes out, no request for changes stands among its reviews, and its base, read once more as the daemon's last read of GitHub, is still the release branch. A pattern of "Branches you merge" that matches the release branch does not hold this merge, since the answer on the release's merge grants it. Where a condition does not hold, the release's row says which, and where the head is not the settle's commit it says that the person merges the pull request.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이 PR은 작업을 선언하지 않고, 사람이 머지합니다.
  to: 이 PR은 작업을 선언하지 않습니다. 사람이 머지하거나, 사람이 "Open a release" 대화 상자에서 Owlery가 릴리스를 머지하고 태그한다고 답했으면 데몬이 머지합니다. 데몬은 릴리스를 닫는 일을 읽을 때, 릴리스 브랜치로 가는 머지들 가운데 제 차례에, 그 브랜치의 규칙이 허락하는 방식과 `--match-head-commit`으로 머지합니다. 릴리스 브랜치로 열린 다른 PR이 없고, 이 PR이 초안이 아니고, 그 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과했거나, 중립으로 끝났거나, GitHub가 건너뛰었고, 그 가운데 검사 `inspection`이 `SUCCESS`로 끝났으며, 그 head가 데몬이 다시 읽은 settle의 커밋, 곧 부모가 릴리스 브랜치의 끝 커밋 하나이고 트리가 그 끝 커밋의 트리에서 삭제가 빼는 폴더를 뺀 것인 커밋이고, 리뷰 가운데 서 있는 변경 요청이 없으며, 데몬이 GitHub에서 하는 마지막 읽기로 한 번 더 읽은 base가 여전히 릴리스 브랜치인 뒤에만 머지합니다. "Branches you merge"의 패턴이 릴리스 브랜치에 맞아도 이 머지를 막지 않습니다. 릴리스의 머지에 대한 답이 이 머지를 허락하기 때문입니다. 조건 하나가 성립하지 않으면 릴리스의 줄이 어느 조건인지 말하고, head가 settle의 커밋이 아니면 그 PR은 사람이 머지한다고 말합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/release-settle.test.ts apps/desktop/test/release-settle-github.test.ts apps/desktop/test/daemon-release-settle.test.ts
  to: check: apps/desktop/test/release-settle.test.ts apps/desktop/test/release-settle-github.test.ts apps/desktop/test/daemon-release-settle.test.ts apps/desktop/test/release-merge.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/release-settle.test.ts apps/desktop/test/release-settle-github.test.ts apps/desktop/test/daemon-release-settle.test.ts
  to: check: apps/desktop/test/release-settle.test.ts apps/desktop/test/release-settle-github.test.ts apps/desktop/test/daemon-release-settle.test.ts apps/desktop/test/release-merge.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/release-close.test.ts apps/desktop/test/release-close-github.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-releases.test.ts
  to: check: apps/desktop/test/release-close.test.ts apps/desktop/test/release-close-github.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/release-merge.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/release-close.test.ts apps/desktop/test/release-close-github.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-releases.test.ts
  to: check: apps/desktop/test/release-close.test.ts apps/desktop/test/release-close-github.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/release-merge.test.ts
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts
  to: apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts apps/desktop/test/release-merge.test.ts apps/desktop/test/daemon-release-settle.test.ts
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts
  to: apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts apps/desktop/test/release-merge.test.ts apps/desktop/test/daemon-release-settle.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: that the person merges that pull request, and that it writes no rule change into the policy documents.
  to: that the person merges that pull request, or Owlery where the person gave Owlery the release's merge, and that it writes no rule change into the policy documents.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 PR은 사람이 머지한다는 것, 그리고 규칙 변경을 정책 문서에 쓰지 않는다는 것을 말합니다.
  to: 그 PR은 사람이 머지하거나 사람이 릴리스의 머지를 Owlery에 맡겼으면 Owlery가 머지한다는 것, 그리고 규칙 변경을 정책 문서에 쓰지 않는다는 것을 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: a sentence says that Owlery never merges into the default branch, named where the daemon read it, nor into a branch the patterns match, how a pattern is written
  to: a sentence says that Owlery merges no work item's pull request into the default branch, named where the daemon read it, nor into a branch the patterns match, and only a release's pull request and its settle's where the person gave Owlery the release's merge, how a pattern is written
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: Owlery가 머지하는 곳은 기본 브랜치가 아니고 패턴에 맞지 않는 브랜치뿐이라는 것과
  to: Owlery는 작업의 PR을 기본 브랜치에도 패턴에 맞는 브랜치에도 머지하지 않고, 사람이 릴리스의 머지를 Owlery에 맡겼으면 그런 브랜치로 릴리스의 PR과 그 settle의 PR만 머지한다는 것과

## Removes

- nothing
  why: the work adds a merge and a read before a merge. The sentences it rewrites are operations of `## Rule changes` and *Scope* items 2, 5 and 6. No case is removed, moved or narrowed: in `apps/desktop/test/daemon-release-settle.test.ts` as read at the commit of *Grounding*, each case whose settle's pull request waits for a merge uses a release whose merge the person holds, which A2 keeps, and the one release whose merge Owlery holds there has a settle that removes nothing and opens no pull request.

Framed 2026-12-20 by framer, before the build.
