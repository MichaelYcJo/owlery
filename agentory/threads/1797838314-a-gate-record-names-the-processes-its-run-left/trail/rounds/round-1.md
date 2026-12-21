# Review round 1: 1797838314-a-gate-record-names-the-processes-its-run-left

```aicd
target: 947827ebe against origin/release/next
```

This is the first round, so it carries no fact from an earlier round. Every answer below was reached at `947827ebe`, against the base `origin/release/next` at `0f12e4ff3`. The issue was read with `gh issue view 602 --json title,body,comments`. The probe and the break ran in a clone of the branch at that commit, made with `git clone --no-local` in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in. That clone is written `<clone>` below.

## Findings

### 1. A leftover's command line names the person's home folder in a committed record that the pull request carries

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-leftovers.ts:136`, `apps/desktop/src/daemon/gate-leftovers.ts:138`, `apps/desktop/test/gate-leftovers.test.ts`, `agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/frame/design.md:87`, `agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/changelog.md:6`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_leftovers.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/src/daemon/gate-leftovers.ts:65`, `apps/desktop/src/daemon/gate-leftovers.ts:138`, `apps/desktop/src/daemon/worktrees.ts:30`, `apps/desktop/src/daemon/failing-cases.ts:33`, `docs/product.md:88`, `apps/desktop/role-bundle/agents/inspector.md:214`; executed `git grep -n -i "control character" -- apps/desktop/src apps/desktop/test docs agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left`
```

Why it matters: `leftItems` writes each leftover's command line into the paragraph as `ps` printed it. `plain` (`gate-leftovers.ts:65`) replaces only backticks and control characters. The processes a test run leaves are mostly programs the run started from the work item's worktree, such as an `esbuild` service under `node_modules`, a Node worker or a fixture script. Owlery's worktrees stand under the person's home folder by default (`apps/desktop/src/daemon/worktrees.ts:30`, `~/.owlery/worktrees`). So the paragraph names `/Users/<login>/…` in `trail/gate.md`. The daemon commits that record and pushes it in the pull request, and nothing on the way refuses such a path: `pr-check/` and the daemon's pull request stage scan no record for one. The probe gave the paragraph a leftover in the shell's group whose command line was `/Users/x/.owlery/worktrees/repo/branch/node_modules/@esbuild/darwin-arm64/bin/esbuild --service=0.28.2 --ping`. The record `gateText` built held that path whole, and the record's reader refused nothing.

The repository already keeps the person's home folder out of text that leaves the machine. `docs/product.md:88` writes it `~` in the issue the inbox proposes for a failing case, and `apps/desktop/src/daemon/failing-cases.ts:33` (`lineOf`) does so in code. The role bundle forbids every agent to put a real absolute path in a record (`apps/desktop/role-bundle/agents/inspector.md:214`), since a repository's scan of its tracked files may refuse it. The frame's H2 fixes the command text as the backtick and control-character replacement alone, and the build follows it. So the frame did not foresee this, and the fix changes H2 with the code.

The fix writes the daemon's home folder as `~` in each command line before it is made plain, as `failing-cases.ts#lineOf` does. It replaces the home folder only where `/` follows it, so a sibling folder whose name begins with the login, such as `/Users/xy`, is not cut. A command line that names the bare home folder as a whole argument keeps it. The search on the fact's words below is a sample under contract rules 12 and 19, and it printed these statements of the command text: the docstring of `plain`, H2 of `frame/design.md` and the second bullet of `changelog.md`. The fix pass owes each of them.

```ts
// apps/desktop/src/daemon/gate-leftovers.ts
import { execFile } from "node:child_process";
import { homedir } from "node:os";

/** A command line with the home folder `home` written `~` wherever `/` follows it, so a record names no person's folder (as `failing-cases.ts#lineOf` writes a message). An empty `home`, or `/`, changes nothing. */
function withoutHome(command: string, home: string): string {
  if (home === "" || home === "/") return command;
  return command.split(`${home}/`).join("~/");
}

/** The leftovers as a paragraph and a clause name them: the first `LEFTOVERS_NAMED`, each by its command line in a span of code (`withoutHome`, then `plain`, cut to `COMMAND_CHARS` characters with `…` after a cut), its id, its age and its CPU time, separated by `; `, and the count of the rest. `home` is the daemon's home folder where none is given. */
export function leftItems(left: readonly Leftover[], home: string = homedir()): string {
  const items = left.slice(0, LEFTOVERS_NAMED).map(({ pid, command, age, cpu }) => {
    const chars = [...plain(withoutHome(command, home))];
    // ...the rest as it stands
  });
  // ...the rest as it stands
}
```

```ts
// apps/desktop/test/gate-leftovers.test.ts, in "the words that name the leftovers"
it("name a command line with the home folder written `~` where `/` follows it, and leave a folder whose name begins with the home folder's name as it stands", () => {
  expect(leftItems([left(1, "/Users/x/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a")], "/Users/x")).toBe("`~/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a` (pid 1, running for 00:05, 0:00.01 of CPU)");
});
```

H2 of `frame/design.md` then reads `` `<command>` is the command line with the daemon's home folder written `~` wherever `/` follows it, each backtick replaced by `'` and each control character replaced by a space, cut to its first 200 characters with `…` after a cut``. The orchestrator rewrites H2 in place (`skills/implement/decisions-after-the-frame.md`). The fix pass rewrites the changelog bullet the same way.

