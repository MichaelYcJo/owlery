# Review round 1: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

```aicd
target: 8455d3692 against origin/release/next
```

The round read `origin/release/next...8455d3692`, the base at `981dbb11e`. It read issue #1672 and its comment first, with `routing.md`, then the diff and the code it calls. It reached each answer of stage 1 before it opened the frame and the records. The range holds `c95d3a07f`, a merge of the base that brought #1250 and #1705, so the round also read that merge's resolution with `git show --remerge-diff c95d3a07f` and held this work item's diff against the merged tree. This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at the target.

## Findings

### 1. A release's pull request merged by squash or rebase is never found again, so the close opens a second pull request into the default branch

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close-github.ts:116-170`, `apps/desktop/src/daemon/daemon-release-close.ts:217-224`, `apps/desktop/src/daemon/daemon-release-close.ts:260-262`, `apps/desktop/test/release-close-github.test.ts`, `docs/architecture.md:528`, `docs/architecture.ko.md:528`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/changelog.md:9`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_squash.test.ts` in apps/desktop of the round's clone at 8455d3692, which printed `PROBE findReleasePullRequest for A after its squash: null` and `PROBE unreleasedOf after a squash of A: [1,2]`; executed `git grep -n -F "merge commit holds the release branch's tip" 8455d3692 -- .` and `git grep -n -F "holdsCommit(git, mergeCommit" 8455d3692 -- .` at `<root>`, which printed `docs/architecture.md:528`, `changelog.md:9`, `frame/design.md:112` and `:191` of this work item, two lines of `trail/phases/phase-1.md`, and `apps/desktop/src/daemon/release-close-github.ts:169`; read `apps/desktop/src/daemon/release-close-github.ts:166-170`, `apps/desktop/src/daemon/release-merge.ts:58`, `apps/desktop/src/daemon/merge-method.ts:18`, `git show origin/release/next:apps/desktop/src/daemon/release-close-github.ts` (`releasePullRequestOf`)
```

Why it matters: `findReleasePullRequest` now takes a merged pull request from the release branch into the default branch only where its merge commit holds the release branch's tip (`apps/desktop/src/daemon/release-close-github.ts:169`). That holds only for GitHub's merge-commit method. A squash merge makes one new commit on the default branch with one parent. A rebase merge copies the commits. Neither commit holds the release branch's tip. Owlery's own merge of a release's pull request picks the person's default method, or else the first of `squash`, `merge`, `rebase` the repository allows (`apps/desktop/src/daemon/merge-method.ts:18`, called from `apps/desktop/src/daemon/release-merge.ts:58`), so squash is the method a repository that allows every method usually gets.

The probe built a release branch whose work merged by a merge commit, squash-merged it into `main`, and asked `findReleasePullRequest` for that release's own merged pull request at its own tip. It answered `null`. At the base, `releasePullRequestOf` took the newest merged pull request whatever its merge commit, so this is a regression of A10 and A11 of #1107: a release that reads `open` and owes its close, whose pull request a person opened and squash-merged, or whose close the daemon's end cut between the pull request's opening and the store's write, now gets a second pull request. GitHub opens it, since the release branch still holds commits the default branch lacks after a squash. The release then reads `closing` on that second pull request, and its tag waits on a merge nobody needs. The same holds for a release an earlier build opened on `release/v<version>` that is closed by squash.

The frame told the build to do this: H4 of `frame/design.md` (line 112) and the `chosen` row at `frame/plan.md:31`, whose grounds are G6, a probe that merged by merge commit alone. That row names no squash failure. The row on the body's list (`frame/plan.md`, the row that opens "The body lists the pull requests merged") does name the squash case and accepts it, and the probe shows that list as the row says: `[1,2]`, the earlier release's pull request listed again. The round leaves that list to the row, but `docs/architecture.md:528` states both reads with no condition ("so the pull request of an earlier release on that branch is never taken", "so a release on a branch that earlier releases closed from lists its own"), which is false under squash.

