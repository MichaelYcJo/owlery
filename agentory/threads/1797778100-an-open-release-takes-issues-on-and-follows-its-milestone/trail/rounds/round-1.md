# Review round 1: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

```aicd
target: 9e72c5b32 against origin/release/next
```

The round read `origin/release/next...9e72c5b32`: the branch's own commits, and the resolution of the merge `f80a3bfe4`, which `git show --ignore-submodules=none f80a3bfe4` prints. It held this work item's diff and records against the tree as merged, #1250's `releaseOrderSays` and `Milestone.description` and #684's paragraph among it, as `skills/code-review/merge-round.md` states. It is the first round, so it carried no fact from an earlier round.

## Findings

### 1. The dialog "Open a release" drops the plan of the typed version and asks it again each time the daemon's reading of an open release's milestone changes

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/release-dialog.ts:87-91`, `apps/desktop/src/renderer/view/release.ts`, `apps/desktop/test/view-release.test.ts:221`
evidence: read `apps/desktop/src/renderer/release-dialog.ts:86-91`, `apps/desktop/src/daemon/daemon-release-milestones.ts:205`, `apps/desktop/src/daemon/daemon-release-milestones.ts:211-212`, `apps/desktop/src/daemon/daemon-releases.ts:143-146`, `apps/desktop/src/shared/protocol-release.ts:135`
```

Why it matters: `showRelease` tells a release that appeared or moved by comparing `JSON.stringify(held.releases)` with the text of its last draw, and where the two differ it drops the plan it holds and asks the daemon for it again (`release-dialog.ts:86-91`). That comparison stood before this work, in code the diff does not touch. The diff adds `milestoneIssues` and `milestoneFailure` to each `ListedRelease` (`protocol-release.ts:135`, `daemon-releases.ts:143-146`). `milestoneIssues.readAt` takes the daemon's clock at every read that succeeds (`daemon-release-milestones.ts:205`), and the follow keeps that time even where the read sends no lists (`daemon-release-milestones.ts:211-212`). The next lists the window gets for any cause then carry another text. So while a person has typed a version in the dialog, each read of an open release's milestone (each hello, each `readLists`, every five minutes, and at the end of each opening and each take-on) drops the plan of that version. The plan's line goes back to its wait, and the daemon runs the plan's `ls-remote` and its read of every milestone through `gh` again. A row's "Continue with this setup" turns back into "Continue" until the plan comes back, so a press in that interval asks the plan where the person meant to continue. A read changes no release the person opens, so none of this is owed. The fix compares the releases without the two fields of H1. It leaves the comment at `release-dialog.ts:86` and the `releases` field of `ReleaseDialog` (`view/release.ts:60`) true as they stand. No case holds the comparison: the built-app case reads the same answer of the stand-in at every read and asks no plan after the release is open.

```ts
// apps/desktop/src/renderer/view/release.ts
/** The releases as the dialog compares them to tell a release that appeared or moved since its last draw: each as the daemon keeps it with its repository's folder, without what the daemon read of its milestone (#1238, H1), which changes at each read and moves no release. */
export function releasesDrawn(releases: readonly ListedRelease[]): string {
  return JSON.stringify(releases.map(({ milestoneIssues: _read, milestoneFailure: _failed, ...release }) => release));
}

// apps/desktop/src/renderer/release-dialog.ts, in showRelease, in place of `JSON.stringify(held.releases)`
  const releases = releasesDrawn(held.releases);

// apps/desktop/test/view-release.test.ts, under "an open release's issues (#1238)": two lists that differ only in the reading give one text, and a release that moved gives another.
it("compares the releases without what the daemon read of a milestone, so a read drops no plan, and a release that moved still does", () => {
  const later = release(1, { state: "open", milestoneIssues: { ...reading, readAt: 5 }, milestoneFailure: "no" });
  expect(releasesDrawn([later])).toBe(releasesDrawn([open]));
  expect(releasesDrawn([release(1, { state: "closing", milestoneIssues: reading })])).not.toBe(releasesDrawn([open]));
});
```

