# Review round 1: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

```iadd
target: be834839 against origin/release/v0.3.0
```

The range is `origin/release/v0.3.0...be834839`, base `60b54542`. The caller set the scope on 2026-11-30: the code and tests of `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/test/suite-turn.test.ts` and `apps/desktop/test/suite-environment.test.ts`, the bundle's rule 2 with its pin, and the sentence of `CLAUDE.md`. No finding is raised on the wording of the work item's own records. This is the first round, so no earlier round carries a coordinate. Carried from the build and not re-derived here: the reading of vitest 4.1.12's `parseFilter` and `filterFiles` (`trail/phases/phase-1.md`, first paragraph) and the mutation table of phase 1, which this round did not run again.

## Findings

### 1. A run that connects while the holder is still setting up reads the holder as another program, and starts beside it

```iadd
severity: must
location: `apps/desktop/scripts/test-in-electron.mjs:136-143`, `apps/desktop/scripts/suite-turn.mjs:195-208`, `apps/desktop/test/suite-turn.test.ts`
evidence: executed `node test_tmp_holder_block.mjs` in the round's scratch directory, once (row 1 of `## Probes`); read `apps/desktop/scripts/test-in-electron.mjs:33-39`, `apps/desktop/scripts/test-in-electron.mjs:102-108`, `apps/desktop/scripts/test-in-electron.mjs:136-143`, `apps/desktop/scripts/suite-turn.mjs:143-148`, `apps/desktop/scripts/suite-turn.mjs:195-208`
```

Why it matters: the holder writes its line from its event loop, and `main` blocks that loop right after it takes the turn. `suiteTurn` resolves once the port listens (`test-in-electron.mjs:136`). Then `main` runs three steps synchronously before `runVitest` returns control to the loop: `mkdtempSync`, `writeStandIn`, which runs the new wrapper once with `execFileSync` (`:106`), and `suiteEnvironment`, which on macOS runs `xcrun -f git` with `execFileSync` where the first `git` on `PATH` is `/usr/bin/git` (`:33-39`, `:59`). While they run, the kernel still accepts a waiter's connection, but the connection handler that writes the line (`suite-turn.mjs:143-148`) does not run. A waiter counts `lineWaitMs`, 2 s, from that connection (`suite-turn.mjs:196-208`). When the time runs out it says the E7 sentence and starts vitest at once. Two heavy runs then overlap, which is the defect the issue names, and the waiter's sentence is false: it blames "a program that is no run of this suite".

The waiter meets this window in rows H3 and H6 of `frame/design.md` *User scenarios & acceptance*. In H3 two runs start together. In H6 one waiter wins the bind after the holder ends, and the next waiter connects while the winner is in its setup. *Scope* item 2 says a run that finds the port held "reads who holds it, and tries again when the connection closes". H3 says "one vitest starts, the other run is H2". Inside this window the code does neither.

The probe measured the window and then widened it. A real launcher, with the ordinary `PATH` of the machine the round ran on, wrote its line 393 ms after it accepted the first connection. Nothing slowed it, and the 1-minute load average was 2.54. With an `xcrun` that sleeps 3 s first on `PATH`, the waiter said `test/pty.test.ts starts without the machine's turn: port 56101 is held by a program that is no run of this suite.`, and both stand-ins for vitest ran at once. The margin between 393 ms and 2 s is what keeps the turn on an unloaded machine. Less load headroom, a first run of `xcrun` after an Xcode update, or a slow first check of a new executable can each use it up. The cases H3 and H6 of `apps/desktop/test/suite-turn.test.ts` live on the same margin on the `check` runner.

The fix does the setup before the turn and removes the run's folder when a waiting run is ended. That keeps the phase's decision that "a run ended while it waits leaves no folder behind" (`trail/phases/phase-1.md`, *Decisions settled in the build*). Precondition: the default action of `SIGINT`, `SIGTERM` and `SIGHUP` ends the process once its own listener is removed, which is Node's behaviour for a signal with no listener. A `SIGKILL` during the wait leaves the folder, as a `SIGKILL` during the run already does.

