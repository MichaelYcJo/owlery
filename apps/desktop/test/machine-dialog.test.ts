// layer: app
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createConnection, type Socket } from "node:net";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { readDiscovery } from "../src/daemon/discovery";
import { READY_REASON } from "../src/daemon/ready-worktree";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { deleteSays } from "../src/renderer/view/removal";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS, untilGone } from "./built-app";
import { KEYS } from "./built-app-presses";
import { readKeepings } from "./ready-file";
import { STATE_MS, until } from "./waits";
import { parkedOnAQuestion } from "./chain-roles";
import { git, temporaryRepository } from "./repositories";
import { sampleShell } from "./sample-shell";

/** What the Machine dialog shows of each cap: its name, its field, its default's sentence, and whether "Use the default" is offered. */
type Shown = { cap: string; label: string; value: string; says: string; offersDefault: boolean }[];

/** The default's sentence of the cap on agents on the machine the harness gives every start (`SUITE_MACHINE` of ./built-app). */
const AGENTS_SAYS = "The default is 6: the 6 performance cores, fewer than the 27 that half of 36 GB holds at 679 MB an agent (not measured on this Mac yet). An agent's memory counts what macOS has compressed of it.";
const WORKTREES_SAYS = "Nothing is proposed until a worktree is measured on this Mac.";
const PANES_SAYS = "The default is 8, for 36 GB of memory: 4 under 16 GB, 6 from 16 GB and 8 from 32 GB.";
const SCROLLBACK_SAYS = "The default is 5,000 lines for each pane. A pane on screen holds 12 bytes for each column of a line, about 6 MB at 5,000 lines of 100 columns, and the daemon keeps up to 256 characters of output for each line.";
const HEAVY_SAYS = "The default is 1: one for each 8 cores gives 1, one for each 16 GB gives 2, and the fewer is taken.";
const DISK_KEPT_FREE_SAYS = "The default is 10 GB. While less of the worktrees' disk is free, a chain's next stage that runs a session waits. The proposed number of worktrees, the worktree kept ready and the warning of a new work item count with it too. What macOS can clear by itself does not count as free, so macOS may show more. 0 holds nothing back.";
const USAGE_HOLD_SAYS = "The default is 90%. A chain's next stage that runs a session waits while a window of its account's usage limit has used this share, until the window resets.";
/** A window's height, in points, under the Machine dialog's height with its seven limits, so the dialog scrolls. */
const SHORT_HEIGHT = 560;
/** The longest status line the screenshot run draws: the agents against their cap, a stage that waits, and the Mac kept awake. */
const LONGEST_STATUS = "Daemon running, 3 agents of 3, 1 waiting, keeping the Mac awake";