The replaced reading handles these inputs, and the fix below keeps each one: an open pull request, taken first; a merged one whose merge is the release's own, taken; a merged one of an earlier release on the same branch, not taken; a merged one for which GitHub names no commit, not taken; a commit the clone does not hold, which throws git's sentence (C4). It adds the one the reading drops: a release's own pull request merged by squash or rebase. The pull request's head commit, which GitHub keeps after any merge method, is the release branch's tip at the merge, so it holds the tip a later read fetches exactly where no work came after the merge, which is the condition H4 already accepts. The clone holds that head, since it is an ancestor of the fetched branch, or the fetched tip itself. The two searches on the `evidence:` line list the statements of the fact the fix reaches; they are a sample of its spellings, and the header comment and the `openClose` docstring below say it in other words. The rows of `frame/design.md` and the phase record they printed are the frame's and the build's account, which the fix pass does not owe. The fix pass also owes the case of `apps/desktop/test/daemon-release-close.test.ts` whose stand-in prints `mergeCommit` for `gh pr list`, and a case of a squash-merged release pull request found again; the frame's H4 and its `chosen` row are the orchestrator's, by a correction row.

```ts
// apps/desktop/src/daemon/release-close-github.ts

/** The pull requests from the release's branch into the default branch that may be the release's: an open one, or null, and those that merged, each with the commit GitHub names as its head, or null where it names none. */
export interface ReleasePullRequests {
  open: ReleasePullRequest | null;
  merged: (ReleasePullRequest & { head: string | null })[];
}

export function releasePullRequestsOf(text: string): ReleasePullRequests {
  const value = json(text);
  const headOf = (entry: Record<string, unknown>): string | null | undefined => {
    const { headRefOid } = entry;
    if (headRefOid === undefined || headRefOid === null) return null;
    return typeof headRefOid === "string" && isCommitId(headRefOid) ? headRefOid : undefined;
  };
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string" && headOf(entry) !== undefined)) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as Record<string, unknown>[]).filter(({ isCrossRepository }) => isCrossRepository !== true).map((entry) => ({ number: entry.number as number, url: entry.url as string, state: entry.state as string, head: headOf(entry) ?? null }));
  const open = listed.filter(({ state }) => state === "OPEN").sort((a, b) => a.number - b.number)[0];
  const merged = listed.filter(({ state }) => state === "MERGED").sort((a, b) => b.number - a.number);
  return { open: open === undefined ? null : { number: open.number, url: open.url }, merged: merged.map(({ number, url, head }) => ({ number, url, head })) };
}

/**
 * Finds the release's pull request from this repository's `branch` into
 * `base` (`releasePullRequestsOf`, #1672's H4): the open one, and where none
 * is open, the first of those that merged whose head commit holds `tip`, the
 * release branch's tip as the read's fetch gave it (`holdsCommit`), or null.
 * The head is the branch's tip at the merge whatever method merged it, a
 * merge commit, a squash or a rebase, so a merged one of an earlier release
 * on a branch releases share, whose head the later tip does not equal, is not
 * the release's, and one GitHub names no head for is none. The clone holds
 * each head of the branch, fetched in the same read, and git's sentence is
 * thrown where it does not.
 */
export async function findReleasePullRequest(cli: GitHubCli, git: ReleaseGit, given: { branch: string; base: string; tip: string }): Promise<ReleasePullRequest | null> {
  const { open, merged } = releasePullRequestsOf(await ghCall(cli, "pr", "list", ["--head", given.branch, "--base", given.base, "--state", "all", "--json", "number,url,state,isCrossRepository,headRefOid", "--limit", "100"]));
  if (open !== null) return open;
  for (const { number, url, head } of merged) if (head !== null && (await holdsCommit(git, head, given.tip))) return { number, url };
  return null;
}
```

```text
docs/architecture.md:528, the sentence that opens "Where the close finds a merged pull request":
Where the close finds a merged pull request from the release branch into the default branch, it takes it as the release's only where its head commit holds the release branch's tip as that read fetched it, whatever method merged it, so the pull request of an earlier release on that branch is never taken and its merge is never tagged again. Its body lists the pull requests merged into the release branch whose merge commit the default branch does not hold, as a fetch at that read gives its tip, so a release on a branch that earlier releases closed from by a merge commit lists its own; where they were squashed into the default branch, it lists theirs too.

docs/architecture.ko.md:528, the same two sentences in the Korean edition, and changelog.md:9, "its merge commit holds" read as "its head commit holds".
The header comment of release-close-github.ts (lines 6-8) and the docstring of
openClose (daemon-release-close.ts:217-224) say "head commit" where they say
"merge commit" of the release's own pull request.
```