```js
async function main() {
  const electron = createRequire(import.meta.url)("electron");
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  // vitest does not export its CLI entry, so it is reached by path.
  const vitest = join(root, "node_modules", "vitest", "vitest.mjs");
  const words = process.argv.slice(2);
  // The run's own folder, made and written before the turn is taken: each step runs a child process synchronously, and a holder whose event loop is blocked writes no line to a run that waits, which reads the port as another program's after 2 s and starts beside it.
  const home = mkdtempSync(join(tmpdir(), "owlery-suite-git-"));
  // Until vitest starts, an interrupt or an end removes the folder and ends this process by the same signal.
  const leaving = /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"]).map((signal) => {
    const leave = () => {
      rmSync(home, { recursive: true, force: true });
      process.off(signal, leave);
      process.kill(process.pid, signal);
    };
    process.on(signal, leave);
    return () => process.off(signal, leave);
  });
  let status = 1;
  let release = () => {};
  try {
    writeGitHome(home);
    writeStandIn(home);
    const env = suiteEnvironment(process.env, process.platform, xcrunGit, home);
    release = await suiteTurn({ env: process.env, words, root, folder: process.cwd(), say: (line) => process.stderr.write(`${line}\n`) });
    for (const stop of leaving) stop();
    status = await runVitest(electron, [vitest, "run", ...words], env);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
  release();
  process.exit(status);
}
```

The fix pass owes these with the code:

- The comment at `test-in-electron.mjs:135`, which says "The turn is taken before anything is made". After the fix, the folder is made first and removed at a signal.
- The phase decision quoted above, where `trail/phases/phase-1.md` gives it as the reason for the order.
- A case in `apps/desktop/test/suite-turn.test.ts`. On macOS, the holder runs a heavy word with `PATH` set to a folder holding an `xcrun` that sleeps longer than 2 s, then `/usr/bin` and `/bin`, so `xcrunGit` runs. Once a connection to the case's port is accepted (accepted, not answered), the case starts a second run. The second run says the wait sentence and no E7 sentence, and its stand-in does not start until the first run's `go`. Against the code at `be834839` that case is red: the probe's part 2 is that case.
- The `exit` check of "leaves nothing where a waiting run is ended", which then also reads that the waiting run's folder under its `TMPDIR` is gone, as "frees the turn where vitest cannot be started" reads it.

```iadd
verdict: fixed 1ba84397
answer: `main` takes the record's fix as written: the folder, the stand-in and `suiteEnvironment` come before `suiteTurn`, and until vitest starts `SIGINT`, `SIGTERM` and `SIGHUP` remove the folder and end the launcher by the same signal. The comment at `:135` and the module's header now give that order. The new macOS case "waits for a holder whose own setup takes longer than a line's wait" is the probe's part 2. Against `e29cf0e3`'s launcher it was red on its first `expect`, with the E7 sentence in place of the wait sentence (executed). "leaves nothing where a waiting run is ended" reads that each waiter's `TMPDIR` is empty, and it went red on that line with only the `rmSync` in `leave` removed (`agentic mutate`, executed). A mutant without `process.kill` was red too. A mutant without the `stop()` before vitest survived: the listener left in place removes the folder under a running vitest, and `runVitest`'s own listener swallows the signal that is sent again. Commit `79b2e4a7` pins this in "ends vitest before the turn frees": the holder's folder still stands once its vitest is signalled, and that mutant then went red there (executed). `trail/phases/phase-1.md` keeps its decision: a fix pass writes no phase record. Its aim, that an ended waiter leaves no folder, still holds and is now pinned. `test/suite-turn.test.ts`, `test/suite-environment.test.ts` and `test/pty.test.ts` exited 0 at `855e2b0b` (executed).
```

### 2. The sentence of `CLAUDE.md` says that every named heavy command takes its turn through the runner, which holds only in a pane

```iadd
severity: should
location: `CLAUDE.md:19`, `agentory/threads/1796016629-a-test-file-run-alone-waits-for-the-machines-turn/frame/design.md:166`
evidence: executed `git grep -n -F "takes its turn on the machine through the runner"` and `git grep -n -F "run one at a time on the machine"` at `be834839`; read `CLAUDE.md:1-5`, `CLAUDE.md:19`, `docs/architecture.md:349`, `agentory/config.json`
```

Why it matters: the old sentence was a rule every orchestrator could keep: "Only the commands `Heavy commands` in `agentory/config.json` names run one at a time on the machine". The new sentence states a mechanism instead: "A command `Heavy commands` in `agentory/config.json` names takes its turn on the machine through the runner". The runner is the program a pane's environment names in `OWLERY_RUN` (`docs/architecture.md:349`). `CLAUDE.md` names two kinds of orchestrator in its opening paragraph: "the session that runs a work item, through the AgenticSeal plugin or in a pane that carries the owl chain". A session of the plugin outside a pane has no runner. `docs/architecture.md:349` says what happens to a command there: "A command nobody runs through the runner takes no turn". `agentory/config.json` names `test`, `test:app` and `install`. `test` and `test:app` start the launcher with a heavy word, so the launcher's turn now covers them in any shell. `install` passes no launcher, so outside a pane it runs beside any suite with no turn. Nothing in the new sentence says so.

