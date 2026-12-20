// layer: app
// The run on the real path of the dialog "Open a release" asking for the
// daemon's proposal (issue #1677, `frame/design.md` A16 and H7). The suite
// runs none of its cases: `pnpm run role:run:proposal-dialog` sets
// `OWLERY_ROLE_RUN` to `proposal-dialog` and takes the one case, which reads
// a milestone's title from `OWLERY_PROPOSAL_MILESTONE`. Without the variable
// the file runs nothing.
//
// The case starts the built app with the person's own `gh`, the `claude` the
// person's login shell finds with its config folder, and git under the
// person's own configuration and not the suite's, on a run folder that holds
// the repository of the checkout the run stands in, by its main checkout.
// Through Electron's debugging port it opens the dialog, shows the milestone
// of that title, picks each open issue the dialog lists for it, and presses
// "Propose the number and the order". A milestone of 40 open issues or fewer
// has the orchestrator judge in a session on the person's login, which costs
// the person's usage; one of more is refused by the daemon before any read or
// session. The run prints what the dialog then says, what its fields hold,
// the seconds from the press to the answer, and the entry the session left in
// the ledger, or none. It presses nothing that opens a release, and writes
// nothing to GitHub or to the repository. Where the dialog shows a proposal,
// the case holds that the fields hold it and that the session left one entry;
// where it shows a refusal, that the fields stand as they stood and that no
// session left one.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { PROPOSE_LABEL } from "../src/renderer/view/release-proposal";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { BuiltApp } from "./built-app";

/** The run, started by `pnpm run role:run:proposal-dialog`, whose script sets `OWLERY_ROLE_RUN` to `proposal-dialog`. */
const DIALOG_RUN = process.env.OWLERY_ROLE_RUN === "proposal-dialog";

/** How long the run waits for the dialog's answer: the reads of GitHub and the session, within the 20 minutes `frame/plan.md` of #1677 gives the run's first press. Only the person's runs of this file time it. */
const ANSWER_MS = 18 * 60_000;

/** How long the run waits for each read of GitHub the dialog shows before the press: the milestones, and the issues of the one shown. */
const LIST_MS = 120_000;

/** The folder of the main checkout of the repository the run stands in, which the daemon keeps as the repository. */
function mainCheckout(top: string): string {
  return dirname(execFileSync("git", ["-C", top, "rev-parse", "--path-format=absolute", "--git-common-dir"], { encoding: "utf8" }).trim());
}

/** The person's `gh`, as the launcher's PATH, which is the person's own, finds it. */
function personsGh(): string {
  const found = execFileSync("/bin/sh", ["-c", "command -v gh"], { encoding: "utf8" }).trim();
  if (found === "") throw new Error("no gh stands on the PATH, so the run cannot read the milestones");
  return found;
}

/** A git configuration of the run's own that includes the person's, read in git's order, so the daemon's git reads the remote as the person's does and not under the suite's configuration (`scripts/test-in-electron.mjs#suiteEnvironment`). */
function personsGitConfig(folder: string): string {
  const home = homedir();
  const xdg = process.env.XDG_CONFIG_HOME || join(home, ".config");
  const file = join(folder, "gitconfig");
  writeFileSync(file, `[include]\n\tpath = ${join(xdg, "git", "config")}\n\tpath = ${join(home, ".gitconfig")}\n`);
  return file;
}