```aicd
verdict: fixed b9470a66e
answer: Fixed in b9470a66e, with the docstring of `unreleasedOf` and the stand-in's field in `gaps.md` corrected in 37389e3d0. `findReleasePullRequest` now asks `gh pr list` for `headRefOid` in place of `mergeCommit` (`releasePullRequestsOf` gives each merged pull request its `head`) and takes, where none is open, the highest-numbered merged one whose head commit IS the tip the read fetched; it takes no `git`, `holdsCommit` is removed with its case (nothing else read it), and `openClose` fetches the default branch only where it opens a pull request, the one reader of that fetch. The pass wrote the fix in its own words: the paste-ready fix asks whether the head HOLDS the tip through `holdsCommit`, which needs the clone to hold every merged head of the branch, and a head of a `release/next` that was deleted, as GitHub's setting that deletes a merged head branch does, and cut again from the default branch as H1 cuts an absent one, is reachable from no ref the read fetches, so the read would throw git's sentence at each close of every later release and never open its pull request; on a branch that only moves forward (H1: the daemon never moves it back) a head holds the fetched tip exactly where it is that tip, so equality answers as holding does and reads no clone. This departs from H4's and the correction row's word "holds", which the hand-back names for the orchestrator. The replaced reading handled, and the fix: an open pull request taken first, kept (`release-close-github.test.ts`, the case opening "takes, on a branch an earlier release closed from", its `pull(95)` line); the release's own merged by a merge commit, kept (same case, `find(first)`); an earlier release's merged one, not taken, kept (same case, `find(later)`, and the daemon's case opening "takes no merged pull request of the earlier release"); one GitHub names no merge commit for, kept as one GitHub names no head for (same case, #91); a fork's, left out by lines the fix did not change (the case opening "takes no pull request GitHub lists from another repository's fork"); a field GitHub prints that is no commit id, refused, kept for `headRefOid` (the case opening "reads an open one"); a commit the clone does not hold, thrown as git's sentence (C4), dropped from this read for the reason above, C4 still held where the body's list reads the clone (`unreleasedOf`'s case, and the daemon's C4 case, now given an unheld merge commit of a pull request into the branch); a tip the branch was moved back to, which a merge commit holding it took, dropped, since the daemon never moves the branch back; and the defect, a release's own merged by a squash or a rebase, now taken (the new case opening "takes the release's own pull request merged by a squash"). The three daemon cases of the shared branch ran green with the close's two files as 415abdd47 holds them (`agentic red --from 415abdd47 ... --testNamePattern="earlier release closed from"`: not red, 3 passed) and at HEAD; the unit cases changed with the function's signature, so their red is the mutants'. The squash case and the case opening "takes no merged pull request whose head is not the branch's tip where the clone holds neither" were shown red on breaks of the comparison (`agentic mutate src/daemon/release-close-github.ts ... --testNamePattern="round 1's finding 1"`, `head === given.tip` to `head !== null` red at the second case's `toBeNull`, and `find(() => false)` red at the squash case's `toEqual(pull(90))`); the mutation run over the file (`head !== null`, `find(() => false)`, the open one's precedence removed, `headRefOid` read unchecked, `head: null`, the asked field back to `mergeCommit`) left 6 of 6 red, none SURVIVED. Seams of `daemon-release-close.ts#openClose` broken under the daemon's shared-branch cases: the tip handed to `findReleasePullRequest` made the first merge commit of the branch's list, red at `daemon-release-close.test.ts:555`, and the default branch's fetch replaced by the release branch's tip, red at `:557`. The evidence line's searches, run again at 37389e3d0: `git grep -n -F "merge commit holds the release branch's tip" -- .` prints `frame/design.md:191`, the `to` of *Rule changes* the orchestrator rewrites, `trail/phases/phase-1.md:19`, which states phase 1's commit (HEAD holds no `holdsCommit`: the head is compared with the tip), and this record; `git grep -n -F "holdsCommit(git, mergeCommit" -- .` prints `trail/phases/phase-1.md:49`, phase 1's mutation command at its commit, and this record. `docs/architecture.md:528` and its Korean edition say that the head commit is the tip whatever method merged it, and that a release on a branch earlier releases were squashed or rebased from lists their pull requests too; the docstrings of `openClose`, `releasePullRequestsOf`, `findReleasePullRequest`, `unreleasedOf` and the file's head comment, and `changelog.md`, say the same. Narrow set at b9470a66e: `node scripts/test-in-electron.mjs test/release-close-github.test.ts test/daemon-release-close.test.ts test/daemon-releases.test.ts` exit 0 (54 passed), the same under `OWLERY_TEST_SLOW=1` exit 0, `pnpm run typecheck` exit 0, `node scripts/documents-check.mjs` exit 0; at 37389e3d0, `test/release-close-github.test.ts` exit 0 (16 passed) and the typecheck exit 0.
location: `apps/desktop/test/daemon-release-close.test.ts`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/gaps.md`
```

