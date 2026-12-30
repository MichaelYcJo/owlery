// layer: app
// The inbox's group of draft releases in the built app (#811, D1 to D3, D5 and
// D7), with the rows of the tags whose run at their push failed (#1260, F1,
// F4, F5 and F7), on the real path but for GitHub itself. The daemon's entry
// turns the reads of the drafts and of the runs at the tags on, and the app
// starts with two repositories in the run folder's `repositories.json`, the
// second hidden from the sidebar, each with a remote at a GitHub address, and
// one work item in the first. The daemon's `gh` is a stand-in that answers
// both reads, each a call of `gh api graphql`, the tags' told apart by its
// query, by the folder it runs in with a file of the case's, and notes its
// calls. The program `OWLERY_OPENER` names notes each address the window
// opens, as the system's browser would open it. A closed release of the first
// repository, 0.7.0, stands in the run folder's `releases.json`, and the
// dialog "Open a release" says of it that its build waits as a draft while
// the drafts read holds the draft of its tag (#1261). A file of the case's
// holds the stand-in's answer to that dialog's read of the milestones, so the
// answer comes while a press on the dialog lasts (#1538). The window keeps its
// notifications in `window.__notifications`, since the app starts in the
// background, and the last case reads there the notice of a draft published
// in the repository a signed Owlery updates from, whose name the stand-in's
// answer gives (#1259).
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RELEASES_FILE } from "../src/daemon/releases";
import { DRAFT_OPENS, FAILED_TAG_OPENS } from "../src/renderer/view/drafts";
import { OFFER_SAYS } from "../src/shared/notices";
import { PUBLISH_OPENS } from "../src/renderer/view/publish-draft";
import { RELEASE_DRAFT_OPENS, RELEASE_DRAFT_SAYS } from "../src/renderer/view/release";
import { MARKER } from "../src/shared/protocol-repository";
import { RELEASES } from "../src/shared/releases";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { draftsText, releaseNode, suiteNode, tagNode, tagsText } from "./github-stand-in";
import { pressRefresh } from "./refresh-press";
import { milestone } from "./release-gh";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const HOUR = 3_600_000;
const ago = (ms: number): string => new Date(Date.now() - ms).toISOString();
/** The address of the page of the draft whose tag is `tag`, in the case's repository `repo`. */
const page = (repo: string, tag: string): string => `https://github.com/case-owner/${repo}/releases/tag/untagged-${tag}`;

