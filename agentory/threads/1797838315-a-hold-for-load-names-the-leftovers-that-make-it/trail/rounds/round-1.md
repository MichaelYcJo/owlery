# Review round 1: 1797838315-a-hold-for-load-names-the-leftovers-that-make-it

```aicd
target: 7af4d197d against origin/release/next
```

In this record `<root>` is the repository's worktree of the branch, and `<clone>` is the round's own clone of the branch at the target, made in the proofer's scratch folder with `git clone --no-local` and the worktree's dependency folders copied in. This is round 1, so no fact is carried from an earlier round: every verdict below was reached on the code at the target.

## Findings

### 1. A run again says no process left by an earlier run was running while an orphan of a heavy command's run spins under `/tmp/owlery-heavy-*`

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-leftovers.ts:149-151`, `apps/desktop/src/daemon/gate-leftovers.ts:166-177`, `apps/desktop/test/gate-leftovers.test.ts`, `docs/architecture.md:459`, `docs/architecture.ko.md:459`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:47`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:57`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/changelog.md:5`
evidence: executed `cd <clone>/apps/desktop && node scripts/test-in-electron.mjs test/test_tmp_earlier.test.ts` (probe P1 of `## Probes`); read `apps/desktop/src/daemon/gate-leftovers.ts:150`, `apps/desktop/src/daemon/gate-folder.ts:24`, `apps/desktop/src/daemon/gate-folder.ts:30`, `apps/desktop/src/daemon/gate-folder.ts:120-121`, `apps/desktop/scripts/suite-folder.mjs:18-21`, `docs/testing.md:186`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/plan.md:58`; the merge `7af4d197d` brought `apps/desktop/src/daemon/gate-folder.ts#heavyFolder` and `apps/desktop/scripts/suite-folder.mjs` in from #1776 (#1620)
```

Why it matters: the issue asks Owlery to name, when it runs a gate again for load, the spinning orphans of earlier runs, "whose parent is 1 and whose path is under `$TMPDIR/owlery-*`", so that the load is read for what it is. The build counts a process only where its arguments name a folder that opens with `owlery-gate-` (`gate-leftovers.ts:150`). That is the folder of a check's run, and the frame's own reading on 2026-12-21 found no such leftover on the machine: all seven it found were left by runs outside a gate (`frame/design.md` G5).

The merge `7af4d197d` brought #1776 in, and the merged tree gives those runs a folder of their own under the same parent, `/tmp`. The runner makes `owlery-heavy-` followed by the maker's id and characters the system picks for each heavy command (`gate-folder.ts:30`, `gate-folder.ts:120-121`), and hands its `tmp` to the command as `TMPDIR`. `docs/testing.md:186` states that what such a run left "is found by that folder and not by a script's name", and grounds it on the ten test filters that runs cut short outside a gate left spinning for up to 4 h 40 min on 2026-12-19. As built, a run again on a machine where such a filter spins says "no process left by an earlier run was running", which tells the person and the inspector the opposite of what stands. Probe P1 gave a reading four orphans with parent 1 at 100 % of a core each. One named a gate's folder, one `/tmp/owlery-suite-*`, one `/tmp/owlery-heavy-*/tmp/owlery-suite-*` (a launcher run through the runner) and one `/private/tmp/owlery-suite-*`. `earlierLeftoversOf` counted only the first.

The frame ordered this change: the row of #1620 in `frame/plan.md` *Overlap with the release* (`plan.md:58`) says that where #1620's folders take another prefix, "the item of the two that merges second adds #1620's folder to the reading". #1620 merged first, as #1776, so this work is the item that merges second. By `skills/code-review/merge-round.md`, a unit of the diff that the merged tree contradicts is a finding located in the file that holds it, here `gate-leftovers.ts`.

The fix below counts the runner's folders, which Owlery's own code makes for the heavy commands of every repository. The launcher's `owlery-suite-` folder is this repository's suite's own name, and a row of *Alternatives considered* rejects a name a repository's suite gives its folders. Whether the reading also counts it is the row of `## Not judged` below. The statements of the fact that the fix reaches, listed by `git grep -n -F "owlery-gate-" -- apps/desktop/src/daemon/gate-leftovers.ts docs/architecture.md agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it` and by reading each sentence of the `to` and of the changelog that names "a run's folder", are a sample under contract rules 12 and 19:

