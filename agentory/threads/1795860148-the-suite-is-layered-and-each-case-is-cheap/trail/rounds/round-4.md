# Review round 4: 1795860148-the-suite-is-layered-and-each-case-is-cheap

```iadd
target: 0a3c7e1e against release/v0.2.2
```

This is a finding round on a new range. The work item was cleared at `3d5a4e96` (`inspection.md`, committed in `1684b940`), and run 46172049317 of `check` for pull request #378 then failed one case in job `unit (3)`. A fix pass followed that no round finding named: `6fdd0548` rewrote the case, `e1cad3cc` recorded it in `trail/phases/phase-7.md` and `gaps.md`, and `0a3c7e1e` dated the wording to that run. The target is written `against release/v0.2.2` and not `, fixes <a>..<b>`, because the range answers a failed run of `check` and no finding the round before closed. The code this round reviews is `git diff 1684b940..0a3c7e1e`. It holds no merge (`git log --merges 1684b940..0a3c7e1e` printed nothing), and it changes no file under `apps/desktop/scripts/`: the launcher is the one round 1 read. The base resolves as `origin/release/v0.2.2` at `7b474ae0`, the merge base of the target, since `release/v0.2.2` names no local branch here. The branch's worktree stood clean at `0a3c7e1e` before this record.

This round read `routing.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md` and `trail/phases/phase-7.md` whole at the target. It read `frame/design.md` from *Scope* through *Removes*, and its *Grounding* is dated to `928c7233` and `17597529`, which the range does not touch. No `pr.<lang>.md` stands, since the pull request's language is English. No `agentory/parity.json` stands. `<scratch>` is the session's scratchpad folder, and `<r4>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/round-4`. `<r4>/clone` is a `git clone --no-local` of the worktree at `0a3c7e1e`, whose two `node_modules` folders are links to the worktree's. Each run used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, one file a command and one command at a time.

Carried from earlier rounds as coordinates, and not re-established here: the launcher's folder of git at `apps/desktop/scripts/test-in-electron.mjs:54-74`, which rounds 1 and 2 read and the range leaves unchanged; and `trail/phases/phase-6.md:27` with its pattern, which round 3 named. Re-established at the target: the failing line of run 46172049317, the fix pass's logs under `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/fix-ci`, the case on three kinds of `PATH`, and two mutants of the launcher's `main` on two kinds of `PATH`, which *Probes* holds.

**The third check is machine-independent, and holds less on GitHub's runner than the record says.** The check at `suite-environment.test.ts:112-116` reads no fact that depends on which branch the machine takes. It takes the run's `PATH`, removes the run's folder of git where it stands first, gives the rest to `suiteEnvironment`, and compares the answer with the run's `PATH`. So it holds on any machine where the launcher keeps the rule. That is unlike the old check at line 93 at `1684b940`, which asserted the launcher's folder on every machine where `xcrun` answers. This round ran the case at the target on this Mac's `PATH`, with Xcode's folder of git first, and with a folder first whose `git` is a link to `/usr/bin/git`, and 10 passed each time. What the check can tell apart depends on the machine, and finding 1 says what.

## Findings

