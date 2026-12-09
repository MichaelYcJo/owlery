# Review round 1: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

```iadd
target: 507b6639 against origin/release/v0.6.0
```

The round read the branch from its merge base `ec8b3087` to `507b6639`: phases 1 to 4, the framer's fold at `3f6d8952`, and the deferral of phase 5 to #1156. This is the first round, so no earlier round's coordinates were carried. Facts carried rather than re-established: H1's and H4's records, which the orchestrator took and which this round read and recomputed but did not take again; the mutant runs of `trail/phases/phase-1.md` *Seen red*, `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, which this round read and did not run again; and `limits.mjs`'s two runs for A5 at `f86ba68d` and `423d324d`, which stand for HEAD because `git diff --stat 423d324d 507b6639 -- apps/` names `apps/desktop/measurements/suite-times.md` alone.

## Findings

### 1. The rule the settle writes, and the plan's chosen row, send every gate case that reads no command text to `gateCommand`, which `standing` refuses for the three login-shell starts of `daemon-gate.test.ts`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/frame/design.md:112`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/frame/design.md:118`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/frame/plan.md:29`, `apps/desktop/test/daemon-gate.test.ts:78`, `apps/desktop/test/daemon-gate.test.ts:95`, `apps/desktop/test/daemon-gate.test.ts:103`, `apps/desktop/test/chain-run.ts:340`
evidence: executed `node own-worlds-rows.cjs apps/desktop` (phase 1's parse, from its scratch folder) at `507b6639`, and `git grep -n -F -e "every other case of G2" -e "Nor is the broad gate" -e "전체 검사의 명령도"` over the work item's frame, changelog and gaps and `docs`; read `apps/desktop/test/daemon-gate.test.ts:76-114`, `apps/desktop/test/chain-run.ts:339-353`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/trail/phases/phase-1.md:92-93`
```

Why it matters: the `to` of `## Rule changes` is what the settle writes into `docs/testing.md` *One world per file* and its Korean edition. It says the broad gate's command is no option a case may build its own world for "where the case's fact does not read the command's text as `config.json` holds it: such a case gives the command to the daemon it starts on a copy, through `standing`'s option `gateCommand`". The chosen row of `frame/plan.md:29` says the same: "every other case of G2's gate options takes a copy".

The tree does otherwise, and for a sound reason the records do not state. The phase 1 parse at `507b6639` prints `daemon-gate.test.ts:78`, `:95` and `:103` as calls that give `gate` and keep a world of their own. None of them asserts the command's text. The first asserts the `PATH` the command prints, and the other two assert that a file the command would write does not stand. Each gives `gateEnv: undefined`, so the daemon reads the login shell's environment, and that environment is the fact. A command given on a copy reaches the gate only through the environment the case gives (`chain-run.ts:353`), so `standing` refuses `gateCommand` with no gate environment (`chain-run.ts:340`). Phase 1's H2 rows (`phase-1.md:92-93`) give exactly that ground.

So the rule, once settled, states a case the helper refuses. A later proofer reading `docs/testing.md` against these three starts would raise them as breaking the rule, and a crafter writing a new case of the login shell's environment by the rule would meet the refusal. The changelog's line 6 already names "the login shell's environment" among the grounds for a world of a case's own, so only the frame's two rule texts and the chosen row lag. The search above is a sample of the fact's wording; it printed these three places and the changelog line, and no sentence under `docs` states the fact yet, since the settle has not run.

In `frame/design.md:112`, after the sentence that ends "through `standing`'s option `gateCommand`.", insert:

```text
A case whose fact is the login shell's environment, which gives the daemon no gate environment (`gateEnv: undefined`), builds its own world and gives its command as `gate`, since a command given on a copy reaches the gate only through the environment the case gives.
```

In `frame/design.md:118`, after the sentence that ends "`standing`의 옵션 `gateCommand`로 복사본 위에 띄우는 데몬에 명령을 줍니다.", insert:

```text
로그인 셸의 환경이 사실인 테스트, 곧 `gateEnv: undefined`로 데몬에 전체 검사의 환경을 주지 않는 테스트는 자기 월드를 만들고 명령을 `gate`로 줍니다. 복사본 위에서 테스트가 준 명령은 테스트가 준 환경을 거쳐서만 전체 검사에 닿기 때문입니다.
```

In `frame/plan.md:29`, the verdict cell becomes:

```text
chosen: such a case keeps its own world, as *Scope* item 1 lets it and H2's row says, and so does a case that gives the daemon no gate environment, since a copy has no environment to carry its command; every other case of G2's gate options takes a copy
```

```iadd
verdict: fixed fb4ad755
answer: The framer's fold `fb4ad755` writes the case the helper refuses into the frame: both editions of the `to` of `## Rule changes` in `frame/design.md` now say that a case whose fact is the login shell's environment, which gives the daemon no gate environment (`gateEnv: undefined`), builds its own world and gives its command as `gate`, since a command given on a copy reaches the gate only through the environment the case gives; `frame/plan.md`'s chosen row on `gateCommand` adds such a case to those that keep their own world; *Scope* item 2 says the command reaches the gate only through the case's environment; and phase 1's Delivers cell reads "unless its fact reads the command's text or the login shell's environment". The three starts of `daemon-gate.test.ts:78`, `:95` and `:103` keep their own world, as phase 1's H2 rows give them, and no code changed.
```

### 2. The changelog names "no records root" as a ground for a world of a case's own, which no case of the tree keeps one for

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/changelog.md:6`
evidence: executed `node own-worlds-rows.cjs apps/desktop` at `507b6639`, whose 16 calls that give no `world` name the options `gate`, `gateEnv`, `apart`, `linked`, `bound`, `gateCommand` and daemon options, and none names `root`; read `apps/desktop/test/chain-gate.test.ts:395`, `apps/desktop/test/chain-start-stopped.test.ts` (`rootlessWork`, built once for its group)
```

Why it matters: `changelog.md` becomes the release's notes and the pull request body. Its line 6 lists the grounds on which a case keeps a world of its own: "the gate command's text as `config.json` holds it, a link, repositories apart, no records root, the `Small change` bound, the login shell's environment, or its titles". No case keeps a world of its own for a repository with no records root. The two cases that start from one copy `rootlessWork`, which their group builds once with `root: false`. The ground the list misses is a `config.json` with no `Broad gate` key, which `chain-gate.test.ts:395` keeps its own world for (`phase-1.md:52`). A reader of the notes is told a rule of the suite the tree does not hold.

```text
A case keeps a world of its own where its fact reads what the build makes: the gate command's text as `config.json` holds it, a `config.json` with no `Broad gate` key, a link, repositories apart, the `Small change` bound, the login shell's environment, or its titles. `trail/phases/phase-1.md` gives each case's row.
```

```iadd
verdict: fixed e71ccc11
answer: `changelog.md:6` now lists the grounds the tree keeps: "the gate command's text as `config.json` holds it, a `config.json` with no `Broad gate` key, a link, repositories apart, the `Small change` bound, the login shell's environment, or its titles". "no records root" left the list, since `rootlessWork` is a world its group builds once, and the key the list missed is `chain-gate.test.ts`'s own world for `gate: null`. The login shell's environment stood in the list already, as the fold `fb4ad755` now states it in the frame.
```

### 3. The measurement record turns the files' fall of 7.2 s into "about 2 s of bound", where its own account gives under a second

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/suite-times.md:236`
evidence: executed `python3 -I phase-4/h5.py <the work item's scratch folder>`, which prints each run's group sums as the section's tables hold them; read `apps/desktop/measurements/suite-times.md:236`, `apps/desktop/measurements/suite-times.md:281-291`
```

Why it matters: H5 hands this section to #1142's frame and to a later frame, and its opening paragraph is the summary they read first. It says the files' summed time "fell by 7.2 s in the mean ... which over the eight files the first group runs at once is about 2 s of bound". The 7.2 s is the fall of both groups' files together, and 7.2 s over eight files is 0.9 s. The 2 s is the first group's own fall, 16.0 s over eight. The section's later paragraph at line 291 gives the account whole: the first group's bound moves about 2.0 s down and the built-app group's about 1.5 s up, "under a second in all". A frame that reads the summary alone takes about 2 s of bound as what the work saved, which the section's own table refutes. The conclusion, a change inside the spread, holds under either figure.

`trail/phases/phase-4.md:30` states the same figure. That is a phase record no later step acts on, so the fix does not owe it.

```text
The files' summed time fell by 7.2 s in the mean, from 2,052.5 s and 2,053.2 s to 2,044.5 s and 2,046.8 s: the first group's files fell by 16.0 s, about 2.0 s of its bound over the eight it runs at once, and the built-app group's rose by 8.7 s, about 1.5 s of its bound over its six, so under a second in all (issue #1030's account), inside the spread.
```

```iadd
verdict: fixed e71ccc11
answer: `apps/desktop/measurements/suite-times.md:236` now reads that the files' sum fell 7.2 s: the first group's files fell 16.0 s, about 2.0 s of its bound over its eight, and the built-app group's rose 8.7 s, about 1.5 s of its bound over its six, so under a second in all, inside the spread; it agrees with the paragraph that gives the account whole. `trail/phases/phase-4.md:30` stated the same figure and was false of its own commit, so the pass corrected it to the same account.
```

### 4. The section's table of the runs leaves out the `Command` column of #1030's *The runs*, whose columns H5 names

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/measurements/suite-times.md:242`
evidence: read `apps/desktop/measurements/suite-times.md:179`, `apps/desktop/measurements/suite-times.md:242`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/frame/design.md:103`
```

