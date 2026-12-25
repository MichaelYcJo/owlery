// layer: app
// The "New work item" form in the built app. It starts the app once, in the
// background, on a temporary clone, and drives the form through Electron's
// debugging port: the name the window generates, the branch and the base the
// daemon's plan gives, the plan of a name typed in a form opened again
// before the close event of the last opening came, what the form says of
// the fetch of a remote's branch,
// a creation from a base the person chose, which adds no branch, and how the
// window draws the work item it made with no branch, a creation on a local
// branch the person picked, and a branch a worktree holds, which the form
// offers disabled with that worktree's folder, the setup a repository names,
// from the form to the work item's view, the route and where its run ends
// on a repository on the owl chain, and the folder the Browse button
// asks for, which a background start answers with none. Its remote is a
// folder beside the clone, and then a stand-in that never answers, so nothing
// reaches the network. The "Issue" field lists the issues a stand-in for
// `gh` answers with, first on the PATH the login shell gives, and a program
// that notes each address stands for the system's opener: the pick by the
// keyboard and the creation from it, with the line's number, the view's
// row and the menu's item that open the issue; the pick of a number the list
// does not hold, closed, by the pointer, a pull request's number, a pasted
// address and Escape; the search of the words typed, once for each words,
// which shows no issue of another repository and no closed one, and a
// refused search, said under the field and asked again; a `gh` that is not
// logged in, with List again; the field drawn again at the daemon's lists,
// which stops saying the records place is lacking once the daemon lists it
// and keeps the list where the person scrolled it; and the hook after a case
// that failed with the list open, which closes the list and then the form.
// No call of the stand-in reaches GitHub, and each is a list, a search or a
// read.
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, type TestContext } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { ASK_OPTION } from "../src/renderer/view/create-choice";
import { HAND_OVER_OPTION } from "../src/renderer/view/form";
import { ROUTE_MODELS_SAY } from "../src/renderer/view/route";
import { ISSUE_NEEDS_RECORDS } from "../src/renderer/view/issue-field";
import { slugFor } from "../src/daemon/worktrees";
import { LIST_ARGS } from "../src/daemon/pull-request-find";
import { FIRST_WORDS, SECOND_WORDS } from "../src/shared/names";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { pause, STATE_MS, within } from "./waits";
import { KEYS } from "./built-app-presses";
import { RECEIVER } from "./korean-pane";
import { pressRefresh } from "./refresh-press";
import { commitFile, git, temporaryClone, unansweringOrigin } from "./repositories";
import { standIn } from "./stand-ins";

/** The address of an issue of the stand-in's repository, an invented one. */
const ISSUE_URL = (number: number): string => `https://github.com/owner/project/issues/${String(number)}`;
/** The two open issues the stand-in for `gh` lists, and the closed one and the pull request it reads by number. They are invented examples. */
const REDIRECT = { number: 41, title: "The login redirect drops the query string", url: ISSUE_URL(41), labels: [{ name: "bug" }], assignees: [{ login: "dana" }], updatedAt: "2026-11-28T09:00:00Z" };
const EXPORT = { number: 43, title: "Export the history as CSV", url: ISSUE_URL(43), labels: [{ name: "enhancement" }], assignees: [], updatedAt: "2026-11-27T09:00:00Z" };
const CLOSED = { number: 9, title: "Drop the INI reader", url: ISSUE_URL(9), state: "CLOSED", labels: [], assignees: [{ login: "sam" }], updatedAt: "2026-10-01T09:00:00Z" };
/** The open issue the stand-in's search finds for any words, which neither list holds, and beside it an issue of another repository and a closed issue of this one, which words such as `x ) OR ( y` bring past gh's `repo:` and `state:open`. They are invented examples. */
const SCROLL = { number: 38, title: "Keep the scroll position of a pane", url: ISSUE_URL(38), labels: [], assignees: [], updatedAt: "2026-11-20T09:00:00Z", state: "OPEN" };
const FOREIGN = { ...SCROLL, number: 87, title: "Scroll the log of another tool", url: "https://github.com/other/tool/issues/87" };
const CLOSED_SCROLL = { ...SCROLL, number: 36, title: "Scroll back after a resize", url: ISSUE_URL(36), state: "CLOSED" };
const PULL = { number: 12, title: "Read the settings from JSON", url: "https://github.com/owner/project/pull/12", state: "MERGED", labels: [], assignees: [], updatedAt: "2026-11-01T09:00:00Z" };
/** What a read of an open issue adds to its list's fields, which the creation's read asks for. */
const PICKED = { state: "OPEN", body: "Steps:\n1. Sign in from /history?sort=date\n2. Land on /history", author: { login: "dana" }, createdAt: "2026-11-20T09:00:00Z", comments: [] };

