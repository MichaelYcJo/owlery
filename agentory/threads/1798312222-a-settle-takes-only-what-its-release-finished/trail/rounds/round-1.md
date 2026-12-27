# Review round 1: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: 3aefd6845 against origin/release/next
```

`<clone>` below is the round's own clone at the target, and `<scratch>` is the round's scratch directory. The probes called the settle's readers of the target and of the base side by side, over repositories git made for each case.

## Findings

### 1. The second release's settle hands the settler the earlier release's directories again where the earlier release's tag stands on the remote alone

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/earlier-releases.ts:63`, `apps/desktop/src/daemon/daemon-release-close.ts:366`, `apps/desktop/src/daemon/release-close-github.ts:39`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_no_local_tag.test.ts` in `<clone>/apps/desktop`, `node <scratch>/test_tmp_cases.cjs`, the row P3, and `git grep -n -e --no-tags -- apps/desktop/src`; read `apps/desktop/src/daemon/release-close-github.ts:211`, `apps/desktop/src/daemon/worktree-bases.ts:102`
```

Why it matters: the first *Done when* item of #1744 is that the second release's settle reads none of the directories the earlier release kept. `earlierReleases` reads the release tags the clone holds. Each fetch the daemon makes passes `--no-tags`, and the composing of a draft's note alone brings a tag, the draft's own. `tagRelease` returns at a remote tag on the merge commit without bringing it. `docs/architecture.md`, in the rule that opens "Once every work item of a release", says that a release reads `closed` once the remote holds its tag, "whoever made them". So a release that a person merged and tagged on GitHub, or that another machine's Owlery tagged, closes with no tag in this clone. Unless somebody fetches tags in the clone, the next release then reads no earlier release at all.

A probe of the daemon took the change's own case on this and deleted the tag from the clone alone. The settler's prompt then named `1-a` and `2-b`, the earlier release's directories, beside `3-c`, where it names `3-c` alone with the tag. The clone still held no tag once the settle's pull request stood. P3 shows the same through the reader, and the base reads the same, so #1744's harm stands as it was in that state. The settler is handed the earlier release's rule changes and memo rows once more, and the close waits for its finished directories. The rules the change wrote in `docs/architecture.md` and the first bullet of `changelog.md` promise otherwise and name no such condition.

The fix brings the tags the clone lacks before the settle is read. It fetches only names the clone does not hold, so no local tag is moved and none stops the fetch, and `openClose` is the one place, since `merge` calls it first. A failed list or fetch throws, and the close keeps its sentence and its hold as for a failed fetch of the branch. The settle command reads a person's clone and stays as it is.

```ts
// apps/desktop/src/daemon/release-close-github.ts, below fetchTip
/** Brings each release tag of the remote whose name the clone does not hold into the clone, never by force and with no other ref: a release a person or another machine tagged leaves its tag on the remote alone, and the settle reads the earlier releases from the clone's tags (`earlier-releases.ts`). */
export async function fetchReleaseTags(git: ReleaseGit, remote: string): Promise<void> {
  const held = new Set((await git(["tag", "--no-column", "--list", "v[0-9]*"])).split("\n"));
  const lacks = (await git(["ls-remote", "--tags", "--refs", remote, "refs/tags/v[0-9]*"])).split("\n").flatMap((line) => {
    const ref = line.split("\t")[1];
    return ref === undefined || held.has(ref.slice("refs/tags/".length)) ? [] : [`${ref}:${ref}`];
  });
  if (lacks.length > 0) await git(["fetch", "--no-tags", "--no-write-fetch-head", "--no-recurse-submodules", remote, ...lacks]);
}

// apps/desktop/src/daemon/daemon-release-close.ts, openClose, after the line that fetches the tip
    await fetchReleaseTags(git, asRead.remote);

// The case, in daemon-release-settle-judgment.test.ts: the one that opens "hands the settler the work of the release alone",
// with `git(w.repo, "tag", "-d", "v0.7.0")` after the push of the tag.
```