Why it matters: H5 (`frame/design.md:103`) asks for "a table of H1's and H4's runs, in the columns of *The runs* of #1030's section". That table's header at line 179 is `Run | Commit | Command | At once | ...`. The header at line 242 has no `Command`. The four runs share one command, which the paragraph at line 238 gives, so no figure is lost. A handover is held word for word, though, and the row's fix costs one column.

```text
| Run | Commit | Command | At once | `real`, s | `user`, s | `sys`, s | The account's wall time, s | Slot wait, s | Load before | Load after | Files |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Before, whole 1 | `f86ba68d` | `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test` | 8, 6 | 309.03 | 922.23 | 793.90 | 306.1 | 0.0 | 4.28 | 7.70 | 1 failed, 444 passed, 7 skipped |
| Before, whole 2 | `f86ba68d` | the same | 8, 6 | 284.37 | 929.37 | 799.92 | 283.4 | 0.0 | 7.70 | 9.05 | 445 passed, 7 skipped |
| After, whole 1 | `a0e443f1` | the same | 8, 6 | 302.33 | 925.46 | 786.04 | 301.3 | 0.0 | 4.34 | 16.19 | 445 passed, 7 skipped |
| After, whole 2 | `a0e443f1` | the same | 8, 6 | 293.59 | 926.80 | 792.50 | 282.4 | 10.2 | 16.19 | 8.61 | 445 passed, 7 skipped |
```

