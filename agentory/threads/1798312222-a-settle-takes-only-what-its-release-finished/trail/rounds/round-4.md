# Review round 4: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: 3400bd837, fixes 84a31ff69..3400bd837
```

`<scratch>` below is the round's scratch directory. The range changes comments, documents, records and one case's title, and no code.

## Findings

### 1. Two comments say an unfinished directory is read, and one an earlier release shipped and nobody changed since is not

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:375`, `apps/desktop/src/daemon/release-settle-judgment-git.ts:123`
evidence: executed `node <scratch>/test_tmp_reads.cjs`; read `apps/desktop/src/daemon/settle.ts:425`, `apps/desktop/src/daemon/settle.ts:391`
```

Why it matters: this work item wrote both sentences, and the code contradicts both. `CommitReading.directories` is said to hold each directory "without those an earlier release shipped whole". `readCommit` also leaves out each directory whose plan and memo stand as an earlier release shipped them, and that one can be unfinished. The comment of `readCommit` itself says so, sixteen lines below. `readJudgmentTip` says that with `unfinished` true "a directory whose records name such a part is read too". In the probe, `v0.1.0` ships `1-part` with phase 2 open and nothing changes it. `readCommit` with `released` false gives no directory, and `readJudgmentTip` with `unfinished` true gives none.

The behaviour is right: such a directory is kept, and a memo the settler rewrote has changed, so it is read. Only the words are to mend.

```ts
// settle.ts, CommitReading.directories
  /** Each directory under `<root>/threads/` at the commit, in the order git lists them; where `readCommit` was asked to leave them out, without those an earlier release shipped whole and without those whose plan and memo stand as an earlier release shipped them, unfinished ones among them. An entry there that is no directory and no link, a file among them, is none. */

// release-settle-judgment-git.ts, readJudgmentTip
 * hold last, in text order. With `unfinished` true, a directory whose records
 * name such a part is read too, but for one whose plan and memo stand as an
 * earlier release shipped them, as the read of the judgment's own commit
 * needs it: a settler may have rewritten a memo into one that names a part. Where the commit holds no
```

```aicd
verdict: fixed 39cef5fe1
answer: Both comments hold the round's words, read against `settle.ts#readCommit`, which leaves out a directory whose plan and memo stand as an earlier release shipped them.
```

### 2. Three texts say a settled release holds nothing the settle removes, or that the close names all of it, and a directory an earlier release kept is removed unnamed

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:640`, `docs/architecture.ko.md:640`, `apps/desktop/src/daemon/settle.ts:43`, `apps/desktop/src/daemon/release-close.ts:214`
evidence: executed `node <scratch>/test_tmp_reads.cjs`; read `apps/desktop/src/daemon/release-close.ts:277`
```

Why it matters: the sentences are older than this work, and on an integration branch it makes them false. In the probe, `v0.1.0` keeps `2-kept` for a row of the person's, and the row is closed in the next release. `readSettledAt` names nothing, so the release reads settled, and `readRemoval` removes `2-kept`. That is S1 of `frame/design.md` and the entry of `gaps.md` *Not done* on a directory an earlier release kept. The head of `settle.ts` still says a settled commit "holds no directory the settle would remove". The documentation says the close's sentence "names each directory the settle removes", and `closeSays.settleWaits` names the ones the close waits for. A person who reads the release's row then finds more directories in the settle's pull request than the row named.

```text
docs/architecture.md:640
  While it waits, the close's sentence on the release's row names each directory it waits for that the settle removes and says what settles it:

docs/architecture.ko.md:640
  기다리는 동안 릴리스의 줄에 놓이는 닫는 일의 문장은 그 일이 기다리는 작업 폴더 가운데 settle이 지우는 것을 하나씩 이름 붙이고, 무엇이 그것을 settle하는지 말합니다.

