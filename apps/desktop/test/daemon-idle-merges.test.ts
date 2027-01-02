// layer: daemon
// The answer of a running daemon to a Save of the branches a person merges
// where a pattern matches no branch now (#2080): the Save is kept and told
// first, its `done` then names each such pattern, beside the idle lines of
// the files to copy where the same Save set those, and a Save the store no
// longer holds is not spoken of. Which patterns those are stands in
// `idle-merge-patterns.test.ts` and `idle-merges.test.ts`, and the same
// order for the files to copy in `daemon-person-setup.test.ts`. No case
// starts a pane or an agent.
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { idleSays } from "../src/daemon/idle-patterns";
import { savedSays } from "../src/daemon/repository-settings";
import { idleMergesSay } from "../src/shared/idle-merge-patterns";
import { answerTo } from "./daemon-archive-cases";
import { cleanups, client, clone, daemon } from "./daemon-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** What a Save says of these patterns and no other. */
const says = (...patterns: string[]) => savedSays([idleMergesSay(patterns)]);

/** A clone that holds `release/1.4`, with its repository added as the daemon's first. */
async function added() {
  const made = clone();
  git(made.repo, "branch", "release/1.4", "main");
  const { url } = await daemon({ worktreesRoot: made.root });
  const c = await client(url);
  await c.message("ready");
  expect(await answerTo(c, { type: "addRepository", folder: made.repo })).toMatchObject({ type: "done" });
  return { made, url, c };
}

describe("a Save of the branches a person merges", () => {
  it("names each pattern that matches no branch once the Save is kept and told, holds a merge by such a pattern from the moment its branch stands, and says nothing of patterns that match, of none and of a Save of another field (S14, S15, S16)", async () => {
    const { made, url, c } = await added();
    const patterns = ["relase/*", "main", "release/2.*"];
    const answer = await answerTo(c, { type: "setRepository", id: 1, personMerges: patterns });
    expect(answer).toEqual({ type: "done", requestId: expect.any(Number) as unknown, said: says("relase/*", "release/2.*") });
    // The lists came before the answer, which waits for the reading.
    expect(c.messages.slice(0, c.messages.indexOf(answer)).some((m) => m.type === "inbox" && m.repositories[0]?.personMerges?.join() === patterns.join())).toBe(true);
    expect((await (await client(url)).message("ready")).repositories[0]?.personMerges).toEqual(patterns);
    const refused = (base: string) => answerTo(c, { type: "createWorkItem", repo: made.repo, title: base, cols: 80, rows: 24, base, route: { route: "whole", destination: "merge" } });
    git(made.repo, "branch", "release/2.0", "main");
    expect(await refused("release/2.0")).toMatchObject({ type: "error", message: expect.stringContaining("release/2.0 matches the branches you merge (relase/*, main, release/2.*)") as unknown });
    for (const fields of [{ name: "Renamed" }, { personMerges: ["release/2.*", "~DEFAULT_BRANCH"] }, { personMerges: null }, { personMerges: [" "] }]) expect(await answerTo(c, { type: "setRepository", id: 1, ...fields })).not.toHaveProperty("said");
  });

  it("answers a Save of both kinds of patterns with what does nothing of each, and says nothing of a kind a later Save set again while it was read (S17)", async () => {
    const { made, c } = await added();
    // A git that waits, once it was asked for a plan's branches, until the case removes `held`, and first writes the file `asked`.
    const [bin, held, asked] = [join(made.base, "bin"), join(made.base, "held"), join(made.base, "asked")];
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `case "$*" in *--sort=-committerdate*) if [ -e '${held}' ]; then : > '${asked}'; fi; while [ -e '${held}' ] && [ -e "$0" ]; do sleep 0.05; done ;; esac\nPATH='${path}' exec git "$@"`);
    vi.stubEnv("PATH", `${bin}:${path}`);
    cleanups.push(() => void vi.unstubAllEnvs());
    const files = idleSays({ lines: [{ line: "!.env.prdo", leavesOut: true }], failure: null });
    const both = { type: "setRepository", id: 1, personMerges: ["relase/*"], setupOwn: { patterns: "!.env.prdo\n" } } as const;
    expect(await answerTo(c, both)).toMatchObject({ type: "done", said: savedSays([idleMergesSay(["relase/*"]), files]) });
    writeFileSync(held, "");
    const first = answerTo(c, both);
    await until(() => (existsSync(asked) ? true : undefined), "the branches of the first Save being read");
    // Carried out while the first one's branches are read: its lists reach the client before its own reading ends.
    const later = answerTo(c, { type: "setRepository", id: 1, personMerges: ["relese/*"] });
    await c.message("inbox", (m) => m.repositories[0]?.personMerges?.join() === "relese/*");
    rmSync(held);
    expect(await first).toMatchObject({ type: "done", said: savedSays([files]) });
    expect(await later).toMatchObject({ type: "done", said: says("relese/*") });
  });
});