### 2. A work item made from `release/next` after a release closed is told, in its frame stage's prompt, that it is one of that closed release's work items

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-releases.ts:138-141`, `apps/desktop/src/daemon/release-opening.ts:223-226`, `docs/architecture.md:534`, `docs/architecture.ko.md:534`, `apps/desktop/test/daemon-releases.test.ts`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/frame/plan.md:27`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_closed.test.ts` in apps/desktop of the round's clone at 8455d3692, which printed `PROBE release given: 0.7.0 closed` and `PROBE prompt paragraph: This work item is one of release 0.7.0's, and the person who opened the release gave it this order, quoted whole as the release keeps it:`; read `apps/desktop/src/daemon/release-members.ts:31-38`, `apps/desktop/src/daemon/daemon-chain-run.ts:521`, `apps/desktop/src/daemon/stages-before-build.ts:499`
```

Why it matters: by H3, a work item belongs to the last release on its base branch that opened at or before the work item was made, whatever that release's state (`apps/desktop/src/daemon/release-members.ts:31-38`). Before this work a release's branch was its own and no one based work on it after its close. Now `release/next` stays the integration branch between releases, so every work item a person makes from it after a release closed, and before the next opens, belongs to the closed release. `ReleasesSubject.releaseOf` hands that release to the frame stage (`apps/desktop/src/daemon/daemon-chain-run.ts:521`), and `frameStage` gives the prompt `releaseOrderSays` of it whatever its state (`apps/desktop/src/daemon/stages-before-build.ts:499`). That paragraph came in with #1250 at the merge `c95d3a07f`, and its docstring says it is written "whatever the release's state" (`apps/desktop/src/daemon/release-opening.ts:225`). The probe shows the result: the framer of such a work item reads "This work item is one of release 0.7.0's", with the closed release's order and issues, and judges its `build-after:` block from a milestone that has been released and tagged. Where the work item's issue is the closed release's version move, the prompt also tells it that its pull request is that release's first.

The frame's `chosen` row at `frame/plan.md:27` says such a work item "is the closed one's, which no reader acts on". The frame stage reads it and acts on it, through the merged tree's #1250 paragraph, so the row's premise does not hold at the target. The merge round's rule places the finding in this work item's code, `releaseOf`, which hands the frame stage the release. A frame stage of a release's own work item never runs after that release closes, since the close waits for each of its work items to merge, so the fix loses no reader. The orchestrator corrects the row's sentence by a correction row.

```ts
// apps/desktop/src/daemon/daemon-releases.ts

/**
 * The release a work item of the repository `repositoryId` belongs to
 * (`release-members.ts#releaseOfWorkItem`, #1672's H3), as the frame stage's
 * prompt reads it (#919's H6, #1250), or null where it belongs to none or to
 * one that has closed: on the integration branch, a work item made after a
 * release closed and before the next opens is that release's by H3, and its
 * order and issues are a released milestone's, which no framer builds from.
 */
