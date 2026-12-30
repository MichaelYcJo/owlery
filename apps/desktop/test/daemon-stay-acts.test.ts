// layer: daemon
// What a running daemon with no client does with an act under way when its
// idle wait passes (`src/daemon/daemon-clients.ts#ClientsSubject.idled` and
// `src/daemon/acts.ts`, #2049's S9), over real git and a stand-in for `gh`:
// it finishes the act and then ends. Each act is held by a program of the
// case's until the case lets it go, so a case waits on what the act has
// reached and never on how long it takes. Which acts are under way, from
// values, is `acts.test.ts`'s, a press that runs in no queue, the publish of
// a draft, is `daemon-publish-draft.test.ts`'s, and a daemon that waits for a
// check is `daemon-stay.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { DaemonOptions } from "../src/daemon/daemon";
import { NUMBER_SAYS } from "../src/daemon/release-number";
import { RELEASES_FILE } from "../src/daemon/releases";
import { type IdleCause, STAY_LIMIT_MS } from "../src/daemon/stay";
import type { Release } from "../src/shared/protocol-release";
import { cleanups, client, daemon, recordIn, storedWorlds, withDirectory, withStoredWorkItems } from "./daemon-run";
import { commitsIn, DEFAULT } from "./daemon-word-cases";
import { BRANCH, named, settling } from "./release-settle-world";
import { git, temporaryRepository } from "./repositories";
import { signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";

/** The work items a case starts from, in a world this file builds once. */
const stored = storedWorlds(["Reversed"]);
/** The idle wait of the daemons here. */
const IDLE = 50;
/** What a case lets pass for an exit that must not come: many idle waits. */
const NO_EXIT = 600;
const NOW = new Date(2026, 11, 15, 9).getTime();

/** A daemon's idle exit as a case reads it, after an idle wait of `idleExitMs`: `exits`, why the daemon asked to exit since the last client left, the options that note it, and the clock, which the case moves. */
function idle(idleExitMs = IDLE) {
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  const options: Partial<DaemonOptions> = { idleExitMs, onIdle: (cause) => exits.push(cause), now: () => clock.now };
  return { exits, clock, options };
}

/** Closes the one client and waits until the daemon has seen it go. */
async function leaves(d: Awaited<ReturnType<typeof daemon>>["daemon"], c: Awaited<ReturnType<typeof client>>, exits: IdleCause[]): Promise<void> {
  exits.length = 0;
  c.socket.close();
  await until(() => (d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
}

/** The text of a program that notes in `begun` that it was reached and goes on once the file `go` stands, and what the case does with the two. */
function held(base: string) {
  const [begun, go] = [join(base, "act-begun"), join(base, "act-go")];
  return {
    body: `touch '${begun}'\nwhile [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.02; done`,
    reached: () => until(() => (existsSync(begun) ? true : undefined), "the act's program"),
    go: () => writeFileSync(go, ""),
  };
}

/** The daemon has asked for no exit though many idle waits have passed, and then asks for one once the act went on. */
async function staysUntil(exits: IdleCause[], go: () => void): Promise<void> {
  // A wait that measures time on purpose: an exit that waits for no act would have come within it.
  await pause(NO_EXIT, "no exit while an act is under way");
  expect(exits).toEqual([]);
  go();
  await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
  expect(exits).toEqual(["idle"]);
}

/** A repository whose worktrees each wait in its `post-checkout` hook as git makes them, and a daemon with a client. */
async function repositoryHeld(idleExitMs?: number) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const read = idle(idleExitMs);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, ...read.options });
  const c = await client(url);
  await c.message("ready");
  const hook = held(made.base);
  standIn(join(made.repo, ".git", "hooks", "post-checkout"), hook.body);
  return { ...made, ...read, runDir, d, url, c, hook };
}

/** The same once the client asked for a work item, whose creation waits in the hook. */
async function creating(idleExitMs?: number) {
  const made = await repositoryHeld(idleExitMs);
  made.c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Begun just before", cols: 80, rows: 24 });
  await made.hook.reached();
  return made;
}

/** The work items of a run folder's store, by their titles, each with whether its worktree stands. */
const storedIn = (runDir: string): [string, boolean][] => {
  const file = join(runDir, "repositories.json");
  if (!existsSync(file)) return [];
  return (JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { title: string; worktree: string }[] }[] }).repositories.flatMap(({ workItems }) => workItems.map(({ title, worktree }): [string, boolean] => [title, existsSync(join(worktree, ".git"))]));
};

