// layer: app
// The usage meter in the sidebar's foot and its panel, in the built app. It
// starts the app once, in the background, on a temporary repository, with a
// run folder whose `accounts.json` holds three accounts handed over by their
// folders beside System default, the default being "Work": "Work" and
// "Home" with the limit values a session last handed over, and "Spare" with
// none. The login shell is the receiver, so a shell pane runs it and no shell
// of the person's starts, and its lookup names the stand-in for the CLI's
// `auth` commands, which a refresh's session also runs and which exits at
// once there, so a refresh ends failed and reaches no network. The work item
// "Alpha" is made through the form with a shell pane, which runs under the
// default, and a second shell pane is opened under "Home" from the pane
// button's menu of accounts. A second client of the daemon reads its lists,
// removes an account while the panel is open and closes a pane while a press
// on the panel lasts. The case of a `headless` message hands the window the
// message on its own socket to the daemon, so no `machine` or `inbox`
// message follows it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { NO_VALUE_SAYS, REFRESH_SAYS } from "../src/renderer/view/usage";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { atRestAfterFailure, BuiltApp, formPlanOf, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { RECEIVER } from "./korean-pane";
import { temporaryRepository } from "./repositories";
import { standInFrom } from "./stand-ins";
import { until } from "./waits";

/** The lists the daemon sends a client at its hello. */
type Ready = Extract<ServerMessage, { type: "ready" }>;

