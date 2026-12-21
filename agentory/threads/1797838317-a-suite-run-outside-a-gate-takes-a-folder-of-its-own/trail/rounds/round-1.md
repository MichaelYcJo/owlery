# Review round 1: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

```aicd
target: 624940494 against origin/release/next
```

This is the work item's first round, so it carried no fact from an earlier round. Every verdict below was reached at `624940494`. Stage 1 read issue #1620, the diff against `origin/release/next` (merge base `715699e84`) and the code the diff calls. The seams of the launcher were broken in a clone of the branch before any record of the work item was opened.

## Findings

### 1. No case sends a real signal to the chain command, so the entry's hand of the process's signals to the runner can be dropped with every case green

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain-main.ts:27-42`, `apps/desktop/test/chain-main-signals.test.ts`
evidence: executed `git grep -l -E "chain-main|[^-]chain\.js" -- apps/desktop/test` in the clone, then `grep -n -E "kill\(|SIGTERM|SIGINT|SIGHUP"` over the eight files it listed; read `apps/desktop/test/heavy-run-command.test.ts:21-24`, `apps/desktop/test/heavy-run-command.test.ts:148-251`, `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/trail/phases/phase-2.md:42-47`, `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/gaps.md:18`
```

Why it matters: S10 promises that a runner sent an interrupt, a `SIGTERM` or a `SIGHUP` removes its folder, while its command runs and while it waits for its turn. The only code that hands real signals to `run` is the entry: `apps/desktop/src/daemon/chain-main.ts:27` builds the process's `SignalTarget`, and `chain-main.ts:42` passes it into the command's context. Every case of S10 in `apps/desktop/test/heavy-run-command.test.ts:148-251` calls `chainCommand` inside the case's own process with a target of the case's own (`signalTarget` at `heavy-run-command.test.ts:63`). None of them runs the entry. The search found that only `tests-reading.test.ts` names `chain-main.ts`, and that as a path in a list. Seven files name the built `chain.js`. Four of those send a signal, and each sends it to a daemon or a pane in a cleanup, never to a chain command. So where a later edit drops `signalTarget,` from the context, for example in a merge with another work item that also edits the entry, every case stays green. The runner then keeps no signal, and each interrupt of a heavy command in a pane leaves an `owlery-heavy-` folder in `/tmp`. This is the pile-up the plan's rejected row "The runner keeps no signal, as today" describes. Phase 2's `test_tmp_signals.sh` broke this hand once and failed on the break (`trail/phases/phase-2.md:42-47`). It is a probe in the crafter's scratch folder and not a planted case, so no later run repeats it. Phase 2's *Verified by* cell names a run on the real path that sends no signal (`frame/plan.md:44`). So no planned run holds the hand either.

The class is every hand the entry gives the subcommands from the process's signals, and this diff changed both of them. It moved #615's target literal out of the `signalEnds(...)` call into the shared constant at `chain-main.ts:27`, which now feeds `signals: signalEnds(signalTarget, say)` (`chain-main.ts:41`, `gate`'s hand, #615) and `signalTarget` (`chain-main.ts:42`, `run`'s hand, this work). A case of the runner through the built entry holds the constant's `on`, `off` and `raise` and line 42. Line 41 stays unheld, as it was at the base. A second case of the same shape for `gate`, or a follow-up issue for it, is the orchestrator's choice.

The case has to run the build. `apps/desktop/test/run-app.ts#runAppDist` gives the run's built folder, which the project `app` builds once a run. So the case stands in a file of the layer `app`. *Scope* item 5 of `frame/design.md` places the runner's own cases in the files that the heavy commands paragraph's check line names. A case of the entry is the entry's case, so a file of its own does not contradict that item. The sketch below names that file `apps/desktop/test/chain-main-signals.test.ts`.