```iadd
verdict: fixed e71ccc11
answer: The table of the runs in `apps/desktop/measurements/suite-times.md` *The slowest cases' setup, before and after issue #1045* now has #1030's `Command` column after `Commit`: the first row gives `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test`, and the other three "the same", as #1030's table writes a repeated command. `node scripts/documents-check.mjs` passed at `e71ccc11`.
```

### 5. A4's run on the hosted runner, which the frame gives the orchestrator, has no row of `## Not verified`

```iadd
severity: should
kind: promise not shown
location: `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/gaps.md:10`
evidence: read `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/frame/design.md:88`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/gaps.md:3-10`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/trail/phases/phase-2.md:215`, `agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/trail/phases/phase-3.md:129`
```

Why it matters: A4 promises that each world phases 1 to 3 add stands under the hook limit, and "On the hosted runner, its hook's time stands in the pull request's `check` records", verified by "the hosted `case-times` artifacts of the pull request's `check` run, read by the orchestrator". The phase records hand it on: "the hosted runner's figures are the orchestrator's, as A4 states" (`phase-2.md:215`, `phase-3.md:129`). `gaps.md` `## Not verified` holds rows for each phase's broad gate and for H5's figures, and none for this read. The orchestrator works from those rows after the last round, so the read is owed to nobody the record names. It weighs on the hosted runner: G1 read a world at `settled` at 2,463 ms there, and `givenSettled` took 437 ms on the owner's Mac.

```text
| A4 on the hosted runner: each world phases 1 to 3 add, its `beforeAll` time in the hosted `case-times` artifacts of the pull request's `check` run, against the default hook limit of 10 s (`frame/design.md` G7). The phases measured each one on the owner's Mac alone, as `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/phases/phase-3.md` give them | the orchestrator, once `check` has run on the pull request, as `frame/design.md` A4 states |
```