releaseOf(repositoryId: number, item: MemberWorkItem): Release | null {
  const release = releaseOfWorkItem(this.releases.releases(), repositoryId, item);
  return release === null || release.state === "closed" ? null : release;
}
```

```text
apps/desktop/src/daemon/release-opening.ts:225, the docstring of releaseOrderSays:
"The paragraph of the frame stage's prompt of each work item of a release that has not closed, whatever its issue and whatever its other state".

docs/architecture.md:534, the sentence that opens "The frame stage's prompt of a release's work item":
The frame stage's prompt of a work item of a release that has not closed carries that order as the release keeps it, with the release's issues in the person's order, because a dependency that no issue states is written there, and the prompt of a work item of no release, or of a release that has closed, carries neither.

docs/architecture.ko.md:534, the same sentence in the Korean edition:
닫히지 않은 릴리스의 작업이면 설계 단계의 프롬프트가 그 순서를 릴리스가 보관한 그대로, 릴리스의 이슈를 사람이 준 순서대로 함께 담습니다. ... 릴리스의 작업이 아니거나 닫힌 릴리스의 작업인 작업의 프롬프트는 둘 다 담지 않습니다.

apps/desktop/test/daemon-releases.test.ts: a case whose work item is made from
release/next after a release kept as closed, and whose frame stage's prompt
holds no "This work item is one of release" and no line of the version's move.
```

```aicd
verdict: fixed b9470a66e
answer: Fixed in b9470a66e. `ReleasesSubject.releaseOf` gives null where the release `releaseOfWorkItem` names reads `closed`, so the frame stage's prompt of a work item made on `release/next` after a release closed carries neither that release's paragraph nor its version's move; the membership rule of H3 is unchanged, and the hand-over and the close, which read it directly, are not touched. The fix adds a guard to the unit and replaces no mechanism. The docstrings of `releaseOf`, `releaseOrderSays` ("of each work item of a release that has not closed, whatever its issue and whatever its other state") and `runFrame` in `daemon-chain-run.ts`, `docs/architecture.md:534` ("and the prompt of a work item of no release, or of a release that has closed, carries neither") with its Korean edition, and `changelog.md` say so. The case is the one of `daemon-releases.test.ts` opening "hands over an issue a work item of an earlier release on the same branch was made for", whose work item made after release 0.7.0 closed was asserted to carry 0.7.0's version line, the behaviour the finding names; it now asserts that prompt holds no "- The version:" and no "This work item is one of release", and that the work item of 0.8.0 still carries 0.8.0's paragraph. It was shown red against `daemon-releases.ts` as 415abdd47 holds it (`agentic red --from 415abdd47 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-releases.test.ts --testNamePattern=M4" apps/desktop/src/daemon/daemon-releases.ts`: red, at `test/daemon-releases.test.ts:230`, the line asserting no "- The version:"), and the mutation run over the guard (`return release;`, and `"closed"` made `"closing"`) left 2 of 2 red at that line. Frame statements HEAD now contradicts, named for the orchestrator: `frame/design.md` M4's "a frame stage's prompt is given the release M1 names", which holds only for a release that has not closed. Narrow set at b9470a66e as finding 1's close states.
location: `apps/desktop/src/daemon/daemon-chain-run.ts`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/changelog.md`
```

## Confirmations

