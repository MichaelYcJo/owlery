// layer: app
// The Korean input regression test's replayed case. It starts the built app,
// opens a shell pane whose process is the receiver, replays each line's
// composition into the pane through Electron's debugging port, and reads the
// bytes the receiver was handed. It does not stand for a macOS input source:
// a person's typed run does, under its variable. The cases of the case's own
// functions stand in `korean-pane.test.ts`, and those of the programs it
// starts outside the app in `korean-receiver.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, BuiltApp, STOP_MS, untilGone } from "./built-app";
import { STATE_MS } from "./waits";
import {
  compositionView,
  conditionsSaid,
  FIXTURE,
  fixtureAfter,
  formatFixture,
  type Line,
  type LineResult,
  openReceiverPane,
  readFixture,
  Received,
  RECEIVER,
  Recorder,
  showBar,
  stepsOf,
  typedTwice,
  Typing,
  verdicts,
  versions,
  waitForTyped,
  withEnter,
} from "./korean-pane";
import { temporaryRepository } from "./repositories";

const lines = readFixture().lines;
/** The run a person types at a release, started by `pnpm run korean:typed`. Without it the file is the replayed case. */
const TYPED = process.env.OWLERY_KOREAN_TYPED === "1";

/** A whole syllable, as against a lone consonant. */
const SYLLABLE = /^[가-힣]$/u;

describe.skipIf(TYPED)("Korean typed into a terminal pane", () => {
  let app: BuiltApp;
  let repository: ReturnType<typeof temporaryRepository>;
  let received: Received;

  beforeAll(async () => {
    repository = temporaryRepository("korean-input");
    const receivedFile = join(repository.base, "received");
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: receivedFile });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await openReceiverPane(app, repository.repo, receivedFile);
    received = new Received(receivedFile);
  }, 120_000);

  afterAll(async () => {
    // A case that failed before the last one leaves the app running.
    await app?.stop();
    repository?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  /**
   * Types a line with `type`, which ends it with Enter, and reads what the
   * receiver was handed for it. It fails with the line and both byte strings
   * in hex. A line is typed once. Where a composition of the line was ended
   * by something outside the window, the failing line says so, and it says
   * whether the page loaded anew and how often the pane lost the keyboard
   * (`Typing#conditions`).
   */
  async function deliver(line: Line, type: (typing: Typing) => Promise<void>): Promise<void> {
    const expected = Buffer.from(`${line.text}\r`, "utf8");
    const typing = await Typing.start(app);
    await type(typing);
    const got = await received.next(expected.length);
    const outside = (await typing.endedFromOutside()) ? ", and something outside the window ended a composition of the line" : "";
    const conditions = await typing.conditions();
    expect(got.toString("hex"), `the line "${line.text}": expected ${expected.toString("hex")}, received ${got.toString("hex") || "nothing"}${outside}${conditions}`).toBe(expected.toString("hex"));
  }

  // The first whole syllable the first line composes. Every step after it, up to its commit, leaves it uncommitted.
  const first = lines[0]!;
  const composing = first.steps.findIndex((step) => step.type === "compose" && SYLLABLE.test(step.text));
  const syllable = (first.steps[composing] as { text: string }).text;
  const upToSyllable = first.steps.slice(0, composing + 1);
  const afterSyllable = withEnter(first).slice(composing + 1);

  it("opens one pane through the form, of the shell kind", async () => {
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#tabs .tab .label")].map((label) => label.textContent)`)).toEqual(["Shell"]);
  });

  it("stays in the background: no Dock icon, and no focus of the system's", () => {
    // `UIElement` is the system's type for an app with no Dock icon, which a start does not bring to the front.
    // `lsappinfo` prints it as `"ApplicationType"="UIElement"` where `-only` holds, and from macOS 27.3,
    // which prints the whole block in its place, as the block's field `type="UIElement"`.
    const info = execFileSync("lsappinfo", ["info", "-only", "ApplicationType", String(app.pid)], { encoding: "utf8" });
    expect([...info.matchAll(/(?:"ApplicationType"|\btype)="([A-Za-z]+)"/g)].map((match) => match[1])).toEqual(["UIElement"]);
    expect(app.focusedAtStart).toBe(false);
  });

  it("gives the new pane the keyboard, which the case never does", async () => {
    const focused = await app.evaluate<boolean>(`document.activeElement === document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea")`);
    expect(focused).toBe(true);
  });

  it("shows the syllable being composed until it is committed", async () => {
    let whileComposing: Awaited<ReturnType<typeof compositionView>> = null;
    let afterTheLine: Awaited<ReturnType<typeof compositionView>> = null;
    await deliver(first, async (typing) => {
      await typing.replay(upToSyllable);
      whileComposing = await compositionView(app);
      await typing.replay(afterSyllable);
      afterTheLine = await compositionView(app);
    });
    expect(whileComposing).toEqual({ active: true, text: syllable });
    expect(afterTheLine).toMatchObject({ active: false });
  });

  it.each(lines)("hands the pane's process $text as typed", async (line) => {
    await deliver(line, (typing) => typing.replay(withEnter(line)));
  });

  it("says in a failed line's message what the pane's process received, whether the page loaded anew and how often the pane lost the keyboard", async () => {
    // The first line is typed where another line of as many bytes is expected, so it fails as a line that arrived otherwise does.
    const other: Line = { ...first, text: [...first.text].reverse().join("") };
    const hex = (text: string) => Buffer.from(`${text}\r`, "utf8").toString("hex");
    // The message is made before the line is typed, so a throw while it is made leaves no typing running past the case.
    const said = `the line "${other.text}": expected ${hex(other.text)}, received ${hex(first.text)}${conditionsSaid(false, 0)}`;
    await expect(deliver(other, (typing) => typing.replay(withEnter(first)))).rejects.toThrow(said);
  });

  it("replays what the recorder noted of a line to the line's bytes again", async () => {
    const recorder = await Recorder.attach(app);
    await recorder.take();
    await deliver(first, (typing) => typing.replay(withEnter(first)));
    const noted = await recorder.take();
    // The record holds the line's Enter where it fell, so its steps are replayed as they are.
    await deliver(first, (typing) => typing.replay(stepsOf(noted)));
  });

  it("names a composition that something outside the window ended, and types the line once", async () => {
    const typing = await Typing.start(app);
    await typing.replay(upToSyllable);
    // What reaches the pane where the system ends a composition: the composing syllable is committed where it stands, by no step, and the page sees no blur.
    // A composition's end is sent as the page stands, as the system sends it.
    await app.rawInput("Input.insertText", { text: syllable });
    await typing.replay(afterSyllable);
    // The line's bytes are read so that no later reading holds them.
    await received.next(Buffer.byteLength(`${first.text}\r`));
    expect(await typing.endedFromOutside(), await typing.conditions()).toBe(true);
    expect(await typing.conditions()).toBe(conditionsSaid(false, 0));
  });

  it("does not take a composition the window's own code ended for one ended from outside", async () => {
    const typing = await Typing.start(app);
    await typing.replay(upToSyllable);
    // What the window's own code would do by moving the focus while a person types. A click gives the pane the keyboard back.
    await app.evaluate("document.activeElement.blur()");
    await app.click("#stage .pane:not([hidden])");
    await typing.replay(afterSyllable);
    // The line's bytes are read so that no later reading holds them.
    await received.next(Buffer.byteLength(`${first.text}\r`));
    expect(await typing.endedFromOutside(), await typing.conditions()).toBe(false);
    expect(await typing.conditions()).toBe(conditionsSaid(false, 1));
  });

  it("stops the app, the daemon and the receiver, and removes its folders", async () => {
    const daemon = app.daemonPid();
    const receiver = received.pid();
    expect(daemon).toBeTypeOf("number");
    // The app and the daemon ended when asked to: none had to be killed.
    expect(await app.stop()).toEqual([]);
    // The receiver ends with the daemon that held its terminal.
    expect(await untilGone([daemon!, receiver], STATE_MS)).toEqual([]);
    repository.remove();
    expect(existsSync(app.userData)).toBe(false);
    expect(existsSync(repository.base)).toBe(false);
    // The harness's stop, and the receiver's wait after it.
  }, STOP_MS + STATE_MS);
});