- `gate-leftovers.ts`: `namesRunFolderIn` and its docstring, the docstring of `earlierLeftoversOf` and the file's opening comment.
- `gate-leftovers.test.ts`: the case of what counts (Scope item 1, H1), which gains an orphan of a heavy command's folder.
- `docs/architecture.md:459` and `docs/architecture.ko.md:459`: the sentence that names "a path inside a run's folder", with the `to` of `## Rule changes` that states it. That `to` stands in the frame, so its rewrite is the orchestrator's.
- `frame/design.md` *Scope* item 1 (`:47`), which names `owlery-gate-` alone, and its *Out* bullet (`:57`), which places those leftovers "under the system's temporary folder", where #1776 no longer leaves them. These are the orchestrator's too.
- `changelog.md:5`, whose sentence names "a run's folder in the place where runs' folders are made".

```ts
// apps/desktop/src/daemon/gate-leftovers.ts
import { GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX } from "./gate-folder";

/** How the folders of the runs Owlery makes under one parent open: a check's run's, and a heavy command's run's, which the runner makes (`gate-folder.ts#gateFolder`, `#heavyFolder`). */
const RUN_FOLDER_PREFIXES: readonly string[] = [GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX];

/** Whether a command line names a path inside a run's folder directly in `parent`: `parent`, `/`, a name that opens with one of `RUN_FOLDER_PREFIXES` and holds no `/` and no white space, then `/`, where no letter, digit, `.`, `_`, `~`, `-` or `/` stands before `parent`, since a folder of a longer path that ends with `parent`'s name is under another parent. */
function namesRunFolderIn(command: string, parent: string): boolean {
  const at = parent.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  // The prefixes hold letters and `-` alone, so they stand in the pattern as they are.
  const inside = new RegExp(`(?<![\\p{L}\\p{N}._~/-])${at}/(?:${RUN_FOLDER_PREFIXES.join("|")})[^/\\s]*/`, "u");
  return inside.test(command);
}

// apps/desktop/test/gate-leftovers.test.ts, in the case of what counts (Scope item 1, H1):
//   orphan(806, "/bin/sh /tmp/owlery-heavy-123-bbbbbb/tmp/owlery-suite-9/tmp/gh", { percent: 25 }),
// counted in its place by the share of a core, beside 801 to 805.
```

Precondition: the runner's folders stand under the gate's parent only where both take the same parent. Both default to `GATE_FOLDER_PARENT`, `/tmp`. A case that sets `gateFolderParent` moves the gate's parent and not the runner's, so the new case gives `earlierLeftoversOf` its listing directly, as the cases of that `describe` do.

```aicd
verdict: fixed 20a181280
answer: `gate-leftovers.ts#namesRunFolderIn` now matches a path inside a folder directly under the runs' parent whose name opens with `GATE_FOLDER_PREFIX` or with `HEAVY_FOLDER_PREFIX` of `gate-folder.ts`, and still matches none opening with `owlery-suite-`, as *Scope* item 1 and *Out* read at `ae5c1d3a4`. The fix adds an alternative to the comparison that stands and replaces no mechanism. The "what counts" case of `gate-leftovers.test.ts` gains pid 806, an orphan naming `/tmp/owlery-heavy-123-bbbbbb/tmp/owlery-suite-9/tmp/gh`. `agentic red --from ae5c1d3a4` showed that case red at the line `"pid": 806` and green at HEAD. The A7 case gains pid 913, which names `/tmp/owlery-suite-77-cccccc/tmp/a` and `/private/tmp/owlery-heavyx/a` and is left out. `agentic mutate` ran 3 mutants of the alternation: the heavy prefix taken out, the gate prefix taken out, and `owlery-suite-` added. All 3 were red and none survived. `changelog.md` now names both folders, and says that `owlery-suite-*` is not read. `docs/architecture.md:459` and its Korean edition say "a run's folder" and name no prefix, which covers both folders, so they stand unchanged. `663580998` rewraps the module's comments that name the heavy command's folder. `frame/plan.md:22`, a `chosen` row of *Alternatives considered*, still names `owlery-gate-*` alone. It is a frame line the builder does not write, and the hand-back names it. Probe P1 was not run again, because cases 806 and 913 hold its shapes.
```

### 2. The pane's chain command says nothing of the run again while its second run waits or runs, where *Scope* item 3 promises the sentence there too

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain-command-stages.ts:538-539`, `apps/desktop/test/chain-command-gate-leftovers.test.ts`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:49`
evidence: read `apps/desktop/src/daemon/chain-command-stages.ts:535-541`, `apps/desktop/src/daemon/chain-command-own-ends.ts:89-91`, `apps/desktop/src/daemon/chain-command-own-ends.ts:109-114`, `apps/desktop/src/daemon/chain-command-here.ts:58-59`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/design.md:49`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/frame/plan.md`, the `chosen` row opening "The chain's sentence names the rerun and the facts while the second run waits and while it runs"
```