### 1. Phase 7's record says the third check holds the launcher's handing of `xcrunGit` and of its own `PATH` on either kind of machine, and on GitHub's kind of machine it holds neither

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-7.md:143`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-7.md:162`, `apps/desktop/test/suite-environment.test.ts:88`, `apps/desktop/test/suite-environment.test.ts:111`
evidence: executed, in `<r4>/clone/apps/desktop`, `ROUND4_MUTANT=null node scripts/test_tmp_launcher.mjs test/suite-environment.test.ts -t "gives, with the git xcrun names"` with this Mac's `PATH` and with `/Applications/Xcode.app/Contents/Developer/usr/bin` first, and `ROUND4_MUTANT=path node scripts/test_tmp_launcher.mjs test/suite-environment.test.ts -t "gives, with the git xcrun names"` with this Mac's `PATH`; `git grep -n -F "the launcher was started with" 0a3c7e1e`; read `apps/desktop/test/suite-environment.test.ts:111-116`, `apps/desktop/scripts/test-in-electron.mjs:54-67`, `apps/desktop/scripts/test-in-electron.mjs:117`
regression: round-3
```

Why it matters: the record is the account the inspector reads for what the rewritten case still holds, and `gaps.md:26` sends the case's run on GitHub's runner to the orchestrator as the case's open check. A reader who takes the record's word will take a green `check` on the runner as holding that `main` hands `xcrunGit` to `suiteEnvironment`. On the runner no such call happens, so a `main` that dropped it would pass `check` and fail only on a Mac whose first git is the shim.

The unit is the third bullet of *A departure the pull request's run found* at `trail/phases/phase-7.md:143`, with the row of the fifth mutant at `:162`, which `e1cad3cc` added. The case it describes is the third check of `suite-environment.test.ts:111-116`, with the last clause of the title at `:88`, which `6fdd0548` wrote. `frame/plan.md`'s row of phase 7 asks for the launcher's folder that holds git alone, and `frame/design.md` *The launcher's environment* says `suiteEnvironment` "changes no `PATH` in the cases where phase 1's launcher changed none". The fix pass rightly moved the checks of both branches to a `PATH` the case makes. The defect came from its account of the third check, which credits every machine with what only a machine whose first git is the shim can show.

Claimed at `:143`: "So the case still checks that the launcher hands `xcrunGit` and its own `PATH` to `suiteEnvironment`, on either kind of machine." Found:

- **`xcrunGit`.** `suiteEnvironment` calls `realGit` only where the first git is `/usr/bin/git` (`test-in-electron.mjs:56`). With Xcode's folder first, as with the runner's git outside `/usr/bin` at run 46172049317, a `main` that hands `() => null` gives the same `PATH`. The probe ran the case under such a `main`: 1 passed with this Mac's `PATH` replaced by one whose first git is Xcode's, and 1 failed at `:116` with this Mac's own `PATH`. So the record's fifth mutant was red only because the fix pass ran it on this Mac's `PATH`, which `:154` says, and `:143` does not.
- **Its own `PATH`.** The case cannot read the `PATH` the launcher was started with, and line 114 takes the run's `PATH` less the run's folder in its place. A `main` that hands `suiteEnvironment` another `PATH`, such as `/usr/bin:/bin:/usr/sbin:/sbin` in place of `process.env.PATH`, gives a run whose `PATH` is that `PATH` behind the run's folder. Line 114 then rebuilds it, and the check passes. The probe ran the case under such a `main` on this Mac's `PATH`, and 1 passed. The old case did not hold this either, so the case lost nothing here, and only the claim is wrong.

The sentence's last claim holds: the check "holds on any machine where the launcher keeps the rule", by the three runs of the target above. `git grep -n -F "the launcher was started with" 0a3c7e1e` printed `phase-7.md:143`, `:162`, the title at `suite-environment.test.ts:88` and the comment at `:111`, and the fix covers all four. The search is on words and a sample, so a statement of the claim in other words may stand elsewhere, and this round read none in `gaps.md` or the other phase records.

```markdown
phase-7.md:143 becomes:
- This run's `PATH` is what `suiteEnvironment` gives, with the git `xcrun -f git` names, the run's own `PATH` less the run's folder of git where that folder stands first. No case can read the `PATH` the launcher was started with, and the case takes that remainder in its place, so a `main` that hands `suiteEnvironment` another `PATH` than its own still passes the check, as the old case also let it. On a Mac whose first git is the shim, the check holds that `main` hands `xcrunGit`: a `main` that hands `() => null` fails it. Where the first git is another, as on GitHub's runner at run 46172049317, `suiteEnvironment` asks no `xcrun`, and the check holds only that `main` left `PATH` as it was. There a `main` that hands `() => null` passes it, so only a run on a Mac whose first git is the shim holds that call. That third check reads the run's `PATH`, which the orchestrator's handoff asked the case not to do. It stays because only the run's `PATH` shows the launcher's own call, and it holds on any machine where the launcher keeps the rule.

