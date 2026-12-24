// layer: daemon
// The sending of a work item's head and its pull request
// (`src/daemon/pull-request-send.ts`), which the chain's pull request stage
// and a person's press share (acceptance row 2 of #64). Each case starts a
// daemon on a copy of one world of real git, with a bare remote the world
// made and a stand-in for `gh`; no case starts an agent, and nothing reaches
// GitHub. The body of a hotfix's pull request, by a call, stands in
// `hotfix-body.test.ts`.
import { afterEach, describe, expect, it } from "vitest";
import { clean, roles } from "./chain-roles";
import { standing, stageWorld } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));

describe("the sending of a work item's head and its pull request", () => {
  it("sends one cleared head with the same body, title, base and gh environment whether the chain's pull request stage or a person's press sends it (acceptance row 2)", async () => {
    const staged = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    expect(await staged.c.startChain(1)).toBe("done");
    await staged.c.chain(1, "rested");
    const pressed = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    expect(await pressed.c.asked({ type: "openPullRequest", requestId: 1, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened", under: "cleared" });
    const created = (stood: typeof staged): string[] => {
      const call = stood.gh.calls().find((args) => args[1] === "create") ?? [];
      return call.filter((_, index) => call[index - 1] !== "--body-file");
    };
    expect(created(pressed)).toEqual(created(staged));
    const written = (stood: typeof staged) => stood.gh.bodies()[stood.gh.calls().findIndex((args) => args[1] === "create")];
    expect(written(pressed)).toBe(written(staged));
    expect(written(pressed)).toMatch(/^<!-- owlery:inspection -->\n/u);
    expect(pressed.gh.environments()).toEqual(staged.gh.environments());
  });
});