```aicd
verdict: fixed 252bec66a
answer: The finding holds. The close lists the release tags of the clone and of the remote and fetches each whose name the clone lacks, never by force. The round's code is written into the body of `openClose` and not as `fetchReleaseTags`, since the frame names no such unit; it takes the pattern from `earlier-releases.ts#RELEASE_TAGS`, so one place spells it, and it runs once the number's step gives nothing to wait for and before the settle's first read, so a close that waits for its number asks the remote nothing more. The case on S1 in `daemon-release-settle-judgment.test.ts` runs the daemon in three states: the tag in the clone, on the remote alone, and on another commit in the clone. The second is red with the fetch taken out, where the prompt names `1-a`, `2-b` and `3-c`, and the third with the filter on the names taken out, where git refuses the fetch and no settle comes. In the third the tag stands where it stood after the settle. The case that ends (A12) in `daemon-release-settle.test.ts` now refuses the reader's own list of the tags, `tag --no-column --sort`, since the close lists the tags first. The evidence's `git grep -n -e --no-tags -- apps/desktop/src` still prints each fetch the round read, which stands since each names the refs it takes, and the new one beside them. Cases that drive another program: `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler the work of the release alone", in each of its three states: the reads of the settler's starts, of its prompt and of the clone's tag stand on the daemon having begun the judgment and opened the settle's pull request, shown reached by the wait for that pull request's sentence; `apps/desktop/test/daemon-release-settle.test.ts` "says git's words, keeps the hold and starts no settle": the return of git's answers stands on the close having met the refusal, shown reached by the wait for `fatal: refused`, and the reads of the holds and of the calls stand on a later read of the close, shown reached by the wait for `#85`
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/earlier-releases.ts`, `apps/desktop/test/daemon-release-settle-judgment.test.ts`, `apps/desktop/test/daemon-release-settle.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/changelog.md`
```

### 2. A settle removes the directory of unfinished work where the open phase's Status cell holds `in progress` or a dash

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/plan-parts.ts:54`, `apps/desktop/src/daemon/plan-parts.ts:11`, `docs/architecture.md:467`, `docs/architecture.ko.md:467`, `apps/desktop/test/plan-parts.test.ts:12`
evidence: executed `node <scratch>/test_tmp_cases.cjs`, the row P1, `node <scratch>/test_tmp_fixed.cjs`, and `git grep -n -E "any text (closes|in a Status)|Status cell is empty|names its commit or" -- apps/desktop/src apps/desktop/test docs`
```

Why it matters: `docs/architecture.md` says "The directory stays for the phase until its cell names its commit or `deferred #<issue>`", the row in the window says the same, and so does `changelog.md`. The reader takes any text as closed. A plan whose phase 1 names a commit and whose phase 2 reads `in progress` therefore names no open part. The probe P1 shows such a directory handed to the settler and in the list the settle removes, and the same for a cell that holds `-`, an HTML comment or a non-breaking space. A person who follows the row, and marks the phase as under way until its commit stands, loses the records the next part is built from. The two sentences of the change disagree as well: `plan-parts.ts` says "any text in a Status cell closes a phase".

H2 and S9 of `frame/design.md` chose that reading, and the row on H2 of `frame/plan.md` *Alternatives considered* gives the ground "keeping too much loses nothing". That ground argues for the other side here. The one reason to take more than a commit is that builders write `done` by hand: two directories of release 0.21.0 do, and a reader that refused the word would keep both. The reader below keeps `done`, a commit with or without backticks and `deferred`, and leaves every other text open. Over this repository's history it gives the same directories as the target at each of the release tips read, and it keeps the four of P1. H2 and S9 owe the same correction. The empty cells of `apps/desktop/role-bundle/agents/inspector.md` and of the bundle's `skills/implement/SKILL.md` say how a builder names a part and stay true.