```ts
// layer: app
// The chain command's entry as the run's build holds it (`src/daemon/chain-main.ts`):
// a signal sent to the built chain command reaches `run` and `gate` through the
// process's target. The runner's own ends stand in `heavy-run-command.test.ts`.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { once } from "node:events";
import { dirname, join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { commandOn } from "./chain-command-run";
import { runAppDist } from "./run-app";
import { type Cleanups } from "./chain-work-item";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

it("ends a heavy command and removes the runner's folder where the built chain command's runner is sent a SIGTERM while the command runs (S10 of #1620)", async () => {
  const on = await commandOn(cleanups);
  // `naming` is heavy-run-command.test.ts's own, so the case names its command as that file does. NAME NOT IN TREE as an export.
  naming(on.repo, { test: 'printf "%s" "$TMPDIR" > "$OUT/tmp"; while [ -d "$OUT" ]; do sleep 0.05; done' });
  // The build leaves node-pty out of the chain command's bundle, and NODE_PATH finds it, as phase 2's run on the real path did.
  const runner = spawn(process.execPath, [join(runAppDist(), "chain.js"), "run", "test"], { cwd: on.repo, env: { PATH: process.env.PATH, ELECTRON_RUN_AS_NODE: "1", NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_RUN_DIR: on.runDir, OUT: on.folder }, stdio: "ignore" });
  cleanups.push(() => void runner.kill("SIGKILL"));
  const tmp = await until(() => (existsSync(join(on.folder, "tmp")) ? readFileSync(join(on.folder, "tmp"), "utf8") : undefined), "the command's TMPDIR");
  runner.kill("SIGTERM");
  const [code, signal] = (await once(runner, "exit")) as [number | null, NodeJS.Signals | null];
  expect([code, signal, existsSync(dirname(tmp))]).toEqual([143, null, false]);
});
```

The sketch holds the arm in which the command runs. A second case in the same file, a runner sent a `SIGTERM` while a turn socket the case serves holds its turn, as `heavy-run-command.test.ts:195` does with `TurnServer`, would hold the arm of the wait. In that arm the built runner ends by the signal itself, so the case reads `[null, "SIGTERM"]`. The case is planted only after a red run against the entry with `signalTarget,` taken out of the context (contract rule 15).

```aicd
verdict: deferred #1774
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md (a should is deferred unless its fix is small, and no round stands only to read it): the case is a new file of layer app that starts the built chain command, and the hand it holds is #615's for gate as much as this work's for the runner, so one issue holds both. #1774 states the finding and its Done when.
```

### 2. A row of *Judgments of the run* says that the plan's stated merge order no longer holds, and *Overlap with the release* still states that order for #615

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/frame/plan.md:66`, `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/frame/plan.md:54`
evidence: read `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/frame/plan.md:54`, `agentory/threads/1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own/frame/plan.md:66`; executed `git log --oneline -12` at `624940494`, which lists `715699e84` (#1771) and the merge `7645cd3dc` below the build of phase 2
```

Why it matters: the second row of *Judgments of the run* (`frame/plan.md:66`) answers "#615 first, and this work merges after it, out of its stated order". By `agents/proofer.md`, a row of *Judgments of the run* that says a frame sentence no longer holds is a finding located in that row. The sentence that no longer holds is the #615 row of *Overlap with the release* (`frame/plan.md:54`). Its "Merges first" cell reads `#1620`. Its "Where both change" cell says #615 changes `chain-command-stages.ts` beside this work's `chain-command-own-ends.ts`. Its grounds end "The two touch different files of the chain command, so the later merges the release branch without a conflict in code". The target contradicts all three. #615 merged first as #1771 (`715699e84`), and this branch merged it at `7645cd3dc`. Both works change `apps/desktop/src/daemon/gate-folder.ts`, `apps/desktop/src/daemon/chain-main.ts` and `apps/desktop/src/daemon/chain-command-here.ts#CommandContext`. The orchestrator reads *Overlap with the release* for the order of the release's merges and for what a merge of the base meets. As written, the row tells it that this work lands first and that the two works share no file of the chain command, so a later merge of the base meets no conflict in code. The orchestrator rewrites the row in place. The judgment row can then keep its answer without "out of its stated order".

