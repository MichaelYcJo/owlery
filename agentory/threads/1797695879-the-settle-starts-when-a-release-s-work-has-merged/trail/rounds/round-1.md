# Review round 1: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

```aicd
target: cc2a0586c against origin/release/v0.12.0
```

The round read issue #239 with its comments, `routing.md`, and the diff of `origin/release/v0.12.0...cc2a0586c` with the code it calls, before it opened the frame. It worked in a `git clone --no-local` of the branch at `cc2a0586c` in its scratch directory, written `<clone>` below, with the worktree's `node_modules` copied in. This is the first round, so no earlier round's coordinate was carried. The build's claims carried as claims: the breaks of the dialog's seam in `apps/desktop/src/renderer/repository-dialogs.ts`, which `trail/phases/phase-1.md` ran against the built-app case of `apps/desktop/test/menu-dialogs.test.ts`, and each phase's `agentic mutate` runs over the units the diff adds. The round did not run them again.

## Findings

### 1. A release whose tip holds a directory the daemon's settle keeps waits for ever, under a sentence that says the settle removes it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-settle.ts:107`, `apps/desktop/src/daemon/daemon-release-settle.ts:50`, `apps/desktop/src/daemon/release-close.ts:70`, `apps/desktop/test/daemon-release-settle.test.ts:318-333`, `apps/desktop/test/release-settle.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts` in `<clone>/apps/desktop` (the A7 case passed in each run of `## Probes` that did not break it); executed `git grep -n -F "the settle removes them" cc2a0586c -- apps docs`; read `apps/desktop/src/daemon/settle.ts:403-407`, `apps/desktop/src/daemon/settle-removal.ts:66-69`, `apps/desktop/src/daemon/settle-removal.ts:155-166`
```

Why it matters: the close and the settle read two different sets of directories at the tip. The close reads `settle.ts#readSettledAt` (`settle.ts:403-407`). It names as unsettled each directory of the release that no `decisions.md` row and no `gaps.md` reason keeps, and a directory the reader cannot read among them. The settle reads `settle-removal.ts#readRemoval` with the release's branch as its own branch (`daemon-release-settle.ts:50`). It also keeps a directory whose `routing.md` declares the release's branch (`settle-removal.ts:66-69`), and one the reader cannot read. Where every directory the close waits for is one of those, `settleStep` answers `nothing` at `release-settle.ts:107`. The close then keeps "Waits for the settle of the release: <directory> stands on `<branch>`, and the settle removes them." The tip does not move and nothing else starts a settle, so every later read does the same. With the setting on, the release never closes, and its row tells the person the opposite of what the daemon decided: the daemon's settle keeps that directory. For a directory that declares the release's branch, the sentence names no reason at all.

The case at `daemon-release-settle.test.ts:318` pins exactly this state. It gives `1-a` a `routing.md` that declares `release/v0.8.0`. After two more reads it asserts that no settle started and that the sentence still says the settle removes `1-a`. The same wait follows a settle that merged: a directory the removal keeps and the close counts stays at the new tip, the removal removes nothing there, and the close waits on it under the same sentence.

The frame asked for both halves. *Scope* item 4 has the removal keep the release branch's own work (`frame/design.md:51`). A7 has the release's sentence be the close's, "which names each such directory with the reader's reason" (`frame/design.md:92`). A7's example, a directory the reader cannot read, gets its reason. A directory that declares the release's branch gets none, and for both the sentence says the settle removes them.

The search printed the sentence at `release-close.ts:70` and its pins at `release-close.test.ts:44`, `release-close.test.ts:46`, `daemon-release-close.test.ts:249`, `view-release.test.ts:144` and `daemon-release-settle.test.ts:231`. The close's sentence stays right for a release whose setting is off, where a person's settle may still remove the directory. So the fix below gives the settle a sentence of its own and leaves the close's sentence and its pins as they stand. A search on the sentence's words is a sample, since another statement of the fact in other words escapes it. The fix changes A7's "the release's sentence is the close's", which takes a correction row. The other way out is to read the release's removal with no own branch (`readRemoval(..., null)`), since a release whose every work item merged has no work under way on its branch; that way changes *Scope* item 4 and takes a correction row too, and still leaves the unreadable directory to the fix below.