The search above printed the statements below; it is a search on words, so a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/plan-parts.ts
/** What closes a phase in its Status cell: a commit's id, with or without backticks, the word that hands the phase to an issue, or a cell that opens with `done`, as builders write by hand. Any other text, such as `in progress` or a dash, leaves it open. */
const CLOSES = /\b[0-9a-f]{7,40}\b|\bdeferred\b|^done\b/iu;

//   in openPhases
  const phases: { name: string; status: string }[] = [];
      if (read && at > top + 1 && name !== "") phases.push({ name, status: cells[status + Math.max(0, cells.length - head.length)] ?? "" });
  return phases.some(({ status }) => status !== "") ? phases.filter(({ status }) => !CLOSES.test(status)).map(({ name }) => name) : [];

//   the head comment: "So any text in a Status cell closes a phase, a commit with no backticks among them, and a plan ..."
// So a cell that names no commit, hands the phase to no issue and does not
// open with `done` leaves the phase open, whatever it says, and a plan with
// no such table, or whose cells are all empty, names no part.
//   the docstring of openPhases: "none where no phase is open or none is closed" becomes "none where no phase is open or every cell is empty"

// docs/architecture.md:467
//   "holds a phase whose Status cell is empty beside one whose cell is not" becomes
//   "holds a phase whose Status cell names no commit, hands the phase to no issue and does not open with `done`, in a table where one cell at least is filled"
//   "until its cell names its commit or `deferred #<issue>`" becomes "until its cell names its commit or `deferred #<issue>`, or opens with `done`"
// docs/architecture.ko.md:467
//   "Status 칸이 빈 phase와 그 칸이 비지 않은 phase가 함께 있는 동안에도 남고" becomes
//   "Status 칸이 하나라도 채워져 있고, 그 칸이 커밋을 담지도 이슈로 넘기지도 `done`으로 시작하지도 않는 phase가 있는 동안에도 남고"
//   "그렇게 칸이 빈 phase와" becomes "그런 phase와"
//   "그 phase의 칸이 커밋이나 `deferred #<issue>`를 담을 때까지" becomes "그 phase의 칸이 커밋이나 `deferred #<issue>`를 담거나 `done`으로 시작할 때까지"

// apps/desktop/test/plan-parts.test.ts, the first case, whose title then says "names no commit, no issue and no `done`"
    for (const status of ["in progress", "-", "<!-- open -->"]) expect(openPhases(planOf("`0123abcd`", status)), status).toEqual(["2"]);
```

```aicd
verdict: fixed d6e3cf6e9
answer: The finding holds. A Status cell closes its phase where it holds a commit's id or the word `deferred`, or opens with `done`; any other text leaves the phase open, and a plan names a part once one cell is filled. The pattern stands in the body of `openPhases` and not as the module's `CLOSES`, since the frame names no such unit, and it takes an id of up to 64 digits, as `release-close-github.ts` reads one of a repository of SHA-256, where the round's stopped at 40. The fix replaces the comparison with an empty cell. What that comparison handled, each held by a case of `plan-parts.test.ts`: an empty cell and a row that ends before the column, open; a commit with and without backticks, `deferred #7` and `done`, closed; every cell empty, no part; every cell closed, no part. Dropped: any other text as closed, which is the defect. A plan none of whose filled cells closes a phase, as one that says `merged`, named the empty phase before and names each phase now, so nothing kept before goes. The docs say the rule in one sentence of their own in both editions, in place of the round's longer clauses. Eight mutants of the pattern and of the condition are red, none survived. The evidence's search still prints `plan-parts.ts`, `part-records.ts` and `plan-parts.test.ts` on what the row says, which stands since a commit or `deferred #<issue>` is what a person writes there, the docstring of `openPhases` on a plan whose cells are all empty, and `plan-record.ts` with `plan-record.test.ts`, which state `readPhases`' own rule. `trail/phases/phase-3.md` says that the reader is judged against H2, "whose question is whether that cell is empty", and that an open phase counted from the row's start "would read as closed"; both were true of its commit, and HEAD asks whether the cell closes the phase. H2, S9 and S10 of `frame/design.md` and the row on H2 of `frame/plan.md` still state the old rule, and the hand-back gives their new text. Cases that drive another program: none in `apps/desktop/test/plan-parts.test.ts`: functions called with text
location: `apps/desktop/src/daemon/plan-parts.ts`, `apps/desktop/test/plan-parts.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/changelog.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md`
```

### 3. A later part's ceiling counts the earlier part's rounds where the branch round 1 names is gone, though the branch the part merges into holds them

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain/part-bounds.ts:19`, `apps/desktop/src/daemon/chain/standing.ts:374`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/frame/design.md:29`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md:35`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_base_gone.test.ts` in `<clone>/apps/desktop`, at the target and with the fix below; read `apps/desktop/src/daemon/daemon-chain-run.ts:429`, `apps/desktop/src/daemon/daemon-pull-request.ts:341`
```

