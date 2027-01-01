// layer: logic
// A work item's chain as the store keeps it: what the store's readers make
// of a stored chain, an older build's among them, the sentences a chain
// says of its stages and of what it waits for, and its stages as a stage is
// listed on it under the bound. Each case calls the reader, the sentence or
// the list with the value it is given.
import { describe, expect, it } from "vitest";
import { heavyUnreadSays, recordHoldOf, ignoredSentSays, cutNotResumedSays, notRestartedSays, paneWorksSays, pullRequestCarriesSays, pullRequestOpenSays, runningSays, clearedSays, stoppedSays, withheldSays } from "../src/daemon/chain/says";
import { CHAIN_STAGES_KEPT, chainRead, cutStageRuns, isChain, withNewestStage, withStageReplaced, type WrittenChain } from "../src/daemon/chain/store";
import { refusalsText } from "../src/daemon/chain/answers";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { NAME } from "./chain-work-item";

const HEAD = "c".repeat(40);

describe("a chain as the store reads it", () => {
  const stage = (more: Partial<ChainStage> = {}): ChainStage => ({ kind: "round", round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: 4, refusals: 0, gate: null, ...more });
  const GATE: ChainStage = stage({ kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: 0, output: true } });
  const chain = (more: Partial<Chain> = {}): Chain => ({ state: "rested", says: "The inspector cleared ccccccc, after round 1.", stages: [stage()], since: 5, ...more });

  it("reads a chain that rests as it was stored, with the time it took its state, each stage naming no headless session, and none as none", () => {
    expect(chainRead(chain(), 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    expect(chainRead(null, 9)).toBeNull();
    expect(chainRead(undefined, 9)).toBeNull();
    // Only the fields of a chain, whatever else the file's entry carries.
    expect(chainRead({ ...chain(), extra: 1 } as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    // A chain that rests at the end of its route keeps that through a restart of the daemon, and a value no build writes reads as none (#393 round 1, finding 1).
    expect(chainRead(chain({ atEnd: true }), 9)).toEqual(chain({ atEnd: true, stages: [stage({ headlessId: null })] }));
    expect(chainRead({ ...chain(), atEnd: "yes" } as unknown as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    // A chain that rests on its request's hold keeps that through a restart, so the batch's answer starts it then too, and a value no build writes reads as none (#55, Scope item 4).
    expect(chainRead(chain({ waits: "request" }), 9)).toEqual(chain({ waits: "request", stages: [stage({ headlessId: null })] }));
    expect(chainRead({ ...chain(), waits: true } as unknown as Chain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    // A chain that rests on the hold of the work it is built after keeps that through a restart, so the next daemon's turn of the hold starts it (#917, P18 and P19).
    expect(chainRead(chain({ waits: "prerequisites" }), 9)).toEqual(chain({ waits: "prerequisites", stages: [stage({ headlessId: null })] }));
  });

  it("keeps the issues a chain that rests on the work its build is built after waits for through a restart, each its own fields alone, and reads them as none on any other chain and where a value is no list this build writes (#1248, H1)", () => {
    const waitsFor = [{ issue: 7, says: "#7 (Login) has not merged into `main`", workItems: [3, 4] }, { issue: 9, says: "Owlery holds no work item for #9 on `main`", person: true }];
    const read = (more: object) => chainRead({ ...chain({ waits: "prerequisites" }), ...more } as Chain, 9);
    expect(read({ waitsFor: waitsFor.map((each) => ({ ...each, extra: 1 })) })?.waitsFor).toEqual(waitsFor);
    // A mark no build writes on an issue is read as none (#2017, H1).
    for (const person of [false, "true", 1, null]) expect(read({ waitsFor: [{ issue: 7, says: "", person }] })?.waitsFor, String(person)).toStrictEqual([{ issue: 7, says: "" }]);
    for (const workItems of [3, ["3"], [1.5], null]) expect(read({ waitsFor: [{ issue: 7, says: "", workItems }] })?.waitsFor, JSON.stringify(workItems)).toStrictEqual([{ issue: 7, says: "" }]);
    for (const other of [{ waits: "request" }, { waits: undefined }, { state: "stopped" }, { waitsFor: [] }, { waitsFor: "#7" }, { waitsFor: [waitsFor[0], { issue: "9", says: "" }] }, { waitsFor: [{ issue: 7 }] }, { waitsFor: [{ issue: 0, says: "" }] }]) expect(read({ waitsFor, ...other }), JSON.stringify(other)).not.toHaveProperty("waitsFor");
  });

  it("keeps that a person stopped a chain through a restart, on a stopped chain alone and where the value is true (#1248)", () => {
    const read = (more: object) => chainRead({ ...chain({ state: "stopped" }), ...more } as Chain, 9);
    expect(read({ stoppedByPerson: true })).toHaveProperty("stoppedByPerson", true);
    for (const other of [{ stoppedByPerson: "yes" }, { stoppedByPerson: true, state: "rested" }, {}]) expect(read(other), JSON.stringify(other)).not.toHaveProperty("stoppedByPerson");
  });

  it("keeps a chain that rests on its account's usage limit, with the time it goes on, and a stage that ended at that limit, through a restart, and reads a value no build writes as none (#74, H1, H2, S13)", () => {
    const limited = stage({ kind: "fix-pass", state: "failed", failure: "the usage limit of System default was reached, and it resets at 14:30", reached: "usage" });
    const held = chain({ waits: "usage", resumesAt: 1000, stages: [limited] });
    expect(chainRead(held, 9)).toEqual({ ...held, stages: [{ ...limited, headlessId: null }] });
    // A file a daemon of this build wrote is read whole by the guard an earlier build has, which refuses no field it does not know.
    expect(isChain(held)).toBe(true);
    // A hold with no time to go on at, a time with no hold, and a limit no build writes are read as none; a stage that finished keeps no limit it ended at.
    expect(chainRead(chain({ waits: "usage" }), 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    expect(chainRead(chain({ waits: "usage", resumesAt: Number.NaN }), 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
    expect(chainRead(chain({ waits: "request", resumesAt: 1000 }), 9)).toEqual(chain({ waits: "request", stages: [stage({ headlessId: null })] }));
    const { reached: _reached, ...unlimited } = limited;
    expect(chainRead({ ...chain(), stages: [{ ...limited, reached: "budget" }] } as unknown as Chain, 9)).toEqual(chain({ stages: [{ ...unlimited, headlessId: null }] }));
    expect(chainRead(chain({ stages: [stage({ reached: "usage" })] }), 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
  });

  it("keeps that a stage's session left the records for the next start to look at through a restart, of a stage the daemon's end cut too, and reads any other value as none (#2037)", () => {
    const left = stage({ state: "failed", failure: "the worktree was elsewhere", headlessId: null, recordsLeft: true });
    expect(chainRead(chain({ stages: [left] }), 9)).toEqual(chain({ stages: [left] }));
    expect(chainRead(chain({ state: "running", stages: [stage({ state: "working", endedAt: null, recordsLeft: true })] }), 9)?.stages[0]).toMatchObject({ state: "failed", recordsLeft: true });
    for (const other of [false, "yes"]) expect(chainRead({ ...chain(), stages: [{ ...left, recordsLeft: other }] } as unknown as Chain, 9)?.stages[0]).not.toHaveProperty("recordsLeft");
  });

  it("reads a chain written before a chain kept the time of its state as in that state since its newest stage ended, since that stage started where it did not end, and since 0 where it holds no stage", () => {
    const { since: _since, ...written } = chain({ stages: [stage(), stage({ round: 2, startedAt: 3, endedAt: 4 })] });
    expect(isChain(written)).toBe(true);
    expect(chainRead(written, 9)?.since).toBe(4);
    expect(chainRead({ ...written, stages: [stage({ startedAt: 3, endedAt: null, state: "failed" })] }, 9)?.since).toBe(3);
    expect(chainRead({ ...written, stages: [] }, 9)?.since).toBe(0);
  });

  it("reads a chain an earlier build stored with a stage of the kind `seal` as one whose stage is of the kind `inspection`, so the file that holds it is read whole", () => {
    const earlier = { ...chain(), stages: [stage(), { ...stage({ round: 1, startedAt: 3, endedAt: 4 }), kind: "seal" }] } as unknown;
    expect(isChain(earlier)).toBe(true);
    expect(chainRead(earlier as Chain, 9)?.stages.map(({ kind }) => kind)).toEqual(["round", "inspection"]);
  });

  it("reads no chain whose stage names a kind no build stored, a member name of Object.prototype among them", () => {
    for (const kind of ["constructor", "toString", "__proto__", "hasOwnProperty", "sealed"]) expect(isChain({ ...chain(), stages: [{ ...stage(), kind }] }), kind).toBe(false);
  });

  it("reads a chain stored running as stopped: its sentence says that the daemon ended while the stage ran, and the stage that was working has failed", () => {
    const working = stage({ kind: "fix-pass", round: 2, state: "working", endedAt: null, headlessId: 9 });
    expect(chainRead(chain({ state: "running", says: "The fix pass of round 2 is running.", stages: [stage(), working] }), 9)).toEqual({
      state: "stopped",
      // Stopped since the clock of the daemon that reads it, not since the chain began to run.
      since: 9,
      says: "The daemon ended while the fix pass of round 2 ran.",
      stages: [stage({ headlessId: null }), { ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }],
    });
    expect(chainRead(chain({ state: "running", says: "Review round 1 is running.", stages: [stage({ state: "working", endedAt: null })] }), 9)?.says).toBe("The daemon ended while review round 1 ran.");
    const gate = stage({ kind: "gate", round: 2, state: "working", endedAt: null, headlessId: null, gate: { command: "true", exitCode: null, output: false } });
    expect(chainRead(chain({ state: "running", says: "The broad gate is running.", stages: [gate] }), 9)).toMatchObject({ says: "The daemon ended while the broad gate ran.", stages: [{ ...gate, state: "failed", failure: "the daemon ended while the stage ran" }] });
    // A chain that was between two stages had none working.
    expect(chainRead(chain({ state: "running", says: "Owlery is reading the work item's records." }), 9)).toMatchObject({ state: "stopped", since: 9, says: "The daemon ended while the chain ran.", stages: [stage({ headlessId: null })] });
  });

  it("keeps the process id of the stage the daemon's end cut, so the next daemon can end that process, with the mark of the Mac's start beside it, and reads a process id or a mark no build writes as none (#55, Scope item 8; S2 of #402)", () => {
    const working = stage({ kind: "build", round: 1, state: "working", endedAt: null, headlessId: 9, pid: 4321, boot: "a start" });
    expect(chainRead(chain({ state: "running", says: "The build of phase 1 is running.", stages: [working] }), 9)?.stages).toEqual([{ ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }]);
    for (const pid of [0, -1, 2.5, "4321", null]) expect(chainRead(chain({ stages: [{ ...stage(), pid } as unknown as ChainStage] }), 9)?.stages[0], JSON.stringify(pid)).toEqual(stage({ headlessId: null }));
    for (const boot of ["", 7, null]) expect(chainRead(chain({ stages: [{ ...stage(), pid: 4321, boot } as unknown as ChainStage] }), 9)?.stages[0], JSON.stringify(boot)).toEqual(stage({ headlessId: null, pid: 4321 }));
    expect(chainRead(chain({ stages: [stage({ boot: "a start" })] }), 9)?.stages[0]).toEqual(stage({ headlessId: null }));
  });

  it("keeps the files the stage the daemon's end cut was allowed to write, reads a value of another form as none, and drops the files an earlier build named beside them as changed (#469, H4; #2031, T14)", () => {
    const read = (held: unknown): ChainStage | undefined => chainRead(chain({ state: "running", says: "The build of phase 1 is running.", stages: [{ ...stage({ state: "working", endedAt: null }), runFiles: held, runFilesChanged: held } as unknown as ChainStage] }), 9)?.stages[0];
    expect(read([".vscode/tasks.json", ".mcp.json"])).toMatchObject({ state: "failed", runFiles: [".vscode/tasks.json", ".mcp.json"] });
    expect(read([".mcp.json"])).not.toHaveProperty("runFilesChanged");
    for (const held of [undefined, null, "a", {}, [], [1], [".mcp.json", null]]) {
      expect(read(held), JSON.stringify(held)).not.toHaveProperty("runFiles");
    }
  });

  it("keeps the session and the account of the stage the daemon's end cut, a session launched under no account among them, with those fields alone, and reads one of another form as none (S15, S16 of #141)", () => {
    const session = { id: "s-1", account: { id: 0, name: "System default" } };
    const read = (held: unknown): ChainStage | undefined => chainRead(chain({ state: "running", says: "The build of phase 1 is running.", stages: [{ ...stage({ state: "working", endedAt: null }), session: held } as unknown as ChainStage] }), 9)?.stages[0];
    expect(read(session)?.session).toEqual(session);
    expect(read({ id: "s-1", account: null })?.session).toEqual({ id: "s-1", account: null });
    expect(read({ ...session, more: 1, account: { ...session.account, folder: "/a" } })?.session).toEqual(session);
    for (const held of [undefined, null, "s-1", {}, { id: "s-1" }, { id: "", account: null }, { id: 1, account: null }, { id: "s-1", account: 3 }, { id: "s-1", account: { id: 3 } }, { id: "s-1", account: { id: -1, name: "Work" } }, { id: "s-1", account: { id: "3", name: "Work" } }]) expect(read(held), JSON.stringify(held)).not.toHaveProperty("session");
  });

  it("reads a cut stage's process as its own where `ps -o lstart=` names a start no earlier than the second the stage started in and within a minute of it, as another's at any other start, and as neither where ps printed none or what it cannot read, since nothing then shows whose it is (#55, Scope item 8; #402)", () => {
    const at = new Date(2026, 11, 1, 10, 23, 45, 600).getTime();
    expect(cutStageRuns("Tue Dec  1 10:23:45 2026", at)).toBe(true);
    expect(cutStageRuns("Tue Dec  1 10:23:46 2026\n", at)).toBe(true);
    expect(cutStageRuns("Tue Dec  1 10:24:45 2026", at)).toBe(true);
    // A process that started long after the stage took an id the system gave again, as after a restart of the machine.
    expect(cutStageRuns("Tue Dec  1 10:24:46 2026", at)).toBe(false);
    expect(cutStageRuns("Wed Dec  2 08:00:00 2026", at)).toBe(false);
    expect(cutStageRuns("Mon Nov 30 22:00:00 2026", at)).toBe(false);
    expect(cutStageRuns("Tue Dec  1 10:23:44 2026", at)).toBe(false);
    expect(cutStageRuns("Wed Dec 31 23:59:59 2025", at)).toBe(false);
    for (const printed of ["", "yesterday", "Tue Foo  1 10:23:45 2026", "2026-12-01T10:23:45"]) expect(cutStageRuns(printed, at), printed).toBeNull();
  });

  it("says that Owlery holds the merge for the heavy decisions, the reversals and the steps, and that the branch commits a path the ignore rules ignore (#55, Scope items 10 and 12)", () => {
    expect(heavyUnreadSays({ heavy: 1, steps: 0 })).toBe('Owlery holds the merge, since you have not read 1 heavy decision of the work item. Read it under "Decided without asking" in the work item\'s view.');
    expect(heavyUnreadSays({ heavy: 2, steps: 1 })).toBe('Owlery holds the merge, since you have not read 2 heavy decisions and have not taken 1 step of the work item. Read them under "Decided without asking" in the work item\'s view. Owlery does not wait for a step that files an issue, nor for a kept finding.');
    const lines = [{ line: 9, why: "the decision block holds no `decided:` line, and it holds one" }, { line: 20, why: "an open fence." }, { line: 30, why: "Another." }];
    const first = "Owlery holds the merge, since line 9 of the work item's decisions.md was not read, and a heavy decision may stand there: the decision block holds no `decided:` line, and it holds one.";
    const anew = "or take it out, and Owlery judges the merge again. A heavy decision that then stands there waits for your read.";
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: lines.slice(0, 1) })?.held).toBe(`${first} Mend that text ${anew}`);
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: lines.slice(0, 2) })?.held).toBe(`${first} 1 more line was not read either. Mend each ${anew}`);
    expect(recordHoldOf({ heavy: 1, steps: 0, refused: lines })?.held).toBe(`${heavyUnreadSays({ heavy: 1, steps: 0 })} ${first} 2 more lines were not read either. Mend each ${anew}`);
    expect(recordHoldOf({ heavy: 1, steps: 1, refused: [] })).toEqual({ held: heavyUnreadSays({ heavy: 1, steps: 1 }), personHold: "read" });
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: [] })).toBeNull();
    // Owlery makes the commit of a reversal, which costs an inspection.
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: [], reversed: 2 })).toEqual({ held: 'Owlery holds the merge until a commit holds your reversal of 2 decisions. Owlery makes that commit itself. That commit lapses the inspection, so press "New inspection" after it.' });
    // A step marked taken is no step the person has not taken: only the commit of the mark is waited for, which leaves the inspection standing.
    expect(recordHoldOf({ heavy: 0, steps: 1, marked: 1, refused: [] })).toEqual({ held: 'Owlery holds the merge until a commit holds your mark of 1 step as taken. Owlery makes that commit itself.' });
    const both = recordHoldOf({ heavy: 0, steps: 3, marked: 2, reversed: 1, refused: [] });
    expect(both).toMatchObject({ personHold: "step", heldForPerson: true });
    expect(both?.held).toBe(`${heavyUnreadSays({ heavy: 0, steps: 1 })} Owlery holds the merge until a commit holds your reversal of 1 decision and your mark of 2 steps as taken. Owlery makes that commit itself. That commit lapses the inspection, so press "New inspection" after it.`);
    // A reversal the head holds is the person's to end: the route has no fix pass that would.
    const unanswered = 'Owlery holds the merge, since no fix pass has answered your reversal of 1 decision, and none runs on the work item\'s route, which has no review. Choose a route with a review and an inspection with "Route…" in the work item\'s menu, and then press "New inspection", or merge the pull request yourself.';
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: [], unanswered: 1 })).toEqual({ held: unanswered, personHold: "reversal", heldForPerson: true });
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: [], unanswered: 2 })?.held).toContain("your reversal of 2 decisions, and none runs");
    // Beside a reversal no commit holds, each is said once; beside a step it is the reversal's hold, and beside a read or a mending that one's.
    expect(recordHoldOf({ heavy: 0, steps: 0, refused: [], reversed: 1, unanswered: 1 })).toEqual({ held: `Owlery holds the merge until a commit holds your reversal of 1 decision. Owlery makes that commit itself. That commit lapses the inspection, so press "New inspection" after it. ${unanswered}`, personHold: "reversal", heldForPerson: true });
    expect([{ steps: 1 }, { heavy: 1 }, { refused: lines.slice(0, 1) }, { apart: "The head's." }].map((more) => recordHoldOf({ heavy: 0, steps: 0, refused: [], unanswered: 1, ...more })).map((hold) => [hold?.personHold, hold?.held.includes(unanswered)])).toEqual([["reversal", true], ["read", true], ["record", true], ["record", true]]);
    expect(heavyUnreadSays({ heavy: 0, steps: 2 })).toBe("Owlery holds the merge, since you have not taken 2 steps of the work item. Owlery does not wait for a step that files an issue, nor for a kept finding.");
    expect(ignoredSentSays(".env")).toBe("The branch commits .env, which the repository's ignore rules ignore, and Owlery sends no such file.");
  });

  it("says that a chain waits for a pane of its work item that works, and, given the worktree's setup command, that it waits for that command for as long as it runs, that ending it lets the chain go on, and names the command (#55, Scope item 6)", () => {
    expect(paneWorksSays()).toBe("The chain waits for a session of the work item, or an agent it started, to stop working before the next stage.");
    expect(paneWorksSays("pnpm install && pnpm run watch")).toBe("The chain waits for the worktree's setup command to end, for as long as it runs, before the next stage; end the command to go on: pnpm install && pnpm run watch");
  });

  it("says why a chain the daemon's end cut did not start again at the next daemon's start, from a reason of either case and with or without its stop, ending on one stop (#55, Scope item 8)", () => {
    expect(cutNotResumedSays("the work item has no branch yet")).toBe("The chain did not start again after the daemon's end. The work item has no branch yet.");
    expect(cutNotResumedSays("The worktree holds a change no commit holds, at notes.txt.")).toBe("The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at notes.txt.");
  });

  it("reads a stage that a build before the gate stored, which holds no gate field, with no gate's run, and a gate's stage with its run: the command, the exit code and whether output is kept, and nothing else the file's entry carries", () => {
    const { gate: _gate, ...before } = stage();
    const written = { ...chain(), stages: [before, GATE] };
    expect(isChain(written)).toBe(true);
    expect(chainRead(written, 9)?.stages).toEqual([stage({ headlessId: null }), GATE]);
    const more = { ...chain(), stages: [{ ...GATE, gate: { ...GATE.gate, pid: 7 } }] };
    expect(isChain(more)).toBe(true);
    expect(chainRead(more as Chain, 9)?.stages).toEqual([GATE]);
    // A run whose command still runs, and one no process exited of, hold no exit code.
    expect(isChain(chain({ stages: [stage({ kind: "gate", gate: { command: "true", exitCode: null, output: false } })] }))).toBe(true);
    for (const gate of [{}, "true", 0, [], { command: 1, exitCode: 0, output: true }, { command: "true", exitCode: "0", output: true }, { command: "true", exitCode: 0, output: "yes" }, { command: "true", exitCode: 0 }, { command: "true", output: true }, { exitCode: 0, output: true }]) {
      expect(isChain({ ...chain(), stages: [{ ...GATE, gate }] }), JSON.stringify(gate)).toBe(false);
    }
  });

  it("keeps the name of the check a gate's run is of, reads a run stored with none, as an earlier daemon stored it, with none, and reads a name that is no text as none, so the file that holds it is read whole (H6 and acceptance row 11 of #768)", () => {
    const lint = stage({ kind: "gate", headlessId: null, gate: { command: "pnpm lint", exitCode: 1, output: true, check: "lint" } });
    expect(chainRead(chain({ stages: [lint, GATE] }), 9)?.stages).toEqual([lint, GATE]);
    expect(chainRead(chain({ stages: [GATE] }), 9)?.stages[0]?.gate).toEqual({ command: "pnpm -r run check", exitCode: 0, output: true });
    for (const check of [1, null, ["lint"], { name: "lint" }]) {
      const written = { ...chain(), stages: [{ ...lint, gate: { ...lint.gate, check } }] };
      expect(isChain(written), JSON.stringify(check)).toBe(true);
      expect(chainRead(written as unknown as Chain, 9)?.stages[0]?.gate, JSON.stringify(check)).toEqual({ command: "pnpm lint", exitCode: 1, output: true });
    }
  });

  it("names the broad gate in a chain's sentences, whatever round it follows", () => {
    expect(runningSays("gate", 2)).toBe("The broad gate is running.");
    expect(stoppedSays("gate", 2, "the command exited with code 3")).toBe("The broad gate failed: the command exited with code 3.");
    expect(refusalsText(null, NAME, { kind: "gate", round: 2, role: "inspector", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")[4]).toBe("| gate 2 | inspector | Bash | runs a command | no-command |");
  });

  it("names the inspector's session in a chain's sentences, whatever round it follows, and says an inspection and a withheld verdict", () => {
    expect(runningSays("inspection", 2)).toBe("The inspector's session is running.");
    expect(stoppedSays("inspection", 2, "its answer holds no section of the inspection")).toBe("The inspector's session failed: its answer holds no section of the inspection.");
    expect(clearedSays(2, HEAD)).toBe("The inspector cleared ccccccc, after round 2.");
    expect(withheldSays("The changelog names `gone.ts`, which the tree does not hold.")).toBe("The inspector withheld its verdict: The changelog names `gone.ts`, which the tree does not hold.");
    expect(withheldSays("no reason is given")).toBe("The inspector withheld its verdict: no reason is given.");
    expect(refusalsText(null, NAME, { kind: "inspection", round: 2, role: "inspector", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")[4]).toBe("| inspection 2 | inspector | Bash | runs a command | no-command |");
    const inspection = stage({ kind: "inspection", round: 2, state: "working", endedAt: null, headlessId: 3 });
    expect(chainRead(chain({ state: "running", says: "The inspector's session is running.", stages: [inspection] }), 9)).toMatchObject({ state: "stopped", says: "The daemon ended while the inspector's session ran.", stages: [{ ...inspection, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null }] });
  });

  it("names the pull request stage in a chain's sentences, whatever round it follows, says the pull request it opened and the inspection it gave an open one, and keeps a chain whose newest stage is one", () => {
    expect(runningSays("pull-request", 2)).toBe("The pull request stage is running.");
    expect(stoppedSays("pull-request", 2, "gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login")).toBe("The pull request stage failed: gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login.");
    expect(pullRequestOpenSays(12)).toBe("Pull request #12 is open.");
    expect(pullRequestCarriesSays(12, HEAD)).toBe("Pull request #12 carries the inspection at ccccccc.");
    const opening = stage({ kind: "pull-request", round: 2, state: "working", endedAt: null, headlessId: null });
    expect(isChain(chain({ stages: [opening] }))).toBe(true);
    expect(chainRead(chain({ state: "running", says: "The pull request stage is running.", stages: [opening] }), 9)).toMatchObject({ state: "stopped", says: "The daemon ended while the pull request stage ran.", stages: [{ ...opening, state: "failed", failure: "the daemon ended while the stage ran" }] });
  });

  it("says why the chain did not start again after the change, from a reason of either case and with or without its stop, ending on one stop (#393 scenario 12)", () => {
    expect(notRestartedSays("the work item is being deleted")).toBe("The chain did not start again after the change of its route. The work item is being deleted.");
    expect(notRestartedSays("The worktree holds a change no commit holds, at notes.txt.")).toBe("The chain did not start again after the change of its route. The worktree holds a change no commit holds, at notes.txt.");
  });

  it("reads a chain that an earlier build stored as reviewed, with the commit it settled at or without, or as sealed as no chain, and takes it as a chain of the file", () => {
    const reviewed = { ...chain(), state: "reviewed", says: "The review rounds settled at ccccccc, after round 1.", reviewedAt: HEAD };
    expect(isChain(reviewed)).toBe(true);
    expect(chainRead(reviewed as unknown as WrittenChain, 9)).toBeNull();
    const { reviewedAt: _at, ...bare } = reviewed;
    expect(isChain(bare)).toBe(true);
    expect(chainRead(bare as unknown as WrittenChain, 9)).toBeNull();
    // An earlier build of this release rested a chain `sealed` once nothing was owed, and the state stayed after the branch moved on.
    const sealed = { ...chain(), state: "sealed" };
    expect(isChain(sealed)).toBe(true);
    expect(chainRead(sealed as unknown as WrittenChain, 9)).toBeNull();
    // A chain of this build that an earlier build's field rides on is read without it.
    expect(isChain({ ...chain(), reviewedAt: null })).toBe(true);
    expect(chainRead({ ...chain(), reviewedAt: null } as unknown as WrittenChain, 9)).toEqual(chain({ stages: [stage({ headlessId: null })] }));
  });

  it("tells a chain from what is none: a state, a stage's kind or a stage's state the protocol does not list, and a field of another type", () => {
    expect(isChain(chain())).toBe(true);
    expect(isChain(chain({ stages: [] }))).toBe(true);
    // Each kind of stage and each state the protocol lists is a chain's.
    for (const kind of ["round", "fix-pass", "judgment", "ruling", "inspection"] as const) expect(isChain(chain({ stages: [stage({ kind })] })), kind).toBe(true);
    for (const state of ["running", "parked", "stopped", "rested"] as const) expect(isChain(chain({ state })), state).toBe(true);
    for (const wrong of [null, {}, { ...chain(), state: "reviewing" }, { ...chain(), says: 1 }, { ...chain(), reviewedAt: 1 }, { ...chain(), state: "reviewed", reviewedAt: 1 }, { ...chain(), stages: "none" }, { ...chain(), since: "5" }, { ...chain(), since: null }, chain({ stages: [stage({ kind: "audit" as "round" })] }), chain({ stages: [stage({ state: "stopped" as "failed" })] }), chain({ stages: [{ ...stage(), refusals: "0" } as unknown as ChainStage] }), chain({ stages: [{ ...stage(), round: null } as unknown as ChainStage] })]) {
      expect(isChain(wrong), JSON.stringify(wrong)).toBe(false);
    }
  });
});

describe("a chain's stages as a stage is listed", () => {
  const stage = (round: number, more: Partial<ChainStage> = {}): ChainStage => ({ kind: "round", round, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null, ...more });

  it("lists a stage as the chain's newest, after the stages it holds, and keeps the newest as many as the bound, so a stage listed on a chain that holds that many takes the oldest one's place", () => {
    expect(withNewestStage([stage(1)], stage(2))).toEqual([stage(1), stage(2)]);
    expect(withNewestStage([], stage(1))).toEqual([stage(1)]);
    const full = Array.from({ length: CHAIN_STAGES_KEPT }, (_, index) => stage(index));
    const listed = withNewestStage(full, stage(CHAIN_STAGES_KEPT));
    expect([listed.length, listed[0]?.round, listed.at(-1)?.round]).toEqual([CHAIN_STAGES_KEPT, 1, CHAIN_STAGES_KEPT]);
    // The chain the stage was listed on keeps its stages as they were.
    expect(full.length).toBe(CHAIN_STAGES_KEPT);
  });

  it("replaces the one listed stage given, the same object and not a stage of the same fields, and keeps every other stage in its place, and replaces none where that stage is no longer listed", () => {
    const was = stage(2, { state: "working", endedAt: null });
    const twin = { ...was };
    const by = stage(2);
    expect(withStageReplaced([stage(1), was, twin], was, by)).toEqual([stage(1), by, twin]);
    expect(withStageReplaced([stage(1), twin], was, by)[1]).toBe(twin);
  });
});
