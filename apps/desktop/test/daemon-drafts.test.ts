// layer: daemon
// The daemon's reads of the repositories' draft releases
// (`src/daemon/daemon-drafts.ts`, #811): when it reads, one repository at a
// time and never two reads of one at once, what it holds of what it read and
// sends with the repositories, and the close during a read. Every daemon runs
// on the fake adapter, on a repository the case makes, and its `gh` is a
// stand-in that notes each call; no case reaches GitHub. The call and the
// reader of its answer are `draft-releases.test.ts`'s.
import { describe, expect, it, vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
import { DRAFTS_EVERY_MS } from "../src/daemon/daemon-drafts";
import type { ServerMessage } from "../src/shared/protocol";
import type { Repository } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { draftsText, githubStandIn, releaseNode } from "./github-stand-in";
import { git, temporaryRepository } from "./repositories";
import { pause, until } from "./waits";

const OLDER = releaseNode("v0.5.0", "2026-11-20T10:00:00Z");
const NEWER = releaseNode("v0.7.0", "2026-12-10T10:00:00Z");
const PUBLISHED = releaseNode("v0.6.0", "2026-12-01T10:00:00Z", { isDraft: false });
/** The drafts of `OLDER` and `NEWER` as a client is sent them, the newest first. */
const BOTH = [
  { name: "Owlery v0.7.0", tag: "v0.7.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.7.0", createdAt: "2026-12-10T10:00:00Z" },
  { name: "Owlery v0.5.0", tag: "v0.5.0", url: "https://github.com/owner/project/releases/tag/untagged-v0.5.0", createdAt: "2026-11-20T10:00:00Z" },
];
/** How often the timed reads of a case that wants them run: far under the interval the daemon takes where it is given none. */
const POLL_MS = 40;

/** What the daemon kept on the machine of a case: a repository the case makes, a stand-in `gh`, a clock the case moves, and a daemon with the drafts' reads on, with a client that was told its `ready`. */
async function watching(options: Partial<DaemonOptions> = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = githubStandIn(made.base, made.repo);
  const clock = { now: 1_800_000_000_000 };
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => clock.now, commitPollMs: 60_000, draftReleases: true, draftPollMs: 600_000, ...options });
  const c = await client(url);
  await c.message("ready");
  return { ...made, gh, clock, d, url, c };
}
type Kept = Awaited<ReturnType<typeof watching>>;
type Connected = Kept["c"];

/** Adds a repository by a folder, with the request number given, and waits for the answer. */
async function add(c: Connected, folder: string, requestId = 1): Promise<void> {
  c.send({ type: "addRepository", requestId, folder });
  await c.message("done", (m) => m.requestId === requestId);
}