```markdown
| #615 a killed gate's notes and failures folders stay (`fix/615-a-killed-gates-notes-and-failures-folders-stay`) | `apps/desktop/src/daemon/gate-folder.ts`, whose gate run's folder name #615's H1 gives the maker's id and to which this work adds the heavy command's folder; `apps/desktop/src/daemon/chain-main.ts` and `apps/desktop/src/daemon/chain-command-here.ts#CommandContext`, where #615 hands `gate` the process's signals and this work hands the runner the same `SignalTarget`; the same section of `docs/architecture.md` | #615, merged as #1771 | #615's build started first and its diff was the smaller (*Judgments of the run*). This work merged the release branch after #1771 and took #615's name of a run's folder for `owlery-heavy-`. #615's removal of the folders a killed run left reads `owlery-gate-` alone, so the folders H1 and H2 add wait for *What the daemon could do beyond the issue* item 2 |
```

```aicd
verdict: fixed 854c845a0
answer: The orchestrator rewrote the row of #615 in Overlap with the release in place with the round's text, and took "out of its stated order" from the judgment row's answer. The fix touches the work item's records alone.
```

## Confirmations

What matched: whether the change does what #1620 asks. *Done when* 1: each launcher run makes a folder of its own, `owlery-suite-` and the characters `mkdtemp` adds. It stands under `/tmp` where the launcher was handed the person's shared folder, and inside the handed folder otherwise (`apps/desktop/scripts/suite-folder.mjs:105-131`). The launcher removes it once vitest ends and at an interrupt, a `SIGTERM` or a `SIGHUP` before vitest starts (`apps/desktop/scripts/test-in-electron.mjs:224-250`). Each heavy command the runner runs, `test`, `test:app` and `screenshots` among them, gets `owlery-heavy-<pid>-<characters>` with a `tmp` that the command receives as `TMPDIR`, and the runner removes it however the command ended (`apps/desktop/src/daemon/chain-command-own-ends.ts:215-252`, `apps/desktop/src/daemon/gate-folder.ts:113-123`). *Done when* 2: the case at `apps/desktop/test/suite-folder-runs.test.ts:103-113` starts the real launcher with Electron and vitest, and reads the left child's arguments through the machine's `ps`, which name the run's folder. Read, and executed through the breaks in `## Probes`.

What matched: whether what worked before still works. `gateFolder` keeps its name, its mode, its notes file and its removal's line, "the folder of a check's run, ...", through `madeFolder` and `removal` (`apps/desktop/src/daemon/gate-folder.ts:61-111`). A launcher inside a gate, a heavy command or a role session's scratch folder keeps the `TMPDIR` it was handed (`suite-folder.mjs:75-83`), so #604's reading of a gate's leftovers by the gate's folder and a role session's sockets in its scratch folder stand as before. A refused run of the runner makes no folder, and the refusals all come before `heavyFolder` (`chain-command-own-ends.ts:216-228`). The check on a signal that came during the wait (`chain-command-own-ends.ts:241-243`) runs in the same event loop turn as the spawn that hands the child to `keptSignals`, so no signal falls between the check and the spawn. Read.

What matched: whether the tests protect the launcher's change. Each of the three seams where the launcher now calls `suite-folder.mjs` was broken in the clone, and a case failed on each for that seam's reason (`## Probes`). The seams are the folder's variables in vitest's environment, the removal once vitest ends, and the removal before vitest starts. The entry's hand of signals to the runner is finding 1. Executed.

What matched: the three lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, each `paired` by title. Each case of `apps/desktop/test/suite-folder.test.ts` holds `suite-folder.mjs#suiteFolder`, the launcher's plain Node module. Each case of `apps/desktop/test/gate-folder.test.ts` it is paired with holds `gate-folder.ts#gateFolder` of the daemon. The plan keeps those two apart, since the launcher loads no TypeScript (`frame/plan.md:27`). So each pair's two cases fail on two different units, and each stands:
- `gate-folder.test.ts:73` and `suite-folder.test.ts:131`, a parent that is a file: each pins its own unit's error sentence. The launcher's sentence names the folder the run's folder would stand in, and the gate's does not.
- `gate-folder.test.ts:47` and `suite-folder.test.ts:105`, the removal with all the folder holds: `suiteFolder`'s removal is synchronous `rmSync`, and `gateFolder`'s is the asynchronous `removal`.
- `gate-folder.test.ts:109` and `suite-folder.test.ts:138`, a `tmp` that cannot be made: each pins the taking back of its own unit's `mkdtemp` folder.

What matched: the new cases against their groups. The two new cases of `gate-folder.test.ts` pin `heavyFolder`'s prefix with the maker's id, its parent, its `TMPDIR` and its removal's line, which no case of `gateFolder` pins. The runner's new cases in `heavy-run-command.test.ts` each hold one end that S10 names. The cases of `suite-folder-runs.test.ts` hold the real vitest's temporary folder and the left child's arguments. Those are facts that the stand-in for vitest in `suite-environment.test.ts` does not reach. Read.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. Executed.