Why it matters: *Scope* item 3 names four sentences, "the chain's sentence while the second run waits for its turn and while it runs" among them, "in the daemon's chain and in the chain command's `gate`". The `chosen` row of *Alternatives considered* grounds the sentence on "a second run whose turn comes at once shows no sentence of the rerun today ... which is where leftovers matter". In a pane, the chain command's `gate` goes from a first run that failed under load to the second run with no line (`chain-command-stages.ts:538-539`). Its only line while the second run waits is the runner's `Broad gate waits for the machine (<n> ahead).` (`chain-command-own-ends.ts:89-91`), and only where the turn does not come at once. So a person or a session in a pane learns of the run again, and of the leftovers it meets, only once the second run has ended, from the record or the refusal. The ground the `chosen` row gives holds in the pane as it does in the window.

The builder named this departure in `trail/phases/phase-1.md` and grounded it on A4, which names the record and the refusal alone for the chain command. A4 is narrower than *Scope* item 3, and the build kept the narrower statement. The chain command already has a channel for a line said while it runs, `CommandContext.say`, which writes to the command's error output at once (`chain-command-here.ts:58-59`). One line said before the second run asks for its turn keeps *Scope* item 3. If the orchestrator instead narrows *Scope* item 3 to what A4 states, the finding closes by that rewrite of `frame/design.md:49`, and the code stays as it is.

```ts
// apps/desktop/src/daemon/chain-command-stages.ts, in `gate`, with `gateAgainSays` imported from "./chain/says"
    earlier = { says: first.again.says, left: leftParagraph(first.left, "earlier") };
    // The pane hears of the run again, with what earlier runs left, before the second run asks for its turn, as the daemon's chain says it in the window (Scope item 3).
    context.say(gateAgainSays(check, first.again.left));
    const second = await gateRun(context, at.worktree, place, standing, base, check, true);

// apps/desktop/test/chain-command-gate-leftovers.test.ts, in the case of A4, after `passing.run(["gate"])` and after `failing.run(["gate"])`, `told` being what `commandOn` collects of `say`:
//   expect(passing.told.join("\n")).toMatch(new RegExp(escaped(gateAgainSays(BROAD_GATE, "LEFT")).replace("LEFT", () => spunNamed(spun)), "u"));
```