Why it matters: the second *Done when* item of #2010 is that the ceiling counts the rounds of the part under review. The count is read from `Standing.baseHead`, the commit of the base that round 1's record names. Where each release has a branch of its own, that name is the first release's branch, which is commonly deleted once its release shipped, and the later part merges into the next release's branch. The name then resolves to nothing, `baseHead` is null, and every round counts.

In the probe the first part ran rounds 1 to 4, the branch it names is deleted, and the branch the work item stores holds the first part's records. The chain command stops at round 6, the second round of the later part, with `"step":"ceiling","ceiling":6`. With the named branch standing it hands the fix pass there, and the ceiling is 10. So a pane's chain stops for the person early, which is the symptom the issue names, and the daemon's chain settles the findings of the part's second round as its last. The count of the `undecided` verdicts goes the same way.

*Cases left out* of `frame/design.md` leaves the case out on the ground that "such a branch can open no pull request until its base reads", and `gaps.md` *Not done* repeats it. That ground does not hold. In the probe the same chain went on through round 7, the gate and the inspection to `cleared`, because the chain falls back to the stored base, and the pull request's stage takes its base from the same place. The two sentences then cover only a work item none of whose bases names a commit.

`standingOf` is already handed the bases the caller stores. The fix reads the earlier part's records at the first of them that names a commit, where the recorded one names none. With it, the probe gives 4 earlier rounds and a ceiling of 10 in both states, and the ten cases of `merged-rounds.test.ts` pass. A part whose round 1 names its base by a commit stays as `gaps.md` says.

```ts
// apps/desktop/src/daemon/chain/standing.ts, standingOf, below the line that gives baseHead
  // An earlier part's records stand in the base the caller stores too, where the branch round 1's record names is gone, as a release's own branch is once it shipped.
  const partHead = baseHead ?? (await firstNamed(worktree, stored, asked));
//   and in the value it returns, below `baseHead,`
    partHead,

// apps/desktop/src/daemon/chain/step.ts, Standing, below baseHead
  /** The commit an earlier part's records are read at (`part-bounds.ts`): `baseHead`, or, where that is null, the commit of the first base the caller stores that names one, and null where none does. */
  partHead: string | null;

// apps/desktop/src/daemon/chain/part-bounds.ts, whose two `Pick`s then name "partHead" in place of "baseHead"
  const earlier = await earlierRound(worktree, { ...standing, baseHead: standing.partHead });
  return (await earlierUndecided(worktree, { ...standing, baseHead: standing.partHead })) + ceiling;

// The test literals of a Standing gain `partHead: null`: build-stages, chain-failed-gate, chain-skeletons, chain-settlement,
// chain and gate-failure-stages, each apps/desktop/test/<name>.test.ts, and the picks of merged-rounds.test.ts.
// The case, in merged-rounds.test.ts: the one that opens "stops a later part's fix passes", with the later part's base stored as a
// second branch at `main` and `main` deleted.
// frame/design.md, Cases left out, and gaps.md, Not done: "A later part none of whose bases, the one round 1 names and the ones the
// work item stores, names a commit the repository holds".
```

