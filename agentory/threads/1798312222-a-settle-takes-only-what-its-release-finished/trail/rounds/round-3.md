# Review round 3: 1798312222-a-settle-takes-only-what-its-release-finished

```aicd
target: 84a31ff69, fixes 3eb88c54d..84a31ff69
```

`<clone>` below is the round's own clone at the target, and `<scratch>` is the round's scratch directory. Round 2 closed no finding, so this round has none to answer. It read `22eb38f02`, `af2e19d79` and `f87635243`, and the merge of the base, which git made with no resolution.

## Findings

### 1. The head of `settle-removal.ts` says a phase keeps its directory only beside a closed one, and the reader keeps it beside any filled cell

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle-removal.ts:7`
evidence: executed `git grep -n -E "beside (a|one) (closed|that is closed)" -- docs apps/desktop` and `node -e` over `planKeeps` in `<scratch>`; read `apps/desktop/src/daemon/plan-parts.ts:4`, `docs/architecture.md:470`
```

Why it matters: this work item wrote the sentence, and the rule it states was replaced by the fix of round 1's finding 2. `plan-parts.ts` and `docs/architecture.md` now say that one filled Status cell is enough. A plan whose cells read `in progress` and nothing closes no phase, and `planKeeps` keeps its directory for phases 1 and 2. So the sentence contradicts two others of the change and the code, which is the ground the inspection withheld on for `settle.ts:29`. Rounds 1 and 2 did not name it. The search prints two more places, a comment of `apps/desktop/test/part-records.ts` and a title of `apps/desktop/test/settle.test.ts`. Both describe the plan their case builds, which does hold a closed phase, and they stand.

```ts
// it, for a row of its `decisions.md`, a phase its `frame/plan.md` leaves open
// once one Status cell is filled (`plan-parts.ts#planKeeps`) or a reason its
```

```aicd
verdict: fixed 3704b4278
answer: The head of `settle-removal.ts` says the round's words, read against `plan-parts.ts#openPhases`, which names a phase once any Status cell is filled. The round's search still prints the comment of `apps/desktop/test/part-records.ts` and the title in `apps/desktop/test/settle.test.ts`, which describe a plan with a closed phase and stand. For the class, each sentence on what keeps a directory, what closes a phase or which release judges a work item was read in the files the work changed and in `docs`, chosen by words and so a sample. It found one more: `docs/architecture.md:643` and its Korean edition placed every work item merged in parts where its last part merged, and `release-settle-judgment-git.ts#mergeOrder` does so for a directory an earlier release shipped alone. Both now say that.
location: `apps/desktop/src/daemon/settle-removal.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. The texts say a date in eight digits closes no phase, and only one that opens with a year from 2000 to 2099 does not

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:470`, `docs/architecture.ko.md:470`, `apps/desktop/src/daemon/plan-parts.ts:18`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/frame/design.md:73`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md:60`
evidence: executed `node -e` over `openPhases` in `<scratch>`, with the texts `in progress since 27122026`, `12272026`, `19991231` and `20261227`
```

Why it matters: the first three close the phase and the last leaves it open. A person who writes the day or the month first reads in the documentation that a date is safe there, and the settle can then remove the directory of a part under way. The pattern is right as it stands, since a wider one would take more commit ids of digits alone for dates. The words are what to narrow. `changelog.md` says "a date such as `20261227`" beside its advice to write no such number, and stands.

```text
docs/architecture.md:470
  but for a date in eight digits that opens with the year, from 2000 to 2099, such as `20261227`, and a piece of a name joined by hyphens or underscores, such as a work item's directory

docs/architecture.ko.md:470
  2000년부터 2099년까지의 연도로 시작하는 `20261227` 같은 여덟 자리 날짜와,

plan-parts.ts:17
  underscore joins, such as a work item's directory or a session's id, and no
  date in eight digits that opens with a year from 2000 to 2099

frame/design.md H2
  neither a date in eight digits that opens with a year from 2000 to 2099 nor a piece of a name joined by a hyphen or an underscore

gaps.md, the entry on a `Status` cell
  A date in eight digits that opens with a year from 2000 to 2099, a work item's directory name and a session's whole id leave the phase open.
```

```aicd
verdict: fixed 3704b4278
answer: Each of the five places says a date in eight digits that opens with a year from 2000 to 2099, and the title of the case on the date in `apps/desktop/test/plan-parts.test.ts` says it too; the pattern stands. The comment in `plan-parts.ts` also names a date that opens with its day as one that reads as a commit's id. Cases that drive another program: none in `apps/desktop/test/plan-parts.test.ts`: a function called with text
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/plan-parts.ts`, `apps/desktop/test/plan-parts.test.ts`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/frame/design.md`, `agentory/threads/1798312222-a-settle-takes-only-what-its-release-finished/gaps.md`
```

## Confirmations

What matched: each part of the pattern at `apps/desktop/src/daemon/plan-parts.ts:44` is held by a case of `apps/desktop/test/plan-parts.test.ts`. Thirteen breaks were red and none survived: each half of each side of the word, the date, its end and its month and day, the ids of digits alone, the number after `deferred`, the deferral, the opening `done`, and both lengths.

What matched: no finished cell of the history changes sides. The 462 texts of `frame/plan.md` in it hold 841 filled Status cells, and the reader of the target closes the ones round 2's pattern closed, the three commits in digits alone among them.

What matched: the other changed sentences say what the code does. These are `changelog.md` lines 5 and 6, the rest of the entry on a `Status` cell in `gaps.md`, the plan's row on H2, and `settle.ts:29`, whose two lists are the ones the case on S13 in `apps/desktop/test/settle.test.ts` asserts.

`node apps/desktop/scripts/case-candidates.mjs --new` against the base printed no line.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the chain command's calls for the stages of a work item.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the loop over the steps a work item's records owe and the stages it runs.

One subject: `apps/desktop/test/build-stages.test.ts` the functions of `src/daemon/build-stages.ts` called with no daemon.

One subject: `apps/desktop/test/chain-judgments.test.ts` the daemon's chain where its rounds and fix passes are judged.

One subject: `apps/desktop/test/role-bundle-review.test.ts` what the role bundle tells the parties that review the work.

Cases that drive another program: none in `apps/desktop/test/plan-parts.test.ts`: a function called with text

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
| `node scripts/test-in-electron.mjs test/plan-parts.test.ts` in `<clone>/apps/desktop`, once with no break and once for each of 13 breaks of the pattern | 15 passed with no break; each break red |
| `node <scratch>/test_tmp_cells.cjs`: 31 Status texts, and the pattern of round 2 against the reader of the target over every plan of the history | open: `deferred`, `deferred to #7`, a date, a directory's name, a session's whole id; closes: `deferred #7`, `20261227a`, `de46b940`, a run's number. No cell of the history changes sides |
| `node -e` over `planKeeps`, with the cells `in progress` and nothing | kept for "phases 1 and 2" |
| `node -e` over `openPhases`, with four dates in eight digits beside a closed phase | `27122026`, `12272026` and `19991231` close it; `20261227` leaves it open |
