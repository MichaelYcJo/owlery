// layer: app
// The dialog of a repository's shared workflows in the built app, on the
// real path of #351's *Done when* lines but for a source on GitHub. It
// starts the app once, in the background, on a temporary repository that
// holds a records place, registers it through the form, and makes a second
// temporary repository the source, read at its `file://` address. Through
// Electron's debugging port it lists the source, whose workflow names a
// module of the source, adopts both as one commit the person reads first,
// and has the built chain command, run by the launcher the daemon writes,
// hand a stage of the copied workflow. It then commits to the source a
// change of the module's document, which the dialog shows as a newer
// version and the update commits once a refusal of a commit whose source
// moved after its plan was read has the dialog plan again, and a change of
// another path, which it shows as none. Last it reads the address the repository's own files are
// adopted by, from a remote `origin` on GitHub over ssh. Each commit lands
// in its temporary repository alone, and nothing reaches a network.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { subjectOf } from "../src/daemon/adoption";
import { CHANGED_SAYS } from "../src/daemon/daemon-adoptions";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { BUNDLE } from "./chain-command-run";
import { git, temporaryRepository } from "./repositories";

const W = "agentory/workflows/w.json";
const W_GUIDE = "agentory/workflows/w/guide.md";
const M = "agentory/inspectors/m.json";
const M_GUIDE = "agentory/inspectors/m/guide.md";

/** The words of the view as the window shows them: each run between backticks is drawn as code, with no backtick shown (docs/design.md, *A row of a list of records*). */
const said = (words: string): string => words.replaceAll("`", "");

/** Writes each file under the folder and commits them all, and gives the commit. */
function commit(folder: string, files: Record<string, string>, subject: string): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

