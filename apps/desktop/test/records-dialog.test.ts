// layer: app
// The dialog of the records place in the built app. It starts the app once,
// in the background, on a temporary repository with no place for records,
// registers the repository through the form, and drives the dialog through
// Electron's debugging port: what it says before anything is written, the
// commit its button makes, and what it shows of a repository that holds
// every part, with how an administrator makes the inspection check required in
// both. It then registers a second temporary repository whose committed
// workflow fetches the check of an older Owlery, presses the button its row
// holds, and makes the move the dialog shows. It registers a third whose
// records stand in the earlier form, which the AgenticSeal plugin wrote, and
// makes the move of its records from the dialog its registration opens. Last
// it registers a fourth with no place for records, whose committed workflow
// fetches the check of Owlery 0.10.1, and makes the setup that moves it.
// Each commit lands in its temporary repository alone.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { moveSubject, SUBJECT, workflowText } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";

describe("the dialog of the records place in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let pinned: ReturnType<typeof temporaryRepository> | undefined;
  let moved: ReturnType<typeof temporaryRepository> | undefined;
  let older: ReturnType<typeof temporaryRepository> | undefined;

  const WORKFLOW = ".github/workflows/owlery-inspection.yml";
  /** What the dialog says of the inspection check Owlery's workflow posts, and how an administrator makes it required. */
  const REQUIRED = "The workflow posts its verdict as the check `inspection` on each pull request's head commit. To hold a pull request until it is cleared, an administrator of the repository requires `inspection` on GitHub, in the repository's rules for the base branch, under the rule that requires status checks to pass. A pull request from a fork gets no `inspection` check, so a required one holds it until an administrator lets it through. Owlery changes no setting of the repository on GitHub.";
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const dialogOpen = (id: string): Promise<void> => app.until(`document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id}`);
  const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);
  const status = (): string => git(made.repo, "status", "--porcelain=v1", "--untracked-files=all");
  /** What the dialog says of a move from the check of Owlery `from`, which does not take the AICD line as a root's first line (H4 of #1480). */
  const noRoot = (from: string): string => ` The check of Owlery ${from} does not take \`# What AICD keeps in agentory/\` as the first line of a records root, so until the move it reads \`Policy root\` and \`Small change\` of \`agentory/config.json\` as unset, and it still judges each work item's records under \`agentory/\`.`;

  beforeAll(async () => {
    made = temporaryRepository();
    // The repository's own check, which the daemon reads as the command it proposes.
    writeFileSync(join(made.repo, "package.json"), '{ "scripts": { "check": "tsc" } }\n');
    git(made.repo, "add", "package.json");
    git(made.repo, "commit", "--quiet", "-m", "chore: a check");
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterEach(atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
    pinned?.remove();
    moved?.remove();
    older?.remove();
  }, STOP_MS);

  it("opens when a repository with no place for records is registered: it says what is out of scope and shows the plan before anything is written, Set up and commit makes the one commit, and the repository's menu then shows what the repository holds, with no button to commit", async () => {
    const before = git(made.repo, "rev-parse", "HEAD").trim();
    await app.click("#new-work-item");
    await dialogOpen("work-item-dialog");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await dialogClosed("work-item-dialog");

    // The registration's answer opens the dialog, and the plan of the command the daemon proposed arrives.
    await dialogOpen("records-dialog");
    await app.until(`!document.getElementById("records-submit").disabled`, "the plan of the proposed command");
    expect(await text("records-head")).toBe("Records and check: project");
    expect(await text("records-scope")).toBe("Owlery commits work records to this repository. A repository that cannot keep work records in its tree is out of scope for Owlery.");
    expect(await text("records-commit")).toBe(`This makes one commit on \`main\`: \`${SUBJECT}\`. Nothing is pushed.`);
    expect(await value<string[]>(`[...document.querySelectorAll("#records-files .path")].map((path) => path.textContent)`)).toEqual(["agentory/README.md", "agentory/config.json", WORKFLOW]);
    const texts = await value<string[]>(`[...document.querySelectorAll("#records-files pre")].map((file) => file.textContent)`);
    expect(texts[0]?.split("\n")[0]).toBe("# What AICD keeps in agentory/");
    expect(texts[1]).toContain('"Broad gate": "npm run check"');
    // The workflow fetches the check at the version the build read from package.json.
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    expect(texts[2]).toContain(`--branch v${version} \\`);
    expect(await value<unknown[]>(`[document.getElementById("records-gate-name").textContent, document.getElementById("records-gate").value, document.getElementById("records-gate").disabled]`)).toEqual(["Broad gate command", "npm run check", false]);
    expect(await text("records-gate-says")).toBe("Kept in `agentory/config.json`, under `Broad gate`. Owlery read this command from the repository's `package.json`: change it where the repository's whole check is another.");
    expect(await value<string[]>(`[document.getElementById("records-cancel").textContent, document.getElementById("records-submit").textContent]`)).toEqual(["Not now", "Set up and commit"]);
    // The plan names Owlery's workflow, so the dialog says how an administrator makes its check required.
    expect(await value<unknown[]>(`[document.getElementById("records-required").hidden, document.getElementById("records-required").textContent]`)).toEqual([false, REQUIRED]);
    // Nothing is written until the person confirms.
    expect([git(made.repo, "rev-parse", "HEAD").trim(), status(), existsSync(join(made.repo, "agentory")), existsSync(join(made.repo, ".github"))]).toEqual([before, "", false, false]);

    await app.click("#records-submit");
    await dialogClosed("records-dialog");
    expect(git(made.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(made.repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status()).toBe("");
    expect(JSON.parse(readFileSync(join(made.repo, "agentory", "config.json"), "utf8"))).toEqual({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "npm run check" });

    // The repository now holds every part: its menu's entry shows them, and offers no commit.
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Records and check…").click()`);
    await dialogOpen("records-dialog");
    await app.until(`document.querySelectorAll("#records-holds li").length === 6`, "what the repository holds");
    // The config the commit wrote holds no list of accepted inspectors, so the dialog says that every inspector module is accepted (acceptance row 12 of #352), and no hotfix prefix, so the default holds (H3 of #64), with the count of the pull requests merged under it, none yet (H5 of #67).
    expect(await value<string[]>(`[...document.querySelectorAll("#records-holds li")].map((line) => line.textContent)`)).toEqual(["Records: `agentory/`", `Check: \`${WORKFLOW}\``, "Broad gate: `npm run check`, kept in `agentory/config.json` under `Broad gate`", "Accepted inspectors: every inspector module, since `agentory/config.json` holds no `Accepted inspectors` key.", "Hotfix prefix: `hotfix/`, since `agentory/config.json` holds no `Hotfix prefix` key. No pull request has opened from Owlery on a hotfix branch without a cleared inspection.", "No pull request has merged from Owlery on a hotfix branch without a cleared inspection."]);
    expect(await value<unknown[]>(`[document.getElementById("records-submit").hidden, document.getElementById("records-gate-label").hidden, document.getElementById("records-cancel").textContent, document.querySelectorAll("#records-files > *").length]`)).toEqual([true, true, "Close", 0]);
    expect(await value<unknown[]>(`[document.getElementById("records-required").hidden, document.getElementById("records-required").textContent]`)).toEqual([false, REQUIRED]);
    await app.click("#records-cancel");
    await dialogClosed("records-dialog");
  });

  it("shows a button Check and the version on the row of a repository whose workflow fetches the check of an older Owlery, opens the move from it with both versions and the workflow whole, and Move and commit makes the one commit, after which the button is gone", async () => {
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    const repository = temporaryRepository("pinned");
    pinned = repository;
    mkdirSync(join(repository.repo, "agentory"));
    writeFileSync(join(repository.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(repository.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "make check" })}\n`);
    mkdirSync(join(repository.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repository.repo, WORKFLOW), workflowText("0.0.1"));
    git(repository.repo, "add", "agentory", ".github");
    git(repository.repo, "commit", "--quiet", "-m", "chore: the records place of Owlery 0.0.1");
    const before = git(repository.repo, "rev-parse", "HEAD").trim();

    // The repository holds every part, so its registration opens no dialog.
    await app.click("#new-work-item");
    await dialogOpen("work-item-dialog");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(repository.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await dialogClosed("work-item-dialog");

    const button = `#repositories section[data-repository="2"] .repository-check`;
    await app.until(`document.querySelector('${button}')?.textContent === "Check 0.0.1"`, "the button of the older check on the row");
    const says = "The pull request check of pinned is Owlery 0.0.1's, older than this app. Open to read the commit that moves it.";
    expect(await value<unknown[]>(`[document.querySelector('${button}').title, document.querySelector('${button}').getAttribute("aria-label"), document.querySelector('${button}').nextElementSibling.classList.contains("repository-add")]`)).toEqual([says, says, true]);
    expect(await value<boolean>(`document.getElementById("records-dialog").open`)).toBe(false);

    await app.click(button);
    await dialogOpen("records-dialog");
    await app.until(`!document.getElementById("records-submit").disabled`, "the plan of the move");
    expect(await text("records-move")).toBe(`\`${WORKFLOW}\` fetches the pull request check of Owlery 0.0.1, older than this app. The commit moves it to Owlery ${version}.${noRoot("0.0.1")} The check of Owlery 0.0.1 does not read \`Hotfix prefix\`, so it fails a hotfix branch's pull request with no cleared inspection until the move. The check of Owlery 0.0.1 reads no record or commit in the spelling this app writes, \`aicd\` blocks and \`AICD-Routing:\` trailers, and fails the pull request of each work item the app records until the move.`);
    expect(await text("records-commit")).toBe(`This makes one commit on \`main\`: \`${moveSubject(version)}\`. Nothing is pushed.`);
    expect(await value<unknown[]>(`[[...document.querySelectorAll("#records-files .path")].map((path) => path.textContent), [...document.querySelectorAll("#records-files pre")].map((file) => file.textContent), document.querySelector("#records-files .says").textContent]`)).toEqual([[WORKFLOW], [workflowText(version)], `The commit writes this text over the committed \`${WORKFLOW}\`, whole.`]);
    expect(await value<unknown[]>(`[document.getElementById("records-unread").hidden, document.getElementById("records-unread-list").hidden, document.getElementById("records-unread-says").textContent.startsWith("Owlery read the round records")]`)).toEqual([false, true, true]);
    expect(await value<unknown[]>(`[document.getElementById("records-gate-label").hidden, document.getElementById("records-submit").textContent]`)).toEqual([true, "Move and commit"]);
    // Nothing is written until the person confirms.
    expect([git(repository.repo, "rev-parse", "HEAD").trim(), git(repository.repo, "status", "--porcelain=v1", "--untracked-files=all")]).toEqual([before, ""]);

    await app.click("#records-submit");
    await dialogClosed("records-dialog");
    expect(git(repository.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repository.repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([moveSubject(version), WORKFLOW]);
    expect([readFileSync(join(repository.repo, WORKFLOW), "utf8"), git(repository.repo, "status", "--porcelain=v1", "--untracked-files=all")]).toEqual([workflowText(version), ""]);
    await app.until(`document.querySelector('#repositories section[data-repository="2"]') && !document.querySelector('${button}')`, "the row with no button of an older check");
  });

  it("opens the move of the records when a repository whose records stand in the earlier form is registered, with a button on its row that names that form, and Move and commit makes the one commit, after which the button is gone", async () => {
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    const repository = temporaryRepository("earlier");
    moved = repository;
    mkdirSync(join(repository.repo, "seal"));
    writeFileSync(join(repository.repo, "seal", "README.md"), "# What AgenticSeal maintains in seal/\n");
    writeFileSync(join(repository.repo, "seal", "config.json"), `${JSON.stringify({ "Broad gate": "make check" })}\n`);
    mkdirSync(join(repository.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repository.repo, ".github", "workflows", "owlery-seal.yml"), "name: seal\n");
    git(repository.repo, "add", "seal", ".github");
    git(repository.repo, "commit", "--quiet", "-m", "chore: the plugin's records");
    const before = git(repository.repo, "rev-parse", "HEAD").trim();

    await app.click("#new-work-item");
    await dialogOpen("work-item-dialog");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(repository.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await dialogClosed("work-item-dialog");

    // The registration's answer opens the dialog, and the plan is the move of the records.
    await dialogOpen("records-dialog");
    await app.until(`!document.getElementById("records-submit").disabled`, "the plan of the move of the records");
    const button = `#repositories section[data-repository="3"] .repository-check`;
    expect(await value<string>(`document.querySelector('${button}')?.textContent`)).toBe("Records in the earlier form");
    expect(await text("records-move")).toContain("The work records of this repository stand in `seal/`, in the earlier form of the records");
    expect(await text("records-commit")).toBe("This makes one commit on `main`: `chore: move the work records and the pull request check to AICD's forms`. Nothing is pushed.");
    expect(await value<string[]>(`[...document.querySelectorAll("#records-files .says")].map((says) => says.textContent)`)).toEqual([
      "`seal/README.md` moves to `agentory/README.md`, rewritten in AICD's forms.",
      "`seal/config.json` moves to `agentory/config.json` as it stands.",
      "The commit removes `.github/workflows/owlery-seal.yml`.",
      "The commit writes this file whole.",
    ]);
    expect(await value<string[]>(`[...document.querySelectorAll("#records-files pre")].map((file) => file.textContent)`)).toEqual([workflowText(version)]);
    expect(await value<unknown[]>(`[document.getElementById("records-gate-label").hidden, document.getElementById("records-submit").textContent]`)).toEqual([true, "Move and commit"]);
    expect([git(repository.repo, "rev-parse", "HEAD").trim(), git(repository.repo, "status", "--porcelain=v1", "--untracked-files=all")]).toEqual([before, ""]);

    await app.click("#records-submit");
    await dialogClosed("records-dialog");
    expect(git(repository.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repository.repo, "ls-tree", "-r", "--name-only", "HEAD").trim().split("\n")).toEqual([WORKFLOW, "README.md", "agentory/README.md", "agentory/config.json"]);
    expect(readFileSync(join(repository.repo, "agentory", "README.md"), "utf8")).toBe(`${MARKER}\n`);
    await app.until(`document.querySelector('#repositories section[data-repository="3"]') && !document.querySelector('${button}')`, "the row with no button of the earlier form");
  });

  it("opens the setup when a repository whose commit holds no place for records and Owlery's workflow pinned at 0.10.1 is registered, says the move of that workflow with the sentence of the root's first line beside the setup's files and field, and Set up and commit makes the one commit of the three files (S3 of #1480)", async () => {
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    const repository = temporaryRepository("older");
    older = repository;
    writeFileSync(join(repository.repo, "package.json"), '{ "scripts": { "check": "tsc" } }\n');
    mkdirSync(join(repository.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repository.repo, WORKFLOW), workflowText("0.10.1"));
    git(repository.repo, "add", "package.json", ".github");
    git(repository.repo, "commit", "--quiet", "-m", "chore: the pull request check of Owlery 0.10.1");
    const before = git(repository.repo, "rev-parse", "HEAD").trim();

    await app.click("#new-work-item");
    await dialogOpen("work-item-dialog");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(repository.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await dialogClosed("work-item-dialog");

    // The registration's answer opens the dialog, since the repository holds no root, and the plan of the setup that moves the workflow arrives.
    await dialogOpen("records-dialog");
    await app.until(`!document.getElementById("records-submit").disabled && document.getElementById("records-move").textContent !== ""`, "the plan of the setup that moves the workflow");
    expect(await text("records-move")).toBe(`\`${WORKFLOW}\` fetches the pull request check of Owlery 0.10.1, older than this app. The commit moves it to Owlery ${version}.${noRoot("0.10.1")}`);
    expect(await text("records-commit")).toBe(`This makes one commit on \`main\`: \`${SUBJECT}\`. Nothing is pushed.`);
    expect(await value<unknown[]>(`[[...document.querySelectorAll("#records-files .path")].map((path) => path.textContent), [...document.querySelectorAll("#records-files pre")].map((file) => file.textContent.split("\\n")[0]), [...document.querySelectorAll("#records-files .says")].map((says) => says.textContent)]`)).toEqual([
      ["agentory/README.md", "agentory/config.json", WORKFLOW],
      ["# What AICD keeps in agentory/", "{", workflowText(version).split("\n")[0]],
      [`The commit writes this text over the committed \`${WORKFLOW}\`, whole.`],
    ]);
    expect(await value<unknown[]>(`[document.getElementById("records-gate-label").hidden, document.getElementById("records-gate").value, document.getElementById("records-unread").hidden, document.getElementById("records-unread-says").textContent.startsWith("Owlery read the round records"), document.getElementById("records-submit").textContent]`)).toEqual([false, "npm run check", false, true, "Set up and commit"]);
    // Nothing is written until the person confirms.
    expect([git(repository.repo, "rev-parse", "HEAD").trim(), git(repository.repo, "status", "--porcelain=v1", "--untracked-files=all")]).toEqual([before, ""]);

    await app.click("#records-submit");
    await dialogClosed("records-dialog");
    expect(git(repository.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repository.repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect([readFileSync(join(repository.repo, WORKFLOW), "utf8"), readFileSync(join(repository.repo, "agentory", "README.md"), "utf8").split("\n")[0], git(repository.repo, "status", "--porcelain=v1", "--untracked-files=all")]).toEqual([workflowText(version), "# What AICD keeps in agentory/", ""]);
  });
});