```aicd
verdict: fixed b38e38104
answer: `chain-command-stages.ts#gate` now calls `context.say(gateAgainSays(check, first.again.left))` once a first run ends in a run again, before the second run asks for its turn. So the pane's error output carries the sentence that the daemon's chain shows while its second run waits and runs, with what earlier runs left. The A4 case of `chain-command-gate-leftovers.test.ts` asserts that line once among the command's told lines, naming the spinning process, both for the run again that passed and for the run that failed twice. `agentic red --from 20a181280` showed that case red at `expected [] to have a length of 1` and green at HEAD. The case of `chain-command-stages.test.ts` opening "runs a broad gate that failed while the machine was over its load once more" now reads that line ahead of the turn's waiting line, a path the finding's `location:` does not name. `agentic mutate` ran 2 mutants: the line taken out, and its words emptied. Both were red and none survived. `changelog.md` now says that the pane's command says the sentence, also a path the finding's `location:` does not name. The departure at `trail/phases/phase-1.md:9` reads "The chain command prints no such sentence" and "the build changed nothing of the chain command's waiting line". It held at `a1683a341` and stays as it reads. At HEAD the chain command says the line of the run again before its turn's waiting line, and the waiting line is unchanged.
location: `apps/desktop/test/chain-command-stages.test.ts`, `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/changelog.md`
```

### 3. The case of A2 reads the chain's sentence "while it runs" from the client's copy before it sees the running stage arrive

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-gate-leftovers.test.ts:150-153`
evidence: read `apps/desktop/test/chain-gate-leftovers.test.ts:136-153`, `apps/desktop/src/daemon/daemon-gate.ts:410-412`, `apps/desktop/test/chain-run.ts:468-473`; executed break B1 of `## Probes`
```

Why it matters: the case writes `go1`, waits through `c.until` for the newest stage to read `waits: true` and keeps that sentence as `waiting`. It then waits for the file `second.on`, which the gate's command writes, and reads `c.workItem(a.id)?.chain` once. That is the client's copy, which the daemon updates over the websocket (`chain-run.ts:468-473`), and nothing in the case shows that the update listing the running stage has reached it. The daemon lists the running stage just after it spawns the command (`daemon-gate.ts:410-412`), so the file and the message race. The waiting stage is `kind: "gate", state: "working"` too, and its sentence is `waiting` itself. So a read of the copy before the update passes both assertions, whatever sentence the daemon gives a second run while it runs.

Break B1 shows that the case goes red on this machine when the running sentence is broken. The pass rests on the daemon's message arriving before the shell's `touch`, and `skills/code-review/when-a-case-acts.md` reads such a pass as the machine's speed. On a loaded runner the case can then pass a build that breaks A2's "while it runs". Waiting for the stage that no longer waits makes the read stand on the daemon's state.

```ts
    await c.until(() => (existsSync(join(out, "second.on")) ? true : undefined));
    // The stage that waited is replaced by the one that runs, which holds no `waits`, so the sentence read is the one the daemon gives while the command runs.
    const running = await c.until(() => {
      const chain = c.workItem(a.id)?.chain;
      return chain !== undefined && chain.stages.at(-1)?.gate?.waits !== true ? chain : undefined;
    });
    expect(running.stages.at(-1)).toMatchObject({ kind: "gate", state: "working" });
    expect(running.says).toBe(waiting);
```

```aicd
verdict: fixed 305bd39cd
answer: After `second.on`, the case of A1, A2 and A13 in `chain-gate-leftovers.test.ts` now waits for a client chain whose last stage holds no `waits`, and reads `says` from that chain, as the round gives it. The race was the case's own read of the client's copy, not a race in a product unit, so no product window is opened. The round's break B1 gives the running sentence of `daemon-gate.ts` `null` for what earlier runs left. `agentic mutate` ran it with `-t "while a run again waits"`, and the case was red with `expected 'The broad gate is running.' to be 'The broad gate failed while the machine was over its load, ...'`. So the case reads the sentence of the running stage, no longer the waiting stage's. The slowed run of the file passed.
```

## Confirmations

What matched: the question of whether what worked before still works. A record an older build wrote, whose sentence above a run block holds no words of earlier runs, still reads (`apps/desktop/test/record-blocks.test.ts`, the case of A9, read). No reader parses the sentences this work changes: `grep -rn "ran alone\|runs once more, alone\|GATE_AGAIN_SAYS\|while the machine was over its load" apps/desktop/src apps/desktop/role-bundle scripts .github` printed only the sentences' own writers and comments, and the inspector's rule that reads the sentence as a note (`apps/desktop/role-bundle/agents/inspector.md:263-270`), executed. A stop that comes while the processes are read now reaches the gate where the base refused it. That is a fix A11 states, not a regression. Break B2 showed the case of A11 going red where the gate leaves the running gates before the reading.

What matched: the question of whether the tests protect the change. The seams the diff touches are `daemon-gate.ts#GateSubject.gateRun` into `gate-stage.ts#gateRunsSays`, `#gateWaiting`, `#stopRead` and `gate-leftovers.ts#runLeftovers`, `GateSubject.runGate` into `gate-stage.ts#lastFailedWhy`, and `chain-command-stages.ts#gate` into `chain/says.ts#twiceFailedWhy` and `gate-outcome.ts#gateOutcome`. The phase record claims a break of each, with `agentic mutate` (`trail/phases/phase-1.md`, read as a claim). This round broke three of them again in `<clone>`, the running sentence (B1), the gate held through the reading (B2) and the words handed to the twice-failed sentence of the chain command (B3), and each went red at its case, executed. The weakness of finding 3 stands beside this.

