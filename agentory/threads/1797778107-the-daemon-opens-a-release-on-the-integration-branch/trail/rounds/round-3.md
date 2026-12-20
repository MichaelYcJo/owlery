# Review round 3: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

```aicd
target: 500fc6d21, fixes 54c2423de..500fc6d21
```

This is a verifying round, and its range holds a merge of the base. It opened round 2's record first, then read issue #1672 and `routing.md`. It then read the fix pass (`03f17f4c0`, `184ba3171`, `2a0899d8f`, `8dd96b69c`) with the code it calls. It read the orchestrator's `bba3c0371` and `a1483631c`. It read the merge `500fc6d21` of `origin/release/next` at `f6f08a16b` (#1677, the release dialog's proposal) through `git show --remerge-diff 500fc6d21` and through the merged tree, as `skills/code-review/merge-round.md` asks. It reached each answer of stage 1 before it opened the frame and the other records. It carried from rounds 1 and 2 where the close's readers stand: `daemon-release-close.ts#openClose`, `release-close-github.ts#unreleasedOf` and `#findReleasePullRequest`, and `daemon-releases.ts#ReleasesSubject.releaseOf`. It also carried round 2's probe of a branch removed and cut again, and did not run that probe again, since the fix pass committed it as a case. Every verdict below was reached at `500fc6d21`. The orchestrator's screenshot run at `500fc6d21` was read from its log, as the orchestrator asked. This round did not run it.

## Findings

### 1. The screenshot run fails at the view `release-proposal`, because the merge kept #1677's wait for the plan's sentence of a numbered branch

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/screenshots-release.ts:112`
evidence: read the orchestrator's log of `pnpm --filter @owlery/desktop run screenshots` at `<root>` at 500fc6d21, exit 1, which failed `test/screenshots.test.ts` at `proposalShown (test/screenshots-release.ts:111:3)` with "the window never showed the dialog with the proposal in its fields, its sentence and each picked issue's track and grounds"; executed `git grep -n -F 'Cuts release/' 500fc6d21 -- .`, `git show f6f08a16b:apps/desktop/test/screenshots-release.ts` and `git show bba3c0371:apps/desktop/test/screenshots-release.ts` at `<root>`; read `apps/desktop/src/renderer/view/release.ts:206`, `apps/desktop/src/daemon/releases.ts:194`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/frame/design.md:41` and `:45`
```

Why it matters: the screenshot run is how this work item takes the shots of the view `release` again on the merged tree. The row of #1677 in `frame/plan.md` *Overlap with the release* and the correction row at `frame/plan.md:92` name that run. The run now fails, so no view after `release-proposal` is drawn and no shot is committed.

The cause is in the merged tree. #1677's scene waits, in `proposalShown`, for the plan to open with `Cuts release/v${PROPOSED_VERSION} on origin from main.` (`apps/desktop/test/screenshots-release.ts:112`). On this branch the daemon plans every new release on `release/next` (`apps/desktop/src/daemon/releases.ts:194`, H1). The dialog writes the plan as `Cuts ${plan.branch} on ${remote} from …` (`apps/desktop/src/renderer/view/release.ts:206`). So the dialog says `Cuts release/next on origin from main.`, and the wait never holds. Git merged the file without a conflict. This branch had changed only the wait of the view `release` (line 130 of #1677's file, line 46 at `bba3c0371`). Line 112 is #1677's own line, and no side's hunk touched it, so the conflicts the resolution read did not show it. The other conditions of the wait still hold on this branch. The number field still takes the proposal's version. The order, the version's move, the proposal's sentence and each pick's grounds come from #1677's code, which the merge kept.

This breaks *Scope* item 4 of `frame/design.md` (line 41): "Each case and each scene of the suite that waits for the sentence of a numbered branch in a plan reads the sentence of H1's branch". It also breaks *Scope* item 8 (line 45), the shots made again. Phase 2 kept that promise for every scene that stood before #1677. #1677's scene came in with the merge.

The search on the `evidence:` line lists each statement of the plan's sentence at the target. `apps/desktop/test/release-dialog.test.ts:107` and `apps/desktop/test/screenshots-release.ts:130` wait for `Cuts release/next`, which is right. `apps/desktop/test/view-release.test.ts:75` gives the view a plan whose branch is `release/v0.8.0` as a sample. That sample stays true by the `left to the build` row of `frame/plan.md:44`. The two phase records state the sentence of their own phase. Line 112 is the one statement to change. The search is a sample of the sentence's spellings. A scene that reads the plan's branch in other words is not in its list.

```ts
// apps/desktop/test/screenshots-release.ts, proposalShown: the plan of a proposed number names the integration branch (#1672's H1), as the view `release` reads it.
async function proposalShown(): Promise<void> {
  const says = `The orchestrator proposes ${PROPOSED_VERSION}, and the last release was tagged ${LAST_TAG}: `;
  await app.until(
    `document.getElementById("release-version").value === ${JSON.stringify(PROPOSED_VERSION)} && document.getElementById("release-order").value === ${JSON.stringify(PROPOSED_ORDER)} && document.getElementById("release-version-move").value === "43" && document.getElementById("release-proposal-says").textContent.startsWith(${JSON.stringify(says)}) && document.getElementById("release-plan").textContent.startsWith("Cuts release/next on origin from main.") && [...document.querySelectorAll("#release-picks li p.grounds")].map((line) => line.textContent).join("|") === ${JSON.stringify(PROPOSED_LINES.join("|"))}`,
    "the dialog with the proposal in its fields, its sentence and each picked issue's track and grounds",
  );
}
```

The docstring of `proposalShown` says "the plan of its version", which still reads true of the integration branch's plan. The fix pass then runs the screenshot run, which is the run that shows the case red before the fix and green after it.

```aicd
verdict: fixed dc38ed32d
answer: `proposalShown` now waits for "Cuts release/next on origin from main.", the plan this branch gives a new release. The screenshot run then met two more effects of this branch on its scene: the gh-call check of `screenshots.test.ts` met the close's read of the pull requests into release/v0.2.1, which round 2's fix reads before the fetch, so the check allows it (`CLOSE_PULLS_READ`); and the stand-in answered that read with exit 97, which the release view drew as its failure, so `fixtures/sample-gh/gh` answers it with none and the view draws the fetch's failure as before. The run at the stand-in's commit passed with 188 shots (exit 0); the `release` shots and the three `release-proposal` views of each theme are committed.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `openClose` (`apps/desktop/src/daemon/daemon-release-close.ts:239-241`) reads the pull requests into the branch before it fetches the branch's tip. `unreleasedOf` (`apps/desktop/src/daemon/release-close-github.ts:103-107`) lists each pull request whose merge commit `git rev-list <tip> ^<base> --` prints, and each one GitHub names no merge commit for. It asks git nothing where GitHub names none. A merge commit the clone does not hold is no longer passed to git, so a branch removed and cut again lists none of the earlier branch's pull requests and does not throw. Read against the fix diff, the close's `answer:` lists what the replaced lines handled. The list matches the six items of round 2's grounds, and says which the fix keeps and which it drops on purpose. The fix closes a race, the one between the fetch and the list. The case that opens that race's window is the daemon case "lists the pull request that merged into the branch just before GitHub answered the list" (`apps/desktop/test/daemon-release-close.test.ts:591-595`). Its stand-in `gh` moves the remote's branch as it answers the list (`:105-107`), so under the old order that merge falls between the fetch and the list. Read: the mutant that swaps the two reads is red there, as the `answer:` claims. The answer names no surviving mutant. Its list of paths into and out of `unreleasedOf` and `openClose` covers the `recurs:` line's unit. Each path names its case, and no path showed this round a defect.

The window the fix pass left open is judged as accepted, read. A pull request both opened and merged into the branch between the list and the fetch is in the fetched tip and in no list. The body leaves out its line and its `Closes #<number>`, and the close does not wait for it. That is one case of a wider class that stands at `54c2423de` too. Any pull request opened and merged into the branch after the body is written is in the release's merge and not in its body, since no later step rewrites the body: `followClose` and `merge` read `closeMergeOwed` and never edit it. A second read of the list after the fetch would close the seconds between list and fetch, and would leave the time from the opening to the merge as it stands. Neither Owlery's merge of a work item nor the window's flow can open and merge a pull request inside one fetch: Owlery's merge waits for the pull request's checks. So the round opens no finding on it.

What matched: whether the change does what the issue asks after the fix diff and the merge, read. The opening still takes `release/next` (`apps/desktop/src/daemon/releases.ts:194`). The milestone's paragraph says the number is a planned one and that the move's pull request is the release's first (`apps/desktop/src/daemon/release-opening.ts:174-186`). The close reads the release by its branch and its milestone. The merge keeps each of these beside #1677's proposal.

What matched: whether the merge's resolution dropped a hunk or let one side's code change the other's behaviour, read in `git show --remerge-diff 500fc6d21`. Each of the eight conflicted files keeps both sides. `ReleaseStore.add` keeps `INTEGRATION_BRANCH` and `proposal: fields.proposal`. `openingParagraph` holds the planned number's sentence, then the issues' order, then the move's sentence, then `proposalSentences`, then the route. That is the place #1677's case title gives ("after the version's move and before the route"). Both documents keep this branch's sentences and #1677's sentence on the dialog's ask, and the sentence that the dialog shows no proposal yet is gone, which #1677's merge made false. The dropped `describe("the release a work item belongs to")` of `apps/desktop/test/daemon-releases.test.ts` held the rule this branch replaced. `apps/desktop/test/release-members.test.ts:52-58` holds the base with and without a remote's name and another repository. Each of the three changed expectations of #1677's cases still asserts what #1677's A12 promises. `apps/desktop/test/release-opening-proposal.test.ts:116-127` asserts the paragraph character for character, with the proposal's sentences between the move's sentence and the route. `:142` asserts the person's order and the move's sentence before the proposed number. `apps/desktop/test/daemon-releases.test.ts:385-392` asserts the proposal's sentences in the milestone's description. Each of the three replaced only this branch's sentences. The proposal's sentence "The release takes the proposed number." now follows "the release takes its number at its close". The round reads it as the planned number the proposal names (`docs/architecture.md` *A window's ask has the orchestrator propose a release's planned number*), so it tells a person nothing wrong. The class of a merged-in line that reads the plan's numbered branch, listed by `git grep -n -F 'Cuts release/'` and by `git grep -n -e 'release/v' -e 'moves the version to'` over the files the merge changed, holds finding 1 alone. The other lines it printed are stored releases of earlier builds, given as samples.

What matched: whether the tests protect the seams the fix diff and the merge touch, executed. The fix diff's seams, `openClose` to the list and the fetch and `openClose` to `unreleasedOf`, are held by the fix pass's breaks, which this round read as claims and did not run again. The merge's seams are `ReleaseStore.add`, holding both sides' fields, and `openingParagraph`, holding both sides' sentences. The round broke each one in its clone, and each break went red on a case that names it (`## Probes`).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired titles 12/17` between `apps/desktop/test/release-close-github.test.ts:208` and `apps/desktop/test/release-settle-github.test.ts:211`. Round 2 judged the same pair at `:172`, and the fix pass's new cases moved it. The case stands. It holds the call `findReleasePullRequest` makes, with `headRefOid`, for the release's pull request into the default branch. The other case holds the call `findSettlePullRequest` makes, with no head, for the settle's pull request into the release branch. They are two functions and two facts.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge.

What matched: each `to` of `frame/design.md` *Rule changes* stands in its document at the merged tree (D1), executed. A script read each `to` line and searched its `file:` for it, and found all fourteen.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole desktop suite, the typecheck and the built-app batch pass at the target. The round ran its breaks with their baselines and no other case of the build, as the label `unverified` in `gaps.md` hands it on. | `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/gaps.md` | the orchestrator, by the broad run `node scripts/gate.mjs` |
| Whether the screenshot run passes once finding 1 is fixed, and whether the views of #1677's proposal, which now draw the integration branch's plan, owe shots in this work item. The round read the run's log and did not run it, as the orchestrator asked. | `apps/desktop/test/screenshots-release.ts` | the orchestrator, by the screenshot run `pnpm --filter @owlery/desktop run screenshots` |
| Whether GitHub keeps `headRefOid` at the merged head for a pull request merged by a squash or a rebase. Carried from round 2. | `apps/desktop/src/daemon/release-close-github.ts` | a person, Q2: the owner, in the run on GitHub that issue #1239 holds |

## Probes

| Command | Result |
|---|---|
| `agentic mutate <scratch>/clone/apps/desktop/src/daemon/releases.ts --replace 'proposal: fields.proposal }' 'proposal: null }' --replace 'branch: INTEGRATION_BRANCH, remote: fields.remote' 'branch: \`release/v${fields.version}\`, remote: fields.remote' --tests 'node scripts/test-in-electron.mjs test/releases.test.ts test/daemon-releases.test.ts'`, in a clone of `<root>` at 500fc6d21, `<scratch>` being this round's scratch directory | baseline green, 2 of 2 red. The first was red at `releases.test.ts` "keeps the proposal its press carried …" and `daemon-releases.test.ts` "keeps the proposal its first press carried …", each with `expected null to deeply equal { version: '0.8.0', …(3) }`. The second was red at five cases of `releases.test.ts`, the first being "reads a missing file as no release, writes each release whole into releases.json …". |
| `agentic mutate <scratch>/clone/apps/desktop/src/daemon/release-opening.ts`, with one mutant that removes `...proposalSentences(release),` from `openingParagraph` and one that removes its `plannedSays(release.version),`, `--tests 'node scripts/test-in-electron.mjs test/release-opening-proposal.test.ts test/release-opening.test.ts test/daemon-releases.test.ts'` | baseline green, 2 of 2 red. The first was red at the two paragraph cases of `release-opening-proposal.test.ts` and at the daemon case of #1677's A11 and A12. The second was red at `release-opening-proposal.test.ts` "gives the number with its grounds …", at `release-opening.test.ts` "names the day, the branch cut … that the number is a planned one …" and at the daemon case of #1672's O1. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | exit 0; printed the one `paired titles` line judged under `## Confirmations` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | exit 0; no file grew past the guide |
| `python3 -I <scratch>/tos.py <root>`, which searches each `to` of `frame/design.md` *Rule changes* in its `file:` | all fourteen stand |
| `git grep -n -F 'Cuts release/' 500fc6d21 -- .`, at `<root>` | the two phase records, `release-dialog.test.ts:107`, `screenshots-release.ts:112` and `:130`, and `view-release.test.ts:75`; of these, `:112` alone waits for a numbered branch's plan (finding 1) |