settle.ts, the head
  `readSettledAt` reads through it whether the release the commit holds is settled, which is whether no directory of the release stands there that no row keeps (issue #1107, `frame/design.md` H2), and the removal reads through it what it removes (issue #139), a directory an earlier release shipped whole and that no row keeps now among them, so the two read one rule of what keeps a directory.

release-close.ts, closeMergeOwed
  its head holds no directory the close waits for (`unsettled`, H2)
```

```aicd
verdict: fixed 39cef5fe1
answer: The rule in both editions of `docs/architecture.md`, the head of `settle.ts` and the comment on `closeMergeOwed` hold the round's words. No neighbouring sentence turned false.
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/src/daemon/settle-removal.ts:7` says "once one Status cell is filled", which is the condition of `plan-parts.ts#openPhases`. The search of that finding prints the comment of `apps/desktop/test/part-records.ts` and the title in `apps/desktop/test/settle.test.ts` alone, and both describe a plan that holds a closed phase.

```aicd
confirms: round-3#2
```
What holds: `docs/architecture.md:470` and its Korean edition, the head of `plan-parts.ts`, H2 and the entry of `gaps.md` each say a date in eight digits that opens with a year from 2000 to 2099, which is what the pattern leaves out. The pattern is unchanged, and round 3 ran the four dates on it.

What matched: `docs/architecture.md:643` and its Korean edition. `release-settle-judgment-git.ts#mergeOrder` places a directory of `continued` at each commit that changed it, and the last one stands; every other directory is placed at the first commit that added its `routing.md`. Of the directories a judgment reads, `continued` holds exactly those an earlier release shipped, since one shipped whole is not read.

What matched: the two sentences of `frame/design.md`. *Scope* item 3 agrees with `readJudgmentTip`, which leaves an unfinished directory out, and with the comment of `settle.ts` that the release of the first part lists the work item without judging it. The first row of *Rule changes* says "shipped whole", as `docs/architecture.md:637` and `shippedWhole` do.

What matched: the sentences this round was asked to list. They were not found by a search for one wording. A script printed every comment, whole, of these files, and each was read against the code:

- `settle.ts`, `settle-removal.ts`, `plan-parts.ts`, `earlier-releases.ts`, `release-settle-judgment-git.ts`, `closing-memo.ts`, `memo-openings.ts`, `plan-record.ts`, `daemon-release-close.ts` and `daemon-release-settle-judgment.ts` of `apps/desktop/src/daemon/`, and `apps/desktop/src/shared/protocol-settle.ts`: every comment
- the other source files the work changed, which bound the rounds of a part: every comment line the work added or rewrote
- `part-records.ts`, `shipped-release.ts`, `later-part.ts`, `settle.test.ts`, `settle-removal.test.ts`, `release-settle-judgment-git.test.ts`, `daemon-release-settle-judgment.test.ts` and `daemon-release-settle.test.ts` of `apps/desktop/test/`: every comment, the longest by their opening
- `changelog.md`: every sentence
- `docs/`, the English edition: each sentence that names a settle, a work item's directory, a Status cell, a phase or a part, in each paragraph that names a settle, a directory of records or a Status cell. This one list is chosen by words, so it is a sample
- `docs/`, the Korean edition: the sentences the work added or rewrote, and of line 640 its first half. The rest of that edition was not read in this round

The sentences that state the three facts, by place:

| Fact | Where it is stated | Read against the code |
|---|---|---|
| What keeps a directory | `settle.ts` lines 1, 63, 258, 264, 355, 357, 381, 506 and 598; `settle-removal.ts` lines 1 and 142; `closing-memo.ts` lines 1 and 100; `plan-parts.ts` lines 1 and 69; `protocol-settle.ts` lines 1 and 9; `docs/architecture.md` lines 434, 470, 473, 479 and 640; `docs/roadmap.md` line 157; `docs/design.md` line 504; `changelog.md` | hold, but for the head of `settle.ts` and `docs/architecture.md` line 640, which finding 2 names |
| What closes a phase | `plan-parts.ts` lines 1, 33 and 69, for the settle; `plan-record.ts` lines 1, 39 and 92, for the order of the build, which takes fewer spellings and says that the settle asks another question; `docs/architecture.md` line 470; `changelog.md` | hold |
| Which release lists, judges, waits for or orders a work item | `settle.ts` lines 1, 213, 264, 336, 361, 375, 377, 381 and 506; `earlier-releases.ts` lines 1 and 45; `release-settle-judgment-git.ts` lines 1, 76 and 110; `daemon-release-settle-judgment.ts` line 147; `daemon-release-close.ts` lines 140, 301 and 408; `docs/architecture.md` lines 637, 640 and 643; `docs/roadmap.md` line 157; `changelog.md` | hold, but for the ones findings 1 and 2 name |

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the chain command's calls for the stages of a work item.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work.

Cases that drive another program: none in `apps/desktop/test/plan-parts.test.ts`: a function called with text, whose title alone changed

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the merged tree | rows 1 to 6 of `gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_reads.cjs`: `v0.1.0` ships `1-part`, whose phase 2 is open, and `2-kept`, whose row of the person's is closed after the tag; the readers bundled at `84a31ff69`, whose code is the target's | `readCommit` with `released` false: no directory. `readJudgmentTip` with `unfinished` true: none. `readSettledAt`: nothing unsettled. `readRemoval`: removes `2-kept`, keeps `1-part` |