What matched: the frame placed the reading of earlier runs' leftovers and its words in `gate-leftovers.ts` (*Scope* item 5 and its `chosen` row). The diff puts `earlierLeftoversOf`, `earlierLeftWords` and the parse of `ppid` and `%cpu` there, and `daemon-gate.ts`, `chain-command-stages.ts` and `chain/says.ts` only call them or take their words, read at `apps/desktop/src/daemon/gate-leftovers.ts:143-260`.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds the cases of the chain command's stage subcommands (`owed`, the commits of a role's answer, `gate` and `body`), and the three lines this change adds stand inside its existing case of a gate run again for load.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/next`, run at `<root>`, printed one line, executed: "apps/desktop/test/chain-command-stages.test.ts: 981 lines, past the guide of 800, and 978 at the merge base with origin/release/next." The `One subject:` line above answers it.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at `<root>`, printed two lines, executed, and both cases stand:

- `paired bodies`, `apps/desktop/test/gate-outcome.test.ts:52` with `:56`: the first case holds a first run that exited with a code, and the second a first run that a signal ended. They reach the two arms of `chain/says.ts#endedWith` that give a run again, so neither holds the other's fact.
- `paired titles`, `apps/desktop/test/chain-command-gate-leftovers.test.ts:100` with `apps/desktop/test/chain-gate-leftovers.test.ts:104`: one runs the chain command's `gate` in the case's own process, and the other runs the daemon's chain. The two runners decide and record a run again in separate code (`frame/design.md` G2), so each case holds a fact of its own runner.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the reading also counts a process that names the launcher's own folder `/tmp/owlery-suite-*`, which this repository's suite makes for a run outside the runner (`apps/desktop/scripts/suite-folder.mjs:18-21`), and which probe P1 shows uncounted. The runner's folder is finding 1's. The launcher's name is this repository's own, and the row of `frame/plan.md` *Alternatives considered* that rejects "a name the Owlery repository's suite gives its folders" bears on it, so the choice is the frame's | `apps/desktop/src/daemon/gate-leftovers.ts:150` | the orchestrator |
| The screenshot run, which `agentory/config.json` `Check inputs` `screenshots` selects through `apps/desktop/src/daemon/chain/says.ts` | `apps/desktop/src/daemon/chain/says.ts` | the orchestrator |
| The suite, the repository-wide lint and the typecheck, labelled `unverified`: the build hands them to the broad run in `gaps.md` `## Not verified`, and that label is honest, since the phase record names only narrow runs | `agentory/threads/1797838315-a-hold-for-load-names-the-leftovers-that-make-it/gaps.md` | the orchestrator, by the broad run `node scripts/gate.mjs` |

## Probes

| Command | Result |
|---|---|
| B1: in `<clone>`, `daemon-gate.ts:412` edited to `gateRunsSays(check, null, unread)`, then `cd <clone>/apps/desktop && node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts -t "while a run again waits"`, then the edit restored | exit 1: the case of A1, A2 and A13 failed with `expected 'The broad gate is running.' to be 'The broad gate failed while the machine was over its load, and runs once more, alone; 1 process left by earlier runs was running, using 0.7 cores (pid <id>).'` |
| B2: in `<clone>`, `this.gates.delete(item.id)` of `daemon-gate.ts` moved above the reading of `runLeftovers`, then `node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts -t "A11"`, then the edit restored | exit 1: the case of A11 failed with `expected 'error' to be 'done'` at its `stopGate`, since no gate was listed |
| B3: in `<clone>`, the third argument of `twiceFailedWhy` in `chain-command-stages.ts:538` replaced by the words of none, then `node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts -t "A4"`, then the edit restored | exit 1: the case of A4 failed at its refusal, whose sentence no longer matched the pattern naming the spinning process |
| P1: `<clone>/apps/desktop/test/test_tmp_earlier.test.ts`, a `logic` case that gives `earlierLeftoversOf` four processes with parent 1, then `node scripts/test-in-electron.mjs test/test_tmp_earlier.test.ts` | exit 1: it printed `PROBE counted: [11]`. Only the orphan naming `/tmp/owlery-gate-*` counted. Those naming `/tmp/owlery-suite-*`, `/tmp/owlery-heavy-*/tmp/owlery-suite-*` and `/private/tmp/owlery-suite-*` did not |
