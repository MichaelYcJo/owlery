# Review round 1: 1797364917-daemon-closes-a-release

```iadd
target: fe415c7fd against origin/release/v0.9.0
```

This is the first round, so no fact is carried from an earlier one. Every verdict below was reached at the target. Stage 1 read issue #1107 through `gh issue view`, `routing.md` and the diff against the merge base `3ed0c3483`, with the code the diff calls. Stage 2 then read the correction row of `frame/plan.md` *Judgments of the run*, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and both phase records. No `changelog.md` stands in the work item's directory. `agentory/parity.json` is not declared. In the commands below, `<clone>` is a clone of the branch at the target in the round's scratch directory, with the worktree's dependency folders copied in. `<root>` is the branch's worktree.

## Findings

### 1. The daemon closes a release on an answer whose words say it closes none, and the window calls a closing or closed release a later build's

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/view/release.ts:189-196`, `apps/desktop/src/renderer/view/release.ts:92-93`, `apps/desktop/test/view-release.test.ts:96`, `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:57`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/src/renderer/view/release.ts:189-196`, `apps/desktop/src/daemon/daemon-release-close.ts:246-251`, `apps/desktop/test/view-release.test.ts:113`
```

Why it matters: *Scope* item 7 and acceptance row A14 belong to phase 3, and phase 3's Status cell at `frame/plan.md:57` is empty. The target holds none of its work. That leaves two defects in this tree.

First, the dialog "Open a release" still offers the option `Owlery merges it into <branch> and tags it: Owlery records this answer, and closes no release yet` (`view/release.ts:195`). The press keeps that label as the answer's `words` (`view-release.test.ts:113`). At this target `daemon-release-close.ts:246` reads `releaseMerge.by === "owlery"` and merges the release's pull request into the default branch and pushes the tag. So a person who opens a release from this build is told that Owlery closes no release, and Owlery then merges into `main`. `docs/iadd.md` *What holds for every workflow* item 7 lets Owlery merge into a branch the person merges only on the person's own answer, and these words withheld the close.

Second, `releaseRows` gives every state other than `open` and `opening` the sentence of a later build (`view/release.ts:93`). The probe printed `Release 0.9.0, on release/v0.9.0: kept by a later build of Owlery as closing, so this window offers nothing for it.`, and the same for `closed`. This build itself gave both states. The window shows no `close.says` anywhere, so a close that waits, and the merge held by A5's `inspection` condition among them, tells the person nothing.

Phase 1 changed the view's case from `closing` to `paused` (`trail/phases/phase-1.md` *Departures from the frame*), so no case pins the wrong sentence and none fails on it. The spawn prompt of this round calls the work two phases. The plan lists three, and no correction row drops the third. Phase 3 is the fix. Until it is built, no merge of this branch is safe.

```text
Build phase 3 as frame/plan.md:57 states it: Scope item 7 and A14, with the cases of
apps/desktop/test/view-release.test.ts and the screenshot run its Verified by cell names.
- view/release.ts#releaseRows: a release that reads `closing` or `closed` gets its own
  sentence (its pull request and close.says; its tag and merge commit), and an `open`
  release whose close.says stands shows it.
- view/release.ts#mergerOptions and the comment above it: the option `owlery` no longer
  says "closes no release yet"; it says that Owlery merges the release and tags it in its close.
- view-release.test.ts:96 and :113 pin the new words, and a case pins the rows of
  `closing` and `closed` with this build's sentences.
