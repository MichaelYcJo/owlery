// layer: process
// The launchers the daemon writes for a pane that carries the Owl Chain
// (`src/daemon/pane-chain.ts`): the chain command's and the runner's, each
// run as a process of its own from a folder whose name holds a space and a
// quote. The texts a pane is given, the files written beside them and whether
// a folder carries the chain are `pane-chain-texts.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HEAD_FILE, LAUNCHER_FILE, RUNNER_FILE, paneHead, writePaneChain, writeRunner } from "../src/daemon/pane-chain";

const dirs: string[] = [];
function scratch(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-chain-")));
  dirs.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A script that prints the arguments it was given and what its environment holds of the variable that makes Electron run as Node. */
function printing(dir: string): string {
  const script = join(dir, "prints.js");
  writeFileSync(script, "process.stdout.write(JSON.stringify({ args: process.argv.slice(2), asNode: process.env.ELECTRON_RUN_AS_NODE ?? null }));\n");
  return script;
}

describe("writePaneChain", () => {
  it("writes a launcher that runs the chain command's script with the Node it was given, as Node for that one process, and hands it every argument as it was typed, from a folder whose name holds a space and a quote", () => {
    const dir = join(scratch(), "a run's folder");
    mkdirSync(dir);
    const { launcher } = writePaneChain(dir, { node: process.execPath, script: printing(dir), bundleDir: join(dir, "bundle") });
    // The pane's own environment holds no such variable: the daemon's pane drops it (`pty.ts#terminalEnv`).
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    const printed = execFileSync(launcher, ["inspect", "an answer.md", "--inspected-by", "it's"], { encoding: "utf8", env });
    expect(JSON.parse(printed)).toEqual({ args: ["inspect", "an answer.md", "--inspected-by", "it's"], asNode: "1" });
  });

  it("writes over the files an earlier daemon left, and names the launcher apart from the folder the chain command keeps its files in", () => {
    const dir = scratch();
    writeFileSync(join(dir, HEAD_FILE), "an earlier build's head\n");
    writeFileSync(join(dir, LAUNCHER_FILE), "#!/bin/sh\nexit 9\n", { mode: 0o644 });
    const { launcher, headFile } = writePaneChain(dir, { node: process.execPath, script: printing(dir), bundleDir: join(dir, "bundle") });
    expect(readFileSync(headFile, "utf8")).toBe(paneHead());
    expect(statSync(launcher).mode & 0o777).toBe(0o700);
    expect(JSON.parse(execFileSync(launcher, ["owed"], { encoding: "utf8" })).args).toEqual(["owed"]);
    // The command writes each stage's prompt under `chain/<work item>/` of the run folder (`chain-command-stages.ts#stageFolder`), so a launcher named `chain` would stand where that folder goes.
    mkdirSync(join(dir, "chain", "1-a-work-item"), { recursive: true });
  });
});

describe("writeRunner", () => {
  it("writes the runner's launcher into the run folder, readable by the user alone and over what an earlier daemon left, which runs the chain command's `run` with the Node it was given, as Node, with the run folder in OWLERY_RUN_DIR and every argument as it was typed, from a folder whose name holds a space and a quote", () => {
    const dir = join(scratch(), "a run's folder");
    mkdirSync(dir);
    writeFileSync(join(dir, RUNNER_FILE), "#!/bin/sh\nexit 9\n", { mode: 0o644 });
    const script = join(dir, "prints.js");
    writeFileSync(script, "process.stdout.write(JSON.stringify({ args: process.argv.slice(2), asNode: process.env.ELECTRON_RUN_AS_NODE ?? null, runDir: process.env.OWLERY_RUN_DIR ?? null }));\n");
    const runner = writeRunner(dir, { node: process.execPath, script });
    expect(runner).toBe(join(dir, RUNNER_FILE));
    expect(statSync(runner).mode & 0o777).toBe(0o700);
    // A session outside a pane holds neither variable, and the launcher sets both for its one process.
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    delete env.OWLERY_RUN_DIR;
    const printed = execFileSync(runner, ["test", "--", "test/a view.test.ts", "it's"], { encoding: "utf8", env });
    expect(JSON.parse(printed)).toEqual({ args: ["run", "test", "--", "test/a view.test.ts", "it's"], asNode: "1", runDir: dir });
  });
});