What matched: whether the change does what the issue asks, read at `apps/desktop/src/daemon/daemon-releases.ts:240-244` and `:335-350` (the press reads, cuts where the remote holds none and pushes `release/next`, and names no numbered branch), `apps/desktop/src/daemon/release-opening.ts:95-111` with `apps/desktop/src/daemon/daemon-releases.ts:183-185` and `:240-241` (one release on that branch that is not closed, said in the plan and at the press), `apps/desktop/src/daemon/release-opening.ts:141-143` and `:219-221` (`plannedSays` in the paragraph and the routing, and `versionMoveSays` names no number), `apps/desktop/src/daemon/daemon-release-close.ts:289` (the tag is `v<version>` of the milestone's number, on the kept branch), and the docs: executed a read of each `from` and `to` of `frame/design.md` *Rule changes* against both editions, which found each `to` and no `from`. Findings 1 and 2 are the parts where it does not.

What matched: whether what worked before still works, read: a release an earlier build opened on `release/v<version>` keeps its branch, is no holder (`apps/desktop/src/daemon/release-opening.ts:95-97`), is planned on its own branch (`apps/desktop/src/daemon/daemon-releases.ts:185`) and continues on it (`:230-238`); no message of `apps/desktop/src/shared/protocol-release.ts` gains, loses or retypes a field (O13), since the file's diff changes docstrings, removes `releaseBranch` and adds `INTEGRATION_BRANCH`; and presses run one at a time across repositories (`apps/desktop/src/daemon/daemon-releases.ts:405-408`), so the holder's check and the store's write meet no second press. Finding 1 is the one regression found.

What matched: the merge `c95d3a07f`, read with `git show --remerge-diff c95d3a07f`: each of its four conflicts keeps both sides. `daemon-releases.ts` and `release-opening.ts` keep #1250's `takenDescription` and `releaseOrderSays` beside this work's imports and the head comment's #1250 clause. In the tests, the fixture gains `description: null`, the case of a taken branch keeps #1250's assertions on the kept description and this work's `release/next` with its wait for two work items, and the import of `ReleasesSubject` that only the case this work removed used is dropped. Finding 2 is the one place where the merged tree contradicts a unit of this work.

What matched: whether the tests protect the change, read: phases 1 and 2 hold a break of each seam the diff touches (`daemon-release-close.ts#workItemsOf` and `#openClose`, `daemon-releases.ts#releaseOf`, `#workItemsOf`, `#planRelease` and `#openRelease`, `daemon-chain-run.ts#runFrame`, `releases.ts#add`), each with the case that failed, and the round found no seam of the diff outside them; phase 3 changes a label and adds no seam. The round ran no break again, since each claim's command runs the modules on both sides of its seam.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed nothing, each run in the worktree at the target with exit 0, so neither names a file or a case to judge.

What matched: the subject the frame placed apart, read: which release a work item belongs to stands in `apps/desktop/src/daemon/release-members.ts`, as *Scope* item 1 places it, and `daemon-releases.ts` and `daemon-release-close.ts` only call it.

What matched: the two gaps phase 2 filled, read. A press of the same number while a release on `release/next` reads `closing` or a later build's state is refused by `heldRefusal` (`apps/desktop/src/daemon/daemon-releases.ts:230` and `:240-241`), as the rule the build wrote in `docs/architecture.md` says, one release on that branch that is not closed. S1 stands in `apps/desktop/test/daemon-release-settle.test.ts`, moved whole onto `release/next`, and the settle's code is unchanged (G9).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The spawn prompt asks the round to judge "a sentence phase 2 left to `role-grants`-like tests". No record of the work item names `role-grants` or a sentence left to such tests: a search of the work item's directory for "grants" found none, and `apps/desktop/test/role-grants.test.ts` holds no line on a release or a version. Which sentence is meant is the caller's to name. | `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/trail/phases/phase-2.md` | the orchestrator |
| Whether the whole desktop suite, the typecheck and the built-app batch pass at the target: the round ran its two probes and no case of the build, as the label `unverified` in `gaps.md` hands it on. | `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/gaps.md` | the orchestrator, by the broad run `node scripts/gate.mjs` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_squash.test.ts`, in apps/desktop of a clone of the repository at 8455d3692 made with `git clone --no-local` in the round's scratch directory | 1 passed; printed `PROBE unreleasedOf after a squash of A: [1,2]` and `PROBE findReleasePullRequest for A after its squash: null` (finding 1) |
| `node scripts/test-in-electron.mjs test/test_tmp_closed.test.ts`, in apps/desktop of the same clone | 1 passed; printed `PROBE release given: 0.7.0 closed` and the paragraph's first line `This work item is one of release 0.7.0's, ...` (finding 2) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | exit 0; printed nothing |