```aicd
verdict: fixed 1ceb6df02
answer: The comparison in `apps/desktop/src/renderer/release-dialog.ts#showRelease` that tells a release that appeared or moved now reads each listed release without `milestoneIssues` and `milestoneFailure`, so a read of a milestone, one that succeeded or one that failed, drops no plan; the comment above it says so, and the comment of `ReleaseDialog` in `apps/desktop/src/renderer/view/release.ts` says its `releases` field is that text. The paste-ready fix's `releasesDrawn` was not built: it is a function that neither `frame/design.md` *Scope* nor its *Data & interfaces* nor phase 3's row of `frame/plan.md` names, which `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* stops, so the fix is written into the body of `showRelease`, which adds no unit, and its case is a built-app case in place of a `logic` one. The case "keeps the plan of the version typed when a read of the open release's milestone fails, and when one reads another issue, since a read moves no release (round 1's finding 1)" of `apps/desktop/test/release-dialog.test.ts` types 0.9.0, presses the refresh once with the stand-in's read of the milestone failing and once with #11 added to the milestone, and reads the plan's line in the evaluation that sees each change of the row; commit d2b952150 adds it to the file's header. Seen red with `agentic mutate` over the fix's line, 3 mutants, 3 red, 0 survived: the old `JSON.stringify(held.releases)` and the comparison that keeps `milestoneFailure` each failed at the case's line 221, the failed read, and the comparison that keeps `milestoneIssues` at its line 224, the read of #11, each reading "Asking what the release takes…" where the plan stood. What the replaced comparison handled: a release that appeared and a release whose kept fields moved, both kept and held by the case "lists the milestone and its issues, plans the version, and opens the release at the press…" of the same file, which passed against the old comparison in that run; a release removed and a change of a release's `repo` alone, kept by the same text of the rest of each release, which no case holds apart and for which none was written, since no act of the daemon removes a release from `releases.json` and `repo` changes only with the repository's removal, which closes the dialog; a change of what the daemon read of the milestone or of its read's failure, dropped, which is the defect.
location: `apps/desktop/test/release-dialog.test.ts`
```

### 2. A work item of the release whose folder the archive removed does not count, so its issue is offered and handed over again

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-releases.ts:442-452`, `apps/desktop/src/daemon/daemon-record.ts:186-205`, `apps/desktop/test/daemon-releases.test.ts:442`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/changelog.md:7`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md:14`
evidence: read `apps/desktop/src/daemon/daemon-releases.ts:442-452`, `apps/desktop/src/daemon/decision-record.ts:69-73`, `apps/desktop/src/daemon/daemon-archive.ts:1-3`, `apps/desktop/src/daemon/worktree-archive.ts:343-346`, `apps/desktop/src/daemon/daemon-record.ts:186-205`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/trail/phases/phase-2.md:24`
```

Why it matters: T3 promises that the press counts an archived work item of the release, and S2 that the row offers no "Hand over" for its issue. The press reads the release's work items through `workItemsOf`, which reads each work item's `issue.md` from its folder (`daemon-releases.ts:446-448`, `decision-record.ts:69-73`). An archive that removes the work item's folder takes `issue.md` away with it (`daemon-archive.ts:1-3`, `worktree-archive.ts:343-346`), so that work item counts for nothing. The window reads each work item's `issue` from the same file (`daemon-record.ts:198-205`), so at the latest once the daemon starts again its row too says "with no work item of the release" and offers "Hand over". A press then makes a second work item of the issue, beside the one the archive keeps and can restore. Phase 2's record states this outcome (`phase-2.md:24`). Yet `gaps.md:14` says T3's archived work item is held by reading `RepositoryStore.workItems`, and `changelog.md:7` tells the release's reader "the archived ones counted". No case archives a work item before a press or before the row is drawn. The fix is the press's and the row's, or the frame's narrowing, and it owes the class: every reader of a release's work items by their `issue.md`, the opening's continue at `daemon-releases.ts:427-429` among them, which reads the same map.

