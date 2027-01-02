// layer: process
// A run of the chain command's `gate` whose command is the suite's own
// launcher and waits for the machine's slots past the gate's time limit
// (#2224). The chain command runs in the case's own process, in a temporary
// repository, and its gate starts the launcher of this tree, on a turn's port
// of the case's own (`suite-ports.ts#freePorts`), whose slots the case holds,
// with a stand-in for Electron in place of vitest. The launcher's readings of
// the machine show its own process alone (`left-programs.ts#READS_OWN`). What
// the limit counts stands in `gate-limit.test.ts`.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { filesByLayer } from "../scripts/layers.mjs";
import { takeSlots } from "../scripts/suite-turn.mjs";
import { commandOn } from "./chain-command-run";
import { cleanups, read } from "./chain-command-cases";
import { clean, givenRound } from "./chain-roles";
import { head } from "./chain-work-item";
import { electronAt } from "./electron-stand-in";
import { READS_OWN } from "./left-programs";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { APP_DIR, CORES, cleanups as portCleanups, freePorts } from "./suite-ports";
import { until } from "./waits";

afterEach(async () => {
  for (const cleanup of [...cleanups.splice(0), ...portCleanups.splice(0)].reverse()) await cleanup();
});

/** The gate's limit in the case. Beside its wait the launcher works for the time it takes to start and to end, which on a Mac at work stays well under this. */
const LIMIT_MS = 10_000;

describe("the time limit of the chain command's gate", () => {
  it("leaves out the time the suite's launcher waited for the machine's slots, so a gate that waited past the limit runs and passes (S12 of #2224)", async () => {
    const out = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-waits-")));
    cleanups.push(() => removeFolder(out));
    const runs = join(out, "runs");
    mkdirSync(runs);
    const port = await freePorts(CORES);
    const holder = await takeSlots({ port, slots: CORES, asked: CORES, holder: { pid: process.pid, folder: APP_DIR, words: ["a holder"] }, say: () => {} });
    cleanups.push(holder.release);
    const dist = electronAt(join(out, "electron"), "exit 0");
    writeFileSync(join(out, "reads-own.cjs"), READS_OWN);
    // The launcher asks `ioreg` whether the Mac's screen is locked, which no part of the case turns on.
    standIn(join(out, "ioreg"), "exit 1");
    const [pty = ""] = filesByLayer(APP_DIR).pty;
    const gate = `PATH="${out}:$PATH" ELECTRON_RUN_AS_NODE=1 ELECTRON_OVERRIDE_DIST_PATH="${dist}" OWLERY_TEST_TURN_PORT=${port} "${process.execPath}" --require "${out}/reads-own.cjs" "${ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename)}" ${pty}`;
    const on = await commandOn(cleanups, { gate, gateFolderParent: runs, gateLimitMs: LIMIT_MS });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const at = head(on.repo);

    let over = false;
    const ran = on.run(["gate"]).finally(() => void (over = true));
    /** How long the launcher has told the gate it waited. */
    const waited = (): number => {
      const texts = readdirSync(runs).map((run) => {
        try {
          return readFileSync(join(runs, run, "waits"), "utf8");
        } catch {
          return "";
        }
      });
      const times = texts.join("").split(/\s/u).filter((time) => time !== "").map(Number);
      return (times.at(-1) ?? 0) - (times[0] ?? 0);
    };
    // The gate's limit has passed once the launcher waited longer than it, and the launcher waits on. A gate that is stopped there is over, and its end says why.
    await until(() => (waited() > LIMIT_MS || over ? true : undefined), "a wait of the launcher longer than the gate's limit", { read: waited });
    holder.release();
    expect(await ran).toMatchObject({ code: 0, err: "" });
    expect(head(on.repo)).not.toBe(at);
  });
});