/** The repositories of the newest `ready` or `inbox` the client got. */
const repositoriesOf = (c: Connected): Repository[] => (c.messages.filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox").at(-1)?.repositories ?? []) as Repository[];

/** The first repository of the newest lists once it carries what the test names, and waits for it. */
const repositoryWhere = (c: Connected, test: (repository: Repository) => boolean): Promise<Repository> =>
  c.until(() => {
    const [first] = repositoriesOf(c);
    return first !== undefined && test(first) ? first : undefined;
  });

const answer = (kept: Kept, permission: string | null, nodes: Record<string, unknown>[]): void => kept.gh.answer("api graphql", { out: draftsText(permission, nodes) });

describe("the daemon's reads of the drafts", () => {
  it("reads a repository at its adding while a client is connected, with the one call of the read, and sends its drafts the newest first with the time of the read and no failure (D1, D11, H1)", async () => {
    const kept = await watching();
    answer(kept, "ADMIN", [OLDER, PUBLISHED, NEWER]);
    await add(kept.c, kept.repo);
    const repository = await repositoryWhere(kept.c, (r) => r.drafts !== undefined);
    expect(repository.drafts).toEqual(BOTH);
    expect(repository.draftsReadAt).toBe(kept.clock.now);
    expect("draftsFailure" in repository).toBe(false);
    expect(kept.gh.calls()).toEqual([DRAFTS_ARGS.join(" ")]);
  });

  it("reads each repository at a client's hello, and again at a readLists whose inbox then carries what GitHub gives now, a draft published meanwhile gone from it (D3)", async () => {
    const kept = await watching();
    answer(kept, "ADMIN", [OLDER, NEWER]);
    await add(kept.c, kept.repo);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 2);
    // A second client's hello reads it again, and its `ready` is sent without waiting for the read.
    answer(kept, "ADMIN", [OLDER, PUBLISHED, { ...NEWER, isDraft: false }]);
    const second = await client(kept.url);
    await second.message("ready");
    await repositoryWhere(second, (r) => r.drafts?.length === 1);
    expect(kept.gh.calls()).toHaveLength(2);
    // The read a readLists asks for reaches the client in an inbox once it has ended; the answer does not wait for it.
    answer(kept, "ADMIN", []);
    kept.c.send({ type: "readLists", requestId: 7 });
    await kept.c.message("done", (m) => m.requestId === 7);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 0);
    expect(kept.gh.calls()).toHaveLength(3);
  });

  it("reads again each repository whose last read that succeeded gave a permission that pushes every interval while a client is connected, and stops at a read that gave none, which only a look reads again (D3, D6)", async () => {
    const kept = await watching({ draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length >= 3 ? true : undefined), "the timed reads of a repository the person can push to");
    // The draft is published, and a timed read shows it gone.
    answer(kept, "ADMIN", []);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 0);
    answer(kept, "ADMIN", [NEWER]);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    // The person loses the right to push, and the timed read that learns it hides the draft and is the last.
    answer(kept, "READ", [NEWER]);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 0);
    // A wait that measures time on purpose: a timed read of this repository would call gh again within ten intervals, and none must.
    await pause(POLL_MS * 5, "the timer reads no repository the person cannot push to");
    const calls = kept.gh.calls().length;
    await pause(POLL_MS * 10, "the timer reads no repository the person cannot push to");
    expect(kept.gh.calls()).toHaveLength(calls);
    // A look reads it, so a right the person gains shows at their next look.
    answer(kept, "WRITE", [NEWER]);
    const second = await client(kept.url);
    await repositoryWhere(second, (r) => r.drafts?.length === 1);
  });

  it("reads on the timer only while a client is connected, and the hello of the next client arranges it again (D3)", async () => {
    const kept = await watching({ draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length >= 3 ? true : undefined), "the timed reads");
    kept.c.socket.close();
    // A wait that measures time on purpose: a read that was under way when the client left ends, and no timed read follows it within ten intervals.
    await pause(POLL_MS * 5, "the read under way when the client left ends");
    const calls = kept.gh.calls().length;
    await pause(POLL_MS * 10, "the timer reads nothing while no client is connected");
    expect(kept.gh.calls()).toHaveLength(calls);
    const next = await client(kept.url);
    await until(() => (kept.gh.calls().length >= calls + 3 ? true : undefined), "the timed reads after the next hello", { ms: 30_000 });
    expect(next.messages.length).toBeGreaterThan(0);
  });

  it("keeps the drafts and the time of the last read that succeeded where the latest read fails, says why in one sentence for each kind of failure, and takes the sentence away at the next read that succeeds (D7)", async () => {
    const kept = await watching();
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    const first = await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    const readAt = first.draftsReadAt;
    const fails = async (expected: string): Promise<void> => {
      kept.clock.now += 60_000;
      kept.c.send({ type: "readLists", requestId: 20 + kept.gh.calls().length });
      const failed = await repositoryWhere(kept.c, (r) => r.draftsFailure === expected);
      expect(failed.drafts).toEqual([BOTH[0]]);
      expect(failed.draftsReadAt).toBe(readAt);
    };
    // No remote: `git remote` prints nothing in the repository.
    kept.gh.answer("api graphql", { err: "error parsing \"owner\" value: no git remotes found\n", exit: 1 });
    await fails("the repository has no remote, so it has no release on GitHub to read");
    git(kept.repo, "remote", "add", "origin", "https://github.com/owner/project.git");
    kept.gh.answer("api graphql", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    await fails("gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again");
    kept.gh.answer("api graphql", { err: "gh: Could not resolve to a Repository with the name 'owner/project'.\n", exit: 1 });
    await fails("gh api graphql exited with code 1: gh: Could not resolve to a Repository with the name 'owner/project'");
    kept.gh.answer("api graphql", { out: "{}" });
    await fails("gh api graphql printed no list of releases Owlery reads");
    // The read that succeeds again takes the sentence away and moves the time.
    answer(kept, "ADMIN", [NEWER]);
    kept.c.send({ type: "readLists", requestId: 99 });
    const healed = await repositoryWhere(kept.c, (r) => r.draftsFailure === undefined && r.draftsReadAt === kept.clock.now);
    expect(healed.drafts).toEqual([BOTH[0]]);
    expect("draftsFailure" in healed).toBe(false);
  });

  it("sends the sentence of a read that failed with no drafts, for a repository none read has succeeded for, and no drafts field (D7)", async () => {
    const kept = await watching();
    kept.gh.answer("api graphql", { err: "error parsing \"owner\" value: no git remotes found\n", exit: 1 });
    await add(kept.c, kept.repo);
    const repository = await repositoryWhere(kept.c, (r) => r.draftsFailure !== undefined);
    expect(repository.draftsFailure).toBe("the repository has no remote, so it has no release on GitHub to read");
    expect("drafts" in repository || "draftsReadAt" in repository).toBe(false);
  });

  it("starts no second read of a repository while one runs, and reads one repository at a time, however many hellos and refreshes ask (D9)", async () => {
    // The refresh is answered without waiting for the drafts' reads, which stay held: a wait bound over the harness's own would fail the case where the answer waited for them.
    const kept = await watching({ listsWaitMs: 60_000 });
    const other = temporaryRepository("other");
    cleanups.push(other.remove);
    kept.gh.answer("api graphql", { hold: true });
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.held().length === 1 ? true : undefined), "the first read, held");
    // A second repository, a second client's hello and a refresh, all while the first read is held: none starts a call.
    await add(kept.c, other.repo, 2);
    const second = await client(kept.url);
    await second.message("ready");
    kept.c.send({ type: "readLists", requestId: 3 });
    await kept.c.message("done", (m) => m.requestId === 3);
    expect(kept.gh.calls()).toHaveLength(1);
    expect(kept.gh.held()).toHaveLength(1);
  });

  it("reads a repository once more, after the read under way, where a look comes during that read, and the hello and the readLists that come then take that one read (D9, D3)", async () => {
    const kept = await watching({ listsWaitMs: 20_000 });
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [NEWER]), sleep: 0.6 });
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length === 1 ? true : undefined), "the read under way");
    const second = await client(kept.url);
    await second.message("ready");
    kept.c.send({ type: "readLists", requestId: 4 });
    await kept.c.message("done", (m) => m.requestId === 4);
    await until(() => (kept.gh.calls().length === 2 ? true : undefined), "the read that starts after the look");
    await repositoryWhere(second, (r) => r.drafts?.length === 1);
    // A wait that measures time on purpose: the hello and the readLists took one read between them, so no third call comes within twice the stand-in's sleep.
    await pause(1200, "no third read");
    expect(kept.gh.calls()).toHaveLength(2);
  });

  it("takes the read of a repository that waits behind another repository's read where a look comes then, and reads it once more after it ended (D9)", async () => {
    const kept = await watching({ listsWaitMs: 20_000 });
    const other = temporaryRepository("other");
    cleanups.push(other.remove);
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [NEWER]), sleep: 0.6 });
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length === 1 ? true : undefined), "the first repository's read under way");
    // The second repository's read waits behind it, and a refresh queues the first repository's next read behind that one.
    await add(kept.c, other.repo, 2);
    kept.c.send({ type: "readLists", requestId: 3 });
    await kept.c.message("done", (m) => m.requestId === 3);
    await until(() => (kept.gh.calls().length === 2 ? true : undefined), "the second repository's read under way, which the first repository's next read waits behind");
    // A second refresh joins the first repository's next read, which has not started, and queues one more read of the second repository, whose call has.
    kept.c.send({ type: "readLists", requestId: 4 });
    await kept.c.message("done", (m) => m.requestId === 4);
    await until(() => (kept.gh.calls().length === 4 ? true : undefined), "the next reads of both repositories");
    // A wait that measures time on purpose: a read of the first repository that the second refresh queued again would come within twice the stand-in's sleep, and none must.
    await pause(1500, "no fifth read");
    expect(kept.gh.calls()).toHaveLength(4);
  });

  it("sends every client the sentence of a timed read that failed, with no look asking for it (D7)", async () => {
    const kept = await watching({ draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    // Only the timer reads from here: no readLists and no hello, so the inbox that carries the sentence is the one the read's change sends.
    // The repository has a remote, so the failure is `gh`'s own line and not the missing remote's sentence.
    git(kept.repo, "remote", "add", "origin", "https://github.com/owner/project.git");
    kept.gh.answer("api graphql", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    // A timed read that came while the stand-in's answer was being changed may print the old answer under the new exit code, so the case waits for the sentence of the answer it set.
    const failed = await repositoryWhere(kept.c, (r) => r.draftsFailure === "gh api graphql exited with code 1: HTTP 502: Bad Gateway");
    expect(failed.drafts).toEqual([BOTH[0]]);
  });

  it("ends the call of gh under way at the daemon's close, starts no read queued behind it, and resolves the close (D10)", async () => {
    const kept = await watching();
    const other = temporaryRepository("other");
    cleanups.push(other.remove);
    kept.gh.answer("api graphql", { hold: true });
    await add(kept.c, kept.repo);
    await add(kept.c, other.repo, 2);
    await until(() => (kept.gh.held().length === 1 ? true : undefined), "the first read, held");
    const [pid = 0] = kept.gh.held();
    await kept.d.close();
    expect(() => process.kill(pid, 0)).toThrow();
    expect(kept.gh.calls()).toHaveLength(1);
  });

  it("stops the timed reads of a repository that was removed (D11)", async () => {
    const kept = await watching({ draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length >= 3 ? true : undefined), "the timed reads");
    kept.c.send({ type: "removeRepository", requestId: 5, id: 1, workItems: [], running: { panes: [], headless: [] } });
    await kept.c.message("done", (m) => m.requestId === 5);
    // A wait that measures time on purpose: a read that was under way at the removal ends, and no timed read follows it within ten intervals.
    await pause(POLL_MS * 5, "the read under way at the removal ends");
    const calls = kept.gh.calls().length;
    await pause(POLL_MS * 10, "the timer reads no repository that was removed");
    expect(kept.gh.calls()).toHaveLength(calls);
  });

  it("reads no draft in a daemon whose options do not turn the reads on: no call at a hello, an adding, a readLists or on the timer, and no drafts field (D13, D12)", async () => {
    const kept = await watching({ draftReleases: undefined, draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    kept.c.send({ type: "readLists", requestId: 3 });
    await kept.c.message("done", (m) => m.requestId === 3);
    const second = await client(kept.url);
    await second.message("ready");
    // A wait that measures time on purpose: a timer that ran would read within ten intervals.
    await pause(POLL_MS * 10, "no timer reads where the daemon reads no draft");
    expect(kept.gh.calls()).toEqual([]);
    for (const message of [...kept.c.messages, ...second.messages]) if (message.type === "ready" || message.type === "inbox") for (const repository of message.repositories) expect(Object.keys(repository).filter((key) => key.startsWith("drafts"))).toEqual([]);
  });

  it("arranges its timed read fifteen minutes ahead where the options name no time", async () => {
    const arranged = vi.spyOn(globalThis, "setTimeout");
    cleanups.push(() => arranged.mockRestore());
    const kept = await watching({ draftPollMs: undefined });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    expect(DRAFTS_EVERY_MS).toBe(15 * 60_000);
    expect(arranged.mock.calls.some(([, delay]) => delay === DRAFTS_EVERY_MS)).toBe(true);
  });
});
