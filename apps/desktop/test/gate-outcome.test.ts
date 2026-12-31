// layer: logic
// The outcome of one run of a broad gate (`src/daemon/gate-outcome.ts`): the
// failure a command's end gives, and whether a first run that ended while the
// machine was over its load runs once more, with what it hands the second;
// and the chain's sentence while the command runs
// (`src/daemon/chain/says.ts#withGateInput`). Each case gives
// the function the end and the machine, or the config's text, and reads what
// it answers; none starts a command.
import { describe, expect, it } from "vitest";
import { earlierRunSays, gateRunningSays, withGateInput } from "../src/daemon/chain/says";
import { GATE_LIMIT_SAYS, type GateOutcomeInput, gateOutcome } from "../src/daemon/gate-outcome";
import { FAILED_IN_WORKTREE } from "../src/daemon/gate-where";
import { gateInputOf } from "../src/daemon/records-place";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { DIRECTORY } from "./chain-work-item";

const PASSED = { exitCode: 0, signal: null, error: null };
const COMMIT = "abc1234";
/** The words of what earlier runs left that a case's run is given. */
const LEFT = "1 process left by earlier runs was running, using 1.0 cores (pid 7)";

/** A first run's input on a machine over its load, with the command's end the case names. */
function run(input: Partial<GateOutcomeInput>): ReturnType<typeof gateOutcome> {
  return gateOutcome({ end: PASSED, stop: () => null, first: true, over: true, commit: COMMIT, load: 9, cores: 4, beside: 1, earlierLeft: () => Promise.resolve(LEFT), ...input });
}

describe("the failure of a run", () => {
  it("is none where the command exited with 0 and nothing stopped it", async () => {
    expect((await run({})).failure).toBeNull();
  });

  it("names the code of a command that exited with another code", async () => {
    expect((await run({ end: { exitCode: 3, signal: null, error: null } })).failure).toBe("the command exited with code 3");
  });

  it("names the signal that ended a command, ahead of its code", async () => {
    expect((await run({ end: { exitCode: 3, signal: "SIGKILL", error: null } })).failure).toBe("the signal SIGKILL ended the command");
  });

  it("names the start that failed, ahead of a signal and a code", async () => {
    expect((await run({ end: { exitCode: 3, signal: "SIGKILL", error: "spawn /bin/sh ENOENT" } })).failure).toBe("the command did not start: spawn /bin/sh ENOENT");
  });

  it("gives the stop's own sentence, ahead of how the command ended, so a command that took the stop's signal and exited with 0 has failed", async () => {
    expect((await run({ stop: () => GATE_LIMIT_SAYS })).failure).toBe("the command reached its time limit and was stopped");
    expect((await run({ stop: () => "a stop was asked", end: { exitCode: 3, signal: null, error: null } })).failure).toBe("a stop was asked");
  });
});

describe("where a failed command ran (S18 of #2028)", () => {
  it("is the work item's worktree where the command itself failed: by its code, by a signal, first run or second, on a calm machine or a busy one, and by its time limit", async () => {
    for (const input of [
      { end: { exitCode: 3, signal: null, error: null } },
      { end: { exitCode: 3, signal: null, error: null }, over: false },
      { end: { exitCode: null, signal: "SIGKILL", error: null }, first: false },
      { stop: () => GATE_LIMIT_SAYS },
    ] as Partial<GateOutcomeInput>[])
      expect((await run(input)).where, JSON.stringify(input)).toBe(FAILED_IN_WORKTREE);
  });

  it("is not said of a run that passed, of a command that did not start, or of one that another stop than its time limit ended", async () => {
    for (const input of [{}, { end: { exitCode: 3, signal: null, error: "spawn /bin/sh ENOENT" } }, { stop: () => "a stop was asked", end: { exitCode: 3, signal: null, error: null } }] as Partial<GateOutcomeInput>[])
      expect((await run(input)).where, JSON.stringify(input)).toBe("");
  });
});

describe("whether a run runs once more", () => {
  const again = (ended: string): { says: string; left: string } => ({ says: earlierRunSays({ commit: COMMIT, ended, load: 9, cores: 4, beside: 1, left: LEFT }), left: LEFT });

  it("gives the earlier run's sentence, with the words of what earlier runs left inside it, and those words, for a first run that exited with a code while the machine was over its load", async () => {
    expect((await run({ end: { exitCode: 3, signal: null, error: null } })).again).toEqual(again("exit code 3"));
  });

  it("gives it for a first run that a signal ended while the machine was over its load", async () => {
    expect((await run({ end: { exitCode: null, signal: "SIGKILL", error: null } })).again).toEqual(again("the signal SIGKILL"));
  });

  it("asks for what earlier runs left only where the run runs once more (A13)", async () => {
    let asked = 0;
    const earlierLeft = (): Promise<string> => {
      asked += 1;
      return Promise.resolve(LEFT);
    };
    await run({ earlierLeft });
    await run({ over: false, end: { exitCode: 3, signal: null, error: null }, earlierLeft });
    await run({ first: false, end: { exitCode: 3, signal: null, error: null }, earlierLeft });
    expect(asked).toBe(0);
    await run({ end: { exitCode: 3, signal: null, error: null }, earlierLeft });
    expect(asked).toBe(1);
  });

  it("gives none where the machine was calm", async () => {
    expect((await run({ over: false, end: { exitCode: 3, signal: null, error: null } })).again).toBeNull();
  });

  it("gives none for a run that is not the first, whatever the load", async () => {
    expect((await run({ first: false, end: { exitCode: 3, signal: null, error: null } })).again).toBeNull();
  });

  it("gives none for a command that exited with 0, that did not start, or that a stop ended", async () => {
    expect((await run({})).again).toBeNull();
    expect((await run({ end: { exitCode: null, signal: null, error: "spawn /bin/sh ENOENT" } })).again).toBeNull();
    expect((await run({ stop: () => GATE_LIMIT_SAYS, end: { exitCode: null, signal: "SIGTERM", error: null } })).again).toBeNull();
  });

  it("gives none, and the stop's failure, where a stop comes while what earlier runs left is ended (S10 of #1761)", async () => {
    let stop: string | null = null;
    const earlierLeft = (): Promise<string> => {
      stop = "a stop was asked";
      return Promise.resolve(LEFT);
    };
    expect(await run({ end: { exitCode: 3, signal: null, error: null }, stop: () => stop, earlierLeft })).toEqual({ failure: "a stop was asked", where: "", again: null });
  });

  it("names the load, the cores and the commands beside it as the run read them, and says none read where the load is null", async () => {
    expect((await run({ end: { exitCode: 3, signal: null, error: null }, load: null, cores: null, beside: 0 })).again?.says).toBe(earlierRunSays({ commit: COMMIT, ended: "exit code 3", load: null, cores: null, beside: 0, left: LEFT }));
  });
});

describe("the chain's sentence while the gate's command runs", () => {
  /** The sentence of a broad gate that runs under the `config.json` whose `Check inputs` holds `inputs`. */
  const running = (inputs: unknown): string => withGateInput(gateRunningSays(BROAD_GATE), gateInputOf(JSON.stringify({ "Broad gate": "true", "Check inputs": inputs }), DIRECTORY).unread);

  it("says that Owlery did not read the broad gate's input that config.json declares, and that the input is every path outside the work item's directory, and says nothing of the input where it read it (S6)", () => {
    expect(running({ "Broad gate": "src/" })).toBe("The broad gate is running. Owlery did not read the broad gate's input: `Broad gate` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone, so it is every path outside the work item's directory.");
    expect(running({ "Broad gate": ["src/"] })).toBe("The broad gate is running.");
  });
});
