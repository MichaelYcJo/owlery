// layer: daemon
// The hold of a build on the work it is built after (#917, `frame/design.md`
// Scope item 5): issues handed over in one request, where a later issue's
// frame names the first's issue in the `build-after:` block of its plan. Each
// case starts a daemon on a copy of a world that holds the records root and
// one other work item, and hands the issues over to a stand-in for `gh` that
// reads them; every stage runs on the fake adapter, whose framer writes a
// frame of one phase and whose crafter builds it, so no case starts an agent
// or reaches GitHub. The cases that start where the second of two rests on the
// first's open pull request share one hand-over, which the daemon makes once
// for the file (`handedWork`). The world's bare remote stands in for the remote a
// base is fetched from (P20). The judgment of the hold from values stands in
// `prerequisite-hold.test.ts`, the turn's rest from values in
// `chain-turn.test.ts`, the watch's choice of what it reads in
// `pull-request-watch.test.ts`, the reads of an archived work item's pull
// request in `archived-pull-request.test.ts`, and the turns of the hold that a
// write owes while no turn reads the chain in `prerequisites-turn.test.ts`.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import { KeptOutputs } from "../src/daemon/check-output";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { STAY_LIMIT_MS } from "../src/daemon/stay";
import { withDecision } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { answered, builds, clean, givenInspection, givenRound, judges, noted, planOf, runSection, workedAnswers } from "./chain-roles";
import { chainEnds, untilStored } from "./chain-stages";
import { issueText } from "./daemon-archive-cases";
import { HANG_MS, PULL_REQUEST_URL, type StandingWorld, client, heldGit, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, write } from "./chain-work-item";
import { merged, mergedByHand } from "./merged-by-hand";
import { git } from "./repositories";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { pause, until, within } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item no case runs. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The issues the cases hand over, as `gh issue view` prints them. Each title names the directory the daemon makes at the cases' clock, `1795388700-first-work` and so on. */
const issue = (number: number, title: string) => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z", author: { login: "owner" }, createdAt: "2026-12-14T00:00:00Z", body: "Greet the person.", comments: [] });
const FIRST = issue(7, "First work");
const SECOND = issue(8, "Second work");
const THIRD = issue(9, "Third work");

/** The directory of the second's records, from its worktree's top. */
const SECOND_DIRECTORY = "agentory/threads/1795388700-second-work";

/** A stand-in for the person's `gh` in a folder under `base`, which answers `issue view` of each issue above from its file and hands every other call to `rest`, the stand-in `standing` made. A copy of `handedWork` holds it already. */
function issueGh(base: string, rest: string): [string] {
  const folder = join(base, "gh-prerequisites");
  if (existsSync(folder)) return [join(folder, "gh")];
  mkdirSync(folder);
  for (const each of [FIRST, SECOND, THIRD]) write(folder, `issue-${String(each.number)}.json`, JSON.stringify(each));
  standIn(join(folder, "gh"), [`d='${folder}'`, 'if [ "$1 $2" = "issue view" ]; then cat "$d/issue-$3.json"; exit $?; fi', `exec '${rest}' "$@"`].join("\n"));
  return [join(folder, "gh")];
}

/**
 * Puts a `git` before the real one that, once it has run `git worktree remove`
 * of the folder given, holds that command's end until `release`, so the
 * folder is gone and the archive has not ended, and that notes each read of
 * the work items' branches (`READ_OF_THE_BRANCHES`) made from then on: the
 * daemon's interval read runs its read of the records first and this one
 * after it. `removed` says whether the removal ran, `reads` how many of those
 * reads came after it. The release is also a cleanup.
 */
function removalHeld(base: string, folder: string): { removed: () => boolean; reads: () => number; release: () => void } {
  const bin = join(base, "removal-bin");
  const released = join(bin, "released");
  const removed = join(bin, "removed");
  const noted = join(bin, "reads");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(
    join(bin, "git"),
    [
      `case " $* " in *" worktree remove "*" ${folder} "*)`,
      `  PATH='${path}' git "$@"; status=$?`,
      `  touch '${removed}'`,
      `  while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`,
      "  exit $status ;;",
      "esac",
      `if [ -e '${removed}' ] && [ "$1" = for-each-ref ]; then case "$2" in *ahead-behind*) echo >> '${noted}' ;; esac; fi`,
      `PATH='${path}' exec git "$@"`,
    ].join("\n"),
  );
  process.env.PATH = `${bin}:${path}`;
  const release = (): void => {
    if (existsSync(bin)) writeFileSync(released, "");
    process.env.PATH = path;
  };
  cleanups.push(release);
  return { removed: () => existsSync(removed), reads: () => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").length - 1 : 0), release };
}

/** Writes a work item's pull request into the run folder's `repositories.json` as merged with the commit given. */
function mergedStored(runDir: string, id: number, merge: string): void {
  const file = join(runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: object | null }[] }[] };
  for (const item of stored.repositories.flatMap(({ workItems }) => workItems)) if (item.id === id) item.pullRequest = { ...item.pullRequest, state: "merged", mergeCommit: merge };
  writeFileSync(file, JSON.stringify(stored));
}

/** The plan of one phase, with the block that names the issues given, or `none`. */
const planNaming = (after: string): string => `${planOf([""])}\n## Overlap with the release\n\n\`\`\`iadd\nbuild-after: ${after}\n\`\`\`\n`;

/** A fake adapter whose framer writes a frame of one phase whose plan's block names what `after` gives for the work item's directory, by default `#7` for each work item but the first, whose crafter builds each phase, whose orchestrator judges, whose proofer finds nothing and whose inspector clears. `built` is told the worktree of each build as its crafter starts it. */
function framesAfterFirst(built: (cwd: string) => void = () => {}, after: (directory: string) => string = (directory) => (directory.endsWith("first-work") ? "none" : "#7")): RoleAdapter {
  const answers = workedAnswers();
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "framer") return ["The frame is written."];
      if (role?.role === "proofer") return [clean(givenRound(prompt))];
      if (role?.role === "orchestrator") return [judges(prompt)];
      if (role?.role === "inspector") return [runSection(givenInspection(prompt))];
      return [answered("The phase is built.", answers.said(prompt))];
    },
    work: async (cwd, prompt, role) => {
      if (role?.role === "crafter") {
        built(cwd);
        answers.keep(prompt, builds(cwd, prompt));
      }
      if (role?.role !== "framer") return;
      const directory = /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? "";
      write(cwd, `${directory}/frame/design.md`, "# Design: greeting\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\nFramed 2026-12-14 by framer, before the build.\n");
      write(cwd, `${directory}/frame/plan.md`, planNaming(after(directory)));
      write(cwd, `${directory}/frame/questions.md`, "# Questions for the planner: greeting\n");
    },
  });
}

/**
 * A daemon on a copy of `otherWork`, or of the world given, that runs the adapter given, with the
 * stand-in for `gh` that reads the issues, and the watch's reads 100
 * milliseconds apart; `handMany`, which hands the issues given over in one
 * creation on the route given, from the base given or the repository's own,
 * and gives the ids of the work items it made, in the issues' order; and `restart`, which closes the daemon, does what
 * `between` does, and starts another on the same run folder, with a client of
 * its own, or with none where `connected` is false, and with the options given
 * over those; `connects`, which connects a client to the last one started;
 * `turned`, which settles once the turns of the hold asked for by then have
 * ended; and `still`, which starts the daemon again with no turn of the hold
 * that comes by itself while the case lives, and waits for those its start and
 * the client's hello asked for, so a start of the chain after it is the case's.
 * What ends the daemons stands in `ends`, the case's cleanups where none is given.
 */