```aicd
verdict: fixed 273a60831
answer: The finding holds. `standingOf` gives `partHead`, the round's: the commit of the base round 1 names, and where that is null, of the first stored base that names one. In my own words, `merged-rounds.ts#earlierRound` and `#earlierUndecided` take `partHead` themselves, where the round had `part-bounds.ts` hand it to them as `baseHead`: `build-stages.ts#fixPassStage` calls `earlierRound` too, to tell an earlier part's settlement, and would have kept the fault. The case in `merged-rounds.test.ts` that opens "counts the part's own rounds and" holds the branch gone with a stored branch and with a stored commit, a stored base that lacks the first part, no base at all, and the named base read before a stored one while it stands; it ends on the chain command, which hands the fix pass at round 6. It is red with `partHead` as `baseHead` alone and with the stored bases read first; no mutant survived. The other test files gain the member in their literals of a `Standing`. *Not done* of `gaps.md` is reworded; *Cases left out* and H5 of `frame/design.md` still state the old rule, and the hand-back gives their new text. Cases that drive another program: none in `apps/desktop/test/merged-rounds.test.ts`: the chain command, each run awaited to its exit, and functions; none in `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-failed-gate.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/chain-skeletons.test.ts`, `apps/desktop/test/gate-failure-stages.test.ts`, `apps/desktop/test/pr-check-records.test.ts`, `apps/desktop/test/stages-before-build.test.ts`: one member of a literal each
location: `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/src/daemon/chain/part-bounds.ts`, `apps/desktop/src/daemon/merged-rounds.ts`, `apps/desktop/test/merged-rounds.test.ts`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md`
```

### 4. The rule changes of a part added to a work item that an earlier release shipped whole reach no settler

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/settle.ts:221`, `apps/desktop/src/daemon/settle.ts:309`, `apps/desktop/src/daemon/settle.ts:470`
evidence: executed `node <scratch>/test_tmp_cases.cjs`, the rows P2a and P2b, and `node <scratch>/test_tmp_fixed.cjs`; read `apps/desktop/src/daemon/settle.ts:212`
```

Why it matters: `docs/architecture.md` says that "a work item merged in parts is judged by the settle of the release that finishes it", and `changelog.md` says it to the person. In the probe, release 1 ships a directory whose plan is closed and which an open memo row keeps. Release 2 adds a phase to its plan and a rule to its design, and finishes it. While the phase is open the directory is kept, as it should be. Once it is closed, the target judges the directory in no release, waits for it in none, and removes it. The base handed it to release 2's settler. `shippedWhole` asks whether some earlier tree named no open part, and an earlier tree did, so the later part counts as shipped before it existed. S14 of `frame/design.md` rules on a directory that was finished and stayed so, and says nothing of one that was opened again. The new rule then reaches no policy document, and the settle's words name the directory as removed work like any other.

A person comes to it where the first part shipped with its later part named nowhere and another row kept the directory, or where a closed item gets a further phase.

The fix counts a directory as shipped whole only where its plan is still the one that tree holds. An edit of the memo or of `decisions.md` alone keeps it shipped, as the case on a line of the memo asks. With it, P2b waits for the directory and judges it, and every other probe row reads as before. It leaves out a work item with no plan at all, whose later part only the memo's row can name.

