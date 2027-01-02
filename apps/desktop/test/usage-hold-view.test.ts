// layer: app
// The hold on a work item's chain near its account's usage limit, in the
// built app (#74, phase 3). It starts the app once, in the background, on a
// temporary repository whose main branch holds the records root. The run
// folder stores two work items, each on a branch of its own whose records
// hold a chain's cleared inspection and one commit by hand after it, which
// lapses that inspection, so each offers "New inspection". Its
// `accounts.json` holds two accounts handed over by their folders, the
// default being "Work", whose 5-hour window a session last read at 95%,
// resetting half an hour later, and "Home", whose 5-hour window it read at
// 30%. The login shell is a script that names a script CLI, so no real
// `claude` runs: it answers the daemon's read of its version and fails every
// session, so a chain that leaves the hold stops at the stage it runs.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { heldSays } from "../src/daemon/usage-hold";
import type { ServerMessage } from "../src/shared/protocol";
import type { AccountLimit } from "../src/shared/protocol-accounts";
import type { Chain } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { branchedWorktree, temporaryRepository, writeStore } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The two work items: their titles and the folders of their records. */
const NEAR = { id: 1, title: "Greet near the limit", records: "1797363501-greet-near-the-limit" };
const PAST = { id: 2, title: "Greet past the limit", records: "1797363502-greet-past-the-limit" };

/** The lists the daemon sends a client at its hello. */
type Ready = Extract<ServerMessage, { type: "ready" }>;