```text
Either count an archived work item whose folder is gone by the issue its archive keeps:
- daemon-releases.ts#workItemsOf: where the work item reads archived and its folder holds no work item's directory, read the issue from the archive's store of that work item. The archive keeps the work's files in its store (worktree-archive.ts); the read of one kept file of a store by its work item is NAME NOT IN TREE until the fix pass finds or writes it.
- daemon-record.ts#readRecord: the same read, so the lists carry the archived work item's issue after the daemon starts again and the row offers no "Hand over" for it.
- a daemon case under "issues an open release takes on (#1238)" in apps/desktop/test/daemon-releases.test.ts that archives a work item of the release with its folder removed and reads the press of its issue refused with T2's sentence.
Or, where the frame keeps T3 and S2 to archives that keep their folder: a correction row of frame/plan.md *Judgments of the run* that says so, and changelog.md and gaps.md corrected to say that an archive which removed its folder is not counted.
```

```aicd
verdict: fixed 07c19bd8d
answer: The archive's store keeps no issue number, so the code stands as it was. The manifest of `apps/desktop/src/daemon/worktree-archive.ts#Manifest` names the work item's id, the repository's folder and the worktree's branch and commit, and the store keeps `issue.md` among its files only where the file was not committed, while `apps/desktop/src/daemon/stages-before-build.ts#recordIssue` commits it when the work item is made. The press (`daemon-releases.ts#workItemsOf`), the opening's continue that reads the same map, and the window's lists (`daemon-record.ts#readRecord`) each read the issue from `issue.md` in the work item's folder, so a work item whose folder the archive removed is counted by none of them. `gaps.md` `## Not done` and `changelog.md` now say what the code does: an archived work item counts where the archive kept its folder, and one whose folder the archive removed does not, so the row offers its issue again and a press hands it over a second time. T3 and S2 of `frame/design.md` still say an archived work item counts; their narrowing to one whose folder stands is the orchestrator's correction row of `frame/plan.md` *Judgments of the run*, the second route of the paste-ready fix. Where the orchestrator would rather count it, the issue stands at the work item's branch, which `apps/desktop/src/daemon/daemon-prerequisites.ts#issueOf` reads through the clone's git for a work item whose folder is gone; that read is asynchronous, `workItemsOf` and `readRecord` are not, and sharing it is a unit the frame does not name.
```

### 3. The architecture document sends the pick of issues from other milestones to issue #1238, which this pull request finishes, where issue #1690 holds it

```aicd
severity: should
kind: acted-on record
location: `docs/architecture.md:546`, `docs/architecture.ko.md:546`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/design.md:116`, `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/design.md:121`
evidence: executed `git grep -n -F 'later part of issue #1238' 9e72c5b32 -- .`, `git grep -n -F '#1238의 나중 부분' 9e72c5b32 -- .`, `gh issue view 1690`; read `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/plan.md` *Judgments of the run*
```

Why it matters: the paragraph this work adds to `docs/architecture.md` *Code runs the order, the orchestrator judges* says that "the window's pick of issues from other milestones, with their move into the release's, is a later part of issue #1238", and its Korean edition says the same. The judgment row of 2026-12-21 put Q1 at its default and filed that part as issue #1690, whose body says it was cut from #1238. Q3 left the fourth item to #1672, so this pull request is what remains of #1238. A reader of the policy document, an agent or a person looking for where the pick is built, goes to an issue that holds none of it. The settle copies the frame's `to` lines into the documents (`## Rule changes`), so the frame's two `to` lines carry the same sentence. The two searches printed the two documents and the two `to` lines. A search on the words is a sample (contract rules 12 and 19), and no other statement in other words was found in `apps/`, `docs/` or the work item's records read whole.

```text
docs/architecture.md:546 and frame/design.md:116 (the English `to`):
  ...; the window's pick of issues from other milestones, with their move into the release's, is issue #1690. No timer writes to GitHub.
docs/architecture.ko.md:546 and frame/design.md:121 (the Korean `to`):
  ... 다른 마일스톤의 이슈를 창에서 골라 릴리스의 마일스톤으로 옮기는 일은 이슈 #1690입니다. 어떤 타이머도 GitHub에 쓰지 않습니다.
```

