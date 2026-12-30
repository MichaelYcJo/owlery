// layer: app
// "Copy ledger as Markdown" of a repository's menu in the built app (#76
// A1, A10, A11, A13), on the daemon the app starts (`src/daemon/main.ts`)
// over a run folder that holds, before the start, two repositories made with
// git in `repositories.json` and the entries of one work item's stages in
// `ledger.jsonl`. The work item's branch holds the committed records of a
// chain that cleared it after round 1's finding was fixed. The press on the
// repository the ledger names nothing of is refused and leaves the clipboard
// as it was; the press on the other puts the document on the clipboard. The
// app starts in the background, where it keeps a clipboard of its own, so
// no case reads or writes the clipboard of the person at the machine.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { LEDGER_FILE } from "../src/daemon/ledger";
import { ledgerCopiedSays, ledgerReadingSays, ledgerRefusedSays } from "../src/renderer/view/ledger-export";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { commitClearedAfterAFix } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";

const TITLE = "Greeting work";
const DIRECTORY = "agentory/threads/1797646415-greeting-work";
const MENU = `[role="menu"]`;
const STATUS = `document.getElementById("status").textContent`;

/** A stage of the work item's chain as the daemon enters one when it ends, with what a launch under an account names: a session's id, an account's name and a path it was given. */
function stage(repo: string, branch: string, kind: "round" | "fix-pass" | "inspection", round: number, at: number, cost: number, converted: boolean): LedgerEntry {
  return {
    workItemId: 1,
    repo,
    branch,
    stage: null,
    chain: { kind, round },
    startedAt: at,
    endedAt: at + 4 * 60_000,
    state: "finished",
    stopped: null,
    usage: { costUsd: cost, converted, models: [{ model: "fake", inputTokens: 12_300, outputTokens: 2_100, cacheReadTokens: 48_000, cacheWriteTokens: 9_200, costUsd: cost }] },
    account: { id: 2, name: "person@example.com" },
    session: `session-${kind}-${String(round)}`,
    given: { agent: "agents/proofer.md", documents: ["/Users/person/notes.md"] },
  };
}

describe("a repository's ledger copied from its menu in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let empty: ReturnType<typeof temporaryRepository>;
  let branch = "";
  let head = "";

  beforeAll(async () => {
    made = temporaryRepository();
    empty = temporaryRepository("other");
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    branch = at.branch;
    write(at.worktree, "feature.txt", "A greeting\n");
    commitAll(at.worktree, "feat: greet");
    commitClearedAfterAFix(at.worktree, { workItem: basename(DIRECTORY), branch, base: at.baseCommit });
    head = git(at.worktree, "rev-parse", "HEAD").trim();
    app = await BuiltApp.start(
      { OWLERY_WORKTREES: made.root },
      {
        writeRun: (runDir) => {
          writeStore(runDir, made.repo, [{ id: 1, title: TITLE, createdAt: 1, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch, ownsBranch: true }]);
          // The second repository, with no work item: the ledger names nothing of it.
          const store = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { nextRepositoryId: number; repositories: object[] };
          store.repositories.push({ id: 2, folder: empty.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [], accountId: null });
          store.nextRepositoryId = 3;
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify(store), { mode: 0o600 });
          const entries = [stage(made.repo, branch, "round", 1, 1_000, 0.28, true), stage(made.repo, branch, "fix-pass", 1, 2_000, 0.41, false), stage(made.repo, branch, "round", 2, 3_000, 0.19, true), stage(made.repo, branch, "inspection", 2, 4_000, 0.22, true)];
          writeFileSync(join(runDir, LEDGER_FILE), entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.until(`document.querySelector('#repositories section[data-repository="2"] .fold') !== null`, "both repositories in the sidebar");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
    empty?.remove();
  }, STOP_MS);

  // The cases share one app, so a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  const clipboard = (): Promise<string> => app.evaluate<string>("window.owlery.clipboardText()");

  /** Opens the repository's menu by a press of the right button on its row, and presses its "Copy ledger as Markdown". */
  async function copyLedgerOf(repositoryId: number): Promise<void> {
    await app.click(`#repositories section[data-repository="${String(repositoryId)}"] .fold`, { button: "right" });
    await app.until(`document.querySelector('${MENU}') !== null`, "the repository's menu");
    await app.until(`(() => { const items = [...document.querySelectorAll('${MENU} [role="menuitem"]')]; const at = items.findIndex((item) => item.textContent === "Copy ledger as Markdown"); items.forEach((item, place) => item.toggleAttribute("data-pressed-here", place === at)); return at > 0 && items[at - 1].textContent === "Copy path"; })()`, "Copy ledger as Markdown directly after Copy path");
    await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
    await app.until(`document.querySelector('${MENU}') === null`, "the menu closed at the press");
  }

  it("says the daemon's refusal of a repository the ledger names nothing of, and leaves the clipboard as it was, which holds nothing of the ledger before any press (A11, A13)", async () => {
    // The clipboard of an app started in the background is its own, and starts empty.
    expect(await clipboard()).toBe("");
    const says = ledgerRefusedSays({ message: "The ledger holds no stage of this repository yet, so there is nothing to copy." });
    await copyLedgerOf(2);
    await app.until(`${STATUS}.includes(${JSON.stringify(says)})`, "the refusal in the status line");
    expect(await clipboard()).toBe("");
  });

  it("puts the repository's ledger on the clipboard as one document, with the work item's findings beside its stages' costs and nothing of a folder, a session, an account or a title, and says in the status line that it reads the ledger, then of how many work items it copied (A1, A10, A11)", async () => {
    // Each text the status line takes, noted as it lands, since the daemon's answer can replace the sentence of the read before a poll reads it.
    await app.evaluate(`(() => { const status = document.getElementById("status"); const seen = []; window.statusSeen = seen; new MutationObserver(() => seen.push(status.textContent)).observe(status, { childList: true, characterData: true, subtree: true }); })()`);
    await copyLedgerOf(1);
    const says = ledgerCopiedSays(basename(made.repo), 1);
    await app.until(`${STATUS}.includes(${JSON.stringify(says)})`, "the copy in the status line");
    // The status line said that the daemon reads the ledger before it said that the ledger was copied.
    const seen = await app.evaluate<string[]>("window.statusSeen");
    const reading = seen.findIndex((said) => said.includes(ledgerReadingSays(basename(made.repo))));
    expect(reading).toBeGreaterThan(-1);
    expect(reading).toBeLessThan(seen.findIndex((said) => said.includes(says)));
    const copied = await clipboard();
    expect(copied.startsWith("# Ledger\n\n")).toBe(true);
    expect(copied.endsWith("\n")).toBe(true);
    expect(copied.match(/^## /gmu)).toEqual(["## "]);
    expect(copied).toContain(`## \`${branch}\`\n\nIts records were read in \`${DIRECTORY}\` at \`${head.slice(0, 7)}\`.`);
    expect(copied).toContain("The greeting of line 1 misses its full stop");
    expect(copied).toContain("converted");
    for (const absent of [made.base, "person@example.com", "session-round-1", "/Users/person/notes.md", TITLE]) expect(copied).not.toContain(absent);
  });
});
