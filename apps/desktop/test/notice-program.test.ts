// layer: process
// The program that shows a notice while no window is connected, as the daemon
// reads it from `OWLERY_NOTIFIER` and runs it (`src/daemon/notifier.ts`, #1266
// H3 to H5, N11, N12 and P7). Every run starts a stand-in, which shows nothing.
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type HandedNotice, notifierOf, runNotifier, takeNotifierText } from "../src/daemon/notifier";
import { alive } from "./built-app";
import { answersEach, noticeStandIn } from "./notice-stand-in";
import { until } from "./waits";

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});
function folder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-notice-program-"));
  folders.push(made);
  return made;
}

const NOTICES: HandedNotice[] = [
  { id: "owlery:b3d46fe883f3:one:work-item/1", title: `Private "title", \\ and 한글`, body: "Private body" },
  { id: "owlery:b3d46fe883f3:two:window", title: "Second", body: "Private body" },
];
/** A bound no case waits for. */
const LONG_MS = 60_000;

describe("the run of the program that shows notices (#1266)", () => {
  it("hands every notice over on the program's standard input, and is over with nothing to say once each was shown or kept", async () => {
    for (const is of ["shown", "kept"]) {
      const program = noticeStandIn(folder(), answersEach(is));
      expect(await runNotifier(program.notifier, NOTICES, LONG_MS).ended).toBeNull();
      expect(program.runs()).toEqual([NOTICES]);
    }
  });

  it("hands no text over on the command line, and gives the program no ELECTRON_RUN_AS_NODE, under which the app's own would show nothing", async () => {
    const at = folder();
    const program = noticeStandIn(at, `printf '%s|%s' "$*" "\${ELECTRON_RUN_AS_NODE-unset}" > '${join(at, "seen")}'; ${answersEach("shown")}`);
    const before = process.env.ELECTRON_RUN_AS_NODE;
    process.env.ELECTRON_RUN_AS_NODE = "1";
    try {
      await runNotifier({ ...program.notifier, command: [...program.notifier.command, "--two words", "; exit"] }, NOTICES, LONG_MS).ended;
    } finally {
      if (before === undefined) delete process.env.ELECTRON_RUN_AS_NODE;
      else process.env.ELECTRON_RUN_AS_NODE = before;
    }
    // Each argument reached the program whole, so no shell read them.
    expect(readFileSync(join(at, "seen"), "utf8")).toBe("--two words ; exit|unset");
  });

  it.each([
    ["macOS refused them", answersEach("failed", "UNErrorDomain 1"), "2 of 2: UNErrorDomain 1"],
    ["it answered for one alone", `${answersEach("shown")} | head -n 1`, "1 of 2: its program ended with no answer (exit code 0)"],
    ["it ended with no answer", "exit 7", "2 of 2: its program ended with no answer (exit code 7)"],
    ["it answered something else", "echo hello; echo shown owlery:another:notice", "2 of 2: its program ended with no answer (exit code 0)"],
  ])("says why on one line, with no title and no body, where %s", async (_what, then, why) => {
    expect(await runNotifier(noticeStandIn(folder(), then).notifier, NOTICES, LONG_MS).ended).toBe(why);
  });

  it("starts nothing where the file the program needs is gone, and says so without its path, and says so where the program itself cannot start", async () => {
    const program = noticeStandIn(folder());
    for (const needs of [join(tmpdir(), "owlery-no-such-app", "notices.js"), tmpdir()]) expect(await runNotifier({ ...program.notifier, needs }, NOTICES, LONG_MS).ended).toBe("the app that shows them is no longer where it was");
    expect(program.runs()).toEqual([]);
    expect(await runNotifier({ ...program.notifier, command: ["/owlery/no-such-program"] }, NOTICES, LONG_MS).ended).toBe("2 of 2: its program did not start: ENOENT");
  });

  it("ends a program that does not answer in time, with what it started, and one its caller ends", async () => {
    /** Runs a program that notes its process id and its child's, and answers nothing. */
    const starts = (limitMs: number) => {
      const at = folder();
      const program = noticeStandIn(at, `sleep 600 & printf '%s %s' "$$" "$!" > '${join(at, "pids.partial")}'; mv '${join(at, "pids.partial")}' '${join(at, "pids")}'; wait`);
      const pids = (): number[] | undefined => (existsSync(join(at, "pids")) ? readFileSync(join(at, "pids"), "utf8").split(" ").map(Number) : undefined);
      return { ...runNotifier(program.notifier, NOTICES, limitMs), pids };
    };
    const bothEnd = (pids: number[]) => until(() => (pids.some(alive) ? undefined : true), "the end of the program and its child");

    // A limit that ran out before the program had started its child ended no child, so the program is run again with twice the limit.
    for (let limitMs = 1_500, ended: number[] | undefined; ended === undefined; limitMs *= 2) {
      const late = starts(limitMs);
      expect(await late.ended).toBe(`2 of 2: no answer within ${String(limitMs / 1000)} s`);
      ended = late.pids();
      if (ended !== undefined) await bothEnd(ended);
    }

    const run = starts(LONG_MS);
    const pids = await until(run.pids, "the program and its child");
    run.end();
    expect(await run.ended).toBe("2 of 2: its program ended with no answer (SIGKILL)");
    await bothEnd(pids);
    // An end after the run is over signals nothing.
    run.end();
  });
});

describe("OWLERY_NOTIFIER (#1266, N12)", () => {
  it("is taken out of the environment, whatever it holds", () => {
    for (const [holds, text] of [["{}", "{}"], ["", undefined]] as const) {
      const env = { OWLERY_NOTIFIER: holds, KEPT: "1" };
      expect(takeNotifierText(env)).toBe(text);
      expect(env).toEqual({ KEPT: "1" });
    }
    expect(takeNotifierText({})).toBeUndefined();
  });

  it("names the program, its arguments and the file it needs", () => {
    expect(notifierOf(JSON.stringify({ command: ["/a/Owlery", "/a/notices.js"], needs: "/a/notices.js" }))).toEqual({ command: ["/a/Owlery", "/a/notices.js"], needs: "/a/notices.js" });
  });

  it.each([
    ["is absent", undefined],
    ["is no JSON", "/a/Owlery"],
    ["is null", "null"],
    ["names no command", JSON.stringify({ needs: "/a" })],
    ["names an empty command", JSON.stringify({ command: [], needs: "/a" })],
    ["names an empty program", JSON.stringify({ command: [""], needs: "/a" })],
    ["holds an argument that is no text", JSON.stringify({ command: ["/a", 1], needs: "/a" })],
    ["names no file it needs", JSON.stringify({ command: ["/a"] })],
    ["names that file by a relative path", JSON.stringify({ command: ["/a"], needs: "notices.js" })],
  ])("names no program where it %s", (_what, text) => {
    expect(notifierOf(text)).toBeUndefined();
  });
});
