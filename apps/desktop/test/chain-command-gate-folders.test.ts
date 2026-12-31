// layer: process
// The run folders of the chain command's `gate`
// (`src/daemon/chain-command-stages.ts#gate`): its making begins the removal
// of the folders earlier runs left in the same place, and a signal the
// command's context catches while the gate's command runs ends that command,
// removes the run's folder and commits nothing. Each case calls the
// subcommands in a temporary repository, in the case's own process, with a
// place for runs' folders of its own; the signal is driven through the
// context's target, which stands in for the process
// (`chain-command-signals.test.ts`).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { gateStoppedSays } from "../src/daemon/chain/says";
import { END_SIGNALS, type EndSignal, signalEndSays, signalEnds } from "../src/daemon/chain-command-signals";
import { leftRemovedSays } from "../src/daemon/gate-folders-left";
import { makerGone } from "../src/daemon/run-makers";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { alive } from "./built-app";
import { BRANCH, commandOn } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { clean, givenRound } from "./chain-roles";
import { head } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A place for runs' folders of the case's own, by its real path. */
function place(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-left-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** Makes in `parent` the folder a run of a process that has ended left, holding a file in its `tmp`, and gives its path and the process's id. */
function leftFolder(parent: string): { left: string; ended: number } {
  const { pid } = spawnSync("/bin/sh", ["-c", "exit 0"]);
  if (pid === undefined || !makerGone(pid)) throw new Error(`the ended process's id ${String(pid)} is held again`);
  const left = join(parent, `owlery-gate-${String(pid)}-aB3dE6`);
  mkdirSync(join(left, "tmp"), { recursive: true });
  writeFileSync(join(left, "tmp", "file"), "left\n");
  return { left, ended: pid };
}

/** Records round 1 with no finding, so the records owe the broad gate. */
async function owesGate(on: Awaited<ReturnType<typeof commandOn>>): Promise<void> {
  await on.said(["start"]);
  const round = await on.said(["owed"]);
  await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
}

describe("the run folders of the chain command's gate", () => {
  it("removes, once it has made the run's folder, a folder an earlier run left in the same place whose maker no longer runs, says so on its error output, and hands its own folder to the command as before, beside the work item's branch (S2, S11, S23 of #2028)", async () => {
    const parent = place();
    const { left, ended } = leftFolder(parent);
    const on = await commandOn(cleanups, { gate: 'if [ -d "$TMPDIR" ]; then echo "$TMPDIR" > "$HOME/tmp"; fi; echo "$OWLERY_GATE_BRANCH" > "$HOME/branch"', gateFolderParent: parent });
    await owesGate(on);
    expect(await on.said(["gate"])).toMatchObject({ recorded: "gate", round: 1 });
    expect(read(join(on.folder, "branch"))).toBe(`${BRANCH}\n`);
    const own = dirname(read(join(on.folder, "tmp")).trim());
    expect([dirname(own), basename(own)]).toEqual([parent, expect.stringMatching(new RegExp(`^owlery-gate-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"))]);
    await until(() => (on.told.includes(leftRemovedSays(left, ended)) ? true : undefined), "the line of the removed folder", { read: () => on.told });
    expect(readdirSync(parent)).toEqual([]);
  });

  it("ends the gate's command and removes the run's folder at an interrupt, `SIGTERM` or `SIGHUP` its context catches while the command runs, refuses the run with the signal's sentence and commits nothing, a command that takes the signal and exits with 0 among them, and then ends by the same signal (S8)", async () => {
    for (const signal of END_SIGNALS) {
      const listeners = new Map<EndSignal, () => void>();
      // Each signal raised, with what the place for runs' folders held when it was raised.
      const raised: [EndSignal, string[]][] = [];
      const said: string[] = [];
      const parent = place();
      const signals = signalEnds({ on: (each, listener) => void listeners.set(each, listener), off: (each) => void listeners.delete(each), raise: (each) => void raised.push([each, readdirSync(parent)]) }, (line) => said.push(line));
      const on = await commandOn(cleanups, { gate: `echo "$TMPDIR" > "$HOME/tmp"; trap 'exit 0' TERM; echo $$ > "$HOME/shell"; while [ -d "$HOME" ]; do sleep 0.05; done`, gateFolderParent: parent, signals });
      await owesGate(on);
      const before = head(on.repo);
      const shell = join(on.folder, "shell");
      const ran = on.run(["gate"]);
      const pid = Number(await until(() => (existsSync(shell) && readFileSync(shell, "utf8").endsWith("\n") ? readFileSync(shell, "utf8") : undefined), "the id the gate's command writes"));
      expect([...listeners.keys()]).toEqual(["SIGINT", "SIGTERM", "SIGHUP"]);
      listeners.get(signal)?.();
      expect(await ran).toEqual({ code: 1, out: "", err: `${gateStoppedSays(BROAD_GATE, `the chain command got ${signal}, which ended the command`)}\n` });
      await until(() => (raised.length > 0 ? true : undefined), "the signal raised again", { read: () => raised });
      expect([raised, said]).toEqual([[[signal, []]], [signalEndSays(signal)]]);
      // The run left no process, so nothing is said of any (S5 of #1773).
      expect(on.told.filter((line) => line.includes("left"))).toEqual([]);
      expect(alive(pid)).toBe(false);
      expect(existsSync(dirname(read(join(on.folder, "tmp")).trim()))).toBe(false);
      expect(readdirSync(parent)).toEqual([]);
      expect(head(on.repo)).toBe(before);
      expect(existsSync(join(on.repo, DIRECTORY, "trail/gate.md"))).toBe(false);
      expect(listeners.size).toBe(0);
    }
  });

  it("holds no handler of a signal before the gate runs nor once its command has ended and the run passed, so a signal then ends the command by the system's default action, and takes them off once the run's folder is gone, so a signal that comes during the removal still has what Owlery ended said (S9, S10 of #1761)", async () => {
    const set: EndSignal[][] = [];
    const parent = place();
    // What the place for runs' folders held each time a handler came off.
    const heldAtOff: string[][] = [];
    const listeners = new Map<EndSignal, () => void>();
    const signals = signalEnds({ on: (each, listener) => void listeners.set(each, listener), off: (each) => void (listeners.delete(each) && heldAtOff.push(readdirSync(parent))), raise: () => undefined }, () => undefined);
    const on = await commandOn(cleanups, { gate: "true", gateFolderParent: parent, signals });
    await owesGate(on);
    set.push([...listeners.keys()]);
    expect(await on.said(["gate"])).toMatchObject({ recorded: "gate", round: 1 });
    set.push([...listeners.keys()]);
    expect(set).toEqual([[], []]);
    expect(heldAtOff).toEqual([[], [], []]);
  });
});
