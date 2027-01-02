// layer: daemon
// The hold a closing release puts on the merges a person gave Owlery into its
// branch, end to end in one daemon (`src/daemon/daemon-release-close.ts` and
// `src/daemon/daemon-pull-request.ts`, #1739's `frame/design.md` A1, A2, A4,
// A6, A6b, A6d, A7, A8, A9 and A11): two work items whose chains cleared and whose merge into
// `release/x` a person gave Owlery, on a repository with a bare remote and
// real git, a release of that branch whose close waits, or runs beside the
// one of them it holds back, and a stand-in for `gh` that answers for their
// pull requests (`bring-up-world.ts#turnGh`) and for the release's and its
// settle's, so no case reaches GitHub. The merges the hold keeps
// back during the watch's own read stand in `watch-merge.test.ts`, the reads
// that begin and lift the hold in `daemon-release-close.test.ts` and
// `daemon-release-settle.test.ts`, and what decides it in
// `release-hold.test.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { holdSays } from "../src/daemon/release-hold";
import { settleBranch, settleSays } from "../src/daemon/release-settle";
import type { ServerMessage } from "../src/shared/protocol";
import type { PullRequest } from "../src/shared/protocol-github";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { IdleCause } from "../src/daemon/stay";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { BASE, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { untilStored } from "./chain-stages";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { HELD, RELEASE_PULL_REQUEST, closeOf, heldRelease, latestRelease, writeRelease } from "./held-release";
import { OPEN, SETTLE_TITLE, T, named, pullLine, settleGh } from "./release-settle-world";
import { git } from "./repositories";
import { GOES_TO_THE_WORK, standIn } from "./stand-ins";
import { pause, until } from "./waits";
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
 * release's hold ends, with the further options the case gives and with a
 * client. Its `gh` answers the view of the
 * release's pull request #80 itself: open, closed while `closed-80` stands,
 * merged as the commit `merged-80` holds, or failing while `fails-80` stands;
 * and hands every other call to `turnGh`, whose merge moves the remote's
 * `release/x`.
 */
async function waiting(release: Release) {
  const stood = await standing(cleanups, TITLES, { world: twoWork });
  await stood.d.close();
  const [first, second] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  const turn = turnGh(cleanups, stood.made.base);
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
  const start = async (more: Partial<DaemonOptions> = {}) => {
    const started = await stood.start({ gh: [gh], prPollMs: 60_000, prRestPollMs: 60_000, releaseClose: true, releaseCloseMs: 200, ...more });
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

/**
 * The world's two work items on a daemon that settles, merges and tags the
 * release itself: the first is the release's own, made after it opened, its
 * pull request #1 merged, and the second belongs to no release, with the
 * pull request #2 open into `release/x`, or with none where `opened` is
 * false. Where `late` says, the second is the release's own too. `by` says whose merge the release's answer names, Owlery's where the case gives none. The remote's `release/x` holds the files given, and the release
 * reads `open` with the close given. A call of `gh` about one of the two work
 * items (`stand-ins.ts#GOES_TO_THE_WORK`) is answered by `turnGh`, and each
 * other call, as the close's are, by `release-settle-world.ts#settleGh` in the
 * folder `close-gh`, where `set` and `unset` write. The next pull
 * request the close opens is #91. `start` starts a daemon that reads the
 * release's close every 200 ms, and each pull request and the repository's
 * open ones at its start and again after `restMs`, with the further options
 * the case gives and with a client, and `starts` gives the daemon beside it.
 */
async function beside(files: Record<string, string>, close: Release["close"], opened = true, late = false, by: "owlery" | "person" = "owlery") {
  const stood = await standing(cleanups, TITLES, { world: twoWork });
  await stood.d.close();
  const [first, second] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  // The remote holds the default branch too, which the release's pull request merges into.
  git(stood.made.repo, "push", "--quiet", "origin", "main");
  const tip = baseMoved(stood.made, stood.remote, files);
  const turn = turnGh(cleanups, stood.made.base);
  const folder = join(stood.made.base, "close-gh");
  mkdirSync(folder);
  settleGh(folder, stood.remote);
  const gh = join(stood.made.base, "either-gh");
  for (const { id, worktree } of [first, second]) writeFileSync(join(stood.made.base, "turn-gh", `of-${String(id)}`), worktree);
  standIn(gh, [`d='${join(stood.made.base, "turn-gh")}'`, GOES_TO_THE_WORK, `case "$of_w" in '${first.worktree}'|'${second.worktree}') exec '${turn.gh[0]}' "$@" ;; esac`, `cd '${stood.made.repo}' && exec '${join(folder, "gh")}' "$@"`].join("\n"));
  const set = (name: string, text = ""): void => writeFileSync(join(folder, name), text);
  const merged = pullLine(1, TITLES[0] as string, "closed", "2026-12-15T10:00:00Z");
  /** Has GitHub hold the second work item's pull request open: for a call in its worktree, among those into the release's branch, and among the repository's open ones, which the look for a pull request opened outside the window reads. */
  const openSecond = (): void => {
    writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(second.worktree)}`), "2");
    set("listed-open", JSON.stringify([{ number: 2, url: urlOf(2), headRefName: second.branch, isCrossRepository: false }]));
    set(`pulls-${named(BASE)}`, `${merged}\n${pullLine(2, TITLES[1] as string, "open")}\n`);
  };
  set(`pulls-${named(BASE)}`, `${merged}\n`);
  if (opened) openSecond();
  set("next", "91\n");
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { settlesReleases?: boolean; workItems: { id: number; createdAt: number; worktree: string; pullRequest: PullRequest | null }[] }[] };
  store.repositories[0]!.settlesReleases = true;
  for (const item of store.repositories[0]!.workItems) {
    const at = head(item.worktree);
    git(item.worktree, "push", "--quiet", "origin", "HEAD");
    if (item.id === first.id || late) item.createdAt = NOW;
    if (item.id === first.id || opened) item.pullRequest = { number: item.id, url: urlOf(item.id), state: item.id === first.id ? "merged" : "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  }
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const release = heldRelease({ state: "open", close });
  writeRelease(stood.runDir, { ...release, answers: { ...release.answers, releaseMerge: { by, words: releaseMergeWords(by, "main"), at: NOW } } });
  const starts = async (restMs = 60_000, more: Partial<DaemonOptions> = {}) => {
    const started = await stood.start({ gh: [gh], prPollMs: restMs, prRestPollMs: restMs, releaseClose: true, releaseCloseMs: 200, ...more });
    const c = await client(started, cleanups);
    await c.message("ready");
    return { c, d: started.d };
  };
  const start = async (...given: Parameters<typeof starts>) => (await starts(...given)).c;
  const lines = (at: string): string[] => readFileSync(at, "utf8").split("\n");
  return {
    ...stood,
    first,
    second,
    tip,
    start,
    starts,
    set,
    openSecond,
    /** Has GitHub list the pull requests into the release's branch as the lines given, beside the first work item's merged one. */
    listInto: (...pulls: string[]): void => set(`pulls-${named(BASE)}`, `${[merged, ...pulls].join("\n")}\n`),
    /** Leaves the work as the lift of the hold leaves it, before a daemon starts: the first work item archived, and the second one's branch brought up to the release's branch and merged into it. */
    lateMerged: (): void => {
      git(second.worktree, "fetch", "--quiet", "origin", BASE);
      git(second.worktree, "merge", "--quiet", "--no-edit", "FETCH_HEAD");
      git(second.worktree, "push", "--quiet", "origin", "HEAD", `HEAD:refs/heads/${BASE}`);
      const kept = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; archivedAt: number | null; pullRequest: PullRequest | null }[] }[] };
      for (const item of kept.repositories[0]!.workItems) {
        if (item.id === first.id) item.archivedAt = NOW;
        else item.pullRequest = { ...item.pullRequest!, state: "merged", head: head(second.worktree), pushed: head(second.worktree) };
      }
      writeFileSync(file, JSON.stringify(kept), { mode: 0o600 });
    },
    unset: (name: string): void => rmSync(join(folder, name), { force: true }),
    /** The pull requests the close merged, and those the watch merged, each in its order. */
    closeMerged: (): string[] => lines(join(folder, "calls")).filter((call) => call.startsWith("merged ")),
    watchMerged: (): string[] => turn.calls().filter((call) => call.startsWith("merged ")),
  };
}

/** What the release's close stopped at for the person in the messages given, each once. */
const stopsIn = (messages: ServerMessage[]): string[] => [...new Set(messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : [])).flatMap(({ close }) => close?.stops?.at ?? []))];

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

  it("settles, merges and tags the release beside a delegated work item whose pull request is open into its branch, with none of that work in the tagged tree, and then brings that work item up to the settled base and merges it (A2, A4)", async () => {
    const w = await beside({ [`${T}/1-a/routing.md`]: "# Routing\n" }, closeOf({ pullRequest: null, holdsSince: NOW }));
    const work = head(w.second.worktree);
    const c = await w.start();
    // The hold ends at the tag, and no list is asked for before the second is brought up.
    await c.chain(w.second.id, "rested");
    expect(latestRelease(c.messages)).toMatchObject({ state: "closed", close: { pullRequest: { number: 92 }, tagged: true, holdsSince: NOW } });
    expect([w.closeMerged(), w.watchMerged()]).toEqual([["merged 91", "merged 92"], []]);
    const settled = git(w.remote, "rev-parse", `refs/heads/${BASE}`).trim();
    // The tag's commit merged the settled branch alone: the settle's merge on the tip, and no commit of the held work.
    expect(git(w.remote, "log", "-1", "--format=%P", "v0.8.0").trim().split(" ")[1]).toBe(settled);
    expect(git(w.remote, "log", "-1", "--format=%P", settled).trim().split(" ")[0]).toBe(w.tip);
    expect(git(w.remote, "rev-list", "v0.8.0").split("\n")).not.toContain(work);
    expect(git(w.second.worktree, "log", "-1", "--format=%P", "HEAD").trim().split(" ")).toEqual([work, settled]);
    c.send({ type: "readLists", requestId: 7 });
    await c.until(() => (c.workItem(w.second.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.watchMerged()).toEqual(["merged 2"]);
  });

  it("keeps no daemon with no client for the merges it holds back while the release itself waits for the person's merge (#2049, S4 and S7)", async () => {
    const w = await waiting(heldRelease());
    const exits: IdleCause[] = [];
    const { d, c, held } = await w.start({ idleExitMs: 50, onIdle: (cause) => exits.push(cause) });
    await held(HELD);
    c.socket.close();
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([exits, w.merged(), d["parts"].pullRequest.waits.waits()]).toEqual([["idle"], [], []]);
  });

  it("keeps a daemon with no client until the release is tagged and the delegated work item it held back is brought up to the settled base and merged (#2049, S3, S4 and S6)", async () => {
    const w = await beside({ [`${T}/1-a/routing.md`]: "# Routing\n" }, closeOf({ pullRequest: null, holdsSince: NOW }));
    // A check of the settle's pull request runs until the client has left.
    w.set("pending-91");
    const exits: IdleCause[] = [];
    const { c, d } = await w.starts(100, { idleExitMs: 50, onIdle: (cause) => exits.push(cause) });
    await c.until(() => (latestRelease(c.messages)?.close?.says?.includes("#91") === true && c.workItem(w.second.id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    c.socket.close();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it, many idle waits long.
    await pause(600, "no exit while the release closes");
    expect([exits, w.watchMerged()]).toEqual([[], []]);
    w.unset("pending-91");
    await untilStored(d, () => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect([exits, w.closeMerged(), w.watchMerged()]).toEqual([["idle"], ["merged 91", "merged 92"], ["merged 2"]]);
  });

  it("holds from the release's own pull request on where the close needs nothing of its settle's closed one, so a delegated work item whose pull request comes then waits for the tag (A6b)", async () => {
    // At this tip the settle would have a settler rewrite the memo of `2-b`, and the close waits for nothing.
    const w = await beside({ [`${T}/2-b/decisions.md`]: OPEN, [`${T}/2-b/gaps.md`]: "# Closing memo\n" }, null, false);
    w.set(`listed-${named(settleBranch("0.8.0", w.tip))}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    // A check of the release's pull request runs until the second work item is held.
    w.set("pending-91");
    const c = await w.start(200);
    await c.until(() => (latestRelease(c.messages)?.state === "closing" ? true : undefined));
    w.openSecond();
    await c.until(() => (c.workItem(w.second.id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    expect(c.workItem(w.second.id)?.pullRequest?.held).toBe(HELD);
    // A check that runs ends by itself, once the close reads the second's pull request as one the hold keeps back (#2017, round 3).
    await c.until(() => (latestRelease(c.messages)?.close?.says?.startsWith("A check on the head of the release's pull request #91") === true && c.workItem(w.second.id)?.pullRequest?.heldForPerson === undefined ? true : undefined));
    expect([w.closeMerged(), c.workItem(w.second.id)?.chain ?? null]).toEqual([[], null]);
    w.unset("pending-91");
    // The hold ends at the tag, and the second's chain begins once it has. That it is brought up and merged from there stands in the case of A2 and A4, and that a merge without its tag ends no hold in the first case.
    const release = await c.until(() => ((c.workItem(w.second.id)?.chain ?? null) !== null ? latestRelease(c.messages) : undefined));
    expect(release).toMatchObject({ state: "closed", close: { pullRequest: { number: 91 }, tagged: true, holdsSince: NOW } });
    expect(w.closeMerged()).toEqual(["merged 91"]);
  });

  it("marks the merge it holds back as a person's while the settle's pull request waits for their merge, before the release has a pull request of its own (#2017, round 3)", async () => {
    const w = await beside({ [`${T}/1-a/routing.md`]: "# Routing\n" }, closeOf({ pullRequest: null, holdsSince: NOW }), true, false, "person");
    const c = await w.start(200);
    await c.until(() => (c.workItem(w.second.id)?.pullRequest?.heldForPerson === true ? true : undefined));
    expect(c.workItem(w.second.id)?.pullRequest).toMatchObject({ held: HELD, releaseHold: "0.8.0" });
    expect(latestRelease(c.messages)).toMatchObject({ state: "open", close: { pullRequest: null, says: settleSays.waits(91, BASE), heldForPerson: true } });
  });

  it("lifts the hold once the release's merged work item is archived while the settle's pull request is open, so the release's late delegated work item merges, and stops at nothing for the person while that work is still to merge (A6d, S13 of #2016)", async () => {
    const w = await beside({ [`${T}/1-a/routing.md`]: "# Routing\n" }, closeOf({ pullRequest: null, holdsSince: NOW }), true, true);
    // A check of the settle's pull request #91 runs, so Owlery does not merge it.
    w.set("pending-91");
    const c = await w.start(200);
    await c.until(() => (latestRelease(c.messages)?.close?.says?.includes("#91") === true && c.workItem(w.second.id)?.pullRequest?.releaseHold === "0.8.0" ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 7, id: w.first.id, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 7);
    const stopped = await c.until(() => (c.workItem(w.second.id)?.pullRequest?.state === "merged" ? stopsIn(c.messages) : undefined));
    expect([w.watchMerged(), w.closeMerged(), latestRelease(c.messages)?.close?.holdsSince, stopped]).toEqual([["merged 2"], [], null, []]);
  });

  it("waits, once that late work merged, for the settle's pull request of the earlier tip, which it names and stops at for the person, and goes on to a new settle and the tag once it is closed (A6d, S12 of #2016)", async () => {
    const w = await beside({ [`${T}/1-a/routing.md`]: "# Routing\n" }, closeOf({ pullRequest: null, holdsSince: null }), true, true);
    w.lateMerged();
    w.set("next", "92\n");
    // GitHub lists the settle's pull request of the earlier tip open still, and the close waits for it as for any other, with no hold.
    const late = pullLine(2, TITLES[1] as string, "closed", "2026-12-16T09:00:00Z");
    w.listInto(late, pullLine(91, SETTLE_TITLE, "open"));
    const c = await w.start(200);
    await c.until(() => (latestRelease(c.messages)?.close?.says === `Waits for the pull requests open into \`${BASE}\` to merge or close: #91 (${SETTLE_TITLE}).` ? true : undefined));
    expect(latestRelease(c.messages)).toMatchObject({ state: "open", close: { holdsSince: null } });
    expect(stopsIn(c.messages)).toEqual(["#91"]);
    w.set("closed-91");
    w.listInto(late, pullLine(91, SETTLE_TITLE, "closed"));
    await c.until(() => (latestRelease(c.messages)?.state === "closed" ? true : undefined));
    expect(w.closeMerged()).toEqual(["merged 92", "merged 93"]);
    // The tagged tree holds the late work.
    expect(git(w.remote, "rev-list", "v0.8.0").split("\n")).toContain(head(w.second.worktree));
  });
});
