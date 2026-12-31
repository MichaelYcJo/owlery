// layer: app
// The approval line in the built app. It starts the app once, in the
// background, on a temporary repository that holds the place for work
// records. The login shell is a script that names a script CLI, so no real
// `claude` runs, and no case presses the control that starts a chain. A second client of
// the daemon makes a work item with a shell's pane. In its worktree the file
// commits a file and writes the records a stage would write there: the
// routing that names the branch, and two round records. The daemon reads
// them at its next pass, and the view's right column and the inbox's preview
// draw the line. Another work item, made by a later case, has the records of
// an inspection committed on its branch as a chain commits them, and then one more
// commit, which lapses that inspection. One more work item stands in the run folder
// before the app starts, with a chain a daemon stored as stopped, so the
// view's foot has a chain's sentence to say. Two cases make a work item of a
// route each: one whose branch commits a routing that takes no inspection,
// and one the second client creates on the direct route. One more, whose routing
// names a crafter, takes a merge of the moved base and is then taken by it. The last case makes one more
// work item, whose branch commits Owlery's workflow, and opens a Claude Code
// pane in it, which carries the owl chain: the login shell, asked for that
// pane's command, stands in for its session, runs the built chain command's
// `start` and `owed` with the pane's variables, which hand round 1, and stays
// until the pane is closed.
// In the background the page raises nothing of the system's and keeps each
// notification in `window.__notifications` (src/renderer/notifier.ts), which
// the cases read.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { workflowText } from "../src/daemon/records-place";
import { DIRECT_ROUTE_LINE, REVIEW_ROUTE_LINE } from "../src/renderer/view/inspection";
import { REVIEWED_LINE } from "../src/renderer/view/inspection-words";
import { APPEARANCES, THEMES } from "../src/shared/appearance";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { RouteChoice } from "../src/shared/protocol-route";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { until } from "./waits";
import { KEYS } from "./built-app-presses";
import { commitInspection, roundRecord } from "./chain-roles";
import { branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** What a place of the line shows, as a person and a screen reader read it. */
interface Shown {
  role: string;
  mark: string[];
  name: string;
  note: string;
  label: string;
  inspection: string | null;
  /** Whether the rule that joins the place to the next stands after its name. */
  join: boolean;
}

/** The places the line of a work item with no route holds once the daemon has read the records, which hold no frame: the framer's skipped, the crafter's and the proofer's finished, the inspector's not started, a rule after each name but the inspector's, and the inspection's place in the inspector's. */
const EXPECTED: Shown[] = [
  { role: "framer", mark: ["skipped"], name: "Framer", note: "Skipped", label: "Framer: Skipped", inspection: null, join: true },
  { role: "crafter", mark: ["finished"], name: "Crafter", note: "1 commit", label: "Crafter: 1 commit", inspection: null, join: true },
  { role: "proofer", mark: ["finished"], name: "Proofer", note: "2 rounds", label: "Proofer: 2 rounds", inspection: null, join: true },
  { role: "inspector", mark: ["no-agent"], name: "Inspector", note: "Not started", label: "Inspector: Not started", inspection: "none", join: false },
];

/** The sentence of the chain the run folder holds for the work item that stands there before the app starts. */
const STORED_SAYS = "Review round 1 failed: the session was stopped at a request before it finished.";

/** The view's right column and the inbox's preview, each with the element its section stands in, which scrolls. */
const WHERE = { view: { detail: "#view-detail", column: "#view-scroll" }, preview: { detail: "#inbox-preview-detail", column: "#inbox-screen .preview-body" } } as const;

describe("the approval line in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  /** The work item whose line the records fill. */
  let workItem: WorkItem;
  /** The second client of the daemon: a work item of a title as the daemon last listed it, the pane the daemon started at a request, and a message it sends. */
  let second: { item(title: string): WorkItem | undefined; started(requestId: number): SessionInfo | undefined; send(message: ClientMessage): void; close(): void };
  /** Gives a work item a creation made its branch by a rename to its own name, through the second client, as a person gives a work item with no branch yet its branch, and gives the work item once the lists carry the branch. */
  const branched = async (item: WorkItem, requestId: number): Promise<WorkItem> => {
    second.send({ type: "renameWorkItem", requestId, id: item.id, title: item.title, branch: true });
    return until(() => {
      const now = second.item(item.title);
      return now?.branch ? now : undefined;
    }, `the work item ${item.title} given a branch`, { read: () => second.item(item.title) });
  };

  function script(name: string, body: string): string {
    const path = join(made.base, name);
    return standIn(path, body);
  }

  /** The approval sections under a part of the page, each with its heading's words, the route's words after them or null, and its places. */
  const sections = (within: string): Promise<{ head: string; route: string | null; places: Shown[] }[]> =>
    app.evaluate(
      `[...document.querySelectorAll(${JSON.stringify(`${within} section.approval`)})].map((section) => ({ head: section.querySelector("h3").firstChild.textContent, route: section.querySelector("h3 .route")?.textContent ?? null, places: [...section.querySelectorAll(".place")].map((place) => { const mark = place.querySelector(".state-icon"); return { role: place.dataset.role, mark: [...mark.classList].filter((name) => name !== "state-icon" && name !== "state"), name: place.querySelector(".name").textContent, note: place.querySelector(".note").textContent, label: mark.getAttribute("aria-label"), inspection: place.querySelector(".mark")?.dataset.inspection ?? null, join: place.querySelector(".join") !== null }; }) }))`,
    );

  /** Each width that runs past its box, the column's, the section's and each place's, with the box's own, and the places' widths where they do not share the line's width alike, with the section's room. */
  const overflows = (where: keyof typeof WHERE): Promise<{ room: number; over: string[] }> =>
    app.evaluate(`(() => {
      const column = document.querySelector(${JSON.stringify(WHERE[where].column)});
      const section = document.querySelector(${JSON.stringify(`${WHERE[where].detail} section.approval`)});
      const places = [...section.querySelectorAll(".place")];
      const boxes = [["column", column], ["section", section], ...places.map((place) => [place.dataset.role, place])];
      const line = section.querySelector(".places").getBoundingClientRect().width;
      const widths = places.map((place) => place.getBoundingClientRect().width);
      const shared = widths.every((width) => Math.abs(width - line / places.length) < 1) ? [] : ["places " + widths.map(Math.round).join(" ") + " of the line's " + Math.round(line)];
      return { room: section.clientWidth, over: [...boxes.filter(([, box]) => box.scrollWidth > box.clientWidth).map(([name, box]) => name + " " + box.scrollWidth + " in " + box.clientWidth), ...shared] };
    })()`);

  /** The rows of the view's commits that carry a mark, newest first, each by its hash with its marks: each mark's words, what it says to a pointer and to a screen reader, and the state of the inspection's place it carries, or null. */
  const commitMarksShown = (): Promise<[string, [string, string, string, string | null][]][]> =>
    app.evaluate(
      `[...document.querySelectorAll("#view-detail section.commits .commit")].map((row) => [row.querySelector(".hash").textContent, [...row.querySelectorAll(".commit-mark")].map((mark) => [mark.textContent, mark.title, mark.getAttribute("aria-label"), mark.querySelector(".mark")?.dataset.inspection ?? null])]).filter(([, marks]) => marks.length > 0)`,
    );
  /** The words a commit's marks say, as `view/facts.ts#commitLines` gives them. */
  const ROUND_1 = ["Round 1", "Review round 1 read the branch to this commit"] as const;
  const GATE_PASSED = ["Gate passed", "The broad gate passed at this commit"] as const;
  const CLEARED = ["Cleared", "The inspection cleared this commit"] as const;
  const LAPSED_IT = ["Lapsed it", "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records"] as const;
  /** A mark as `commitMarksShown` reads it. */
  const shownMark = ([words, says]: readonly [string, string], inspection: string | null = null): [string, string, string, string | null] => [words, says, says, inspection];

  /** A person's choice in one of the two controls of the sidebar's foot. */
  const choose = (control: "theme" | "appearance", choice: string): Promise<void> =>
    app.evaluate(`(() => { const choices = document.getElementById(${JSON.stringify(control)}); choices.value = ${JSON.stringify(choice)}; choices.dispatchEvent(new Event("change", { bubbles: true })); })()`);

  /** Opens a work item's view by one click on its line of the sidebar. */
  const openView = async ({ id, title }: WorkItem): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${id}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  };

  beforeAll(async () => {
    made = temporaryRepository();
    // The place for work records stands on the branch the work items are cut from.
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records");
    // The daemon runs the CLI at its start, to read its version: that run prints one and is no session, and no case of this file starts one.
    const cli = script("cli", `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    // The login shell: it names the stand-in, and a shell's pane it starts ends at once. Asked for a Claude Code pane's command, it stands in for the pane's session: it runs the chain command the pane's environment names, against the base the last case writes, notes what each call printed, and stays.
    const said = (name: string): string => `> '${join(made.base, name)}' 2>&1`;
    const base = `--base "$(cat '${join(made.base, "stand-in-base")}')"`;
    const session = `if [ "$3" = -c ] && [ "\${4#exec claude }" != "$4" ]; then "$OWLERY_CHAIN" start --automation yes ${base} ${said("stand-in-start")}; "$OWLERY_CHAIN" owed ${base} ${said("stand-in-owed")}; exec sleep 600; fi`;
    const shell = script("shell", `${session}\nprintf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    // A work item of the run folder, as a daemon that ran its chain stored it: the chain stopped, with its sentence. No case presses the control that starts a chain, and one the daemon holds is still said.
    const storedWorktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", storedWorktree);
    const stored = { id: 1, title: "Stored", branch: "owlery/stored", worktree: storedWorktree, createdAt: Date.now() - 60 * 60_000, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, chain: { state: "stopped", says: STORED_SAYS, stages: [], since: Date.now() - 60_000 } };
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: [stored] };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] })) });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the work item.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    const messages: ServerMessage[] = [];
    const create = (requestId: number, title: string): void => socket.send(JSON.stringify({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 }));
    second = {
      item: (title) => messages.flatMap((message) => (message.type === "ready" || message.type === "inbox" ? message.workItems : [])).filter((item) => item.title === title).at(-1),
      started: (requestId) => messages.flatMap((message) => (message.type === "started" && message.requestId === requestId ? [message.session] : [])).at(0),
      send: (message) => socket.send(JSON.stringify(message)),
      close: () => socket.close(),
    };
    const created = await new Promise<WorkItem>((resolve) => {
      socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        messages.push(message);
        if (message.type === "ready") create(1, "Alpha");
        if (message.type === "workItemCreated") resolve(message.workItem);
      });
    });
    workItem = await branched(created, 11);

    // One commit after the base, and the records a stage writes: the routing that names the branch, and two rounds.
    commitFile(workItem.worktree, "login.ts");
    const directory = join(workItem.worktree, "agentory", "threads", "1-alpha");
    mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
    writeFileSync(join(directory, "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${workItem.branch} |\n`);
    for (const round of [1, 2]) writeFileSync(join(directory, "trail", "rounds", `round-${round}.md`), `# Round ${round}\n`);

    await openView(workItem);
    await app.until(`document.querySelector('#view-detail section.approval .place[data-role="proofer"] .note')?.textContent === "2 rounds" && document.querySelector('#view-detail section.approval .place[data-role="crafter"] .note')?.textContent === "1 commit"`, "the line as the records and the commit give it");
  }, 120_000);

  afterAll(async () => {
    second?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it('draws one section headed "Approval line" in the view\'s right column and in the inbox\'s preview for a work item that carries no route, with no route\'s words and the framer\'s, the crafter\'s, the proofer\'s and the inspector\'s places in order, the framer\'s skipped while its records hold no frame, each with its mark, its name and its note, and the inspection\'s place in the inspector\'s (S4)', async () => {
    expect(second.item("Alpha")?.route).toBeUndefined();
    expect(await sections("#view-detail")).toEqual([{ head: "Approval line", route: null, places: EXPECTED }]);
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector("#inbox-preview-detail section.approval")`, "the preview with its approval line");
    expect(await sections("#inbox-preview-detail")).toEqual([{ head: "Approval line", route: null, places: EXPECTED }]);
    // The section stands after what the agent says and before the decisions, and this work item has neither: it is the first of the preview's.
    expect(await app.evaluate<string>(`document.querySelector("#inbox-preview-detail > section").className`)).toBe("approval");
  });

  /** Each width that runs past its box in the view and in the preview, in every theme and in each appearance, where `show` brings in front the view's and then the preview's approval line. */
  const overflowsEverywhere = async (show: (where: keyof typeof WHERE) => Promise<void>): Promise<string[]> => {
    const found: string[] = [];
    for (const where of ["view", "preview"] as const) {
      await show(where);
      for (const theme of THEMES) {
        for (const appearance of APPEARANCES) {
          await choose("theme", theme);
          await choose("appearance", appearance);
          await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)} && document.documentElement.dataset.appearance === ${JSON.stringify(appearance)}`, `the window in ${theme}, ${appearance}`);
          const { room, over } = await overflows(where);
          // A section that is not laid out has no width, and nothing runs past nothing.
          expect(room).toBeGreaterThan(0);
          found.push(...over.map((line) => `${where}, ${theme} ${appearance}: ${line}`));
        }
      }
    }
    return found;
  };

  it("keeps the section and each place within its column, and the places sharing the line's width alike, in every theme and in each appearance, in the view and in the preview", async () => {
    const found = await overflowsEverywhere(async (where) => {
      if (where === "view") {
        await openView(workItem);
        await app.until(`document.querySelector("#view-detail section.approval")`, "the view with its approval line");
      } else {
        await app.click("#nav-inbox");
        await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector("#inbox-preview-detail section.approval")`, "the preview with its approval line");
      }
    });
    expect(found).toEqual([]);
  });

  /** A work item the second client creates, on the route given or on none, once the lists carry it with its branch. */
  const createBranched = async (title: string, requestId: number, route?: RouteChoice): Promise<WorkItem> => {
    second.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24, ...(route === undefined ? {} : { route }) });
    return branched(await until(() => second.item(title), `the work item ${title} in the second client's lists`), requestId + 20);
  };

  it('draws, for a work item whose committed routing, as the daemon writes it for "Review only" with `Planning` reading the session, takes no inspection, the four places with the framer\'s and the inspector\'s skipped and no button, the words "Review only" after the heading, and in the inspector\'s place the inspection\'s place, which draws nothing and keeps its room, with no rule after it, in the view and in the preview, and keeps the places within the column, sharing the line\'s width alike, in every theme and appearance; its view\'s foot draws nothing in the inspection\'s place and says at its head that the route takes no inspection, before its round and once its round holds (#442; S1, S3)', async () => {
    const beta = await createBranched("Beta", 4);
    commitFile(beta.worktree, "search.ts");
    const directory = join(beta.worktree, "agentory", "threads", "2-beta");
    mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
    // The routing the daemon's own writer gives a work item made through the form on "Review only": `Planning` and `Implementation` read the session.
    const today = dayOf(Date.now());
    const routing = routingText("2-beta", beta.branch!, today, null, { route: "review", destination: "stop", answered: today });
    expect(routing).toContain("| Planning | the session |");
    writeFileSync(join(directory, "routing.md"), routing);
    git(beta.worktree, "add", "--all");
    git(beta.worktree, "commit", "--quiet", "-m", "chore: declare the routing of the work item");
    const routed = git(beta.worktree, "rev-parse", "HEAD").trim();
    await until(() => second.item("Beta")?.route?.route === "review" || undefined, "Beta's committed routing read on the review alone", { read: () => second.item("Beta")?.route });
    expect(second.item("Beta")?.route).toEqual({ route: "review", destination: "stop" });
    // Before its round the foot says the route's words at its head, with no sentence of the inspection under it, and the place draws nothing.
    const foot = `[document.querySelector("#view-inspection .mark").dataset.inspection, document.getElementById("view-inspection-head").textContent, document.getElementById("view-inspection-why").textContent]`;
    await openView(beta);
    await app.until(`document.getElementById("view-inspection-head").textContent === ${JSON.stringify(REVIEW_ROUTE_LINE)}`, "the view's foot of the work item on the review alone before its round");
    expect(await app.evaluate(foot)).toEqual(["untaken", REVIEW_ROUTE_LINE, ""]);
    writeFileSync(join(directory, "trail", "rounds", "round-1.md"), roundRecord("# Review round 1: 2-beta", `${routed} against main`));
    git(beta.worktree, "add", "--all");
    git(beta.worktree, "commit", "--quiet", "-m", "chore: record review round 1");
    // Once its round holds, the head says the review's words, as the line's second row does.
    await app.until(`document.getElementById("view-inspection-head").textContent === ${JSON.stringify(REVIEWED_LINE)}`, "the view's foot of the work item on the review alone once its round holds");
    expect(await app.evaluate(foot)).toEqual(["untaken", REVIEWED_LINE, ""]);
    // The crafter's place counts the commit of the file alone: the routing's commit and the round's change the work item's directory alone (#570 S3). The framer's and the inspector's places are out of the route, and nothing says of them.
    const places: Shown[] = [
      { role: "framer", mark: ["skipped"], name: "Framer", note: "Skipped", label: "Framer: Skipped", inspection: null, join: true },
      { role: "crafter", mark: ["finished"], name: "Crafter", note: "1 commit", label: "Crafter: 1 commit", inspection: null, join: true },
      { role: "proofer", mark: ["finished"], name: "Proofer", note: "1 round", label: "Proofer: 1 round", inspection: null, join: true },
      { role: "inspector", mark: ["skipped"], name: "Inspector", note: "Skipped", label: "Inspector: Skipped", inspection: "untaken", join: false },
    ];
    const drawn = (within: string): string => `document.querySelector('${within} section.approval .place[data-role="proofer"] .note')?.textContent === "1 round" && document.querySelector('${within} section.approval .place[data-role="crafter"] .note')?.textContent === "1 commit"`;
    await app.until(drawn("#view-detail"), "the view's line as the routing, the round and the commits give it");
    expect(second.item("Beta")?.roles).toEqual({ planning: "the session", implementation: "the session" });
    expect(await sections("#view-detail")).toEqual([{ head: "Approval line", route: "Review only", places }]);
    // A skipped place is no button, and the places the records say are.
    expect(await buttons("#view-detail")).toEqual([
      ["framer", false, false],
      ["crafter", true, false],
      ["proofer", true, false],
      ["inspector", false, false],
    ]);
    // The inspector's place holds the inspection's place, which draws no disc and no edge and keeps its room, as on a line of a route that takes no inspection.
    const room = `(() => { const mark = getComputedStyle(document.querySelector('#view-detail section.approval .place[data-role="inspector"] .mark')); return [mark.display, parseFloat(mark.width) > 0, mark.backgroundImage, mark.boxShadow]; })()`;
    expect(await app.evaluate(room)).toEqual(["block", true, "none", "none"]);
    // The route's words take the form of the sum after the heading "Changes": the faint ink at weight 500.
    await app.until(`document.querySelector("#view-detail section.files h3 .sum")`, "the view's changes with their sum");
    const form = (selector: string): string => `(() => { const style = getComputedStyle(document.querySelector(${JSON.stringify(selector)})); return [style.color, style.fontWeight]; })()`;
    const sum = await app.evaluate<string[]>(form("#view-detail section.files h3 .sum"));
    expect(sum[1]).toBe("500");
    expect(await app.evaluate(form("#view-detail section.approval h3 .route"))).toEqual(sum);
    await preview(beta);
    await app.until(drawn("#inbox-preview-detail"), "the preview's line as the routing, the round and the commits give it");
    expect(await sections("#inbox-preview-detail")).toEqual([{ head: "Approval line", route: "Review only", places }]);
    const found = await overflowsEverywhere(async (where) => {
      if (where === "view") {
        await openView(beta);
        await app.until(drawn("#view-detail"), "the view of the work item on the review alone");
      } else {
        await preview(beta);
        await app.until(drawn("#inbox-preview-detail"), "the preview of the work item on the review alone");
      }
    });
    expect(found).toEqual([]);
  });

  it("draws the crafter's place Not started, a mark and no button, on a commit of records and on a merge of the moved base, then as the one commit of code beside it, and still so once the base took the branch by a merge commit; and no sheet's tab stands before the code does (S1, S2, S4 of #590)", async () => {
    const zeta = await createBranched("Zeta", 6);
    const today = dayOf(Date.now());
    const directory = join(zeta.worktree, "agentory", "threads", "3-zeta");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("3-zeta", zeta.branch!, today, null, { route: "whole", destination: "pull-request", answered: today }, 590, new Map(), null, true));
    git(zeta.worktree, "add", "--all");
    git(zeta.worktree, "commit", "--quiet", "-m", "chore: hand over the issue");
    /** The crafter's place, whether it is a button and whether the sheet's tab stands, once the lists carry the branch at its head and the base's distance given. */
    const placeOnce = async (aheadOfBase: number, note: string): Promise<{ place: Shown | undefined; button: boolean; tab: boolean }> => {
      const head = git(zeta.worktree, "rev-parse", "HEAD").trim();
      await until(() => (second.item("Zeta")?.branchHead === head && second.item("Zeta")?.aheadOfBase === aheadOfBase) || undefined, "Zeta read at its head", { read: () => second.item("Zeta") });
      await openView(zeta);
      // The fact "Base" is drawn from the same lists as the place, and each act changes its count, so the note read beside it is the one those lists give.
      await app.until(`document.getElementById("view-fact-list").textContent.includes(${JSON.stringify(`main · ${String(aheadOfBase)} ahead`)}) && document.querySelector('#view-detail section.approval .place[data-role="crafter"] .note')?.textContent === ${JSON.stringify(note)}`, `the crafter's place of Zeta as ${note}, beside a base it is ${String(aheadOfBase)} ahead of`);
      return {
        place: (await sections("#view-detail"))[0]?.places.find(({ role }) => role === "crafter"),
        button: (await buttons("#view-detail")).find(([role]) => role === "crafter")?.[1] === true,
        tab: await app.evaluate<boolean>(`(() => { const tab = document.querySelector("#place-tabs .tab.back"); return tab !== null && tab.getClientRects().length > 0; })()`),
      };
    };
    const notStarted = { place: { role: "crafter", mark: ["no-agent"], name: "Crafter", note: "Not started", label: "Crafter: Not started", inspection: null, join: true }, button: false, tab: false };
    const built = { place: { role: "crafter", mark: ["finished"], name: "Crafter", note: "1 commit", label: "Crafter: 1 commit", inspection: null, join: true }, button: true };
    expect(await placeOnce(1, "Not started")).toEqual(notStarted);
    commitFile(made.repo, "zeta-base.ts");
    git(zeta.worktree, "merge", "--quiet", "--no-edit", "main");
    expect(await placeOnce(2, "Not started")).toEqual(notStarted);
    commitFile(zeta.worktree, "zeta.ts");
    expect(await placeOnce(3, "1 commit")).toMatchObject(built);
    git(made.repo, "merge", "--quiet", "--no-ff", "--no-edit", zeta.branch!);
    expect(await placeOnce(0, "1 commit")).toMatchObject(built);
  });

  it("draws no approval section in the view or in the preview of a work item created on the direct route, which the daemon sends with what its records say, and draws nothing in its inspection's place: the line keeps the place's room and says that the route takes no inspection, and the preview and the view's foot say it with no drawing and no sentence of the inspection under the foot's head (#442)", async () => {
    const direct = await createBranched("Epsilon", 5, { route: "direct", destination: null });
    commitFile(direct.worktree, "direct.ts");
    await until(() => second.item("Epsilon")?.newCommits === 1 || undefined, "Epsilon read with its one commit", { read: () => second.item("Epsilon") });
    expect(second.item("Epsilon")).toMatchObject({ route: { route: "direct", destination: null }, newCommits: 1, recorded: { framed: false, rounds: 0, gate: null, verdict: null } });
    // The commits stand in the same column, so the column is drawn for the work item when the section is looked for.
    await openView(direct);
    await app.until(`document.querySelector("#view-detail section.commits")`, "the view's commits of the work item on the direct route");
    expect(await app.evaluate<number>(`document.querySelectorAll("#view-detail section.approval").length`)).toBe(0);
    await preview(direct);
    await app.until(`document.querySelector("#inbox-preview-detail section.commits")`, "the preview's commits of the work item on the direct route");
    expect(await app.evaluate<number>(`document.querySelectorAll("#inbox-preview-detail section.approval").length`)).toBe(0);
    await app.until(`document.getElementById("inbox-preview-mark-words").textContent === ${JSON.stringify(DIRECT_ROUTE_LINE)}`, "the preview's words of the work item on the direct route");
    await openView(direct);
    await app.until(`document.getElementById("view-inspection-head").textContent === ${JSON.stringify(DIRECT_ROUTE_LINE)}`, "the view's foot of the work item on the direct route");
    const untaken = ["untaken", DIRECT_ROUTE_LINE];
    expect(await inspectionsOf(direct.id)).toEqual({ line: untaken, preview: untaken, previewWords: DIRECT_ROUTE_LINE, view: untaken, viewHead: DIRECT_ROUTE_LINE, says: "", buttons: [], inspector: null });
    expect(await app.evaluate(`document.getElementById("view-inspection-why").textContent`)).toBe("");
    // The line's place keeps its room and draws no disc and no edge; the preview's and the foot's take no room.
    const forms = `(() => {
      const style = (selector) => getComputedStyle(document.querySelector(selector));
      const line = style('#inbox-lines button[data-work-item="${String(direct.id)}"] .mark');
      return [line.display, parseFloat(line.width) > 0, line.backgroundImage, line.backgroundColor, line.boxShadow, style("#inbox-screen .mark-slot .mark").display, style("#view-inspection .mark").display];
    })()`;
    expect(await app.evaluate(forms)).toEqual(["block", true, "none", "rgba(0, 0, 0, 0)", "none", "none", "none"]);
  });

  /** The inspection's place where the window shows the work item's inspection, each as its form and its words, or null where it is not drawn: the line of the inbox, the preview and the words beside it, the view's foot with the words at its head, the chain's sentence and the words of each button it shows, and the inspector's place of the view's approval line with its note. */
  const inspectionsOf = (id: number): Promise<Record<string, unknown>> =>
    app.evaluate(`(() => {
      const shown = (place) => (place ? [place.dataset.inspection, place.getAttribute("aria-label")] : null);
      const inspector = document.querySelector('#view-detail section.approval .place[data-role="inspector"]');
      return {
        line: shown(document.querySelector('#inbox-lines button[data-work-item="${String(id)}"] .mark')),
        preview: shown(document.querySelector("#inbox-screen .mark-slot .mark")),
        previewWords: document.getElementById("inbox-preview-mark-words").textContent,
        view: shown(document.querySelector("#view-inspection .mark")),
        viewHead: document.getElementById("view-inspection-head").textContent,
        says: document.getElementById("inspection-says").textContent,
        buttons: [...document.querySelectorAll("#view-inspection button")].filter((button) => button.closest("[hidden]") === null).map((button) => button.textContent),
        inspector: inspector ? [shown(inspector.querySelector(".mark")), inspector.querySelector(".note").textContent, [...inspector.querySelector(".state-icon").classList].filter((name) => name !== "state-icon" && name !== "state")] : null,
      };
    })()`);

  /** Shows a work item in the inbox's preview, by the keyboard's place on its line. */
  const preview = async ({ id, title }: WorkItem): Promise<void> => {
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('#inbox-lines button[data-work-item="${String(id)}"]')`, `the line of ${title}`);
    await app.evaluate(`document.querySelector('#inbox-lines button[data-work-item="${String(id)}"]').focus()`);
    await app.until(`document.querySelector('#inbox-screen [data-part="preview-title"]')?.textContent === ${JSON.stringify(title)}`, `the preview of ${title}`);
  };

  /** The work item whose branch the next case clears and the one after it lapses, and the commit its inspection names. */
  let gamma: WorkItem;
  let clearedAt: string;

  it("lights the inspection where the inspection holds at the branch's head, on the work item's line, in the preview and at the view's foot, each with the words Cleared at and the cleared commit, with no sentence of a chain and nothing to press at the foot, and marks the inspector's place finished", async () => {
    second.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Gamma", kind: "shell", cols: 80, rows: 24 });
    gamma = await branched(await until(() => second.item("Gamma"), "the work item Gamma in the second client's lists"), 12);
    clearedAt = commitInspection(gamma.worktree, { workItem: "1795396353-gamma", branch: branchOf(gamma), base: gamma.baseCommit! });
    await until(() => second.item("Gamma")?.inspection?.state === "cleared" || undefined, "Gamma's inspection read cleared", { read: () => second.item("Gamma")?.inspection });
    expect(second.item("Gamma")?.inspection).toEqual({ state: "cleared", commit: clearedAt, why: null });
    const words = `Cleared at ${clearedAt.slice(0, 7)}`;
    await preview(gamma);
    await app.until(`document.getElementById("inbox-preview-mark-words").textContent === ${JSON.stringify(words)}`, "the preview's words of the inspection");
    await openView(gamma);
    await app.until(`document.getElementById("view-inspection-head").textContent === ${JSON.stringify(words)}`, "the view's foot with the inspection");
    expect(await inspectionsOf(gamma.id)).toEqual({
      line: ["cleared", words],
      preview: ["cleared", words],
      previewWords: words,
      view: ["cleared", words],
      viewHead: words,
      says: "",
      buttons: [],
      inspector: [["cleared", words], "Cleared", ["finished"]],
    });
    // The view's commits mark the commit round 1 read, the routing's, and the commit the gate's run and the verdict name, which carries the inspection's place, lit (#426).
    const short = (commit: string): string => git(gamma.worktree, "rev-parse", "--short", commit).trim();
    await app.until(`document.querySelectorAll("#view-detail section.commits .commit-mark").length === 3`, "the marks of the view's commits");
    expect(await commitMarksShown()).toEqual([
      [short(clearedAt), [shownMark(GATE_PASSED), shownMark(CLEARED, "cleared")]],
      [short(`${clearedAt}~1`), [shownMark(ROUND_1)]],
    ]);
  });

  it("parts the inspection in two once a commit lands after it, on the line, in the preview and at the view's foot, with the words Inspection lapsed and the cleared commit: the line waits and says Inspection lapsed in its second row, the window notifies of the lapsed inspection, the foot says the inspection's sentence under its head and offers New inspection, and the inspector's place waits with the inspection's sentence under the line", async () => {
    // The inbox is in front, so the person is not looking at the work item, and the window tells of the inspection that lapsed.
    await preview(gamma);
    const line = `#inbox-lines button[data-work-item="${String(gamma.id)}"]`;
    const lapsedBy = commitFile(gamma.worktree, "after-the-inspection.ts");
    await app.until(`document.querySelector('${line} .says')?.textContent === "Inspection lapsed"`, "the lapsed inspection in the line's second row");
    expect(await app.evaluate(`document.querySelector('${line} .state-icon').classList.contains("waiting")`)).toBe(true);
    expect(await app.evaluate(`window.__notifications.filter((told) => told.body === "Inspection lapsed").map((told) => told.title)`)).toEqual(["Gamma"]);
    const words = `Inspection lapsed, cleared at ${clearedAt.slice(0, 7)}`;
    await openView(gamma);
    await app.until(`document.getElementById("view-inspection-head").textContent === ${JSON.stringify(words)}`, "the view's foot with the lapsed inspection");
    const why = second.item("Gamma")?.inspection?.why;
    expect(why).toBe(`\`after-the-inspection.ts\` changed after the cleared commit \`${clearedAt.slice(0, 7)}\`.`);
    const inView = await inspectionsOf(gamma.id);
    expect([inView.view, inView.viewHead, inView.says, inView.buttons, inView.inspector]).toEqual([["lapsed", words], words, "", ["New inspection"], [["lapsed", words], "Inspection lapsed", ["waiting"]]]);
    // "Inspection lapsed" is wider than the inspector's place, so it breaks between its words, and the section and each place stay within the view's right column.
    expect((await overflows("view")).over).toEqual([]);
    // The inspection's sentence stands under the head, in the foot.
    expect(await app.evaluate(`[document.getElementById("view-inspection-head").nextElementSibling.id, document.getElementById("view-inspection-why").textContent]`)).toEqual(["view-inspection-why", why]);
    expect(await app.evaluate(`[...document.querySelectorAll("#view-detail section.approval .under")].map((under) => [under.className, under.textContent])`)).toEqual([["under", `Inspector: ${why}`]]);
    // The commit after the cleared one says it lapsed the inspection, and the cleared commit's place is parted (#426).
    const short = (commit: string): string => git(gamma.worktree, "rev-parse", "--short", commit).trim();
    await app.until(`document.querySelectorAll("#view-detail section.commits .commit-mark").length === 4`, "the marks of the view's commits, the lapse among them");
    expect(await commitMarksShown()).toEqual([
      [short(lapsedBy), [shownMark(LAPSED_IT)]],
      [short(clearedAt), [shownMark(GATE_PASSED), shownMark(CLEARED, "lapsed")]],
      [short(`${clearedAt}~1`), [shownMark(ROUND_1)]],
    ]);
    // The drawing is the inspection's, parted by the page's two clips, under the theme's light that takes the red out.
    expect(
      await app.evaluate(`(() => {
        const place = document.querySelector("#view-inspection .mark");
        const halves = ["::before", "::after"].map((half) => getComputedStyle(place, half));
        return [getComputedStyle(place).filter.includes("grayscale"), halves.map((half) => half.clipPath.startsWith("polygon(") && half.backgroundImage.includes("owl.svg")), halves[0].clipPath !== halves[1].clipPath];
      })()`),
    ).toEqual([true, [true, true], true]);
    await preview(gamma);
    await app.until(`document.getElementById("inbox-preview-mark-words").textContent === ${JSON.stringify(words)}`, "the preview's words of the lapsed inspection");
    const inInbox = await inspectionsOf(gamma.id);
    expect([inInbox.line, inInbox.preview, inInbox.previewWords]).toEqual([["lapsed", words], ["lapsed", words], words]);
  });

  /** Each row of the commits under a part of the page that carries two marks or more, by its hash: the width its subject is drawn at, the width of the subject's first word in the subject's face, and each two of its parts that overlap and each part that runs past the row, by its class or a mark's words. */
  const commitRowsLaidOut = (detail: string): Promise<{ hash: string; subject: number; firstWord: number; over: string[] }[]> =>
    app.evaluate(`[...document.querySelectorAll(${JSON.stringify(`${detail} section.commits .commit`)})].filter((row) => row.querySelectorAll(".commit-mark").length >= 2).map((row) => {
      const subject = row.querySelector(".subject");
      const probe = document.createElement("span");
      probe.textContent = subject.textContent.split(" ")[0];
      probe.style.cssText = "position: absolute; white-space: nowrap; font: " + getComputedStyle(subject).font;
      document.body.append(probe);
      const firstWord = probe.getBoundingClientRect().width;
      probe.remove();
      const box = row.getBoundingClientRect();
      const parts = [...row.querySelectorAll(".hash, .subject, .commit-mark, .counts, .age")].map((part) => [part.classList.contains("commit-mark") ? part.textContent : part.classList[0], part.getBoundingClientRect()]);
      const over = [];
      for (const [name, rect] of parts) if (rect.left < box.left - 0.5 || rect.right > box.right + 0.5) over.push(name + " past the row");
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
        const [a, ra] = parts[i];
        const [b, rb] = parts[j];
        if (ra.left < rb.right - 0.5 && rb.left < ra.right - 0.5 && ra.top < rb.bottom - 0.5 && rb.top < ra.bottom - 0.5) over.push(a + " over " + b);
      }
      return { hash: row.querySelector(".hash").textContent, subject: subject.getBoundingClientRect().width, firstWord, over };
    })`);

  it("draws, on the row of a commit with two marks, the commit's subject at least as wide as its first word beside its marks, each mark whole, and no part of the row over another or past the row, in every theme and in each appearance, in the view and in the preview (#426)", async () => {
    const found: string[] = [];
    for (const where of ["view", "preview"] as const) {
      if (where === "view") await openView(gamma);
      else await preview(gamma);
      for (const theme of THEMES) {
        for (const appearance of APPEARANCES) {
          await choose("theme", theme);
          await choose("appearance", appearance);
          await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)} && document.documentElement.dataset.appearance === ${JSON.stringify(appearance)}`, `the window in ${theme}, ${appearance}`);
          const rows = await commitRowsLaidOut(WHERE[where].detail);
          // The cleared commit carries the gate's mark and the verdict's, so a row of two marks stands in each.
          expect(rows.length).toBeGreaterThan(0);
          for (const row of rows) {
            if (!(row.subject >= row.firstWord - 0.5)) found.push(`${where}, ${theme} ${appearance}: ${row.hash}'s subject is ${String(Math.round(row.subject))} wide, its first word ${String(Math.round(row.firstWord))}`);
            found.push(...row.over.map((line) => `${where}, ${theme} ${appearance}: ${row.hash}: ${line}`));
          }
        }
      }
    }
    expect(found).toEqual([]);
  });

  /** The view's approval line as a press reaches it: each place's role, whether it is a button, and whether that button is the picked one. */
  const buttons = (within: string): Promise<[string, boolean, boolean][]> =>
    app.evaluate(`[...document.querySelectorAll(${JSON.stringify(`${within} section.approval .place`)})].map((place) => { const button = place.querySelector("button.press"); return [place.dataset.role, button !== null, button?.getAttribute("aria-current") === "true"]; })`);
  /** The sheet as a press of a place leaves it: whether it is in front with its tab, the names of its marked lines, how many round parts are marked, the sentence of a role with no stage, the words of the lit marks of the view's commits, and whether the first marked part, or that sentence, stands in the sheet's view. */
  const picked = (): Promise<{ front: boolean; marked: string[]; rounds: number; none: string | null; lit: string[]; inView: boolean }> =>
    app.evaluate(`(() => {
      const back = document.getElementById("back");
      const first = back.querySelector(".marked, .no-stage");
      const box = back.getBoundingClientRect();
      const at = first?.getBoundingClientRect();
      return {
        front: !back.hidden && document.querySelector("#place-tabs .tab.back")?.classList.contains("active") === true,
        marked: [...back.querySelectorAll(".stage.marked > .name")].map((name) => name.textContent),
        rounds: back.querySelectorAll(".round.marked").length,
        none: back.querySelector(".no-stage")?.textContent ?? null,
        lit: [...document.querySelectorAll("#view-detail section.commits .commit-mark.lit")].map((mark) => mark.textContent),
        inView: at === undefined ? false : at.top >= box.top - 0.5 && at.top < box.bottom,
      };
    })()`);

  it("makes each place of the view that has started a button and no place not started or skipped, and none in the preview; a press of one puts the inspection sheet in front with the role's stages marked, the first in view, the place picked and the view's commit marks of those stages lit, a press of another moves the marks, a role with no stage says so at the sheet's head, the place takes the ring and Return presses it, the place keeps the keyboard when a list draws the column again, and the preview lights no mark (#425)", async () => {
    // The first work item's framer is skipped and its inspector has not started: neither place is a button.
    await openView(workItem);
    await app.until(`document.querySelector('#view-detail section.approval .place[data-role="proofer"] button.press')`, "the view's places as buttons");
    expect(await buttons("#view-detail")).toEqual([
      ["framer", false, false],
      ["crafter", true, false],
      ["proofer", true, false],
      ["inspector", false, false],
    ]);
    // The lapsed work item's view, with its pane in front.
    await openView(gamma);
    await app.until(`document.querySelector("#tabs .tab .label")`, "the lapsed work item's pane tab");
    await app.click("#tabs .tab .label");
    await app.until(`document.getElementById("back").hidden`, "the pane in front");
    await app.click('#view-detail section.approval .place[data-role="proofer"] button.press');
    // The press puts the sheet in front, which then waits for the daemon's two answers (#1614).
    await app.until(`!document.getElementById("back").hidden && document.querySelector("#place-tabs .tab.back.active")`, "the inspection sheet in front, by the press of the proofer's place");
    await app.until(`document.querySelector("#back .back-head")`, "the sheet drawn from the records and the ledger, once the daemon answered both");
    await app.until(`document.querySelector("#back .round.marked")`, "the proofer's round marked on the sheet");
    expect(await picked()).toEqual({ front: true, marked: ["Round 1"], rounds: 1, none: null, lit: ["Round 1"], inView: true });
    expect((await buttons("#view-detail")).find(([role]) => role === "proofer")).toEqual(["proofer", true, true]);
    // The picked place, the lit mark, the marked line and the marked round's title take the ground of the sheet's tab in front, the selected ground, with its edge.
    const selected = await app.evaluate<string[]>(`(() => { const style = getComputedStyle(document.querySelector("#place-tabs .tab.back.active")); return [style.backgroundColor, style.boxShadow]; })()`);
    expect(
      await app.evaluate(`["#view-detail .place.picked > .press", "#view-detail .commit-mark.lit", "#back .stage.marked", "#back .round.marked > .caption"].map((selector) => { const style = getComputedStyle(document.querySelector(selector)); return [style.backgroundColor, style.boxShadow]; })`),
    ).toEqual([selected, selected, selected, selected]);
    // The selected edge stands left of the text and never over it: each marked line's, title's and finding's ground reaches past its text's left by more than the edge's 2px, and its text stands where an unmarked line's does, at the left of the sheet's column of stages.
    const edges = await app.evaluate<[boolean, boolean][]>(`(() => { const column = document.querySelector("#back .stages .columns").getBoundingClientRect().left; return [...document.querySelectorAll("#back .stage.marked, #back .round.marked > .caption, #back .round.marked .finding")].map((marked) => { const range = document.createRange(); range.selectNodeContents(marked); const text = range.getBoundingClientRect().left; return [text - marked.getBoundingClientRect().left > 2, Math.abs(text - column) < 0.5]; }); })()`);
    expect(edges.length).toBeGreaterThanOrEqual(2);
    expect(edges).toEqual(edges.map(() => [true, true]));
    // The place's button fills its place, so a place that is a button holds its mark, its name and its note where a place that is none holds them.
    expect(await app.evaluate(`(() => { const place = document.querySelector('#view-detail .place[data-role="proofer"]'); const [outer, inner] = [place, place.querySelector(".press")].map((box) => box.getBoundingClientRect()); return [outer.left, outer.top, outer.width, outer.height].map((value, at) => Math.abs(value - [inner.left, inner.top, inner.width, inner.height][at]) < 0.5); })()`)).toEqual([true, true, true, true]);
    await app.click('#view-detail section.approval .place[data-role="inspector"] button.press');
    await app.until(`document.querySelector("#back .round.marked") === null && document.querySelector("#back .stage.marked")`, "the sheet with the inspector's stages marked");
    expect(await picked()).toEqual({ front: true, marked: ["Broad gate", "Inspector"], rounds: 0, none: null, lit: ["Lapsed it", "Gate passed", "Cleared"], inView: true });
    // The crafter's place says the branch's commits, and no record of its stages stands at the head.
    const head = git(gamma.worktree, "rev-parse", "--short=7", "HEAD").trim();
    await app.click('#view-detail section.approval .place[data-role="crafter"] button.press');
    await app.until(`document.querySelector("#back .no-stage")`, "the sentence of the crafter with no stage");
    expect(await picked()).toEqual({ front: true, marked: [], rounds: 0, none: `The records at ${head} hold no stage of the crafter's.`, lit: [], inView: true });
    // The keyboard: the proofer's place takes the ring, and Return presses it.
    await app.evaluate(`document.querySelector('#view-detail section.approval .place[data-role="proofer"] button.press').focus()`);
    await app.key('#view-detail section.approval .place[data-role="proofer"] button.press', KEYS.Enter);
    await app.until(`document.querySelector("#back .round.marked")`, "the proofer's round marked by Return");
    expect(await app.evaluate(`(() => { const focused = document.activeElement; return [focused.closest(".place")?.dataset.role ?? null, focused.matches(":focus-visible"), getComputedStyle(focused).outlineStyle]; })()`)).toEqual(["proofer", true, "solid"]);
    // A list that arrives while the place holds the keyboard draws the right column again, and the keyboard stays on the place: another work item renamed by the second client, and named back.
    for (const [requestId, title] of [[31, `${workItem.title} again`], [32, workItem.title]] as const) {
      second.send({ type: "renameWorkItem", requestId, id: workItem.id, title, branch: false });
      await app.until(`document.querySelector('#repositories [data-work-item="${String(workItem.id)}"] .title')?.textContent === ${JSON.stringify(title)}`, `the sidebar with ${title}`);
      expect(await app.evaluate(`document.activeElement?.closest("#view-detail section.approval .place")?.dataset.role ?? null`)).toBe("proofer");
    }
    // A pane in front lets the picked role go: no place is picked and no mark lit.
    await app.click("#tabs .tab .label");
    await app.until(`document.getElementById("back").hidden`, "the pane in front again");
    expect([...(await buttons("#view-detail")).map(([, , current]) => current), await app.evaluate(`document.querySelectorAll("#view-detail .commit-mark.lit").length`)]).toEqual([false, false, false, false, 0]);
    // The preview holds no button and lights no mark.
    await preview(gamma);
    await app.until(`document.querySelector("#inbox-preview-detail section.commits .commit-mark")`, "the preview's commits with their marks");
    expect((await buttons("#inbox-preview-detail")).map(([, button]) => button)).toEqual([false, false, false, false]);
    expect(await app.evaluate(`document.querySelectorAll("#inbox-preview-detail .commit-mark.lit, #inbox-preview-detail .place.picked").length`)).toBe(0);
  });

  it("says at the view's foot the sentence of the chain the daemon holds for the work item, under the inspection's words, and holds nothing to press there", async () => {
    const stored = second.item("Stored");
    expect(stored?.chain).toMatchObject({ state: "stopped", says: STORED_SAYS });
    await openView(stored!);
    await app.until(`document.getElementById("inspection-says").textContent !== ""`, "the chain's sentence at the view's foot");
    const foot = await inspectionsOf(stored!.id);
    expect([foot.says, foot.buttons]).toEqual([STORED_SAYS, []]);
    // The sentence stands in the foot, after the inspection's words.
    expect(await app.evaluate(`(() => { const says = document.getElementById("inspection-says"); return [document.getElementById("view-inspection").contains(says), Boolean(document.getElementById("view-inspection-head").compareDocumentPosition(says) & Node.DOCUMENT_POSITION_FOLLOWING)]; })()`)).toEqual([true, true]);
  });

  it('holds no "Ask" section in the view, and no list above the inspection\'s place where the daemon lists no session of the work item and its chain holds no gate\'s run: the place of the usage limit\'s hold, the place of the chain\'s wait and the list of the daemon\'s chain stand, in that order, between the column\'s text and the inspection\'s place, each hidden and taking no height', async () => {
    // The stored work item's chain holds no stage, and the daemon started no session for it.
    const stored = second.item("Stored")!;
    await openView(stored);
    await app.until(`document.getElementById("inspection-says").textContent !== ""`, "the stored work item's view");
    expect(
      await app.evaluate(`(() => {
        const list = document.getElementById("view-chain");
        const hold = document.getElementById("view-usage-hold");
        const wait = document.getElementById("view-wait");
        return {
          section: ["ask", "ask-form", "ask-prompt", "ask-account", "ask-submit"].filter((id) => document.getElementById(id) !== null),
          heading: [...document.querySelectorAll("#view-facts h2")].filter((head) => head.textContent === "Ask").length,
          list: [list.tagName, list.getAttribute("aria-label"), list.hidden, list.childElementCount, list.getBoundingClientRect().height],
          around: [list.previousElementSibling.id, list.nextElementSibling.id],
          hold: [hold.previousElementSibling.id, hold.hidden, hold.getBoundingClientRect().height],
          wait: [wait.previousElementSibling.id, wait.hidden, wait.getBoundingClientRect().height],
        };
      })()`),
    ).toEqual({ section: [], heading: 0, list: ["UL", "The daemon's chain", true, 0, 0], around: ["view-wait", "view-inspection"], hold: ["view-scroll", true, 0], wait: ["view-usage-hold", true, 0] });
  });

  it("marks the proofer's place working with the note Round 1 and the stage's age while a Claude Code pane's session holds round 1 open through the built chain command, and leaves the place to the records once the pane is closed", async () => {
    second.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Delta", kind: "shell", cols: 80, rows: 24 });
    const delta = await branched(await until(() => second.item("Delta"), "the work item Delta in the second client's lists"), 13);
    // The branch puts the repository on the owl chain, with Owlery's workflow, so a Claude Code pane opened in its worktree carries the chain.
    mkdirSync(join(delta.worktree, ".github", "workflows"), { recursive: true });
    writeFileSync(join(delta.worktree, ".github", "workflows", "owlery-inspection.yml"), workflowText("0.0.0"));
    git(delta.worktree, "add", "--all");
    git(delta.worktree, "commit", "--quiet", "-m", "ci: the check");
    writeFileSync(join(made.base, "stand-in-base"), delta.baseCommit!);
    // The pane's session runs `start` and `owed` through the launcher its environment names, and stays: round 1 is open.
    second.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 14, workItemId: delta.id });
    const stood = (name: string): string => (existsSync(join(made.base, name)) ? readFileSync(join(made.base, name), "utf8") : "nothing");
    // `owed` tells the daemon its stage and prints its line after, into the file the shell made empty before `owed` ran, so the stage can come before the line: the case waits for both, and reads the line once its line end stands.
    const owedLine = (): string | undefined => /^[^\n]*\n/.exec(stood("stand-in-owed"))?.[0];
    const printed = (): string => `the stand-in's start printed ${stood("stand-in-start")} and its owed ${stood("stand-in-owed")}`;
    await until(() => (second.item("Delta")?.paneStage?.kind === "round" && owedLine() !== undefined) || undefined, "Delta's pane stage at a round and the line `owed` printed", { fails: () => `Delta's pane stage read ${JSON.stringify(second.item("Delta")?.paneStage)}; ${printed()}` });
    const says = printed();
    expect(second.item("Delta")?.paneStage, says).toMatchObject({ kind: "round", round: 1 });
    expect(owedLine(), says).toBeDefined();
    expect(JSON.parse(owedLine()!)).toMatchObject({ step: "round", round: 1 });
    const proofer = `document.querySelector('#view-detail section.approval .place[data-role="proofer"]')`;
    const place = `(() => { const place = ${proofer}; const mark = place.querySelector(".state-icon"); return [[...mark.classList].filter((name) => name !== "state-icon" && name !== "state"), place.querySelector(".note").textContent, mark.getAttribute("aria-label")]; })()`;
    await openView(second.item("Delta")!);
    await app.until(`${proofer}?.querySelector(".note").textContent === "Round 1"`, "the proofer's place at work on round 1");
    expect(await app.evaluate(place)).toEqual([["working"], "Round 1", "Proofer: Round 1, less than a minute"]);
    // The pane is closed: the daemon drops its stage, and the records, which hold no round, say the place.
    const pane = second.started(14);
    expect(pane?.workItemId).toBe(delta.id);
    second.send({ type: "close", id: pane!.id });
    await app.until(`${proofer}?.querySelector(".note").textContent === "Not started"`, "the proofer's place as the records say");
    expect(await app.evaluate(place)).toEqual([["no-agent"], "Not started", "Proofer: Not started"]);
    expect(second.item("Delta")?.paneStage).toBeNull();
  });
});