```ts
// apps/desktop/src/daemon/settle.ts
//   the docstring: "one of the trees that hold the directory holds it with the plan the commit read holds, and with no part still to merge named ..."
function shippedWhole(shipped: readonly ShippedIn[], id: string, plan: string | undefined, textOf: (object: string) => string): boolean {
  return shipped.some(({ tree, ids, held }) => {
    if (!ids.has(id) || held.files[PLAN_PATH].get(id) !== plan) return false;
    // the rest as it stands

//   the two calls
    !shippedWhole(shipped, id, head.files[PLAN_PATH].get(id), blob)
    if (shippedWhole(shipped, id, head.files[PLAN_PATH].get(id), readBack)) continue;

// The case, in settle.test.ts and release-settle-judgment-git.test.ts: release 1 ships a plan with phase 1 closed and an open
// memo row of the person's; release 2 adds phase 2, closes it and the row; the directory is then the release's and is judged.
```

```aicd
verdict: fixed bd58c098e
answer: The finding holds, and the round's fix is taken: a tree shipped the directory whole only where it holds the plan the commit read holds. It adds a guard, so the reading of a tree's plan and memo stands. Two things follow that the round did not name. The plan an earlier release shipped is read only where it is the plan of the commit too, so an unreadable one that changed since stops the close no longer; the case on that stop now holds it for the memo, says that a changed plan asks nothing of it, and `readCommit` no longer reads the changed plan. And an edit of a shipped plan that adds no part has a later release judge the directory again, which `gaps.md` *Not done* names beside the case the fix does not reach, a part that only the memo's row names while the plan did not change. The cases of `settle.test.ts` and `release-settle-judgment-git.test.ts` that open "keeps, and then waits for and lists" and "judges a work item that shipped whole and kept" hold the round's P2b through both releases. Four mutants, the guard, each call's plan and the memos of the batch, are red; none survived. S13, S14 and H4 of `frame/design.md` state the old rule, and the hand-back gives their new text. Cases that drive another program: none in `apps/desktop/test/settle.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`: functions of the daemon called on repositories git made, each awaited
location: `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/release-settle-judgment-git.ts`, `apps/desktop/test/settle.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/changelog.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md`
```

### 5. The settle command names a later release as the one a branch cut for an older one goes on from

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:646`, `apps/desktop/test/settle.test.ts:667`
evidence: executed `node <scratch>/test_tmp_cases.cjs`, the rows P4 and P4b, and `git grep -n -F "are those added since" -- apps/desktop docs`
```

Why it matters: on a branch cut from the tag `v0.1.0` after `v0.2.0` was tagged on the default branch, the command prints "The release's work items are those added since v0.2.0". The branch holds nothing of `v0.2.0`, and its own list holds the work since `v0.1.0`. The base printed `v0.1.0`. The list under the sentence is right, so the sentence alone tells the person a wrong bound. H1 gives `since` as the tag of the highest version, and the sentence was written for a bound that one tag gives. The search printed one place in the code, and the case that pins it holds the words in a pattern.

```ts
// apps/desktop/src/daemon/settle.ts:646, the second arm
`The release's work items are those that no release up to ${reading.since} shipped, and those that shipped before with a part still to merge and name none now.`