```iadd
verdict: fixed e71ccc11
answer: `gaps.md` `## Not verified` now holds the row the round gives: A4 on the hosted runner, each world phases 1 to 3 add, its `beforeAll` time in the hosted `case-times` artifacts of the pull request's `check` run against the default hook limit of 10 s, which the orchestrator reads once `check` has run on the pull request, as `frame/design.md` A4 states. Beside the findings, the pass corrected two statements false of their own commit: phase 1's H2 rows for the eleven cases that reach `standing` through `chain-delegated.ts#delegated` said its `world` "is now required", and now say it takes an optional `world`, given here, as `0ef6655c` made it; and phase 4's sentence on the bound, finding 3's. "Under one percent" in `trail/phases/phase-3.md` already names the two phases it counts, and the frame's G1 and `to` are the framer's. The pass's read: `agentic range agentory/threads/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand --from 507b6639 --out <scratch>/fix-1/range.txt --fix-pass` at `e71ccc11` printed `wrote: …/range.txt, 422 lines`, `bytes: 92166 in the file, 83466 in its hunks, 8490 in its records`, `bound: 40 lines, printed hunks cut at it: 1`, and named `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` as not printed whole. The read reached line 422: lines 16 to 112 and 201 to 208 and 367 to 387 by `sed -n` with `grep -E "^[-+@]"`, their changed lines alone, and lines 392 to 422, `gaps.md` and `changelog.md` whole. Lines 113 to 200, phase 1's eleven H2 rows this pass rewrote, and 209 to 366, the round record, were read in their place as written: the rows by `git grep -c "now required"` printing 0 after the fix, and the round record whole before the pass. `node scripts/documents-check.mjs` passed at `e71ccc11`, and no code changed, so no case ran.
```

## Confirmations

What matched: *Scope* item 1 and A1, executed. Phase 1's parse, run again at `507b6639`, printed 236 calls of `standing`: 218 that give `world`, 16 that give none, and 2 through a parameter, `chain-delegated.ts#delegated` and `stagesOn`. That is the count `trail/phases/phase-1.md:34` claims. Each call that gives no `world` has an `own world` row in H2 that names what its fact reads, but for the helpers' own case at `chain-gate.test.ts:576`, which `standing` refuses before it builds. The claim is that each moved case's body and assertions stand as they were, but for the titles and literals its row names. Reading the whole diff of the 21 test files bears it out: each changed line is a `world:` option, a title, a literal derived from a title, or a `gate` turned into `gateCommand`. A copy of `stageWorld("built", titles)` is what `standing` built for such a case, since `stageWorld` returns `standingWorld`'s build at `built` (`chain-run.ts:460-463`). `standing` refuses any build option beside `world`, so no case can silently lose a `root`, `apart`, `linked`, `branchless`, `bound` or `gate` of its own.

What matched: *Scope* item 2 and A2, executed and read. The helpers' own case passed alone at `507b6639`: `node scripts/test-in-electron.mjs test/chain-gate.test.ts '--testNamePattern=A2 of #1045'`, `1 passed`. `GATE_GIVEN` runs under the daemon's `spawn("/bin/sh", ["-c", command])` (`apps/desktop/src/daemon/gate.ts:159`). `eval` runs the given text in that same shell, so `$$`, `trap`, `exec` and the process group the daemon signals are what `sh -c <command>` gave the case before. The default `gateEnv` keeps its old precedence: a key given as `undefined` in the case's options or a later start still wins over the suite's `PATH` (`chain-run.ts:339`). The seam is held by the helpers' case, which phase 1's mutants turned red at each guard (`phase-1.md:204-214`, read and not run again).

What matched: the orchestrator's question whether the seam lets a case pass without testing the gate, read. A moved case that cannot tell its command from `true` stays green where the variable does not reach the gate. Phase 1 names the two such cases, `daemon.test.ts:233` and `chain-start.test.ts`'s "ends each stage's process before the next stage starts". By reading, `daemon.test.ts:233` asserts the gate stage `working` and a `ready` while it runs; under `true` the chain still runs into the inspection, so the `sleep 2` the case gives decides none of its assertions, at its own world before this work as now. These cases hold no fact the frame states, and #1156 has them. The cases of the frame's promises, the helpers' case and every moved case of `chain-gate.test.ts` and `chain-pull-request.test.ts` that gives `gateCommand`, failed under that mutant.

What matched: *Scope* items 3 and 4, read. Each case of the eleven files has a row of H3 (`phase-2.md`, `phase-3.md`) with its times and grounds. The two worlds that stand at HEAD from those phases are `chain-gate.test.ts`'s `givenSettled`, which phase 1 built, and `pr-check-gate.test.ts`'s `clearedWork`, 128 ms against 2.5 s of bodies. The reverted `delegatedWorld` and `stageWorld`'s `prepare` stand nowhere in `chain-run.ts` or `chain-delegated.ts`. `clearedHistory` takes the world only where its caller gives no option (`pr-check-gate.test.ts:47-51`), so the histories that give `inspection` or `target` still commit their own records.

What matched: the fold's "a world only where it saves more than it costs", read. In the `to` that sentence governs the world a file builds at a later point by the daemon's own chain, and the tree holds none past its cost. The worlds phase 1 added for a lone case save nothing, as `phase-1.md:200` says, and the rule's next sentence requires them, since a title is no option a case may build for. So the sentence states what the tree does.