```ts
// apps/desktop/src/daemon/release-settle.ts
// settleStep takes the directories the removal keeps that the close waits for.
export function settleStep({ branch, openPullRequests, found, removes, kept }: { branch: string; openPullRequests: readonly OpenPullRequest[]; found: SettlePullRequest | null; removes: readonly string[]; kept: readonly SettleKept[] }): SettleStep {
  const settling = found?.state === "open" ? found.number : null;
  if (openPullRequests.some(({ number }) => number !== settling)) return { does: "nothing" };
  if (found?.state === "open") return { does: "say", says: settleSays.waits(found.number, branch) };
  if (removes.length === 0) return kept.length === 0 ? { does: "nothing" } : { does: "say", says: settleSays.keeps(kept) };
  if (found?.state === "closed") return { does: "say", says: settleSays.closed(found.number) };
  if (found?.state === "merged") return { does: "nothing" };
  return { does: "start" };
}

// in settleSays; joinedWithAnd is ./daemon-text's
  /** Every directory the close waits for is one the settle keeps, so no settle starts (A7). */
  keeps: (kept: readonly SettleKept[]): string => `The settle keeps ${joinedWithAnd(kept.map(({ directory, rows }) => `${directory} (${rows.map(({ why }) => why).join("; ")})`))}, which the release's close waits for, so Owlery starts no settle: settle the records by hand.`, // NAME NOT IN TREE: settleSays.keeps

// apps/desktop/src/daemon/daemon-release-settle.ts, startSettle
    const kept = removal.keeps.filter(({ directory }) => facts.unsettled.some((each) => each.directory === directory));
    const step = settleStep({ branch: release.branch, openPullRequests: facts.openPullRequests, found, removes: removal.removes, kept });