// apps/desktop/test/settle.test.ts:667, the pattern's opening
/\nThe release's work items are those that no release up to v0\.1\.0 shipped, and those that shipped before with a part still to merge and name none now\.\n\n.../u
```

```aicd
verdict: fixed bd58c098e
answer: The finding holds. The sentence opens as the round's, and its second half is in my own words, since finding 4 widened it: "The release's work items are those that no release up to <tag> shipped, and those that shipped with a part still to merge, or with another plan, and name no such part now." The case that pins it is red on another word there. The evidence's search prints nothing. Cases that drive another program: none in `apps/desktop/test/settle.test.ts`: as in the close of finding 4
location: `apps/desktop/src/daemon/settle.ts`, `apps/desktop/test/settle.test.ts`
```

## Confirmations

What matched: the change does what the two issues ask where the release's tag stands in the clone. #1744's S1 to S5 read so for a merge commit, a squash and a rebase in the probes and in the cases of `apps/desktop/test/settle.test.ts` and `apps/desktop/test/release-settle-judgment-git.test.ts`, and the daemon's case is the one of `apps/desktop/test/daemon-release-settle-judgment.test.ts:208`. #2010's first item is held by `apps/desktop/test/daemon-release-settle.test.ts:119` and its second by the case of `apps/desktop/test/merged-rounds.test.ts` that opens "stops a later part's fix passes" and by `apps/desktop/test/chain-judgments.test.ts:300`. Findings 1 to 4 say where it does not.

What matched: the change stays inside what the issues ask. Each changed source file is one that `frame/design.md` *Scope* names or a caller that passes the count of H5 on, and the subject of a release's bound stands in `apps/desktop/src/daemon/earlier-releases.ts`, the part still to merge in `plan-parts.ts` and the part's ceilings in `chain/part-bounds.ts`, as the frame placed them.

What matched: the seams the change touches hold. At `origin/release/next` the target's reader keeps `1798184517-a-role-sessions-findings-reach-the-person` with "phases 5 and 6 of frame/plan.md are open" and its open memo row, removes nothing, judges `1798314459` alone where the base judged seven, and leaves the two-part work item out of the judgment at the tip that `v0.21.0` merged, where the base handed it over. `roundBounds` and `rulingsCeiling` throw git's words where git cannot read the base, so a read that failed once stops the step and is no count of 0 (`apps/desktop/src/daemon/merged-rounds.ts:93`).

The gaps of the frame that the build filled read as sound: the order of merges bounded by every earlier tree, the tags in version order, the stop with git's words at a shipped plan git cannot read, the link at `frame`, the second read of the judgment with the unfinished directories in it, the note of a chain's second finding in a later part's fix pass, and the texts of the proofer's and the inspector's definitions. So do the three rows `left to the build` of `frame/plan.md`: the words of the row name what H3 asks, the table is read beside `readPhases` through the same walk, and one module gives the two ceilings to both chains. Both editions of the three documents say one thing, and each row of `## Rule changes` stands in the document it names.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no candidate waits for a word.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs, to which the change adds the part's bounds at the two places that compared a round with the ceiling.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon, one more case of the fix pass's prompt among them.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged, one more case of a settlement at the ceiling among them.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work, two more sentences of those texts among them.

Cases that drive another program:

- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler the work of the release alone": the reads of the settler's starts and prompt stand on the daemon having begun the judgment and opened the settle's pull request, shown reached by the wait for that pull request's sentence at line 218
- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler no work item with a part still to merge": the reads of the prompt, of the remote's branch and of the pull request's body stand on the settle's pull request being open, shown reached by the wait for its sentence at line 248
- `apps/desktop/test/daemon-release-settle.test.ts` "keeps the directory of a work item with a part still to merge": the reads of the settle's branch and body stand on its pull request being open, shown reached by the wait at line 131; the reads of the release's own pull request and of the branch stand on the release closing, shown reached by the wait at line 139
- `apps/desktop/test/daemon-release-settle.test.ts` "says git's words, keeps the hold and starts no settle": the return of git's answers stands on the close having met the refusal, shown reached by the wait at line 515; the reads of the holds and of the calls stand on a later read of the close, shown reached by the wait at line 518
- `apps/desktop/test/chain-judgments.test.ts` "counts the rounds of a later part alone toward its ceiling": the reads of the stages and of the prompts stand on the chain having stopped, shown reached by the wait at line 307
- `apps/desktop/test/chain-inspection.test.ts` "rules on the first two undecided verdicts of a later part": the reads of the sessions started stand on the chain having rested, shown reached by the wait at line 246
- `apps/desktop/test/chain-memo.test.ts` "stops before the gate over an open row that says no kind": the reads of each start's end stand on the chain having stopped or rested, shown reached by the helper that starts it, at lines 60, 63 and 66
- none in `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/memo-hold.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/settle.test.ts`: functions of the daemon called on repositories git made, each awaited; `apps/desktop/test/merged-rounds.test.ts`: the chain command, each run awaited to its exit; `apps/desktop/test/chain-failed-gate.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/chain-turn.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/memo-openings.test.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`: functions and texts alone; `apps/desktop/test/later-part.ts`, `apps/desktop/test/part-records.ts`, `apps/desktop/test/shipped-release.ts`: helpers that run git to its end or build texts