phase-7.md:162 becomes:
| `main` handing `() => null` for `xcrunGit` | this run's `PATH` against what `suiteEnvironment` gives the run's `PATH` less the run's folder of git, on this Mac's `PATH`, whose first git is the shim |
```

```ts
// suite-environment.test.ts:88, the title's last clause, from "; and gives this run the PATH it gives the PATH the launcher was started with" to:
//   "; and gives back this run's PATH from that PATH less the run's folder of git"
// suite-environment.test.ts:111 becomes:
    // This run: no case can read the PATH the launcher was started with, so the case takes in its place the run's own, less the run's folder of git where that stands first.
```

```iadd
verdict: fixed d7a5f12f
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md:26`
answer: The finding holds, and the fix makes the case true in place of narrowing its words, so the paste-ready text was not applied. `b3f83d7d` replaces the third check at `suite-environment.test.ts:111-116` with a run of the launcher itself: the case spawns `scripts/test-in-electron.mjs` under the run's Electron as Node, with the starting `PATH` `<a folder of no git>:/usr/bin:/bin:/usr/sbin:/sbin`, whose first git is the shim, and with `ELECTRON_OVERRIDE_DIST_PATH` naming a folder of its own, where a stand-in at the path `require("electron")` gives writes the `PATH` it was given and the target of its first folder's `git`. The check holds that the `PATH` is the case's own behind a folder ending `git/bin` and that the link names the git `xcrun -f git` names, so it no longer reads the run's `PATH`, and it holds `xcrunGit` and `main`'s own `PATH` on any Mac where `xcrun -f git` names a git outside `/usr/bin`. The title's last clause (`:88`) and the comment (`:111`) now say that. The launcher is unchanged. `d7a5f12f` rewrites `phase-7.md:143` to the new check, adds to the row at `:162` that the mutant passed the old check on a `PATH` whose first git is another, adds the runs of this pass under `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/fix-4`, and widens the row at `gaps.md:26` to name the new check's run on GitHub's runner. Shown red (executed): `agentic mutate scripts/test-in-electron.mjs` with the round's two mutants, `main` handing `() => null` for `xcrunGit` and `main` handing `suiteEnvironment` the `PATH` `/usr/bin:/bin:/usr/sbin:/sbin`, ran once on this Mac's `PATH` and once with `/Applications/Xcode.app/Contents/Developer/usr/bin` first, and each run printed `2 mutants, 2 red, 0 SURVIVED`, each mutant failing at `suite-environment.test.ts:123`, the new check. `node scripts/test-in-electron.mjs test/suite-environment.test.ts` passed 10 on both `PATH`s, and once more with a `path.txt` written into the worktree's `electron` package for that run and removed after it. `git grep -n -F "the launcher was started with"` at `d7a5f12f` prints lines of this record alone, which are the proofer's.
```