```

The A7 case at `daemon-release-settle.test.ts:318` then expects the settle's sentence, and the cases of `settleStep` in `release-settle.test.ts` pass `kept`.

```aicd
verdict: fixed 827ac1fab
answer: Applied the paste-ready fix after reading it against A7 as its correction row of `frame/plan.md` *Judgments of the run* has it, in my own words for the sentence: `release-settle.ts#settleStep` takes `kept`, and where the removal removes nothing it gives `settleSays.keeps(kept)`, "Owlery's settle keeps <directory> (<reasons>), which the close of the release waits for, so it starts no settle: mend or remove it by hand.", and nothing where `kept` holds none; `daemon-release-settle.ts#startSettle` hands it each directory of `readRemoval`'s keeps that `readSettledAt` names unsettled. `settleSays.keeps` is a sentence added to the body of `settleSays`, the settle's sentences that *Scope* item 8 places in `release-settle.ts`, so it adds no unit the frame does not hold. The close's own sentence and its pins stay, since it stays right with the setting off. The A7 case of `daemon-release-settle.test.ts` now expects the settle's sentence at every read, shown red with `agentic red --from feedac7f2` (it received "Waits for the settle of the release: agentory/threads/1-a stands on `release/v0.8.0`, and the settle removes them."); `release-settle.test.ts` gains the sentence's case, one and two directories, and the `settleStep` cases with `kept`. Mutation claim, `agentic mutate` under `release-settle.test.ts` for `release-settle.ts` and under the A7 case for `daemon-release-settle.ts`: the keeps branch made `nothing`, its guard made always `nothing`, the reasons joined by a comma, the pronoun fixed to "them", and the branch's `removes.length === 0` made never true, 5 of 5 red; the seam of `kept` between `startSettle` and `settleStep` broken by the filter made `true` and made `false`, 2 of 2 red; none survived. The finding's search, `git grep -n -F "the settle removes them" HEAD -- apps docs`, still prints `release-close.ts:70` with its pins `release-close.test.ts:44`, `release-close.test.ts:46`, `daemon-release-close.test.ts:249`, `view-release.test.ts:144` and `daemon-release-settle.test.ts:232`, which stand as the close's sentence with the setting off (A2), and the docstring of `settleStep` at `release-settle.ts:99`, which says the close would say it. The sentence of `docs/architecture.md` and its `.ko.md` edition, "The release's row in the dialog "Open a release" says what the settle waits for", now goes on to name each kept directory with its reason, and the work item's `changelog.md` says the same.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/changelog.md`
```

### 2. A settle owed after the release's pull request opened never starts where the person keeps the release's merge

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-release-close.ts:201`, `apps/desktop/src/daemon/daemon-release-close.ts:273-277`, `apps/desktop/test/daemon-release-settle.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-release-close.ts:201`, `apps/desktop/src/daemon/daemon-release-close.ts:273-277`, `apps/desktop/src/daemon/daemon-release-close.ts:319`, `apps/desktop/src/renderer/view/release.ts:62`; executed `grep -n "closing\|by: \"owlery\"\|releaseMerge" test/daemon-release-settle.test.ts` in `apps/desktop`, which printed the release of the file with `releaseMerge` by the person at line 138 and the wait for `closing` at line 268, and no case that reads a closing release's settle
```

Why it matters: *Scope* item 3 reads the settle "for a release that reads `open` or `closing`" (`frame/design.md:50`). A13 promises a settle for a later tip "Given a merged settle, and a later tip that holds a directory the removal removes, as after a work item made later for the release merged" (`frame/design.md:98`). A merged settle moves the release to `closing` in the same read: A12's case waits for `closing` with the release's pull request #92 open into `main` (`daemon-release-settle.test.ts:268`). From then on, `read` calls `openClose` only for a release that reads `open` (`daemon-release-close.ts:201`). `followClose` reaches `openClose` only through `merge` (`daemon-release-close.ts:319`), which runs only where Owlery holds the release's merge (`daemon-release-close.ts:273-277`). The dialog "Open a release" opens with the person holding that merge (`view/release.ts:62`). So under that default, a work item made later for the release merges into the release branch, its directory stands at the tip, and no settle starts. The release's row says that its pull request waits for the person's merge into `main`, and the person's merge carries the directory into `main`.

No case holds A13's first given. The A13 case reads an open release whose earlier settle's pull request is still open, and no case reads a closing release's settle. `trail/phases/phase-3.md` names the narrowing as a decision ("Where the person kept the release's merge, the close reads no work and no tip of a `closing` release, so no settle starts there"). *Scope* item 3 and A13 still state the closing release, and no correction row narrows them.

The fix, in sentences, since the reads it moves are several. Split the reads at the head of `openClose` into a method of `ReleaseCloseSubject` that both callers use: the fetch of the tip, the pull requests into the branch, the release's work items and `readSettledAt`. In `read`, for a release that reads `closing`, whose merge the person kept and whose repository's setting is on, call `startSettle` with those facts before `followClose`. Where it gives a sentence, keep it and skip `followClose` for that read. Do not run `closeOwed` there, since a pull request open into the release branch after the release's own merged would then hold the release from reading `closed`. Add a case to `daemon-release-settle.test.ts` that goes on from A12's run: a later work item's directory pushed to the release branch on the remote, its pull request merged, then the settle's branch of the new tip on the remote and the release's sentence naming the settle's pull request. The other way is a correction row that narrows *Scope* item 3 and A13 to a release that reads `open`, and to a `closing` one whose merge Owlery holds.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts, read(): the shape of the call, after the split
const opened = release.state === "open" ? await this.openClose(release, reach) : release;
if (opened !== null && opened.state === "closing" && reach.settles && releaseMergeOf(opened) !== "owlery" && (await this.settleOfClosing(opened, reach))) return; // NAME NOT IN TREE: settleOfClosing reads the facts, calls startSettle, keeps its sentence and answers whether it kept one
if (opened !== null) await this.followClose(opened, reach);
```

