# Review round 1: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

```iadd
target: 97dcee54 against origin/release/v0.6.0
```

The round read the branch against `origin/release/v0.6.0` at `3cad5ca9`, three dots, so the two merges of the base bring nothing into the diff. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and the four phase records whole at the target. The work item holds no `changelog.md` yet, and no earlier round. The facts carried rather than established again: G6's counts and phase 1's sample of the text places; phase 2's account that each test file runs in a process of its own, and that a site names the source's line under Electron (`test/built-app.ts:182`, `:565`, `:770` in its run on the real path); and phase 4's counts of `process` and `timer`.

## Findings

### 1. A case's `beforeEach` or `afterEach` under a suite of its own is recorded as the last suite's alone

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/case-times.mjs:76-85`, `apps/desktop/scripts/case-times.mjs:138-141`, `apps/desktop/scripts/case-times.mjs:18-21`, `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:89`, `apps/desktop/test/case-times.test.ts:148`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe` (the first row of `## Probes`); read `node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js:2608-2639`, `:2550-2566`
```

Why it matters: H1 gives one `hooks` entry for each kind of hook on a case, its `ms` running from Vitest's report of the kind's start to its report of its end. G3 says the runner reports "one start before the first hook of a kind on a suite or a case, and one end after the last". For `beforeEach` and `afterEach` that does not hold. `callSuiteHook` (`chunk-artifact.js:2613-2636`) calls itself for each suite around the case, and each level that holds a hook reports its own start and end through `updateSuiteHookState(currentTask, …)`, all of them on the case. `onHookStart` (`case-times.mjs:77-79`) sets the entry anew at each start, so the record keeps the last level's span and drops the others.

Every file loads the setup file `running-case.ts`, whose `beforeEach` stands at the file's level. So in every file whose suite holds a `beforeEach` of its own, each case's `beforeEach` entry leaves out the file-level hooks. For `afterEach` the order is reversed, and the suite's own `afterEach` is the part dropped. `grep -rlE '^\s+(beforeEach|afterEach)\(' apps/desktop/test --include=*.test.ts` names 38 test files, a search for one spelling and so a sample.

The probe ran a file-level `beforeEach` that awaits 800 ms and a suite whose `beforeEach` does nothing. The case under the suite was recorded as `{"of": "nested > nested case", "kind": "beforeEach", "ms": 0}`, and the case at the file's level as 699 ms. `case-times.test.ts:148` hands the reporter one start and one end for each entity, so no case can see this.

Within one try, the kind's time is the sum of the spans its reports give. Vitest runs a case's hooks again at each retry (`chunk-artifact.js:2935`), so summed spans add the tries, as the case's own `ms` adds them. The fix reaches H1's `ms` sentence of `hooks` and the reporter's comment at `case-times.mjs:18-21`, which state the one span:

```js
  /** @param {HookContext} context */
  onHookStart(context) {
    const key = `${context.entity.id}\0${context.name}`;
    const before = this.hooks.get(key);
    // Vitest reports a case's `beforeEach` and `afterEach` once for each suite around it that holds one, each on the case, so the kind's time is the sum of the spans.
    const spent = before === undefined ? 0 : before.spent + (before.end === null ? 0 : before.end - before.start);
    this.hooks.set(key, { context, start: this.now(), end: null, spent });
  }