describe("a daemon with no client and an act under way (#2049, S9)", () => {
  it("finishes a creation whose hook outlasts many idle waits, says meanwhile that a change is under way and none once it ended, and then ends", async () => {
    const { d, url, c, hook, exits, runDir } = await creating();
    await leaves(d, c, exits);
    const later = await client(url);
    expect((await later.message("ready")).changing).toBe(true);
    await leaves(d, later, exits);
    expect(storedIn(runDir)).toEqual([]);
    await staysUntil(exits, hook.go);
    expect(storedIn(runDir)).toEqual([["Begun just before", true]]);
    expect((await (await client(url)).message("ready")).changing).toBeUndefined();
  });

  it("waits a whole idle wait after a change ended before it ends, though the wait that ran as the change ended had begun long before", async () => {
    const idleExitMs = 1_500;
    const { d, c, hook, exits } = await creating(idleExitMs);
    await leaves(d, c, exits);
    // A wait that measures time on purpose: the act ends well inside a second idle wait, whose own end would come sooner than a whole one after it.
    await pause(idleExitMs * 1.4, "the middle of the second idle wait");
    const ended = Date.now();
    hook.go();
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(Date.now() - ended).toBeGreaterThanOrEqual(leastSpan(idleExitMs));
  });

  it("ends at the limit where an act has no end, and says so", async () => {
    const { d, c, clock, exits } = await creating();
    await leaves(d, c, exits);
    clock.now += STAY_LIMIT_MS - 1;
    // A wait that measures time on purpose: an exit asked for before the limit would have come within it.
    await pause(NO_EXIT, "no exit before the limit");
    expect(exits).toEqual([]);
    clock.now += 1;
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(exits).toEqual(["wait limit"]);
  });

  it("finishes a change of a repository that no press waits for: the making of a ready worktree, whose press was answered before", async () => {
    const { d, c, repo, hook, exits } = await repositoryHeld();
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("done", (m) => m.requestId === 1);
    // The daemon keeps a worktree ready only where a file says what one needs.
    writeFileSync(join(repo, ".worktreeinclude"), ".env\n");
    c.send({ type: "setRepository", requestId: 2, id: 1, keepReady: { setupCommand: null } });
    await c.message("done", (m) => m.requestId === 2);
    await hook.reached();
    await leaves(d, c, exits);
    await staysUntil(exits, hook.go);
    expect(git(repo, "worktree", "list", "--porcelain").match(/^worktree /gmu)).toHaveLength(2);
  });

  it("finishes the commit of a person's word that was answered before the client left", async () => {
    const read = idle();
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Reversed"]), read.options);
    const [item] = workItems;
    const directory = withDirectory(item!);
    d.decided(item!.id, { ...DEFAULT });
    const before = commitsIn(item!.worktree);
    const signer = held(made.base);
    signsThrough(made.repo, signer.body);
    c.send({ type: "reverseDecision", requestId: 1, workItemId: item!.id, decisionId: 1, message: "Not this." });
    await signer.reached();
    await leaves(d, c, read.exits);
    await staysUntil(read.exits, signer.go);
    expect(commitsIn(item!.worktree)).toBe(before + 1);
    expect(recordIn(directory)).not.toBeNull();
  });

  it.each(["a read of a release's close", "the person's word on a release's number"] as const)("ends only once %s has ended, and says a change is under way of the word alone", async (what) => {
    const w = await settling();
    w.set(`pulls-${named(BRANCH)}`, "");
    const read = idle();
    const word = what === "the person's word on a release's number";
    // The remote's half of git, which waits while the case holds it: a fetch and a read of the remote's tags both start it.
    const [hold, begun] = [join(w.base, "hold"), join(w.base, "pack-begun")];
    const pack = standIn(join(w.base, "upload-pack"), `if [ -e '${hold}' ]; then touch '${begun}'; while [ -e '${hold}' ] && [ -e "$0" ]; do sleep 0.02; done; fi\nexec git upload-pack "$@"`);
    git(w.repo, "config", "remote.origin.uploadpack", pack);
    const run = await w.start({ ...read.options, roleAdapter: fakeAdapter(), releaseNumber: true, releaseCloseMs: word ? 600_000 : 200 });
    await run.release((release) => release.close?.says === NUMBER_SAYS.waitsForWord("0.8.0"));
    writeFileSync(hold, "");
    if (word) run.c.send({ type: "answerReleaseNumber", requestId: 1, release: 1, version: "0.9.0" });
    await until(() => (existsSync(begun) ? true : undefined), "the read of the remote, held");
    await leaves(run.d, run.c, read.exits);
    const later = await client(run.c.socket.url);
    expect((await later.message("ready")).changing).toBe(word ? true : undefined);
    await leaves(run.d, later, read.exits);
    await staysUntil(read.exits, () => rmSync(hold));
    const [release] = (JSON.parse(readFileSync(join(w.base, "run", RELEASES_FILE), "utf8")) as { releases: Release[] }).releases;
    expect(release?.version).toBe(word ? "0.9.0" : "0.8.0");
  });
});
