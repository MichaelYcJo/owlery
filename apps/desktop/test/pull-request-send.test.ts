// layer: pty
// The sending of a work item's head and its pull request
// (`src/daemon/pull-request-send.ts`), which the chain's pull request stage
// and a person's press share (acceptance row 2 of #64). Each case starts a
// daemon on a copy of one world of real git, with a bare remote the world
// made and a stand-in for `gh`; no case starts an agent, and nothing reaches
// GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { hotfixBody } from "../src/daemon/pull-request-send";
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

describe("the sending of a work item's head and its pull request", { timeout: 60_000 }, () => {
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
    expect(pressed.gh.bodies()[1]).toBe(staged.gh.bodies()[1]);
    expect(pressed.gh.bodies()[1]).toMatch(/^<!-- owlery:inspection -->\n/u);
    expect(pressed.gh.environments()).toEqual(staged.gh.environments());
  });

  it("writes a hotfix body that says the pull request opened under the exception, names the head commit, the prefix and the key that holds it, and holds no section of Owlery's", () => {
    const head = "a".repeat(40);
    const body = hotfixBody("urgent/", head);
    expect(body.startsWith("## Opened under the hotfix exception\n")).toBe(true);
    for (const part of [head, "`urgent/`", "`Hotfix prefix`", "`agentory/config.json`", "`inspection`"]) expect(body).toContain(part);
    expect(body).not.toMatch(/<!-- owlery:/u);
  });
});
