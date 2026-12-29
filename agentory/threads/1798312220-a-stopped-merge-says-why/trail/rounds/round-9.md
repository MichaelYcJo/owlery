# Review round 9: 1798312220-a-stopped-merge-says-why

```aicd
target: 1a4877294426209e827ba1676c3e1b1a89f3eda4, fixes 6897cda40534346ef9f0b9be08f2663e2845595d..1a4877294426209e827ba1676c3e1b1a89f3eda4
```

## Findings

### 1. A release that closes calls the person to the pull request of late work whose merge they gave Owlery

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close.ts:107`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r9.test.ts -t A6b`
regression: round-8#1
```

Why it matters: the hold of #1739 keeps this work out of the release until its tag stands, and Owlery merges it afterwards by itself. The close leaves such a pull request out by the number the store holds (`release-hold.ts#heldBack`), so one that an agent opened in a pane is another person's until the watch finds it. The close is read every two minutes and that look runs at most once in five, so most such pull requests meet a read. Before the fix of `round-8#1` that read called nobody. Now the notification says "The pull request waits for you", and the row it opens says that the close waits for this pull request to merge or close. A person who does as told merges the late work into the release that closes, whose head moves and whose checks start again, or closes a pull request that was right.

`changelog.md` and `gaps.md` say this, so it is known. The frame's S13 has a close that waits for work still to merge carry no mark. The state is narrow and ends by itself, so it is a `should`, and the stop of round 3 puts it off unless the orchestrator takes it. The text below was tried in a clone: the stop is gone in that case, its file passes, and a pull request of nobody's work is still told.

```ts
// apps/desktop/src/daemon/release-close-github.ts, the end of PULLS_JQ: the branch, and none for one of a fork
repository: .base.repo.full_name, head: (if .head.repo.full_name == .base.repo.full_name then .head.ref else null end)}";
// #pullRequestsIntoOf reads it as `branch: string | null` and gives it with each open one:
read.push({ /* as before */ branch: typeof value.head === "string" ? value.head : null });
open: open.map(({ number, title, branch }) => ({ number, title, ...(branch === null ? {} : { branch }) }))

// apps/desktop/src/daemon/release-close.ts, OpenPullRequest gains
/** The branch it merges, or absent where GitHub names none or it stands in a fork. */
branch?: string;
/** Whether it is of a work item the release's hold keeps back, whose pull request the store does not hold yet. */
late?: true;
// #closeOwed
const others = openPullRequests.filter(({ number: open, late }) => late !== true && live.every(({ pullRequest }) => pullRequest?.number !== open)).map(({ number: open }) => open);

// apps/desktop/src/daemon/daemon-release-close.ts#openClose
const lateBranches = new Set(this.uses.store.workItems().flatMap(({ item }) => (held.workItems.has(item.id) && item.branch !== null ? [item.branch] : [])));
const openPullRequests = pulls.open.filter(({ number }) => !held.pullRequests.has(number)).map((each) => ({ ...each, ...(each.branch !== undefined && lateBranches.has(each.branch) ? { late: true as const } : {}) }));

// apps/desktop/test/daemon-release-hold.test.ts, the case A6b: `openSecond` lists #2 with `head: second.branch`, and the case ends with
expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : [])).flatMap(({ close }) => close?.stops ?? [])).toEqual([]);
```

With it, the second half of the bullet "Once the close has begun, a notification can name a wait that ends by itself" goes from `changelog.md`, and "The other is of a work item …" from `gaps.md`.

```aicd
verdict: deferred #2006
answer: Put off by the stop of round 3, which has a fix pass take a `must` alone. The call is false for five minutes at most, `changelog.md` and `gaps.md` name it, and #2006 holds it with what a person who follows it loses and the fix this round tried.
```

## Confirmations

```aicd
confirms: round-8#1
```
What holds: the three states of that finding are each told once, run again with its own probes at the target. A release whose last work item was archived is told at the tip, also over the read that lifts the hold. A pull request of nobody's work beside the release's is told at its number, and so is the settle's own pull request that a commit left behind.

```aicd
confirms: round-8#2
```
What holds: the words are "For an hour Owlery could not go on with the release's close" (`apps/desktop/src/shared/release-stops.ts:19`), and `changelog.md`, H3, `user-flow.md` and both editions of `docs/architecture.md` say a read or a write.

```aicd
confirms: round-8#3
```
What holds: the bullet speaks of a refused commit alone, and says which other reasons can still offer the merge on GitHub.

What matched, the five departures from round 8's text, each by what the person sees:

- What `begun` means. It reads the hold that ever began, and is false only where the person's close of the settle's pull request lifted it. By round 8's text, the read after the lift would have dropped the stop it had just told. `daemon-release-close.ts#hold` forgets who lifted a hold as it begins again, so a close that goes on at a new tip has begun again.
- A hold that still keeps other work back is no stop. It delays the word by one read and no more. That read lifts the hold, and the next one finds either late work still to merge, whose own line says so, or nothing left, which is told.
- A pull request the store holds as merged calls nobody. A merged one never opens again, so nothing is left untold. One of an archived work item is still told, which is right, since nobody follows it.
- The place is the number opened first. A second one beside it tells nobody and stands in the row. Once the first is gone, the second is told. The number cannot be taken for a tip or a head.
- The settle's pull request closed since the list was read (`release-settle.ts#settleStep`). `found` prefers an open one, then a merged one, so `closed` means that none of that branch is open. The person is told of the settle that stopped, at the tip, and not first of another's pull request. One that merged since still reads as another's for that read, as `changelog.md` says.

What matched: the merge 6f026adc7. Its difference from git's own merge is the resolution of six files, the kind's comment, two cases and the texts, and no line of either side is lost. A signature that failed is `settle` at the tip and `tag` at the merge commit. Another failure of a settle that signs is a read that failed. The next tries come sooner than the hour of `unread`, so several have failed by the time that hour is told. A refused signature is asked again within the hour and told once, since its place stays.

What matched: the merge 471f51dbc. `ready` holds both sides' fields, `releaseStopsTold` and `changing`, with both sentences. A daemon with no window waits for a read of a release's close under way, then hands on what is gathered, then asks to exit (`daemon-clients.ts#idled`). The stop that read finds is in the lists, and so gathered, before the read ends. A stop of a later read is found by the next daemon and told by the window that starts it, as `changelog.md` says. A stop that stands in the store as a daemon starts is not told again.

One subject: `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/daemon-release-close.test.ts` are the four files the notice names. The fixes of this range change none of them, and each holds the subject round 8 gave it.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs `release-close.test.ts:224` with `release-settle.test.ts:169`. Both stand: one judges the merge of the release's pull request and the other that of the settle's, by two functions whose holds differ at the tip.

Cases that drive another program:

- `apps/desktop/test/daemon-release-close-stops.test.ts` "carries one stop at the tip while": the archive stands on the sentence that #91's check runs, shown reached by the wait in `close`, and the restore on two reads after the lift, shown reached by the waits in `close` and `readsMore`
- the same file "carries none for a pull request open into the branch before the close has begun", "carries the stop at the number of the settle's pull request" and "carries none for a pull request open into the branch once the person stopped the close": each new list of pull requests, each new tip and the close of #91 stands on the sentence or the stop before it, shown reached by the wait in `close` or `stopped`
- the same file "waits for the read of a release's close under way": the window leaves while the read is held, shown reached by the wait on the file `held`, and what was told is read once the daemon asked to exit, shown reached by the wait on `exits`. Its pause of 600 ms measures that no exit comes
- `apps/desktop/test/daemon-release-hold.test.ts` "lifts the hold once": the added read stands on the sentence that names #91, shown reached by the wait before it
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes nothing where the settler's commit was signed" and "makes and pushes no tag where the signature fails": each added read stands on the sentence of the signature, shown reached by the wait in `release`
- none in `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-close-stops.test.ts`, `apps/desktop/test/release-settle.test.ts`: values alone

## Nits

| What differs | Location |
|---|---|
| "Both were read in the code" and the sentence after it name one of the two as met by a run. The tree's own case A6b meets the other too | `gaps.md`, the bullet "A release can tell of a pull request that ends by itself" |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS shows a release's notification | `apps/desktop/src/daemon/notifier.ts` | the person, in a signed app |

## Probes

Each command runs in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r8.test.ts -t "P1\|P2\|P3"`, round 8's probes | 3 passed. Each tells once "The pull request waits for you" |
| `node scripts/test-in-electron.mjs test/test_tmp_r9.test.ts -t A6b`, a copy of `daemon-release-hold.test.ts` that prints the stops | 1 passed. The late work's pull request #2 gives `held` at `#2` until the watch finds it, as finding 1 says |
| the fix of finding 1 in the clone, then that copy whole | 6 passed, and the case gives no stop |
| the same fix with `release-close.test.ts`, `release-close-github.test.ts` and `daemon-release-close-stops.test.ts`, one after another | 26, 18 and 14 passed |
| the idle exit that asks for no read under way (`daemon-clients.ts#idled`), with `daemon-release-close-stops.test.ts -t S16` | the case fails: the daemon asks to exit while the close is read |