describe("the hold on the usage limit in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let roles: RoleStandIn;
  /** The value of Work's 5-hour window that holds each chain. */
  let near: AccountLimit;

  /** The text of the element `selector` finds, or null where none stands. */
  const text = (selector: string): Promise<string | null> => app.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent ?? null`);
  /** The place of the hold as the view's foot draws it: whether it is shown, its sentence, its button's words, and whether it stands before the list of the daemon's chain. */
  const place = (): Promise<{ shown: boolean; says: string; button: string; before: boolean }> =>
    app.evaluate(`(() => {
      const place = document.getElementById("view-usage-hold");
      return {
        shown: !place.hidden && getComputedStyle(place).display !== "none",
        says: document.getElementById("usage-hold-says").textContent,
        button: document.getElementById("usage-hold-start").textContent,
        before: Boolean(place.compareDocumentPosition(document.getElementById("view-chain")) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    })()`);
  /** The chain of a work item as the daemon lists it, read as a second client at its hello. */
  const chainOf = async (id: number): Promise<Chain | null> => {
    const ready = await second<Ready>((message) => (message.type === "ready" ? message : undefined));
    return ready.workItems.find((workItem) => workItem.id === id)?.chain ?? null;
  };
  /** Opens a second client of the daemon, and answers with the first message `take` takes. */
  async function second<T>(take: (message: ServerMessage) => T | undefined): Promise<T> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    try {
      return await new Promise<T>((resolve, reject) => {
        socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
        socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
        socket.addEventListener("message", (event) => {
          const taken = take(JSON.parse(String(event.data)) as ServerMessage);
          if (taken !== undefined) resolve(taken);
        });
      });
    } finally {
      socket.close();
    }
  }
  /** Opens the view of the work item given from the sidebar. */
  const openView = async ({ id, title }: { id: number; title: string }): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  };
  /** Presses "New inspection" at the view's foot and waits until the place of the hold stands. */
  const heldByPress = async (): Promise<void> => {
    await app.until(`!document.querySelector("#view-inspection .new-inspection").hidden`, "New inspection at the view's foot");
    await app.click("#view-inspection .new-inspection button");
    await app.until(`!document.getElementById("view-usage-hold").hidden`, "the place of the hold");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const places: Parameters<typeof writeStore>[2][number][] = [];
    for (const { id, title, records } of [NEAR, PAST]) {
      const at = await branchedWorktree({ folder: made.repo, title, root: made.root });
      write(at.worktree, `${records}.txt`, "A greeting\n");
      commitAll(at.worktree, "feat: greet");
      commitInspection(at.worktree, { workItem: records, branch: at.branch, base: at.baseCommit ?? "" });
      // The commit by hand after the cleared inspection, which lapses it.
      write(at.worktree, `${records}.txt`, "A greeting.\n");
      commitAll(at.worktree, "fix: end the greeting");
      places.push({ id, title, createdAt: Date.now() - id * 60_000, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true });
    }
    // The CLI answers the daemon's read of its version, and every session fails: none runs in the base's folder.
    roles = roleStandIn(made.base, made.base);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const stored = Date.now();
    near = { status: "near", used: 0.95, resetsAt: stored + 30 * 60_000, window: "five_hour", at: stored - 5 * 60_000 };
    const folder = (name: string): string => {
      const at = join(made.base, name);
      mkdirSync(at);
      return at;
    };
    const accounts = [
      { id: 1, name: "Work", adapter: "claude", folder: folder("Work"), made: false, signedIn: null, loginEndsAt: null, limits: [near] },
      { id: 2, name: "Home", adapter: "claude", folder: folder("Home"), made: false, signedIn: null, loginEndsAt: null, limits: [{ status: "ok", used: 0.3, resetsAt: stored + 2 * 60 * 60_000, window: "five_hour", at: stored - 5 * 60_000 }] },
    ];
    const writeRun = (runDir: string): void => {
      writeStore(runDir, made.repo, places);
      writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 3, defaultId: 1, accounts, adding: [], systemLimits: [] }), { mode: 0o600 });
    };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await openView(NEAR);
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("runs the broad gate a press of New inspection starts and holds the chain before the inspection's session, saying why and until when at the view's foot with Start now, and in the line's second row under Working (S1, S2, S3, H5)", async () => {
    await heldByPress();
    const says = heldSays("Work", [near], near.resetsAt ?? 0, Date.now());
    expect(await place()).toEqual({ shown: true, says, button: "Start now", before: true });
    // The place says the chain's sentence, so the inspection's foot does not say it twice.
    expect(await text("#inspection-says")).toBe("");
    // The broad gate runs no session and ran, and the chain rests on the hold before the inspection, which no stage lists (S3).
    const chain = await chainOf(NEAR.id);
    expect(chain).toMatchObject({ state: "rested", waits: "usage", resumesAt: near.resetsAt });
    expect(chain?.stages.map(({ kind, state }) => [kind, state])).toEqual([["gate", "finished"]]);
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="1"] .second .says')?.textContent === ${JSON.stringify(says)}`, "the held sentence in the line's second row");
    expect(await app.evaluate(`document.querySelector('#inbox-lines button[data-work-item="1"] .first .state-icon').classList.contains("working")`)).toBe(true);
    await openView(NEAR);
  });

  it("opens the dialog of Start now, which says the hold, what a start before the reset does and the accounts with room, and sends nothing at Cancel; an account with room opens the work item's account dialog with that account chosen (S8)", async () => {
    await app.click("#usage-hold-start");
    await app.until(`document.getElementById("usage-hold-dialog").open`, "the dialog of Start now");
    expect(await text("#usage-hold-head")).toBe("Start before the reset?");
    expect(await text("#usage-hold-dialog-says")).toBe((await place()).says);
    expect(await text("#usage-hold-past")).toBe("A stage that reaches the limit ends. The chain then waits for the reset, and goes on from its last finished stage.");
    expect(await app.evaluate(`!document.getElementById("usage-hold-room-part").hidden`)).toBe(true);
    expect(await app.evaluate(`[...document.querySelectorAll("#usage-hold-room li")].map((item) => [item.querySelector("span").textContent, item.querySelector("button").textContent])`)).toEqual([["Home, 5-hour limit at 30%", "Choose"]]);
    expect(await text("#usage-hold-submit")).toBe("Start now");
    await app.click("#usage-hold-cancel");
    await app.until(`!document.getElementById("usage-hold-dialog").open`, "the dialog closed");
    expect((await chainOf(NEAR.id))?.waits).toBe("usage");
    expect((await place()).shown).toBe(true);

    await app.click("#usage-hold-start");
    await app.until(`document.getElementById("usage-hold-dialog").open`, "the dialog of Start now again");
    await app.click('#usage-hold-room button[data-account="2"]');
    await app.until(`!document.getElementById("usage-hold-dialog").open && document.getElementById("account-dialog").open`, "the work item's account dialog");
    expect(await app.evaluate(`document.getElementById("account-menu").value`)).toBe("2");
    await app.click("#account-cancel");
    await app.until(`!document.getElementById("account-dialog").open`, "the account dialog closed");
    expect((await chainOf(NEAR.id))?.waits).toBe("usage");
  });

  it("starts a held chain at the dialog's Start now, whose run lists the stage the hold held and runs its session (S8, H4)", async () => {
    await openView(PAST);
    await heldByPress();
    await app.click("#usage-hold-start");
    await app.until(`document.getElementById("usage-hold-dialog").open`, "the dialog of Start now");
    await app.click("#usage-hold-submit");
    await app.until(`!document.getElementById("usage-hold-dialog").open && document.getElementById("view-usage-hold").hidden`, "the dialog closed and the place gone");
    // The stand-in fails the session, so the chain stops at the stage it ran past the hold: the inspection's.
    const chain = await until(async () => {
      const read = await chainOf(PAST.id);
      return read?.state === "stopped" ? read : undefined;
    }, "the chain stopped at the stage it ran past the hold");
    expect(chain.waits).toBeUndefined();
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["gate", "finished"], ["inspection", "failed"]]);
    expect(chain.stages.at(-1)?.reached).toBeUndefined();
    // The daemon says it before the window has drawn the list that carries it.
    await app.until(`document.querySelector("#inspection-says").textContent === ${JSON.stringify(chain.says)}`, "the stop in the view");
  });

  it("starts the held chain once the person sets Hold runs at usage above its value in the Machine dialog (S14, S7)", async () => {
    await openView(NEAR);
    expect((await place()).shown).toBe(true);
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open && document.getElementById("machine-usageHold") !== null`, "the Machine dialog with its row of the hold");
    expect(await text('[data-cap="usageHold"] label')).toBe("Hold runs at usage");
    expect(await app.evaluate(`document.getElementById("machine-usageHold").value`)).toBe("90");
    expect(await text('[data-cap="usageHold"] .cap-says')).toBe("The default is 90%. A chain's next stage that runs a session waits while a window of its account's usage limit has used this share, until the window resets.");
    await app.evaluate(`document.getElementById("machine-usageHold").select()`);
    await app.type("#machine-usageHold", "100");
    await app.click("#machine-submit");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    await app.until(`document.getElementById("view-usage-hold").hidden`, "the place of the hold gone");
    // The chain goes on from its records at the inspection, which the stand-in's failed session stops.
    const chain = await until(async () => {
      const read = await chainOf(NEAR.id);
      return read?.state === "stopped" ? read : undefined;
    }, "the chain stopped at the stage the hold no longer held");
    expect(chain.waits).toBeUndefined();
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["gate", "finished"], ["inspection", "failed"]]);
  });
});