```aicd
verdict: fixed 717c86946
answer: Took the fix's way, not the correction row, in my own words and with no new method: `openClose` takes `reads`, `close` by default, and with `settle` it stops after the settle's read and never reads `closeOwed`; `followClose`, for an open release pull request whose merge the person kept, calls it there where `Reach.settles` holds and keeps the settle's sentence where it gives one, as `merge` reads the settle before Owlery's merge. A parameter of an existing method adds no unit, so no fold was owed. Departure from *Scope* item 3 and A13, for the orchestrator: a `closing` release whose pull request into the default branch already merged or was closed reads no settle, whoever holds its merge, as before this fix, since the read stands where that pull request reads open; the release branch's later tip then goes into no pull request of the release. The case "starts the settle of a closing release's tip while the release's pull request waits for the person's merge" of `daemon-release-settle.test.ts` reads a `closing` release with #92 open into `main`, sees the settle's branch of the tip and its #91 opened and kept over three reads, then the release's sentence again once #91 merged; it was shown red with `agentic red --from 827ac1fab` (it received "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit."). Mutation claim, `agentic mutate` of `daemon-release-close.ts` under `daemon-release-settle.test.ts` and `daemon-release-close.test.ts`: the new call taken out, red; `return release` after the settle's read made `return null`, red; the `reach.settles` guard dropped, the `reads === "settle"` return dropped, and the settle's sentence overwritten by the person's merge sentence each SURVIVED at 717c86946, none equivalent, since each changes a read or a sentence. Commit e10d12e04 closed the three: the case above now asserts that only the settle's sentence stood over two more reads, and the case "says that a closing release's pull request waits for the person's merge where its settle does nothing, and reads no settle with the setting off" holds #85 open into the release branch with the setting on, where the sentence stays the person's merge sentence, and the setting off, where no pull request into the branch is listed; run again under `daemon-release-settle.test.ts`, 3 of 3 red, the first two in the second case and the third in the first. Commit e90b0eec7 rewrapped the docstring of `followClose` and corrected the comment of `release-settle.ts`. The sentence of `trail/phases/phase-3.md` "Where the person kept the release's merge, the close reads no work and no tip of a `closing` release, so no settle starts there" held at its commit and is false of HEAD, which reads them while that release's pull request is open. The sentence of `docs/architecture.md` and its `.ko.md` edition that opens "The daemon reads whether the settle is owed in its read of the release's close" now adds "and again while the release's pull request into the default branch waits for its merge, whoever holds that merge", and the work item's `changelog.md` says the same.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/changelog.md`
```

## Confirmations

What matched: with the setting off, the change leaves the close as it was. `daemon-release-close.ts:238` calls `startSettle` only where `Reach.settles` holds, read from the store at `daemon-release-close.ts:200`. With the setting read on whatever the store held, the A2 case and the A16 case of `daemon-release-settle.test.ts` failed (`## Probes`, executed).

What matched: the trigger starts one settle for a tip, at later reads, after a restart and with `releases.json` written again. The settle keeps nothing in a store: its branch is named from the version and the tip (`release-settle.ts:21-23`), and each read finds the branch and the pull request again. With the branch's name taken from a random number in place of the tip, four cases failed, the A9 case of a restart and a lost release among them (`## Probes`, executed).

What matched: the close stops at the settle's sentence. With the `return null` after it dropped at `daemon-release-close.ts:242`, the A9 case failed (`## Probes`, executed). With the release's branch no longer handed to `readRemoval` at `daemon-release-settle.ts:50`, the A7 case failed (`## Probes`, executed).

What matched: what worked before still works. `github.ts:319-321` makes the same push and then writes the same upstream, in the order `pushBranch` made them before the split. `settle-removal.ts:200` reads `planSettle`'s directories through `readRemoval` with `of: "checkout"`, whose row reads "which this checkout stands on" as the earlier `ownWork` read (`settle-removal.ts:66-69`), and returns `NO_ROOT_SAYS` where no records root stands, as before (read).

What matched: the change does what the issue asks for its part. A repository's setting turns the settle on and off, the daemon starts it once the release's work has merged, its pull request opens, and cases hold the once-only start and the setting off. The parts the frame cut stand elsewhere: the merge of the settle's pull request is #1107's, whose body says the delegation it reads covers the settle's pull request (`gh issue view 1107`, read), the settle that judges is #1633 (`gh issue list`, read), and a target branch in the setting is `frame/questions.md` Q2's. The settle's pull request shows on the release's row and not on a work item's line, as the issue's re-triage of 2026-11-28 lets a settle that declares no work item do (`frame/design.md` *Scope*, out item 4).