A case of `suite-folder-runs.test.ts` that fails because the launcher did not remove its folder leaves that folder under `/tmp`. The cleanup of the case stops the left child only (`apps/desktop/test/suite-folder-runs.test.ts:80-82`). The case in `suite-environment.test.ts:139` removes the run's folder in its cleanup. Break B2 in `## Probes` left four such folders, which this round removed by their paths. No frame fact covers the cleanup, so this is noted here and is no finding.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a session under Claude Code's own sandbox, outside Owlery's role sessions, still runs the suite and heavy commands. Its `TMPDIR` is Claude Code's own temporary folder, which the person's sandboxed sessions share. The launcher reads it as handed, so the cases' leftovers there are not named by a run's folder. The runner makes its folder under `/tmp` whatever it was handed, and the sandbox may refuse that write, in which case every heavy command exits 1 with `heavyFolderNotMadeSays`. The frame's *Scope* Out bullet on a program that sets `TMPDIR` itself covers the first part. Nothing in the frame or the tree says whether a pane's session may run sandboxed. | `apps/desktop/src/daemon/chain-command-own-ends.ts:228`, `apps/desktop/scripts/suite-folder.mjs:75` | the orchestrator |
| How Claude Code's tool ends a running command at a person's interrupt: which signal it sends, and to which processes. The plan's `chosen` row on the runner's signals stands on "an interrupt in a pane reaches the runner and its command together". Where the tool sends `SIGINT` to the runner alone, the runner now keeps it and waits for the command for as long as the command runs. Before this work the runner ended. This round could not run a person's interrupt. | `frame/plan.md:33`, `apps/desktop/src/daemon/chain-command-own-ends.ts:184` | the orchestrator, at its runs on the real path |
| The suite, labelled `unverified`: this round ran only its breaks, and every test file that reads the change runs at the broad run | `gaps.md` | the orchestrator, at the broad run |

## Probes

All four runs were made in `<clone>`, a `git clone --no-local` of the branch at `624940494` in this round's scratch folder, with the worktree's `node_modules` copied in. Each edit was made through the `Edit` tool and restored after its run, and `git -C <clone> status --porcelain` printed nothing at the end.

| Command | Result |
|---|---|
| B1: `...run.variables` taken out of vitest's environment at `apps/desktop/scripts/test-in-electron.mjs:240`, then `node scripts/test-in-electron.mjs test/suite-folder-runs.test.ts test/suite-environment.test.ts` in `<clone>/apps/desktop` | exit 1: 3 failed, 7 passed. The cases that failed were "is, where the launcher was handed the person's shared folder", "is a folder of each run's own where two runs handed the shared folder run at once" and "stands in the run's folder, under `/tmp`" |
| B2: `run.remove()` taken out of the `finally` at `test-in-electron.mjs:249`, then the same command | exit 1: 3 failed, 7 passed. The cases that failed were "is, where the launcher was handed the person's shared folder", "is, where the launcher was handed another folder" and "stands in the run's folder, under `/tmp`". The run left four `owlery-suite-` folders in `/private/tmp`, all made during it and named by no running process, and this round removed them by their paths |
| B3: `run.remove()` taken out of the handler before vitest starts at `test-in-electron.mjs:227`, then `node scripts/test-in-electron.mjs test/suite-turn.test.ts` in `<clone>/apps/desktop` | exit 1: 1 failed, 20 passed. "leaves nothing where a waiting run is ended" failed on `readdirSync(temporary)` holding `owlery-suite-Lk82LA` |
| `git grep -l -E "chain-main\|[^-]chain\.js" -- apps/desktop/test`, then `grep -n -E "kill\(\|SIGTERM\|SIGINT\|SIGHUP"` over the files it listed, in `<clone>` | The search listed eight files: `tests-reading.test.ts`, which names `chain-main.ts` as a path, and seven that name the built `chain.js`. Four of those send a signal, each to a daemon or a pane in a cleanup, and none to a chain command. This is a probe and not a proof (finding 1) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `<root>` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `<root>` | exit 0, three `paired` lines, judged under `## Confirmations` |