```

and in `recordOf`, `ms: end === null ? null : spent + end - start`, with the `Map`'s typedef given `spent: number`. A case of `case-times.test.ts` hands one case two starts and two ends of `beforeEach` and reads the sum. H1's sentence then reads: "`ms` is the sum of the times from each of Vitest's reports of that kind's start to its report of its end, as Vitest reports a case's `beforeEach` and `afterEach` once for each suite around the case that holds one".

```iadd
verdict: fixed fad61801
answer: The fold at 85959e9c moved hook times off the reporter's clock (G12, H1 `hooks`), so the fix replaces the mechanism instead of summing spans. The new setup file `apps/desktop/test/hook-times.ts`, named first among every project's setup files, puts a timing function in place of each hook of `getHooks` at the file's first `beforeAll`. The record now holds one entry per hook run, `{ file, of, at, kind, order, ms, state }`, so a case's `beforeEach` held by the file and one held by its suite are two entries; `hook-times.test.ts` "gives a case's `beforeEach` held by its suite and the one held by the file an entry each" holds that. The replaced lines of `case-times.mjs` handled five kinds of input. The start and end of a kind on a file, a suite or a case are kept, as one entry per run (`hook-times.test.ts`'s first two cases). A start with no end and Vitest's hook-limit message in the entity's errors (cut) is kept as the wrapper's reading of that message ("names a hook Vitest ended at its limit cut"). A start with no end otherwise (failed) is kept ("… and a hook that threw failed"). A null time where no end came is kept as a run not settled (`case-times.test.ts`'s hooks case, the `afterAll` with `ms` null). An end with no start is dropped, since no report is read any more. Mutation: 10 one-change mutants of `hook-times.ts` under `hook-times.test.ts` at 4eab7f35, all red. Removed with grounds: the guard skipping the module's own hook and its argument, which change nothing because a file's `beforeAll` is called once and that call has begun (f2812388); and the catch of a synchronous throw, which no hook Vitest holds gives, since Vitest builds each to give back a promise (4eab7f35). Added case lines: a cleanup's limit, which `Object.assign` carries over (f2812388), and a hook that throws, timed (99af5605). Gap filled, for the framer: a run stands from its call as `failed` with `ms` null until it settles, where H1 names no state for a run that has not settled. The record of `case-times.mjs:18-21` that the finding names now reads its comment from the meta (fad61801).
location: `apps/desktop/test/hook-times.ts`, `apps/desktop/test/hook-times.test.ts`, `apps/desktop/test/recorded-times.ts`, `apps/desktop/vitest.config.mts`
```

### 2. The record's hook times are not good to about 100 ms, and a case's time is not the time its limit bounds

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:89`, `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:27`, `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/plan.md:37`, `apps/desktop/scripts/case-times.mjs:18-21`, `apps/desktop/scripts/case-times.mjs:125`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe` (the first row of `## Probes`); executed `git grep -n -F '100 ms' -- agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took apps/desktop/scripts/case-times.mjs docs`; read `node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js:2841-2865`, `:2921`, `:3052`, `apps/desktop/test/layers.test.ts:122-213`
```

Why it matters: H1 says a hook's `ms` is "read on the reporter's clock to within about 100 ms (G3)". The `chosen` row of `frame/plan.md` *Alternatives considered* that times each hook on the reporter's clock rests on the same bound. #1142 derives the hook limits from this record (H1's *Read by*), so a hook time that reads short leads it to set the limit too low.

The bound holds only for a hook that yields to its worker's event loop. The worker sends its reports through `throttle(sendTasksUpdate, 100)` (`chunk-artifact.js:2841-2857`). A report made within 100 ms of the last send waits on a `setTimeout`. A hook that blocks the event loop gives that timer no turn, so the hook's start goes out with its end. The probe's file-level `beforeAll` blocked for 1500 ms and the suite's `beforeAll` for 1200 ms. Both were recorded `"ms": 0, "state": "passed"`. The tree holds such a hook: the `beforeAll` of `layers.test.ts:122-213` runs its own vitest through `spawnSync` with a timeout of 60 s. The throttle can also add a delay to the end report alone, so a hook can read up to about 100 ms over its length. The recorded time is therefore neither the hook's length nor a bound below it. Phase 2's probe of G3 timed hooks that yielded, 1000 ms read as 901 ms and 250 ms read as 151 ms, and no hook that blocked.

`cases[].ms` is paired with `limitMs` in H1, and the limit bounds one try's body. Vitest's duration starts before the case's `beforeEach` (`chunk-artifact.js:2921`) and is set after its `afterEach`, its cleanups and every retry (`:3052`). The probe's case whose body took 5 ms after a `beforeEach` of 800 ms was recorded `"ms": 806.9, "limitMs": 5000`. So a reader that sets a case's limit from `ms` counts the case's hooks in it, which the record also lists under `hooks`.

The command above printed the H1 cell, G3, the `chosen` row and phase 2's record, which no later step acts on. A search on these words is a sample under contract rules 12 and 19. Whether the reporter should keep this clock or time each hook in the test file's process is the framer's choice. The `rejected` row against a setup file that wraps the hook functions says "a mechanism no record of a defect asks for", and the probe above is such a record. Where the frame keeps the reporter's clock, H1's sentences read:

```text
`ms` is its time as Vitest measured it, from before the case's `beforeEach` hooks to after its `afterEach` hooks, over every try, where `limitMs` bounds one try's body alone; or `null` for a skipped case.
...
`ms` is the time from Vitest's report of that kind's start to its report of its end, read on the reporter's clock (G3). A hook that yields to its worker's event loop reads to within about 100 ms of its length. A hook that blocks the event loop, as one that runs `spawnSync` does, can read as short as 0 ms whatever its length, so a hook's `ms` is no figure to set its limit from. `ms` is `null` where no end was reported.
```

G3's sentence "So the reporter reads a hook's time on its own clock to within about 100 ms" takes the same limit. The `chosen` row's failure scenario names it, and the reporter's comment at `case-times.mjs:18-21` names it in one sentence.

```iadd
verdict: fixed fad61801
answer: A hook that blocks its process is now timed whole in its own process. On the real path under Electron at 4eab7f35, `OWLERY_CASE_TIMES=<scratch>/final-real.json OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/waits.test.ts test/slowed-page.test.ts test/layers.test.ts` passed 16 cases. It recorded the `beforeAll` of `waits.test.ts`, which runs its fixture through `spawnSync`, at 2248 ms, and that of `layers.test.ts` at 1414 ms, where the reporter's clock read such hooks as 0 ms. This answers G12's probe, which ran in plain Node. A case's `ms` is now its longest try of its body, timed by the wrapper of `running-case.ts` that Vitest calls under the case's limit, so it is the time `limitMs` bounds. `running-case-mark.test.ts` "holds the time of the body … and none of the case's hooks" holds it, with a `beforeEach` of 150 ms and a body of 40 ms. The replaced reading of Vitest's duration handled three inputs. A passed or failed case's time becomes the body's time (that case, and `case-times.test.ts`'s first case, whose duration is set 800 ms past the body). A skipped case keeps a null time (the first case). A case with no result keeps a null time (the second case). A case whose body never ran, as one whose hook threw, now has a null time (the first case). The fold rewrote H1, G3 and the `chosen` rows, and the reporter's comment now states both readings. Mutation: 2 of 2 of `running-case.ts`'s body time under `running-case-mark.test.ts`, and 7 of 7 of `case-times.mjs` under `case-times.test.ts`, all red at f2812388.
location: `apps/desktop/test/running-case.ts`, `apps/desktop/test/running-case-mark.test.ts`, `apps/desktop/test/hook-times.ts`
```

### 3. A cut case whose wait's `read` throws, or gives a value JSON cannot write, loses Vitest's line and is recorded `failed`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/waits.ts:137-141`, `apps/desktop/test/waits.ts:45-49`, `apps/desktop/test/running-case.ts:77-84`, `apps/desktop/test/waits-calls.test.ts`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe-meta/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-meta` (the third row of `## Probes`)
```

Why it matters: this is a new failure path of every case Vitest ends at its limit. `running-case.ts:78-83` appends `awaitedLines(awaited, now)` to the message of Vitest's error inside its `catch`. `awaitedLines` calls each pending call's `last()`, which is the caller's `read`, and passes its value to `shown`, whose `JSON.stringify` throws on a circular value or a `BigInt`. Where either throws, the `catch` throws that error in place of Vitest's. The case's failure then names neither its limit nor its waits. The reporter reads no `Test timed out in` and records the case `failed` with no `awaiting`, which is the opposite of what A1 and H1's `cut` state.

The probe ran the setup file and `waits.ts` of the target in plain Node. A case cut at 400 ms whose `read` throws once the case has polled printed `Error: the read's own error`, at `last waits.ts:93` under `awaitedLines waits.ts:139`. A case whose `read` gives a circular object printed `TypeError: Converting circular structure to JSON`. The record held both as `"state": "failed"` with no `awaiting`. The plain cut case beside them printed Vitest's line and the naming, and was recorded `cut`. Before this change, a cut case never called `read`. The `read`s of the tree that run a command or read a file at the cut, such as `commitsIn(a.worktree)` at `daemon-word.test.ts:512` and `read("child")` at `chain-gate.test.ts:65`, can throw once their case's folder is gone. No case of `waits-calls.test.ts` hands `awaitedLines` a `last` that throws.

The ran-out message of `until` (`waits.ts:64`) also calls `shown(read())`. That code stood before this change, and the helper below covers it too:

```ts
/** The last value a wait read, as a message names it, or why it could not be read, so naming a wait never puts another error in place of the one it names. */
function lastShown(read: () => unknown): string {
  try {
    return shown(read());
  } catch (error) {
    return `not readable: reading it threw ${error instanceof Error ? error.message : String(error)}`;
  }
}
```

In `awaitedLines`, `; the last value read was ${lastShown(last)}` replaces `shown(last())`. A case of `waits-calls.test.ts` hands `awaitedLines` one wait whose `last` throws and one whose `last` gives a circular value, and reads Vitest's line kept, both named, and no throw.

```iadd
verdict: fixed c7a3b46c
answer: The guard stands in the body of the existing `shown` of `waits.ts`, which now takes the reader and gives `not readable: <reason>` where the read throws or its value has no JSON. It is used both for the naming of a cut case and for the message of a wait that ran out, so no new name was added where the round proposed `lastShown`; A1's words "or that the value could not be read" are the fold's. `waits-calls.test.ts` "names a wait whose last value cannot be read …" hands `awaitedLines` a `last` that throws and one that gives a circular value, and reads both named and no throw. "names a wait that ran out whose `read` throws …" holds the ran-out message. Mutation: 2 of 2 one-change mutants of `shown`'s guard under `waits-calls.test.ts`, red at f2812388.
```

### 4. The lister lists no bound handed to `endNow`, a wait of its own outside `waits.ts`

```iadd
severity: should
kind: frame gap
location: `apps/desktop/scripts/limits.mjs:17-39`, `apps/desktop/test/built-app.ts:236-252`, `apps/desktop/test/memory.ts:625`, `apps/desktop/test/memory.ts:672`, `apps/desktop/test/built-app.ts:685-688`, `apps/desktop/test/built-app.test.ts:38-42`
evidence: executed `node apps/desktop/scripts/limits.mjs` from the repository's top (618 lines, exit 0) and `grep -E 'memory.ts:(62[0-9]|67[0-9])|built-app.test.ts:(3[0-9]|4[0-4])|built-app.ts:(68[0-9]|69[0-2])'` over its output; executed `git grep -nE '(Date\.now|performance\.now)\(\) *\+ *[A-Za-z0-9_]' -- apps/desktop/test apps/desktop/scripts ':!apps/desktop/test/fixtures'` and `git grep -n 'endNow(' -- apps/desktop/test apps/desktop/scripts`
```

Why it matters: *Scope* item 4 and the issue ask for one command that lists every place that sets a limit. #1142 reads its class from that command (H3's *Read by*). `endNow(pids, ms)` at `built-app.ts:236` signals the processes, then blocks until they end or `ms` passes, and kills what is left. Its own comment calls it "A wait that does not go through `waits.ts`". So the `ms` its callers hand it bounds how long the harness waits on a process that hangs. The callers are `endNow(panes, 2_000)` at `memory.ts:625`, `endNow(left, 2_000)` at `memory.ts:672`, `endNow(…, APP_END_MS)` at `built-app.ts:685-688`, and the three bounds of `built-app.test.ts:38-42`.

The lister prints none of them. It prints only the `clock` lines inside `endNow` (`built-app.ts:247` and `:249`), and `figure` for `APP_END_MS` where the constant is declared. The two literal `2_000`s of `memory.ts` stand in no line. H3's kinds follow a bound only into `until` and `within` of `waits.ts` (`wait`) and into a `timeout` of `node:child_process` (`process`). The frame names no kind for a bound handed to a wait the suite writes for itself, does not put such a bound out of the class, and leaves no `left to the build` row for it. The command above found three deadlines computed from a clock: `endNow`, `BuiltApp#reload` at `built-app.ts:549`, which the lister follows as a `wait`, and `built-app-navigation.test.ts:51`, whose bound is a constant the lister prints as a `figure`. That search for one spelling is a sample, and a deadline written in other words escapes it.

The choice the frame leaves open:

```text
Whether a bound handed to a function the suite writes for itself that waits
on a clock outside `waits.ts`, as `endNow` of `built-app.ts` does, is a place
of H3: a root that `wait` or a kind of its own follows as `wait` follows a
bound, so the callers' bounds and the defaults of such a function's
parameters are listed; or a place left out of the class, with the reason
named in *Scope* Out and `## Not done`.
```

```iadd
verdict: fixed 64a684e3
answer: H3's `wait`, as the fold at 85959e9c states it, now also starts from each function under the read folders that computes a deadline by adding its own parameter (a property of it, or a name its patterns bind, alone or inside an expression) to a call of `Date.now` or `performance.now`, on either side of `+`. That function's callers' bounds and its parameter's default are listed through the same search as `until`, and one search over both roots keeps one entry for a function both reach, as `BuiltApp#reload`. It stops at a deadline computed from a variable that holds the clock's reading (as `began + ms` in `waits.ts#polled`), at a difference, and at a clock other than those two. `node apps/desktop/scripts/limits.mjs` from the repository's top at 4eab7f35 exited 0 and now prints `built-app.test.ts:38` `5_000`, `:41` `300`, `:42` `2_000`, `built-app.ts:687` `APP_END_MS`, and `memory.ts:625` and `:672` `2_000`. The `endNow` of the tree has no default, so no default line stands for it. The finding's search `git grep -nE '(Date\.now|performance\.now)\(\) *\+ *[A-Za-z0-9_]' -- apps/desktop/test apps/desktop/scripts ':!apps/desktop/test/fixtures'` names `endNow`, `reload` and `built-app-navigation.test.ts:51`, whose bound is a constant the lister prints as a `figure`. Mutation: 7 one-change mutants under `limits.test.ts`, all red at 0bcd24ca after three case lines (a difference, a clock on the right, a parameter inside an expression) turned the three that survived at 64a684e3.
location: `apps/desktop/test/limits.test.ts`
```

### 5. The rule and A2 say the record is written when a run was interrupted, and a run a person interrupts writes none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:108`, `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:113`, `agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame/design.md:80`
evidence: executed `OWLERY_CASE_TIMES=<scratch>/probe-int/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-int`, then `kill -INT <its pid>` after 4 s (the second row of `## Probes`); executed `git grep -n -- '--bail\|bail:' -- scripts apps/desktop/scripts apps/desktop/vitest.config.mts .github docs/testing.md` and `git grep -n -F 'interrupted' -- agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took/frame apps/desktop/scripts/case-times.mjs apps/desktop/test/case-times.test.ts`; read `apps/desktop/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:2053-2062`, `:3345`
```

Why it matters: the third operation of `## Rule changes` writes into `docs/testing.md` *Waits* that the reporter "writes the record at the run's end, whether the run passed, failed or was interrupted". Its Korean twin says "중단되었든". A2 says the same of a run that "ends, passed, failed or interrupted". A person who stops a long run from the keyboard reads that the record of it stands, and it does not.

In run mode, vitest meets `SIGINT` and `SIGTERM` with `process.exit` (`cli-api.B0Pz1_R7.js:2053-2062`), and no reporter's `onTestRunEnd` runs. The probe interrupted a run whose suite held a `beforeAll` of 20 s, and no file was written. Vitest gives the reason `interrupted` only where the run is cancelled from inside it (`:3345`, `isCancelling`), as `--bail` cancels it. No configuration, script or workflow of the tree passes `--bail`, as the first command above found, so a run of the tree never ends `interrupted` unless a person passes it. H1's `ended` says "as Vitest ends the run", which holds. *Scope* Out puts out "a record of a run killed before its end", but the rule's word reads as the keyboard's interrupt. The second command printed A2, G3, H1, the rule's operation, the reporter's comment and its case. H1, G3 and the reporter's `ended` name Vitest's reason and stay. The search is a sample under contract rule 19, and the Korean operation, which the search does not reach, is the other place the fix owes.

```text
design.md:108, in the operation's `to:`:
The reporter `apps/desktop/scripts/case-times.mjs` writes the record at the run's end, whether the run passed, failed or was cancelled by Vitest's `--bail`, and blocks nothing, as the report of the file times blocks nothing (*The budget*). A run ended by a signal, as an interrupt from the keyboard or a job's cancel, writes none.

design.md:113, in the operation's `to:`:
보고기 `apps/desktop/scripts/case-times.mjs`는 실행이 통과했든 실패했든 Vitest의 `--bail`로 취소되었든 실행이 끝날 때 기록을 쓰며, 파일 시간의 보고처럼 아무것도 막지 않습니다(*예산*). 키보드의 중단이나 작업의 취소처럼 신호로 끝난 실행은 기록을 쓰지 않습니다.

design.md:80, A2:
when a run of the suite ends, passed, failed or cancelled by `--bail`, then the file holds H1 ... Given a run ended by a signal, no file is written.
```

```iadd
verdict: fixed 85959e9c
answer: The fold at 85959e9c rewrote the rule's two operations, A2, H1's `ended` and G3, so that a run a signal ends writes no record. Of the fix pass's records, `case-times.mjs`'s comment now says so (fad61801), and `git grep -n -i 'interrupt'` over the work item's `trail/`, `gaps.md`, `case-times.mjs`, `case-times.test.ts` and `recorded-times.ts` prints only the reason Vitest names `interrupted` and phase 2's sentence on a case Vitest's cancelled run left without a result. None of those claims that an interrupted run writes its record. A departure, met in the fix pass outside the round: #1147's `unit (2)`, run 48227939437, failed `waits.test.ts` with `expected 4 to be 2`. The case counted `when Vitest ended it` in the fixture run's printed text, and on GitHub the fixture run inherits `GITHUB_ACTIONS`, so Vitest adds its reporter for GitHub and prints each failure twice. What produced the count is the case reading printed text, a fact of the machine (`docs/testing.md` *`check` on GitHub*). So the fixture's `afterEach` now writes each case's failure messages, and the case reads them (71c890f9). The run `GITHUB_ACTIONS=true node scripts/test-in-electron.mjs test/waits.test.ts` failed with `expected 4 to be 2` before the change and passed 3 cases at 4eab7f35. The read of the range: at 054a2ae9, `agentic range agentory/threads/1796783534-no-run-records-how-long-each-case-hook-and-wait-took --from 97dcee54 --out <scratch>/fix-1/range.txt --fix-pass` printed "wrote: …, 1909 lines", "bound: 40 lines, printed hunks cut at it: 6", and that `routing.md`, `design.md`, `plan.md` and `questions.md` are not printed whole. The read reached line 1214 of `hook-times.ts`'s section in full, the `case-times.mjs` hunk's comment lines, and `gaps.md` whole. Lines 1468-1563, 1735-1909 were read through `sed -n '1468,1563p;1735,1814p;1814,1909p' range.txt | grep -E '^[-+]'`. The frame's hunks (lines 3-161) were read in place as `git show 85959e9c -- agentory | grep -E '^\+'`, and the limits and test hunks (529-1135, 1214-1468, 1563-1735) as the files this pass wrote. The statement left standing: `hook-times.ts`'s header said "each other hook", corrected at 054a2ae9.
```

## Confirmations

What matched: A1's naming on the real path of a case Vitest ends. The probe's plain cut case printed `Test timed out in 400ms.`, Vitest's next line, then `until at test_tmp_cut.test.ts:18, waiting for a state that never comes, for 400 ms; the last value read was undefined`, and the record held it `cut` with that `awaiting` (executed, the third row of `## Probes`). `running-case.ts:77-84` appends only where the message opens with Vitest's sentence, and `waits.test.ts`'s new case holds both namings and a failure of a case's own (read).

What matched: A3's claim that the reporter takes `OWLERY_CASE_TIMES` out before vitest builds its workers' environment. A worker of a run under the reporter read the variable as undefined (executed, the fourth row of `## Probes`), so a vitest run a case starts inherits none.

What matched: H2 word for word. `check.yml` sets `OWLERY_CASE_TIMES: ${{ runner.temp }}/case-times.json` beside `OWLERY_TEST_TIMES` in the test step of `unit` and of `app`, and keeps it with `if: always()` and `if-no-files-found: ignore` as `case-times-unit-${{ matrix.shard }}-${{ github.run_attempt }}` and `case-times-app-${{ github.run_attempt }}` (read, the diff of `.github/workflows/check.yml`). The deal still reads `^test-times-unit-<shard>-([0-9]+)$` alone (`apps/desktop/scripts/shards.mjs:112-115`, read), and no other workflow or script lists the run's artifacts (`git grep -n 'download-artifact\|run download\|artifacts' -- .github scripts apps/desktop/scripts`, executed). The launcher starts one vitest for each run (`apps/desktop/scripts/test-in-electron.mjs:221`, read), so one shard's step writes the file once.

What matched: the placements of *Scope* items 1, 2 and 5 and the `chosen` rows on them. The reporter stands in `apps/desktop/scripts/case-times.mjs`, what a test file's process hands it in `apps/desktop/test/recorded-times.ts`, the pending waits on the mark of `case-mark.ts`, which `waits.ts` adds to and `running-case.ts` reads, and `slowed-page.test.ts` records its two loops and their ratio through `recordReading` (read). The reporters' comment of `vitest.config.mts` names them with no count (read).

What matched: the narrow run of the changed files. `node scripts/test-in-electron.mjs test/case-times.test.ts test/waits-calls.test.ts test/waits.test.ts test/limits.test.ts test/check-workflow.test.ts test/running-case-mark.test.ts test/running-case-projects.test.ts` in `apps/desktop` passed 7 files and 45 cases (executed).

What matched: A5 on the real path. `node apps/desktop/scripts/limits.mjs` from the repository's top exited 0 with nothing on its error stream and printed 618 lines: 111 `limit`, 129 `wait`, 26 `process`, 63 `timer`, 52 `figure`, 219 `clock`, 11 `text` and 7 `job` (executed). The configuration's `testTimeout`s, `STATE_MS`, `MARGIN_MS`, `VITEST_HOOK_MS`, the seven `timeout-minutes` of `check.yml`, and the `{ timeout: limit }` options of `launch.test.ts:50` and `:60` stand among them. 22 of the lines stand in `limits.test.ts`'s own case sources, which H3 lists as it reads every file outside `fixtures/`.

What matched: the reporter's record of a worker that dies claims no more than happened. A file whose case completed five waits and then killed its own process was recorded with the case `skipped` and none of its waits or hooks (executed, the third row of `## Probes`). The record holds less than ran, and `ended` is `failed`.

What matched: the setup file's change to every case. The `beforeAll` it adds to each file sets one property of the file's meta. The `beforeEach` adds a `catch` that changes nothing but the message of Vitest's own error of a case's limit, and finding 3 names where that path throws. `until` and `within` take their options as before, and record each call. No case of the tree sets `Error.prepareStackTrace` or `Error.stackTraceLimit`, which `siteOf` reads through (`grep -rn 'prepareStackTrace\|stackTraceLimit' apps/desktop/test apps/desktop/src apps/desktop/scripts`, executed, none).

What matched: phase 3's commit `5d1e238e` takes `ci:`, which is not in the plugin's table of prefixes and which the base's history does not hold (`git log --format='%s' origin/release/v0.6.0 -400`, executed). The pull request merges by squash under its own title, which `agentic pr-body` and the orchestrator compose, and no record of the work item states the commit's prefix, so no record has to say so.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, named no file (executed), so no file is weighed for its subject.

The broad gate is not this round's: the suite stands `unverified`, and the orchestrator answers it. Its runs on the real path come next in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, then its broad run, then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The hosted record of phase 3 on GitHub's runner: the `case-times-*` artifacts of one attempt of draft pull request #1147, each holding H1, and the next run's deal reading `test-times-*` alone | `gaps.md` `## Not verified`, row 2; `frame/questions.md` Q1 | the orchestrator, as the spawn prompt keeps this row from the round |
| The full suite, the repository-wide lint and the typecheck at the target: the round ran seven test files and no broad run (contract rule 2) | `gaps.md` `## Not verified`, row 1 | the orchestrator, by the broad gate |
| Whether the setup file's change alters how any case of the `pty`, `daemon` and `app` layers runs under Electron. The round read the change and ran its probes in plain Node, and ran no file of those layers | `apps/desktop/test/running-case.ts`, `apps/desktop/test/waits.ts` | the orchestrator, by the broad gate's first run, which runs every test file |

## Probes

| Command | Result |
|---|---|
| `OWLERY_CASE_TIMES=<scratch>/probe/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe`, over a configuration of `globals: true` with the reporters `default` and the target's `apps/desktop/scripts/case-times.mjs`, and `test_tmp_hooks.test.mjs`: a file-level `beforeAll` that blocks for 1500 ms; a file-level `beforeEach` that awaits 800 ms; a case at the file's level; a suite `nested` with an empty `beforeEach` and a case; and a suite whose `beforeAll` blocks for 1200 ms, with a case | 3 passed, exit 0. `hooks`: the file's `beforeAll` 0 ms; `top-level case` `beforeEach` 699 ms; `nested > nested case` `beforeEach` 0 ms; the suite's `beforeAll` 0 ms; its case's `beforeEach` 701 ms; all `passed`. `cases`: each about 806.5 ms against `limitMs` 5000, for bodies of 5 ms |
| `OWLERY_CASE_TIMES=<scratch>/probe-int/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-int`, its PID recorded, then `kill -INT` of that PID after 4 s. The file `test_tmp_interrupt.test.mjs` holds a `beforeAll` of 300 ms, a case, and a suite whose `beforeAll` awaits 20 s | vitest ended within 4 s of the signal, having printed its `RUN` line alone, and no record file stood |
| `OWLERY_CASE_TIMES=<scratch>/probe-meta/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-meta`, with the target's `apps/desktop/test/running-case.ts` as the setup file and its reporter. `test_tmp_cut.test.ts` holds three cases of limit 400 ms that await `until` of the target's `waits.ts` on a state that never comes: one whose `read` throws after three polls, one whose `read` gives a circular object, one with no `read`. `test_tmp_crash.test.ts` holds a case that awaits five `until`s that come at once, then sends `SIGKILL` to its own process | exit 1. The first case printed `Error: the read's own error`, the second `TypeError: Converting circular structure to JSON`, each at `awaitedLines` under `marked running-case.ts:82`, and both are `"state": "failed"` with no `awaiting`. The third printed Vitest's line and the naming, and is `cut` with one `awaiting`. The crashed file's case is `skipped`, `ms` null, and its file has no waits and no hooks in the record |
| `OWLERY_CASE_TIMES=<scratch>/probe-env/record.json node apps/desktop/node_modules/vitest/vitest.mjs run --root <scratch>/probe-env`, with `test_tmp_env.test.mjs` asserting that `process.env.OWLERY_CASE_TIMES` is undefined in the worker | 1 passed, exit 0, and the record file was written |
| `node scripts/test-in-electron.mjs test/case-times.test.ts test/waits-calls.test.ts test/waits.test.ts test/limits.test.ts test/check-workflow.test.ts test/running-case-mark.test.ts test/running-case-projects.test.ts` in `apps/desktop` | exit 0, 7 files and 45 cases passed |
| `node apps/desktop/scripts/limits.mjs` from the repository's top | exit 0, nothing on its error stream, 618 lines, counted by kind under `## Confirmations` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