```aicd
verdict: fixed bec97c6eb
answer: In `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the paragraph opening **While a window is connected the daemon reads the issues of each open release's milestone** and its Korean twin: the clause of the pick of issues from other milestones now ends "is issue #1690." and "이슈 #1690입니다.", and nothing else of either document changed. The frame's two `to` lines of `frame/design.md` *Rule changes* still carry the old words, and the orchestrator rewrites them. The evidence's two searches, run again at d2b952150 as `git grep -n -F 'later part of issue #1238' -- .` and `git grep -n -F '#1238의 나중 부분' -- .`, print `frame/design.md:116` and `:121`, the two `to` lines, and this round record's own lines that quote them, and neither document. `node scripts/documents-check.mjs` passed: 8 documents, each with its Korean twin.
```

## Confirmations

What matched: whether the change does what the issue asks. The issue's second item (the read on a timer with one call while a client is connected, and the release's open and closed issues in the window) and third item (an issue of the milestone with no work item named, with the control that hands it over) are built in `apps/desktop/src/daemon/daemon-release-milestones.ts`, `apps/desktop/src/daemon/daemon-releases.ts:283-335` and `apps/desktop/src/renderer/release-dialog.ts`. The first item's line and hand-over are built for an issue the milestone holds, and its pick and move stand in #1690, the fourth item in #1672, as the owner's comment on #1238 and the judgment rows of `frame/plan.md` say; read, and `gh issue view 1238`, `gh issue view 1690` executed.

What matched: whether what worked before still works. The opening keeps its `again` words through the defaults of `issueMilestone` and `describeMilestone` (`apps/desktop/src/daemon/milestones.ts:158`, `:173`), the presses' turn keeps the opening's sentence as its default (`daemon-releases.ts:455-456`), and a daemon whose options do not turn the follow on starts no call; read. Finding 1 is the one place where the window's earlier behaviour changed.

What matched: the merge's point that the take-on keeps its issues (`daemon-releases.ts:325`) only after `handOverFrom` returned, so a frame stage might build #1250's paragraph without the issue. It does not at the target. `handOverFrom` queues each chain's start behind its own job in the queue of changes (`daemon-creation.ts:476-489`, `daemon-chain-start.ts:317-330`). The frame stage reads the release only after git has answered `workItemsBeside` (`daemon-chain-run.ts:521`). `takeOn` runs in the same turn of the event loop that `handOverFrom`'s promise resolves in, with no wait between. H6 places the keep after the hand-over and names #1250's reader. The probe in `## Probes` ran a take-on of #9 with the fake adapter and read the framer's prompt holding "The release's issues, in the release's order: #7, #8, #9."; executed. No case of the tree holds that prompt for a taken-on work item, and the order holds by the event loop and not by a wait the code names. That is a gap of no fact the frame states (H6 names the reader and no prompt): `apps/desktop/test/daemon-releases.test.ts:442`.

What matched: whether the tests protect the change, with the seams the diff touches listed from the diff and each break read in the phase records as a claim. The seams are: the hello's and `readLists`'s call of `look` (`daemon-clients.ts:244`), the daemon's close of the follow (`daemon.ts:387`), the two wirings in `daemon-wiring-work-items.ts:139-140`, the call of `readMilestoneNow` at an opening's end and at a take-on's end, the lists' fields in `listed`, the handler table's `takeOnIssues`, the take-on's calls of `milestones.ts`, of the store and of `handOverFrom`, the window's entry of `done` in `renderer.ts:620`, the dialog's ask of the plan, and the switch in `main.ts`. Each break was run in `trail/phases/phase-1.md`, `phase-2.md` and `phase-3.md`, with the commands named there, against the tests of both sides. The switch in `main.ts` is held by the built-app case's wait for four lines of the row (`apps/desktop/test/release-dialog.test.ts`), since the built app's daemon is the bundle of `src/daemon/main.ts` (`apps/desktop/build.mjs:88`); read. The round re-ran no break: each claim's replaced text is the seam and its command runs the modules on both sides. Two branches of units the diff adds hold no case, which the round names as gaps and no finding: the dialog's keep of a refused plan of the setup (`release-dialog.ts:360-364`, whose break would leave the row asking with every "Hand over" held), and the reset of `setupRequest` and `handing` when the dialog opens on a repository (`release-dialog.ts:269-270`).

