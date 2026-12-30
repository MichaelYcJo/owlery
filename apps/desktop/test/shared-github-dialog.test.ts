// layer: app
// The dialog of a repository's shared workflows in the built app, on the real
// path of #793's *Done when* lines but for GitHub itself. It starts the app
// once, in the background, on a temporary repository that holds a records
// place whose `Accepted inspectors` names `owl-chain` alone, an inspector
// module of its own, and a remote `origin` at a GitHub address, and makes a
// second temporary repository the source. The login shell is a stand-in whose
// `PATH` names a stand-in for `gh` first (`./github-stand-in.ts`), which
// answers each call with a text shaped as the frame's probes printed and
// notes it. The app's git maps the source's GitHub address to its temporary
// folder through `url.<base>.insteadOf`, so the person's git reads the source
// at that address from the folder, and takes no transport but a file's, so no
// git and no `gh` reaches a network or a person's login. Through Electron's
// debugging port the case reads the mark as absent and sets it once at two
// presses of the confirmation, searches GitHub while an earlier search waits
// on `gh` and lets the earlier one's refusal go, lists the result at its
// address, reads the count of each file with the repository that holds the
// copy and the note of the module the list leaves out, lists it again within
// the minute from the count the daemon kept, and adopts the module as one
// commit.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
import { MARKER } from "../src/shared/protocol-repository";
import { clockAt } from "../src/renderer/view/adoptions";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { until } from "./waits";
import { KEYS } from "./built-app-presses";
import { BUNDLE } from "./chain-command-run";
import { githubStandIn } from "./github-stand-in";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const SOURCE = "https://github.com/flows-owner/flows";
const ORIGIN = "case-owner/project";
const G = "agentory/workflows/g.json";
const GM = "agentory/inspectors/gm.json";
const GM_GUIDE = "agentory/inspectors/gm/guide.md";

/** An inspector module named `name` whose stage reads a guide of its own folder. */
const moduleText = (name: string): string => `${JSON.stringify({ inspector: name, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["./guide.md"], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md" }, null, 2)}\n`;

/** The words of the view as the window shows them: each run between backticks is drawn as code, with no backtick shown. */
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

/** What `gh search repos` prints for the case's words: the source, as the frame's probe printed a repository. */
const FOUND = JSON.stringify([{ fullName: "flows-owner/flows", description: "Review workflows for small teams", stargazersCount: 4, pushedAt: "2026-12-04T10:00:00Z", isArchived: false }]);

/** One hit of `gh search code` whose copy of `path` in `repository` names the source, as the frame's probe printed one. */
const hit = (path: string, repository: string) => ({ path, repository: { nameWithOwner: repository }, textMatches: [{ fragment: `  "source": {\n    "repository": "${SOURCE}",`, matches: [{ text: "github" }] }] });