What matched: the cases that drive a program they do not own wait on the state they read. Each case of `daemon-release-settle.test.ts` reads after `c.until` or `release(...)` waits for the lists. The built-app case at `menu-dialogs.test.ts:247` reads the store after the dialog closed, which the window does at `done`, sent after the store's write (`daemon-repositories.ts:159-163`). Its read of the box after the dialog opens again stands on the lists the daemon sends in the same call as that `done` (read).

Case candidate `view-settings.test.ts:87`, paired by its body with four cases of other files: it pins `SETTLES_SAYS`, a sentence a person reads, and the others pin other constants; the shared tokens are the shape of `expect(<constant>).toBe("<text>")`, so it stands.

Case candidate `release-settle-github.test.ts:181`, paired by its title with `release-close-github.test.ts:138`: each pins the call of its own finder, `findSettlePullRequest` from the settle's branch into the release's branch and `findReleasePullRequest` from the release's branch into the default branch, so it stands.

Case candidate `release-settle-github.test.ts:173`, paired by its title with `release-close-github.test.ts:123`: each pins its own parser, and `settlePullRequestOf` takes a pull request closed without a merge where `releasePullRequestOf` takes none, so it stands.

One subject: `apps/desktop/src/daemon/github.ts` it is the reach of the pull request stage and the watch to the person's git and `gh`, and `pushCommit` is the push `pushBranch` already made, split out.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page of markup, on the list of exceptions of `scripts/file-sizes.mjs`, and the change adds one field of the settings dialog.

One subject: `apps/desktop/test/menu-dialogs.test.ts` it holds the built-app cases of the dialogs the menus open, and the new case is of a repository's settings dialog, which the file's cases already open.

## Nits

| What differs | Location |
|---|---|
| The frame cites "the issue's comment of 2026-12-19" as asking it to cut the issue into parts. Issue #239 holds comments of 2026-12-01, 2026-12-05 and 2026-12-15 alone; the cut stands on the rule of `CLAUDE.md` the same policy row cites. | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/design.md:39` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the owner takes a setting with no target branch for the issue's first *Done when* item, which names one | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/questions.md` Q2 | a person |
| The settle's push and its `gh pr create` against GitHub; every run of the round reached a bare remote and a stand-in for `gh` | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/gaps.md` `## Not verified` | a person, by Q1 |
| The suite, the repository-wide lint and the typecheck at `cc2a0586c`: unverified, since the broad gate is not a round's | the work item's branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` at `<root>` | named `apps/desktop/src/daemon/github.ts` (816), `apps/desktop/src/renderer/index.html` (2029) and `apps/desktop/test/menu-dialogs.test.ts` (832) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` at `<root>` | printed three `paired` lines: `view-settings.test.ts:87` by its body, `release-settle-github.test.ts:181` and `:173` by their titles |
| Break: `settles: repository.settlesReleases === true` read as `settles: true` at `daemon-release-close.ts:200`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts` in `<clone>/apps/desktop` | 2 failed of 6: the A2 case and the case of a failed call and the setting turned off (A10, A14, A16) |
| Break: the `return null` after the settle's sentence dropped at `daemon-release-close.ts:242`; the same command | 1 failed of 6: the A9 case |
| Break: `readRemoval(reach.folder, facts.tip, null)` at `daemon-release-settle.ts:50`; the same command | 1 failed of 6: the A7 case |
| Break: `settleBranch(release.version, String(Math.random()).slice(2))` in place of the tip at `daemon-release-settle.ts:49`; the same command | 4 failed of 6: the A9 case, the A10/A14/A16 case, the A10/A11 case and the A5/A13 case |
| `git -c commit.gpgsign=true -c gpg.program=false -c user.name=x -c user.email=x@example.com commit-tree <tree> -p HEAD -m probe` in `<clone>`, `<tree>` being HEAD's tree | exit 0 and nothing on stderr: `git commit-tree` 2.54.0 asked no signing program, as *Scope* out item 5 states |