An orchestrator outside a pane reads that the named commands take their turn, and nothing tells it that `install` does not. The old sentence was the one place that told it to keep those commands one at a time. The round's own caller still keeps them that way with a lock of its own, which the new text no longer asks for.

`git grep -n -F "takes its turn on the machine through the runner"` printed `CLAUDE.md:19` and `frame/design.md:166`, *The texts*. Row T2 reads the sentence of `CLAUDE.md` against the second, so both change together. `git grep -n -F "run one at a time on the machine"` printed only lines under `agentory/threads/`, so no other text of the tree states the old rule. The search is on the fact's words, so it is a sample: a statement in other words escapes it.

```markdown
In a pane, a command `Heavy commands` in `agentory/config.json` names takes its turn on the machine through the runner; a session outside a pane has no runner, and keeps those commands one at a time itself. A run of the desktop suite that can hold a `pty` or built-app file takes its turn in the launcher wherever it starts ([docs/testing.md *The runs of a work item*](docs/testing.md#the-runs-of-a-work-item)), so no spawn prompt asks an agent to read the machine's processes before a run; framers, proofers, inspectors and crafters run beside each other.
```

The same sentence replaces the second bullet of `frame/design.md` *Data & interfaces*, *The texts*, so that row T2 still reads true. Whether a session outside a pane keeps the named commands one at a time is the orchestrator's choice to confirm. The snippet keeps the rule the old sentence stated. Where the orchestrator drops that rule, the sentence still owes the clause that says `install` takes no turn outside a pane.

```iadd
verdict: fixed 855e2b0b
answer: The snippet replaces the sentence at `CLAUDE.md:19` and the second bullet of `frame/design.md` *Data & interfaces*, *The texts*, as the orchestrator decided on 2026-11-30, so row T2 reads true. The snippet keeps the rule that a session outside a pane runs the named commands one at a time. It was read against `docs/architecture.md:349`, which says a pane's runner takes the turn and that a command nobody runs through it takes none. At `855e2b0b`, `git grep -n -F "takes its turn on the machine through the runner"` prints `CLAUDE.md:19` and `frame/design.md:166`, which are the new sentence (its first clause keeps those words), and lines of this record. `git grep -n -F "run one at a time on the machine" -- . ':(exclude)agentory/threads/'` prints nothing. Both searches are on the fact's words, so they are a sample.
```

## Confirmations

What matched: the sort of *Data & interfaces*, *The sort*, at `apps/desktop/scripts/suite-turn.mjs:51-90`, read against rows W1 to W10. A word with `=` is skipped, any other option word makes the run heavy, a `--project` that names no layer makes it heavy, and `--project` with no value names no layer. A filter selects by vitest's three forms, and a run with no filter reads every `pty` and `app` file. Each row of the case "sorts a run by its words" holds the answer the scenario gives, and the case passed (executed, `## Probes` row 2). `heavyRun` only errs toward heavy where a word cannot be placed, so no form read here makes a run light that vitest runs a `pty` or `app` file in.

What matched: the signal arms of *Scope* item 5 at `apps/desktop/scripts/test-in-electron.mjs:117-127`. `SIGINT` is ignored only after `spawn`. `SIGTERM` and `SIGHUP` are sent on to vitest, and the launcher exits only on vitest's `exit` or `error`, with vitest's code, or with 1 where vitest ended by a signal or could not start. That is the status `spawnSync` gave before. During the wait no listener is installed, so each of the three signals ends the waiter by its default. The cases "ends vitest before the turn frees, at a signal the launcher reads" and "leaves nothing where a waiting run is ended" passed (executed).

What matched: `release()` before `process.exit` at `apps/desktop/scripts/test-in-electron.mjs:147-148`. The process's exit frees the port whether `release` runs or not, as `gaps.md` *Not done* says (read).

What matched: the `gaps.md` row on mutant t14, read at `apps/desktop/scripts/suite-turn.mjs:196-241`. The close arm's read of the time at `:239` is not what bounds the wait. Each new connection's timer is set to `lineWaitMs` less the time already spent, floored at 0 (`:201-208`). So once 2 s have passed, the next connection's timer fires at 0 ms and calls `foreign`, and `done` keeps `foreign` from running twice. The arm at `:239` shortens the stop by at most one 20 ms pause and one connection. A guard that no case pins and that leaves the code as the frame says is named here and opens no finding.