describe("the new work item form in the built app", () => {
  let app: BuiltApp;
  let clone: ReturnType<typeof temporaryClone>;
  /** The commit of the checkout's branch `feature`, one ahead of the remote's `main`. */
  let featureCommit: string;
  /** The commit the remote's `main` gained before the form opened, which the clone did not fetch. */
  let remoteCommit: string;
  /** The commit the remote's `main` gained after the form's first fetch. */
  let laterCommit: string;
  /** The name the window generated when the form opened. */
  let generated: string;
  /** The remote that never answers, once a case made `origin` one. */
  let unanswering: ReturnType<typeof unansweringOrigin> | undefined;
  /** The folder of the stand-in for `gh`, which holds the answers it gives and the file of its calls, and the file the opener notes each address in. */
  let ghFolder = "";
  let openedFile = "";

  const text = (id: string): Promise<string> => app.evaluate<string>(`document.getElementById(${JSON.stringify(id)}).textContent`);
  const shows = (branch: string): Promise<void> => app.until(`document.getElementById("work-item-branch").textContent === ${JSON.stringify(branch)}`, `the branch ${branch} in the form`);
  /** What the form says under the name of a creation with no branch picked, whose branch the plan names. */
  const later = (branch: string): string => `No branch yet. The first commit or a rename makes ${branch}.`;
  /** The options of the "Branch" menu, each as its value, its label and whether it is disabled, under its group's label. */
  const branchOptions = (): Promise<string[]> =>
    app.evaluate<string[]>(`[...document.getElementById("work-item-branch-menu").children].flatMap((child) => child.tagName === "OPTGROUP" ? [...child.children].map((option) => child.label + ": " + option.value + " | " + option.label + (option.disabled ? " | disabled" : "")) : [child.value + " | " + child.label])`);
  /** Picks a branch in the "Branch" menu, as the system's menu sets it. */
  const pick = (branch: string): Promise<unknown> => app.evaluate(`(() => { const menu = document.getElementById("work-item-branch-menu"); menu.value = ${JSON.stringify(branch)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  /** The local branches of the clone, each with the commit it is at. */
  const branches = (): string => git(clone.repo, "for-each-ref", "refs/heads");
  /** The typeface an element is drawn in, and the one the theme's sans and fixed-width faces give, read from the page. */
  const faceOf = (selector: string): Promise<string> => app.evaluate<string>(`getComputedStyle(document.querySelector(${JSON.stringify(selector)})).fontFamily`);
  const face = (token: "--font-ui" | "--font-mono"): Promise<string> => app.evaluate<string>(`(() => { const probe = document.createElement("span"); probe.style.fontFamily = "var(${token})"; document.body.append(probe); const family = getComputedStyle(probe).fontFamily; probe.remove(); return family; })()`);
  /** Waits until the paragraph under "Starts from" reads `sentence`. */
  const says = (sentence: string, ms?: number): Promise<void> => app.until(`document.getElementById("work-item-base-state").textContent === ${JSON.stringify(sentence)}`, `"${sentence}" under "Starts from"`, ms);
  const remoteMain = (): string => git(clone.repo, "rev-parse", "refs/remotes/origin/main").trim();
  /** Opens the form once its plan shows the branch the name it generated would get, which carries a number where the name's folder is taken, and gives that name and the folder the work item gets. */
  const openForm = async (): Promise<{ name: string; worktree: string }> => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    const name = await app.evaluate<string>(`document.getElementById("work-item-title").placeholder`);
    await app.until(`[${JSON.stringify(later(`owlery/${name}`))}, ${JSON.stringify(later(`owlery/${name}-2`))}].includes(document.getElementById("work-item-branch").textContent)`, "the branch of the new opening's name");
    return { name, worktree: await text("work-item-worktree") };
  };
  /** The commit a worktree's HEAD stands at. A creation with no branch picked leaves it detached at the base. */
  const headOf = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();
  /**
   * How far a creation went, read from what it leaves outside the window: each read of an issue the stand-in for `gh` noted
   * (the form's own reads of a typed number among them), whether the worktree's folder stands, the branch it holds, and the
   * subject of its last commit. A miss that names no folder stalled before the worktree was made. One that names the folder
   * and the branch with the issue's record as the last commit went past the record's commit: it stalled in the setup, the
   * read of the branch or the start of the pane, or its answer did not reach the window, which this message does not tell apart.
   */
  const howFar = (worktree: string): string => {
    const reads = ghCalls().filter((call) => call.startsWith("issue view "));
    const read = reads.length === 0 ? "gh was asked to read no issue" : `gh was asked ${reads.map((call) => JSON.stringify(call)).join(", ")}`;
    if (!existsSync(worktree)) return `${read}, and the worktree ${worktree} does not stand`;
    const asked = (...args: string[]): string => {
      try {
        return git(worktree, ...args).trim();
      } catch (error) {
        return `unread (${(error as Error).message.split("\n")[0] ?? ""})`;
      }
    };
    const branch = asked("branch", "--show-current");
    return `${read}; the worktree ${worktree} stands ${branch === "" ? "with no branch" : `on the branch ${branch}`}, and its last commit is ${JSON.stringify(asked("log", "-1", "--format=%s"))}`;
  };
  /**
   * Presses Create with a shell as the pane, and waits for the view of the work item `name`, `STATE_MS` unless `ms` names another
   * wait: on the hosted runner a creation from an issue had not shown its view after 15 s, `until`'s default then, while two runs on
   * the owner's Mac at loads up to 141 showed it within 0.8 s, and no step of the creation was measured against 15 s (issue #440).
   * Where it does not come, it says what `until` says of the press, what the form says, whether Create is disabled, which the
   * page sets as it sends the creation and clears at a refusal, what the status line says, where a refusal of another request goes,
   * and how far the creation went (issue #440).
   */
  const create = async (name: string, ms = STATE_MS): Promise<void> => {
    await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
    // The folder the form's plan names, which the creation makes.
    const worktree = await text("work-item-worktree");
    await app.click("#work-item-create");
    try {
      await app.until(`!document.getElementById("work-item-dialog").open && !document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(name)}`, `the view of the work item ${name}`, ms);
    } catch (error) {
      const disabled = await app.evaluate<boolean>(`document.getElementById("work-item-create").disabled`);
      throw new Error(
        `${(error as Error).message}; the form says: ${(await text("work-item-error")) || "nothing"}; Create is ${disabled ? "disabled" : "enabled"}; the status line says: ${(await text("status")) || "nothing"}; ${howFar(worktree)}`,
      );
    }
  };

  beforeAll(async () => {
    clone = temporaryClone();
    git(clone.repo, "checkout", "--quiet", "-b", "feature");
    featureCommit = commitFile(clone.repo, "feature.txt");
    remoteCommit = commitFile(clone.origin, "moved.txt");
    // The stand-in for `gh`: it notes each call, lists the two open issues, the one assigned to the person for a list of those, and for a search the open issue it finds with an issue of another repository and a closed one, unless `list.exit` names the code a list exits with, or `search.exit` the code a search exits with, and reads an issue by the file of its number, or says that the number names nothing. Every other call exits 97.
    ghFolder = join(clone.base, "gh-bin");
    mkdirSync(ghFolder);
    writeFileSync(join(ghFolder, "list.json"), JSON.stringify([REDIRECT, EXPORT]));
    // The issues assigned to the person `gh` is logged in as, dana.
    writeFileSync(join(ghFolder, "list-mine.json"), JSON.stringify([REDIRECT]));
    writeFileSync(join(ghFolder, "search.json"), JSON.stringify([FOREIGN, CLOSED_SCROLL, SCROLL]));
    for (const issue of [{ ...REDIRECT, ...PICKED }, { ...EXPORT, ...PICKED }, { ...CLOSED, ...PICKED, state: "CLOSED" }, PULL]) writeFileSync(join(ghFolder, `view-${String(issue.number)}.json`), JSON.stringify(issue));
    standIn(
      join(ghFolder, "gh"),
      [
        `d='${ghFolder}'`,
        'printf \'%s\\n\' "$*" >> "$d/calls"',
        'case "$1 $2" in',
        '  "issue list") if [ -e "$d/list.exit" ]; then echo "To get started with GitHub CLI, please run:  gh auth login" >&2; exit "$(cat "$d/list.exit")"; fi; case "$*" in *"--assignee @me"*) cat "$d/list-mine.json" ;; *" --search "*) if [ -e "$d/search.exit" ]; then echo "To get started with GitHub CLI, please run:  gh auth login" >&2; exit "$(cat "$d/search.exit")"; fi; cat "$d/search.json" ;; *) cat "$d/list.json" ;; esac ;;',
        '  "issue view") if [ -e "$d/view-$3.json" ]; then cat "$d/view-$3.json"; else echo "GraphQL: Could not resolve to an issue or pull request with the number of $3. (repository.issue)" >&2; exit 1; fi ;;',
        "  *) exit 97 ;;",
        "esac",
      ].join("\n"),
    );
    // The program that stands for the system's opener: it adds each address it is handed to a file, on a line of its own.
    openedFile = join(clone.base, "opened");
    const opener = standIn(join(clone.base, "opener.sh"), `printf '%s\\n' "$@" >> '${openedFile}'`);
    // The pane's process is the receiver, so no shell of the person's and no agent starts, and the lookup of the login shell's PATH answers with the stand-in's folder first. The main process's inspector is open for the case of the folder dialog.
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: clone.root, OWLERY_RECEIVER_FILE: join(clone.base, "received"), OWLERY_RECEIVER_PATH: `${ghFolder}:/usr/bin:/bin`, OWLERY_OPENER: opener }, { inspectMain: true, gh: join(ghFolder, "gh") });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    unanswering?.stop();
    clone?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(atRestAfterFailure(() => app));

  it("offers a generated name, and shows the branch it gives, the remote's default branch as the base, and no branch picked in the Branch menu, which disables the branch the main checkout holds", async () => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    expect(await app.evaluate<string>(`document.getElementById("work-item-title").labels[0].firstChild.textContent.trim()`)).toBe("Name");
    generated = await app.evaluate<string>(`document.getElementById("work-item-title").placeholder`);
    const [first, second, ...more] = generated.split("-");
    expect(FIRST_WORDS).toContain(first);
    expect(SECOND_WORDS).toContain(second);
    expect(more).toEqual([]);
    // No repository yet: the form shows no branch, and the menu holds nothing.
    expect(await text("work-item-branch")).toBe("");
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-base").disabled`)).toBe(true);

    // A folder outside any repository: the daemon's refusal stands in the branch's place, and not in the window's status line.
    await app.click("#work-item-repo");
    await app.type("#work-item-repo", clone.base);
    await shows(`${clone.base} is not inside a git repository`);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-plan").classList.contains("failed")`)).toBe(true);
    expect(await app.evaluate<boolean>(`document.getElementById("status").classList.contains("notice")`)).toBe(false);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-base").disabled`)).toBe(true);

    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", clone.repo);
    await shows(later(`owlery/${generated}`));
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-plan").classList.contains("failed")`)).toBe(false);
    // The branch's name is set apart from the words around it.
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#work-item-branch .fact")].map((name) => name.textContent)`)).toEqual([`owlery/${generated}`]);
    expect(await text("work-item-worktree")).toBe(join(clone.root, "project", generated));
    // The checkout stands on `feature`, and the work item starts from the remote's `main`.
    expect(await app.evaluate<string>(`document.getElementById("work-item-base").value`)).toBe("origin/main");
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-base").disabled`)).toBe(false);
    expect(await app.evaluate<string[]>(`[...document.getElementById("work-item-base").children].map((child) => child.tagName === "OPTGROUP" ? child.label + ": " + [...child.children].map((option) => option.value).join(" ") : child.value)`)).toEqual([
      "origin/main",
      "Local: feature main",
    ]);
    // The Branch menu stands under the base, with no branch picked.
    expect(await app.evaluate<string>(`document.getElementById("work-item-branch-menu").labels[0].firstChild.textContent.trim()`)).toBe("Branch");
    expect(await app.evaluate<boolean[]>(`[document.getElementById("work-item-branch-field").hidden, document.getElementById("work-item-branch-menu").disabled]`)).toEqual([false, false]);
    expect(await app.evaluate<string>(`document.getElementById("work-item-branch-menu").value`)).toBe("");
    expect(await branchOptions()).toEqual([" | No branch yet", `Local: feature | feature, checked out in ${realpathSync(clone.repo)} | disabled`, "Local: main | main", "Remote: origin/main | origin/main"]);
  });

  it("fetches the remote's branch the menu holds, and says the commit it is at", async () => {
    await says(`Fetched: origin/main is at ${remoteCommit.slice(0, 7)}.`);
    expect(remoteMain()).toBe(remoteCommit);
    expect(await app.evaluate<string | null>(`document.getElementById("work-item-base-state").getAttribute("aria-live")`)).toBe("polite");
    // The form that registers a repository alone starts no work item, and says nothing of where one would start.
    // A wait that measures time on purpose: its fact is that the sentence goes at the choice, and not once the wait for an answer has passed.
    await app.click("#work-item-register-only");
    await says("", 2_000);
    await app.click("#work-item-register-only");
    await says(`Fetched: origin/main is at ${remoteCommit.slice(0, 7)}.`);
  });

  it("shows the branch of a name as it is typed, and asks the remote nothing for it", async () => {
    laterCommit = commitFile(clone.origin, "later.txt");
    await app.click("#work-item-title");
    await app.type("#work-item-title", "Fix login");
    await shows(later("owlery/fix-login"));
    expect(await text("work-item-worktree")).toBe(join(clone.root, "project", "fix-login"));
    // The plan of the new name lists the same base, which the form asked for once since it opened.
    expect(await text("work-item-base-state")).toBe(`Fetched: origin/main is at ${remoteCommit.slice(0, 7)}.`);
    expect(remoteMain()).toBe(remoteCommit);
  });

  it("creates a work item named by the generated name, from the base the person chose, with no branch: the clone gains none, and the window says No branch yet in the sans in the preview and the view's head, with no inspection and no pull request section", async () => {
    // The name is emptied with a key, as a person empties it.
    await app.evaluate(`document.getElementById("work-item-title").select()`);
    await app.key("#work-item-title", { ...KEYS.Backspace, down: "keyDown" });
    expect(await app.evaluate<string>(`document.getElementById("work-item-title").value`)).toBe("");
    await shows(later(`owlery/${generated}`));
    // The two menus are the system's own, which the debugging port does not reach, so each choice is set on its field.
    await app.evaluate(`(() => { const menu = document.getElementById("work-item-base"); menu.value = "feature"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    // A local branch is fetched from nowhere, so the form says nothing under the menu.
    expect(await text("work-item-base-state")).toBe("");
    const before = branches();
    await create(generated);
    await app.until(`document.querySelectorAll(".xterm-helper-textarea").length === 1`, "the work item's view with one terminal");
    expect(headOf(join(clone.root, "project", generated))).toBe(featureCommit);
    expect(featureCommit).not.toBe(remoteMain());
    expect(branches()).toBe(before);
    expect(git(join(clone.root, "project", generated), "branch", "--show-current").trim()).toBe("");

    // The window draws the work item with no branch: the words in the sans and the muted ink where a branch's name stands in the fixed-width face, no inspection, and no pull request section.
    const sans = await face("--font-ui");
    expect(sans).not.toBe(await face("--font-mono"));
    expect(await app.evaluate<(string | boolean)[]>(`[document.getElementById("view-branch").textContent, document.getElementById("view-branch").classList.contains("none")]`)).toEqual(["No branch yet", true]);
    expect(await faceOf("#view-branch")).toBe(sans);
    expect(await app.evaluate<(string | boolean)[]>(`[document.querySelector("#view-inspection [data-inspection]").dataset.inspection, document.getElementById("view-inspection-head").textContent, document.getElementById("view-pull-request").hidden]`)).toEqual(["none", "No inspection yet", true]);
    await app.click("#nav-inbox");
    const PREVIEW_BRANCH = '#inbox-screen [data-part="preview-branch"]';
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('#inbox-screen [data-part="preview-title"]').textContent === ${JSON.stringify(generated)}`, `the preview of ${generated}`);
    expect(await app.evaluate<(string | boolean)[]>(`[document.querySelector(${JSON.stringify(PREVIEW_BRANCH)}).textContent, document.querySelector(${JSON.stringify(PREVIEW_BRANCH)}).classList.contains("none")]`)).toEqual(["No branch yet", true]);
    expect(await faceOf(PREVIEW_BRANCH)).toBe(sans);
    expect(await app.evaluate<string>(`document.querySelector('#inbox-screen .mark-slot [data-inspection]').dataset.inspection`)).toBe("none");
  });

  it("checks out a local branch the person picked, says so under the name and adds no branch, and offers that branch disabled with the worktree's folder at the next opening", async () => {
    const { name, worktree } = await openForm();
    await pick("main");
    await shows("Checks out main.");
    // A remote's branch whose local branch of its name stands checks that one out.
    await pick("origin/main");
    await shows("Checks out main.");
    await pick("main");
    const before = branches();
    await create(name);
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/main");
    expect(branches()).toBe(before);
    await app.until(`document.getElementById("view-branch").textContent === "main" && !document.getElementById("view-branch").classList.contains("none")`, "the branch main in the view's head");

    await openForm();
    const held = realpathSync(worktree);
    expect(await branchOptions()).toEqual([" | No branch yet", `Local: feature | feature, checked out in ${realpathSync(clone.repo)} | disabled`, `Local: main | main, checked out in ${held} | disabled`, `Remote: origin/main | origin/main, checked out in ${held} | disabled`]);
    // A held branch cannot be picked, so the form keeps no branch picked.
    await pick("main");
    expect(await app.evaluate<string>(`document.getElementById("work-item-branch-menu").value`)).toBe("");
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("opens again on the same repository with the default base, and not with the base chosen the last time, and fetches that base again", async () => {
    // The name of the last opening is taken, so an equal draw shows its number.
    await openForm();
    expect(await app.evaluate<string>(`document.getElementById("work-item-repo").value`)).toBe(clone.repo);
    expect(await app.evaluate<string>(`document.getElementById("work-item-base").value`)).toBe("origin/main");
    // Each opening forgets what the last one asked, so the commit the remote gained since is fetched.
    await says(`Fetched: origin/main is at ${laterCommit.slice(0, 7)}.`);
    expect(remoteMain()).toBe(laterCommit);
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("shows the plan of a name typed in a form opened again before the page delivered the close event of the last opening", async () => {
    // The page delivers a dialog's close event in a task of its own after the close, and on the hosted runner it came after the next opening and the name typed in it (issue #328). Here the form is closed, opened again by its button and given a name in one task, so the close's event comes after all three.
    await openForm();
    await app.evaluate(`(() => {
      document.getElementById("work-item-dialog").close();
      document.getElementById("new-work-item").click();
      const title = document.getElementById("work-item-title");
      title.value = "Late close";
      title.dispatchEvent(new Event("input", { bubbles: true }));
    })()`);
    await shows(later("owlery/late-close"));
    expect(await text("work-item-worktree")).toBe(join(clone.root, "project", "late-close"));
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  /** The rows of the "Issue" field's list, each as its number, its title, its labels and assignees, and its words of the work item that carries it and of a closed issue, those it holds, with bars between them. */
  const ROWS = `[...document.querySelectorAll('#work-item-issues li[role="option"]')]`;
  /** The words above the list's groups, in order. */
  const GROUPS = `[...document.querySelectorAll("#work-item-issues li.group")].map((group) => group.textContent)`;
  const rows = (): Promise<string[]> => app.evaluate<string[]>(`${ROWS}.map((row) => [".number", ".title", ".labels", ".closed", ".carried"].map((part) => row.querySelector(part)?.textContent ?? "").filter((text) => text !== "").join(" | "))`);
  /** The issues picked, each as its number and its title, in the order picked. */
  const PICKS = `[...document.querySelectorAll("#work-item-issue-picks li")].map((item) => item.querySelector(".number").textContent + " " + item.querySelector(".title").textContent)`;
  /** What the field says under itself. */
  const issueSays = `document.querySelector("#work-item-issue-says .says").textContent`;
  /** A key pressed in the form, as a person's arrives, once the form holds the keyboard. */
  const press = async (key: "ArrowDown" | "Enter" | "Escape" | "Backspace"): Promise<void> => {
    await app.key("#work-item-dialog", KEYS[key]);
  };
  /** The addresses the opener was handed, in order, once it was handed `count`, the harness's bound for a state at most. */
  const opened = async (count: number): Promise<string[]> => {
    const lines = (): string[] => (existsSync(openedFile) ? readFileSync(openedFile, "utf8").split("\n").filter((line) => line !== "") : []);
    await within(() => (lines().length >= count ? true : undefined), { poll: 100 });
    return lines();
  };
  /** The calls the stand-in for `gh` noted, each its arguments. */
  const ghCalls = (): string[] => (existsSync(join(ghFolder, "calls")) ? readFileSync(join(ghFolder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []);

  it("lists the open issues once the Issue field has the focus and picks one at ↓ and Return, which fills the name and keeps the form open; creates the work item on its own branch with the issue's record committed; and its line's number, its view's row Issue and its menu's item each open the issue, the number selecting no line (scenarios: pick from the list by keyboard; pick by pointer, and the line and the view)", async () => {
    const branch = `owlery/${slugFor(REDIRECT.title)}`;
    await openForm();
    await app.evaluate(`(() => { const menu = document.getElementById("work-item-base"); menu.value = "feature"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    // The field stands above the name, and nothing was listed before it had the focus.
    expect(await app.evaluate<string>(`document.getElementById("work-item-issue").labels[0].firstChild.textContent.trim()`)).toBe("Issue");
    expect(await app.evaluate<boolean>(`Boolean(document.getElementById("work-item-issue").compareDocumentPosition(document.getElementById("work-item-title")) & Node.DOCUMENT_POSITION_FOLLOWING)`)).toBe(true);
    // The earlier cases' work items stand on branches the daemon may look for, so its list of the repository's pull requests is no list of issues.
    expect(ghCalls().filter((call) => call.startsWith("issue "))).toEqual([]);
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === 2 && document.getElementById("work-item-issues-head").textContent === "Open issues of owner/project" && ${issueSays} === ${JSON.stringify(ISSUE_NEEDS_RECORDS)}`, "the two open issues under the field, headed by their repository, and the field saying that the repository lacks the records place");
    // The base the creation starts from gains the records place, which the issue's record is written into. The daemon reads it at its next pass, and the field stops
    // saying that the repository lacks it with no key in the field. A sentence left under the field went at the press of Create, whose blur drew the field again, and
    // the form moved Create away from the press before its release, so no click came and no creation was sent (issue #440).
    mkdirSync(join(clone.repo, "agentory"));
    writeFileSync(join(clone.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(clone.repo, "add", "agentory");
    git(clone.repo, "commit", "--quiet", "-m", "chore: the records place");
    await app.until(`${issueSays} === "" && document.activeElement === document.getElementById("work-item-issue")`, "the field saying nothing once the daemon lists the records place, the field keeping the focus");
    expect(await rows()).toEqual([`#41 | ${REDIRECT.title} | bug · dana`, `#43 | ${EXPORT.title} | enhancement`]);
    // Issue 41 is assigned to the person, so it stands first under its group's words, once.
    expect(await app.evaluate<string[]>(GROUPS)).toEqual(["Assigned to you", "Newest open issues"]);
    expect(await app.evaluate<string>(`document.getElementById("work-item-issue").getAttribute("aria-expanded")`)).toBe("true");
    await press("ArrowDown");
    await app.until(`${ROWS}[0].getAttribute("aria-selected") === "true" && document.getElementById("work-item-issue").getAttribute("aria-activedescendant") === "work-item-issue-41"`, "the first issue highlighted, as the active option");
    await press("Enter");
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#41 ${REDIRECT.title}`]))} && document.getElementById("work-item-issue").value === "" && document.getElementById("work-item-issue-list").hidden && !document.getElementById("work-item-issue-clear").hidden`, "the issue picked, under the field, with Clear after it");
    // Return picked the issue and did not press Create.
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)).toBe(true);
    expect(await app.evaluate<string>(`document.getElementById("work-item-title").value`)).toBe(REDIRECT.title);
    await shows(`Makes ${branch} with the issue's record.`);
    // No choice is remembered, so the pick leaves Open on the question, which shows the name and the branch; this creation opens a pane of Claude Code (#539, scenario S1).
    expect(await app.evaluate<string>(`document.getElementById("work-item-kind").value`)).toBe(ASK_OPTION.value);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-title-field").hidden`)).toBe(false);
    await app.evaluate(`(() => { const menu = document.getElementById("work-item-kind"); menu.value = "claude"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-title-field").hidden`)).toBe(false);
    await create(REDIRECT.title);
    const worktree = join(clone.root, "project", slugFor(REDIRECT.title));
    expect(git(worktree, "branch", "--show-current").trim()).toBe(branch);
    const committed = git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n");
    // The creation's commit holds the record of the batch beside the issue's record and the routing (frame/design.md, Scope item 3).
    expect(committed.map((path) => path.replace(/^agentory\/threads\/[0-9]+-[a-z0-9-]+\//u, ""))).toEqual(["decisions.md", "issue.md", "routing.md"]);
    expect(git(worktree, "show", `HEAD:${committed.find((path) => path.endsWith("/issue.md")) ?? ""}`)).toContain(`\nissue: 41\nurl: ${REDIRECT.url}\n`);

    // The view's row Issue opens the issue.
    await app.until(`document.querySelector("#view-fact-list .fact-link")?.textContent === ${JSON.stringify(`#41 ${REDIRECT.title}`)}`, "the view's row Issue");
    expect(await app.evaluate<string>(`document.querySelector("#view-fact-list .fact-link").closest("dd").previousElementSibling.textContent`)).toBe("Issue");
    await app.click("#view-fact-list .fact-link");
    expect(await opened(1)).toEqual([REDIRECT.url]);

    // The line's number opens the issue, and the line that was selected stays so, with the inbox in front.
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && [...document.querySelectorAll("#inbox-lines button.line .title")].some((title) => title.textContent === ${JSON.stringify(REDIRECT.title)})`, "the inbox with the work item's line");
    const id = await app.evaluate<string>(`[...document.querySelectorAll("#inbox-lines button.line")].find((line) => line.querySelector(".title")?.textContent === ${JSON.stringify(REDIRECT.title)}).dataset.workItem`);
    const NUMBER = `#inbox-lines button.line[data-work-item="${id}"] .issue`;
    await app.until(`document.querySelector(${JSON.stringify(NUMBER)})?.textContent === "#41"`, "the issue's number on the line");
    expect(await app.evaluate<string>(`document.querySelector(${JSON.stringify(NUMBER)}).title`)).toBe("Open issue #41 on GitHub");
    await app.evaluate(`document.querySelector('#inbox-lines button.line:not([data-work-item="${id}"])').focus()`);
    const selected = `document.querySelector("#inbox-lines button.line[aria-current]")?.dataset.workItem`;
    const before = await app.evaluate<string>(selected);
    expect(before).not.toBe(id);
    await app.click(NUMBER);
    expect(await opened(2)).toEqual([REDIRECT.url, REDIRECT.url]);
    expect(await app.evaluate<[string, boolean]>(`[${selected}, document.getElementById("inbox-screen").hidden]`)).toEqual([before, false]);

    // The line's menu holds the same opening.
    // A press near the title's start, a point of it and not its middle.
    await app.click(`#inbox-lines button.line[data-work-item="${id}"] .title`, { button: "right", at: { x: 4 } });
    await app.until(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].some((item) => item.textContent === "Open issue #41 on GitHub")`, "the menu's item that opens the issue");
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('[role="menu"] [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Open issue #41 on GitHub"); })()`);
    await app.click(`[role="menu"] [role="menuitem"][data-pressed-here]`);
    expect(await opened(3)).toEqual([REDIRECT.url, REDIRECT.url, REDIRECT.url]);
    await app.until(`!document.querySelector('[role="menu"]')`, "the menu closed");
  });

  it("reads a number the list does not hold and offers it, closed, picked by the pointer, and says it is closed; offers nothing for a pull request's number, and says so; offers a listed issue for its pasted address, naming the work item that carries it; and at Escape closes the list before the form (scenarios: a number or an address the list does not hold; an issue another work item carries)", async () => {
    await openForm();
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === 2`, "the two open issues");
    // The case before made a work item from issue 41, and the issue can still be picked.
    expect(await rows()).toEqual([`#41 | ${REDIRECT.title} | bug · dana | Work item ${REDIRECT.title} carries it`, `#43 | ${EXPORT.title} | enhancement`]);
    await app.type("#work-item-issue", "9");
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#9"`, "the closed issue 9, read by its number");
    expect(await rows()).toEqual([`#9 | ${CLOSED.title} | sam | closed`]);
    await app.click('#work-item-issues li[role="option"]');
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#9 ${CLOSED.title}`]))} && ${issueSays} === "#9 is closed."`, "the closed issue picked, which the field says is closed");
    expect(await app.evaluate<string>(`document.getElementById("work-item-title").value`)).toBe(CLOSED.title);
    await app.click("#work-item-issue-clear");
    await app.until(`document.getElementById("work-item-issue-picks").hidden && document.getElementById("work-item-issue").value === "" && !document.getElementById("work-item-issue-list").hidden && ${ROWS}.length === 2 && document.activeElement === document.getElementById("work-item-issue")`, "the pick cleared, and the list open again");
    await app.type("#work-item-issue", "#12");
    await app.until(`${ROWS}.length === 0 && ${issueSays} === "#12 is a pull request's number, and a work item starts from an issue"`, "that 12 is a pull request's number");
    await app.evaluate(`document.getElementById("work-item-issue").select()`);
    await app.type("#work-item-issue", EXPORT.url);
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#43" && ${ROWS}[0].getAttribute("aria-selected") === "true"`, "the listed issue 43 for its pasted address, highlighted");
    // Escape closes the list and leaves the form open, and the next Escape closes the form.
    await press("Escape");
    await app.until(`document.getElementById("work-item-issue-list").hidden && document.getElementById("work-item-dialog").open`, "the list closed and the form open");
    await press("Escape");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("adds an issue to the pick at ⌘Return and at a ⌘ press, takes one out at its button, hides Name, Branch and Open with two picked under Create 2 work items, and hands both over in one creation that opens no view (scenario 11)", async () => {
    await openForm();
    await app.evaluate(`(() => { const menu = document.getElementById("work-item-base"); menu.value = "feature"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === 2`, "the two open issues");
    const commandReturn = async (): Promise<void> => {
      await app.key("#work-item-issue", { ...KEYS.Enter, modifiers: 4 });
    };
    const hidden = `["work-item-title-field", "work-item-branch-field", "work-item-kind-field"].map((id) => document.getElementById(id).hidden)`;
    await press("ArrowDown");
    await press("ArrowDown");
    await app.until(`${ROWS}[1].getAttribute("aria-selected") === "true"`, "the second issue highlighted");
    await commandReturn();
    // ⌘Return added the issue and kept the list open, and one issue picked fills the name as Return does.
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#43 ${EXPORT.title}`]))} && !document.getElementById("work-item-issue-list").hidden && ${ROWS}[1].querySelector(".picked")?.textContent === "Picked"`, "the issue added, marked in the list that stays open");
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)).toBe(true);
    expect(await app.evaluate<[string, string]>(`[document.getElementById("work-item-title").value, document.getElementById("work-item-create").textContent]`)).toEqual([EXPORT.title, "Create"]);
    await app.type("#work-item-issue", "9");
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#9" && ${ROWS}[0].getAttribute("aria-selected") === "true"`, "the closed issue 9, highlighted");
    await commandReturn();
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#43 ${EXPORT.title}`, `#9 ${CLOSED.title}`]))} && document.getElementById("work-item-create").textContent === "Create 2 work items"`, "two issues picked, and the button that creates two work items");
    expect(await app.evaluate<boolean[]>(hidden)).toEqual([true, true, true]);
    expect(await app.evaluate<[string, string]>(`[document.getElementById("work-item-branch").textContent, document.getElementById("work-item-worktree").textContent]`)).toEqual(["", ""]);
    // The keyboard stays on the button of the second as a draw of the field, such as the one the daemon's lists ask for, makes the picks anew (#1855).
    const removes = `document.querySelector('#work-item-issue-picks button[aria-label="Remove #9"]')`;
    await app.evaluate(`(() => { ${removes}.focus(); window.__held = ${removes}; window.__held.focus(); })()`);
    await app.evaluate(`document.getElementById("work-item-issue").dispatchEvent(new Event("input", { bubbles: true }))`);
    expect(await app.evaluate(`[window.__held.isConnected, document.activeElement === ${removes}]`)).toEqual([false, true]);
    // The button of the second takes it out, and the form is the one of one issue again, which asks what Create does, so Open stands on the question and Name and Branch stand (#55, #539).
    await app.click('#work-item-issue-picks button[aria-label="Remove #9"]');
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#43 ${EXPORT.title}`]))} && document.getElementById("work-item-create").textContent === "Create"`, "the second issue taken out");
    expect(await app.evaluate<boolean[]>(hidden)).toEqual([false, false, false]);
    expect(await app.evaluate<string>(`document.getElementById("work-item-kind").value`)).toBe(ASK_OPTION.value);
    // A press with ⌘ held adds the issue as ⌘Return does.
    await app.until(`!document.getElementById("work-item-issue-list").hidden && ${ROWS}.length === 1`, "the list open again on the words typed");
    // A press near the row's start, a point of it and not its middle.
    await app.click('#work-item-issues li[role="option"]', { at: { x: 8 }, modifiers: 4 });
    await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#43 ${EXPORT.title}`, `#9 ${CLOSED.title}`]))} && document.getElementById("work-item-create").textContent === "Create 2 work items"`, "the second issue added by a press with ⌘ held");
    // With two issues picked Create hands both over, so the route's sentence of the models stands too, as the route is "Whole Owl Chain".
    expect(await app.evaluate<string>(`document.getElementById("work-item-route-models").textContent`)).toBe(ROUTE_MODELS_SAY);
    await app.click("#work-item-create");
    const lines = `[...document.querySelectorAll("#inbox-lines button.line .title")].map((title) => title.textContent)`;
    await app.until(`!document.getElementById("work-item-dialog").open && ${lines}.includes(${JSON.stringify(EXPORT.title)}) && ${lines}.includes(${JSON.stringify(CLOSED.title)})`, "the form closed, and a line for each issue");
    // No pane was opened, so no view of either work item came to the front.
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-view").hidden || ![${JSON.stringify(EXPORT.title)}, ${JSON.stringify(CLOSED.title)}].includes(document.getElementById("view-title").textContent)`)).toBe(true);
    for (const title of [EXPORT.title, CLOSED.title]) expect(git(join(clone.root, "project", slugFor(title)), "branch", "--show-current").trim()).toBe(`owlery/${slugFor(title)}`);
  });

  it("asks in Open once one issue is picked and, once Nothing: Owlery builds it is chosen, says under Open what it does, and hides Name and Branch under it; a pane chosen shows them again; under the direct route of a repository on the owl chain Open offers no such option; and Create with it hands the issue over, opening no view, on a branch whose routing names the framer and the crafter (#55, Scope items 1 and 2, scenario 2)", async () => {
    // The main checkout holds Owlery's workflow, so the repository is on the owl chain and the form shows its route, until the case ends.
    mkdirSync(join(clone.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(clone.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    try {
      await openForm();
      await app.until(`!document.getElementById("work-item-route-fields").hidden`, "the route's fields");
      await app.click("#work-item-issue");
      await app.until(`${ROWS}.length === 2`, "the two open issues");
      await press("ArrowDown");
      await press("Enter");
      await app.until(`JSON.stringify(${PICKS}) === ${JSON.stringify(JSON.stringify([`#41 ${REDIRECT.title}`]))}`, "one issue picked");
      const choose = (id: string, value: string): Promise<unknown> => app.evaluate(`(() => { const menu = document.getElementById(${JSON.stringify(id)}); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      /** What Open holds and offers last, whether Name, Branch and Open are hidden, and the hint under Open where it shows. */
      const open = (): Promise<[string, string, boolean[], string]> =>
        app.evaluate(`(() => { const field = document.getElementById("work-item-kind"); const hint = document.getElementById("work-item-kind-hint"); return [field.value, [...field.options].at(-1).label, ["work-item-title-field", "work-item-branch-field", "work-item-kind-field"].map((id) => document.getElementById(id).hidden), hint.hidden ? "" : hint.textContent]; })()`);
      // No choice is remembered, so the pick asks: Open stands on the question, and Name and Branch stand (#539, scenario S1).
      expect(await open()).toEqual([ASK_OPTION.value, HAND_OVER_OPTION.label, [false, false, false], ASK_OPTION.hint]);
      // The sentence of the models stands under the route's hint where Create hands the work over on a route the person chose, and nowhere else (#487, scenario S17).
      const modelsSay = (): Promise<[string, boolean]> => app.evaluate(`(() => { const says = document.getElementById("work-item-route-models"); return [says.textContent, says.hidden]; })()`);
      expect(await modelsSay()).toEqual(["", true]);
      await choose("work-item-kind", HAND_OVER_OPTION.value);
      expect(await open()).toEqual([HAND_OVER_OPTION.value, HAND_OVER_OPTION.label, [true, true, false], HAND_OVER_OPTION.hint]);
      expect(await modelsSay()).toEqual([ROUTE_MODELS_SAY, false]);
      await choose("work-item-route", "left");
      expect(await modelsSay()).toEqual(["", true]);
      await choose("work-item-route", "inspection");
      expect(await modelsSay()).toEqual([ROUTE_MODELS_SAY, false]);
      await choose("work-item-route", "whole");
      await choose("work-item-kind", "claude");
      expect(await open()).toEqual(["claude", HAND_OVER_OPTION.label, [false, false, false], ""]);
      expect(await modelsSay()).toEqual(["", true]);
      await choose("work-item-kind", HAND_OVER_OPTION.value);
      expect(await open()).toEqual([HAND_OVER_OPTION.value, HAND_OVER_OPTION.label, [true, true, false], HAND_OVER_OPTION.hint]);
      // The direct route takes no issue, so Open gives the hand-over up for the pane the form prefers, and offers it again on another route without choosing it.
      await choose("work-item-route", "direct");
      const [kind, last, hidden, hint] = await open();
      expect([kind === HAND_OVER_OPTION.value, last === HAND_OVER_OPTION.label, hidden, hint]).toEqual([false, false, [false, false, false], ""]);
      await choose("work-item-route", "whole");
      expect(await open()).toEqual([kind, HAND_OVER_OPTION.label, [false, false, false], ""]);
      // The hand-over is created from the base that holds the records place: the form closes on the inbox with no view in front, and the new branch's routing names the framer and the crafter.
      await choose("work-item-kind", HAND_OVER_OPTION.value);
      await choose("work-item-base", "feature");
      const slug = `owlery/${slugFor(REDIRECT.title)}`;
      const madeBranches = (): string[] => git(clone.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery/").split("\n").filter((name) => name.startsWith(slug));
      const before = madeBranches();
      await app.click("#work-item-create");
      await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
      const made = madeBranches().filter((name) => !before.includes(name));
      expect(made).toHaveLength(1);
      expect(git(clone.repo, "show", made[0] ?? "")).toContain("\n+| Planning | framer |\n+| Implementation | crafter |\n");
      expect(await app.evaluate<boolean>(`document.getElementById("work-item-view").hidden || document.getElementById("view-title").textContent !== ${JSON.stringify(REDIRECT.title)}`)).toBe(true);
    } finally {
      rmSync(join(clone.repo, ".github"), { recursive: true, force: true });
    }
  });

  it("searches GitHub for the words typed once the typing pauses, lists what the search found after the listed issues under Found on GitHub, and searches each words once at an opening; an opening, a focus and a typed number searched nothing (scenarios 2, 4 and 5, #397)", async () => {
    const search = (words: string): string => `issue list --state open --search ${words} --limit 100 --json number,title,url,labels,assignees,updatedAt,state`;
    /** The searches the stand-in noted, once it noted `count`, the harness's bound for a state at most. */
    const searched = async (count: number): Promise<string[]> => {
      const noted = (): string[] => ghCalls().filter((call) => call.includes(" --search "));
      await within(() => (noted().length >= count ? true : undefined), { poll: 100 });
      return noted();
    };
    // The cases before opened the form, put the focus in "Issue", and typed numbers and an address, and none of it searched.
    expect(await searched(0)).toEqual([]);
    await openForm();
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === 2`, "the two open issues");
    // Each letter is an input of its own, all in one task of the page, so the pause alone keeps the field from searching the first letters.
    await app.evaluate(`(() => { const field = document.getElementById("work-item-issue"); for (const letter of "scroll") { field.value += letter; field.dispatchEvent(new Event("input", { bubbles: true })); } })()`);
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#38" && ${GROUPS}.join() === "Found on GitHub"`, "the issue the search found, under Found on GitHub");
    expect(await rows()).toEqual([`#38 | ${SCROLL.title}`]);
    expect(await searched(1)).toEqual([search("scroll")]);
    await app.type("#work-item-issue", "s");
    expect(await searched(2)).toEqual([search("scroll"), search("scrolls")]);
    await press("Backspace");
    await app.until(`document.getElementById("work-item-issue").value === "scroll" && ${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#38"`, "the words before, with the answer the search gave them");
    // A wait that measures time on purpose: the field asks after a pause of 300 ms, so a second search for "scroll" would be noted within a second.
    await pause(1_000, "the second in which the field's pause of 300 ms would note a second search");
    expect(await searched(2)).toEqual([search("scroll"), search("scrolls")]);
    await press("Escape");
    await app.until(`document.getElementById("work-item-issue-list").hidden && document.getElementById("work-item-dialog").open`, "the list closed and the form open");
    await press("Escape");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("says under the field why a search was refused, and searches the same words again once they are typed again (scenario 6, round 1, finding 3)", async () => {
    writeFileSync(join(ghFolder, "search.exit"), "4");
    try {
      await openForm();
      await app.click("#work-item-issue");
      await app.until(`${ROWS}.length === 2`, "the two open issues");
      await app.type("#work-item-issue", "zebra");
      await app.until(`${issueSays} === "gh is not logged in to GitHub, so Owlery cannot search the issues: run \`gh auth login\` in a terminal, then type the words again" && document.getElementById("work-item-issues-foot").textContent === ""`, "the search's refusal under the field");
    } finally {
      rmSync(join(ghFolder, "search.exit"));
    }
    await press("Backspace");
    await app.type("#work-item-issue", "a");
    await app.until(`${ROWS}.length === 1 && ${ROWS}[0].querySelector(".number").textContent === "#38" && ${GROUPS}.join() === "Found on GitHub"`, "the same words searched again, and found");
    await press("Escape");
    await app.until(`document.getElementById("work-item-issue-list").hidden && document.getElementById("work-item-dialog").open`, "the list closed and the form open");
    await press("Escape");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("says under the field that gh is not logged in, with List again, which lists once gh answers, and every call of gh was a list or a read of issues, or the daemon's list of the repository's open pull requests (scenarios: gh cannot list; Owlery writes nothing to the issue)", async () => {
    writeFileSync(join(ghFolder, "list.exit"), "4");
    try {
      await openForm();
      await app.click("#work-item-issue");
      await app.until(`${issueSays} === "gh is not logged in to GitHub, so Owlery cannot list the issues: run \`gh auth login\` in a terminal, then list again" && !document.getElementById("work-item-issue-again").hidden && ${ROWS}.length === 0`, "that gh is not logged in, with List again");
    } finally {
      rmSync(join(ghFolder, "list.exit"));
    }
    await app.click("#work-item-issue-again");
    await app.until(`${ROWS}.length === 2 && document.getElementById("work-item-issue-again").hidden && ${issueSays} === ""`, "the two open issues, listed again");
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
    const calls = ghCalls();
    expect(calls.length).toBeGreaterThan(0);
    // The daemon looks for the pull request of each work item whose branch was pushed (`src/daemon/pull-request-find.ts#LIST_ARGS`), which reads and writes nothing of an issue.
    expect(calls.filter((call) => !call.startsWith("issue list ") && !call.startsWith("issue view ") && call !== ["pr", "list", ...LIST_ARGS].join(" "))).toEqual([]);
  });

  it("is left at rest by the hook after a case that failed with the Issue field's list open: Escape closes the list and then the form, and the next case opens the form", async () => {
    await openForm();
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === 2 && document.getElementById("work-item-issue").getAttribute("aria-expanded") === "true"`, "the two open issues, listed under the field");
    // The hook this file runs after each case, called as it is after a case that failed here.
    await atRestAfterFailure(() => app)({ task: { result: { state: "fail" } } } as unknown as TestContext);
    expect(await app.evaluate<boolean[]>(`[document.getElementById("work-item-dialog").open, document.getElementById("work-item-issue-list").hidden]`)).toEqual([false, true]);
    await openForm();
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("keeps the Issue field's list where the person scrolled it when the daemon's lists draw the field again, away from the highlighted row (issue #440)", async () => {
    // Twelve open issues, and the one assigned to the person above them, more rows than the list's five show, so the list scrolls. They are invented examples.
    const many = Array.from({ length: 12 }, (_, at) => ({ number: 100 + at, title: `Invented issue ${String(at + 1)}`, url: ISSUE_URL(100 + at), labels: [], assignees: [], updatedAt: "2026-11-20T09:00:00Z" }));
    writeFileSync(join(ghFolder, "list.json"), JSON.stringify(many));
    try {
      await openForm();
      await app.click("#work-item-issue");
      await app.until(`${ROWS}.length === 13`, "the issue assigned to the person and the twelve open issues under the field");
      await press("ArrowDown");
      await app.until(`${ROWS}[0].getAttribute("aria-selected") === "true"`, "the first issue highlighted");
      // The person scrolls the list to its end, away from the highlighted row, and the rows drawn so far carry a mark.
      const scrolled = await app.evaluate<number>(`(() => { const list = document.getElementById("work-item-issues"); list.scrollTop = list.scrollHeight; for (const row of ${ROWS}) row.dataset.drawnBefore = "yes"; return list.scrollTop; })()`);
      expect(scrolled).toBeGreaterThan(0);
      // A commit in a work item's worktree moves its branch, so the daemon sends its lists, and the window draws the field again.
      commitFile(join(clone.root, "project", slugFor(REDIRECT.title)), "moved-later.txt");
      await app.until(`${ROWS}.length === 13 && ${ROWS}.every((row) => row.dataset.drawnBefore === undefined)`, "the field drawn again at the daemon's lists");
      expect(await app.evaluate<number>(`document.getElementById("work-item-issues").scrollTop`)).toBe(scrolled);
      expect(await app.evaluate<boolean>(`${ROWS}[0].getAttribute("aria-selected") === "true" && document.activeElement === document.getElementById("work-item-issue")`)).toBe(true);
    } finally {
      writeFileSync(join(ghFolder, "list.json"), JSON.stringify([REDIRECT, EXPORT]));
    }
    await press("Escape");
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  });

  it("names the repository's setup before the creation and creates nothing before it does, and shows its pane's tab, its words on the line and its section in the view, which names the command and runs it again", async () => {
    // The two files stand untracked in the main checkout. The setup pane's process is the receiver too, so the setup runs until its pane is closed.
    writeFileSync(join(clone.repo, ".worktreeinclude"), "notes.txt\n");
    writeFileSync(join(clone.repo, ".worktreesetup"), "make setup\n");
    try {
      const TABS = `[...document.querySelectorAll("#tabs .tab .label")].map((label) => label.textContent).join(", ")`;
      const SAYS = `document.querySelector("#view-detail .setup .setup-says")?.textContent`;
      const COMMAND = `document.querySelector("#view-detail .setup .setup-command")?.textContent`;
      const RUN_AGAIN = `(document.querySelector("#view-detail .setup button")?.textContent ?? null)`;
      const SETUP_LINE = `document.getElementById("work-item-setup").textContent === "Copies the ignored files .worktreeinclude names from the main checkout." && !document.getElementById("work-item-approve-field").hidden && document.getElementById("work-item-approve-command").textContent === "make setup"`;
      const { name } = await openForm();
      await app.until(SETUP_LINE, "the setup under the name");
      // Create pressed at once after a key in the folder field, before the plan of the field's new text answers, creates nothing. The folder is set back in the same call, within the form's wait before it asks a plan, so the form asks no plan of the text with the slash, whose answer would clear the plan of the folder while Create is pressed below.
      const pressed = await app.evaluate<[string, boolean]>(`(() => {
        const field = document.getElementById("work-item-repo");
        const set = (folder) => { field.value = folder; field.dispatchEvent(new Event("input")); };
        set(${JSON.stringify(`${clone.repo}/`)});
        document.getElementById("work-item-create").click();
        const seen = [document.getElementById("work-item-error").textContent, document.getElementById("work-item-dialog").open];
        set(${JSON.stringify(clone.repo)});
        return seen;
      })()`);
      expect(pressed).toEqual(["Wait until the form shows what this folder's work item gets, its setup among it.", true]);
      await app.until(SETUP_LINE, "the setup under the name again");
      // The command runs only as the person approves it.
      await app.click("#work-item-approve");
      await create(name);
      await app.until(`${TABS} === "Setup, Shell"`, "the setup pane's tab before the shell's");
      await app.until(`${SAYS} === "The command has run for less than a minute." && ${COMMAND} === "Command: make setup"`, "the setup's section, naming the command");
      expect(await app.evaluate<string | null>(RUN_AGAIN)).toBeNull();
      const lineSetup = `[...document.querySelectorAll("#inbox-lines button.line")].find((line) => line.querySelector(".title")?.textContent === ${JSON.stringify(name)})?.querySelector(".setup")`;
      await app.click("#nav-inbox");
      await app.until(`${lineSetup}?.textContent === "Setting up"`, "Setting up on the line");
      await app.evaluate(`${lineSetup}.closest("button").click()`);
      await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(name)} && ${TABS} === "Setup, Shell"`, "the view again");
      // The person closes the setup pane, so its command did not end.
      await app.click("#tabs .tab:nth-child(1) .close");
      await app.until(`${SAYS} === "The setup pane ended before its command did." && ${RUN_AGAIN} === "Run setup again"`, "the setup failed, with a run again");
      expect(await app.evaluate<string>(TABS)).toBe("Shell");
      await app.click("#nav-inbox");
      await app.until(`${lineSetup}?.textContent === "Setup failed" && ${lineSetup}.classList.contains("failed")`, "Setup failed on the line");
      await app.evaluate(`${lineSetup}.closest("button").click()`);
      await app.until(`${RUN_AGAIN} === "Run setup again"`, "the view's run again");
      // The keyboard stays on the button as the daemon's lists draw the view (#1855's K6).
      await app.evaluate(`(() => { window.__held = document.querySelector("#view-detail .setup button"); window.__held.focus(); })()`);
      await pressRefresh(app, "page");
      await app.until(`!window.__held.isConnected`, "the view drawn anew");
      expect(await app.evaluate(`document.activeElement === document.querySelector("#view-detail .setup button")`)).toBe(true);
      await app.click("#view-detail .setup button");
      // The tabs stand in the order the panes started.
      await app.until(`${TABS} === "Shell, Setup" && document.querySelector("#tabs .tab.active .label")?.textContent === "Setup"`, "the new setup pane in front");
      await app.until(`${SAYS} === "The command has run for less than a minute." && ${RUN_AGAIN} === null`, "the setup running again");
    } finally {
      rmSync(join(clone.repo, ".worktreeinclude"));
      rmSync(join(clone.repo, ".worktreesetup"));
    }
  });

  it("offers the route and where its run ends on a repository on the owl chain, with each option's hint, a merge only into a base the branches the person merges do not match, and stores the route a creation sends (scenario 6)", async () => {
    // The main checkout holds Owlery's workflow, so the repository is on the owl chain, until the case ends.
    const workflow = join(clone.repo, ".github", "workflows", "owlery-inspection.yml");
    mkdirSync(join(clone.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(workflow, "name: inspection\n");
    try {
      // The form is opened on the clone's folder, which an earlier case typed, and which this case types where it runs alone.
      await app.click("#new-work-item");
      await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
      if ((await app.evaluate<string>(`document.getElementById("work-item-repo").value`)) !== clone.repo) {
        await app.evaluate(`document.getElementById("work-item-repo").select()`);
        await app.type("#work-item-repo", clone.repo);
      }
      const name = await app.evaluate<string>(`document.getElementById("work-item-title").placeholder`);
      await app.until(`[${JSON.stringify(later(`owlery/${name}`))}, ${JSON.stringify(later(`owlery/${name}-2`))}].includes(document.getElementById("work-item-branch").textContent)`, "the branch of the new opening's name");
      const fields = `document.getElementById("work-item-route-fields")`;
      await app.until(`!${fields}.hidden`, "the route's fields");
      const options = (id: string): Promise<string[]> => app.evaluate<string[]>(`[...document.getElementById(${JSON.stringify(id)}).options].map((option) => option.value + " | " + option.label)`);
      const choose = (id: string, value: string): Promise<unknown> => app.evaluate(`(() => { const menu = document.getElementById(${JSON.stringify(id)}); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      expect(await options("work-item-route")).toEqual(["whole | Whole Owl Chain", "left | Leave it to the orchestrator", "inspection | Inspection only", "review | Review only", "direct | Direct, no records"]);
      expect(await app.evaluate<string[]>(`[document.getElementById("work-item-route").value, document.getElementById("work-item-destination").value]`)).toEqual(["whole", "pull-request"]);
      expect(await text("work-item-route-hint")).toBe("Review rounds, the broad gate, and an inspection by an agent that built none of the work.");
      expect(await text("work-item-destination-hint")).toBe("Owlery opens the pull request once the inspection is cleared.");
      // The base is the remote's `main`, the clone's default branch, which the default pattern names, so no merge is offered.
      expect(await options("work-item-destination")).toEqual(["pull-request | Open the pull request", "stop | Stop at the branch"]);
      await choose("work-item-base", "feature");
      expect(await options("work-item-destination")).toEqual(["pull-request | Open the pull request", "stop | Stop at the branch", "merge | Merge into feature"]);
      await choose("work-item-destination", "merge");
      expect(await text("work-item-destination-hint")).toBe("Owlery merges the pull request into feature once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped. It never merges into a branch you merge: main.");
      await choose("work-item-route", "review");
      expect([await options("work-item-destination"), await text("work-item-route-hint")]).toEqual([["stop | Stop at the branch"], "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it."]);
      await choose("work-item-route", "direct");
      expect(await app.evaluate<boolean>(`document.getElementById("work-item-destination-field").hidden`)).toBe(true);
      await app.click("#work-item-register-only");
      expect(await app.evaluate<boolean>(`${fields}.hidden`)).toBe(true);
      await app.click("#work-item-register-only");
      await choose("work-item-route", "review");
      await create(name);
      const stored = JSON.parse(readFileSync(join(app.userData, "run", "repositories.json"), "utf8")) as { repositories: { workItems: { title: string; route: unknown }[] }[] };
      expect(stored.repositories[0]?.workItems.find((item) => item.title === name)?.route).toMatchObject({ route: "review", destination: "stop" });
    } finally {
      rmSync(join(clone.repo, ".github"), { recursive: true, force: true });
    }
  });

  it("says that a branch could not be fetched and since when the clone holds its commit, and still creates the work item there", async () => {
    renameSync(clone.origin, `${clone.origin}-moved-away`);
    const { name, worktree } = await openForm();
    await app.until(`document.getElementById("work-item-base-state").textContent.startsWith("origin/main could not be fetched (")`, "that origin/main could not be fetched");
    // The clone's branch moved at the fetch of the opening before, moments ago.
    expect(await text("work-item-base-state")).toContain(`). It starts as last fetched, at ${laterCommit.slice(0, 7)}, which the clone has held for less than a minute.`);
    await create(name);
    expect(headOf(worktree)).toBe(laterCommit);
    // The form said it before the creation, so the status line has nothing to add.
    expect(await app.evaluate<boolean>(`document.getElementById("status").classList.contains("notice")`)).toBe(false);
  });

  it("creates while the fetch is under way, and says in the status line that the branch could not be fetched", async () => {
    unanswering = unansweringOrigin(clone);
    const { name, worktree } = await openForm();
    await says("Fetching origin/main…");
    // The button does not wait for the fetch.
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-create").disabled`)).toBe(false);
    // The daemon gives the remote ten seconds, and the creation joins that fetch, so the view comes those ten seconds later and the wait holds them over the bound for a state.
    await create(name, STATE_MS + 10_000);
    expect(headOf(worktree)).toBe(laterCommit);
    const status = await text("status");
    expect(status.startsWith(`origin/main could not be fetched (origin did not answer in 10 seconds). It starts as last fetched, at ${laterCommit.slice(0, 7)}, which the clone has held for `)).toBe(true);
    expect(await app.evaluate<boolean>(`document.getElementById("status").classList.contains("notice")`)).toBe(true);
    expect(unanswering.started()).toHaveLength(1);
  });

  it("answers Browse with no folder in the background, and opens no dialog", async () => {
    // The system's dialog is replaced in the main process, so a handler that opened it would answer a folder and draw no sheet on the screen.
    await app.evaluateMain(
      `(electron.dialog.showOpenDialog = async () => { globalThis.owleryDialogsOpened = (globalThis.owleryDialogsOpened ?? 0) + 1; return { canceled: false, filePaths: ["/r/project"] }; }, true)`,
    );
    expect(await app.evaluate<string | null>("window.owlery.pickFolder()")).toBeNull();
    expect(await app.evaluateMain<number>("globalThis.owleryDialogsOpened ?? 0")).toBe(0);
  });
});