```aicd
verdict: fixed ae2c6332a
answer: `gate-leftovers.ts#leftItems` takes `home`, the home folder of the process that writes the record by default (`os.homedir()`), and writes it `~` wherever `/` follows it before `plain` and before the cut, with an empty `home` or `/` changing nothing, as H2 at `522864b59` gives it. The paste-ready fix's `withoutHome` was written into `leftItems`' own body, since a named helper whose name the frame does not hold is a unit the fix pass may not add (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*), and the docstrings of `leftItems` and `plain` say it. The case of `apps/desktop/test/gate-leftovers.test.ts` opening "name a command line with the home folder written `~`" holds the replacement, the sibling folder `/Users/xy`, the home folder as a whole argument, the order before the cut, an empty and a `/` home, and the default of `leftParagraph` and `withLeftClause`. `agentic mutate src/daemon/gate-leftovers.ts` with five `--replace` pairs (the replacement taken out, `split(home)` for `split(home + "/")`, the guard taken out, the default `""`, and `plain(command)` for `plain(named)`) and `--tests "node scripts/test-in-electron.mjs test/gate-leftovers.test.ts --bail=1"` printed `agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (6.7s)`, each red on that case; the first mutant is the code before the fix, so the case was seen red against it. `changelog.md`'s second bullet now says the home folder is written `~`. The evidence command `git grep -n -i "control character" -- apps/desktop/src apps/desktop/test docs agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left`, run again at `9b51da6b9`, prints the changelog bullet and H2, which now state the home folder, the docstring of `plain`, which states `plain` alone and now names the home folder's replacement in `leftItems`, `trail/phases/phase-1.md:18`, a phase record that states its own commit, and three lines of `pane.ts`, `small-change.test.ts` and `terminal-basics.test.ts` that are no statement of the paragraph's command line.
```

### 2. No case holds the clause of what a run left in the daemon's failure of a pass whose record the reader refused

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-gate.ts:424`, `apps/desktop/test/chain-gate-leftovers.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts test/chain-gate.test.ts` in `<clone>/apps/desktop`, with `daemon-gate.ts:424` broken to `if (failure !== null && outcome.failure !== null) failure = withLeftClause(failure, left);`
```

Why it matters: *Scope* item 2 of `frame/design.md` has a run that failed carry H3 in its failure. A pass whose record the reader refused fails its stage, and `trail/phases/phase-1.md` decided that such a run gets the clause too, since no paragraph was committed for it. `changelog.md` tells a person the same. In the daemon's chain one line gives it: `daemon-gate.ts:424` adds the clause after the record's refusal has become the failure. The round broke that line so the clause follows only a failure of the command's end, and left a refused record without it. Both files passed, 26 cases of 26. Phase 1's seven breaks of `daemon-gate.ts` did not reach this path. The pane's path is held by the case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` opening "are named in the refusal of a pass whose record the reader refused", and the daemon's path has no such case. A later edit that moves the clause above the record's `try` would drop the only place the leftovers of such a run are named, and no case would fail.

```ts
// apps/desktop/test/chain-gate-leftovers.test.ts, in "the processes a run of the broad gate left"
it("are named in the failure of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed, and nothing is committed (H3)", async () => {
  const out = outside();
  const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("refused")}; echo '<!-- hidden -->' > "$OWLERY_GATE_NOTES"`, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
  const a = workItems[0]!;
  const at = git(a.worktree, "rev-parse", "HEAD").trim();
  expect(await c.startChain(a.id)).toBe("done");
  const stopped = await c.chain(a.id, "stopped");
  const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
  const failure = new RegExp(`^${escaped(`${reader}, and once its command had ended it left 1 process running: `)}${named(out, "refused")}$`, "u");
  expect(stopped.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: expect.stringMatching(failure) as string });
  expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(at);
});
```

The round did not run this case. The fix pass shows it red as contract rule 15 asks, with `daemon-gate.ts:424` broken as the `evidence:` line gives it.

```aicd
verdict: fixed 9b51da6b9
answer: The case of `apps/desktop/test/chain-gate-leftovers.test.ts` opening "are named in the failure of a pass whose record the reader refused" stands as the round gave it, with two changes: it also reads that the chain's sentence of the stop carries the failure with its clause, and in place of the head's commit before the chain, which round 1's record moves, it reads that the head holds no `trail/gate.md`. It was seen red with `daemon-gate.ts:431` broken as the finding's `evidence:` gives it: `agentic mutate src/daemon/daemon-gate.ts --replace 'if (failure !== null) failure = withLeftClause(failure, left);' 'if (failure !== null && outcome.failure !== null) failure = withLeftClause(failure, left);' --timeout 0 --tests "node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts --bail=1 -t 'reader refused'"` printed the verdict `red: the cases failed against the mutation (exit 1) (58.7s)`, and the case's failing line is its `toMatchObject` on the stage's failure.
```

## Confirmations

What matched: whether the change does what the issue asks. Once each run's command has ended, both runners read the machine's processes once, before the run's folder is removed (`daemon-gate.ts:409`, `chain-command-stages.ts:577`). They name each process still in the group the command's shell led, or whose arguments hold the run's folder, by its id, its command line, its age and its CPU time (`gate-leftovers.ts:109`, `gate-leftovers.ts:136`). A run that passed names them in the record, and a run that failed in the stage's failure, which the chain's sentence of a stop carries. The issue's "the chain's sentence" after a pass, and the comment's count of files and bytes, stand in *Scope* Out with grounds, and the issue words both as what the daemon could do. read.

What matched: whether what worked before still works. A run that left nothing writes no paragraph and no clause (`leftParagraph` gives null, `withLeftClause` gives the failure alone), so its record and its sentences read as before. The paragraph opens `Once its command had ended`, so no line of it is a line of `scripts/gate-record.mjs#linesIn`, which reads lines opening `The gate at`. The reader of `inspection-records.ts` refuses none of it, `plain` taking every backtick out, and the probe's paragraph with an empty command line, which gives an empty code span, was read with no refusal too. The failure record, `stage-records.ts#recordFailed`, holds no failure sentence, so the longer failure reaches no committed record. read and executed.