What matched: *Scope* item 7, A7 and H5, executed. `phase-4/h5.py` rerun over the H1 and H4 records printed each figure of the section's run, group, body and hook tables and of the #630 and #650 table. Recomputed from the records: the mean change of the account's wall time is 2.9 s; the spreads are 22.7 s and 18.9 s; the change by `real` is +1.3 s. The class's bodies fall 14.0 s and the bodies of all files 19.5 s. The case counts in the run logs are 5,289, 5,290, 5,291 and 5,291 passed, with 16 skipped. `chain-judgments.test.ts`'s and `chain-pull-request.test.ts`'s body sums after, 79.0 and 79.9 s and 71.4 and 72.5 s, match the records too. The hosted runs match the closed row of `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:12`. The section says the runs ran "each alone". The second run after waited 10.2 s for slots, but under `OWLERY_TEST_ALONE=1` a run takes every slot of the machine (`apps/desktop/scripts/suite-turn.mjs:34-37`). That wait came before its start, and no run of the suite ran beside it after.

What matched: *Scope* item 5 and A5, carried. No change to `apps/` follows `423d324d` but the measurement record, so phase 3's two runs of `limits.mjs` stand for HEAD.

What matched: the label of the suite. `gaps.md` names the orchestrator for each phase's whole suite and the inspector for H5's figures, and no record calls the suite passed.

What matched: file sizes, executed. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file owes a line of one subject. The largest file the diff grew, `chain-pull-request.test.ts`, holds 759 lines.

Outside the findings, five gaps no finding opens. First, the two cases above that cannot tell their gate command from `true` (`daemon.test.ts:233`, and `chain-start.test.ts`'s case of each stage's process) belong to #1156. Second, `chain-start-stopped.test.ts`'s case of an open batch question now titles its third work item `Archived` though the case never archives it; the case's variable is still `apart`, and the title claims a state the case does not set. Third, H2's rows at `phase-1.md:121-131` say `delegated`'s `world` "is now required", where `0ef6655c` made it optional (`chain-delegated.ts:26`), as `phase-1.md:25` itself says. Fourth, "under one percent" in G1 and in the `to` counts what phases 2 and 3 moved. Phase 1's moves inside the class's files came before the 366 s was read, and no run alone measured them (`phase-3.md:13`). Fifth, `standing` reads each copy's `agentory/config.json` where a case gives `gateCommand`, so on a world built with `root: false` it fails with the file system's ENOENT and not with its own sentence; no case does that.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at HEAD, which contract rule 2 gives no agent | the branch at `507b6639` | the orchestrator, at the broad gate |
| A4's hook times on the hosted runner, which no run before the pull request can show | the pull request's `check` run, its `case-times` artifacts | the orchestrator, once `check` has run (finding 5 asks for its row) |
| The mutants of phases 1 to 3, read from their records and not run again in this round | `trail/phases/phase-1.md:204-214`, `trail/phases/phase-2.md:221`, `trail/phases/phase-3.md:133` | carried; a later round that weighs one runs it again from its record |

## Probes

| Command | Result |
|---|---|
| `node own-worlds-rows.cjs apps/desktop`, phase 1's parse from its scratch folder, at `507b6639` | 236 calls: 218 give `world`, 16 give none, 2 pass options through a parameter (`delegated`, `stagesOn`); the 16 name the options `gate`, `gateEnv`, `apart`, `linked`, `bound`, `gateCommand` and daemon options, none `root` |
| `node scripts/test-in-electron.mjs test/chain-gate.test.ts '--testNamePattern=A2 of #1045'` in `apps/desktop` | exit 0, `1 passed`, 19 skipped |
| `python3 -I phase-4/h5.py <the work item's scratch folder>` | exit 0; each run's wall time, slot wait, group spans, sums, bounds and gaps, the files past their budget, the body and hook sums and the #630 and #650 times, each equal to the section's tables |
| a `python3 -I` sum of `chain-judgments.test.ts`'s and `chain-pull-request.test.ts`'s case `ms` in H4's two `case-times-<n>.json` | 24 cases, 79.0 s and 79.9 s, longest 7,917 ms and 7,788 ms; 23 cases, 71.4 s and 72.5 s, longest 9,586 ms and 8,764 ms |
| `grep -E "Tests +[0-9]\|Test Files"` over H1's and H4's `run-<n>.log` | 5,289 passed and 1 failed, 5,290, 5,291 and 5,291 passed, 16 skipped in each |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0; no file past the guide of 800 lines grew |
| `git diff --stat 423d324d 507b6639 -- apps/` | `apps/desktop/measurements/suite-times.md` alone |
