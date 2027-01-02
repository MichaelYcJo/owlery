// layer: daemon
// The daemon's follow of each open release's milestone
// (`src/daemon/daemon-release-milestones.ts`, #1238, `frame/design.md` S3,
// S4, S6, S7, S10 and S11, H1 to H3): which releases it reads, when, one
// release at a time, what the lists carry of what it read, what a read that
// fails keeps, and the close during a read. Every daemon runs on the fake
// adapter, on a repository the case makes and releases written to its run
// folder, and its `gh` is a stand-in that notes each call; no case reaches
// GitHub. What the follow holds of a release no list can show, after the
// daemon's close or once the release left `open`, is read from the subject
// built alone. The call and the reader of its answer are `milestones.test.ts`'s,
// and the read at an opening's end is `daemon-releases.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RELEASE_MILESTONES_EVERY_MS, ReleaseMilestonesSubject } from "../src/daemon/daemon-release-milestones";
import { milestoneIssuesArgs } from "../src/daemon/milestones";
import { RELEASES_FILE } from "../src/daemon/releases";
import type { StoredRepository } from "../src/daemon/repositories";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import { type ListedRelease, type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { cleanups, client, daemon } from "./daemon-run";
import { temporaryRepository, writeStore } from "./repositories";
import { publishAnswer, takeAnswer } from "./stand-in-answers";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

/** The 2026-12-21 09:00 of the machine's clock the cases' daemons start at. */
const NOW = new Date(2026, 11, 21, 9).getTime();
/** How often the timed reads of a case that wants them run: far under the interval the daemon takes where it is given none. */
const POLL_MS = 40;

/** A release as `releases.json` keeps it, open by default, with the milestone of the number given, in the repository of id 1. */
const releaseOf = (id: number, version: string, milestone: number | null, more: Partial<Release> = {}): Release => ({
  id,
  repositoryId: 1,
  version,
  branch: `release/v${version}`,
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: milestone === null ? null : { number: milestone, title: `release: ${version}`, url: `https://github.com/owner/project/milestone/${String(milestone)}`, made: true, description: null },
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: NOW }, releaseMerge: { by: "person", words: releaseMergeWords("person", "main"), at: NOW } },
  request: 1,
  state: "open",
  stopped: null,
  openedAt: NOW,
  close: null,
  proposal: null,
  numberTaken: null,
  ...more,
});

