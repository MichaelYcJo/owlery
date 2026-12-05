// layer: app
// The control of the way back to a cleared inspection at a work item's
// view's foot in the built app (#66). It starts the app once, in the
// background, on a temporary repository whose main branch holds the records
// root, with a broad gate that passes. The run folder stores one work item on
// a branch of its own, whose records hold a chain's cleared inspection and,
// after it, one commit by hand, which lapses that inspection. The login shell
// is a script that names a script CLI, so no real `claude` runs: a chain the
// press starts stops at its first stage that starts an agent.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { branchedWorktree, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

/** The work item's title and the folder of its records. */
const TITLE = "Greet again";
const RECORDS = "1796490241-greet-again";

/** What the view's foot draws of the control: the words before it, then whether it is shown, its button's words, title and whether it is off, and the sentence under it. */
interface Drawn {
  head: string;
  shown: boolean;
  words: string;
  title: string;
  off: boolean;
  refusal: string;
  after: boolean;
}

describe("the control of a new inspection at the view's foot in the built app", { timeout: 120_000 }, () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let worktree = "";

  const drawn = (): Promise<Drawn> =>
    app.evaluate(`(() => {
      const control = document.querySelector("#view-inspection .new-inspection");
      const button = control.querySelector("button");
      return {
        head: document.getElementById("view-inspection-head").textContent,
        shown: !control.hidden && getComputedStyle(control).display !== "none",
        words: button.textContent,
        title: button.title,
        off: button.disabled,
        refusal: control.querySelector(".refusal").textContent,
        after: Boolean(document.getElementById("view-inspection-head").compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    worktree = at.worktree;
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    commitInspection(worktree, { workItem: RECORDS, branch: at.branch, base: at.baseCommit ?? "" });
    // The commit by hand after the cleared inspection.
    write(worktree, "feature.txt", "A greeting.\n");
    commitAll(worktree, "fix: end the greeting");
    // The daemon runs the CLI at its start, to read its version, and every other call of it fails.
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const place = { id: 1, title: TITLE, createdAt: Date.now() - 60 * 60_000, worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun: (runDir) => writeStore(runDir, made.repo, [place]) });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TITLE)}`, `the view of ${TITLE}`);
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("shows New inspection after the lapsed inspection's words, keeps the sentence of a refused press under the button with no chain started, and starts the chain at the next press, which takes the sentence away (acceptance rows 1 and 9)", async () => {
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed") && !document.querySelector("#view-inspection .new-inspection").hidden`, "the lapsed inspection and its control at the view's foot", 30_000);
    const lapsed = await drawn();
    expect(lapsed).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: "", after: true });
    expect(lapsed.title).toBe("Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, the broad gate and the inspector");

    // A change no commit holds: the start refuses, and the sentence stands under the button.
    write(worktree, "notes.txt", "A note\n");
    await app.click("#view-inspection .new-inspection button");
    const refused = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    await app.until(`document.querySelector("#view-inspection .new-inspection .refusal").textContent === ${JSON.stringify(refused)}`, "the refusal under the button");
    expect(await drawn()).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: refused });
    expect(await app.evaluate<string>(`document.getElementById("inspection-says").textContent`)).toBe("");
    expect(await app.evaluate(`getComputedStyle(document.querySelector("#view-inspection .new-inspection .refusal")).display`)).not.toBe("none");

    // With the change gone, the press starts the chain, which stops at its first stage that starts an agent. The stopped chain leaves the inspection lapsed, so the button stands again, on, with no sentence under it.
    rmSync(join(worktree, "notes.txt"));
    await app.click("#view-inspection .new-inspection button");
    await app.until(`document.getElementById("inspection-says").textContent !== "" && !document.querySelector("#view-inspection .new-inspection").hidden`, "the stopped chain's sentence and the control at the view's foot", 60_000);
    expect(await drawn()).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: "" });
  });
});