describe("the dialog of a repository's shared workflows in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let source: ReturnType<typeof temporaryRepository>;
  let address: string;
  let first: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const dialogOpen = (id: string): Promise<void> => app.until(`document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id}`);
  const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);
  const status = (): string => git(made.repo, "status", "--porcelain=v1", "--untracked-files=all");
  /** Each entry of a list of the dialog: its title, its lines, its sentence and its button's words. */
  const entries = (list: string): Promise<{ title: string; lines: string[]; says: string | null; offer: string | null }[]> =>
    value(`[...document.querySelectorAll("#${list} li")].map((item) => ({ title: item.querySelector(".name").textContent, lines: [...item.querySelectorAll(".detail")].map((line) => line.textContent), says: item.querySelector(".why")?.textContent ?? null, offer: item.querySelector("button.offer")?.textContent ?? null }))`);
  /** Presses the button of the entry of that title in a list of the dialog. */
  const offer = (list: string, title: string): Promise<void> => value(`[...document.querySelectorAll("#${list} li")].find((item) => item.querySelector(".name").textContent === ${JSON.stringify(title)}).querySelector("button.offer").click()`);
  /** The forms of docs/design.md in the dialog's lists (acceptance row 15), in Night watch's dark appearance, where a row's rule is `none`: each button of an entry and "List" drawn as the dialog's "Close" is, which is a button that is not the main one, each entry a row with the theme's `--line-edge` and no rule of its own, and each run of its words between backticks in the fixed-width face with no backtick shown. */
  const shapedAsDesigned = async (): Promise<void> => {
    const shape = await value<{ buttons: [string, string][]; rows: [string, string, string][]; lines: string[]; code: string[]; codeFonts: string[]; ink: string; lineEdge: string }>(`(() => {
      const style = (element) => getComputedStyle(element);
      const quiet = style(document.getElementById("adoptions-close"));
      const same = (button) => [style(button).backgroundColor === quiet.backgroundColor && style(button).boxShadow === quiet.boxShadow ? "quiet" : "other", button.textContent];
      const buttons = [document.getElementById("adoptions-list"), ...document.querySelectorAll("#adoptions-listed button.offer")].map(same);
      const rows = [...document.querySelectorAll("#adoptions-listed li")].map((item) => [style(item).boxShadow, style(item).borderBottomWidth, style(item).borderBottomStyle]);
      const lines = [...document.querySelectorAll("#adoptions-listed .detail")].map((line) => style(line).display);
      const codes = [...document.querySelectorAll("#adoptions-dialog code")];
      return { buttons, rows, lines, code: codes.map((code) => code.textContent), codeFonts: [...new Set(codes.map((code) => style(code).fontFamily))], ink: style(document.querySelector("#adoptions-listed .detail")).fontFamily, lineEdge: style(document.documentElement).getPropertyValue("--line-edge").trim() };
    })()`);
    expect(shape.buttons).toEqual([["quiet", "List"], ["quiet", "Adopt…"], ["quiet", "Adopt…"]]);
    expect(shape.lineEdge).toBe("none");
    // A line of what a workflow holds is one line of text with its code inside it, and is not the page's column of a work item's detail.
    expect(new Set(shape.lines)).toEqual(new Set(["block"]));
    for (const row of shape.rows) expect(row).toEqual(["none", "0px", "none"]);
    expect(shape.code).toEqual(expect.arrayContaining(["w", "m", "agents/proofer.md", "agentory/inspectors/m/guide.md"]));
    expect(shape.code.some((code) => code.includes("`"))).toBe(false);
    expect(shape.codeFonts.length).toBe(1);
    expect(shape.codeFonts[0]).not.toBe(shape.ink);
  };
  /** The same in the plan: its words between backticks and each path in the face its lines are in, each path read whole. */
  const planShapedAsDesigned = async (): Promise<void> => {
    const fonts = await value<{ pre: string; code: string[]; path: string[]; wrapped: string[]; headCode: string[] }>(`(() => {
      const font = (element) => getComputedStyle(element).fontFamily;
      return { pre: font(document.querySelector("#adoptions-plan-files pre")), code: [...document.querySelectorAll("#adoptions-plan code")].map(font), path: [...document.querySelectorAll("#adoptions-plan-files .path")].map(font), wrapped: [...document.querySelectorAll("#adoptions-plan-files .path")].map((path) => getComputedStyle(path).whiteSpace), headCode: [...document.querySelectorAll("#adoptions-plan-head code")].map((code) => code.textContent) };
    })()`);
    expect(fonts.headCode).toEqual(["w"]);
    expect(fonts.code.length).toBeGreaterThan(1);
    for (const font of [...fonts.code, ...fonts.path]) expect(font).toBe(fonts.pre);
    // A path is read whole, wrapped where it does not fit, and not cut with an ellipsis as the paths of the window's other lists are.
    expect(fonts.wrapped).toEqual(Array(4).fill("normal"));
  };
  /** Opens the dialog from the repository's menu, and waits until it has read each copy's source. */
  const openDialog = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Shared workflows…").click()`);
    await dialogOpen("adoptions-dialog");
    await app.until(`!document.getElementById("adoptions-own-address").hidden`, "the dialog's answer about the repository");
  };
  /** Runs the built chain command in the repository, as a pane's session runs it through the launcher the daemon wrote, and gives what it printed. */
  const chain = (...args: string[]): { code: number | null; out: string; err: string } => {
    const launcher = join(app.userData, "run", "owl-chain");
    const run = spawnSync(launcher, args, { cwd: made.repo, encoding: "utf8", env: { PATH: process.env.PATH, HOME: made.base, OWLERY_CHAIN: launcher, OWLERY_BASE: "main" } });
    return { code: run.status, out: run.stdout, err: run.stderr };
  };

  beforeAll(async () => {
    made = temporaryRepository();
    commit(made.repo, { "agentory/README.md": `${MARKER}\n`, "agentory/config.json": `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`, ".github/workflows/owlery-inspection.yml": "name: inspection\n" }, "chore: the records place and the check");
    source = temporaryRepository("flows");
    // The Owl Chain's workflow as the workflow `w`, which names the source's module `m` and hands its round a guide of its own folder on sonnet.
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, Record<string, unknown>> };
    const workflow = { ...owlChain, workflow: "w", inspector: "m", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model: "sonnet", documents: ["skills/code-review/SKILL.md", "./guide.md"] } } };
    const module = { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["./guide.md"], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md" };
    first = commit(source.repo, { [W]: `${JSON.stringify(workflow, null, 2)}\n`, [W_GUIDE]: "# The guide of w\n", [M]: `${JSON.stringify(module, null, 2)}\n`, [M_GUIDE]: "# The guide of m\n", "README.md": "Shared flows.\n" }, "feat: share the workflow w and the module m");
    address = `file://${source.repo}`;
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    // The repository holds the records place and the check, so its registration opens no dialog.
    await app.click("#new-work-item");
    await dialogOpen("work-item-dialog");
    await app.click("#work-item-register-only");
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(made.repo)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#work-item-create");
    await dialogClosed("work-item-dialog");
    await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
    source?.remove();
  }, STOP_MS);

  it("lists the source given by its file address with each workflow and module and what the loaders read, adopts the workflow with its module as one commit the person reads first, whose copies name the address and the commit read, and the built chain command hands a stage from the copy where the work item's Workflow row names it (rows 1, 4, 5 and 7)", async () => {
    await openDialog();
    expect(await text("adoptions-head")).toBe("Shared workflows: project");
    expect(await text("adoptions-copies-says")).toBe("This repository holds no copy of a shared workflow or inspector module.");
    expect(await text("adoptions-own-says")).toBe("This repository holds no workflow or inspector module of its own.");

    await value(`(() => { const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(address)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    // The window sends each message through the socket's `send`: note the types it sends, from the press of "List" on.
    await value(`(() => { window.__sentTypes = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { window.__sentTypes.push(JSON.parse(data).type); return send.call(this, data); }; })()`);
    // Return in the field of an address lists the source, as the press of "List" does.
    await value(`document.getElementById("adoptions-address").focus()`);
    await app.key("#adoptions-address", KEYS.Enter);
    await app.until(`document.querySelectorAll("#adoptions-listed li").length === 2`, "the source's listing");
    // The window sends its count of who uses a source as it takes the listing, so it has sent it by now where it sends it at all: a source at a `file://` address is asked nothing of GitHub.
    expect(await value<string[]>(`window.__sentTypes`)).toEqual(["listSource"]);
    // A source at a `file://` address is counted on no host, so the dialog asks GitHub nothing of it and says so.
    expect(await text("adoptions-read")).toBe(said(`Read \`${address}\` at \`${first}\`. Who uses a source is counted on GitHub alone.`));
    const listed = await entries("adoptions-listed");
    expect(listed.map(({ title, says, offer: button }) => [title, says, button])).toEqual([
      ["Workflow w", null, "Adopt…"],
      ["Inspector module m", null, "Adopt…"],
    ]);
    expect(listed[0]?.lines).toContain("Inspector module: m");
    expect(listed[0]?.lines.find((line) => line.startsWith("round: proofer,"))).toBe("round: proofer, agent agents/proofer.md, on sonnet, documents skills/code-review/SKILL.md, agentory/workflows/w/guide.md");
    expect(listed[0]?.lines.at(-1)).toBe("Adopted with its inspector module m, from the same commit.");
    expect(listed[1]?.lines).toEqual(["Checks: broad gate", "Stage: on sonnet, documents agentory/inspectors/m/guide.md", "Record template: templates/records/sdd-inspection.md"]);
    await shapedAsDesigned();

    const before = git(made.repo, "rev-parse", "HEAD").trim();
    await offer("adoptions-listed", "Workflow w");
    await app.until(`!document.getElementById("adoptions-submit").disabled`, "the plan of the adoption");
    // Return in the field of words asks no search, and a submit of the form lists no source, while the plan stands in place of the four parts.
    await value(`(() => { document.getElementById("adoptions-words").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); document.getElementById("adoptions-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); })()`);
    expect(await value<string[]>(`window.__sentTypes`)).toEqual(["listSource", "planAdoption"]);
    const subject = subjectOf("adopt", "workflow", "w", "m", address);
    expect(await text("adoptions-plan-head")).toBe("Adopt the workflow w");
    expect(await text("adoptions-plan-source")).toBe(said(`From \`${address}\` at \`${first}\`.`));
    expect(await text("adoptions-plan-commit")).toBe(said(`This makes one commit on \`main\`: \`${subject}\`. It runs the repository's hooks, and nothing is pushed.`));
    await planShapedAsDesigned();
    expect(await value<string[]>(`[...document.querySelectorAll("#adoptions-plan-files .path")].map((path) => path.textContent)`)).toEqual([M, M_GUIDE, W, W_GUIDE]);
    expect(await value<string[]>(`[...document.querySelectorAll("#adoptions-plan-files .says")].map((says) => says.textContent)`)).toEqual(Array(4).fill("The commit adds this file."));
    expect(await value<string>(`document.querySelectorAll("#adoptions-plan-files pre")[1].textContent`)).toBe("+ # The guide of m\n");
    expect(await value<string[]>(`[document.getElementById("adoptions-back").textContent, document.getElementById("adoptions-submit").textContent]`)).toEqual(["Back", "Adopt and commit"]);
    // Nothing is written until the person confirms.
    expect([git(made.repo, "rev-parse", "HEAD").trim(), status()]).toEqual([before, ""]);

    await app.click("#adoptions-submit");
    await dialogClosed("adoptions-dialog");
    expect(git(made.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(made.repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([subject, M, M_GUIDE, W, W_GUIDE]);
    for (const path of [W, M]) expect((JSON.parse(git(made.repo, "show", `HEAD:${path}`)) as { source: unknown }).source).toEqual({ repository: address, commit: first });
    expect([git(made.repo, "show", `HEAD:${W_GUIDE}`), status()]).toEqual(["# The guide of w\n", ""]);

    // A work item on a branch of its own names the copy in its routing's row `Workflow`, and the built chain command hands its round from the copy.
    git(made.repo, "checkout", "--quiet", "-b", "feat/greet");
    commit(made.repo, { "feature.txt": "A greeting\n" }, "feat: greet");
    expect(chain("start")).toMatchObject({ code: 0 });
    const routing = git(made.repo, "ls-files", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
    commit(made.repo, { [routing]: readFileSync(join(made.repo, routing), "utf8").replace("| Branch |", "| Workflow | w |\n| Branch |") }, "docs: run the adopted workflow");
    const owed = chain("owed");
    expect([owed.code, owed.err]).toEqual([0, ""]);
    const round = JSON.parse(owed.out.split("\n")[0] ?? "") as { step: string; model: string; from: string; rules: string };
    expect(round).toMatchObject({ step: "round", model: "sonnet", from: "workflow" });
    expect(readFileSync(round.rules, "utf8")).toContain(`- \`${W_GUIDE}\`, the repository's own, as the work item's commit holds it\n`);
    expect(readFileSync(round.rules, "utf8").endsWith(`===== ${W_GUIDE} =====\n\n# The guide of w\n`)).toBe(true);
    git(made.repo, "checkout", "--quiet", "main");
  });

  it("shows a newer version of the module once the source commits a change of its document, updates the copy as a commit that shows each line it removes and adds, refuses that commit and plans again where the source moved after the plan was read, and shows no newer version once the source changes another path (rows 7, 9 and 10)", async () => {
    const newer = commit(source.repo, { [M_GUIDE]: "# The guide of m\nRead every line.\n" }, "docs: a longer guide of m");
    await openDialog();
    const copies = await entries("adoptions-copies-list");
    expect(copies.map(({ title, lines, says, offer: button }) => [title, lines, says, button]).sort()).toEqual([
      ["Inspector module m", [said(`From \`${address}\` at \`${first}\``)], said(`A newer version at \`${newer}\`.`), "Update…"],
      ["Workflow w", [said(`From \`${address}\` at \`${first}\``)], "No newer version.", null],
    ]);

    // The keyboard stays on the module's "Update…" as the listing of a source draws the lists anew (#1855).
    const update = `[...document.querySelectorAll("#adoptions-copies-list li")].find((item) => item.querySelector(".name").textContent === "Inspector module m").querySelector("button.offer")`;
    await value(`(() => { window.__held = ${update}; window.__held.focus(); const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(address)}; field.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("adoptions-list").click(); })()`);
    await app.until(`document.querySelectorAll("#adoptions-listed li").length === 2`, "the source's listing beside the copies");
    expect(await value(`[window.__held.isConnected, document.activeElement === ${update}]`)).toEqual([false, true]);

    const before = git(made.repo, "rev-parse", "HEAD").trim();
    await offer("adoptions-copies-list", "Inspector module m");
    await app.until(`!document.getElementById("adoptions-submit").disabled`, "the plan of the update");
    expect(await text("adoptions-plan-head")).toBe("Update the inspector module m");
    expect(await text("adoptions-plan-commit")).toBe(said(`This makes one commit on \`main\`: \`${subjectOf("update", "inspector", "m", null, address)}\`. It runs the repository's hooks, and nothing is pushed.`));
    expect(await value<string[]>(`[...document.querySelectorAll("#adoptions-plan-files .path")].map((path) => path.textContent)`)).toEqual([M, M_GUIDE]);
    expect(await value<string>(`document.querySelectorAll("#adoptions-plan-files pre")[1].textContent`)).toBe("  # The guide of m\n+ Read every line.\n");
    // The module's file changes at its source's commit alone.
    const changed = await value<string[]>(`[...document.querySelectorAll("#adoptions-plan-files pre")[0].querySelectorAll(".added, .removed")].map((line) => line.textContent)`);
    expect(changed).toEqual([`-     "commit": "${first}"\n`, `+     "commit": "${newer}"\n`]);
    expect([git(made.repo, "rev-parse", "HEAD").trim(), status()]).toEqual([before, ""]);

    // A commit to the source after the plan was read refuses the commit with its sentence, writes nothing, and the dialog plans again at the source's new head.
    const moved = commit(source.repo, { "README.md": "Shared flows, moved on.\n" }, "docs: the README moves on");
    await app.click("#adoptions-submit");
    await app.until(`document.getElementById("adoptions-error").textContent === ${JSON.stringify(CHANGED_SAYS)} && document.getElementById("adoptions-plan-source").textContent === ${JSON.stringify(said(`From \`${address}\` at \`${moved}\`.`))} && !document.getElementById("adoptions-submit").disabled`, "the refusal, and the plan read again");
    expect([git(made.repo, "rev-parse", "HEAD").trim(), status()]).toEqual([before, ""]);

    // A refusal of the commit draws the path it names as code, as the plan draws one: here the working tree changed a path the plan writes after the plan was read.
    writeFileSync(join(made.repo, M_GUIDE), "an edit of my own\n");
    await app.click("#adoptions-submit");
    const differs = `This checkout does not hold \`${M_GUIDE}\` as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.`;
    await app.until(`document.getElementById("adoptions-error").textContent === ${JSON.stringify(said(differs))} && document.querySelector("#adoptions-error code")?.textContent === ${JSON.stringify(M_GUIDE)}`, "the refusal of the commit, with its path as code");
    git(made.repo, "checkout", "--quiet", "--", M_GUIDE);
    await app.click("#adoptions-back");
    await offer("adoptions-copies-list", "Inspector module m");
    await app.until(`!document.getElementById("adoptions-submit").disabled`, "the plan of the update, read again");

    await app.click("#adoptions-submit");
    await dialogClosed("adoptions-dialog");
    expect(git(made.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(made.repo, "show", `HEAD:${M_GUIDE}`)).toBe("# The guide of m\nRead every line.\n");
    expect((JSON.parse(git(made.repo, "show", `HEAD:${M}`)) as { source: unknown }).source).toEqual({ repository: address, commit: moved });

    commit(source.repo, { "README.md": "Shared flows, read by git.\n" }, "docs: the README");
    await openDialog();
    expect((await entries("adoptions-copies-list")).map(({ says, offer: button }) => [says, button])).toEqual([
      ["No newer version.", null],
      ["No newer version.", null],
    ]);
    await app.click("#adoptions-close");
    await dialogClosed("adoptions-dialog");
  });

  it("lists the repository's own files under the address another person adopts them by, read from a remote origin on GitHub over ssh (row 11)", async () => {
    git(made.repo, "remote", "add", "origin", "git@github.com:octo-team/project.git");
    try {
      await openDialog();
      expect(await text("adoptions-own-address")).toBe("Another person adopts these from https://github.com/octo-team/project, once this repository is pushed where they can read it. Owlery pushes nothing.");
      await app.click("#adoptions-close");
      await dialogClosed("adoptions-dialog");
    } finally {
      git(made.repo, "remote", "remove", "origin");
    }
  });
});