/** An issue as GitHub's REST list gives one, and as the lists carry it. */
const rest = (number: number, state: "open" | "closed") => ({ number, title: `Issue ${String(number)}`, html_url: `https://github.com/owner/project/issues/${String(number)}`, state });
const shown = (number: number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}` });

/**
 * A stand-in for the person's `gh` under `base` that notes each call and
 * answers the read of a milestone's issues by the milestone's number, with
 * what the case set for that number (`answer`), and `[]` where it set
 * nothing, and the list of the milestones alike; a held answer notes its process id and stands until a signal ends
 * it or its folder is gone. Any other call exits 97. A call takes its answer,
 * which one rename made stand, before it notes itself.
 */
function milestoneGh(base: string) {
  const folder = join(base, "gh-milestones");
  mkdirSync(folder);
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      "k=other",
      'case "$1 $2" in "api repos/{owner}/{repo}/issues?milestone="*) n="${2#*milestone=}"; k="issues-${n%%&*}" ;; "api repos/{owner}/{repo}/milestones?"*) k=milestones ;; esac',
      takeAnswer("$k"),
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'if [ "$k" = other ]; then echo "the stand-in answers no such call: gh $*" >&2; exit 97; fi',
      'if [ -e "$r/hold" ]; then echo $$ >> "$d/held"; while [ -e "$0" ]; do sleep 0.1; done; exit 0; fi',
      'if [ -e "$r/err" ]; then cat "$r/err" >&2; fi',
      'if [ -e "$r/out" ]; then cat "$r/out"; else echo "[]"; fi',
      'exit "$(cat "$r/exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
  const lines = (name: string): string[] => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8").split("\n").filter((line) => line !== "") : []);
  return {
    gh: [join(folder, "gh")] as [string],
    calls: () => lines("calls"),
    held: () => lines("held").map(Number),
    /** Has the list of the milestones fail as a `gh` that is not logged in does. */
    loggedOut: (): void => publishAnswer(folder, "milestones", { err: LOGGED_OUT, exit: "4" }),
    answer: (milestone: number, answer: { issues?: ReturnType<typeof rest>[]; err?: string; exit?: number; hold?: true }): void =>
      publishAnswer(folder, `issues-${String(milestone)}`, { out: answer.issues === undefined ? undefined : JSON.stringify(answer.issues), err: answer.err, exit: answer.exit === undefined ? undefined : String(answer.exit), hold: answer.hold === undefined ? undefined : "1" }),
  };
}

/** What `gh` prints, and exits with 4, where it is not logged in. */
const LOGGED_OUT = "To get started with GitHub CLI, please run:  gh auth login\n";

/** The call that reads the milestone of the number, as the stand-in notes it. */
const callOf = (milestone: number): string => milestoneIssuesArgs(milestone).join(" ");

/**
 * The machine of a case: a repository the daemon keeps as id 1, the
 * releases given in its run folder, the stand-in for `gh` with the answers
 * `before` sets, a clock the case moves, and a daemon that follows the open
 * releases' milestones, with a client that was told its `ready`.
 */
async function following(releases: readonly Release[], options: Partial<DaemonOptions> = {}, before: (gh: ReturnType<typeof milestoneGh>) => void = () => undefined) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = milestoneGh(made.base);
  before(gh);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  writeStore(runDir, made.repo, []);
  writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: releases.length + 1, releases }), { mode: 0o600 });
  const clock = { now: NOW };
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => clock.now, commitPollMs: 60_000, releaseMilestones: true, releaseMilestonesPollMs: 600_000, ...options });
  const c = await client(url);
  await c.message("ready");
  return { ...made, gh, clock, d, url, c };
}
type Connected = Awaited<ReturnType<typeof following>>["c"];

/** The releases of the newest `ready` or `inbox` a client got. */
const releasesOf = (c: Connected): ListedRelease[] => c.messages.filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox").at(-1)?.releases ?? [];

/** The release of the id in the newest lists once it carries what the test names, and waits for it. */
const releaseWhere = (c: Connected, id: number, test: (release: ListedRelease) => boolean): Promise<ListedRelease> =>
  c.until(() => {
    const found = releasesOf(c).find((release) => release.id === id);
    return found !== undefined && test(found) ? found : undefined;
  });

/** The fields a release carries of its milestone's reading (H1). */
const readingFields = (release: ListedRelease | undefined): string[] => Object.keys(release ?? {}).filter((key) => key === "milestoneIssues" || key === "milestoneFailure");

describe("the daemon's follow of the open releases' milestones", () => {
  it("reads the milestone of each open release that holds one at a client's hello, with one call each by the milestone's number, and the lists carry the open and the closed issues by rising number with the time of the read; a release that is closing, one with no milestone and one of a repository the daemon does not keep are read by no call and carry nothing (S3, S10, H1, H2)", async () => {
    const releases = [releaseOf(1, "0.8.0", 33), releaseOf(2, "0.9.0", 34), releaseOf(3, "0.7.0", 32, { state: "closing" }), releaseOf(4, "1.0.0", null, { state: "opening", request: null }), releaseOf(5, "0.6.0", 31, { repositoryId: 2 })];
    const kept = await following(releases, {}, (gh) => gh.answer(33, { issues: [rest(12, "closed"), rest(9, "open"), rest(5, "closed"), rest(3, "open")] }));
    const first = await releaseWhere(kept.c, 1, (release) => release.milestoneIssues !== undefined);
    expect(first.milestoneIssues).toEqual({ open: [shown(3), shown(9)], closed: [shown(5), shown(12)], cut: false, readAt: NOW });
    expect(readingFields(first)).toEqual(["milestoneIssues"]);
    const second = await releaseWhere(kept.c, 2, (release) => release.milestoneIssues !== undefined);
    expect(second.milestoneIssues).toEqual({ open: [], closed: [], cut: false, readAt: NOW });
    expect(kept.gh.calls()).toEqual([callOf(33), callOf(34)]);
    for (const id of [3, 4, 5]) expect(readingFields(releasesOf(kept.c).find((release) => release.id === id))).toEqual([]);
  });

  it("reads one release at a time and starts no second read of a release while its call runs, and a look that comes during that call reads it once more after the others (S3)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33), releaseOf(2, "0.9.0", 34)], { listsWaitMs: 20_000 }, (gh) => gh.answer(33, { hold: true }));
    await until(() => (kept.gh.held().length === 1 ? true : undefined), "the read of the first release, held");
    // A refresh and a second client's hello while the first call is held: the second release's read waits behind it, and neither starts a call.
    kept.c.send({ type: "readLists", requestId: 3 });
    await kept.c.message("done", (m) => m.requestId === 3);
    const second = await client(kept.url);
    await second.message("ready");
    expect(kept.gh.calls()).toEqual([callOf(33)]);
    // The held call ends with a signal, as a call the person's gh never answers ends at its limit: the queue goes on, and the read of the first release the looks asked for comes after the second's.
    kept.gh.answer(33, { issues: [rest(9, "open")] });
    const [pid = 0] = kept.gh.held();
    process.kill(pid, "SIGTERM");
    const read = await releaseWhere(kept.c, 1, (release) => release.milestoneIssues !== undefined && release.milestoneFailure === undefined);
    expect(read.milestoneIssues?.open).toEqual([shown(9)]);
    // That read was the last the looks queued: a refresh now reads each release once more, and the calls a third read of either would add come before the refresh's.
    kept.c.send({ type: "readLists", requestId: 4 });
    await until(() => (kept.gh.calls().length >= 5 ? true : undefined), "the reads of the refresh after the queue ended");
    expect(kept.gh.calls()).toEqual([callOf(33), callOf(34), callOf(33), callOf(33), callOf(34)]);
  });

  it("sends every client the lists where a read gives other issues, another cut or a failure, and nothing where it gives the same at a later time; a read that fails keeps the issues and the time of the last read that succeeded with the failure's sentence, and the next read that succeeds takes the sentence away (S6, S7, S9)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33)], {}, (gh) => gh.answer(33, { issues: [rest(9, "open")] }));
    await releaseWhere(kept.c, 1, (release) => release.milestoneIssues !== undefined);
    // A second client's hello reads the release again a minute later, with the same answer: that read sends no lists.
    kept.clock.now += 60_000;
    const other = await client(kept.url);
    await other.message("ready");
    await until(() => (kept.gh.calls().length === 2 ? true : undefined), "the read the second hello asked for");
    // A read that gives another issue after it reaches the second client in an inbox, its first: had the read before it sent the lists, the second client would have got them first, since one read ends before the next starts.
    kept.clock.now += 60_000;
    kept.gh.answer(33, { issues: [rest(9, "open"), rest(5, "closed")] });
    kept.c.send({ type: "readLists", requestId: 4 });
    const inboxes = () => other.messages.filter((m) => m.type === "inbox");
    await releaseWhere(other, 1, (release) => release.milestoneIssues?.closed.length === 1);
    expect(inboxes()).toHaveLength(1);
    expect(releasesOf(other)[0]?.milestoneIssues?.readAt).toBe(NOW + 120_000);
    // A whole page is a cut reading, which the lists carry.
    const page = Array.from({ length: 100 }, (_, at) => rest(at + 1, "open"));
    kept.gh.answer(33, { issues: page });
    kept.c.send({ type: "readLists", requestId: 5 });
    await releaseWhere(other, 1, (release) => release.milestoneIssues?.cut === true);
    expect(inboxes()).toHaveLength(2);
    // GitHub refuses the milestone's number: the issues and the time of the last read that succeeded stay, with gh's first line.
    kept.clock.now += 60_000;
    const said = "gh: Validation Failed (HTTP 422)";
    kept.gh.answer(33, { err: `${said}\n`, exit: 1 });
    kept.c.send({ type: "readLists", requestId: 6 });
    const failed = await releaseWhere(other, 1, (release) => release.milestoneFailure !== undefined);
    expect(failed.milestoneFailure).toBe(`gh ${callOf(33)} exited with code 1: ${said}`);
    expect(failed.milestoneIssues).toMatchObject({ cut: true, readAt: NOW + 120_000 });
    expect(failed.milestoneIssues?.open).toHaveLength(100);
    // The next read that succeeds takes the sentence away.
    kept.gh.answer(33, { issues: [rest(9, "open")] });
    kept.c.send({ type: "readLists", requestId: 7 });
    const back = await releaseWhere(other, 1, (release) => release.milestoneFailure === undefined && release.milestoneIssues?.cut === false);
    expect(back.milestoneIssues).toEqual({ open: [shown(9)], closed: [], cut: false, readAt: NOW + 180_000 });
    expect(readingFields(back)).toEqual(["milestoneIssues"]);
  });

  it("sends the sentence of a read that failed with no issues, for a release no read has succeeded for, with no full stop at its end (S7)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33)], {}, (gh) => gh.answer(33, { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 }));
    const failed = await releaseWhere(kept.c, 1, (release) => release.milestoneFailure !== undefined);
    expect(failed.milestoneFailure).toBe("gh is not logged in to GitHub, so Owlery cannot read the issues of the release's milestone: run `gh auth login` in a terminal, then read again");
    expect(readingFields(failed)).toEqual(["milestoneFailure"]);
    // A first line of gh's that ends with a full stop is said without it.
    kept.gh.answer(33, { err: "error connecting to api.github.com.\n", exit: 1 });
    kept.c.send({ type: "readLists", requestId: 3 });
    const said = await releaseWhere(kept.c, 1, (release) => release.milestoneFailure?.startsWith("gh api") === true);
    expect(said.milestoneFailure).toBe(`gh ${callOf(33)} exited with code 1: error connecting to api.github.com`);
  });

  it("reads each open release again on the timer while a client is connected, starts no call while none is, and the hello of the next client arranges the timer again (S4)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33)], { releaseMilestonesPollMs: POLL_MS });
    await until(() => (kept.gh.calls().length >= 3 ? true : undefined), "the timed reads");
    kept.c.socket.close();
    // The timer queues no read once the daemon holds no client, so every read queued before has ended once none is left.
    await until(() => (kept.d["clients"].size === 0 && kept.d["parts"].releaseMilestones["reading"].size === 0 ? true : undefined), "no client, and the end of the last read of the milestones");
    const calls = kept.gh.calls().length;
    // A wait that measures time on purpose: a timed read with no client would call gh again within ten intervals, and none must.
    await pause(POLL_MS * 10, "the timer reads nothing while no client is connected");
    expect(kept.gh.calls()).toHaveLength(calls);
    const next = await client(kept.url);
    await next.message("ready");
    await until(() => (kept.gh.calls().length >= calls + 3 ? true : undefined), "the timed reads after the next hello");
  });

  it("arranges its timed read five minutes ahead where the options name no time", async () => {
    const arranged = vi.spyOn(globalThis, "setTimeout");
    cleanups.push(() => arranged.mockRestore());
    const kept = await following([releaseOf(1, "0.8.0", 33)], { releaseMilestonesPollMs: undefined });
    await releaseWhere(kept.c, 1, (release) => release.milestoneIssues !== undefined);
    expect(RELEASE_MILESTONES_EVERY_MS).toBe(5 * 60_000);
    expect(arranged.mock.calls.some(([, delay]) => delay === RELEASE_MILESTONES_EVERY_MS)).toBe(true);
  });

  it("ends the call of gh under way at the daemon's close, holds nothing of it and starts no read queued behind it (S11)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33), releaseOf(2, "0.9.0", 34)], {}, (gh) => gh.answer(33, { hold: true }));
    await until(() => (kept.gh.held().length === 1 ? true : undefined), "the first read, held");
    const [pid = 0] = kept.gh.held();
    await kept.d.close();
    expect(() => process.kill(pid, 0)).toThrow();
    expect(kept.gh.calls()).toEqual([callOf(33)]);
    for (const release of releasesOf(kept.c)) expect(readingFields(release)).toEqual([]);
  });

  it("reads no milestone in a daemon whose options do not turn the follow on: no call at a hello, a readLists or on the timer, and no field of the reading (S11, H3)", async () => {
    const kept = await following([releaseOf(1, "0.8.0", 33)], { releaseMilestones: undefined, releaseMilestonesPollMs: POLL_MS });
    kept.c.send({ type: "readLists", requestId: 3 });
    await kept.c.message("done", (m) => m.requestId === 3);
    // A wait that measures time on purpose: a timer that ran would read within ten intervals.
    await pause(POLL_MS * 10, "no timer reads where the daemon follows no milestone");
    expect(kept.gh.calls()).toEqual([]);
    for (const message of kept.c.messages) if (message.type === "ready" || message.type === "inbox") for (const release of message.releases ?? []) expect(readingFields(release)).toEqual([]);
  });
});

describe("what the follow holds of a release no list shows", () => {
  /** The follow built alone over one release of the repository of id 1, a temporary repository, with the stand-in for `gh` and a count of the lists it asked to send. */
  function alone(release: Release) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = milestoneGh(made.base);
    const releases = [release];
    let sent = 0;
    const subject = new ReleaseMilestonesSubject(
      { releaseMilestones: true, releaseMilestonesPollMs: 600_000, now: () => NOW },
      {
        store: { repository: (id: number) => (id === 1 ? ({ folder: made.repo } as StoredRepository) : undefined) },
        releases: () => releases,
        clients: new Map(),
        commandEnvironment: async () => ({ PATH: process.env.PATH ?? "/usr/bin:/bin" }),
        githubCli: (env, folder) => ({ gh: gh.gh, env, cwd: folder, limitMs: 20_000 }),
        broadcastInbox: () => {
          sent += 1;
        },
      },
    );
    cleanups.push(() => subject.close());
    return { gh, releases, subject, sent: () => sent };
  }

  it("shows no reading of a release once it no longer reads open, and reads it no more (S10)", async () => {
    const w = alone(releaseOf(1, "0.8.0", 33));
    w.gh.answer(33, { issues: [rest(9, "open")] });
    await w.subject.look();
    expect(w.subject.shown(w.releases[0] as Release)).toEqual({ milestoneIssues: { open: [shown(9)], closed: [], cut: false, readAt: NOW } });
    w.releases[0] = releaseOf(1, "0.8.0", 33, { state: "closing" });
    expect(w.subject.shown(w.releases[0])).toEqual({});
    await w.subject.look();
    await w.subject.readNow(1);
    expect(w.gh.calls()).toEqual([callOf(33)]);
  });

  it("holds nothing and sends no lists of a read the daemon's close ended (S11)", async () => {
    const w = alone(releaseOf(1, "0.8.0", 33));
    w.gh.answer(33, { hold: true });
    const looked = w.subject.look();
    await until(() => (w.gh.held().length === 1 ? true : undefined), "the read, held");
    await w.subject.close();
    await looked;
    expect(w.subject.shown(w.releases[0] as Release)).toEqual({});
    expect(w.sent()).toBe(0);
  });
});

describe("the board's reads of a milestone", () => {
  it("answers with the milestone's issues open and closed as GitHub holds them at the ask, for a milestone of no release, keeps nothing of them, and refuses in words that say what to do on the board (#1004, H7)", async () => {
    const { repo, gh, c } = await following([], {}, (stands) => stands.answer(61, { issues: [rest(9, "closed"), rest(8, "open"), rest(7, "open")] }));
    const asked = (message: ClientMessage & { requestId: number }): Promise<ServerMessage> => {
      c.send(message);
      return c.until(() => c.messages.find((answer) => "requestId" in answer && answer.requestId === message.requestId));
    };
    expect(await asked({ type: "readMilestone", requestId: 1, repo, milestone: 61 })).toEqual({ type: "milestoneRead", requestId: 1, milestone: 61, issues: { open: [shown(7), shown(8)], closed: [shown(9)], cut: false, readAt: NOW } });
    gh.answer(61, { issues: [rest(7, "closed")] });
    expect(await asked({ type: "readMilestone", requestId: 2, repo, milestone: 61 })).toMatchObject({ issues: { open: [], closed: [shown(7)] } });
    expect(gh.calls()).toEqual([callOf(61), callOf(61)]);
    expect(await asked({ type: "readMilestone", requestId: 3, repo, milestone: 0 })).toMatchObject({ type: "error", message: "a milestone's issues are listed by its number, and 0 is none" });
    gh.answer(61, { err: LOGGED_OUT, exit: 4 });
    gh.loggedOut();
    const first = "gh is not logged in to GitHub, so Owlery cannot";
    expect(await asked({ type: "readMilestone", requestId: 4, repo, milestone: 61 })).toMatchObject({ type: "error", message: `${first} read the issues of the milestone: run \`gh auth login\` in a terminal, then read again` });
    expect(await asked({ type: "listMilestones", requestId: 5, repo, for: "board" })).toMatchObject({ type: "error", message: `${first} list the milestones: run \`gh auth login\` in a terminal, then open the board again` });
    expect(await asked({ type: "listMilestones", requestId: 6, repo })).toMatchObject({ type: "error", message: `${first} list the milestones: run \`gh auth login\` in a terminal, then open the dialog again` });
  });
});
