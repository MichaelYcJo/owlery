// layer: daemon
// The hold a closing release puts on the merges a person gave Owlery into its
// branch, end to end in one daemon (`src/daemon/daemon-release-close.ts` and
// `src/daemon/daemon-pull-request.ts`, #1739's `frame/design.md` A1, A2,
// A6, A7, A8, A9 and A11): two work items whose chains cleared and whose merge into
// `release/x` a person gave Owlery, on a repository with a bare remote and
// real git, a release of that branch whose close waits, and a stand-in for
// `gh` that answers for their pull requests (`bring-up-world.ts#turnGh`) and
// for the release's, so no case reaches GitHub. The merges the hold keeps
// back during the watch's own read stand in `watch-merge.test.ts`, the reads
// that begin and lift the hold in `daemon-release-close.test.ts` and
// `daemon-release-settle.test.ts`, and what decides it in
// `release-hold.test.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { holdSays } from "../src/daemon/release-hold";
import type { PullRequest } from "../src/shared/protocol-github";
import type { Release } from "../src/shared/protocol-release";
import { BASE, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { HELD, RELEASE_PULL_REQUEST, closeOf, heldRelease, latestRelease, writeRelease } from "./held-release";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["First work", "Second work"];
const twoWork = world(() => broughtCleared(TITLES));

/**
 * The world's two work items, each branch pushed to the remote and each
 * storing an open pull request into `release/x` numbered by its id, and the
 * release given in `releases.json`; and `start`, which starts a daemon on
 * them that reads the release's close every 200 ms and each pull request at
 * its start and again only after a minute, at a `readLists` or once the
 * release's hold ends, with a client. Its `gh` answers the view of the
 * release's pull request #80 itself: open, closed while `closed-80` stands,
 * merged as the commit `merged-80` holds, or failing while `fails-80` stands;
 * and hands every other call to `turnGh`, whose merge moves the remote's
 * `release/x`.
 */
async function waiting(release: Release) {
  const stood = await standing(cleanups, TITLES, { world: twoWork });
  await stood.d.close();
  const [first, second] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  const turn = turnGh(stood.made.base);
  const folder = join(stood.made.base, "release-gh");
  mkdirSync(folder);
  const gh = join(folder, "gh");
  standIn(
    gh,
    [
      `d='${folder}'`,
      `if [ "$1 $2 $3" != "pr view ${RELEASE_PULL_REQUEST.url}" ]; then exec '${turn.gh[0]}' "$@"; fi`,
      'if [ -e "$d/fails-80" ]; then echo "HTTP 502: Bad Gateway" >&2; exit 1; fi',
      's=OPEN; mc=null; [ ! -e "$d/closed-80" ] || s=CLOSED; if [ -e "$d/merged-80" ]; then s=MERGED; mc="{\\"oid\\":\\"$(cat "$d/merged-80")\\"}"; fi',
      `printf '{"number":80,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"main","mergedAt":null,"mergeCommit":%s,"statusCheckRollup":[]}\\n' "$3" "$s" "$(git ls-remote origin refs/heads/${BASE} | cut -f1)" "$mc"`,
    ].join("\n"),
  );
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string; pullRequest: PullRequest | null }[] }[] };
  for (const item of store.repositories[0]!.workItems) {
    const at = head(item.worktree);
    git(item.worktree, "push", "--quiet", "origin", "HEAD");
    writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(item.worktree)}`), String(item.id));
    item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  }
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  writeRelease(stood.runDir, release);
  const start = async () => {
    const started = await stood.start({ gh: [gh], prPollMs: 60_000, prRestPollMs: 60_000, releaseClose: true, releaseCloseMs: 200 });
    const c = await client(started, cleanups);
    await c.message("ready");
    /** Waits until both work items are held by the release with the sentence given. */
    const held = (says: string) => c.until(() => ([first, second].every(({ id }) => c.workItem(id)?.pullRequest?.held === says && c.workItem(id)?.pullRequest?.releaseHold === "0.8.0") ? true : undefined));
    return { d: started.d, c, held };
  };
  return {
    ...stood,
    start,
    first,
    second,
    set: (name: string, text = ""): void => writeFileSync(join(folder, name), text),
    unset: (name: string): void => rmSync(join(folder, name), { force: true }),
    merged: (): string[] => turn.calls().filter((call) => call.startsWith("merged ")),
  };
}

describe("a closing release's hold on the merges a person gave Owlery (#1739)", () => {
  it("holds both work items while the close fails, while its pull request is open and once that one merged with no tag, on a release an earlier build left closing, then merges the first at once at the tag, and the second once its branch holds the first's merge (A2, A7, A8, A11)", async () => {
    const w = await waiting(heldRelease());
    w.set("fails-80");
    const { c, held } = await w.start();
    await c.until(() => (latestRelease(c.messages)?.close?.says?.includes("HTTP 502: Bad Gateway") === true ? true : undefined));
    c.send({ type: "readLists", requestId: 7 });
    await c.message("done", (m) => m.requestId === 7);
    await held(HELD);
    // The person merges the release's pull request on GitHub, and its tag is still missing.
    const merge = git(w.remote, "rev-parse", `refs/heads/${BASE}`).trim();
    w.set("merged-80", merge);
    w.unset("fails-80");
    const closing = await c.until(() => (latestRelease(c.messages)?.close?.mergeCommit === merge ? latestRelease(c.messages) : undefined));
    expect(closing?.state).toBe("closing");
    c.send({ type: "readLists", requestId: 8 });
    await held(holdSays({ version: "0.8.0", close: closeOf({ mergeCommit: merge }) }));
    const at = [head(w.first.worktree), head(w.second.worktree)];
    expect([w.merged(), git(w.remote, "rev-parse", `refs/heads/${BASE}`).trim()]).toEqual([[], merge]);
    // The tag closes the release, and no list is asked for before the first merge.
    git(w.remote, "tag", "v0.8.0", merge);
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(latestRelease(c.messages)?.state).toBe("closed");
    await c.chain(w.second.id, "rested");
    expect(git(w.second.worktree, "log", "-1", "--format=%P", "HEAD").trim().split(" ")).toEqual([at[1], at[0]]);
    c.send({ type: "readLists", requestId: 9 });
    await c.until(() => (c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.merged()).toEqual(["merged 1", "merged 2"]);
    expect([w.first, w.second].map(({ id }) => c.workItem(id)?.pullRequest).map((pull) => [pull?.held, pull?.releaseHold])).toEqual([[undefined, undefined], [undefined, undefined]]);
  });

  it("holds after a restart what the daemon before it held, brings no held branch up to a base that moved, and at once goes on with the first work item when the person closes the release's pull request without a merge, which stops the close (A1, A6, A9)", async () => {
    const w = await waiting(heldRelease());
    const before = await w.start();
    await before.held(HELD);
    await before.d.close();
    const at = [head(w.first.worktree), head(w.second.worktree)];
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    const { c, held } = await w.start();
    c.send({ type: "readLists", requestId: 7 });
    await c.message("done", (m) => m.requestId === 7);
    await held(HELD);
    expect([[head(w.first.worktree), head(w.second.worktree)], [w.first, w.second].map(({ id }) => c.workItem(id)?.chain ?? null), w.merged()]).toEqual([at, [null, null], []]);
    w.set("closed-80");
    // No list is asked for before the first is brought up.
    await c.chain(w.first.id, "rested");
    expect(git(w.first.worktree, "log", "-1", "--format=%P", "HEAD").trim().split(" ")).toEqual([at[0], moved]);
    expect(latestRelease(c.messages)).toMatchObject({ state: "closing", close: { holdsSince: null } });
    c.send({ type: "readLists", requestId: 8 });
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.merged()).toEqual(["merged 1"]);
  });
});