## Nits

| What differs | Location |
|---|---|
| *Cases left out* names a later part whose base names no commit, and leaves out the one `gaps.md` *Not done* names beside it: a later part whose round 1 names its base by a commit, as for a base's name with a `+` or a `#`, has every round counted | `frame/design.md` *Cases left out* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the files that read phase 4's change and that no run of a phase held at the target pass there. A search of `apps/desktop/test` for the units the phase changed and for the counts of git's processes gives the files the hand-back lists | row 4 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_cases.cjs`, P1: the Status cells of an open phase beside a closed one | the empty cell alone keeps the directory; `in progress`, `-`, an HTML comment and a non-breaking space are judged and removed |
| the same, P2a and P2b: a directory shipped whole and kept, then opened again and finished in the next release | `at the base:` waited for and judged by the second release; `at the target:` kept while open, then judged by none and removed |
| the same, P3: the earlier release's tag deleted from the clone | `at the base:` and `at the target:` alike `since` null, and the kept directory of the earlier release judged again |
| the same, P4 and P4b: a branch cut from `v0.1.0` after `v0.2.0` | `at the base:` `since` `v0.1.0`; `at the target:` `since` `v0.2.0`, in the command's sentence too |
| the same, P5: three releases squashed in a row, a work item in parts finished in the third | judged once, by the third, and the directory kept whole by the second judged by no later one |
| `node <scratch>/test_tmp_fixed.cjs`, the same cases over the readers with the fixes of findings 2 and 4 | P1's four are kept, P2b is waited for and judged, every other row unchanged |
| `node <scratch>/test_tmp_real.cjs`, the readers over this repository at `origin/release/next`, at the tips that `v0.19.6`, `v0.19.7`, `v0.20.0` and `v0.21.0` merged, and at `v0.13.0` | removes nothing at `origin/release/next`, keeps `1798184517` for its phases 5 and 6, and judges no directory an earlier release shipped whole |
| `node <scratch>/test_tmp_time.cjs`, the time of the read of the tags with 48 tags on a loaded machine | 310 to 386 ms of the daemon's thread, against 43 to 84 ms at the base |
| `node scripts/test-in-electron.mjs test/test_tmp_no_local_tag.test.ts` in `<clone>/apps/desktop`: the daemon's settle of a second release, with the earlier release's tag in the clone and on the remote alone | with it, the settler is handed `3-c`; without it, `1-a`, `2-b` and `3-c`, and the clone holds no tag at the end |
| `node scripts/test-in-electron.mjs test/test_tmp_base_gone.test.ts` there: a later part after four rounds, with the branch round 1 names standing and deleted, the stored base holding the first part in both | standing: ceiling 10, a fix pass at round 6; deleted: ceiling 6, the step `ceiling` at round 6; both chains then reach `cleared` at round 7 |
| the same with the fix of finding 3 in the clone, and `test/merged-rounds.test.ts` | ceiling 10 in both states; 12 cases passed |
| `node scripts/test-in-electron.mjs` on the five changed daemon files, `--testNamePattern="2010\|1744"`, with every session of the stand-in for the agent 2 s late | 5 of 6 passed; the case of `chain-inspection.test.ts` ran past its one wait of 30 s, which spans its nine sessions and so 18 s of the delay |
| the same for `chain-inspection.test.ts` and `chain-judgments.test.ts` with the first session alone 2 s late | both passed, so each read stands on its wait |