What matched: whether the tests protect the change. Phase 1's seven breaks of `daemon-gate.ts` and phase 2's eight of `chain-command-stages.ts` name the cases that held each seam. The round read them as claims against the cases they name, and the cases' assertions reach each seam. The round's own break of the daemon's refused record is finding 2. read and executed.

What matched: the axes of concurrency and of the system's process ids. Two runs at once each match only their own group and their own folder, by its real path and by that path with `/private` taken off, and a folder whose name begins with the run's folder's name is no match (`gate-leftovers.ts:94`, and the cases of `gate-leftovers.test.ts` for S7). A group's id is not given to a new process while a process of the group lives. So a false match needs the group to have emptied and a new group leader to take the shell's id within the read's few milliseconds, which `startGate`'s own docstring names as a known limit (`gate.ts:101`). The read added an await between the daemon's check of its close and `recordGate`, where `recordGate`'s own awaits already stood, so it opens no new kind of window. read.

What matched: the error paths. `processesRead` gives its own words for `/bin/ps` that did not start, that exited with another code, that a signal ended, the time limit among them, that printed past the bound, or that printed no line that reads, and the paragraph and the clause say the processes were not read and why. read.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stages, and the two lines this change added extend its existing case of the left child to read that child's paragraph in the committed record, so the file still holds one subject.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed:

- `paired titles 20/26`, `chain-command-gate-leftovers.test.ts:93` with `chain-gate-leftovers.test.ts:79`: the case stands. The first runs the pane's `chain-command-stages.ts#gate`, and the second the daemon's `daemon-gate.ts#GateSubject.runGate`. Each holds the run again for load on its own runner, and a break of either runner's `earlier` seams fails only its own case.
- `paired titles 36/41`, `chain-command-stages.test.ts:517` with `chain-gate.test.ts:530`: the case stands, for the same reason. Each holds the child left in a group of its own, named by its folder, on its own runner.

## Nits

| What differs | Location |
|---|---|
| The operations on `docs/architecture.md` and `docs/architecture.ko.md` carry no `check:` line, and the build added `apps/desktop/test/gate-leftovers.test.ts`, `apps/desktop/test/chain-gate-leftovers.test.ts` and `apps/desktop/test/chain-command-gate-leftovers.test.ts` to the `check:` line that ends the paragraph in both editions. | `agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop app's whole suite, the repository-wide checks and the typecheck at the audited commit. The round ran no case to see whether the build's cases pass, and its runs are the probe and the break below. The suite stays `unverified`. | `gaps.md` `## Not verified`, the rows of phases 1 and 2 | the orchestrator, by the broad run |
| An inspector spawned under the changed `apps/desktop/role-bundle/agents/inspector.md` reads the paragraph as a row and no reason (S10). The round read the definition's text and its case, and spawns no agent. | `gaps.md` `## Not verified`, the row of phase 2 (S10) | the orchestrator, before the preflight |
| Whether a run that left a process should withhold the work. `frame/questions.md` Q1 went on its default, a row and no reason. | `frame/questions.md` Q1 | a person |

With these rows answered and the two findings closed, what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_leftovers.test.ts` in `<clone>/apps/desktop` | 2 passed. The record `gateText` built from a leftover whose command line was `/Users/x/.owlery/worktrees/repo/branch/node_modules/@esbuild/darwin-arm64/bin/esbuild --service=0.28.2 --ping` held that path whole, and its reader refused nothing. A leftover with an empty command line gave the paragraph an empty code span, and the reader refused nothing and read one run. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts test/chain-gate.test.ts` in `<clone>/apps/desktop`, with `daemon-gate.ts:424` broken to add the clause only where `outcome.failure` is not null, then restored | exit 0, 2 files passed, 26 cases passed: no case failed on the break (finding 2) |