describe.skipIf(!DIALOG_RUN)("the dialog Open a release asking for the proposal on the person's login", () => {
  it(
    "shows the milestone OWLERY_PROPOSAL_MILESTONE names, picks its issues, presses the ask, and prints what the dialog says, its fields and the seconds to the answer (A16)",
    async () => {
      const title = (process.env.OWLERY_PROPOSAL_MILESTONE ?? "").trim();
      expect(title, "OWLERY_PROPOSAL_MILESTONE names a milestone's title").not.toBe("");
      const top = realpathSync(join(__dirname, "..", "..", ".."));
      const checkout = mainCheckout(top);
      const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-proposal-dialog-run-")));
      let runDir = "";
      // The person's config folder of Claude Code where the launcher's environment names one, and otherwise none, so the session runs on the CLI's default login.
      const env = { CLAUDE_CONFIG_DIR: process.env.CLAUDE_CONFIG_DIR ?? "", GIT_CONFIG_GLOBAL: personsGitConfig(kept), GIT_CONFIG_NOSYSTEM: "0", OWLERY_WORKTREES: join(kept, "worktrees") };
      const app = await BuiltApp.start(env, {
        gh: personsGh(),
        writeRun: (folder) => {
          runDir = folder;
          writeFileSync(join(folder, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: checkout, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [] }] }), { mode: 0o600 });
        },
      });
      try {
        const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
        await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
        await app.click(`#repositories section[data-repository="1"] .repository-menu`);
        await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
        await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
        await app.until(`document.getElementById("release-dialog").open`, "the dialog Open a release");
        const option = `[...document.getElementById("release-milestone").options].find((option) => option.textContent.startsWith(${JSON.stringify(`${title} · `)}))`;
        await app.until(option, `the milestone ${title}`, LIST_MS);
        await value(`(() => { const menu = document.getElementById("release-milestone"); menu.value = ${option}.value; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
        await app.until(`document.getElementById("release-issues-says").textContent !== "Asking GitHub…" && document.querySelectorAll("#release-issues input").length > 0`, `the open issues of ${title}`, LIST_MS);
        const listed = await value<number>(`document.querySelectorAll("#release-issues input").length`);
        // Each press of a box redraws the list, so the next box is found again.
        for (let at = 0; at < listed; at += 1) await value(`document.querySelectorAll("#release-issues input")[${String(at)}].click()`);
        const fields = (): Promise<{ version: string; picks: string[]; versionMove: string; order: string }> =>
          value(`({ version: document.getElementById("release-version").value, picks: [...document.querySelectorAll("#release-picks li .pick")].map((pick) => pick.innerText.replace(/\\s*\\n\\s*/g, " | ")), versionMove: document.getElementById("release-version-move").selectedOptions[0]?.textContent ?? "", order: document.getElementById("release-order").value })`);
        const before = await fields();
        expect(before.picks).toHaveLength(listed);
        const pressed = Date.now();
        await app.click("#release-propose");
        await app.until(`document.getElementById("release-propose").textContent === ${JSON.stringify(PROPOSE_LABEL)} && (document.getElementById("release-proposal-refusal").textContent !== "" || document.getElementById("release-proposal-says").textContent.startsWith("The orchestrator proposes "))`, "the dialog's proposal or its refusal", ANSWER_MS);
        const seconds = Math.round((Date.now() - pressed) / 100) / 10;
        const refusal = await value<string>(`document.getElementById("release-proposal-refusal").textContent`);
        const says = refusal === "" ? await value<string>(`document.getElementById("release-proposal-says").textContent`) : refusal;
        const after = await fields();
        const ledger = join(runDir, "ledger.jsonl");
        const entries = (existsSync(ledger) ? readFileSync(ledger, "utf8").split("\n").filter((line) => line !== "") : []).map((line) => JSON.parse(line) as LedgerEntry).filter(({ workItemId }) => workItemId === NO_WORK_ITEM);
        console.log(JSON.stringify({ command: `OWLERY_PROPOSAL_MILESTONE=${title} pnpm run role:run:proposal-dialog`, picked: listed, seconds, refused: refusal !== "", says, fields: after, entry: entries.at(-1) ?? null }, null, 2));
        if (refusal === "") {
          expect(says).toContain(`proposes ${after.version},`);
          expect(after.order).toMatch(/^Track 1: #\d+/u);
          expect(after.picks).toHaveLength(listed);
          expect(entries).toHaveLength(1);
        } else {
          expect(after).toEqual(before);
          expect(entries).toEqual([]);
        }
        await app.click("#release-cancel");
      } finally {
        await app.stop();
        rmSync(kept, { recursive: true, force: true });
      }
    },
    ANSWER_MS + 6 * LIST_MS,
  );
});