```

```iadd
verdict: fixed 27b544c4e
answer: Phase 3 was built from `817ea5299` to `27b544c4e` and closed at `0bdb6986d` (`trail/phases/phase-3.md`). `view/release.ts#releaseRows` says of an open release its close's sentence, of a closing one `closing through its pull request #<number>.` and the close's sentence, and of a closed one its tag and the merge commit's first seven characters; no state this build gives reads as a later build's. The option `owlery` reads `releaseMergeWords("owlery", <branch>)`, which says Owlery merges and tags the release when it closes, and the comment above the answers no longer says Owlery closes no release. The view case of `closing` stands again, in *says of an open release its close's sentence where one stands, of a closing one its pull request ...* of `test/view-release.test.ts`, beside the case of `paused`, which still holds a state a later build kept. The fix also touched the paths of this block's `location:` line beyond the finding's: the words' one source in `protocol-release.ts`, the drawing of the rows in `release-dialog.ts` and `index.html`, the built-app case, the screenshot run's scene and view, and the sentences of `docs/architecture.md` and its Korean edition that state what the dialog lists. Seen red: `agentic red --from e9718b32c --tests "node scripts/test-in-electron.mjs test/view-release.test.ts" src/renderer/view/release.ts src/shared/protocol-release.ts` ended `agentic red: red`, and the mutants of `view/release.ts` (10 of 10 red) and of `protocol-release.ts` (4 of 4 red) stand in the phase record. The screenshot run at `4ac214d82` drew the closed, closing and open release of its scene, and the shots stand in `screenshots/`.
location: `apps/desktop/src/renderer/view/release.ts`, `apps/desktop/src/renderer/release-dialog.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/test/view-release.test.ts`, `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-release.ts`, `apps/desktop/test/screenshots-app.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. A stray or escaped backtick hides a closing keyword in a later paragraph, so the release's pull request leaves that issue open

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/release-close.ts:95-106`, `apps/desktop/test/release-close.test.ts:61-71`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`
```

Why it matters: H3 has the body carry `Closes #<number>` for each issue that a merged description names after a closing keyword "as GitHub's documentation gives them". GitHub parses a code span inside one block. A backtick with no closing run in its own paragraph is a literal character, and so is one after a backslash. `outsideCode` pairs backticks across the whole text with the regular expression of `release-close.ts:105`. That match crosses blank lines, and it takes an escaped backtick as an opener. The probe ran two descriptions through `closingIssues`, each written as the test snippet below writes it. The first holds a paragraph with one lone backtick, then a paragraph `Closes #5`, then a paragraph with a code span. It gave `[]`, though GitHub closes #5. The second holds a paragraph with a backslash-escaped backtick, then a paragraph `Fixes #6` followed by a code span. It gave `[]`, though GitHub closes #6. Each such issue stays open after the release merges into `main`. Phase 2's fix of `closingIssues` at `5c5665989` brought this in. Row 13 of `frame/plan.md` accepted a failure toward closing too much, and nothing accepted this failure toward closing too little.

The fix scopes each span to its block. A line left by a fence is a blank line, so it ends a block too. The fix keeps what the replaced regex handles: spans of any length, a closing run of the same length, a span over several lines of one paragraph, and the space left in place of a span. It adds the escaped opener.