### 2. Phase 7's record says every other run in it was at `304ccc32` and logged in `<p7>/meta.txt`, and the section the fix pass appended holds runs at other commits, logged elsewhere

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-7.md:5`
evidence: read `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-7.md:5`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-7.md:145-154`; executed `grep -c -E "6fdd0548|1684b940|0a3c7e1e|e1cad3cc" <scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-7/meta.txt`
regression: round-3
```

Why it matters: a reader who re-runs a claim of the record, as the inspector does, opens `<p7>/meta.txt` for the run's command, commit and load, and checks out `304ccc32` for it. For the runs of the appended section, that finds nothing and the wrong tree.

The unit is the opening paragraph at `trail/phases/phase-7.md:5`, which `e1cad3cc` made false by appending *A departure the pull request's run found* below it. That section exists because `frame/design.md` *The launcher's environment* gives the launcher two branches and the case held only one on the runner. The fix pass recorded its runs at their own commits, which is right, and left the paragraph's universal, which those runs make false.

Claimed at `:5`: "Every other run below was at `304ccc32`", and "`<p7>/meta.txt` holds each run's command, commit, exit, wall time, the load before and after, and its count of cases". Found: the table at `:147-152` gives runs at `1684b940` and of the uncommitted text of `6fdd0548`, `:154` gives the run of `agentic mutate` at `6fdd0548`, and `:145` names `<fix>` as their folder. `<p7>/meta.txt` holds 76 lines and none names those commits. Line `:145` already restates the paragraph's second sentence for the new section.

```markdown
phase-7.md:5, from "Every other run below was at `304ccc32`." to the paragraph's end, becomes:
Every other run below, up to *A departure the pull request's run found*, was at `304ccc32`, and that section names the commit and the log of each of its own runs. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, with at most three files a command and one command at a time. `<p7>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-7`. `<p7>/meta.txt` holds each run of the phase's build, with its command, commit, exit, wall time, the load before and after, and its count of cases, and `<p7>/read.py` reads the times, the census and the two cases of whole run M2 out of each run's reports.
```

```iadd
verdict: fixed d7a5f12f
answer: The finding holds. `d7a5f12f` applies the paste-ready text to `phase-7.md:5` as written: the runs at `304ccc32` are scoped to the part above *A departure the pull request's run found*, which names the commit and the log of each of its own runs, and `<p7>/meta.txt` is scoped to the runs of the phase's build. The section's runs of this fix pass name `b3f83d7d` and `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/fix-4`.
```

### 3. `frame/plan.md` says the rounds end at round 3 and that no fourth round follows, and the target holds a change of a test after the inspection, with no judgment that sends it to a round

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:120`
evidence: read `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:116-120`; executed `git log --oneline 1684b940..0a3c7e1e` and `git diff --stat 1684b940..0a3c7e1e`
```

Why it matters: *Judgments of the run* is where the orchestrator's decisions stand with their grounds, and the next session reads the run's state from it (`skills/core/SKILL.md` *A judgment stands on a source document, and is written down with both*). At the target its last row says "The rounds end at round 3" and that round 3's fix "goes to the inspector rather than to a fourth round". The range then changes `apps/desktop/test/suite-environment.test.ts` after the inspection. By the row *No fix that no round reads* of `skills/core/SKILL.md` *Judgment is not licence to skip a party*, a change outside the work item's records goes to a round, then to the broad gate and the inspector again. A session that reads the plan at the target finds no row that says so, and the one row that speaks of the rounds says the opposite.

The row was written in `26b631af`, before the pull request ran `check`. Its first sentence says what the work concludes, so it is read against the target, and the target contradicts it. The row's grounds, that rounds 1 to 3 found no defect in code, still hold as a statement of those rounds.

```markdown
frame/plan.md:120, the judgment's first sentence, from "The rounds end at round 3." to:
The rounds before the inspection of `3d5a4e96` end at round 3.

