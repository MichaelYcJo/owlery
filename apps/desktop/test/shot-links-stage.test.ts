// layer: daemon
// The screenshots' links in the bodies the pull request stage sends
// (`src/daemon/daemon-pull-request.ts`): a new pull request's body and an
// open one's the stage rewrites carry the section of the links
// (`src/daemon/shot-links.ts`), and the stage sends no body its count
// refuses. The case runs a daemon on the fake adapter, on a temporary
// repository with a bare remote and a stand-in for `gh`, and starts no agent.
// The section's composer drops its last link where `dropping.last` is set, so
// the case reaches the refusal of a body the composition got wrong.
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { stoppedSays } from "../src/daemon/chain/says";
import { BACK_CLOSE } from "../src/daemon/github";
import { PATH_CLOSE, PATH_OPEN } from "../src/daemon/path-section";
import { SHOTS_CLOSE, SHOTS_OPEN, linkPath, unlinkedShots } from "../src/daemon/shot-links";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, stageWorld, standing } from "./chain-run";
import { world } from "./worlds";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, head, write } from "./chain-work-item";
import { branchOf } from "./repositories";

/** Whether the section's composer drops its last link, as a defect of the composition would. */
const dropping = vi.hoisted(() => ({ last: false }));
vi.mock("../src/daemon/shot-links", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/daemon/shot-links")>();
  return {
    ...real,
    shotsSection: (...args: Parameters<typeof real.shotsSection>): string | null => {
      const section = real.shotsSection(...args);
      if (!dropping.last || section === null) return section;
      const lines = section.split("\n");
      return [...lines.slice(0, -2), ...lines.slice(-1)].join("\n");
    },
  };
});

const cleanups: Cleanups = [];
afterEach(async () => {
  dropping.last = false;
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The section the daemon writes for the files at the paths, linked at the commit. */
function sectionAt(commit: string, paths: readonly string[]): string {
  const folder = `${DIRECTORY}/screenshots/`;
  return [SHOTS_OPEN, "## Screenshots", "", `Each file under \`${folder}\` as the head commit holds it:`, "", ...paths.map((path) => `- ![${path.slice(folder.length)}](../blob/${commit}/${linkPath(path)}?raw=true)`), SHOTS_CLOSE].join("\n");
}

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

describe("the screenshots' links in the pull request stage's bodies", () => {
  it("opens the pull request with a body that links each screenshot at the head, refuses, naming the file, and sends no body where the count refuses one, and puts the section into an open pull request's body it rewrites, keeping a person's lines (S7, S8, S11)", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    const board = `${DIRECTORY}/screenshots/board.png`;
    const view = `${DIRECTORY}/screenshots/view.png`;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    write(a.worktree, board, "board\n");
    write(a.worktree, view, "view\n");
    commitAll(a.worktree, "chore: declare the work item's routing and take its screenshots");

    dropping.last = true;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe(stoppedSays("pull-request", 1, `the body leaves a screenshot the work item committed without its link: it holds no link to \`${view}\``));
    expect(gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list"]);

    dropping.last = false;
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const at = head(a.worktree);
    const created = gh.calls().findIndex((call) => call[1] === "create");
    const first = gh.bodies()[created] ?? "";
    expect(first).toContain(`${BACK_CLOSE}\n\n${sectionAt(at, [board, view])}\n`);
    expect(await unlinkedShots(a.worktree, at, DIRECTORY, first)).toEqual([]);

    // A person's body on GitHub that holds the first two sections and no section of the links, and the branch gains a commit.
    const kept = first.slice(0, first.indexOf(`\n\n${SHOTS_OPEN}`));
    gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: `${kept}\n\nA person's line below.\n` }]) });
    write(a.worktree, "feature.txt", "A greeting, edited\n");
    commitAll(a.worktree, "feat: edit the greeting");
    // The body it would send in place of the person's leaves a file without its link, so it sends none.
    dropping.last = true;
    const listed = gh.calls().length;
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain(`The pull request stage failed: the body leaves a screenshot the work item committed without its link: it holds no link to \`${view}\``);
    // The first four are the read of the stored pull request at the turn of the round, the gate, the inspection and the stage.
    expect(gh.calls().slice(listed).map((call) => call.slice(0, 2).join(" "))).toEqual([...Array<string>(4).fill("pr view"), "pr list"]);

    dropping.last = false;
    const before = gh.calls().length;
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    // The stage alone is left, so the stored pull request is read once before it.
    const later = head(a.worktree);
    expect(gh.calls().slice(before).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view", "pr list", "pr edit", "pr view"]);
    const edited = gh.bodies()[before + 2] ?? "";
    const path = edited.slice(edited.indexOf(PATH_OPEN), edited.indexOf(PATH_CLOSE) + PATH_CLOSE.length);
    expect(path).toContain("<summary>The path of this work: 2 reviews, no problem found, inspection cleared</summary>");
    expect(edited).toBe(`${edited.slice(0, edited.indexOf(`${BACK_CLOSE}\n`))}${BACK_CLOSE}\n\n${sectionAt(later, [board, view])}\n\n${path}\n\nA person's line below.\n`);
    expect(await unlinkedShots(a.worktree, later, DIRECTORY, edited)).toEqual([]);
  });
});