async function handing(adapter: RoleAdapter, from: { copy(cleanups: Cleanups): Promise<StandingWorld> } = otherWork, ends: Cleanups = cleanups) {
  const stood = await standing(ends, ["Other work"], { world: from, roleAdapter: adapter });
  await stood.d.close();
  const more = { roleAdapter: adapter, gh: issueGh(stood.made.base, stood.gh.gh[0]), prPollMs: 100, prRestPollMs: 100 };
  let started = stood as Awaited<ReturnType<typeof stood.start>>;
  const connects = async () => {
    const c = await client(started, ends);
    await c.message("ready");
    return c;
  };
  const connect = async (connected = true, options: Parameters<typeof stood.start>[0] = {}) => {
    started = await stood.start({ ...more, ...options });
    if (!connected) return { d: started.d, c: at.c };
    return { d: started.d, c: await connects() };
  };
  let at = { d: stood.d, c: stood.c };
  at = await connect();
  let requestId = 100;
  const handMany = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"], issues: readonly number[], base?: string): Promise<number[]> => {
    const { c } = at;
    requestId += 1;
    const id = requestId;
    const lists = (): WorkItem[] => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? [...m.workItems, ...m.archived] : []));
    c.send({ type: "createWorkItem", requestId: id, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [...issues], handOver: true, route: { route, destination }, ...(base === undefined ? {} : { base }) });
    const answer = await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id));
    if (answer.type === "error") throw new Error(answer.message);
    return c.until(() => {
      const made = issues.map((number) => lists().find((item) => item.issue?.number === number)?.id);
      return made.every((each) => each !== undefined) ? (made as number[]) : undefined;
    });
  };
  const restart = async (between: () => void = () => {}, connected = true, options: Parameters<typeof stood.start>[0] = {}) => {
    await at.d.close();
    between();
    at = await connect(connected, options);
    return at.c;
  };
  const turned = () => at.d["parts"].prerequisites.turning;
  const still = async (): Promise<void> => {
    await restart(() => {}, true, { prRestPollMs: 600_000 });
    await turned();
  };
  return { ...stood, c: () => at.c, daemon: () => at.d, handMany, restart, connects, turned, still };
}

/** The chain of the work item once it rests on the hold of the work it is built after with the sentence given. */
const restsOn = (c: Awaited<ReturnType<typeof handing>>["c"], id: number, says: string): Promise<Chain> =>
  c().until(() => {
    const chain = c().workItem(id)?.chain;
    return chain?.state === "rested" && chain.waits === "prerequisites" && chain.says === says ? chain : undefined;
  });

/** What the second's chain says while it rests on the first's open pull request. */
const UNMERGED = "The build waits for the work it is built after: #7 (First work) has not merged into `main`.";

/** Settles once the second rests on the first's open pull request and the run of neither chain goes on. */
async function waitsOnFirst({ c, daemon }: Pick<Awaited<ReturnType<typeof handing>>, "c" | "daemon">, first: number, second: number): Promise<void> {
  await restsOn(c, second, UNMERGED);
  await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
  await until(() => (daemon()["chains"].size === 0 ? true : undefined), "the end of both chains' runs");
}

/** The world the daemon leaves of the first and the second handed over on the route to the pull request, once the second rests on the first's open pull request, with that daemon closed. */
const handedWork = world(async () => {
  const ends: Cleanups = [];
  const built = await standingWorld(["Other work"]);
  try {
    const stood = await handing(framesAfterFirst(), { copy: () => Promise.resolve(built) }, ends);
    const [first = 0, second = 0] = await stood.handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
    await waitsOnFirst(stood, first, second);
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
  for (const end of ends.reverse()) await end();
  return built;
});

/** `handing` on a copy of `handedWork`, with the ids of its first and its second, once the second rests there as it rested. */
async function handed(adapter: RoleAdapter) {
  const stood = await handing(adapter, handedWork);
  const ofIssue = (number: number): Promise<number> => stood.c().until(() => stood.c().messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? m.workItems : [])).find((item) => item.issue?.number === number)?.id);
  const [first, second] = [await ofIssue(FIRST.number), await ofIssue(SECOND.number)];
  await waitsOnFirst(stood, first, second);
  return { ...stood, first, second };
}

/** The work item's chain as the run folder's store holds it, which a case reads while no client is connected. */
const storedChain = (runDir: string, id: number): Chain | null | undefined => {
  const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] };
  return stored.repositories.flatMap(({ workItems }) => workItems).find((item) => item.id === id)?.chain;
};

/** The stages of a chain, each by its kind. */
const kinds = (chain: Chain | null | undefined): string[] => (chain?.stages ?? []).map(({ kind }) => kind);

/** Commits the plan given in the second's worktree, as a person's edit of the block would. */
const commitPlan = (worktree: string, plan: string): void => {
  write(worktree, `${SECOND_DIRECTORY}/frame/plan.md`, plan);
  git(worktree, "commit", "--quiet", "-am", "docs: change the work the build waits for");
};

/** Lands the first's work, a file `first.txt`, on the bare remote's `main` from a clone of its own under `base`, as a squash merge on GitHub does, which the daemon's clone has not fetched, and gives the commit it made. */
const landsOnRemote = (base: string, remote: string): string => {
  const landing = join(base, "landing");
  git(base, "clone", "--quiet", remote, landing);
  write(landing, "first.txt", "The first work\n");
  git(landing, "add", "first.txt");
  git(landing, "-c", "user.name=Owner", "-c", "user.email=owner@example.com", "commit", "--quiet", "-m", "feat: the first work (#1)");
  git(landing, "push", "--quiet", "origin", "HEAD:main");
  return git(landing, "rev-parse", "HEAD").trim();
};