```ts
export function outsideCode(description: string): string {
  const kept: string[] = [];
  let fence: string | null = null;
  for (const line of description.split("\n")) {
    const run = /^ {0,3}(`{3,}|~{3,})/u.exec(line)?.[1];
    if (fence === null) {
      kept.push(run === undefined ? line : " ");
      if (run !== undefined) fence = run;
    } else if (run !== undefined && run[0] === fence[0] && run.length >= fence.length && line.trim() === run) fence = null;
  }
  // A code span never crosses a blank line, since GitHub reads spans inside one block, and a backtick after a backslash opens none.
  return kept
    .join("\n")
    .split(/\n[ \t]*\n/u)
    .map((block) => block.replace(/(?<![`\\])(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/gu, " "))
    .join("\n\n");
}
```

```ts
// release-close.test.ts, in "reads no keyword inside a code span or a fenced code block ...":
expect(closingIssues("Press the ` key to open it.\n\nCloses #5\n\nThe `config` file.", "owner/project")).toEqual([5]);
expect(closingIssues("A literal \\` mark.\n\nFixes #6 and the `x` path.", "owner/project")).toEqual([6]);
```

The doc comment of `outsideCode` at `release-close.ts:87-94` says that a span runs "from a run of backticks to the next run of the same length". The fix pass rewrites it to say the span stays within one block and does not open at an escaped backtick.

```iadd
verdict: fixed c62b15c90
answer: `outsideCode` replaces a mechanism, the regular expression that paired backticks across the whole description, so the pass listed what those lines handle, read from them: (1) a span of one backtick, held by the assertion of #73 in *reads no keyword inside a code span or a fenced code block*; (2) a span of a longer run holding a shorter one, held by the assertion of #74 there; (3) a closing run of the same length and not part of a longer run, held by the assertion of #88; (4) the space left in place of a span, held by the assertion of #81 there; (5) a span over several lines of one paragraph, held by the assertion of #89 added to that case, green before the change and shown red by breaking the old lines' handling of it alone (`agentic mutate` of `release-close.ts` before the change, with the span's pattern read on one line alone, under `-t "reads no keyword inside a code span"`, printed `red: the cases failed against the mutation`); (6) a backtick with no later run of its length, read as a mark of the text, kept, and held by the new case below; (7) the newlines between paragraphs, which keep a keyword and its reference on two sides of a paragraph's end apart, held by the assertion of #90 added to the same case, green before the change. Dropped: the pairing of a backtick with a run in a later paragraph, the defect, and a backtick after a backslash taken as an opener. The fix scopes each span to its paragraph, which a blank line or a line a fence left ends, and opens no span at a backtick after a backslash; the doc comment of `outsideCode` says so. The new case *reads a keyword after a backtick that opens no code span ...* of `test/release-close.test.ts` holds the finding's two descriptions, an escaped backtick inside the paragraph it would hide a keyword in, and a backtick before a fence with a span after it. Seen red: `agentic red --from a686f2e94 --tests "node scripts/test-in-electron.mjs test/release-close.test.ts" src/daemon/release-close.ts` ended `agentic red: red`. Mutation of the fix: the split taken out and the paragraph split at a blank line alone were red; the backslash's guard taken out and the paragraphs joined by a space survived the first batch, since the finding's escaped backtick stood alone in its paragraph and no case held the join. `c62b15c90` added the assertions of #8, an escaped backtick in the paragraph of the keyword, and of #90, and the batch run again ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`.
```

### 3. The policy documents give the release merge's conditions without the check `inspection`, so a repository without Owlery's check gets no merge that any document explains

```iadd
severity: should
kind: acted-on record
location: `docs/architecture.md:492`, `docs/architecture.ko.md:492`, `docs/iadd.md:244`, `docs/iadd.ko.md:244`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:114`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:129`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:143`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:153`
evidence: read `apps/desktop/src/daemon/release-close.ts:194`, `docs/architecture.md:492`, `docs/iadd.md:244`; executed `git grep -n -F "of every workflow at the pull request's own head has passed" -- docs agentory/threads/1797364917-daemon-closes-a-release` and `git grep -n -F "모든 워크플로의 가장 새 실행이 통과" -- docs agentory/threads/1797364917-daemon-closes-a-release`
```

Why it matters: `closeMergeOwed` holds the merge unless the newest run of the check `inspection` concluded `SUCCESS` (`release-close.ts:194`). A5 states that condition. The four policy sentences that state the release merge's conditions leave it out. These are the added paragraph of `docs/architecture.md:492`, the added sentence of `docs/iadd.md:244`, and their Korean editions. Each says only that the newest run of every check and of every workflow at the head has passed. On a repository whose workflows post no `inspection`, every check can pass and Owlery still never merges. A person who gave Owlery the merge there waits for good. The window shows no reason at this target (finding 1). The docs promise the merge.

The sentences come from the `to` lines of `## Rule changes` at `frame/design.md:114`, `:129`, `:143` and `:153`, so the fix reaches those lines as well. The two `git grep` runs printed `docs/architecture.md:492`, `docs/iadd.md:244`, `docs/architecture.ko.md:492`, `docs/iadd.ko.md:244` and the four frame lines. A search on these words is a sample, and a statement of this fact in other words escapes it. In each of the eight places, the fix adds the condition after "has passed" (Korean: after "통과했으며" or "통과하고"):

```text
docs/architecture.md:492 and frame/design.md:143:
  ... only once the newest run of every check and of every workflow at the pull request's own head has passed, the check `inspection` having concluded `SUCCESS` among them, and that head holds the default branch's tip and reads settled. A repository whose workflows post no check `inspection` gets no merge from the close, and the close's sentence says so.
docs/iadd.md:244 and frame/design.md:114:
  ... and the newest run of every check and of every workflow at the pull request's own head has passed, the check `inspection` having concluded `SUCCESS` among them, with that head holding the default branch's tip.
docs/architecture.ko.md:492 and frame/design.md:153:
  ... PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과하고, 그 가운데 검사 `inspection`이 `SUCCESS`로 끝났으며, 그 head가 ... 검사 `inspection`을 올리지 않는 저장소에서는 닫는 일이 머지하지 않고, 그 문장이 그렇게 말합니다.
docs/iadd.ko.md:244 and frame/design.md:129:
  ... PR 자신의 head에서 모든 검사와 모든 워크플로의 가장 새 실행이 통과했으며, 그 가운데 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head가 기본 브랜치의 끝 커밋을 품은 뒤에만 합니다.
```

```iadd
verdict: fixed 38120b94a
answer: `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **Once every work item of a release that is not archived has merged**, now states the check `inspection` concluded `SUCCESS` among the merge's conditions and that a repository whose workflows post no `inspection` gets no merge from the close, and that the close's sentence says so; `docs/architecture.ko.md` says the same. Following finding 7, item 7 of `docs/iadd.md` and its Korean edition no longer state the conditions and link to that paragraph, so the condition stands in one place in each language. The window says it through the words of Owlery's answer (`protocol-release.ts#releaseMergeWords`, "once every check of its pull request has passed, Owlery's inspection among them") and through `release-close.ts#closeMergeOwed`'s sentence, which `view/release.ts` now shows. The evidence's commands run again at `58b161f5a`: `git grep -n -F "of every workflow at the pull request's own head has passed" -- docs agentory/threads/1797364917-daemon-closes-a-release` prints `docs/architecture.md:492`, which now states the condition; `frame/design.md:114` and `:143`, the `to` lines the orchestrator rewrites from the hand-back; and `trail/rounds/round-1.md`, this record. `git grep -n -F "모든 워크플로의 가장 새 실행이 통과" -- docs agentory/threads/1797364917-daemon-closes-a-release` prints `docs/architecture.ko.md:492`, which states the condition, and `frame/design.md:129` and `:153`, which the orchestrator rewrites. The rule's `check:` line stands; `node scripts/documents-check.mjs` passed at the fix pass's last commit.
```

### 4. Owlery merges the release into the default branch with work of the release unmerged, where that work arrived after the close opened its pull request

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-close.ts:241-254`, `apps/desktop/src/daemon/daemon-release-close.ts:284-300`, `apps/desktop/test/daemon-release-close.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-release-close.ts:185-194`, `apps/desktop/src/daemon/daemon-release-close.ts:284-300`, `apps/desktop/src/daemon/release-close.ts:186-201`, `docs/iadd.md:244`
```

Why it matters: `docs/iadd.md:244` sets Owlery's one merge into the default branch "only once every work item of the release that is not archived has merged". The code reads the work items, and the pull requests open into the release branch, only in `openClose`. That method runs while the release reads `open` (`daemon-release-close.ts:193`). Once the release reads `closing`, `followClose` and `merge` read `closeMergeOwed`, which takes the base, draft, checks, `inspection`, settle at the head, method, base tip and runs. It takes no work item and no open pull request. Take a work item made on the release branch after the close opened its pull request. Its pull request may open while the release pull request's checks run. Owlery then merges the release into `main` and tags it, and the work item merges later into a branch the release has left. Under the delegation of each work item's merge, #918 then merges it into that branch with no person's act. A work item that has not merged has no directory at the release branch's head, so the settle reading at the head does not catch it.

```ts
// daemon-release-close.ts: one read of whether the close is owed, taken by openClose and again before a merge.
// Imports gain `type CloseOwed` from "./release-close".
  /** Whether the release's close is owed as the store, GitHub and the release branch's tip read now (`release-close.ts#closeOwed`), with the pull requests into the branch it read. */
  private async owedNow(release: Release, { folder, cli, git }: Reach): Promise<{ owed: CloseOwed; pulls: Awaited<ReturnType<typeof readPullRequestsInto>> }> {
    const tip = await fetchTip(git, release.remote, release.branch);
    const pulls = await readPullRequestsInto(cli, release.branch);
    const workItems: CloseWorkItem[] = this.workItemsOf(release).map(({ item }) => {
      const directory = workItemDirectory(item.worktree, item.branch);
      const text = directory === null ? null : repositoryFileText(join(directory, ISSUE_FILE));
      const pullRequest = item.pullRequest === null ? null : { number: item.pullRequest.number, state: item.pullRequest.state };
      return { issue: text === null ? null : (readIssueRecord(text)?.number ?? null), branch: item.branch, archived: item.archivedAt !== null, pullRequest };
    });
    return { owed: closeOwed({ branch: release.branch, workItems, openPullRequests: pulls.open, unsettled: readSettledAt(folder, tip).unsettled }), pulls };
  }

// openClose begins:
    const { owed, pulls } = await this.owedNow(release, reach);
    if (!owed.owed) {
      this.keep(release.id, { says: owed.says });
      return null;
    }

// merge begins, in place of its own fetchTip, before the first closeMergeOwed:
    const now = await this.owedNow(release, reach);
    if (!now.owed.owed) {
      this.keep(release.id, { says: now.owed.says });
      return null;
    }
```

A case in `daemon-release-close.test.ts` holds it. A release with Owlery's merge reads `closing` with its pull request's check pending. A pull request into the release branch is then listed as open in `pulls-release_v0.8.0`, and the check passes. The close says it waits for that pull request, and no `pr merge` is called. The policy sentence stays as it stands, since the fix makes the code keep it.

```iadd
verdict: fixed 20ebc7f2c
answer: `daemon-release-close.ts#merge` first reads again whether the close is owed, through `openClose`, which fetches the release branch's tip, lists the pull requests into the branch and reads the release's work items from the store, and keeps the sentence and merges nothing where the close is no longer owed. `openClose` gives a release that reads `closing` back as it stands where the close is owed, and opens or takes a pull request only for a release that reads `open`. This is the paste-ready fix's read, written into the existing bodies of `openClose` and `merge` in place of a new method, since a new name would be a unit the frame does not hold. The case *reads the release's work and the pull requests open into its branch again before its merge ...* of `test/daemon-release-close.test.ts` opens the race's window: it holds the close in `closing` with the release's pull request's check running (`pending-80`), then lists a pull request opened into the release branch and lets the check pass; the close says it waits for #1050, and no `pr merge`, `pr create` or `pr list` is called. Seen red against the code before the fix: `agentic red --from c62b15c90 --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t \"before its merge\"" --timeout 0 src/daemon/daemon-release-close.ts` ended `agentic red: red`, its failing line the wait for the sentence of the open pull request, which the merge that went through never kept. Mutation: the read again taken out of `merge` and the pass-through of a `closing` release taken out of `openClose` ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`, the second red at the case's assertion of no `pr list`. The policy sentence of `docs/architecture.md` names the read just before the merge (finding 3's commit).
```

### 5. An answer of Owlery's merge given under the words "closes no release yet" now grants the merge into the default branch, and the frame does not say whether it should

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-release-close.ts:246`
evidence: read `apps/desktop/src/daemon/daemon-release-close.ts:246`, `apps/desktop/src/renderer/view/release.ts:195`, `apps/desktop/src/daemon/releases.ts:50-65`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md` G2 and G15
```

Why it matters: every release a daemon opened before this build holds `answers.releaseMerge.by` with its `words`. Where `by` reads `owlery`, the words read `Owlery merges it into <branch> and tags it: Owlery records this answer, and closes no release yet`. That is the only label the option has had (`view/release.ts:195`, G15). This build reads `by` alone (`daemon-release-close.ts:246`). Once a daemon of this build starts, it merges each such open release into its default branch and pushes its tag, so the person's kept words say the close was not granted. Phase 3 rewords the option for releases opened later and changes nothing kept. The frame names the label (G15) and the answer (G2). It does not decide whether an answer given under that label grants the close. Two readers break on the choice: the person whose release merges into `main`, and `docs/iadd.md` item 7, which grants the merge on the person's own answer.

```text
The choice the frame leaves open: whether a release whose answer `owlery` was given under
the words that withheld the close grants the close's merge and tag, or is read as the
person's merge until the person answers again. Who reads the choice: the daemon's
close at `daemon-release-close.ts:246`, the window's row of such a release, and the rule
of docs/iadd.md item 7.
```

```iadd
verdict: fixed 27b544c4e
answer: Built in phase 3 as the newest row of `frame/plan.md` *Judgments of the run* decides it. The close reads `protocol-release.ts#releaseMergeOf(release)`, which answers `owlery` only where the answer gave Owlery the merge with the words of Owlery's answer for the release's default branch (`releaseMergeWords`), so an answer kept with phase 1's words reads `asked`: the close opens the pull request, never merges or tags it, and waits for the person, held by *takes the merge as the person's where the answer gave Owlery the merge under words that do not grant it* of `test/daemon-release-close.test.ts`. The dialog's row of such a release says so and offers the two answers again; a press sends `answerReleaseMerge`, which `ReleasesSubject.answerReleaseMerge` keeps through `ReleaseStore.answerReleaseMerge`, held by cases of `test/view-release.test.ts`, `test/daemon-releases.test.ts`, `test/releases.test.ts` and the built-app case of `test/release-dialog.test.ts`. These units are a gap of the frame the build filled, named for the orchestrator's correction row in `trail/phases/phase-3.md`. Each unit's mutants were red, and the break of the close's read of the answer, `release.answers.releaseMerge.by === "owlery"` put back, was red by the daemon case (phase record).
location: `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/daemon-releases.ts`, `apps/desktop/src/daemon/daemon-handlers.ts`, `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/renderer/view/release.ts`, `apps/desktop/src/renderer/release-dialog.ts`, `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/daemon-releases.test.ts`, `apps/desktop/test/releases.test.ts`, `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/view-release.test.ts`
```

### 6. The case of the pull request's title fails under no mutant that the daemon's case of the close does not fail under

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/release-close.test.ts:87-89`
evidence: read `apps/desktop/test/release-close.test.ts:87-89`, `apps/desktop/test/daemon-release-close.test.ts:214`, `apps/desktop/src/daemon/release-close.ts:83-85`; executed `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`
```

Why it matters: `case-candidates.mjs --new` printed this case in a `paired` group of 15 tokens. That group's other members hold other facts, and none of them is its pair. Its group by function is another matter. The case asserts `pullRequestTitle("0.8.0")` is `Release 0.8.0`. The daemon case *opens the release's pull request once its work merged* asserts the `pr create` call with `--title Release 0\.8\.0 --body-file` matched exactly (`daemon-release-close.test.ts:214`). Each change of `pullRequestTitle`'s one line changes that argument, so the daemon case fails under every mutant this case fails under. `docs/testing.md` *The layers* calls that case a duplicate. `docs/architecture.md:492`'s `check:` line names `release-close.test.ts`, and the file keeps other cases that hold the rule, so the removal leaves the rule held.

```ts
// apps/desktop/test/release-close.test.ts: remove lines 87-89, and `pullRequestTitle` from the import at line 8.
```

```iadd
verdict: fixed a686f2e94
answer: The case *titles the pull request Release <version>* and `pullRequestTitle` in the import of `test/release-close.test.ts` are removed. The daemon case *opens the release's pull request once its work merged* still matches the `pr create` call's `--title Release 0\.8\.0` exactly, and `test/release-close.test.ts` ran 17 cases passed after the removal.
```

### 7. The release merge's conditions stand in full in two policy documents, so a change of one leaves the other stating the old rule

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:114`, `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:129`, `docs/iadd.md:244`, `docs/iadd.ko.md:244`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, the plugin's script
```

Why it matters: the chain check printed two notices on the frame's operations:

```text
agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:114  this `to` repeats a passage of `docs/architecture.md`: 4 of its runs of 15 words stand there, one of them "the newest run of every check and of every workflow at the pull request's own"
agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:143  this `to` repeats a passage of `docs/iadd.md`: 4 of its runs of 15 words stand there, one of them "the newest run of every check and of every workflow at the pull request's own"
```

Once the operations are written, the conditions of Owlery's merge of a release's pull request into the default branch stand twice. One copy is in the added sentence of `docs/iadd.md` item 7, and the other in the added paragraph of `docs/architecture.md:492`. The Korean editions repeat the pair. Finding 3 is already a case of this. Its fix has to reach both copies in two languages, and a fix that reaches one copy leaves the other stating a different rule. The paragraph of `docs/architecture.md` describes the close whole, so it stays the one home. The sentence of item 7 names the merge and links there.

```text
docs/iadd.md:244 and frame/design.md:114, the added sentence becomes:
  Its one merge into a branch the person merges is a release's pull request into the default branch, in the close of a release the person opened in the dialog "Open a release" with the answer there that gave Owlery the release's merge and its tag, under the conditions [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states.
docs/iadd.ko.md:244 and frame/design.md:129, the added sentences become:
  사람이 머지하는 브랜치로 Owlery가 머지하는 것은 기본 브랜치로 가는 릴리스의 PR 하나뿐입니다. 사람이 "Open a release" 대화 상자에서 열었고 거기서 릴리스의 머지와 태그를 Owlery에 맡긴다고 답한 릴리스를 닫는 일 안에서, [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)가 말하는 조건이 설 때만 머지합니다.
```

With this fix, finding 3 reaches only `docs/architecture.md:492`, `docs/architecture.ko.md:492` and `frame/design.md:143` and `:153`.

```iadd
verdict: fixed 38120b94a
answer: Item 7 of `docs/iadd.md` *What holds for every workflow* now reads that Owlery's one merge into a branch the person merges is a release's pull request into the default branch, in the close of a release the person opened with the answer that gave Owlery the merge and its tag, "under the conditions [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states"; `docs/iadd.ko.md` has the Korean sentence of the finding. The conditions stand in `docs/architecture.md` and its Korean edition alone, which finding 3's fix changed. The `to` lines of `frame/design.md` that state the old sentences are the orchestrator's to rewrite from the hand-back.
```

## Confirmations

What matched: whether the change does what issue #1107 asks, apart from the settle (row of `## Not judged`) and the window (finding 1). The daemon opens or takes the release's pull request into the default branch once the work merged and the branch reads settled (`daemon-release-close.ts:211-228`). It merges where the answer gives Owlery the merge, and pushes the annotated tag `v<version>` on the merge commit (`daemon-release-close.ts:241-268`, `release-close-github.ts:141-153`). It publishes no GitHub Release. It reads the checks from the pull request's own rollup, and the Actions runs and the base comparison at `viewed.head`, never at the default branch's head (`daemon-release-close.ts:299`, asserted at `daemon-release-close.test.ts:216-217`). That answers the issue's third *Done when* line. Read.

What matched: whether what worked before still works. `settle.ts#newestTag` and `headOf` take a commit that defaults to `HEAD`, so `readSettle` reads as before (`settle.ts:130-150`). `ReleaseChange.state` narrows to `opening` and `open`, so the opening cannot set a close's state (`releases.ts:25`). `releaseOf` reads a close of another form as null and keeps the file (`releases.ts:75-81`). `opensWithMarker` was only exported. `#918`'s merge keeps refusing the default branch, and the close calls #918's reads unchanged. Read.

What matched: whether the tests protect the seams the diff touches. The calls of `ReleaseCloseSubject.storeChanged` from `daemon-clients.ts#ClientsSubject.broadcastInbox` and of `ReleaseCloseSubject.close` from `daemon.ts#Daemon.close`, each broken in the clone, turned a case of `daemon-release-close.test.ts` red (`## Probes`). The phase record claims the same breaks, and the break of `start` as well. The seam from `RELEASE_STATES` to `view/release.ts#releaseRows` has no case that holds it (finding 1). Executed.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the daemon's one subject, building each subject and wiring them together, and the five lines the change adds are an import, a field, its construction, its start and its close. The field `releaseClose` shares the comment of `releases`, as `lineComments` already shares the comment of `comments`, and that comment describes both fields truly. The file stands at 1,000 lines, the limit `scripts/file-sizes.mjs#LIMIT`, so the next subject the root builds owes a move of wiring out of it.

Only the four new failure paths of the close set the release's sentence: a closed pull request, a merge GitHub refused, a merged pull request with no merge commit, and a tag on another commit. A failed read keeps `closeSays.failed` and leaves the state as it stood (`daemon-release-close.ts:195-197`). Each is pinned by a case of `daemon-release-close.test.ts`. Read.

The suite stands labelled for the orchestrator in `gaps.md` `## Not verified`, and the phase records name the runs they took, so the label is honest.

## Nits

| What differs | Location |
|---|---|
| Row 13's failure cell says a keyword inside a code block closes an issue that GitHub would not close. At the target `closingIssues` reads no keyword inside a fenced block or a code span, so the failure holds only for an indented code block and an HTML comment. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:34` |
| A6's *Verifiable how* cell asks for a stand-in `gh` that answers the two heads apart. The daemon case of A1 asserts the runs and the comparison at the pull request's own head (`daemon-release-close.test.ts:216-217`), and the checks come from that pull request's rollup, so the promise is held without that stand-in. | `agentory/threads/1797364917-daemon-closes-a-release/frame/design.md:82` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's first *Done when* line has the daemon run the settle. The change waits for a settle and runs none (`docs/architecture.md:492`). The frame leaves the settle to #239 and #139 and says this pull request carries `Part of #1107` unless the issue is narrowed (`frame/plan.md` *Alternatives considered* row 6, `frame/questions.md`). Whether the issue is cut, and so whether the pull request's body may close #1107, is the orchestrator's decision. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:27` | the orchestrator |
| This round's spawn prompt names two phases. `frame/plan.md` *Phases* names three, and phase 3 is not built (finding 1). Whether phase 3 runs before the next round is the orchestrator's decision. | `agentory/threads/1797364917-daemon-closes-a-release/frame/plan.md:57` | the orchestrator |
| Whether GitHub reads a closing keyword inside an HTML comment or as a full issue address. The probe printed `[8]` for `<!-- Closes #8 -->` and `[]` for `Closes https://github.com/owner/project/issues/7`. No run put either to GitHub. | `apps/desktop/src/daemon/release-close.ts:119-127` | a person, at `frame/questions.md` Q1 |
| The merge into `main` and the tag push on GitHub, and the package run they start. Each leaves the machine. | `agentory/threads/1797364917-daemon-closes-a-release/gaps.md` | a person, `frame/questions.md` Q1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, a probe of `releaseRows` with a release in `closing`, `closed` and `open`, and of `closingIssues` over a stray backtick, an escaped backtick, an issue address and an HTML comment | 2 cases ran and failed as probes. The rows read `kept by a later build of Owlery as closing` and `as closed`, and `open.` with the close's sentence not shown. `closingIssues` gave stray `[]`, escaped `[]`, address `[]`, comment `[8]`. |
| The call `this.releaseClose.storeChanged();` taken out of `daemon-clients.ts` in the clone through the `Edit` tool, then `node scripts/test-in-electron.mjs test/daemon-release-close.test.ts` | exit 1: *reads a release's close once the watch stores the merge of its work item's pull request, with no timed read between (A1)* timed out after 30 s; 9 passed. The call was restored. |
| `this.releaseClose.close()` taken out of `Daemon.close`'s `githubAsked` in `daemon.ts` in the clone, then `node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t "ends the call of gh under way"` | exit 1: *ends the call of gh under way at the daemon's close* failed at `expect(alive()).toBe(false)`. The call was restored. |
| Finding 2's `outsideCode` applied to `release-close.ts` in the clone through the `Edit` tool, then `node scripts/test-in-electron.mjs test/release-close.test.ts test/test_tmp_round1.test.ts` | the 18 cases of `release-close.test.ts` passed. The probe gave stray `[5]` and escaped `[6]`, and its unchanged case of the window failed as before. The change was taken back. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | `apps/desktop/src/daemon/daemon.ts: 1000 lines, past the guide of 800, and 995 at the merge base with origin/release/v0.9.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | one line: a `paired` group of 15 tokens, which holds `apps/desktop/test/release-close.test.ts:87` *titles the pull request Release <version>* (finding 6) |
