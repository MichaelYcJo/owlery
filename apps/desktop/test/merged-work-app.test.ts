// layer: app
// A work item whose pull request merged after its chain stopped or waited, in
// the built app (#2074, S1, S3 and S6, the run on the real path). It starts the
// app once, in the background, on a temporary repository whose store holds
// three work items: one whose chain stopped and one whose build waits, each
// with a merged pull request, and one whose chain stopped with none. The
// record of the first holds a step left for the person. The case
// reads the lines, the bell and the views, and presses nothing that starts a
// chain, so no agent runs. Its last case commits code in the worktrees of the
// two merged ones, as a person who goes on in them does (#2013, S8 and S12,
// the run on the real path): the clone holds the head that merged of one of
// them alone. No case reaches GitHub: the daemon reads a merged
// pull request no more, and the stand-in for `gh` answers each other read with
// an error.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { withStep } from "../src/daemon/decision-record-text";
import type { ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { crafterRouting, framedFiles } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { planNaming } from "./daemon-wait-cases";
import { branchedWorktree, commitFile, git, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const STOPPED = { id: 1, title: "Greet in the morning", records: "1798182901-greet-in-the-morning" };
const WAITING = { id: 2, title: "Greet at noon", records: "1798182902-greet-at-noon" };
const UNMERGED = { id: 3, title: "Greet in the evening", records: "1798182903-greet-in-the-evening" };
const STOP_SAYS = "The build ended with an error.";

describe("a work item whose pull request merged after its chain stopped or waited, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  const places: Parameters<typeof writeStore>[2][number][] = [];

  /** What the work item's line in the inbox draws: the heading it stands under and its second row. */
  const line = (id: number): Promise<{ heading: string | null; text: string }> =>
    app.evaluate(`(() => {
      const line = document.querySelector('#inbox-lines button[data-work-item="${String(id)}"]');
      return { heading: line.closest("ul").previousElementSibling?.querySelector(".word")?.textContent ?? null, text: line.textContent };
    })()`);
  /** Opens the work item's view and gives its foot's sentence, the places of the two waits that stand, and the words of each button of the inspection's foot. */
  const foot = async ({ id, title }: { id: number; title: string }): Promise<{ says: string; places: string[]; buttons: string[] }> => {
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
    return app.evaluate(`(() => ({
      says: document.getElementById("inspection-says").textContent,
      places: ["view-wait", "view-usage-hold"].filter((id) => document.getElementById(id).checkVisibility()),
      buttons: [...document.querySelectorAll("#view-inspection button, #view-wait button, #view-usage-hold button")].filter((each) => each.checkVisibility()).map((each) => each.textContent),
    }))()`);
  };

  /** Waits until a client that connects is sent each work item with its branch read. The window offers no start before that, so a view that shows no button then shows none for a reason of its own. */
  const branchesRead = (): Promise<true> =>
    until(async () => {
      const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
      const socket = new WebSocket(`ws://127.0.0.1:${String(port)}`);
      try {
        const { workItems } = await new Promise<Extract<ServerMessage, { type: "ready" }>>((resolve, reject) => {
          socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
          socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
          socket.addEventListener("message", (event) => {
            const message = JSON.parse(String(event.data)) as ServerMessage;
            if (message.type === "ready") resolve(message);
          });
        });
        return workItems.length === 3 && workItems.every(({ inspection, built }) => inspection !== undefined && built !== undefined) ? true : undefined;
      } finally {
        socket.close();
      }
    }, "the three branches read");

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    for (const { id, title, records } of [STOPPED, WAITING, UNMERGED]) {
      const at = await branchedWorktree({ folder: made.repo, title, root: made.root });
      for (const [file, text] of Object.entries({ ...framedFiles(planNaming("#7")), "routing.md": crafterRouting(at.branch) })) write(at.worktree, `agentory/threads/${records}/${file}`, text);
      if (id === STOPPED.id) write(at.worktree, `agentory/threads/${records}/decisions.md`, withStep("", { does: "Set the variable on the server.", how: "Open its settings.", grounds: "It leaves the machine.", by: "crafter" }));
      commitAll(at.worktree, "chore: record the frame of the work item");
      places.push({ id, title, createdAt: Date.now() - id * 60_000, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true });
    }
    const since = Date.now() - 60_000;
    const stopped: Chain = { state: "stopped", says: STOP_SAYS, stages: [], since };
    const chains = new Map<number, Chain>([[STOPPED.id, stopped], [WAITING.id, { state: "rested", says: "The build waits.", stages: [], since, waits: "prerequisites" }], [UNMERGED.id, stopped]]);
    // The clone holds the merged head of the waiting work item, and that of the stopped one, a commit GitHub made, it does not.
    const heads = new Map([[WAITING.id, git(places[1]!.worktree, "rev-parse", "HEAD").trim()]]);
    const merged = (number: number, head = "a".repeat(40)): PullRequest => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state: "merged", head, pushed: head, checks: "passed", list: [], listCount: 0, readAt: since, failure: null });
    const writeRun = (runDir: string): void => {
      mkdirSync(runDir, { recursive: true });
      writeStore(runDir, made.repo, places);
      const file = join(runDir, "repositories.json");
      const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number }[] }[] };
      for (const item of stored.repositories[0]?.workItems ?? []) Object.assign(item, { chain: chains.get(item.id), pullRequest: item.id === UNMERGED.id ? null : merged(10 + item.id, heads.get(item.id)) });
      writeFileSync(file, JSON.stringify(stored), { mode: 0o600 });
    };
    const gh = standIn(join(made.base, "gh"), `echo "the case answers no call of gh: $*" >&2; exit 1`);
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root }, { writeRun, gh });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("lists both under Finished, and the bell counts the work item whose stopped chain has no merge alone (S1, S2)", async () => {
    await app.click("#nav-inbox");
    await app.until(`document.querySelectorAll("#inbox-lines button[data-work-item]").length === 3`, "the three lines");
    const lines = [await line(STOPPED.id), await line(WAITING.id), await line(UNMERGED.id)];
    expect(lines.map(({ heading }) => heading)).toEqual(["Finished", "Finished", "Needs you"]);
    expect(lines.map(({ text }) => [text.includes("Merged"), text.includes(STOP_SAYS)])).toEqual([[true, false], [true, false], [false, true]]);
    expect(await app.evaluate(`document.getElementById("bell-count").textContent`)).toBe("1");
  });

  it("counts on the merged line the step its work left for the person, and none on the lines of work that left none (S3)", async () => {
    await branchesRead();
    const mark = (id: number): string => `document.querySelector('#inbox-lines button[data-work-item="${String(id)}"] .decided').textContent`;
    await app.until(`${mark(STOPPED.id)} !== ""`, "a mark on the line of the merged work");
    expect(await Promise.all([STOPPED, WAITING, UNMERGED].map(({ id }) => app.evaluate(mark(id))))).toEqual(["1 step for you", "", ""]);
  });

  it("says in the view why the chain stopped, and nothing of a wait, with no button that starts, continues or stops the chain (S6)", async () => {
    await branchesRead();
    await app.click(`#repositories button[data-work-item="${String(UNMERGED.id)}"]`);
    await app.until(`document.querySelector("#view-inspection .new-inspection button").checkVisibility()`, "Continue chain on the work item with no merge");
    expect(await foot(UNMERGED)).toEqual({ says: STOP_SAYS, places: [], buttons: ["Continue chain"] });
    expect(await foot(STOPPED)).toEqual({ says: STOP_SAYS, places: [], buttons: [] });
    expect(await foot(WAITING)).toEqual({ says: "", places: [], buttons: [] });
  });

  it("says on the line and in the view how many commits the branch of merged work gained, and that Owlery cannot tell where the clone does not hold the head that merged (S8, S12 of #2013)", async () => {
    const says = (id: number): string => `document.querySelector('#inbox-lines button[data-work-item="${String(id)}"] .says').textContent`;
    const section = `[document.getElementById("pull-request-act").textContent, document.querySelector("#pull-request-offer [data-pull-request-says]").textContent].join("|")`;
    await app.click("#nav-inbox");
    await app.until(`${says(WAITING.id)} === "Merged" && ${says(STOPPED.id)} === "Merged"`, "both lines saying Merged alone");
    for (const id of [WAITING.id, STOPPED.id]) for (const file of ["noon.ts", "evening.ts"]) commitFile(places[id - 1]!.worktree, file);
    await app.until(`${says(WAITING.id)} === "Merged, 2 commits since"`, "the line that counts the two commits");
    await app.click(`#repositories button[data-work-item="${String(WAITING.id)}"]`);
    await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(WAITING.title)} && ${section} === "Archive|Pull request #12 merged. It does not hold 2 commits of the branch, which a new work item takes on."`, "the section that counts them beside Archive");
    await app.click(`#repositories button[data-work-item="${String(STOPPED.id)}"]`);
    await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(STOPPED.title)} && ${section} === "Archive|Pull request #11 merged. This clone does not hold the commit that merged, so Owlery cannot tell whether the branch goes on."`, "the section that says Owlery cannot tell");
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false`, "the inbox in front");
    expect([await line(WAITING.id), await line(STOPPED.id)].map(({ heading }) => heading)).toEqual(["Finished", "Finished"]);
    expect(await app.evaluate(says(STOPPED.id))).toBe("Merged");
  });
});