/** What the stand-in `gh` prints for the first's pull request once it merged, with the merge commit given, or with none. */
const mergedView = (merge: string | null) => ({ out: JSON.stringify({ number: 1, url: "https://github.com/owner/project/pull/1", state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", ...(merge === null ? {} : { mergeCommit: { oid: merge } }), statusCheckRollup: [] }) });

/**
 * Makes the clone's `origin` a remote whose fetch, once begun, waits until
 * the case releases it, as a remote that does not answer: its URL names a
 * host that does not exist, and the clone's own `core.sshCommand` is a
 * stand-in, so nothing reaches the network. The stand-in notes that a fetch
 * began, waits for the release, and then serves the folder `served` with
 * git's own `upload-pack`. The release is also a cleanup, so no stand-in
 * waits past the case.
 */
function heldOrigin(made: { base: string; repo: string }, served: string): { begun: () => boolean; release: () => void } {
  const folder = join(made.base, "held-origin");
  mkdirSync(folder);
  // Git first asks the command, with `-G`, which options it takes, as it asks an `ssh`, and that call is answered at once.
  standIn(join(folder, "ssh"), [`d='${folder}'`, '[ "$1" = -G ] && exit 0', 'touch "$d/begun"', 'until [ -e "$d/release" ] || [ ! -d "$d" ]; do sleep 0.05; done', `exec git upload-pack '${served}'`].join("\n"));
  git(made.repo, "remote", "set-url", "origin", "ssh://owlery.invalid/x.git");
  git(made.repo, "config", "core.sshCommand", `'${join(folder, "ssh")}'`);
  const release = (): void => write(folder, "release", "");
  cleanups.push(release);
  return { begun: () => existsSync(join(folder, "begun")), release };
}

/** Archives the work item as the person does, with its folder removed where `removes` says so. */
async function archive(c: Awaited<ReturnType<typeof handing>>["c"], id: number, removes: boolean): Promise<void> {
  const [planned, archived] = [800 + id * 2, 801 + id * 2];
  c().send({ type: "planArchive", requestId: planned, id });
  const plan = await c().message("archivePlan", (m) => m.requestId === planned);
  c().send({ type: "archiveWorkItem", requestId: archived, id, running: { panes: [], headless: [] }, ...(removes ? { removeFolder: { stamp: plan.stamp, keep: [] } } : {}) });
  expect((await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === archived))).type).toBe("done");
}

describe("a build waits for the work it is built after, and starts once that work has merged (#917, Scope items 5 and 6)", () => {
  it("rests each of two work items built after the first before its build, with no session, and, with no client connected after the daemon's start, starts each build with no person's act once the watch reads the first's pull request merged with a merge commit the base holds (P3, P4, P17, P18, H4)", async () => {
    const { adapter, started } = noted(framesAfterFirst());
    const { c, daemon, gh, made, runDir, handMany, restart } = await handing(adapter);
    const [first = 0, second = 0, third = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number, THIRD.number]);
    const waits = "The build waits for the work it is built after: #7 (First work) has not merged into `main`.";
    const [rested, restedThird] = await Promise.all([restsOn(c, second, waits), restsOn(c, third, waits)]);
    expect([kinds(rested), kinds(restedThird)]).toEqual([["frame"], ["frame"]]);
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
    const before = started.map(({ role }) => role?.role).sort();
    expect(before).toEqual(["crafter", "framer", "framer", "framer", "inspector"]);
    // The first's work lands on the base as a squash merge does, and GitHub then reads its pull request merged with that commit, while a daemon started again runs with no client connected.
    git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the first work (#1)");
    const merge = git(made.repo, "rev-parse", "HEAD").trim();
    await restart(() => gh.answer("view", { out: JSON.stringify({ number: 1, url: "https://github.com/owner/project/pull/1", state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: merge }, statusCheckRollup: [] }) }), false);
    const built = (id: number): boolean => {
      const chain = storedChain(runDir, id);
      return kinds(chain).includes("build") && chain?.state !== "running";
    };
    await untilStored(daemon(), () => (built(second) && built(third) ? true : undefined), "the builds of the second and the third, ended, in the store");
    // Each starts its build once: a later turn of the hold starts nothing the first turn started.
    const next = await restart();
    expect(next.workItem(first)?.pullRequest).toMatchObject({ state: "merged", mergeCommit: merge });
    const builtFor = (id: number): number => kinds(next.workItem(id)?.chain).filter((kind) => kind === "build").length;
    expect([builtFor(second), builtFor(third)]).toEqual([1, 1]);
    // Each took the base once, in its own worktree, by a merge whose second parent is the base that holds the first's work.
    const merges = (id: number): string => git(next.workItem(id)?.worktree ?? "", "log", "--merges", "--format=%P").trim();
    expect([merges(second).split(" ")[1], merges(third).split(" ")[1], merges(second).split("\n").length, merges(third).split("\n").length]).toEqual([merge, merge, 1, 1]);
  });

  it("answers a hello with no change under way while a build only waits, though the hello itself has the hold read again, so an update replaces that daemon (#2049, S16)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { daemon, connects, still, turned } = await handed(adapter);
    await still();
    await until(() => (daemon()["changes"].underWay() === undefined ? true : undefined), "the end of what the daemon's start queued");
    await turned();
    const later = await connects();
    expect((await later.message("ready")).changing).toBeUndefined();
  });

  it.each(["a turn of the hold", "the last read at the limit", "a read after a last one GitHub did not answer"] as const)("keeps a daemon with no client and nothing at work while a build waits, starts the build at %s once the work it waits for merged, and ends once that build's chain is over (#2049, S8, S12, S13)", async (at) => {
    const { adapter } = noted(framesAfterFirst());
    const { daemon, gh, made, runDir, restart, turned, second } = await handed(adapter);
    const exits: string[] = [];
    const clock = { now: NOW };
    const reads = gh.issueReads().length;
    const rest = at === "a turn of the hold" ? {} : { prPollMs: 600_000, prRestPollMs: 600_000 };
    await restart(() => {}, false, { idleExitMs: 50, onIdle: (cause) => exits.push(cause), now: () => clock.now, ...rest });
    await until(() => (gh.issueReads().length > reads ? true : undefined), "the hold's read at the daemon's start");
    await turned();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it, many idle waits after its start.
    await pause(600, "no exit while the build waits");
    expect(exits).toEqual([]);
    git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the first work (#1)");
    const merge = mergedView(git(made.repo, "rev-parse", "HEAD").trim());
    if (at === "a read after a last one GitHub did not answer") {
      gh.answer("view", { err: "error connecting to api.github.com", exit: 1 });
      const views = (): number => gh.calls().filter(([group, call]) => group === "pr" && call === "view").length;
      const before = views();
      clock.now += STAY_LIMIT_MS;
      await until(() => (views() >= before + 2 ? true : undefined), "two reads GitHub did not answer");
      expect(exits).toEqual([]);
    } else clock.now += at === "the last read at the limit" ? STAY_LIMIT_MS : 0;
    gh.answer("view", merge);
    await until(() => (kinds(storedChain(runDir, second)).includes("build") ? true : undefined), "the build of the second, in the store");
    await untilStored(daemon(), () => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    // The exit came only once the run was over, and not for the limit.
    expect([exits, daemon()["chains"].size, storedChain(runDir, second)?.state]).toEqual([["idle"], 0, "rested"]);
  });

  it("ends at the limit a daemon whose build waits behind a change of its repository that never ends, once the last read has had as long as a git may run (#2049, S9, S10)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { daemon, restart, turned } = await handed(adapter);
    const exits: string[] = [];
    const clock = { now: NOW };
    await restart(() => {}, false, { idleExitMs: 50, gitLimitMs: 3_000, onIdle: (cause) => exits.push(cause), now: () => clock.now, prPollMs: 600_000, prRestPollMs: 600_000 });
    await turned();
    let end = (): void => undefined;
    void daemon()["changes"].queue({ repository: 1 }, () => new Promise<void>((resolve) => (end = resolve)));
    // The daemon's close waits for the change.
    cleanups.push(() => end());
    clock.now += STAY_LIMIT_MS;
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(exits).toEqual(["wait limit"]);
  });

  it("builds the second of two work items handed over from a remote's base on a branch that took that base, once the first's pull request reads merged and the remote's base holds its merge commit, after a fetch that failed held it with git's reason and a start fetched again (P20, P2, P3, P4, P14)", async () => {
    const builds: { cwd: string; holds: boolean }[] = [];
    const { adapter } = noted(framesAfterFirst((cwd) => builds.push({ cwd, holds: existsSync(join(cwd, "first.txt")) })));
    const { c, gh, made, remote, daemon, handMany, turned, still } = await handing(adapter);
    git(made.repo, "push", "--quiet", "origin", "main");
    const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number], "origin/main");
    const rested = await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) has not merged into `origin/main`.");
    expect(kinds(rested)).toEqual(["frame"]);
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
    // The first's work lands on the remote's base as a squash merge does, which the clone has not fetched, and the remote is then out of reach.
    const merge = landsOnRemote(made.base, remote);
    renameSync(remote, `${remote}-gone`);
    gh.answer("view", mergedView(merge));
    const failed = `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which \`origin/main\` does not hold yet, since Owlery's fetch of it failed (`;
    const heldAgain = (): Promise<Chain> =>
      c().until(() => {
        const chain = c().workItem(second)?.chain;
        return chain?.state === "rested" && chain.says.startsWith(failed) && chain.says.includes("does not appear to be a git repository") ? chain : undefined;
      });
    await heldAgain();
    await still();
    // A start fetches again, and rests again while the remote is out of reach; a turn of the hold that a write queued before it has ended by then, since the start waits for it.
    expect(await c().startChain(second)).toBe("done");
    const held = await heldAgain();
    expect([kinds(held), builds.length]).toEqual([["frame"], 1]);
    // The turn that run's end asks for reads the hold before the remote is back, so the next start is the person's.
    await until(() => (daemon()["chains"].has(second) ? undefined : true), "the end of that start's run");
    await turned();
    renameSync(`${remote}-gone`, remote);
    expect(await c().startChain(second)).toBe("done");
    await c().until(() => (builds.length === 2 ? true : undefined));
    const worktree = c().workItem(second)?.worktree ?? "";
    // The build started on the head the merge of the base made, which holds the first's work.
    expect(builds[1]).toEqual({ cwd: worktree, holds: true });
    const branch = git(worktree, "branch", "--show-current").trim();
    expect(git(worktree, "log", "--merges", "--format=%P%n%s").trim().split("\n").slice(1)).toEqual([`Merge branch 'origin/main' into ${branch}`]);
    expect(git(worktree, "log", "--merges", "--format=%P").trim().split(" ")[1]).toBe(merge);
  });

  it("writes the second's sentence again when the first rests at the end of a route that opens no pull request, rests it again at a person's start with no build, stops it at a block the reader refuses at the next daemon's start and at one it passes by at a person's start, each with what the person does, and builds at the next start once a commit names none (P5, P10, P11, P12, #2059 S11)", async () => {
    const { adapter, started } = noted(framesAfterFirst());
    const { c, handMany, restart } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("review", "stop", [FIRST.number, SECOND.number]);
    const ended = "The build waits for the work it is built after: #7 (First work) rests at the end of a route that opens no pull request.";
    await chainEnds(c(), first, "rested", (chain) => chain.atEnd === true);
    await restsOn(c, second, ended);
    const crafters = (): number => started.filter(({ role }) => role?.role === "crafter").length;
    expect(crafters()).toBe(1);
    expect(await c().startChain(second)).toBe("done");
    const again = await restsOn(c, second, ended);
    expect([kinds(again), crafters()]).toEqual([["frame"], 1]);
    const worktree = c().workItem(second)?.worktree ?? "";
    const plan = readFileSync(join(worktree, SECOND_DIRECTORY, "frame/plan.md"), "utf8");
    const MENDS = ". Correct the plan there, commit it on the work item's branch and start the chain again.";
    // The turn of the hold at the next daemon's start reads the block a commit left unreadable, and the run it starts stops before the build.
    const next = await restart(() => commitPlan(worktree, plan.replace("build-after: #7", "build-after: #7 #7")));
    const stopped = await next.chain(second, "stopped");
    expect([stopped.says.startsWith(`The chain stopped: ${SECOND_DIRECTORY}/frame/plan.md does not name the work its build waits for: line `), stopped.says.endsWith(MENDS), kinds(stopped), crafters()]).toEqual([true, true, ["frame"], 1]);
    // The block stands in an item of a list now, where the build of an earlier Owlery started without the work it names.
    const listed = plan.replace(/```iadd\nbuild-after: #7\n```/u, "- It waits:\n\n  ```aicd\n  build-after: #7\n  ```");
    commitPlan(worktree, listed);
    expect(await next.startChain(second)).toBe("done");
    const line = listed.split("\n").indexOf("  ```aicd") + 1;
    await next.until(() => (next.workItem(second)?.chain?.says.includes(`line ${String(line)}: the block that names it stands where Owlery does not read it, `) === true ? true : undefined));
    const passed = await next.chain(second, "stopped");
    expect([passed.says.endsWith(MENDS), kinds(passed), crafters()]).toEqual([true, ["frame"], 1]);
    commitPlan(worktree, plan.replace("build-after: #7", "build-after: none"));
    expect(await next.startChain(second)).toBe("done");
    await next.until(() => (kinds(next.workItem(second)?.chain).includes("build") ? true : undefined));
  });

  it("stops a chain whose hold passed at the daemon's start and whose start is refused, with what refused it (P11, P18)", async () => {
    const { adapter, started } = noted(framesAfterFirst());
    const { c, handMany, restart } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("review", "stop", [FIRST.number, SECOND.number]);
    await chainEnds(c(), first, "rested", (chain) => chain.atEnd === true);
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) rests at the end of a route that opens no pull request.");
    const worktree = c().workItem(second)?.worktree ?? "";
    // While no daemon runs, a commit frees the second from the first, and another leaves its records with no broad gate, which refuses any start.
    const next = await restart(() => {
      const plan = readFileSync(join(worktree, SECOND_DIRECTORY, "frame/plan.md"), "utf8");
      commitPlan(worktree, plan.replace("build-after: #7", "build-after: none"));
      const config = JSON.parse(readFileSync(join(worktree, "agentory/config.json"), "utf8")) as Record<string, unknown>;
      delete config["Broad gate"];
      write(worktree, "agentory/config.json", `${JSON.stringify(config, null, 2)}\n`);
      git(worktree, "commit", "--quiet", "-am", "chore: name no broad gate");
    });
    const stopped = await next.chain(second, "stopped");
    expect([stopped.says.startsWith("The chain did not start again after its wait for the work its build is built after. Agentory/config.json of the worktree names no command under \"Broad gate\""), kinds(stopped), started.filter(({ role }) => role?.role === "crafter").length]).toEqual([true, ["frame"], 1]);
  });

  it("stops a chain whose hold passed at the daemon's start and whose own pull request merged while it rested, with no build, since no step of its route is left to run (P11, #74 S6)", async () => {
    const { adapter, started } = noted(framesAfterFirst());
    const { c, runDir, handMany, restart } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("review", "stop", [FIRST.number, SECOND.number]);
    await chainEnds(c(), first, "rested", (chain) => chain.atEnd === true);
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) rests at the end of a route that opens no pull request.");
    const worktree = c().workItem(second)?.worktree ?? "";
    // While no daemon runs, a commit frees the second from the first, and the store holds the second's own pull request #2 merged, as the watch stores one a person opened from its pushed branch and merged; a daemon reads a merged pull request no more.
    const next = await restart(() => {
      const plan = readFileSync(join(worktree, SECOND_DIRECTORY, "frame/plan.md"), "utf8");
      commitPlan(worktree, plan.replace("build-after: #7", "build-after: none"));
      const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number }[] }[] };
      const item = stored.repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === second);
      Object.assign(item ?? {}, { pullRequest: { number: 2, url: "https://github.com/owner/project/pull/2", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } });
      write(runDir, "repositories.json", JSON.stringify(stored));
    });
    const stopped = await next.chain(second, "stopped");
    expect([stopped.says, kinds(stopped), started.filter(({ role }) => role?.role === "crafter").length]).toEqual(["The chain did not start again after its wait for the work its build is built after. The work item's pull request #2 merged, so no step of its route is left to run.", ["frame"], 1]);
  });

  it("looks the named issue up among the work items of the same base alone, and says that Owlery holds none where the issue's work item has another base (P6)", async () => {
    const { adapter, started } = noted(framesAfterFirst());
    const { c, made, handMany } = await handing(adapter);
    git(made.repo, "branch", "--quiet", "side", "main");
    const [first = 0] = await handMany("review", "stop", [FIRST.number], "side");
    await chainEnds(c(), first, "rested", (chain) => chain.atEnd === true);
    const [second = 0] = await handMany("review", "stop", [SECOND.number]);
    const chain = await restsOn(c, second, "The build waits for the work it is built after: Owlery holds no work item for #7 on `main`.");
    expect([c().workItem(first)?.baseBranch, kinds(chain), started.filter(({ role }) => role?.role === "crafter").length]).toEqual(["side", ["frame"], 1]);
  });

  it("says that a local base does not hold a merge commit it has not been brought up to and that a start of the chain reads it again, and starts the build at a person's start once that branch holds it (P16, P12)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, gh, made, still, second } = await handed(adapter);
    // The merge commit stands in the clone on another branch, so `main` does not hold it until it is brought up.
    git(made.repo, "branch", "--quiet", "landed", "main");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
    gh.answer("view", mergedView(merge));
    const chain = await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
    expect(kinds(chain)).toEqual(["frame"]);
    await still();
    // The person brings `main` up and starts the chain, as the sentence says.
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    expect(await c().startChain(second)).toBe("done");
    await c().until(() => (kinds(c().workItem(second)?.chain).includes("build") ? true : undefined));
  });

  it("writes a person's word sent while the chain's merge of the base is under way only once that merge has ended, since the merge takes the order of the commits that stage the record (#1034)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, gh, made, daemon, still, second } = await handed(adapter);
    git(made.repo, "branch", "--quiet", "landed", "main");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
    gh.answer("view", mergedView(merge));
    await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
    await still();
    const decision = daemon().decided(second, { kind: "default", says: "Start from main.", grounds: "The default base." });
    // The chain's merge of the base is held before git starts it, so no merge is under way in the worktree while it waits; the case's own merge below runs at once.
    const held = heldGit(cleanups, made.base, '[ "$1" = merge ] && [ "$2" = --no-ff ]');
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    expect(await c().startChain(second)).toBe("done");
    await until(() => (held.waiting() ? true : undefined), "the chain's merge of the base, held");
    c().send({ type: "reverseDecision", requestId: 2, workItemId: second, decisionId: decision?.id ?? 0, message: "Start from the release branch." });
    // A wait that measures time on purpose: a word written without waiting for the merge is answered within it.
    await pause(300, "a word written while the chain's merge of the base is held");
    expect(c().messages.some((m) => m.type === "done" && m.requestId === 2)).toBe(false);
    held.release();
    await c().message("done", (m) => m.requestId === 2);
  });

  it("builds the second once the first's pull request merged with a merge commit the base holds, though the first was archived with its folder removed and the daemon started again, by reading the first's records at its branch among other work items' records there; the daemon's close waits for the turn of the hold that reads them, a write while that turn reads asks for no second turn until it ends, and its start waits behind a creation queued while it read (H1, P4, P18)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, gh, made, remote, daemon, restart, first, second } = await handed(adapter);
    // The first's pull request merges with a commit `main` does not hold yet, so the second waits on.
    git(made.repo, "branch", "--quiet", "landed", "main");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
    gh.answer("view", mergedView(merge));
    await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
    // The first's branch also holds the records of another work item, as a branch that merged its base holds them.
    const worktree = c().workItem(first)?.worktree ?? "";
    const branch = c().workItem(first)?.branch ?? "";
    cpSync(join(c().workItem(second)?.worktree ?? "", SECOND_DIRECTORY), join(worktree, SECOND_DIRECTORY), { recursive: true });
    git(worktree, "add", "--", SECOND_DIRECTORY);
    git(worktree, "commit", "--quiet", "-m", "chore: hold the records of another work item");
    // The person archives the first and removes its folder; its branch stays.
    c().send({ type: "planArchive", requestId: 800, id: first });
    const plan = await c().message("archivePlan", (m) => m.requestId === 800);
    c().send({ type: "archiveWorkItem", requestId: 801, id: first, running: { panes: [], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    const archived = await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 801));
    expect([archived.type, existsSync(worktree)]).toEqual(["done", false]);
    // The daemon starts again once the person brought `main` up, with no record of the first read since, and its turn of the hold lists the first's records at its branch, which git holds until the case releases it.
    const tip = git(made.repo, "rev-parse", branch).trim();
    let held = { release: () => {}, waiting: () => false };
    await restart(() => {
      git(made.repo, "merge", "--quiet", "--ff-only", merge);
      held = heldGit(cleanups, made.base, `[ "$3 $4 $5 $6" = "ls-tree -r -z ${tip}" ]`);
    });
    await until(() => (held.waiting() ? true : undefined), "the hold's listing of the first's records at its branch, held");
    // A close while the turn reads git outside the queue of changes waits for that read.
    let closed = false;
    const closing = daemon()
      .close()
      .then(() => {
        closed = true;
      });
    expect(await within(() => (closed ? true : undefined), { ms: 1_000 })).toBeUndefined();
    held.release();
    await closing;
    // At the next start, while the turn lists the first's records again, a creation from the local base is answered and asks for a turn, which waits for this one, and a creation from a remote's base, whose fetch the remote holds, is queued before the turn's step.
    git(made.repo, "push", "--quiet", "origin", "main:side");
    const counted = join(made.base, "listings.txt");
    let again = { release: () => {}, waiting: () => false };
    let origin = { begun: () => false, release: () => {} };
    const next = await restart(() => {
      again = heldGit(cleanups, made.base, `[ "$3 $4 $5 $6" = "ls-tree -r -z ${tip}" ] && echo >> '${counted}'`);
      origin = heldOrigin(made, remote);
    });
    await until(() => (again.waiting() ? true : undefined), "the hold's listing of the first's records at its branch, held again");
    next.send({ type: "createWorkItem", requestId: 900, repo: made.repo, title: "Another work", cols: 80, rows: 24, base: "main" });
    await next.until(() => next.messages.find((m) => m.type === "workItemCreated" && m.requestId === 900));
    next.send({ type: "createWorkItem", requestId: 901, repo: made.repo, title: "Side work", cols: 80, rows: 24, base: "origin/side" });
    await until(() => (origin.begun() ? true : undefined), "the creation's fetch of `origin/side`, begun");
    const listings = (): number => (existsSync(counted) ? readFileSync(counted, "utf8").split("\n").length - 1 : 0);
    expect(await within(() => (listings() > 1 ? true : undefined), { ms: 1_000 })).toBeUndefined();
    // Once the turn's read ends, its start waits behind the creation queued before it, and the build starts once that creation ends.
    again.release();
    expect(await within(() => (next.workItem(second)?.chain?.state === "running" ? true : undefined), { ms: 1_000 })).toBeUndefined();
    origin.release();
    await next.until(() => next.messages.find((m) => m.type === "workItemCreated" && m.requestId === 901));
    const read = await next.until(() => {
      const chain = next.workItem(second)?.chain;
      return chain?.says.includes("Owlery holds no work item") === true || kinds(chain).includes("build") ? chain : undefined;
    });
    expect([read?.says.includes("Owlery holds no work item"), kinds(read).includes("build")]).toEqual([false, true]);
  });

  it("keeps the first's issue and the times of its record's blocks in the lists while git has removed its folder and the archive has not marked it archived, over reads of the work items inside that wait, and builds the second once the first's branch is deleted and its merge reaches `main`, by the issue the first's record last read (H1, P4, S1, S2, S5)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, gh, made, runDir, first, second } = await handed(adapter);
    git(made.repo, "branch", "--quiet", "landed", "main");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
    gh.answer("view", mergedView(merge));
    await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
    const worktree = c().workItem(first)?.worktree ?? "";
    const branch = c().workItem(first)?.branch ?? "";
    // The first's record holds a decision the person wrote, so the store of the times holds its block.
    const directory = join(worktree, "agentory", "threads", readdirSync(join(worktree, "agentory", "threads")).find((name) => name.endsWith("first-work")) ?? "");
    const file = join(directory, RECORD_FILE);
    writeFileSync(file, withDecision(existsSync(file) ? readFileSync(file, "utf8") : "", { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    git(worktree, "add", "--", directory);
    git(worktree, "commit", "--quiet", "-m", "chore: record a decision");
    await c().until(() => (c().workItem(first)?.decisions.length === 1 ? true : undefined));
    const times = (): string => readFileSync(join(runDir, "record-times.json"), "utf8");
    const before = [c().workItem(first)?.issue?.number, times()];
    expect(before[0]).toBe(FIRST.number);
    // Git removes the first's folder, and the stand-in holds the archive there: the store stands, the work item is not marked archived.
    const held = removalHeld(made.base, worktree);
    c().send({ type: "planArchive", requestId: 800, id: first });
    const plan = await c().message("archivePlan", (m) => m.requestId === 800);
    c().send({ type: "archiveWorkItem", requestId: 801, id: first, running: { panes: [], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    await until(() => (held.removed() ? true : undefined), "git's removal of the first's folder, run and held");
    expect(existsSync(worktree)).toBe(false);
    // The daemon's interval read of the work items runs twice inside the wait, so one of them began after the removal: its branch read is the act the stand-in counts.
    await until(() => (held.reads() >= 2 ? true : undefined), "two reads of the work items' branches inside the wait");
    expect([c().workItem(first)?.issue?.number, c().workItem(first)?.archivedAt ?? null, times()]).toEqual([FIRST.number, null, before[1]]);
    held.release();
    const archived = await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 801));
    expect(archived.type).toBe("done");
    expect(c().workItem(first)?.issue?.number).toBe(FIRST.number);
    git(made.repo, "branch", "-D", "--", branch);
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    expect(await c().startChain(second)).toBe("done");
    const read = await c().until(() => {
      const chain = c().workItem(second)?.chain;
      return chain?.says.includes("Owlery holds no work item") === true || kinds(chain).includes("build") ? chain : undefined;
    });
    expect([read?.says.includes("Owlery holds no work item"), kinds(read).includes("build")]).toEqual([false, true]);
  });

  it("says, after a restart, that the first was archived, and not that Owlery holds no work item for its issue, where an archive removed the first's folder and its branch is deleted, and builds the second where the first's pull request is stored as merged with a merge commit the base holds (#1706, A10)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, made, runDir, restart, first, second } = await handed(adapter);
    c().send({ type: "planArchive", requestId: 800, id: first });
    const plan = await c().message("archivePlan", (m) => m.requestId === 800);
    c().send({ type: "archiveWorkItem", requestId: 801, id: first, running: { panes: [], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    expect((await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 801))).type).toBe("done");
    git(made.repo, "branch", "-D", "--", c().workItem(first)?.branch ?? "");
    await restart();
    // A start of the second's chain reads the hold again.
    expect(await c().startChain(second)).toBe("done");
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and its pull request #1 is still open.");
    // The next daemon finds the first's pull request stored as merged, as one read before the archive leaves it, and the base holds the merge commit.
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "main", "main^{tree}").trim();
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    const next = await restart(() => mergedStored(runDir, first, merge));
    await next.until(() => (kinds(next.workItem(second)?.chain).includes("build") ? true : undefined));
  });

  it("takes an archived work item for the one of the issue its store names and not of the issue the branch of its name holds now, so a build that waits for both issues finds the first's merged pull request under its own issue and goes on waiting for the other (#1706)", async () => {
    // The second is built after #7 and after #9, for which Owlery holds no work item.
    const { adapter, started } = noted(framesAfterFirst(() => {}, (directory) => (directory.endsWith("first-work") ? "none" : "#7 #9")));
    const { c, made, runDir, handMany, restart } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
    await c().until(() => (c().workItem(second)?.chain?.waits === "prerequisites" ? true : undefined));
    await chainEnds(c(), first, undefined, () => c().workItem(first)?.pullRequest?.state === "open");
    c().send({ type: "planArchive", requestId: 800, id: first });
    const plan = await c().message("archivePlan", (m) => m.requestId === 800);
    c().send({ type: "archiveWorkItem", requestId: 801, id: first, running: { panes: [], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
    expect((await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 801))).type).toBe("done");
    // The branch of the first's name holds the records of a work item of #9, as after a delete of the branch and a new work item of the same title.
    const branch = c().workItem(first)?.branch ?? "";
    const folder = join(made.base, "again");
    git(made.repo, "worktree", "add", "--quiet", folder, branch);
    write(folder, "agentory/threads/1795388700-first-work/issue.md", issueText(9));
    write(folder, "agentory/threads/1795388700-first-work/frame/plan.md", planNaming("#8"));
    git(folder, "commit", "--quiet", "-am", "docs: the records of #9");
    git(made.repo, "worktree", "remove", "--force", folder);
    await restart();
    // The plan there is built after the second's #8, and makes no ring with it: it is not the first's.
    expect(await c().startChain(second)).toBe("done");
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and its pull request #1 is still open; Owlery holds no work item for #9 on `main`.");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "main", "main^{tree}").trim();
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    await restart(() => mergedStored(runDir, first, merge));
    const before = started.filter(({ role }) => role?.role === "crafter").length;
    // A start of the second's chain reads the hold again.
    expect(await c().startChain(second)).toBe("done");
    await restsOn(c, second, "The build waits for the work it is built after: Owlery holds no work item for #9 on `main`.");
    expect(started.filter(({ role }) => role?.role === "crafter").length).toBe(before);
  });

  it("starts the build of work built after an archived work item once its pull request merges on GitHub, with its folder removed, its branch deleted, the daemon started again and no client connected, and asks GitHub of that pull request only while the build waits, writing nothing (#1884, M1, M2, M3, M5, M6)", async () => {
    const { adapter } = noted(framesAfterFirst());
    const { c, gh, made, runDir, handMany, restart, connects } = await handing(adapter);
    const [first = 0] = await handMany("inspection", "pull-request", [FIRST.number]);
    await chainEnds(c(), first, undefined, () => c().workItem(first)?.pullRequest?.state === "open");
    await archive(c, first, true);
    git(made.repo, "branch", "-D", "--", c().workItem(first)?.branch ?? "");
    // A read under way at the archive ends within the wait, and a wait that measures time on purpose follows it: a read of the archived one would have called gh within it, at 100 milliseconds.
    await pause(300, "the reads under way at the archive");
    const before = { calls: gh.calls().length, comments: gh.commentReads().length };
    await pause(500, "no read of an archived work item nobody waits for");
    expect([gh.calls().length, gh.commentReads().length]).toEqual([before.calls, before.comments]);
    // The second opens no pull request, so each call from here on is of the first's.
    const [second = 0] = await handMany("review", "stop", [SECOND.number]);
    const chain = await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and its pull request #1 is still open.");
    expect(kinds(chain)).toEqual(["frame"]);
    await until(() => (gh.calls().length >= before.calls + 2 ? true : undefined), "two reads of the archived work item's pull request");
    expect(c().workItem(second)?.chain?.state).toBe("rested");
    // Once the waiting work item is archived too, nobody waits, and its restore has the build wait again.
    await archive(c, second, false);
    await pause(300, "the read under way at the second archive");
    const alone = gh.calls().length;
    await pause(500, "no read of an archived work item that an archived one waited for");
    expect(gh.calls()).toHaveLength(alone);
    expect((await c().asked({ type: "restoreWorkItem", requestId: 850, id: second })).type).toBe("done");
    await until(() => (gh.calls().length > alone ? true : undefined), "a read once the second is restored");
    // A daemon started again reads it with no client connected, once its turn of the hold found the wait, and again at once as a window connects, long before its rest wait ends.
    await restart(() => {}, false, { prRestPollMs: 600_000 });
    const started = gh.calls().length;
    await until(() => (gh.calls().length > started ? true : undefined), "the read at the daemon's start");
    await pause(500, "no second read within the rest wait");
    expect(gh.calls()).toHaveLength(started + 1);
    await connects();
    await until(() => (gh.calls().length > started + 1 ? true : undefined), "the read as a window connects");
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "main", "main^{tree}").trim();
    git(made.repo, "merge", "--quiet", "--ff-only", merge);
    // The first's pull request holds the kept text of a check that failed, which the merged head no longer lists.
    const failed = { name: "build", head: "c".repeat(40), link: "https://github.com/owner/project/runs/build", since: NOW, output: "kept", taken: null } as const;
    await restart(() => {
      gh.answer("view", mergedView(merge));
      const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: object | null }[] }[] };
      for (const item of stored.repositories.flatMap(({ workItems }) => workItems)) if (item.id === first) item.pullRequest = { ...item.pullRequest, failedChecks: [failed] };
      write(runDir, "repositories.json", JSON.stringify(stored));
      new KeptOutputs(runDir).keep(first, failed, "The build failed.");
      expect(new KeptOutputs(runDir).read(first, failed)).not.toBeNull();
    }, false);
    await until(() => (kinds(storedChain(runDir, second)).includes("build") ? true : undefined), "the build of the second, in the store");
    const after = gh.calls().length;
    await pause(500, "no read of the archived work item's pull request once the build started");
    expect(gh.calls()).toHaveLength(after);
    expect(gh.calls().slice(before.calls).every((call) => call.slice(0, 3).join(" ") === `pr view ${PULL_REQUEST_URL}`)).toBe(true);
    expect(gh.commentReads()).toHaveLength(before.comments);
    const next = await restart();
    expect(next.workItem(first)).toMatchObject({ pullRequest: { state: "merged", mergeCommit: merge } });
    expect([next.workItem(first)?.pullRequest?.failedChecks, new KeptOutputs(runDir).read(first, failed)]).toEqual([undefined, null]);
  });

  it("finds the open pull request of an archived work item that stores a closed one while a build waits for it, by its pushed branch, and starts the build once that one merged, neither merging it nor writing to it though the route gave Owlery the merge; the first is archived while the run of the chain that waits still reads the hold, and the daemon's close ends a read of the pull request under way (#1884, M1, M4, M5, M10)", async () => {
    // From the second's frame on, git's read of the base's commit waits, which the hold makes last, once it read the first.
    let frames: (() => void) | null = null;
    const { adapter } = noted(framesAfterFirst(() => {}, (directory) => (directory.endsWith("first-work") ? "none" : (frames?.(), "#7"))));
    const { c, gh, made, daemon, handMany, restart } = await handing(adapter);
    // `main` is the person's to merge into, so the route's merge goes into another base.
    git(made.repo, "push", "--quiet", "origin", "main");
    git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    git(made.repo, "branch", "--quiet", "side", "main");
    const [first = 0] = await handMany("inspection", "merge", [FIRST.number], "side");
    await chainEnds(c(), first, undefined, () => c().workItem(first)?.pullRequest?.state === "open");
    const at = c().workItem(first)?.pullRequest?.head ?? "";
    const view = (number: number, state: string) => ({ out: JSON.stringify({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state, isDraft: false, headRefOid: at, baseRefName: "side", mergedAt: null, statusCheckRollup: [] }) });
    gh.answer("view", view(1, "CLOSED"));
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "closed" ? true : undefined));
    let held = { release: () => {}, waiting: () => false };
    frames = () => (held = heldGit(cleanups, made.base, `[ "$1 $4" = 'rev-parse refs/heads/side^{commit}' ]`));
    const [second = 0] = await handMany("review", "stop", [SECOND.number], "side");
    await c().until(() => (held.waiting() ? true : undefined));
    // The first is archived after the second's run read it and before that run has stored its rest.
    await archive(c, first, false);
    held.release();
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and Owlery knows of no merged pull request of it.");
    const before = gh.calls().length;
    // The person opens another pull request of the branch the daemon pushed.
    gh.answer("view", view(2, "OPEN"));
    gh.answer("list", { out: JSON.stringify([{ number: 2, url: "https://github.com/owner/project/pull/2", headRefName: c().workItem(first)?.branch, isCrossRepository: false }]) });
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and its pull request #2 is still open.");
    // The daemon's close ends a read of it that GitHub does not answer.
    gh.answer("view", { ...view(2, "OPEN"), hangs: true });
    const calls = gh.calls().length;
    await until(() => (gh.calls().length > calls ? true : undefined), "a read of the archived work item's pull request");
    // A read that took the answer before this one ends, and the next, 100 milliseconds on, hangs.
    await pause(500, "a read of the pull request that GitHub does not answer");
    const from = Date.now();
    await daemon().close();
    expect(Date.now() - from).toBeLessThan(HANG_MS / 2);
    const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#2)", "-p", "side", "side^{tree}").trim();
    git(made.repo, "branch", "--quiet", "--force", "side", merge);
    const next = await restart(() => gh.answer("view", { out: JSON.stringify({ ...(JSON.parse(view(2, "MERGED").out) as object), mergeCommit: { oid: merge } }) }));
    await next.until(() => (kinds(next.workItem(second)?.chain).includes("build") ? true : undefined));
    expect(new Set(gh.calls().slice(before).map((call) => `${call[0] ?? ""} ${call[1] ?? ""}`))).toEqual(new Set(["pr list", "pr view"]));
  });

  it("starts the build that waits for an archived work item once the look finds the pull request a person opened and merged of its branch between two looks, where the archive removed its folder and the person deleted its local branch (#1943, S9, round 1 finding 1)", async () => {
    const { adapter } = noted(framesAfterFirst(() => {}));
    const { c, gh, made, first, second } = await handed(adapter);
    const { branch, pullRequest } = c().workItem(first)!;
    const at = pullRequest!.head;
    const shown = (state: string) => ({ number: 1, url: PULL_REQUEST_URL, state, isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] });
    gh.answer("view", { out: JSON.stringify(shown("CLOSED")) });
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "closed" ? true : undefined));
    await archive(c, first, true);
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) was archived, and Owlery knows of no merged pull request of it.");
    // The person opens another pull request of the branch and merges it before a look lists it open, and deletes the local branch, whose remote-tracking one stands.
    git(made.repo, "branch", "--quiet", "-D", branch!);
    git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the first work (#7)");
    const pull = merged(git(made.repo, "rev-list", "--reverse", `main~1..${at}`).trim().split("\n"), git(made.repo, "rev-parse", "HEAD").trim(), { headRefName: branch });
    gh.answer("view", { out: JSON.stringify({ ...shown("MERGED"), ...pull }) });
    gh.answer("merged", { out: JSON.stringify([pull]) });
    await c().until(() => (kinds(c().workItem(second)?.chain).includes("build") ? true : undefined));
    expect(c().workItem(first)).toMatchObject({ archivedAt: expect.any(Number) as number, pullRequest: { number: 7, state: "merged", pushed: "" } });
  });

  it("starts the build that waits for an archived work item and for one that is not archived once the look finds the pull request a person opened and merged of each by hand, though nothing says that either branch was pushed: neither set an upstream, GitHub deleted both, a fetch pruned them and the first's local branch is deleted; until then the wait says that Owlery knows of no merged pull request of the archived one (#2013, S1, S4, S27)", async () => {
    // Each build also commits a file of its own: the second's base holds the part the first and the third built, which its crafter then has nothing of to commit.
    const own = (cwd: string): void => {
      write(cwd, `${basename(cwd)}.txt`, "own\n");
      git(cwd, "add", "--", `${basename(cwd)}.txt`);
    };
    const { adapter } = noted(framesAfterFirst(own, (directory) => (directory.endsWith("second-work") ? "#7 #9" : "none")));
    const { c, gh, made, remote, handMany } = await handing(adapter);
    // The routes of the first and the third open no pull request, so the daemon pushes neither.
    const [first = 0, third = 0] = await handMany("review", "stop", [FIRST.number, THIRD.number]);
    const ended = (id: number) => chainEnds(c(), id, "rested", (chain) => chain.atEnd === true);
    await Promise.all([ended(first), ended(third)]);
    /** The person's push, merge and clean-up of the work item's branch, which leave the merge in the base, and what `gh` prints of its pull request. */
    const byHand = (id: number, number: number): object => {
      const { worktree, branch } = c().workItem(id)!;
      const { pull, merge } = mergedByHand(worktree, remote, branch!);
      git(remote, "update-ref", "-d", `refs/heads/${branch!}`);
      git(made.repo, "fetch", "--quiet", "--prune", "origin");
      expect(git(made.repo, "for-each-ref", "--format=%(refname)%(upstream)", `refs/remotes/origin/${branch!}`, `refs/heads/${branch!}`).trim()).toBe(`refs/heads/${branch!}`);
      git(made.repo, "merge", "--quiet", "--ff-only", merge);
      return { ...pull, number, url: `https://github.com/owner/project/pull/${String(number)}`, state: "MERGED", isDraft: false, statusCheckRollup: [], headRefName: branch };
    };
    const pulls = [byHand(first, 7), byHand(third, 9)];
    const archived = c().workItem(first)!.branch!;
    await archive(c, first, true);
    git(made.repo, "branch", "--quiet", "-D", archived);
    const [second = 0] = await handMany("review", "stop", [SECOND.number]);
    const unknown = "The build waits for the work it is built after: #7 (First work) was archived, and Owlery knows of no merged pull request of it; #9 (Third work)";
    await restsOn(c, second, `${unknown} rests at the end of a route that opens no pull request.`);
    // GitHub gives the third's merge first, and then the first's too: the stand-in answers every read of a pull request with one text.
    gh.answer("view", { out: JSON.stringify(pulls[1]) });
    gh.answer("merged", { out: JSON.stringify([pulls[1]]) });
    await restsOn(c, second, `${unknown.slice(0, unknown.indexOf(";"))}.`);
    expect(c().workItem(third)).toMatchObject({ archivedAt: null, pullRequest: { number: 9, state: "merged", pushed: "" } });
    gh.answer("view", { out: JSON.stringify(pulls[0]) });
    gh.answer("merged", { out: JSON.stringify(pulls) });
    await c().until(() => (kinds(c().workItem(second)?.chain).includes("build") ? true : undefined));
    expect(c().workItem(first)).toMatchObject({ archivedAt: expect.any(Number) as number, pullRequest: { number: 7, state: "merged", pushed: "" } });
  });

  it("holds each of two work items whose plans name each other with a sentence that names the ring, reading the other's plan at its branch, and builds neither (P8)", async () => {
    const { adapter, started } = noted(framesAfterFirst(() => {}, (directory) => (directory.endsWith("first-work") ? "#8" : "#7")));
    const { c, handMany } = await handing(adapter);
    const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
    await Promise.all([restsOn(c, first, "This work item is built after #8, which is built after this work item's #7, so none of #7 and #8 can start."), restsOn(c, second, "This work item is built after #7, which is built after this work item's #8, so none of #8 and #7 can start.")]);
    // The lists name the ring from the plans the chain committed (#1004).
    await c().until(() => (c().workItem(first)?.ring !== undefined ? true : undefined));
    expect([first, second].map((id) => c().workItem(id)?.ring)).toEqual([[FIRST.number, SECOND.number], [SECOND.number, FIRST.number]]);
    expect(started.filter(({ role }) => role?.role === "crafter").length).toBe(0);
  });

  it("names the ring of a frame the chain committed and one committed by hand at the read of the second, whose work item no chain ever ran for, once its routing gives the build to a crafter, and the first's sentence names it and lets go of it with the lists, though no turn of the hold comes by itself (#1004, S31)", async () => {
    const { adapter } = noted(framesAfterFirst(() => {}, () => "#8"));
    const { c, handMany, restart, turned } = await handing(adapter);
    const [first = 0] = await handMany("inspection", "pull-request", [FIRST.number]);
    await restsOn(c, first, "The build waits for the work it is built after: Owlery holds no work item for #8 on `main`.");
    await restart(() => {}, true, { prRestPollMs: 600_000, commitPollMs: 100 });
    await turned();
    expect(c().workItem(first)?.ring).toBeUndefined();
    c().send({ type: "createWorkItem", requestId: 60, repo: c().workItem(first)?.repo, title: "", issues: [SECOND.number] });
    const { workItem } = await c().message("workItemCreated", (m) => m.requestId === 60);
    const waits = "The build waits for the work it is built after: #8 (Second work) has not merged into `main`.";
    await restsOn(c, first, waits);
    const directory = workItemDirectory(workItem.worktree, workItem.branch) ?? "";
    /** Commits a file of the second's directory by hand, and waits until the lists hold that head. */
    const committed = async (file: string, text: string): Promise<void> => {
      write(directory, file, text);
      git(workItem.worktree, "add", "--all");
      git(workItem.worktree, "commit", "--quiet", "-m", `docs: write ${file}`);
      const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
      await c().until(() => (c().workItem(workItem.id)?.branchHead === head ? true : undefined));
    };
    // A work item nobody handed over is built by the person's session, which no hold stops.
    await committed("frame/plan.md", planNaming("#7"));
    expect([c().workItem(workItem.id)?.roles?.implementation, c().workItem(first)?.ring]).toEqual(["the session", undefined]);
    const routing = readFileSync(join(directory, "routing.md"), "utf8");
    await committed("routing.md", routing.replace("| Implementation | the session |", "| Implementation | crafter |"));
    await c().until(() => (c().workItem(workItem.id)?.ring !== undefined ? true : undefined));
    expect([first, workItem.id].map((id) => c().workItem(id)?.ring)).toEqual([[FIRST.number, SECOND.number], [SECOND.number, FIRST.number]]);
    expect(c().workItem(workItem.id)?.chain ?? null).toBeNull();
    await restsOn(c, first, "This work item is built after #8, which is built after this work item's #7, so none of #7 and #8 can start.");
    await committed("frame/plan.md", planNaming("none"));
    await restsOn(c, first, waits);
    expect([first, workItem.id].map((id) => c().workItem(id)?.ring)).toEqual([undefined, undefined]);
  });

  it("builds the second on a branch that took the remote's base, fetched for it, once the first's pull request reads merged with no merge commit, as a store of an earlier build or a merge whose second read failed holds it (P19, P4)", async () => {
    const builds: { cwd: string; holds: boolean }[] = [];
    const { adapter } = noted(framesAfterFirst((cwd) => builds.push({ cwd, holds: existsSync(join(cwd, "first.txt")) })));
    const { c, gh, made, remote, handMany } = await handing(adapter);
    git(made.repo, "push", "--quiet", "origin", "main");
    const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number], "origin/main");
    await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) has not merged into `origin/main`.");
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
    const merge = landsOnRemote(made.base, remote);
    gh.answer("view", mergedView(null));
    await c().until(() => (builds.length === 2 ? true : undefined));
    // The build started on the head the merge of the base made, which holds the first's work.
    expect(builds[1]).toEqual({ cwd: c().workItem(second)?.worktree, holds: true });
    expect(git(builds[1]?.cwd ?? "", "log", "--merges", "--format=%P").trim().split(" ")[1]).toBe(merge);
  });

  it("answers a person's creation and archive while the hold's fetch of a remote's base waits for the remote, starts no chain archived while the hold read it, and builds the second once the fetch ends (P4, P17)", async () => {
    const builds: string[] = [];
    const { adapter } = noted(framesAfterFirst((cwd) => builds.push(cwd)));
    const { c, gh, made, remote, handMany } = await handing(adapter);
    git(made.repo, "push", "--quiet", "origin", "main");
    const [first = 0, second = 0, third = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number, THIRD.number], "origin/main");
    const waits = "The build waits for the work it is built after: #7 (First work) has not merged into `origin/main`.";
    await Promise.all([restsOn(c, second, waits), restsOn(c, third, waits)]);
    await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
    const merge = landsOnRemote(made.base, remote);
    const held = heldOrigin(made, remote);
    gh.answer("view", mergedView(merge));
    await until(() => (held.begun() ? true : undefined), "the hold's fetch of `origin/main`, begun");
    // While that fetch waits, the person creates a work item from the local base and archives the third, and each is answered at once.
    c().send({ type: "createWorkItem", requestId: 900, repo: made.repo, title: "Another work", cols: 80, rows: 24, base: "main" });
    await c().until(() => c().messages.find((m) => m.type === "workItemCreated" && m.requestId === 900));
    c().send({ type: "archiveWorkItem", requestId: 901, id: third, running: { panes: [], headless: [] } });
    const archived = await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 901));
    expect([archived.type, c().workItem(second)?.chain?.says]).toEqual(["done", waits]);
    held.release();
    await c().until(() => (builds.length === 2 ? true : undefined));
    expect([builds[1], c().workItem(third)?.chain?.state, c().workItem(third)?.chain?.waits]).toEqual([c().workItem(second)?.worktree, "rested", "prerequisites"]);
  });
});