One subject: `apps/desktop/src/renderer/index.html` the window's one page, its markup and its styles, grows by the four rules of an open release's lines in the dialog "Open a release" and the dialog's comment, which belong to that page.

One subject: `apps/desktop/src/renderer/renderer.ts` the window's entry that hands each message of the daemon to the module that owns it grows by the one entry that hands `done` to `release-dialog.ts#takeHandOverDone`, as *Scope* item 6 allows.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `paired` `daemon-drafts.test.ts:437` / `daemon-release-milestones.test.ts:234`: each pins the default interval of its own subject, fifteen minutes and five, two constants of two modules, so the case stands.
- `paired` `daemon-drafts.test.ts:395` / `daemon-release-milestones.test.ts:243`: each pins the close of its own subject's reads, and the milestones' case pins that nothing of the ended read is held, so the case stands.
- `paired` `daemon-releases.test.ts:520` / `release-take-on.test.ts:37`: the logic case pins the sentences of `takeOnRefusal`; the daemon case pins that the press answers them as an `error` through the presses' turn and that the read at the press's end is asked for a release that reads `open` alone, which phase 2's mutant `release !== undefined` failed, so the case stands.
- `unasserted` `daemon-releases.test.ts:598`: each `until` throws at its bound, so the case fails where the read at a take-on's end is not asked, and phase 2's record shows it red with that call removed, so the case stands.

## Nits

| What differs | Location |
|---|---|
| H5 says the description a press writes is the text without its end's white space, then a blank line and each line. For an empty description the build writes the lines alone, with no blank line before the first (`apps/desktop/src/daemon/release-take-on.ts:77-82`), as the opening's paragraph does. A person reading the milestone sees the same text. | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/design.md` *Data & interfaces* |
| The row of #1250 says that this work "changes no reader of the list". The keep of H6 adds each taken-on issue to the list that #1250's paragraph hands a framer, which the round's probe read in the prompt. That work item has merged, so the row orders nothing now. | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' check over the target, which the build labels for the broad run; the round ran none of them (contract rule 2) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/gaps.md` *Not verified* | the orchestrator, by its broad run `node scripts/gate.mjs` |
| The read and the press against GitHub itself from the built app (the issue's second and third items) | `agentory/threads/1797778100-an-open-release-takes-issues-on-and-follows-its-milestone/frame/questions.md` Q2 | the owner, in the run of #1239 |

## Probes

`<scratch>` is this round's scratch directory, which holds a `git clone --no-local` of the worktree at `9e72c5b32` with the worktree's two `node_modules` directories copied in.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_takeon_frame.test.ts`, in `<scratch>/clone/apps/desktop`: a daemon on the fake adapter opens release 0.8.0 from #7 and #8, a `takeOnIssues` hands #9 over, and the case reads the framer's prompt of #9's work item | 1 passed; the prompt held "The release's issues, in the release's order: #7, #8, #9." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, in `<root>` | named `apps/desktop/src/renderer/index.html` (2063 lines, 2059 at the merge base) and `apps/desktop/src/renderer/renderer.ts` (944, 942); exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, in `<root>` | three `paired` lines and one `unasserted` line, as `## Confirmations` judges them; exit 0 |
| `git grep -n -F 'later part of issue #1238' 9e72c5b32 -- .` and `git grep -n -F '#1238의 나중 부분' 9e72c5b32 -- .`, in `<root>` | `docs/architecture.md:546`, `docs/architecture.ko.md:546` and the work item's `frame/design.md:116` and `:121` |
