// layer: logic
// The start and the course of the app's own program where it shows notices for
// the daemon (`src/main/notice-process.ts`, #1266), with what it reaches of the
// system passed in. `notice-process-app.test.ts` starts the built one.
import { describe, expect, it } from "vitest";
import { type HandedNotice, notifierOf } from "../src/daemon/notifier";
import { ANSWER_MS } from "../src/daemon/daemon-notices";
import { MACOS_MS, type NoticeSystem, notifierText, type OwnProgram, showNotices, startsNoticeProcess } from "../src/main/notice-process";

const PERSON: OwnProgram = { given: undefined, background: false, platform: "darwin", program: "/A.app/Contents/MacOS/A", appDir: null, scripts: "/A.app/dist", runDir: "/data/run" };

describe("notifierText", () => {
  it("names the app's own program in a person's start on macOS, with the switch a start that shows notices is told by, a folder of its own in the run folder and the script that has to stand", () => {
    const own = notifierOf(notifierText(PERSON));
    expect(own).toEqual({ command: ["/A.app/Contents/MacOS/A", "--owlery-notices", "--user-data-dir=/data/run/notices"], needs: "/A.app/dist/notices.js" });
    expect(startsNoticeProcess(own!.command)).toBe(true);
    expect(startsNoticeProcess([PERSON.program, "--user-data-dir=/data"])).toBe(false);
  });

  it("names the folder of an app started from a checkout before the switch", () => {
    expect(notifierOf(notifierText({ ...PERSON, appDir: "/checkout" }))?.command.slice(1, 3)).toEqual(["/checkout", "--owlery-notices"]);
  });

  it("names none in the background and on another platform, and hands on what the environment held in any start (P6)", () => {
    for (const start of [{ background: true }, { platform: "linux" as const }]) {
      expect(notifierText({ ...PERSON, ...start })).toBeUndefined();
      expect(notifierText({ ...PERSON, ...start, given: "held" })).toBe("held");
    }
    expect(notifierText({ ...PERSON, given: "held" })).toBe("held");
  });
});

/** Runs the course over a system that notes each act, in order. `macos` is what macOS does at each notice's `show`, and `input` what the daemon hands over. */
async function run({ notices = [], background = false, input, macos = (heard) => heard.show?.(), said = Promise.resolve(), limitMs, during }: { notices?: HandedNotice[]; background?: boolean; input?: AsyncIterable<Uint8Array>; macos?: (heard: { show?: () => void; click?: () => void; failed?: (event: unknown, error: string) => void }, notice: HandedNotice) => void; said?: Promise<void>; limitMs?: number; during?: (open: () => void) => void }): Promise<string[]> {
  const acts: string[] = [];
  const system: NoticeSystem = {
    background,
    staysOut: () => void acts.push("out"),
    ready: async () => void acts.push("ready"),
    make: (notice) => {
      acts.push(`make ${JSON.stringify(notice)}`);
      const heard: Record<string, (...given: never[]) => void> = {};
      return { on: (event: string, listener: (...given: never[]) => void) => (heard[event] = listener), show: () => macos(heard, notice) };
    },
    onOpen: (heard) => during?.(heard),
    openApp: () => void acts.push("open"),
    say: (text) => {
      acts.push(`say ${text}`);
      return said;
    },
    end: () => void acts.push("end"),
  };
  await showNotices(input ?? given(JSON.stringify({ notices })), system, limitMs);
  return acts;
}
async function* given(text: string): AsyncGenerator<Uint8Array> {
  // The bytes arrive cut inside a character.
  const bytes = Buffer.from(text);
  for (let at = 0; at < bytes.length; at += 7) yield bytes.subarray(at, at + 7);
}
async function* neverEnds(text: string): AsyncGenerator<Uint8Array> {
  yield Buffer.from(text);
  await new Promise(() => undefined);
}

const ONE: HandedNotice = { id: "owlery:0:1:window", title: "$(touch /tmp/x) `id`; 로그인 고치기", body: "Needs you" };
const TWO: HandedNotice = { id: "owlery:0:2:work-item/2", title: "Two", body: "Finished" };
const made = (notice: HandedNotice): string => `make ${JSON.stringify(notice)}`;

describe("showNotices", () => {
  it("stays out of the Dock from before Electron is ready, hands macOS each notice's text as it came, says what macOS answered for each and then ends (P1, P2, P4)", async () => {
    const acts = await run({ notices: [ONE, TWO], macos: (heard, { id }) => (id === ONE.id ? heard.show?.() : heard.failed?.({}, "not\nallowed ")) });
    expect(acts).toEqual(["out", "ready", made(ONE), made(TWO), `say shown ${ONE.id}\nfailed ${TWO.id} not allowed\n`, "end"]);
  });

  it("answers for a notice macOS refused as an error too", async () => {
    const acts = await run({
      notices: [ONE],
      macos: () => {
        throw new Error("no such thing");
      },
    });
    expect(acts.slice(-2)).toEqual([`say failed ${ONE.id} no such thing\n`, "end"]);
  });

  it("ends by itself where macOS never answers for one, within the daemon's own wait, and says which it was", async () => {
    const acts = await run({ notices: [ONE, TWO], macos: (heard, { id }) => (id === ONE.id ? heard.show?.() : undefined), limitMs: 50 });
    expect(acts.slice(-2)).toEqual([`say shown ${ONE.id}\nfailed ${TWO.id} macOS did not answer within 0.05 s\n`, "end"]);
    expect(MACOS_MS).toBeLessThan(ANSWER_MS);
  });

  it("ends by itself where its input never ends, and where nobody takes its answers", async () => {
    expect(await run({ input: neverEnds(JSON.stringify({ notices: [ONE] })), limitMs: 50 })).toEqual(["out", "say ", "end"]);
    expect((await run({ notices: [ONE], said: new Promise(() => undefined) })).at(-1)).toBe("end");
    expect((await run({ notices: [ONE], said: Promise.reject(new Error("EPIPE")) })).at(-1)).toBe("end");
  });

  it("shows nothing of an input it cannot read", async () => {
    for (const text of ["", "null", "{}", '{"notices":[null]}', '{"notices":[{"id":"a","title":"t"}]}', '{"notices":7}']) expect(await run({ input: given(text) })).toEqual(["out", "say ", "end"]);
  });

  it("hands macOS nothing in the background and answers that it kept each (P6)", async () => {
    expect(await run({ notices: [ONE, TWO], background: true })).toEqual(["out", `say kept ${ONE.id}\nkept ${TWO.id}\n`, "end"]);
  });

  it.each([
    ["a person opens Owlery", (open: () => void) => open()],
    ["a person clicks one of them", (_open: () => void, click?: () => void) => click?.()],
  ])("opens the app once where %s meanwhile, stays out of the Dock at each such open, and ends once macOS has the notices (P2, P3)", async (_way, way) => {
    let open: () => void = () => undefined;
    const acts = await run({
      notices: [ONE, TWO],
      during: (heard) => (open = heard),
      macos: (heard) => {
        way(open, heard.click);
        heard.show?.();
      },
    });
    expect(acts).toEqual(["out", "ready", made(ONE), "out", "open", made(TWO), "out", `say shown ${ONE.id}\nshown ${TWO.id}\n`, "end"]);
  });
});