After frame/plan.md:120, add:
| 2026-11-29 | The fix after run 46172049317 of `check` goes to round 4, then to the broad gate and the inspector again. That run failed one case of `suite-environment.test.ts` in job `unit (3)`, and `6fdd0548` rewrote the case | `6fdd0548` changes a test after the inspection of `3d5a4e96`, outside the work item's records | skills/core/SKILL.md *Judgment is not licence to skip a party*, the rows *No fix that no round reads* and *No inspection without the broad run* |
```

```iadd
verdict: fixed 2d9dd78a
answer: The orchestrator answered the finding in `2d9dd78a`, which adds after `frame/plan.md:120` a row of *Judgments of the run* that sends the fix after run 46172049317 to review round 4, the broad gate and the inspector again, and says round 3's end of the rounds holds for the records alone. That row stands in the orchestrator's words, not the paste-ready text, and the row at `:120` keeps its first sentence, which the new row qualifies. The crafter writes no row of *Judgments of the run* and closes the finding as the orchestrator's handoff directs.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: `trail/phases/phase-6.md:27` still gives the pattern `'^\s*(describe|it|test)(\.(each|skip|only))*\('` and the note on the six cases, and no commit since `0bf719f5` changes it or the four daemon files (`git diff --stat 0bf719f5 0a3c7e1e` over them printed nothing). This round re-ran finding 1's counts at the target: the pattern prints 169, 49, 111 and 119 lines over `daemon.test.ts`, `daemon-word.test.ts`, `daemon-inbox.test.ts` and `daemon-work-items.test.ts`, each equal to the count of lines that open with `describe`, `it` or `test` (executed).

What matched in the range, apart from the findings:

- **The cause the record gives for the runner's failure** (`phase-7.md:137`). The log of run 46172049317, job `unit (3)`, names the old title and fails at `test/suite-environment.test.ts:93:32` on `AssertionError: expected [ Array(9) ] to deeply equal [ 'git' ]` (executed). Line 93 at `1684b940` is the check that the first folder holds `git` alone, and line 92, the check that the first git is not `/usr/bin/git`, passed before it. A first folder of nine entries means the launcher put no folder first, which it does only where the first git is not the shim (`test-in-electron.mjs:56`). The record's "the runner's first git stood outside `/usr/bin`" is that inference and is labelled read, which is honest.
- **The launcher's rule of the frame.** `frame/design.md` *The launcher's environment*, "It makes no such folder and changes no `PATH` in the cases where phase 1's launcher changed none", holds at the target: the range changes no line of the launcher, and the case's second branch at `:105-110` holds it on Xcode's folder of git, as `:71-86` holds it on a stand-in git. The fix pass changed the case alone, as `:137` says.
- **The first two branches hold what the old case held, on any machine.** The old case checked, on the run's `PATH` alone, that the first git is not the shim, that the first folder holds `git` alone, that `python3` is the one of the folders after it, and that the run's git finds `git-submodule`. Branch one at `:94-103` checks the same four on `/usr/bin:/bin:/usr/sbin:/sbin` with the git `xcrun -f git` names, and the third check ties the run's `PATH` to the same function. With the launcher unchanged, the two together hold on a Mac whose first git is the shim what the old case held there (read). On a runner of the other kind, the first branch holds what the old case could not check there.
- **The fix pass's runs and mutants.** The logs at `<fix>` hold what `phase-7.md:149-162` says: `old-runner-path.log` fails on `expected [ '2to3', '2to3-3.9', 'DeRez', …(113) ] to deeply equal [ 'git' ]`, the other three logs of the table pass 10, `mutate.out` gives 5 mutants red of 5, and `t-1.log` to `t-5.log` fail at `:100`, `:103`, `:109`, `:101` and `:116` (read). `t.sh` runs the case alone on the caller's `PATH`, so each mutant ran on this Mac's `PATH`, as `:154` says.
- **The departure and the row of `gaps.md` against the tree.** `phase-7.md:78` quotes the new title's opening as the case holds it at `:88`. `:141` and `:142` say what `:94-103` and `:105-110` do. `gaps.md:26` names the rewritten case's run on GitHub's runner as not run there, and the runner's first branch as one that runs Xcode's git through the link, which no run there has done: at run 46172049317 the launcher made no link on the runner, and the old case ran no git through one (read). The range adds that row and takes no row of `## Not verified` out: `git diff 1684b940..0a3c7e1e -- '*/gaps.md'` adds one line and removes none (read).
- **The typecheck the record names.** `<fix>/tsc.log` is empty and `<fix>/tsconfig.json` names `test/suite-environment.test.ts` with `noUnusedLocals` (read). The typecheck ran on the text of `6fdd0548`, and `0a3c7e1e` changes one comment of the file.

Read against its group, the rewritten case covers what no other case of the file does: its first branch is the one case that runs a real git through the run's link and its links beside it, where the case at `:52-69` uses a prefix with no git in it. Its second branch's check of `PATH`, `xcrun` and the folder at `:109` repeats what the case at `:71-86` already holds, which also fails under the fix pass's third mutant at its line 78 (read). Its check at `:110`, that Xcode's git run from its own folder finds `git-submodule`, holds a fact of the machine and no behaviour of the launcher, since the launcher made nothing in that branch. Neither is a defect the release ships, so this round opens no finding for them.

`inspection.md` and `trail/gate.md` state their own commits, `3d5a4e96` and `26b631af`, and the range's change of a test lapses both. That is the reason for this round and is no finding of it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The rewritten case on GitHub's runner, whose first git is not Xcode's and not the shim, and whose first folder is one of pnpm's. This round's PATH like the runner's put Xcode's folder first, as the fix pass's did | `apps/desktop/test/suite-environment.test.ts:88-117` | the orchestrator, from the pull request's next `check` run (`gaps.md:26`) |
| The whole suite, the typecheck and the built-app files at `0a3c7e1e`, `unverified` | the tree at the target | the orchestrator, at the broad gate (contract rule 2) |
| A Mac where `xcrun -f git` names `/usr/bin/git`. The first branch would then fail at `:100` and the second at `:109`, though the launcher keeps its rule there. No such Mac was found here, so this round does not weigh it as a defect | `apps/desktop/test/suite-environment.test.ts:95-109` | the orchestrator, if a run of `check` or of the gate fails there |
| A new inspection of the tree after the fix, which this round does not replace | `inspection.md` | the inspector, after the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `gh run view 46172049317 --repo MichaelYcJo/owlery --job 141062475146 --log-failed`, kept in `<r4>/ci-job.log` | 311 lines. The old case failed at `test/suite-environment.test.ts:93:32` on `AssertionError: expected [ Array(9) ] to deeply equal [ 'git' ]` |
| in `<r4>/clone/apps/desktop`, `node scripts/test-in-electron.mjs test/suite-environment.test.ts`, with this Mac's `PATH`, whose first git is the shim | 10 passed, exit 0 |
| the same, with `/Applications/Xcode.app/Contents/Developer/usr/bin` before this Mac's `PATH` | 10 passed, exit 0 |
| the same, with `<r4>/shimlink` before this Mac's `PATH`, a folder whose `git` is a link to `/usr/bin/git` | 10 passed, exit 0 |
| `node scripts/test_tmp_launcher.mjs test/suite-environment.test.ts -t "gives, with the git xcrun names"`, the probe's launcher, which imports the target's `suiteEnvironment`, `writeGitHome` and `writeStandIn` and copies `main` with no mutant, on this Mac's `PATH` | 1 passed, 9 skipped, exit 0: the probe's launcher gives the case the run the target's does |
| the same with `ROUND4_MUTANT=null`, a `main` that hands `() => null` for `xcrunGit`, on this Mac's `PATH` | 1 failed, exit 1, at `:116:130`, the third check |
| the same with `ROUND4_MUTANT=null`, with Xcode's folder first | 1 passed, exit 0: the mutant survives where the first git is not the shim |
| the same with `ROUND4_MUTANT=path`, a `main` that hands `suiteEnvironment` the `PATH` `/usr/bin:/bin:/usr/sbin:/sbin` in place of its own, on this Mac's `PATH` | 1 passed, exit 0: the mutant survives |
| `grep -c -E` of round 3's finding 1, the pattern and the count of opening lines, over the four daemon files in `<r4>/clone/apps/desktop/test` | 169 and 169, 49 and 49, 111 and 111, 119 and 119 |
| `grep -c -E "6fdd0548\|1684b940\|0a3c7e1e\|e1cad3cc"` over `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-7/meta.txt` | 0 of 76 lines |

The probe file is `<r4>/clone/apps/desktop/scripts/test_tmp_launcher.mjs`, with the folder `<r4>/shimlink`, and both stay under the round's scratch folder. Each run's output is in `<r4>`, under the name of its run.