What matched: *Scope* item 6 and row E5. `suiteEnvironment` spreads `TURN_HELD` last (`apps/desktop/scripts/test-in-electron.mjs:76`), and the case at `apps/desktop/test/suite-environment.test.ts:121` starts the launcher with `...process.env`, which holds the mark inside a run, so it never waits (read). The changed `toEqual` at `apps/desktop/test/suite-environment.test.ts:131` holds the mark (executed, `## Probes` row 2).

What matched: rows E2 and E3. `suite-turn.mjs` imports `node:net`, `node:path` and `layers.mjs`, and nothing that names `OWLERY_RUN`, `OWLERY_RUN_DIR` or `turns.sock` (read at `:8-10`). The case "asks no daemon" passed (executed).

What matched: the pin at `apps/desktop/test/role-bundle.test.ts:187` is the bundle's text at `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:40-44` with its whitespace folded, which is what `flat` compares at `apps/desktop/test/role-bundle.test.ts:161` (read). This round did not run that built-app file. Phase 2's record says the pin was shown red with only the bundle's sentences removed. That is a claim this round did not re-run.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the documents' leg at the target: `unverified`. This round ran no broad gate, per contract rule 2 | the branch at `be834839` | the orchestrator, at the broad gate |
| `apps/desktop/test/role-bundle.test.ts` at the target. It is a built-app file, so this round read its pin and did not run it | `apps/desktop/test/role-bundle.test.ts:187` | the orchestrator, at the broad gate |
| Whether a command in a role session's sandbox can bind and connect to the loopback port. If it can connect but not bind, or the reverse, the run says the E6 or E7 sentence and starts beside a holder outside the sandbox | `frame/questions.md` Q2, `apps/desktop/src/daemon/adapters/claude.ts:156` | the orchestrator, at the next real run of a role session |
| Whether macOS shows a firewall dialog for the listener on `127.0.0.1` | `apps/desktop/scripts/suite-turn.mjs:121-123` | the orchestrator, at the first heavy run on a machine whose firewall is on |
| Whether the cases H3 and H6 hold on GitHub's macOS runner, whose holder setup may take longer than the 393 ms measured here (finding 1) | `apps/desktop/test/suite-turn.test.ts` | `check`, at the pull request |
| A role session that a built-app case starts, such as one of `pnpm run role:run`, holds only `HOME`, `USER`, `PATH`, `LANG` and the config folder (`claudeEnv`), so not `OWLERY_TEST_TURN`. Where such a session runs Owlery's own launcher with a heavy word, it waits on the port that the outer run holds, and the outer run waits for the session. Whether a real role run does that was not read | `apps/desktop/src/daemon/adapters/claude.ts:170-179`, `apps/desktop/package.json:22-27` | the orchestrator, at the next `role:run` |
| What an agent does with a run that must not share the machine where neither `OWLERY_RUN` nor a runner the testing document says waits stands. A role session holds no `OWLERY_RUN` (`claudeEnv`), and a repository other than Owlery names no waiting runner. The second sentence of the bundle's rule 2 then gives no act, and it does not say whether the run is skipped or run without a turn | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:42-44` | the orchestrator, as the owner of the frame's *The texts* |
| The wording of the work item's own records (`frame/`, `trail/phases/`, `gaps.md`, `changelog.md`, `pr.md`). The caller left it out of this round, and they are removed at the settle | the work item's directory | the orchestrator, who set the scope |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_holder_block.mjs` in the round's scratch directory, against the launcher of a clone at `be834839`, with a stand-in for Electron and ports of its own, once | Part 1, with the ordinary `PATH`: a connection accepted right after a launcher bound the port with the word `test/pty.test.ts` got the holder's line 393 ms later. Part 2, with an `xcrun` that sleeps 3 s first on the holder's `PATH`: a second run started once the holder accepted a connection. After 2 s it wrote `test/pty.test.ts starts without the machine's turn: port 56101 is held by a program that is no run of this suite.`, and both stand-ins for vitest were running at once. The holder wrote nothing. Every launcher the probe started had exited by its end |
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-environment.test.ts` in `apps/desktop` of the clone, through the caller's lock | exit 0, 29 cases in 2 files, 10.2 s. The run is light by the sort, so it took no turn |