describe("the usage meter and its panel in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;

  /** The meter as the page draws it: whether it is hidden, its share, the status its track is drawn in, its tooltip and its name to a screen reader. */
  const meter = (): Promise<{ hidden: boolean; share: string; status: string | null; title: string; label: string | null }> =>
    app.evaluate(`(() => { const meter = document.getElementById("usage-meter"); return { hidden: meter.hidden, share: meter.querySelector(".usage-share").textContent, status: meter.querySelector(".usage-track").dataset.status ?? null, title: meter.title, label: meter.getAttribute("aria-label") }; })()`);
  /** Waits until the meter's tooltip names the account `name`. */
  const meterOf = (name: string): Promise<void> => app.until(`document.getElementById("usage-meter").title.startsWith(${JSON.stringify(`Usage of ${name}:`)})`, `the meter of ${name}`);
  /** The open panel's blocks, each as its account's id and the words it draws, in their order. */
  const blocks = (): Promise<{ account: string; words: string[] }[]> =>
    app.evaluate(`[...document.querySelectorAll("#usage-blocks .usage-block")].map((block) => ({ account: block.dataset.account, words: [...block.querySelectorAll(".usage-name, .in-front, .age, .window-name, .window-says, .usage-share, .usage-says, .usage-runs span, .usage-runs button, .usage-refresh")].map((part) => part.textContent) }))`);
  const openPanel = async (): Promise<void> => {
    await app.click("#usage-meter");
    await app.until(`!document.getElementById("usage-panel").hidden && document.querySelector("#usage-blocks .usage-block") !== null`, "the usage panel");
  };
  /** The daemon's lists, read as a second client at its hello. */
  const listed = async (): Promise<Ready> => second((message) => (message.type === "ready" ? message : undefined));
  /** Opens a second client of the daemon, sends `send` once its `ready` came, and answers with the first message `take` takes. */
  async function second<T>(take: (message: ServerMessage) => T | undefined, send?: ClientMessage): Promise<T> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    try {
      return await new Promise<T>((resolve, reject) => {
        socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
        socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
        socket.addEventListener("message", (event) => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          if (message.type === "ready" && send !== undefined) socket.send(JSON.stringify(send));
          const taken = take(message);
          if (taken !== undefined) resolve(taken);
        });
      });
    } finally {
      socket.close();
    }
  }

  /** Runs `body` in the page once for each of the window's open sockets to its daemon, found from outside as in inspection-sheet-view.test.ts, `socket` being that socket, and answers how many it found. */
  const onDaemonSocket = async (body: string): Promise<number> => {
    const { port } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number };
    const prototype = await app.cdp<{ result: { objectId: string } }>("Runtime.evaluate", { expression: "WebSocket.prototype" });
    const found = await app.cdp<{ objects: { objectId: string } }>("Runtime.queryObjects", { prototypeObjectId: prototype.result.objectId });
    const ran = await app.cdp<{ result: { value: number } }>("Runtime.callFunctionOn", {
      objectId: found.objects.objectId,
      functionDeclaration: `function () { const daemon = this.filter((socket) => socket.readyState === WebSocket.OPEN && socket.url === ${JSON.stringify(`ws://127.0.0.1:${String(port)}/`)}); for (const socket of daemon) { ${body} } return daemon.length; }`,
      returnByValue: true,
    });
    return ran.result.value;
  };
  /** Hands the window `message` on its socket to the daemon, as though the daemon had sent it: the page's listener takes it at once, and no message of the daemon's follows it. */
  const told = async (message: ServerMessage): Promise<void> => {
    expect(await onDaemonSocket(`socket.dispatchEvent(new MessageEvent("message", { data: ${JSON.stringify(JSON.stringify(message))} }));`)).toBe(1);
  };
  /** Marks the element `selector` names, once a held press has landed on it, so `pressedStands` can tell whether a draw replaced it. */
  const markPressed = (selector: string): Promise<void> => app.evaluate(`void document.querySelector(${JSON.stringify(selector)}).toggleAttribute("data-pressed-here", true)`);
  /** Whether the element `markPressed` marked still stands in the page, so no draw has replaced it. */
  const pressedStands = (): Promise<boolean> => app.evaluate(`document.querySelector("[data-pressed-here]") !== null`);

  beforeAll(async () => {
    made = temporaryRepository();
    const standIn = join(made.base, "claude-stand-in");
    mkdirSync(standIn);
    standInFrom(join(standIn, "claude"), join(__dirname, "fixtures", "claude-auth-stand-in", "claude"));
    const folder = (name: string): string => {
      const at = join(made.base, name);
      mkdirSync(at);
      return at;
    };
    const stored = Date.now();
    const account = (id: number, name: string, limits: unknown[], history: unknown[] = []) => ({ id, name, adapter: "claude", folder: folder(name), made: false, signedIn: null, loginEndsAt: null, limits, history });
    const accounts = [
      // Work's 5-hour window rose from 20% to 42% in an hour, so at that rate it reaches its limit a little over two hours on, before its reset in three; its weekly window rose from 17.8% to 18% in an hour, which reaches its limit long after its reset in four days.
      account(
        1,
        "Work",
        [
          { status: "ok", used: 0.42, resetsAt: stored + 3 * 60 * 60_000, window: "five_hour", at: stored - 20 * 60_000 },
          { status: "ok", used: 0.18, resetsAt: stored + 4 * 24 * 60 * 60_000, window: "seven_day", at: stored - 20 * 60_000 },
        ],
        [
          { status: "ok", used: 0.2, resetsAt: stored + 3 * 60 * 60_000, window: "five_hour", at: stored - 80 * 60_000 },
          { status: "ok", used: 0.178, resetsAt: stored + 4 * 24 * 60 * 60_000, window: "seven_day", at: stored - 80 * 60_000 },
          { status: "ok", used: 0.42, resetsAt: stored + 3 * 60 * 60_000, window: "five_hour", at: stored - 20 * 60_000 },
          { status: "ok", used: 0.18, resetsAt: stored + 4 * 24 * 60 * 60_000, window: "seven_day", at: stored - 20 * 60_000 },
        ],
      ),
      account(2, "Home", [{ status: "near", used: 0.73, resetsAt: stored + 2 * 60 * 60_000, window: "five_hour", at: stored - 20 * 60_000 }]),
      account(3, "Spare", []),
    ];
    app = await BuiltApp.start(
      { SHELL: RECEIVER, OWLERY_RECEIVER_CLI: join(standIn, "claude"), OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received") },
      { writeRun: (runDir) => writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 4, defaultId: 1, accounts, adding: [], systemLimits: [] }), { mode: 0o600 }) },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", "Alpha");
    await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
    // Create creates nothing before the form shows the plan of its folder. The press waits for the plan of the name typed (`built-app.ts#formPlanOf`).
    await app.until(formPlanOf("Alpha"), "the plan of the folder for Alpha");
    await app.click("#work-item-create");
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelectorAll("#tabs .tab").length === 1`, "the view of Alpha with its pane");
    // The second pane, under "Home", from the menu a secondary press of the button that opens a shell's pane opens.
    await app.click(`#pane-buttons button[data-kind="shell"]`, { button: "right" });
    const home = `[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Home")`;
    await app.until(`${home} !== undefined && (${home}.toggleAttribute("data-pressed-here", true), true)`, 'the menu of accounts with "Home"');
    await app.click('[role="menu"] [role="menuitem"][data-pressed-here]');
    await app.until(`document.querySelectorAll("#tabs .tab").length === 2 && document.querySelector("#tabs .tab.active .account")?.textContent === "Home"`, "the pane under Home in front of Alpha's view");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("shows the room of the account the pane in front names, the work item's where a place stands in front of the panes, and the default's on a screen with no work item's view, as a filled track, its share and a tooltip naming the account, the window and the value's age (S1, S2)", async () => {
    await meterOf("Home");
    expect(await meter()).toEqual({ hidden: false, share: "73%", status: "near", title: expect.stringMatching(/^Usage of Home: 5-hour limit, 73% used, as of 2\d min ago$/), label: expect.stringMatching(/^Usage of Home: 5-hour limit, 73% used/) });
    await app.click("#place-tabs .tab.changes .label");
    // The work item names no account and its repository none, so its sessions take the default.
    await meterOf("Work");
    expect(await meter()).toMatchObject({ share: "42%", status: "ok", title: expect.stringMatching(/^Usage of Work: 5-hour limit, 42% used, as of 2\d min ago$/) });
    await app.click("#tabs .tab:nth-child(2) .label");
    await meterOf("Home");
    await app.click("#nav-inbox");
    await meterOf("Work");
  });

  it("lists in its panel the account in front first, marked so, then every other with its windows, its values' age, what runs under it with its work item, and \"Refresh usage\" where nothing runs under it; says in a window's row when it would reach its limit where its forecast falls before its reset, and nothing of one where it falls after it; draws a refresh's end, says a refused refresh and drops an account removed while it is open (S2, S7, S8, S9, S11, S12, S14)", async () => {
    await app.click(`#repositories button[data-work-item]`);
    await meterOf("Home");
    await openPanel();
    const age = expect.stringMatching(/^As of 2\d min ago$/);
    // Work's 5-hour row says when it would reach its limit and the time its rate was read from; its weekly row, whose forecast falls after its reset, says nothing of one.
    const forecastSays = expect.stringMatching(/^resets in 2 h 5\d min, would reach its limit at \d\d:\d\d(?: on \d{4}-\d\d-\d\d)? by the rate since the value at \d\d:\d\d(?: on \d{4}-\d\d-\d\d)?$/);
    expect(await blocks()).toEqual([
      { account: "2", words: ["Home", "In front", age, "5-hour limit", expect.stringMatching(/^resets in 1 h 5\d min$/), "73%", "1 pane runs under it", "Alpha"] },
      { account: "0", words: ["System default", NO_VALUE_SAYS, REFRESH_SAYS, "Refresh usage"] },
      { account: "1", words: ["Work", age, "5-hour limit", forecastSays, "42%", "Weekly limit", "resets in 3 days", "18%", "1 pane runs under it", "Alpha"] },
      { account: "3", words: ["Spare", NO_VALUE_SAYS, REFRESH_SAYS, "Refresh usage"] },
    ]);
    // No window's name is cut: the forecast's words wrap beside it, and the name keeps its whole width (docs/design.md, the row "The usage panel").
    expect(await app.evaluate(`[...document.querySelectorAll("#usage-blocks .window-name")].filter((name) => name.scrollWidth > name.clientWidth).map((name) => name.textContent)`)).toEqual([]);
    // A double press sends two refreshes before the daemon's answer to the first draws the block again: the daemon starts the first and refuses the second, which the panel says, open.
    await app.evaluate(`(() => { const button = document.querySelector('#usage-blocks [data-account="0"] .usage-refresh'); button.click(); button.click(); })()`);
    await app.until(`document.getElementById("usage-error").textContent !== ""`, "the refusal of the second refresh");
    expect(await app.evaluate<[string, boolean]>(`[document.getElementById("usage-error").textContent, document.getElementById("usage-panel").hidden]`)).toEqual(['The usage of "System default" is being refreshed already.', false]);
    // The refresh's session is the stand-in, which exits at once: the `accounts` that carries its end draws the open panel again.
    await app.until(`document.querySelector('#usage-blocks [data-account="0"]')?.textContent.includes("The refresh less than a minute ago failed")`, "the refresh's end in System default's block");
    expect((await blocks())[1]?.words).toEqual(["System default", NO_VALUE_SAYS, "The refresh less than a minute ago failed: The refresh's session exited with code 64 and gave no result. It reported no cost.", REFRESH_SAYS, "Refresh usage"]);
    // Another client removes "Spare": its block leaves the open panel.
    await second((message) => (message.type === "done" && message.requestId === 7 ? true : undefined), { type: "removeAccount", requestId: 7, id: 3 });
    await app.until(`document.querySelector('#usage-blocks [data-account="3"]') === null`, "Spare's block gone");
    expect((await blocks()).map(({ account }) => account)).toEqual(["2", "0", "1"]);
    expect(await app.evaluate<boolean>(`document.getElementById("usage-panel").hidden`)).toBe(false);
    // The keyboard is on the first block's head, where the panel put it at its opening and each drawing kept it.
    await app.key('#usage-blocks [data-account="2"] .usage-head', KEYS.Escape);
    await app.until(`document.getElementById("usage-panel").hidden && document.getElementById("usage-meter").getAttribute("aria-expanded") === "false"`, "the panel closed by Escape");
  });

  it("opens at a press on an account the work item's account dialog with that account chosen and the sentence on running panes, sets nothing until Save, and after Save leaves each running pane under its account; elsewhere a press and \"Accounts…\" open the Accounts dialog; and a press on a work item a block names opens that work item's view and closes the panel (S9, S10, S11)", async () => {
    await meterOf("Home");
    const alpha = (await listed()).workItems.find((workItem) => workItem.title === "Alpha");
    if (alpha === undefined) throw new Error("the daemon lists no Alpha");
    const accountsOfPanes = async (): Promise<(number | null | undefined)[]> => (await listed()).sessions.filter((session) => session.workItemId === alpha.id).map((session) => session.accountId);
    expect(await accountsOfPanes()).toEqual([1, 2]);
    await openPanel();
    await app.click('#usage-blocks [data-account="2"] .usage-head');
    await app.until(`document.getElementById("account-dialog").open`, "the work item's account dialog");
    expect(await app.evaluate<[string, string, boolean]>(`[document.getElementById("account-menu").value, document.querySelector("#account-dialog .says").textContent, document.getElementById("usage-panel").hidden]`)).toEqual(["2", "The work item's next stage and each new pane run under it. Its running panes keep their account, and its running stage ends under the account it began with.", true]);
    await app.click("#account-cancel");
    await app.until(`!document.getElementById("account-dialog").open`, "the account dialog closed");
    expect((await listed()).workItems.find((workItem) => workItem.id === alpha.id)?.accountId ?? null).toBeNull();

    await openPanel();
    await app.click('#usage-blocks [data-account="2"] .usage-head');
    await app.until(`document.getElementById("account-dialog").open && document.getElementById("account-menu").value === "2"`, "the account dialog with Home chosen");
    await app.click("#account-submit");
    await app.until(`!document.getElementById("account-dialog").open`, "the account dialog closed by Save");
    await until(async () => ((await listed()).workItems.find((workItem) => workItem.id === alpha.id)?.accountId === 2 ? true : undefined), "Alpha set to Home");
    expect(await accountsOfPanes()).toEqual([1, 2]);
    // The first pane's tab now names its account, which is no longer the one its work item gives.
    await app.until(`[...document.querySelectorAll("#tabs .tab")].map((tab) => tab.querySelector(".account")?.textContent ?? "").join("|") === "Work|"`, "the tabs naming each pane's own account");
    await app.click("#place-tabs .tab.changes .label");
    await meterOf("Home");

    await app.click("#nav-inbox");
    await meterOf("Work");
    await openPanel();
    await app.click('#usage-blocks [data-account="2"] .usage-head');
    await app.until(`document.getElementById("accounts-dialog").open`, "the Accounts dialog from a press on an account");
    await app.click("#accounts-close");
    await app.until(`!document.getElementById("accounts-dialog").open`, "the Accounts dialog closed");
    await openPanel();
    await app.click("#usage-accounts");
    await app.until(`document.getElementById("accounts-dialog").open && document.getElementById("usage-panel").hidden`, 'the Accounts dialog from "Accounts…"');
    await app.click("#accounts-close");
    await app.until(`!document.getElementById("accounts-dialog").open`, "the Accounts dialog closed");

    // Home's block names Alpha, whose second pane runs under it, as a button that opens Alpha's view.
    await openPanel();
    await app.click('#usage-blocks [data-account="2"] .usage-runs button');
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha" && document.getElementById("usage-panel").hidden`, "Alpha's view, opened from the panel, with the panel closed");
  });

  it("draws the open panel again at a `headless` message that no other message follows, and holds that drawing while a press on the panel lasts, so the press opens the work item it was made on (S9)", async () => {
    await app.click("#nav-inbox");
    await meterOf("Work");
    const alpha = (await listed()).workItems.find((workItem) => workItem.title === "Alpha");
    if (alpha === undefined) throw new Error("the daemon lists no Alpha");
    await openPanel();
    const systemDefault = '#usage-blocks [data-account="0"]';
    const refreshed = expect.stringMatching(/^The refresh .+ failed: /);
    expect((await blocks()).find(({ account }) => account === "0")?.words).toEqual(["System default", NO_VALUE_SAYS, refreshed, REFRESH_SAYS, "Refresh usage"]);
    // A stage's session of Alpha starts under System default.
    const session: HeadlessInfo = { id: 1_000, workItemId: alpha.id, prompt: "", state: "working", answer: "", error: null, usage: null, startedAt: Date.now(), errorOutput: "", stopped: null, role: null, accountId: 0 };
    await told({ type: "headless", headless: session });
    await app.until(`document.querySelector('${systemDefault} .usage-runs span')?.textContent === "1 headless session runs under it"`, "the working session counted in System default's block");
    expect((await blocks()).find(({ account }) => account === "0")?.words).toEqual(["System default", NO_VALUE_SAYS, "1 headless session runs under it", "Alpha", refreshed]);

    // The keyboard stays on Alpha's button over a drawing, and goes to the panel where the drawing leaves the button out, so Escape still closes the panel (#1855).
    const alphaName = `document.querySelector('${systemDefault} .usage-runs button')`;
    await app.evaluate(`(() => { window.__held = ${alphaName}; window.__held.focus(); })()`);
    await told({ type: "headless", headless: session });
    expect(await app.evaluate(`[window.__held.isConnected, document.activeElement === ${alphaName}]`)).toEqual([false, true]);
    await told({ type: "headless", headless: { ...session, state: "finished" } });
    expect(await app.evaluate(`document.activeElement.id`)).toBe("usage-panel");
    await told({ type: "headless", headless: session });

    // The press and its release are sent apart through the held press, which presses Alpha's button once it stands and holds still, and notes where the press and the release land: the case's fact is what the window draws while the button is down. The session ends during the press, which takes Alpha's button out of the block it draws.
    const alphaButton = `${systemDefault} .usage-runs button`;
    const held = await app.press(alphaButton);
    await markPressed(alphaButton);
    await told({ type: "headless", headless: { ...session, state: "finished" } });
    const keptWhilePressed = await pressedStands();
    await held.release();
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha" && document.getElementById("usage-panel").hidden`, "Alpha's view, opened by the press held over the session's end");
    expect(keptWhilePressed).toBe(true);
  });

  it("holds the drawing of the open panel while a press on it lasts where the daemon closes the pane in front, so the press opens what it was made on, and draws the meter for the account then in front at once", async () => {
    const panesOfAlpha = async (): Promise<number[]> => {
      const lists = await listed();
      const alpha = lists.workItems.find((workItem) => workItem.title === "Alpha");
      return lists.sessions.filter((session) => session.workItemId === alpha?.id).map((session) => session.id);
    };
    const before = await panesOfAlpha();
    await app.click(`#repositories button[data-work-item]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha" && document.querySelectorAll("#tabs .tab").length === 2`, "the view of Alpha with its two panes");
    // A third pane of Alpha comes in front under System default, which no case gives Alpha, so where the pane closes and no pane is in front, the meter names the account Alpha takes in its place.
    await app.click(`#pane-buttons button[data-kind="shell"]`, { button: "right" });
    const systemDefault = `[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "System default")`;
    await app.until(`${systemDefault} !== undefined && (${systemDefault}.toggleAttribute("data-chosen-account", true), true)`, 'the menu of accounts with "System default"');
    await app.click('[role="menu"] [role="menuitem"][data-chosen-account]');
    await app.until(`document.querySelectorAll("#tabs .tab").length === 3 && document.querySelector("#tabs .tab:last-child").classList.contains("active") && document.querySelector("#tabs .tab:last-child .account")?.textContent === "System default"`, "Alpha's third pane, under System default, in front");
    await meterOf("System default");
    // Alpha's repository gives no account, so Alpha's sessions take Alpha's own where it names one, and the default where it names none.
    const lists = await listed();
    const alphaTakes = lists.accounts?.find((account) => account.id === (lists.workItems.find((workItem) => workItem.title === "Alpha")?.accountId ?? lists.defaultAccountId))?.name;
    if (alphaTakes === undefined || alphaTakes === "System default") throw new Error(`Alpha takes ${String(alphaTakes)}, which leaves the meter as it stood where the pane closes`);
    const pane = (await panesOfAlpha()).find((id) => !before.includes(id));
    if (pane === undefined) throw new Error("the daemon lists no third pane of Alpha");
    await openPanel();
    expect(await onDaemonSocket(`window.tookClose = false; socket.addEventListener("message", (event) => { const message = JSON.parse(event.data); if (message.type === "inbox" && !message.sessions.some((session) => session.id === ${String(pane)})) window.tookClose = true; });`)).toBe(1);

    // The held press on Work's block, sent once the block stands and holds still, lasts while another client closes the pane in front, whose `inbox` moves the pane in front; the release is sent after it, and a miss of either is named.
    const workHead = '#usage-blocks [data-account="1"] .usage-head';
    const held = await app.press(workHead);
    await markPressed(workHead);
    await second((message) => (message.type === "inbox" && !message.sessions.some((session) => session.id === pane) ? true : undefined), { type: "close", id: pane });
    await app.until("window.tookClose", "the window's socket taking the inbox that no longer lists the pane");
    const keptWhilePressed = await pressedStands();
    const meterWhilePressed = await meter();
    await held.release();
    await app.until(`document.getElementById("account-dialog").open && document.getElementById("account-menu").value === "1" && document.getElementById("usage-panel").hidden`, "Alpha's account dialog with Work chosen, opened by the press held over the pane's close");
    expect(keptWhilePressed).toBe(true);
    expect(meterWhilePressed.title).toMatch(new RegExp(`^Usage of ${alphaTakes}:`));
    await app.click("#account-cancel");
    await app.until(`!document.getElementById("account-dialog").open`, "the account dialog closed");
  });

  // The last case, since it leaves the panes side by side.
  it("follows at once a pane the person brings in front: the open panel's account in front where a tab is chosen from the keyboard, and the meter while a press on a pane's terminal, side by side, lasts (S2)", async () => {
    const firstInFront = `document.querySelector("#tabs .tab:nth-child(1)").classList.contains("active")`;
    await app.click(`#repositories button[data-work-item]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha" && document.querySelectorAll("#tabs .tab").length === 2 && !${firstInFront}`, "the view of Alpha with Home's pane in front");
    await meterOf("Home");
    // The keyboard chooses the first pane's tab, whose pane runs under Work, while the panel is open. No press closes the panel, so the move of the pane in front draws it again.
    await openPanel();
    const firstTab = "#tabs .tab:nth-child(1) .label";
    await app.evaluate(`document.querySelector(${JSON.stringify(firstTab)}).focus()`);
    await app.key(firstTab, KEYS.Enter);
    await app.until(`${firstInFront} && document.querySelector("#usage-blocks .usage-block")?.dataset.account === "1"`, "the first pane in front, and Work first in the open panel");
    expect((await blocks())[0]?.words.slice(0, 2)).toEqual(["Work", "In front"]);
    expect(await app.evaluate<boolean>(`document.getElementById("usage-panel").hidden`)).toBe(false);
    await meterOf("Work");
    // A press on the second pane's tab closes the panel and puts Home's pane in front.
    await app.click("#tabs .tab:nth-child(2) .label");
    await meterOf("Home");
    expect(await app.evaluate<boolean>(`document.getElementById("usage-panel").hidden`)).toBe(true);

    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
    const firstScreen = '#stage .pane[data-tile="1"]:not([hidden]) .xterm-screen';
    await app.until(`document.querySelector(${JSON.stringify(firstScreen)}).getBoundingClientRect().right <= document.querySelector(${JSON.stringify(firstScreen)}).closest(".pane").getBoundingClientRect().right`, "the first pane's screen within its tile");
    // The press and its release are sent apart through the held press, which presses the first pane's terminal once it stands and holds still: the fact is what the meter says while the button is down, once the press has put that pane in front.
    const held = await app.press(firstScreen);
    await app.until(firstInFront, "the first pane in front during the press on its terminal");
    const duringPress = await meter();
    await held.release();
    expect(duringPress.title).toMatch(/^Usage of Work:/);
  });
});