describe("the inbox's group of draft releases in the built app", () => {
  let app: BuiltApp;
  let first: ReturnType<typeof temporaryRepository>;
  let second: ReturnType<typeof temporaryRepository>;
  let answers: string;
  let openedFile: string;
  let callsFile: string;

  /** The rows of the group as the window draws them: each row's title, tag, repository and page, with bars between them. */
  const rows = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#inbox-lines .draft")].map((row) => [row.querySelector(".title").textContent, row.querySelector(".tag").textContent, row.querySelector(".repo").textContent, row.dataset.draft].join("|"))`);
  /** The ages the rows say, in the rows' order. */
  const ages = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#inbox-lines .draft .age")].map((age) => age.textContent)`);
  const note = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#inbox-lines .draft-note")].map((sentence) => sentence.textContent)`);
  /** The addresses the opener was handed, in the order it was. */
  const opened = (): string[] => {
    try {
      return readFileSync(openedFile, "utf8").split("\n").filter((line) => line !== "");
    } catch {
      return [];
    }
  };
  /** What the stand-in `gh` answers a read in a repository's folder with, the drafts' read or, after `.tags`, the read of the runs at the tags: or what it answers the dialog's read of the milestones with: the text it prints, and where it fails, its exit code and what it prints on its error stream. The three stand in one file, which takes the earlier one's place whole, so no read finds a part of two answers. */
  const answer = (repo: "project" | "second" | "project.tags" | "second.tags" | "milestones", out: string, failure?: { exit: number; err: string }): void => {
    writeFileSync(join(answers, `${repo}.next`), `${String(failure?.exit ?? 0)}\n${failure?.err ?? ""}\n${out}`);
    renameSync(join(answers, `${repo}.next`), join(answers, repo));
  };
  /** Opens the dialog "Open a release" from the first repository's menu. */
  const openRelease = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
  };
  const refresh = async (): Promise<void> => {
    await pressRefresh(app);
  };

  beforeAll(async () => {
    first = temporaryRepository("project");
    second = temporaryRepository("second");
    for (const [made, name] of [[first, "project"], [second, "second"]] as const) git(made.repo, "remote", "add", "origin", `https://github.com/case-owner/${name}`);
    answers = join(first.base, "answers");
    mkdirSync(answers);
    openedFile = join(first.base, "opened");
    callsFile = join(first.base, "gh-calls");
    // The dialog "Open a release" is offered on a repository that holds a records root.
    mkdirSync(join(first.repo, "agentory"));
    writeFileSync(join(first.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(first.repo, "add", "agentory");
    git(first.repo, "commit", "--quiet", "-m", "chore: the records place");
    // The first repository holds a published release beside its two drafts, the second one draft.
    answer("project", draftsText("ADMIN", [releaseNode("v0.8.0", ago(HOUR), { isDraft: false }), releaseNode("v0.7.0", ago(95 * 60_000), { url: page("project", "v0.7.0") }), releaseNode("v0.6.0", ago(50 * HOUR), { name: "", url: page("project", "v0.6.0") })]));
    answer("second", draftsText("WRITE", [releaseNode("v2.0.0", ago(20 * 60_000), { name: "Second 2.0.0", url: page("second", "v2.0.0") })]));
    // No tag of either repository holds a run that failed, until the case of the failed tags.
    answer("project.tags", tagsText([], []));
    answer("second.tags", tagsText([], []));
    answer("milestones", "[]");
    writeFileSync(join(answers, "issues.out"), JSON.stringify([7, 8, 9].map((number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/case-owner/project/issues/${String(number)}`, labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" }))));
    const gh = standIn(
      join(first.base, "gh"),
      [
        `d='${answers}'`,
        `printf '%s\\n' "$*" >> '${callsFile}'`,
        // An answer is one file, read at one opening: the exit code, a line for the error stream, and the text.
        'given() { { read -r code; IFS= read -r says; printf %s "$says" >&2; cat; } < "$d/$1"; exit "$code"; }',
        'if [ "$1 $2" = "api graphql" ]; then',
        '  k=$(basename "$(pwd -P)")',
        // The read of the runs at the tags is told from the drafts' read by its query's text, which alone reads the tags' refs.
        '  case "$*" in *refPrefix*) k="$k.tags" ;; esac',
        '  given "$k"',
        "fi",
        'case "$*" in',
        // The dialog's read of the milestones waits while the file `hold` stands, and no longer than this stand-in does.
        '  *"/milestones?state=open"*) while [ -e "$d/hold" ] && [ -e "$0" ]; do sleep 0.05; done; given milestones ;;',
        '  "issue list --milestone "*) cat "$d/issues.out" ;;',
        "  *) echo '[]' ;;",
        "esac",
      ].join("\n"),
    );
    const opener = standIn(join(first.base, "opener.sh"), `printf '%s\\n' "$@" >> '${openedFile}'`);
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(first.base, "shell"), "exit 0");
    const worktree = join(first.root, "stored");
    git(first.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", worktree);
    const stored = { id: 1, title: "Stored", branch: "owlery/stored", worktree, createdAt: Date.now() - HOUR, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, chain: { state: "stopped", says: "Stopped.", stages: [], since: Date.now() - 60_000 } };
    const repositories = [
      { id: 1, folder: first.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - HOUR, groups: [], workItems: [stored] },
      { id: 2, folder: second.repo, name: null, icon: null, defaultBase: null, hidden: true, addedAt: Date.now() - HOUR, groups: [], workItems: [] },
    ];
    // A closed release of the first repository, whose tag the first draft names, and whose close no read moves.
    const closed = { id: 1, repositoryId: 1, version: "0.7.0", branch: "release/v0.7.0", remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7], versionMove: 7, order: "", answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: 0 }, releaseMerge: { by: "person", words: "I merge it into main and tag it", at: 0 } }, request: null, state: "closed", stopped: null, openedAt: 0, close: { pullRequest: { number: 70, url: "https://github.com/case-owner/project/pull/70" }, mergeCommit: "4b825dc642cb6eb9a060e54bf8d69288fbee4904", tagged: true, says: null, readAt: 0 } };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: first.root, OWLERY_OPENER: opener },
      {
        gh,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 3, nextGroupId: 1, repositories }));
          writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [closed] }), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    first?.remove();
    second?.remove();
  }, STOP_MS);

  it("draws, after the groups of the states, a group whose head counts the drafts of every repository, the hidden one among them, with a row for each, the newest first, naming its title or its tag, its tag, its repository and its age", async () => {
    await app.until(`document.querySelectorAll("#inbox-lines .draft").length === 3`, "the inbox's group of three drafts");
    expect(await rows()).toEqual([`Second 2.0.0|v2.0.0|second|${page("second", "v2.0.0")}`, `Owlery v0.7.0|v0.7.0|project|${page("project", "v0.7.0")}`, `v0.6.0|v0.6.0|project|${page("project", "v0.6.0")}`]);
    const [newest, middle, oldest] = await ages();
    expect(newest).toMatch(/^\d+ min$/u);
    expect(middle).toMatch(/^1 h \d+ min$/u);
    expect(oldest).toBe("2 days");
    // The head is the last of the inbox's heads, after the state's group of the stored work item, and counts the rows.
    const heads = await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines h2")].map((head) => head.textContent)`);
    expect(heads).toHaveLength(2);
    expect(heads.at(-1)).toBe("Draft releases3");
    expect(await note()).toEqual([]);
    // No draft counts in the inbox's sentence, and the stored work item's line stays the one selected.
    expect(await app.evaluate(`document.getElementById("inbox-summary").textContent`)).not.toMatch(/draft/iu);
    expect(await app.evaluate(`[...document.querySelectorAll("#inbox-lines .line.selected")].length`)).toBe(1);
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .draft.selected, #inbox-lines .draft[aria-current]").length`)).toBe(0);
    expect(await app.evaluate(`document.getElementById("inbox-preview-title").textContent`)).toBe("Stored");
  });

  it("opens the draft's page on GitHub at a press of its row, and at Return and Space with the keyboard on it, and selects no line", async () => {
    const target = `#inbox-lines button.draft[data-draft="${page("project", "v0.7.0")}"]`;
    await app.click(target);
    await app.evaluate(`document.querySelector(${JSON.stringify(target)}).focus()`);
    await app.key(target, KEYS.Enter);
    await app.key(target, KEYS.Space);
    const address = page("project", "v0.7.0");
    await until(() => (opened().length >= 3 ? true : undefined), "the opener's three addresses", { read: opened });
    expect(opened()).toEqual([address, address, address]);
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .draft.selected, #inbox-lines .draft[aria-current]").length`)).toBe(0);
    expect(await app.evaluate(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`)).toBe("1");
  });

  it("draws no group while a word is typed in the search, and draws it again once the search is empty", async () => {
    const search = (query: string): Promise<void> => app.evaluate(`(() => { const field = document.getElementById("search-field"); field.value = ${JSON.stringify(query)}; field.dispatchEvent(new Event("input")); })()`);
    await search("Stored");
    await app.until(`document.querySelectorAll("#inbox-lines .draft").length === 0 && document.querySelectorAll("#inbox-lines h2").length === 1`, "the inbox without the group while the search holds a word");
    expect(await rows()).toEqual([]);
    await search("");
    await app.until(`document.querySelectorAll("#inbox-lines .draft").length === 3`, "the group again with the search empty");
    expect(await rows()).toHaveLength(3);
  });

  it("takes a draft away at the refresh once it is published, and says why a read failed while keeping the rows of the last read that succeeded", async () => {
    answer("project", draftsText("ADMIN", [releaseNode("v0.7.0", ago(95 * 60_000), { url: page("project", "v0.7.0") })]));
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .draft").length === 2`, "the group without the published draft");
    expect((await rows()).map((row) => row.split("|")[1])).toEqual(["v2.0.0", "v0.7.0"]);
    answer("project", "", { exit: 1, err: "HTTP 502: Bad Gateway" });
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .draft-note").length === 1`, "the group's sentence of the failed read");
    expect((await note())[0]).toMatch(/^GitHub was last read for project (less than a minute|\d+ min) ago, and the latest read failed: gh api graphql exited with code 1: HTTP 502: Bad Gateway\.$/u);
    expect((await rows()).map((row) => row.split("|")[1])).toEqual(["v2.0.0", "v0.7.0"]);
    // The read that succeeds again takes the sentence away.
    answer("project", draftsText("ADMIN", [releaseNode("v0.7.0", ago(95 * 60_000), { url: page("project", "v0.7.0") })]));
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .draft-note").length === 0`, "the group without the sentence");
  });

  it("draws a tag whose run failed and that no release names before the drafts, counted by the head, opens the run's page at a press and at Return and Space with no line selected, keeps the row with a sentence of its own where the read of the runs fails, and takes it away once a release names the tag", async () => {
    const run = "https://github.com/case-owner/project/actions/runs/91";
    const tag = tagNode("v0.9.0", [suiteNode("v0.9.0", ago(3 * HOUR), { workflowRun: { url: run, event: "push", workflow: { id: "W_package", name: "package" } } })]);
    answer("project.tags", tagsText(["v0.7.0"], [tag]));
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .failed-tag").length === 1`, "the group with the failed tag's row");
    const target = `#inbox-lines button.failed-tag[data-run="${run}"]`;
    // The row stands first in the group's list, before the two drafts, each with its "Publish…" after it and the failed tag's row with none, and names how the run ended, its age, the tag and the repository.
    expect(await app.evaluate(`[...document.querySelector(${JSON.stringify(target)}).closest("ul").querySelectorAll("button")].map((row) => row.className).join()`)).toBe("failed-tag,draft,quiet publish,draft,quiet publish");
    expect(await app.evaluate(`(() => { const row = document.querySelector(${JSON.stringify(target)}); return [".title", ".tag", ".repo"].map((part) => row.querySelector(part).textContent).join("|"); })()`)).toBe("The run of package failed, and no draft stands|v0.9.0|project");
    expect(await app.evaluate(`document.querySelector(${JSON.stringify(target)} + " .age").textContent`)).toMatch(/^2 h \d+ min$/u);
    expect(await app.evaluate(`document.querySelector(${JSON.stringify(target)}).title`)).toBe(FAILED_TAG_OPENS);
    expect((await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines h2")].map((head) => head.textContent)`)).at(-1)).toBe("Draft releases3");
    const before = opened().length;
    await app.click(target);
    await app.evaluate(`document.querySelector(${JSON.stringify(target)}).focus()`);
    await app.key(target, KEYS.Enter);
    await app.key(target, KEYS.Space);
    await until(() => (opened().length >= before + 3 ? true : undefined), "the opener's three addresses of the run", { read: opened });
    expect(opened().slice(before)).toEqual([run, run, run]);
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .failed-tag.selected, #inbox-lines .failed-tag[aria-current]").length`)).toBe(0);
    expect(await app.evaluate(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`)).toBe("1");
    // J and K move through the work items' lines alone: from the last line, J stays on it and never reaches the group's rows (F5).
    const lines = await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines button.line[data-work-item]")].map((line) => line.dataset.workItem)`);
    /** Presses a key by its place on the keyboard, with the keyboard on no field, and gives the work item whose line is selected after it. */
    const pressed = async (code: "KeyJ" | "KeyK", virtualKey: number): Promise<string | undefined> => {
      await app.evaluate(`document.activeElement?.blur()`);
      await app.key("body", { code, key: code.slice(3).toLowerCase(), windowsVirtualKeyCode: virtualKey });
      return app.evaluate<string | undefined>(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`);
    };
    for (let i = 0; i < lines.length; i += 1) await pressed("KeyJ", 74);
    expect(await pressed("KeyJ", 74)).toBe(lines.at(-1));
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .failed-tag.selected, #inbox-lines .draft.selected").length`)).toBe(0);
    // The read of the runs fails: the row stays, and a sentence of its own says why, with no sentence of the drafts' read.
    answer("project.tags", "", { exit: 1, err: "HTTP 502: Bad Gateway" });
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .draft-note").length === 1`, "the group's sentence of the failed read of the runs");
    expect((await note())[0]).toMatch(/^The runs at the tags of project were last read (less than a minute|\d+ min) ago, and the latest read failed: gh api graphql exited with code 1: HTTP 502: Bad Gateway\.$/u);
    expect(await app.evaluate(`document.querySelectorAll(${JSON.stringify(target)}).length`)).toBe(1);
    // A release of the tag stands: the row and the sentence go.
    answer("project.tags", tagsText(["v0.9.0", "v0.7.0"], [tag]));
    await refresh();
    await app.until(`document.querySelectorAll("#inbox-lines .failed-tag").length === 0 && document.querySelectorAll("#inbox-lines .draft-note").length === 0`, "the group without the failed tag's row and its sentence");
  });

  it("does in the dialog Open a release what a button does whose press the daemon's answer came into, a list and a refusal alike, and draws that answer after the click (#1538's press, #1855's K11)", async () => {
    // Notes each type of message the window takes, and the words of each button a click of the page reaches.
    await app.evaluate(`(() => { const parse = JSON.parse; window.__taken = []; window.__clicked = []; JSON.parse = (...from) => { const read = parse(...from); if (typeof read?.type === "string") window.__taken.push(read.type); return read; }; window.__restore = () => { JSON.parse = parse; }; document.addEventListener("click", (event) => window.__clicked.push(event.target.textContent), true); })()`);
    const says = `document.getElementById("release-milestones-says").textContent`;
    const listed = `document.getElementById("release-milestone").options.length`;
    for (const [type, drawnAs] of [["error", `${says}.includes("HTTP 502")`], ["milestones", `${listed} === 1 && document.querySelectorAll("#release-issues input").length === 3`]] as const) {
      if (type === "error") answer("milestones", "", { exit: 1, err: "HTTP 502: Bad Gateway" });
      else answer("milestones", JSON.stringify([milestone(4, "Goal: releases")]));
      writeFileSync(join(answers, "hold"), "");
      await openRelease();
      await app.until(`document.querySelector("#release-releases li button")`, "the closed release's row with its press");
      const before = opened().length;
      const asking = await app.evaluate<string>(says);
      await app.evaluate(`(() => { window.__taken = []; window.__clicked = []; })()`);
      const held = await app.press("#release-releases li button");
      rmSync(join(answers, "hold"));
      await app.until(`window.__taken.includes("${type}")`, "the daemon's answer to the dialog's read, while the button is down");
      const during = await app.evaluate<[string, number]>(`[${says}, ${listed}]`);
      await held.release();
      expect(await app.evaluate(`window.__clicked`), `the click of the press the ${type} came into`).toEqual([RELEASE_DRAFT_OPENS]);
      await until(() => (opened().length > before ? true : undefined), "the opener's address of the draft", { read: opened });
      expect(opened().slice(before)).toEqual([page("project", "v0.7.0")]);
      expect(during, "what the dialog drew while the button was down").toEqual([asking, 0]);
      await app.until(drawnAs, "the daemon's answer, drawn after the click");
      if (type === "error") await app.click("#release-cancel");
    }
    await app.evaluate(`window.__restore()`);
  });

  it("leaves the keyboard on a release's \"Publish…\" in the dialog Open a release as the daemon's lists draw it, on an issue's box and on \"Earlier\" as the person presses them, and on nothing where the issue moved to the top (#1855's K4, K9)", async () => {
    // The dialog is open as the case before left it.
    const on = (selector: string): Promise<boolean> => app.evaluate(`document.activeElement === document.querySelector(${JSON.stringify(selector)})`);
    const hold = (selector: string): Promise<void> => app.evaluate(`(() => { window.__held = document.querySelector(${JSON.stringify(selector)}); window.__held.focus(); })()`);
    const publish = "#release-releases li button:nth-of-type(2)";
    expect(await app.evaluate(`document.querySelector("${publish}").textContent`)).toBe(PUBLISH_OPENS);
    await hold(publish);
    await pressRefresh(app, "page");
    await app.until(`!window.__held.isConnected`, "the release's row drawn anew");
    expect(await on(publish)).toBe(true);
    for (const at of [1, 2, 3]) {
      const box = `#release-issues li:nth-child(${String(at)}) input`;
      await hold(box);
      await app.key(box, KEYS.Space);
      expect(await app.evaluate(`[window.__held.isConnected, document.querySelector("${box}").checked]`)).toEqual([false, true]);
      expect(await on(box), `the keyboard on the box of issue ${String(at)}`).toBe(true);
    }
    const picks = (): Promise<string[]> => app.evaluate(`[...document.querySelectorAll("#release-picks .pick span")].map((pick) => pick.textContent)`);
    const earlier = (at: number): string => `#release-picks li:nth-child(${String(at)}) button`;
    await hold(earlier(3));
    await app.key(earlier(3), KEYS.Enter);
    expect(await picks()).toEqual(["#7 Issue 7", "#9 Issue 9", "#8 Issue 8"]);
    // Issue 9 moved up one place, and the keyboard with it, so the next Enter moves the same issue on.
    expect(await on(earlier(2))).toBe(true);
    await app.key(earlier(2), KEYS.Enter);
    expect(await picks()).toEqual(["#9 Issue 9", "#7 Issue 7", "#8 Issue 8"]);
    expect(await app.evaluate(`document.activeElement === document.body`)).toBe(true);
    await app.click("#release-cancel");
  });

  it("says in the dialog Open a release that a closed release's build waits as a draft where the drafts read names its tag, opens that draft's page at its press, keeps both over a read that failed, and takes both away once the draft is published, with the dialog open, and the row takes no other repository's draft of the same tag (#1261 A1, A5, A6, A7)", async () => {
    await openRelease();
    const row = `document.querySelector("#release-releases li")`;
    const presses = (): Promise<string[]> => app.evaluate(`[...${row}.querySelectorAll("button")].map((button) => button.textContent)`);
    const sentence = (): Promise<string> => app.evaluate(`${row}.querySelector("span").textContent`);
    await app.until(`${row}?.querySelector("button")`, "the closed release's row with its press");
    expect(await sentence()).toBe(`Release 0.7.0, on release/v0.7.0: closed, tagged v0.7.0 on the merge commit 4b825dc. ${RELEASE_DRAFT_SAYS}`);
    expect(await presses()).toEqual([RELEASE_DRAFT_OPENS, PUBLISH_OPENS]);
    expect(await app.evaluate(`${row}.querySelector("button").title`)).toBe(DRAFT_OPENS);
    const before = opened().length;
    await app.click(`#release-releases li button`);
    await until(() => (opened().length > before ? true : undefined), "the opener's address of the draft", { read: opened });
    expect(opened().slice(before)).toEqual([page("project", "v0.7.0")]);
    // The refresh button stands behind the modal dialog, so the press is the page's own click.
    const refreshBehind = (): Promise<void> => pressRefresh(app, "page");
    answer("project", "", { exit: 1, err: "HTTP 502: Bad Gateway" });
    await refreshBehind();
    await app.until(`document.querySelectorAll("#inbox-lines .draft-note").length === 1`, "the inbox's sentence of the failed read");
    expect(await presses()).toEqual([RELEASE_DRAFT_OPENS, PUBLISH_OPENS]);
    expect(await app.evaluate(`document.getElementById("release-dialog").textContent`)).not.toContain("HTTP 502");
    answer("project", draftsText("ADMIN", [releaseNode("v0.7.0", ago(95 * 60_000), { isDraft: false })]));
    // The second repository holds a draft of the same tag, which the first repository's row does not take (#1261 A7).
    answer("second", draftsText("WRITE", [releaseNode("v2.0.0", ago(20 * 60_000), { name: "Second 2.0.0", url: page("second", "v2.0.0") }), releaseNode("v0.7.0", ago(10 * 60_000), { url: page("second", "v0.7.0") })]));
    await refreshBehind();
    await app.until(`document.querySelector('#inbox-lines button.draft[data-draft="${page("second", "v0.7.0")}"]') !== null`, "the inbox's row of the second repository's draft of the same tag");
    await app.until(`document.querySelectorAll("#release-releases li button").length === 0`, "the row without its press once the release is published");
    expect(await sentence()).toBe("Release 0.7.0, on release/v0.7.0: closed, tagged v0.7.0 on the merge commit 4b825dc.");
    await app.click("#release-cancel");
  });

  it("raises one notification once a read finds published a draft of the repository a signed Owlery updates from, saying that installed signed apps are offered it, and none for the same publish at the next read, nor for the publish of another repository's draft the case before read (#1259, Scope item 11, H5)", async () => {
    const own = `${RELEASES.owner}/${RELEASES.repo}`;
    const told = (): Promise<{ title: string; body: string }[]> => app.evaluate(`(window.__notifications ?? []).filter((kept) => kept.title.endsWith(" is published")).map(({ title, body }) => ({ title, body }))`);
    answer("project", draftsText("ADMIN", [releaseNode("v0.9.0", ago(30 * 60_000), { url: page("project", "v0.9.0") })], own));
    await refresh();
    await app.until(`document.querySelector('#inbox-lines button.draft[data-draft="${page("project", "v0.9.0")}"]') !== null`, "the inbox's row of the draft v0.9.0");
    answer("project", draftsText("ADMIN", [releaseNode("v0.9.0", ago(30 * 60_000), { isDraft: false, isLatest: true, releaseAssets: { totalCount: 1 } })], own));
    await refresh();
    await app.until(`document.querySelector('#inbox-lines button.draft[data-draft="${page("project", "v0.9.0")}"]') === null`, "the inbox without the published draft");
    await until(async () => ((await told()).length > 0 ? true : undefined), "the notification of the publish", { read: told });
    expect(await told()).toEqual([{ title: "Owlery v0.9.0 is published", body: OFFER_SAYS.offered }]);
    // A click is the call of the handler the window gave the kept notification, which brings the window forward.
    expect(await app.evaluate(`typeof window.__notifications.find((kept) => kept.title.endsWith(" is published")).onclick`)).toBe("function");
    // The next read's lists still hold the publish, beside a new draft that makes the daemon send them.
    answer("project", draftsText("ADMIN", [releaseNode("v0.10.0", ago(5 * 60_000), { url: page("project", "v0.10.0") }), releaseNode("v0.9.0", ago(30 * 60_000), { isDraft: false, isLatest: true, releaseAssets: { totalCount: 1 } })], own));
    await refresh();
    await app.until(`document.querySelector('#inbox-lines button.draft[data-draft="${page("project", "v0.10.0")}"]') !== null`, "the inbox's row of the draft v0.10.0");
    expect(await told()).toEqual([{ title: "Owlery v0.9.0 is published", body: OFFER_SAYS.offered }]);
  });
});