// One start of the app, in the background, with a user data folder of its own and the machine the harness gives every start in place of the one the suite runs on.
describe.skipIf(process.platform !== "darwin")("the Machine dialog in the built app", () => {
  let app: BuiltApp;
  const limits = (): string | null => {
    const file = join(app.userData, "run", "limits.json");
    return existsSync(file) ? readFileSync(file, "utf8") : null;
  };
  const shown = (): Promise<Shown> =>
    app.evaluate(
      `[...document.querySelectorAll("#machine-caps .cap")].map((part) => ({ cap: part.dataset.cap, label: part.querySelector("label").textContent, value: part.querySelector("input").value, says: part.querySelector(".cap-says").textContent, offersDefault: !part.querySelector("button").disabled }))`,
    );
  const open = async (): Promise<void> => {
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open`, "the Machine dialog");
  };
  /** A person's typing in a cap's field, over what it held. */
  const type = async (cap: string, text: string): Promise<void> => {
    await app.click(`#machine-${cap}`);
    await app.evaluate(`document.getElementById("machine-${cap}").select()`);
    await app.type(`#machine-${cap}`, text);
  };
  /** A person's press of Save, with no scroll first: the dialog's foot holds Save whole in the window at any scroll. */
  const save = async (): Promise<void> => {
    await app.click("#machine-submit");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  };

  beforeAll(async () => {
    // `SHELL` is a program that prints nothing, so the daemon's lookup at its start finds no `claude`, and the status line does not depend on the person's Claude Code.
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterAll(async () => {
    expect(await app.stop()).toEqual([]);
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("opens from a button at the sidebar's foot, and shows what the daemon read under `OWLERY_MACHINE` in one sentence and each cap's default with the numbers it came from (scenarios 1 and 16)", async () => {
    expect(await app.evaluate<{ hidden: boolean; label: string | null; title: string }>(`(() => { const button = document.getElementById("machine-button"); return { hidden: button.hidden, label: button.getAttribute("aria-label"), title: button.title }; })()`)).toEqual({ hidden: false, label: "Machine", title: "Machine…" });
    await open();
    expect(await app.evaluate<string>(`document.getElementById("machine-reading").textContent`)).toBe("36 GB of memory, 12 cores of which 6 are performance cores, a load of 0, and 25 GB free of 494.4 GB on the worktrees' disk.");
    expect(await shown()).toEqual([
      { cap: "agents", label: "Agents at once", value: "6", says: AGENTS_SAYS, offersDefault: false },
      { cap: "worktrees", label: "Worktrees", value: "", says: WORKTREES_SAYS, offersDefault: false },
      { cap: "panes", label: "Panes side by side", value: "8", says: PANES_SAYS, offersDefault: false },
      { cap: "scrollback", label: "Scrollback lines", value: "5000", says: SCROLLBACK_SAYS, offersDefault: false },
      { cap: "heavyCommands", label: "Heavy commands at once", value: "1", says: HEAVY_SAYS, offersDefault: false },
      { cap: "diskKeptFree", label: "Disk kept free", value: "10", says: DISK_KEPT_FREE_SAYS, offersDefault: false },
      { cap: "usageHold", label: "Hold runs at usage", value: "90", says: USAGE_HOLD_SAYS, offersDefault: false },
    ]);
    // A Save that changes nothing sends nothing and closes the dialog.
    await save();
    expect(limits()).toBeNull();
  });

  it("keeps the scrollback a person types and saves, refuses one outside 1,000 to 50,000 lines in the daemon's sentence, and returns it to 5,000 at \"Use the default\" (scenario B2)", async () => {
    await open();
    await type("scrollback", "999");
    await app.click("#machine-submit");
    await app.until(`document.getElementById("machine-error").textContent !== ""`, "the refusal");
    expect(await app.evaluate<string>(`document.getElementById("machine-error").textContent`)).toBe("The scrollback is a whole number from 1,000 to 50,000.");
    expect(limits()).toBeNull();
    await type("scrollback", "20000");
    await save();
    expect(limits()).toBe('{"scrollback":20000}');

    await open();
    expect((await shown())[3]).toEqual({ cap: "scrollback", label: "Scrollback lines", value: "20000", says: SCROLLBACK_SAYS, offersDefault: true });
    await app.click('#machine-caps [data-cap="scrollback"] button');
    expect((await shown())[3]?.value).toBe("5000");
    await save();
    expect(limits()).toBe("{}");
  });

  it("keeps the disk kept free a person types and saves, 0 among them, refuses a negative one in the daemon's sentence, and returns it to 10 at \"Use the default\" (N1, N3)", async () => {
    await open();
    await type("diskKeptFree", "-1");
    await app.click("#machine-submit");
    await app.until(`document.getElementById("machine-error").textContent !== ""`, "the refusal");
    expect(await app.evaluate<string>(`document.getElementById("machine-error").textContent`)).toBe("The disk kept free is a whole number of gigabytes from 0.");
    expect(limits()).toBe("{}");
    await type("diskKeptFree", "0");
    await save();
    expect(limits()).toBe('{"diskKeptFree":0}');

    await open();
    expect((await shown())[5]).toEqual({ cap: "diskKeptFree", label: "Disk kept free", value: "0", says: DISK_KEPT_FREE_SAYS, offersDefault: true });
    await app.click('#machine-caps [data-cap="diskKeptFree"] button');
    expect((await shown())[5]?.value).toBe("10");
    await save();
    expect(limits()).toBe("{}");
  });

  it("keeps a cap a person types and saves in the daemon's run folder, shows it at the next opening with the default offered, and follows the default again after \"Use the default\" (scenario 3)", async () => {
    await open();
    await type("agents", "3");
    expect((await shown())[0]).toEqual({ cap: "agents", label: "Agents at once", value: "3", says: AGENTS_SAYS, offersDefault: true });
    await save();
    expect(limits()).toBe('{"agents":3}');

    await open();
    expect((await shown())[0]).toEqual({ cap: "agents", label: "Agents at once", value: "3", says: AGENTS_SAYS, offersDefault: true });
    await app.click('#machine-caps [data-cap="agents"] button');
    expect((await shown())[0]).toEqual({ cap: "agents", label: "Agents at once", value: "6", says: AGENTS_SAYS, offersDefault: false });
    await save();
    expect(limits()).toBe("{}");
    await open();
    expect((await shown())[0]?.value).toBe("6");
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  });

  /** The window at the least width and shorter than the Machine dialog, the dialog opened in it and scrolled to its top, which `act` then uses as a person does, and the window at the app's own size again whatever `act` gave. */
  const inShortWindow = async (act: () => Promise<void>): Promise<void> => {
    const appWindow = "electron.BrowserWindow.getAllWindows()[0]";
    try {
      await app.evaluateMain(`${appWindow}.setContentSize(${String(LEAST_WIDTH)}, ${String(SHORT_HEIGHT)})`);
      await app.until(`innerWidth === ${String(LEAST_WIDTH)} && innerHeight === ${String(SHORT_HEIGHT)}`, "the window at the least width and shorter than the Machine dialog");
      await open();
      // The dialog opens at the scroll it closed at, which a case before this one may have moved.
      await app.evaluate(`void (document.getElementById("machine-dialog").scrollTop = 0)`);
      // The dialog stands taller than its box in this window, at the top of its scroll.
      expect(await app.evaluate<boolean>(`(() => { const dialog = document.getElementById("machine-dialog"); return dialog.scrollHeight > dialog.clientHeight && dialog.scrollTop === 0; })()`)).toBe(true);
      await act();
    } finally {
      await app.evaluateMain(`${appWindow}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
      await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
    }
  };

  /** Whether the point at the middle of the element `id` names stands on that element, and not on the dialog's foot or outside the dialog's box. */
  const inSight = (id: string): Promise<boolean> =>
    app.evaluate<boolean>(`(async () => {
      await ${FRAMES_PAST};
      const box = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect();
      const view = document.getElementById("machine-dialog").getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return box.top >= view.top && box.bottom <= view.bottom && document.getElementById(${JSON.stringify(id)}).contains(hit);
    })()`);

  it("keeps a cap a person types and saves with no scroll first, in a window of the least width shorter than the dialog, whose Save stays whole at the window's foot (scenario S1 of #1377)", async () => {
    await inShortWindow(async () => {
      await type("agents", "3");
      await save();
      expect(limits()).toBe('{"agents":3}');
    });
    // The cap goes back to its default, as the cases after this one find it.
    await open();
    await app.click('#machine-caps [data-cap="agents"] button');
    await save();
    expect(limits()).toBe("{}");
  });

  it("shows the refusal of a Save pressed with no scroll first, in a window shorter than the dialog, whole in the dialog above its foot, shows it again at a second Save in the same words, and moves no scroll where a refusal is written again in the words it holds or taken away (#1377)", async () => {
    const kept = limits();
    /** The dialog's scroll after the person scrolls it back to the top and `write` sets the refusal's words, once the frames after it have passed. */
    const scrollAfter = (write: string): Promise<number> =>
      app.evaluate<number>(`(async () => {
        const dialog = document.getElementById("machine-dialog");
        dialog.scrollTop = 0;
        const refusal = document.getElementById("machine-error");
        refusal.textContent = ${write};
        await ${FRAMES_PAST};
        return dialog.scrollTop;
      })()`);
    await inShortWindow(async () => {
      await type("panes", "17");
      await app.click("#machine-submit");
      await app.until(`document.getElementById("machine-error").textContent !== ""`, "the refusal");
      expect(await inSight("machine-error")).toBe(true);
      // The person scrolls back to the top, and the refusal written again in the words it holds, as a draw of a dialog writes its refusals, leaves the dialog where the person put it.
      expect(await scrollAfter("refusal.textContent")).toBe(0);
      // A second Save on the same value writes the same words, and the person reads them again.
      await app.click("#machine-submit");
      expect(await inSight("machine-error")).toBe(true);
      // Once that press has ended, the same words written again leave the dialog where the person put it.
      expect(await scrollAfter("refusal.textContent")).toBe(0);
      // The refusal taken away, as the page takes one away at a request or while a person types, leaves the dialog where the person put it.
      expect(await scrollAfter(`""`)).toBe(0);
      await app.click("#machine-cancel");
      await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    });
    // The refused Save sent nothing.
    expect(limits()).toBe(kept);
  });

  it("scrolls a field the keyboard's Tab reaches under the foot into sight above it, in a window shorter than the dialog (#1377)", async () => {
    await inShortWindow(async () => {
      // In this window "Heavy commands at once", the field after "Scrollback lines", stands under the foot at the top of the scroll.
      expect(await inSight("machine-heavyCommands")).toBe(false);
      await app.click("#machine-scrollback");
      await app.key("#machine-scrollback", KEYS.Tab);
      await app.until(`document.activeElement?.id === "machine-heavyCommands"`, "the focus on the heavy commands' field");
      expect(await inSight("machine-heavyCommands")).toBe(true);
      await app.click("#machine-cancel");
      await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    });
  });

  it("keeps what a person typed where another window changes a cap while the dialog is open, and shows that change in the other rows", async () => {
    await open();
    await type("agents", "4");
    // Another window of the same daemon sets the cap on panes and the disk kept free.
    const discovery = readDiscovery(join(app.userData, "run"));
    if (!discovery) throw new Error("the daemon wrote no discovery file");
    const other = new WebSocket(`ws://127.0.0.1:${String(discovery.port)}`);
    try {
      await new Promise<void>((resolve, reject) => {
        other.once("open", () => resolve());
        other.once("error", reject);
      });
      other.send(JSON.stringify({ type: "hello", token: discovery.token }));
      other.send(JSON.stringify({ type: "setCaps", requestId: 1, panes: 12, diskKeptFree: 20 }));
      await app.until(`document.getElementById("machine-panes").value === "12"`, "the other window's cap in the dialog");
      expect((await shown()).map(({ value, offersDefault }) => ({ value, offersDefault }))).toEqual([
        { value: "4", offersDefault: true },
        { value: "", offersDefault: false },
        { value: "12", offersDefault: true },
        { value: "5000", offersDefault: false },
        { value: "1", offersDefault: false },
        { value: "20", offersDefault: true },
        { value: "90", offersDefault: false },
      ]);
      other.send(JSON.stringify({ type: "setCaps", requestId: 2, panes: null, diskKeptFree: null }));
      await app.until(`document.getElementById("machine-panes").value === "8"`, "the panes back on their default");
    } finally {
      other.close();
    }
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    expect(limits()).toBe("{}");
  });

  it("says why a value is refused, in the daemon's sentence, keeps what was typed and the dialog open, and sends nothing", async () => {
    await open();
    await type("panes", "17");
    await app.click("#machine-submit");
    await app.until(`document.getElementById("machine-error").textContent !== ""`, "the refusal");
    expect(await app.evaluate<string>(`document.getElementById("machine-error").textContent`)).toBe("The cap on panes side by side is a whole number from 1 to 16.");
    expect(await app.evaluate<boolean>(`document.getElementById("machine-dialog").open`)).toBe(true);
    expect((await shown())[2]?.value).toBe("17");
    expect(limits()).toBe("{}");
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  });

  it("gives the status line the foot's whole width, on a row above the foot's buttons, so its longest sentence reads on two lines at most", async () => {
    // The sentence is put in the status line and taken out again within one script, so no message of the daemon draws between.
    const foot = await app.evaluate<{ width: number; inside: number; lines: number; above: boolean }>(`(() => {
      const foot = document.getElementById("sidebar-foot");
      const status = document.getElementById("status");
      const said = status.textContent;
      status.textContent = ${JSON.stringify(LONGEST_STATUS)};
      const style = getComputedStyle(foot);
      const box = status.getBoundingClientRect();
      const words = document.createRange();
      words.selectNodeContents(status);
      const lines = new Set([...words.getClientRects()].map((rect) => Math.round(rect.top))).size;
      const buttons = [...foot.querySelectorAll(".icon-button")].filter((button) => !button.hidden).map((button) => button.getBoundingClientRect().top);
      status.textContent = said;
      return { width: Math.round(box.width), inside: Math.round(foot.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)), lines, above: buttons.length > 0 && buttons.every((top) => top >= box.bottom) };
    })()`);
    expect(foot.width).toBe(foot.inside);
    expect(foot.lines).toBeLessThanOrEqual(2);
    expect(foot.above).toBe(true);
  });

  it("lists under the limit on heavy commands those that run and wait, in the queue's order with each reason, and what ran from the runs' file, and the field changes the limit (scenarios K and I)", async () => {
    const runDir = join(app.userData, "run");
    // A run the daemon kept earlier: no work item's folder, 20 seconds, 1.5 GB at most and a highest load of 3.2.
    writeFileSync(join(runDir, "heavy-runs.jsonl"), `${JSON.stringify({ repo: null, workItemId: null, folder: "/elsewhere/scratch", name: "test", askedAt: 0, startedAt: 0, endedAt: 20_000, exitCode: 0, peakFootprint: 1.5 * 1024 ** 3, load: 1, highestLoad: 3.2, beside: false, alone: false })}\n`);
    /** One command that asks for its turn on the daemon's turn socket, as the runner does, and the lines the daemon answers. */
    const asking = async (folder: string, name: string): Promise<{ socket: Socket; heard: string[] }> => {
      const socket = createConnection(join(runDir, "turns.sock"));
      const heard: string[] = [];
      socket.setEncoding("utf8");
      socket.on("data", (chunk: string) => heard.push(...chunk.split("\n").filter(Boolean)));
      await new Promise<void>((resolve, reject) => {
        socket.once("connect", () => resolve());
        socket.once("error", reject);
      });
      socket.write(`${JSON.stringify({ is: "ask", folder, name, place: "outside", alone: false })}\n`);
      return { socket, heard };
    };
    /** The heavy commands' part of the dialog: each label where it is shown, and each entry's name and the line under it. */
    const heavy = (): Promise<{ queueHead: string | null; queue: string[]; ranHead: string | null; ran: string[] }> =>
      app.evaluate(`(() => {
        const row = document.querySelector('#machine-caps [data-cap="heavyCommands"]');
        const list = (name) => [...row.querySelectorAll("." + name + " li")].map((entry) => entry.querySelector(".name").textContent + " / " + entry.querySelector(".detail").textContent);
        const head = (id) => { const shown = document.getElementById(id); return shown && shown.offsetParent !== null ? shown.textContent : null; };
        return { queueHead: head("machine-heavy-head"), queue: list("heavy-queue"), ranHead: head("machine-ran-head"), ran: list("heavy-ran") };
      })()`);
    const held = await asking("/elsewhere/scratch", "test");
    const waits = await asking("/elsewhere/other", "install");
    try {
      await until(() => (held.heard.some((line) => line.includes('"turn"')) && waits.heard.some((line) => line.includes('"waits"')) ? true : undefined), "the daemon's answers to the askers on its turn socket", { poll: 50, fails: () => "the daemon did not answer the askers on its turn socket" });
      await open();
      await app.until(`document.querySelectorAll("#machine-caps .heavy-ran li").length === 1 && document.querySelectorAll("#machine-caps .heavy-queue li").length === 2`, "the heavy commands in the dialog");
      expect(await heavy()).toEqual({
        queueHead: "Running and waiting",
        queue: ["scratch / Running · test · less than a minute", "other / Waiting · install · in no work item · less than a minute"],
        ranHead: "What ran",
        ran: ["scratch · test / 1 run · longest less than a minute · most memory 1.5 GB · highest load 3.2"],
      });
      await type("heavyCommands", "2");
      await save();
      expect(limits()).toBe('{"heavyCommands":2}');
      await until(() => (waits.heard.some((line) => line.includes('"turn"')) ? true : undefined), "the turn the daemon gives the waiting asker", { poll: 50, fails: () => "the daemon did not answer the askers on its turn socket" });
      await open();
      await app.until(`[...document.querySelectorAll("#machine-caps .heavy-queue li")].every((entry) => entry.textContent.includes("Running"))`, "both heavy commands running");
      expect((await heavy()).queue).toEqual(["scratch / Running · test · less than a minute", "other / Running · install · less than a minute"]);
    } finally {
      held.socket.destroy();
      waits.socket.destroy();
    }
    await app.until(`document.querySelectorAll("#machine-caps .heavy-queue li").length === 0`, "no heavy command in the dialog");
    expect((await heavy()).queueHead).toBeNull();
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  });
});

// A second start, on a disk nearly full: 10.2 GB free, and a work item whose worktree is measured at 440 MB in the run folder.
describe.skipIf(process.platform !== "darwin")("the new work item form and the stage of a work item's view, in the built app on a disk nearly full", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  // No person set a cap on worktrees, so the cap is the proposal: the one that stands, and none more that the 0.2 GB past the 10 GB kept free holds at 440 MB.
  const WARNING = "The disk may not hold this worktree: 10.2 GB free, 10 GB kept free, and a worktree of this repository takes 440 MB. This is worktree 2 of a cap of 1.";

  beforeAll(async () => {
    made = temporaryRepository();
    const worktree = join(made.root, "measured");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/measured", worktree);
    // 429,688 kilobytes of 1,024 bytes are 440 MB.
    const stored = { id: 1, title: "Measured", branch: "owlery/measured", worktree, createdAt: Date.now() - 60_000, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, worktreeSize: { kilobytes: 429_688, measuredAt: Date.now() - 60_000 } };
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60_000, groups: [], workItems: [stored] };
    const machine = { memoryBytes: 38_654_705_664, cores: 12, performanceCores: 6, freeBytes: 10_200_000_000, totalBytes: 494_384_795_648 };
    app = await BuiltApp.start(
      { SHELL: "/usr/bin/true", OWLERY_WORKTREES: made.root, OWLERY_MACHINE: JSON.stringify(machine) },
      { writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] })) },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    expect(await app?.stop()).toEqual([]);
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("warns under the plan that the disk would not hold the worktree, with the free disk, the 10 GB kept free and what a worktree of the repository takes, and that the worktrees are at the cap the same disk proposes, in the theme's ink, and keeps Create enabled (scenarios 11 and 12)", async () => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await app.click("#work-item-repo");
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
    try {
      await app.until(`document.getElementById("work-item-warning").textContent === ${JSON.stringify(WARNING)}`, "the warnings under the plan");
    } catch (error) {
      const plan = await app.evaluate<string>(`JSON.stringify({ repo: document.getElementById("work-item-repo").value, plan: document.getElementById("work-item-plan").textContent })`);
      throw new Error(`${(error as Error).message}; the form holds ${plan}`);
    }
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-create").disabled`)).toBe(false);
    expect(await app.evaluate<boolean>(`getComputedStyle(document.getElementById("work-item-warning")).display !== "none"`)).toBe(true);
    // In the theme's ink, not in the signal of a work item that waits for the person (docs/design.md, principle 3).
    const inks = await app.evaluate<{ warning: string; ink: string; signal: string }>(
      `(() => { const probe = (colour) => { const span = document.createElement("span"); span.style.color = colour; document.body.append(span); const read = getComputedStyle(span).color; span.remove(); return read; }; return { warning: getComputedStyle(document.getElementById("work-item-warning")).color, ink: probe("var(--ink)"), signal: probe("var(--state-waiting)") }; })()`,
    );
    expect(inks.warning).toBe(inks.ink);
    expect(inks.warning).not.toBe(inks.signal);
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, 'the "New work item" form closed');
  });

  /** Sets the cap on panes side by side in the Machine dialog. */
  const capPanes = async (cap: number): Promise<void> => {
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open`, "the Machine dialog");
    await app.click("#machine-panes");
    await app.evaluate(`document.getElementById("machine-panes").select()`);
    await app.type("#machine-panes", String(cap));
    await app.click("#machine-submit");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  };
  /** The tiles on the stage: how many, the columns and the rows their corners stand in, and the title of "Side by side". */
  const stage = (): Promise<{ tiles: string | undefined; columns: number; rows: number; title: string }> =>
    app.evaluate(`(() => {
      const boxes = [...document.querySelectorAll("#stage .pane:not([hidden])")].map((tile) => tile.getBoundingClientRect());
      return { tiles: document.getElementById("stage").dataset.tiles, columns: new Set(boxes.map((box) => Math.round(box.left))).size, rows: new Set(boxes.map((box) => Math.round(box.top))).size, title: document.getElementById("side-by-side").title };
    })()`);

  it("lays out six panes in three columns where the cap on panes side by side is 6, five with the last spanning two columns where it is 5, and two where it is 2, the rest staying tabs (scenario 14)", async () => {
    await capPanes(6);
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Measured"`, "the view of Measured");
    const tabs = `document.querySelectorAll("#tabs .tab").length`;
    for (let count = 1; count <= 6; count += 1) {
      const button = (await app.evaluate<string[]>(`[...document.querySelectorAll("#pane-buttons button")].map((button) => button.textContent)`)).indexOf("+ Shell");
      await app.click(`#pane-buttons button:nth-child(${String(button + 1)})`);
      await app.until(`${tabs} === ${String(count)}`, `${String(count)} tabs`);
    }
    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "6"`, "six panes side by side");
    expect(await stage()).toEqual({ tiles: "6", columns: 3, rows: 2, title: "Show up to 6 of this work item's panes at once" });
    // Five tiles: three above, and two under them, the last spanning the two columns left of its row.
    await capPanes(5);
    await app.until(`document.getElementById("stage").dataset.tiles === "5"`, "five panes side by side");
    expect(await stage()).toEqual({ tiles: "5", columns: 3, rows: 2, title: "Show up to 5 of this work item's panes at once" });
    const widths = await app.evaluate<number[]>(`[...document.querySelectorAll("#stage .pane:not([hidden])")].sort((a, b) => Number(a.dataset.tile) - Number(b.dataset.tile)).map((tile) => Math.round(tile.getBoundingClientRect().width))`);
    expect(widths[4]! / widths[0]!).toBeGreaterThan(1.9);
    await capPanes(2);
    await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
    expect(await stage()).toEqual({ tiles: "2", columns: 2, rows: 1, title: "Show up to 2 of this work item's panes at once" });
    expect(await app.evaluate<number>(tabs)).toBe(6);
  });
});

// A third start, whose login shell is the stand-in of the screenshot run, which names the stand-in for the CLI (fixtures/sample-pane.sh, fixtures/sample-cli.sh), so a Claude Code pane and a chain's stage run no `claude` of the person's. The cap on agents is 1, set in the run folder before the start. The work item is stored parked on one question, whose answer has the daemon resume its chain at round 1, the proofer's.
describe.skipIf(process.platform !== "darwin")("the sessions that wait for the machine, in the Machine dialog and the delete dialog of the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let questionId = 0;
  const TITLE = "Rename the settings file";

  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    const parked = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: 1, title: TITLE, workItem: "1795396353-rename-the-settings-file", asks: "Which keys does the settings file hold?", at: Date.now() - 60_000 });
    questionId = parked.questionId;
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60_000, groups: [], workItems: [parked.stored] };
    app = await BuiltApp.start(
      { SHELL: sampleShell(join(made.base, "stand-ins")).shell, OWLERY_WORKTREES: made.root },
      {
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
          writeFileSync(join(runDir, "limits.json"), JSON.stringify({ agents: 1 }));
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    expect(await app?.stop()).toEqual([]);
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("lists the sessions that wait under a label of their own, \"Waiting for the machine\", each with its work item's name and, on the line under it in the secondary colour, what it waits to run, and shows no label while none waits", async () => {
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open && document.querySelector('#machine-caps [data-cap="agents"]')`, "the Machine dialog");
    /** The queue's label, as the agent row draws it where it is shown, and each entry's two parts with their boxes and colours. */
    const queue = (): Promise<{ label: string | null; entries: { name: string; detail: string; under: boolean; aligned: boolean; muted: boolean }[] }> =>
      app.evaluate(`(() => {
        const row = document.querySelector('#machine-caps [data-cap="agents"]');
        const list = row.querySelector(".cap-queue");
        const label = list?.previousElementSibling;
        const shown = label && label.offsetParent !== null ? label.textContent : null;
        const muted = getComputedStyle(row.querySelector(".cap-says")).color;
        return {
          label: shown,
          entries: [...(list?.querySelectorAll("li") ?? [])].map((entry) => {
            const name = entry.querySelector(".name");
            const detail = entry.querySelector(".detail");
            const a = name.getBoundingClientRect();
            const b = detail.getBoundingClientRect();
            const from = label ? Math.round(label.getBoundingClientRect().left) : -1;
            return { name: name.textContent, detail: detail.textContent, under: b.top >= a.bottom, aligned: Math.round(a.left) === from && Math.round(b.left) === from, muted: getComputedStyle(detail).color === muted };
          }),
        };
      })()`);
    expect(await queue()).toEqual({ label: null, entries: [] });

    const discovery = readDiscovery(join(app.userData, "run"));
    if (!discovery) throw new Error("the daemon wrote no discovery file");
    const other = new WebSocket(`ws://127.0.0.1:${String(discovery.port)}`);
    try {
      await new Promise<void>((resolve, reject) => {
        other.once("open", () => resolve());
        other.once("error", reject);
      });
      other.send(JSON.stringify({ type: "hello", token: discovery.token }));
      // A Claude Code pane of the work item is the one agent the cap allows: the stand-in prints a few lines and waits, and no hook says it works, so the chain's start is not refused.
      other.send(JSON.stringify({ type: "start", requestId: 1, workItemId: 1, kind: "claude", cols: 80, rows: 24 }));
      await app.until(`document.getElementById("status")?.textContent.startsWith("Daemon running, 1 agent of 1")`, "the pane as the one agent");
      // The answer leaves the record with no open question, and the daemon resumes the chain, whose first stage waits for the machine and never starts.
      other.send(JSON.stringify({ type: "answerQuestions", requestId: 2, workItemId: 1, answers: [{ questionId, answer: "The window's size and its theme." }] }));
      // The machine's message names the session before the inbox carries the chain's stage that holds it, so the line is read once the stage names it.
      await app.until(`[...document.querySelectorAll("#machine-caps .cap-queue li .detail")].map((detail) => detail.textContent).join() === "Proofer, round 1"`, "the stage that waits, in the dialog");
    } finally {
      other.close();
    }
    expect(await queue()).toEqual({ label: "Waiting for the machine", entries: [{ name: TITLE, detail: "Proofer, round 1", under: true, aligned: true, muted: true }] });
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  });

  it("names in the delete dialog the session that works under \"Running sessions that end\", and the session that waits for the machine apart from it under \"Sessions waiting for the machine that leave the queue\"", async () => {
    // The case above left the work item a session of each kind: its Claude Code pane works in the one place, and the proofer's stage waits for it.
    await app.click('#repositories button[data-work-item="1"]', { button: "right" });
    await app.until(`document.querySelector('[role="menu"]')`, "the work item's menu");
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('[role="menu"] [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Delete"); })()`);
    await app.click(`[role="menu"] [role="menuitem"][data-pressed-here]`);
    await app.until(`document.getElementById("delete-dialog").open && document.querySelectorAll("#delete-sessions li").length === 2`, "the delete dialog with the work item's two sessions");
    expect(await app.evaluate<[string, string[]][]>(`[...document.querySelectorAll("#delete-sessions section")].map((section) => [section.querySelector("h3").textContent, [...section.querySelectorAll("li")].map((item) => item.textContent)])`)).toEqual([
      ["Running sessions that end", ["Claude Code"]],
      ["Sessions waiting for the machine that leave the queue", ["Proofer, round 1"]],
    ]);
    // The dialog asks what a delete would lose as it opens, and the loss it draws above the buttons moves Cancel down: Cancel is pressed once the loss stands.
    await app.until(`document.getElementById("delete-says").textContent !== ${JSON.stringify(deleteSays(null))}`, "the loss in the delete dialog");
    await app.click("#delete-cancel");
    await app.until(`!document.getElementById("delete-dialog").open`, "the delete dialog closed");
  });

  it("says in the line, at the view's foot and over the dialog's list that the stage waits for disk space once the number kept free is above what is free, and that it waits for the machine again once the person lowers it (D2, D4, D6 of #1258)", async () => {
    // The stage of the cases above still waits for the one place, on the harness's disk with 25.1 GB free.
    const foot = `document.getElementById("inspection-says").textContent`;
    /** Waits until the work item's line in "Work in progress" and the foot of its view say what is given. */
    const says = async (line: string, whole: string): Promise<void> => {
      await app.click("#nav-inbox");
      await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('#inbox-lines button[data-work-item="1"] .second')?.textContent === ${JSON.stringify(line)}`, `the line ${line}`);
      await app.click('#inbox-lines button[data-work-item="1"]');
      await app.until(`document.getElementById("inbox-screen").hidden && ${foot} === ${JSON.stringify(whole)}`, `the foot ${whole}`);
    };
    const keep = async (gigabytes: string, label: string): Promise<void> => {
      await app.click("#machine-button");
      await app.until(`document.getElementById("machine-dialog").open`, "the Machine dialog");
      await app.click("#machine-diskKeptFree");
      await app.evaluate(`document.getElementById("machine-diskKeptFree").select()`);
      await app.type("#machine-diskKeptFree", gigabytes);
      await app.click("#machine-submit");
      await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
      await app.click("#machine-button");
      await app.until(`document.getElementById("machine-queue-head")?.textContent === ${JSON.stringify(label)} && document.getElementById("machine-queue-head").offsetParent !== null`, `the label ${label}`);
      await app.click("#machine-cancel");
      await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    };
    await keep("30", "Waiting for disk space");
    await says("Waiting for disk space", 'Waiting for disk space: 25 GB of the worktrees\' disk is free, not counting what macOS can clear by itself, and 30 GB is kept free. Free some space, or lower "Disk kept free" in the Machine dialog, and the stage starts with no other press.');
    await keep("5", "Waiting for the machine");
    await says("Waiting for the machine", "Waiting for the machine");
  });
});

// A third start: the run folder's `ready-worktrees.json` lists a ready worktree whose `.git` file is a folder, so git refuses its removal and its repair does not answer the refusal.
describe.skipIf(process.platform !== "darwin")("the ready worktree the daemon could not remove, in the Machine dialog of the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let folder = "";
  const BY_HAND = "Once you remove this folder by hand, the daemon's next start stops naming it and, where it can read the repository, removes any record git still keeps of it.";
  const listed = (): string[] => git(made.repo, "worktree", "list", "--porcelain").split("\n");
  /** The dialog's part of the row "Worktrees" that names such worktrees: the caption where it is shown, and each entry's two lines, whether its second line is cut. */
  const left = (): Promise<{ inRow: boolean; caption: string | null; entries: { name: string; detail: string; muted: boolean; cut: boolean }[] }> =>
    app.evaluate(`(() => {
      const row = document.querySelector('#machine-caps [data-cap="worktrees"]');
      const head = document.getElementById("machine-left-head");
      const muted = getComputedStyle(row.querySelector(".cap-says")).color;
      return {
        inRow: row.contains(head),
        caption: head && head.offsetParent !== null ? head.textContent : null,
        entries: [...row.querySelectorAll(".worktrees-left li")].map((entry) => {
          const detail = entry.querySelector(".detail");
          return { name: entry.querySelector(".name").textContent, detail: detail.textContent, muted: getComputedStyle(detail).color === muted, cut: detail.scrollWidth > detail.clientWidth };
        }),
      };
    })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    folder = join(made.root, "project", ".owlery-ready-a1b2c3");
    git(made.repo, "worktree", "add", "--detach", "--lock", "--reason", READY_REASON, folder);
    rmSync(join(folder, ".git"));
    mkdirSync(join(folder, ".git"));
    app = await BuiltApp.start(
      { SHELL: "/usr/bin/true", OWLERY_WORKTREES: made.root },
      { writeRun: (runDir) => writeFileSync(join(runDir, READY_FILE), JSON.stringify({ repositories: {}, leaving: { [folder]: made.repo } })) },
    );
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state in the status line");
  }, 120_000);

  afterAll(async () => {
    expect(await app?.stop()).toEqual([]);
    made?.remove();
  }, STOP_MS);

  afterEach(...atRestAfterFailure(() => app));

  it("names under the caption \"Ready worktrees not removed\", at the end of the row \"Worktrees\", the folder git refused to remove and git's line, keeps it locked and listed, and after the person removed the folder by hand and the daemon started again names nothing and the file lists nothing (scenarios Said in the Machine dialog and Removed by hand)", async () => {
    const runDir = join(app.userData, "run");
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open && document.querySelectorAll("#machine-caps .worktrees-left li").length === 1`, "the worktree the daemon could not remove, in the dialog");
    const shown = await left();
    expect(shown).toMatchObject({ inRow: true, caption: "Ready worktrees not removed", entries: [{ name: folder, muted: true, cut: false }] });
    expect(shown.entries[0]?.detail).toMatch(/^fatal: validation failed, cannot remove working tree: .*\. Once you remove this folder by hand/u);
    expect(shown.entries[0]?.detail.endsWith(BY_HAND)).toBe(true);
    // git still lists it locked, and the file still lists it.
    expect(listed()).toEqual(expect.arrayContaining([`worktree ${folder}`, `locked ${READY_REASON}`]));
    expect(readKeepings(runDir).leaving).toEqual(new Map([[folder, made.repo]]));
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");

    // The person removes the folder by hand. A daemon.json with no build makes the window's load replace the daemon, which runs nothing, with one of this build.
    rmSync(folder, { recursive: true });
    const earlier = readDiscovery(runDir);
    if (!earlier) throw new Error("the daemon wrote no discovery file");
    writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port: earlier.port, token: earlier.token, pid: earlier.pid }));
    await app.cdp("Page.reload");
    expect(await untilGone([earlier.pid], STATE_MS), "the earlier daemon, still there").toEqual([]);
    await until(() => (readKeepings(runDir).leaving.size === 0 ? true : undefined), "the file listing nothing", { read: () => [...readKeepings(runDir).leaving.keys()] });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the status line of a window attached to the new daemon");
    expect(listed().some((line) => line.includes(".owlery-ready-"))).toBe(false);
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open`, "the Machine dialog");
    expect(await left()).toEqual({ inRow: true, caption: null, entries: [] });
    await app.click("#machine-cancel");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
  });
});