describe("the dialog's search of GitHub, its count and its mark in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let source: ReturnType<typeof temporaryRepository>;
  let gh: ReturnType<typeof githubStandIn>;
  let first: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const dialogOpen = (id: string): Promise<void> => app.until(`document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id}`);
  const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);
  /** Each entry of a list of the dialog: its title, its lines, the sentence of a count that failed, and its button's words. */
  const entries = (list: string): Promise<{ title: string; lines: string[]; failed: string | null; offer: string | null }[]> =>
    value(`[...document.querySelectorAll("#${list} li")].map((item) => ({ title: item.querySelector(".name").textContent, lines: [...item.querySelectorAll(".detail")].map((line) => line.textContent), failed: item.querySelector(".failed")?.textContent ?? null, offer: item.querySelector("button.offer")?.textContent ?? null }))`);
  /** Presses the button of the entry of that title in a list of the dialog. */
  const offer = (list: string, title: string): Promise<void> => value(`[...document.querySelectorAll("#${list} li")].find((item) => item.querySelector(".name").textContent === ${JSON.stringify(title)}).querySelector("button.offer").click()`);
  /** The calls of `gh` the stand-in noted, each as its arguments joined by spaces, but the daemon's read of each repository's draft releases, the one call of `DRAFTS_ARGS`, which the built app's daemon makes and no case of the dialog asks about. */
  const calls = (): string[] => gh.calls().filter((call) => call !== DRAFTS_ARGS.join(" "));

  beforeAll(async () => {
    made = temporaryRepository();
    commit(
      made.repo,
      {
        "agentory/README.md": `${MARKER}\n`,
        "agentory/config.json": `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Accepted inspectors": ["owl-chain"] }, null, 2)}\n`,
        ".github/workflows/owlery-inspection.yml": "name: inspection\n",
        "agentory/inspectors/own-check.json": moduleText("own-check"),
        "agentory/inspectors/own-check/guide.md": "# Our own check\n",
      },
      "chore: the records place, the check and a module of our own",
    );
    git(made.repo, "remote", "add", "origin", `https://github.com/${ORIGIN}`);
    source = temporaryRepository("flows");
    // The source's workflow `g` is the Owl Chain's, ended by the source's own module `gm`.
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
    first = commit(source.repo, { [G]: `${JSON.stringify({ ...owlChain, workflow: "g", inspector: "gm" }, null, 2)}\n`, [GM]: moduleText("gm"), [GM_GUIDE]: "# The guide of gm\n" }, "feat: share the workflow g and the module gm");
    gh = githubStandIn(made.base, made.repo);
    gh.answer("repo view", { out: JSON.stringify({ repositoryTopics: null }) });
    gh.answer("search repos", { out: FOUND });
    // Two hits name the source: a copy of `g` in another repository, which counts, and the source's own file, which does not.
    gh.answer("search code", { out: JSON.stringify([hit(G, "user-one/app"), hit(G, "flows-owner/flows")]) });
    // The login shell answers the daemon's lookup of its PATH with the stand-in's folder first, and a pane it would start ends at once.
    const shell = standIn(join(made.base, "shell"), `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; fi\nexit 0`);
    app = await BuiltApp.start(
      {
        SHELL: shell,
        OWLERY_WORKTREES: made.root,
        // The app's git reads the source's GitHub address from its folder, and takes no transport but a file's, so no git reaches GitHub. Every other address stands as written, since `git remote get-url` gives an address the mapping rewrote, and the repository's own `origin` is read as its GitHub address.
        GIT_CONFIG_COUNT: "1",
        GIT_CONFIG_KEY_0: `url.file://${source.repo}.insteadOf`,
        GIT_CONFIG_VALUE_0: SOURCE,
        GIT_ALLOW_PROTOCOL: "file",
      },
      // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
      { gh: gh.gh[0] },
    );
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

  it("reads the mark as absent and sets it once at the confirmed press alone, finds the source by the person's words in place of a search still under way, lists it at its GitHub address through the person's git, counts each file's copies with the repository that holds one, notes the module the list leaves out, answers a second listing within the minute from the kept count, and adopts the module as one commit (acceptance rows 1, 4, 5, 6, 7, 9 and 12)", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Shared workflows…").click()`);
    await dialogOpen("adoptions-dialog");

    // The opening reads the mark of the repository's GitHub address, and calls nothing else of GitHub.
    await app.until(`!document.getElementById("adoptions-mark-offer").hidden`, "the offer of the mark");
    expect(await text("adoptions-mark-says")).toBe(`${ORIGIN} does not carry the topic owlery-workflow, so GitHub's search does not find it.`);
    expect(await text("adoptions-mark-offer")).toBe("Mark for search…");
    expect(calls()).toEqual([`repo view ${ORIGIN} --json repositoryTopics`]);

    // The press shows what the setting does and sets nothing; the confirmed press sets the topic and reads the mark again.
    await app.click("#adoptions-mark-offer");
    await app.until(`!document.getElementById("adoptions-mark-confirm").hidden`, "the confirmation of the mark");
    expect(await text("adoptions-mark-confirm-says")).toBe(`Owlery adds the topic owlery-workflow to ${ORIGIN} on GitHub, with your gh. Each person who can read ${ORIGIN} then finds it when they press "Search GitHub". Nothing is set until you press "Add the topic".`);
    // "Add the topic" waits for the press: it is on, so no setting was sent.
    expect(await value<boolean>(`document.getElementById("adoptions-mark-submit").disabled`)).toBe(false);
    expect(calls()).toEqual([`repo view ${ORIGIN} --json repositoryTopics`]);
    gh.answer("repo view", { out: JSON.stringify({ repositoryTopics: [{ name: "owlery-workflow" }] }) });
    // Two presses set one topic: the first turns "Add the topic" off until the setting's answer comes (row 9).
    await value(`(() => { const submit = document.getElementById("adoptions-mark-submit"); submit.click(); submit.click(); })()`);
    await app.until(`document.getElementById("adoptions-mark-says").textContent.startsWith("GitHub's search finds this repository")`, "the mark read again after its setting");
    expect(await text("adoptions-mark-says")).toBe(`GitHub's search finds this repository: ${ORIGIN} carries the topic owlery-workflow.`);
    expect(await value<boolean>(`document.getElementById("adoptions-mark-offer").hidden && document.getElementById("adoptions-mark-confirm").hidden`)).toBe(true);
    expect(calls().slice(1)).toEqual([`repo edit ${ORIGIN} --add-topic owlery-workflow`, `repo view ${ORIGIN} --json repositoryTopics`]);

    // A first search GitHub has not answered: the stand-in holds its call until a signal ends it.
    const type = (words: string): Promise<unknown> => value(`(() => { const field = document.getElementById("adoptions-words"); field.value = ${JSON.stringify(words)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    gh.answer("search repos", { hold: true });
    await type("flows");
    await app.click("#adoptions-search");
    await until(() => (gh.held().length > 0 ? true : undefined), "the first search held by the stand-in for gh", { fails: () => "the first search never reached gh" });
    expect(await text("adoptions-search-says")).toBe("Searching GitHub…");

    // Return in the field of words searches while the first runs, with "Source address" empty and "List" off, and finds the source by the words typed, and replaces the first (row 9).
    gh.answer("search repos", { out: FOUND });
    await type("review");
    await value(`(() => { window.__taken = []; document.addEventListener("keydown", (event) => window.__taken.push(event.defaultPrevented)); document.getElementById("adoptions-words").focus(); })()`);
    expect(await value<boolean>(`document.getElementById("adoptions-list").disabled`)).toBe(true);
    await app.key("#adoptions-words", KEYS.Enter);
    await app.until(`document.querySelectorAll("#adoptions-found li").length === 1`, "the result of the search");
    expect(await text("adoptions-search-says")).toBe(`GitHub's search finds 1 repository that carries the topic owlery-workflow and matches "review", the last pushed first.`);
    expect(await entries("adoptions-found")).toEqual([{ title: "flows-owner/flows", lines: ["Review workflows for small teams", "4 stars. Last pushed 2026-12-04."], failed: null, offer: "List" }]);
    const searched = (words: string): string => `search repos --topic owlery-workflow --sort updated --order desc --limit 32 --json fullName,description,stargazersCount,pushedAt,isArchived -- ${words}`;
    expect(calls().filter((call) => call.startsWith("search repos"))).toEqual([searched("flows"), searched("review")]);
    // The Return took the key from the field, so the form's submit never lists a source on it.
    expect(await value<boolean[]>(`window.__taken`)).toEqual([true]);
    // The Return that ends an input method's composition is the input method's, and so is every key but Return: each searches nothing and is not taken from the field.
    expect(await value<boolean[][]>(`[{ key: "Enter", isComposing: true }, { key: "a", isComposing: false }].map((init) => { const field = document.getElementById("adoptions-words"); const event = new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true }); field.dispatchEvent(event); return [document.getElementById("adoptions-search-says").textContent === "Searching GitHub…", event.defaultPrevented]; })`)).toEqual([[false, false], [false, false]]);

    // The first search then ends with no answer: the daemon refuses it, and the dialog lets that refusal go and keeps the later answer. The window's status line says it, as it says every refusal no part of the window takes.
    for (const held of gh.held()) process.kill(held, "SIGTERM");
    await app.until(`document.getElementById("status").textContent.includes("the signal SIGTERM ended gh search repos")`, "the refusal of the first search");
    expect(await value<boolean>(`document.getElementById("adoptions-search-refused").hidden`)).toBe(true);
    expect([await text("adoptions-search-says"), (await entries("adoptions-found")).length]).toEqual([`GitHub's search finds 1 repository that carries the topic owlery-workflow and matches "review", the last pushed first.`, 1]);

    // The result's List lists the source at its GitHub address through the person's git, and the count names who holds a copy.
    const asked = Date.now();
    await offer("adoptions-found", "flows-owner/flows");
    await app.until(`document.querySelectorAll("#adoptions-listed li").length === 2 && [...document.querySelectorAll("#adoptions-listed .detail")].some((line) => line.textContent.includes("on GitHub"))`, "the source's listing with its count");
    const counted = Date.now();
    expect(await value<string>(`document.getElementById("adoptions-address").value`)).toBe(SOURCE);
    expect(await text("adoptions-read")).toBe(`Read ${SOURCE} at ${first}. Its owner on GitHub is flows-owner.`);
    const note = "This repository's Accepted inspectors leaves out the inspector module gm, so a work item whose workflow names it is refused until the list names it too.";
    const listed = await entries("adoptions-listed");
    expect(listed.map(({ title, offer: button }) => [title, button])).toEqual([
      ["Workflow g", "Adopt…"],
      ["Inspector module gm", "Adopt…"],
    ]);
    expect(listed[0]?.lines.slice(-3)).toEqual(["1 copy on GitHub names this source, as GitHub's search of code finds them on the default branches you can read.", "In user-one/app.", note]);
    expect(listed[1]?.lines.slice(-2)).toEqual(["No copy on GitHub names this source, as GitHub's search of code finds them on the default branches you can read.", note]);
    expect(calls().filter((call) => call.startsWith("search code"))).toEqual([`search code --extension json --limit 100 --json path,repository,textMatches -- "${SOURCE}"`]);

    // A second listing within the minute shows the count the daemon kept, with the time GitHub gave it, and calls no gh.
    await app.click("#adoptions-list");
    await app.until(`document.getElementById("adoptions-read").textContent.includes("GitHub counted these copies at")`, "the listing again, with the kept count");
    const clocks = Array.from({ length: Math.floor(counted / 1000) - Math.floor(asked / 1000) + 1 }, (_, second) => clockAt((Math.floor(asked / 1000) + second) * 1000));
    const read = await text("adoptions-read");
    expect(clocks.map((clock) => `Read ${SOURCE} at ${first}. Its owner on GitHub is flows-owner. GitHub counted these copies at ${clock}, and Owlery shows that count again for a minute without asking GitHub.`)).toContain(read);
    expect((await entries("adoptions-listed")).map((entry) => entry.lines.slice(-3))).toEqual(listed.map((entry) => entry.lines.slice(-3)));
    expect(calls().filter((call) => call.startsWith("search code"))).toHaveLength(1);

    // The module is adopted as one commit, whose copy names the source's GitHub address.
    const before = git(made.repo, "rev-parse", "HEAD").trim();
    await offer("adoptions-listed", "Inspector module gm");
    await app.until(`!document.getElementById("adoptions-submit").disabled`, "the plan of the adoption");
    expect(await text("adoptions-plan-source")).toBe(said(`From \`${SOURCE}\` at \`${first}\`.`));
    await app.click("#adoptions-submit");
    await dialogClosed("adoptions-dialog");
    expect(git(made.repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(made.repo, "show", "--name-only", "--format=", "HEAD").trim().split("\n")).toEqual([GM, GM_GUIDE]);
    expect((JSON.parse(git(made.repo, "show", `HEAD:${GM}`)) as { source: unknown }).source).toEqual({ repository: SOURCE, commit: first });
    // No call of gh was other than these: the mark's read and setting, one search and one count.
    expect(calls().filter((call) => !call.startsWith("repo view") && !call.startsWith("repo edit") && !call.startsWith("search repos") && !call.startsWith("search code"))).toEqual([]);
  });
});