describe.runIf(TYPED)("the typed run", () => {
  it("receives every line a person types as typed, and records what the typing produced", async () => {
    const repository = temporaryRepository("korean-typed");
    const receivedFile = join(repository.base, "received");
    // `OWLERY_BACKGROUND` stays as the command's own environment has it: a person's run opens the app as it ships, with the keyboard.
    const app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: receivedFile }, { keepBackground: true });
    // A person stops the run with Ctrl-C, which no `finally` outlives. The daemon is no child of the run, so it is ended here.
    const end = (): void => {
      app.stopNow();
      repository.remove();
    };
    const interrupted = (): void => {
      end();
      process.exit(130);
    };
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(signal, interrupted);
    process.once("exit", end);
    try {
      // The form is filled through the debugging port, which needs the page to report the focus. The person's own typing needs none emulated.
      await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
      await openReceiverPane(app, repository.repo, receivedFile);
      await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: false });
      const received = new Received(receivedFile);
      const recorder = await Recorder.attach(app);
      const results: LineResult[] = [];
      for (const [index, line] of lines.entries()) {
        const expected = Buffer.from(`${line.text}\r`, "utf8").toString("hex");
        const typed = await typedTwice(expected, async (again) => {
          await recorder.take();
          const bytes = await waitForTyped(app, received, line, index, lines.length, again, 600_000);
          return { bytes: bytes.toString("hex"), noted: await recorder.take() };
        });
        const result: LineResult = { text: line.text, expected, typed: typed.bytes };
        if (typed.matched) {
          await showBar(app, `Line ${index + 1} of ${lines.length} arrived as typed. Replaying its recording: type nothing.`);
          const steps = stepsOf(typed.noted);
          await (await Typing.start(app)).replay(steps);
          result.replay = { steps, bytes: (await received.next(expected.length / 2)).toString("hex") };
        }
        results.push(result);
      }
      const failed = results.filter((result) => result.typed !== result.expected).map((result) => result.text);
      for (const verdict of verdicts(results)) console.log(verdict);
      await showBar(app, failed.length === 0 ? "Every line arrived as typed. The run is over." : `The run is over. Failed: ${failed.join(", ")}`);
      // A run with a failed line records nothing: the fixture changes with a run that passed.
      if (failed.length === 0) writeFileSync(FIXTURE, formatFixture(fixtureAfter(readFixture(), results, versions(new Date()))));
      expect(failed).toEqual([]);
    } finally {
      for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.off(signal, interrupted);
      process.off("exit", end);
      await app.stop();
      repository.remove();
    }
    // A person types the run's lines at a release, started by `pnpm run korean:typed`, so the limit is an hour and no agent's run times it.
  }, 3_600_000);
});
