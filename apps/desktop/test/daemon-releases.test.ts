// layer: daemon
// A release opened from a milestone's issues (`src/daemon/daemon-releases.ts`,
// #919, `frame/design.md` A1 to A5 and A7 to A12; #1672, O1 to O11): the
// dialog's reads, the press that cuts the integration branch on a bare
// remote, the refusal of another release while one holds that branch, a
// release an earlier build opened on a numbered branch, takes or makes the
// milestone through a stand-in for `gh`, moves the picked issues and hands
// them over as one request, the refusals before anything is made, a step
// that fails and the press that continues it, two presses at once, and the
// daemon's end during a step, the removal of the repository before the release
// is kept, between two steps and before the hand-over (#2194, S5), and what each work item a release hands over
// reads of it in its routing and its frame stage's prompt, the proposal a
// press carries (#1677, A10 to A12), and the read of its milestone at once
// when its opening ends (#1238, S5); and the press that takes issues of an
// open release's milestone on (#1238, T1 to T8): the line it adds to the
// milestone's description, its hand-over from the release branch, the
// refusals before anything is written, a step that fails and the same press
// again, two presses at once, the removal of the repository and the daemon's
// close. Every daemon runs on the
// fake adapter, on a
// temporary repository whose remote is a bare repository beside it, and no
// case reaches GitHub. The decisions these cases see the daemon act on are
// calls in `release-opening.test.ts` and `release-take-on.test.ts`, the
// store's in `releases.test.ts`, and the reach to milestones in
// `milestones.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { WebSocket } from "ws";
import { type DaemonOptions } from "../src/daemon/daemon";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ReleasesSubject, type ReleasesUses, remoteReadOf, releaseRemoteOf } from "../src/daemon/daemon-releases";
import { answersOf, releaseOrderSays, routingSays, versionMoveSays } from "../src/daemon/release-opening";
import { DAEMON_ENDED, RELEASES_FILE } from "../src/daemon/releases";
import { COMMAND_CHANGED_SINCE_APPROVED } from "../src/daemon/setup-command";
import { COMMAND_CHANGED } from "../src/daemon/worktree-setup";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { DESTINATION_LABELS, ROUTE_OPTIONS } from "../src/shared/protocol-route";
import { noted } from "./chain-roles";
import { NONE_RUNNING, approveSetup, cleanups, client, daemon, heldGit } from "./daemon-run";
import { hangingProgram } from "./hanging-hook";
import { heldRelease } from "./held-release";
import { git, runs, temporaryRepository, writeStore } from "./repositories";
import { TITLE, milestone, releaseGh, viewed } from "./release-gh";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The 2026-12-15 09:00 of the machine's clock the cases' daemons read. */
const NOW = new Date(2026, 11, 15, 9).getTime();

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

/** A temporary repository whose `main` holds the records place with a broad gate, pushed to a bare remote `origin` beside it. */
function released(name?: string) {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  mkdirSync(join(made.repo, "agentory"));
  writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
  // A broad gate the chain of each work item a release hands over can name, so it reaches its frame stage.
  writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
  git(made.repo, "add", "agentory");
  git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  git(made.repo, "fetch", "--quiet", "origin");
  return { ...made, remote };
}

/**
 * A repository as `released` makes it, the stand-in for `gh` with issues 7 and 8
 * to read, and a daemon on a run folder of the case's own that keeps the
 * repository, with a client that was told what it holds. The run folder's
 * `releases.json` holds the releases `kept` gives, where it gives any.
 */
async function releasing(more: Partial<DaemonOptions> = {}, kept: readonly Release[] = []) {
  const made = released();
  const { remote } = made;
  const gh = releaseGh(made.base);
  gh.write("view-7.json", viewed(7, "Open a release"));
  gh.write("view-8.json", viewed(8, "Start a work item when a place frees"));
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  if (kept.length > 0) writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: Math.max(...kept.map(({ id }) => id)) + 1, releases: kept }), { mode: 0o600 });
  const options = { runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: environment(), now: () => NOW, commitPollMs: 60_000, ...more };
  const { daemon: d, url } = await daemon(options);
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 900, folder: made.repo });
  await c.message("done", (m) => m.requestId === 900);
  return { ...made, remote, gh, d, url, c, runDir, options };
}

/** A press that opens release 0.8.0 from issues 7 and 8, the version moved by 8's pull request, each work item's run ending at its pull request. */
const press = (repo: string, requestId: number, more: Record<string, unknown> = {}) => ({
  type: "openRelease",
  requestId,
  repo,
  version: "0.8.0",
  issues: [7, 8],
  versionMove: 8,
  order: "Track 1: #7, #8.",
  route: { route: "whole", destination: "pull-request" },
  releaseMerge: "person",
  words: { workItemMerges: "Open each pull request", releaseMerge: "I merge it and tag it" },
  setupCommand: null,
  ...more,
});

/** The commit a branch of the bare remote stands at, or null where the remote holds no such branch. */
const remoteAt = (remote: string, branch: string): string | null => git(remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${branch}`).trim() || null;

describe("what git says of a release's remote", () => {
  it("reads the branch the remote's HEAD names and whether the remote holds the release's branch and its tag, an annotated tag among them", () => {
    const text = ["ref: refs/heads/main\tHEAD", "abc\tHEAD", "def\trefs/heads/release/v0.8.0", "fed\trefs/tags/v0.8.0^{}", ""].join("\n");
    expect(remoteReadOf(text, "release/v0.8.0", "v0.8.0")).toEqual({ defaultBranch: "main", branchStands: true, tagStands: true });
    expect(remoteReadOf("abc\tHEAD\n", "release/v0.8.0", "v0.8.0")).toEqual({ defaultBranch: null, branchStands: false, tagStands: false });
  });

  it("pushes to the clone's one remote, or to origin among several, and refuses a clone with none and one whose several hold no origin", () => {
    expect(releaseRemoteOf(["upstream"])).toBe("upstream");
    expect(releaseRemoteOf(["fork", "origin"])).toBe("origin");
    expect(() => releaseRemoteOf([])).toThrow("The repository has no remote, so Owlery has nowhere to push the release branch: add the remote on GitHub to the clone first");
    expect(() => releaseRemoteOf(["fork", "upstream"])).toThrow("The repository has the remotes fork, upstream, and none of them is named origin, so Owlery cannot tell which one to push the release branch to");
  });
});

describe("a release opened from a milestone's issues", () => {
  it("lists the open milestones and a milestone's open issues, and plans an opening: the branch, the milestone's title, the remote and its default branch, the merge offered, and what already stands (A2)", async () => {
    const { repo, gh, c } = await releasing();
    gh.write("milestones.json", [milestone(4, "Goal: releases", "open", "The goal.")]);
    gh.write("issues.json", [{ number: 7, title: "Open a release", url: "https://github.com/owner/project/issues/7", labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" }]);
    c.send({ type: "listMilestones", requestId: 1, repo });
    expect(await c.message("milestones", (m) => m.requestId === 1)).toEqual({ type: "milestones", requestId: 1, milestones: [{ number: 4, title: "Goal: releases", description: "The goal.", openIssues: 0, url: "https://github.com/owner/project/milestone/4" }], cut: false });
    c.send({ type: "listMilestoneIssues", requestId: 2, repo, milestone: 4 });
    expect((await c.message("milestoneIssues", (m) => m.requestId === 2)).issues.map((issue) => issue.number)).toEqual([7]);
    c.send({ type: "listMilestoneIssues", requestId: 3, repo, milestone: "4" });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe(`a milestone's issues are listed by its number, and "4" is none`);
    c.send({ type: "planRelease", requestId: 4, repo, version: "0.8.0" });
    expect(await c.message("releasePlan", (m) => m.requestId === 4)).toEqual({ type: "releasePlan", requestId: 4, version: "0.8.0", branch: "release/next", milestoneTitle: TITLE, remote: "origin", defaultBranch: "main", mergeOffered: true, branchStands: false, milestoneStands: false, setupCommand: null, includes: false });
    c.send({ type: "planRelease", requestId: 5, repo, version: "v1" });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toMatch(/^"v1" is no version a release opens for/u);
  });

  it("cuts release/next on the remote at its default branch's commit and no branch named for the version, makes the milestone with the order and the opening's paragraph, moves each picked issue into it in order, hands them over from the release branch as one request, keeps the release open, and every client lists it (A1; #1672's O1)", async () => {
    const { repo, remote, gh, c, url, runDir } = await releasing();
    const main = git(repo, "rev-parse", "main").trim();
    c.send(press(repo, 1));
    expect(await c.message("releaseOpened", (m) => m.requestId === 1)).toEqual({ type: "releaseOpened", requestId: 1, release: 1 });
    expect(remoteAt(remote, "release/next")).toBe(main);
    expect(remoteAt(remote, "release/v0.8.0")).toBeNull();
    expect(gh.description()).toMatch(/^Track 1: #7, #8\.\n\nOwlery opened release 0\.8\.0 from these issues\. On 2026-12-15 the branch release\/next was cut from main at [0-9a-f]{40}\. The number 0\.8\.0 is the one the release is planned to take: /u);
    expect([gh.moved(7), gh.moved(8)]).toEqual([true, true]);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open" && m.workItems.length === 2);
    const [release] = lists.releases ?? [];
    expect(release).toMatchObject({ id: 1, repo, version: "0.8.0", branch: "release/next", remote: "origin", defaultBranch: "main", cutFrom: main, milestone: { number: 33, title: TITLE, made: true, description: null }, issues: [7, 8], versionMove: 8, state: "open", stopped: null, openedAt: NOW });
    expect(release?.answers).toEqual({ route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: NOW }, releaseMerge: { by: "person", words: "I merge it and tag it", at: NOW } });
    // The chain a hand-over starts can give its work item a request of its own where it stops before its batch, so the request is read from the release: the hand-over's, the first the store gave.
    expect(lists.workItems.map((item) => [item.issue?.number, item.baseBranch])).toEqual([
      [7, "origin/release/next"],
      [8, "origin/release/next"],
    ]);
    expect(release?.request).toBe(1);
    // The hand-over starts each work item's chain, as a hand-over from the form does.
    await c.message("inbox", (m) => m.workItems.length === 2 && m.workItems.every((item) => item.chain !== null));
    // The calls of gh in their order: the read of the milestone before anything is made, its read again and its make, the read and the move of each issue, and the reads of the hand-over.
    expect(gh.calls()).toEqual([
      "api repos/{owner}/{repo}/milestones?state=all&per_page=100&page=1",
      "api repos/{owner}/{repo}/milestones?state=all&per_page=100&page=1",
      `api repos/{owner}/{repo}/milestones -X POST -f title=${TITLE} -f description=Track 1: #7, #8.`,
      expect.stringMatching(/^Owlery opened release 0\.8\.0 from these issues\./u),
      "issue view 7 --json milestone",
      "issue view 8 --json milestone",
      `issue edit 7 --milestone ${TITLE}`,
      `issue edit 8 --milestone ${TITLE}`,
      "issue view 7 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments",
      "issue view 8 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments",
    ]);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8"))).toMatchObject({ nextReleaseId: 2, releases: [{ id: 1, state: "open" }] });
    const later = await client(url);
    expect((await later.message("ready")).releases?.map(({ id, state }) => [id, state])).toEqual([[1, "open"]]);
  });

  it("runs nothing a submodule of the repository names as it fetches the branch it cuts from, where git's settings have a fetch enter each (#470)", async () => {
    const { repo, base, remote, c } = await releasing();
    const [lib, ran] = [join(repo, "lib"), join(base, "ran")];
    git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", remote, "lib");
    git(repo, "commit", "--quiet", "-m", "chore: a library");
    git(repo, "push", "--quiet", "origin", "main");
    git(repo, "config", "fetch.recurseSubmodules", "true");
    git(lib, "remote", "set-url", "origin", "ssh://nowhere.invalid/lib");
    git(lib, "config", "core.sshCommand", standIn(join(base, "ssh"), `: > '${ran}'; exit 1`));
    c.send(press(repo, 1));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    expect(existsSync(ran)).toBe(false);
  });

  it("reads the milestone of a release at once when its opening ends with it open, in a daemon that follows the open releases' milestones, and the lists carry what it read (S5 of #1238)", async () => {
    const { repo, gh, c } = await releasing({ releaseMilestones: true });
    gh.write("milestone-issues.json", [{ number: 7, title: "Open a release", html_url: "https://github.com/owner/project/issues/7", state: "open" }]);
    c.send(press(repo, 1));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.milestoneIssues !== undefined);
    expect(lists.releases?.[0]?.milestoneIssues).toEqual({ open: [{ number: 7, title: "Open a release", url: "https://github.com/owner/project/issues/7" }], closed: [], cut: false, readAt: NOW });
    // The hello came before the release stood, so the opening's end made the one read.
    expect(gh.calls().filter((call) => call.startsWith("api repos/{owner}/{repo}/issues?"))).toEqual(["api repos/{owner}/{repo}/issues?milestone=33&state=all&per_page=100"]);
  });

  it("commits in each work item's routing the release's sentences, the version's move in the routing of the issue named for it alone, and puts the line of the move in that work item's frame stage's prompt alone (A5), and the paragraph of the release's order and issues, as the daemon keeps them, in each one's before the ask for the build-after: block (#1250 A1, A6)", async () => {
    const { adapter, started } = noted(fakeAdapter());
    const { repo, c } = await releasing({ roleAdapter: adapter });
    c.send(press(repo, 1, { issues: [7, 8], versionMove: 8 }));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open" && m.workItems.length === 2);
    const release = lists.releases?.[0] as Release;
    const routingOf = (number: number): string => {
      const item = lists.workItems.find((workItem) => workItem.issue?.number === number);
      if (item === undefined || item.branch === null) throw new Error(`no work item of issue #${String(number)} with a branch`);
      const [directory = ""] = git(item.worktree, "ls-tree", "--name-only", `${item.branch}:agentory/threads`).split("\n");
      return git(item.worktree, "show", `${item.branch}:agentory/threads/${directory}/routing.md`);
    };
    expect(routingOf(7)).toContain(`\n## Why this way\n\nThe person chose the route "${ROUTE_OPTIONS.find((option) => option.value === "whole")?.label ?? ""}" and "${DESTINATION_LABELS["pull-request"]}". Handed over 2026-12-15 by the person, in the dialog "Open a release" of Owlery's window. The work item was made from issue #7, which \`issue.md\` beside this file holds as it stood then. ${routingSays(release, 7)}\n`);
    expect(routingOf(8)).toContain(` ${routingSays(release, 8)}\n`);
    expect(routingSays(release, 8)).toContain(versionMoveSays("0.8.0"));
    expect(routingOf(7)).not.toContain(versionMoveSays("0.8.0"));
    // Each work item's chain reaches its frame stage, whose prompt names the version's move in the work item of issue 8 alone.
    const framers = await until(() => {
      const prompts = started.filter((options) => options.role?.role === "framer");
      return prompts.length === 2 ? prompts : undefined;
    }, "the frame stage of each work item", { read: () => started.map((options) => options.role) });
    const line = `- The version: ${versionMoveSays("0.8.0")}`;
    const ofIssue = (number: number) => framers.find((options) => lists.workItems.find((item) => item.issue?.number === number)?.worktree === options.cwd);
    expect(ofIssue(8)?.prompt).toContain(`/issue.md\`\n${line}\n`);
    expect(ofIssue(7)?.prompt).toBeDefined();
    expect(ofIssue(7)?.prompt).not.toContain("- The version:");
    // The kept release's order, as the press gave it, and its issues reach each framer, just before the ask for the block.
    expect(release.order).toBe("Track 1: #7, #8.");
    for (const number of [7, 8]) expect(ofIssue(number)?.prompt, `#${String(number)}`).toContain(`\n\n${releaseOrderSays(release)}\n\nName in the \`build-after:\` block`);
  });

  it("hands over an issue a work item of an earlier release on the same branch was made for, gives each work item's frame stage the release it was made in, and gives none to one made in a release that has closed (#1672's M4; round 1's finding 2)", async () => {
    const DAY = 86_400_000;
    const { adapter, started } = noted(fakeAdapter());
    let clock = NOW - DAY;
    const answers = answersOf({ route: { route: "whole", destination: "pull-request" }, releaseMerge: "person", words: { workItemMerges: "Open each pull request", releaseMerge: "I merge it and tag it" } }, NOW - 2 * DAY);
    // Release 0.7.0 was opened on the integration branch, which release 0.8.0 opens on too, named 8 for the version's move, and has closed.
    const earlier: Release = { id: 1, repositoryId: 1, version: "0.7.0", branch: "release/next", remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7, 8], versionMove: 8, order: "", answers, request: null, state: "closed", stopped: null, openedAt: NOW - 2 * DAY, close: null, proposal: null, numberTaken: null };
    const { repo, c } = await releasing({ roleAdapter: adapter, now: () => clock }, [earlier]);
    git(repo, "push", "--quiet", "origin", "main:refs/heads/release/next");
    git(repo, "fetch", "--quiet", "origin");
    // A day before release 0.8.0 opens, a person made a work item of issue 8 from the branch, which is release 0.7.0's.
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Start a work item when a place frees", cols: 80, rows: 24, issues: [8], handOver: true, base: "origin/release/next" });
    await c.message("done", (m) => m.requestId === 1);
    clock = NOW;
    c.send(press(repo, 2, { issues: [7, 8], versionMove: 8 }));
    await c.message("releaseOpened", (m) => m.requestId === 2);
    const lists = await c.message("inbox", (m) => m.releases?.find((release) => release.id === 2)?.state === "open" && m.workItems.length === 3);
    expect(lists.workItems.map((item) => [item.issue?.number, item.createdAt]).sort()).toEqual([
      [7, NOW],
      [8, NOW - DAY],
      [8, NOW],
    ]);
    const framers = await until(() => {
      const prompts = started.filter((options) => options.role?.role === "framer");
      return prompts.length === 3 ? prompts : undefined;
    }, "the frame stage of each work item", { read: () => started.map((options) => options.role) });
    const promptOf = (number: number, createdAt: number) => framers.find((options) => lists.workItems.find((item) => item.issue?.number === number && item.createdAt === createdAt)?.worktree === options.cwd)?.prompt;
    expect(promptOf(8, NOW)).toContain(`- The version: ${versionMoveSays("0.8.0")}`);
    expect(promptOf(8, NOW)).toContain("This work item is one of release 0.8.0's");
    // The work item made after release 0.7.0 closed is that release's by H3, and its frame stage is told nothing of a released milestone.
    expect(promptOf(8, NOW - DAY)).toBeDefined();
    expect(promptOf(8, NOW - DAY)).not.toContain("- The version:");
    expect(promptOf(8, NOW - DAY)).not.toContain("This work item is one of release");
    expect(promptOf(7, NOW)).not.toContain("- The version:");
  });

  it("takes the integration branch and an open milestone that already stand: the branch is not moved, the release keeps no commit it was cut from, each picked issue is handed over from that branch, the description keeps its text and gains the paragraph, only the picked issue not in the milestone moves (A7; #1672's O2), and the release keeps the description the milestone held, which each work item's frame stage's prompt quotes (#1250, round 1's finding 1)", async () => {
    const { adapter, started } = noted(fakeAdapter());
    const { repo, remote, gh, c } = await releasing({ roleAdapter: adapter });
    git(repo, "push", "--quiet", "origin", "main:refs/heads/release/next");
    const stood = remoteAt(remote, "release/next");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "a later commit");
    git(repo, "push", "--quiet", "origin", "main");
    gh.write("milestones.json", [milestone(33, TITLE, "open", "Goals of the release.")]);
    gh.write("in-8", "");
    c.send({ type: "planRelease", requestId: 1, repo, version: "0.8.0" });
    expect(await c.message("releasePlan", (m) => m.requestId === 1)).toMatchObject({ branchStands: true, milestoneStands: true });
    c.send(press(repo, 2));
    await c.message("releaseOpened", (m) => m.requestId === 2);
    expect(remoteAt(remote, "release/next")).toBe(stood);
    expect(gh.description()).toMatch(/^Goals of the release\.\n\nOwlery opened release 0\.8\.0 from these issues\. On 2026-12-15 the branch release\/next already stood on origin, and was taken as it stood\./u);
    expect(gh.calls().filter((call) => call.startsWith("issue edit "))).toEqual([`issue edit 7 --milestone ${TITLE}`]);
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toEqual([]);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open" && m.workItems.length === 2);
    expect(lists.releases?.[0]).toMatchObject({ branch: "release/next", cutFrom: null, milestone: { number: 33, made: false } });
    expect(lists.workItems.map((item) => item.baseBranch)).toEqual(["origin/release/next", "origin/release/next"]);
    // The release keeps the description the milestone held before the opening's paragraph, and each framer is handed it quoted in the paragraph of the release's order.
    const release = lists.releases?.[0] as Release;
    expect(release.milestone?.description).toBe("Goals of the release.");
    const framers = await until(() => {
      const prompts = started.filter((options) => options.role?.role === "framer");
      return prompts.length === 2 ? prompts : undefined;
    }, "the frame stage of each work item", { read: () => started.map((options) => options.role) });
    for (const options of framers) expect(options.prompt).toContain(`\n\n${releaseOrderSays(release)}\n\nName in the \`build-after:\` block`);
    expect(releaseOrderSays(release)).toContain(`"${TITLE}" (https://github.com/owner/project/milestone/33), which stood on GitHub before the release opened, and the person wrote this description on it, which may hold the release's order, quoted whole as the opening read it:\n\`\`\`text\nGoals of the release.\n\`\`\`\n`);
  });

  it("takes a milestone whose description holds the paragraph an opening that stopped wrote, writes the description no second time, and keeps of it the text before the paragraph (#1250)", async () => {
    const { repo, gh, c } = await releasing();
    gh.write("milestones.json", [milestone(33, TITLE, "open", "Goals of the release.\n\nOwlery opened release 0.8.0 from these issues. On 2026-12-14 the branch release/next was cut from main at 7914d1658.")]);
    c.send(press(repo, 1));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    expect(gh.calls().filter((call) => call.includes("-X PATCH"))).toEqual([]);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open");
    expect(lists.releases?.[0]?.milestone).toMatchObject({ number: 33, made: false, description: "Goals of the release." });
  });

  it("refuses, before anything is pushed, written or kept, a remote's tag of the version, a closed milestone of its title, a version the daemon holds open, a repository with no remote, a gh that is not logged in, input the opening refuses and a merge into a branch the person merges (A4, A8)", async () => {
    const { repo, remote, gh, c, runDir } = await releasing();
    const refused = async (requestId: number, more: Record<string, unknown> = {}): Promise<string> => {
      c.send(press(repo, requestId, more));
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    git(repo, "push", "--quiet", "origin", "main:refs/tags/v0.8.0");
    expect(await refused(1)).toBe("The remote holds the tag v0.8.0, so release 0.8.0 was made already: type another version");
    git(remote, "tag", "-d", "v0.8.0");
    gh.write("milestones.json", [milestone(33, TITLE, "closed")]);
    expect(await refused(2)).toBe(`The repository holds a closed milestone "${TITLE}": reopen it on GitHub, or type another version`);
    gh.write("milestones.json", []);
    gh.fail("list", 4, "To get started with GitHub CLI, please run:  gh auth login");
    expect(await refused(3)).toBe("gh is not logged in to GitHub, so Owlery cannot list the milestones: run `gh auth login` in a terminal, then open the dialog again");
    expect(await refused(4, { issues: [7, 7] })).toBe("Issue #7 is picked twice: pick each issue once");
    expect(await refused(11, { proposal: { version: "0.8.0", versionGrounds: "", tracks: "Track 1: #7.", versionMove: 8 } })).toBe("The proposal the press carries does not read, since its tracks are no list: ask for the proposal again");
    c.send({ type: "setRepository", requestId: 5, id: 1, personMerges: ["~DEFAULT_BRANCH", "release/*"] });
    await c.message("done", (m) => m.requestId === 5);
    expect(await refused(6, { route: { route: "whole", destination: "merge" } })).toBe("Owlery merges no work item into release/next, since it is one of the branches you merge: choose to open the pull request or to stop at the branch");
    // A remote whose HEAD names a branch it does not hold gives no default branch.
    git(remote, "symbolic-ref", "HEAD", "refs/heads/none");
    expect(await refused(10)).toBe("The default branch of origin cannot be read, so Owlery cannot tell where to cut the release branch from");
    git(remote, "symbolic-ref", "HEAD", "refs/heads/main");
    git(repo, "remote", "remove", "origin");
    expect(await refused(7)).toBe("The repository has no remote, so Owlery has nowhere to push the release branch: add the remote on GitHub to the clone first");
    expect(remoteAt(remote, "release/next")).toBeNull();
    expect(existsSync(join(runDir, RELEASES_FILE))).toBe(false);
    expect(gh.calls().filter((call) => !call.startsWith("api repos/{owner}/{repo}/milestones?state=all"))).toEqual([]);
    git(repo, "remote", "add", "origin", remote);
    c.send(press(repo, 8));
    await c.message("releaseOpened", (m) => m.requestId === 8);
    expect(await refused(9)).toBe("Release 0.8.0 of this repository is already open in Owlery");
  });

  it("stops an opening whose step fails, keeps what it made and the step with its sentence, continues it at a press that runs the steps left, by a second press of the version too, and hands over no issue that has a work item of the release (A9, A10)", async () => {
    const { repo, remote, gh, c } = await releasing();
    gh.fail("make", 1, "gh: Validation Failed (HTTP 422)");
    c.send(press(repo, 1));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("gh api repos/{owner}/{repo}/milestones exited with code 1: gh: Validation Failed (HTTP 422)");
    const stopped = await c.message("inbox", (m) => m.releases?.[0]?.stopped?.step === "milestone");
    expect(stopped.releases?.[0]).toMatchObject({ state: "opening", stopped: { step: "milestone", says: "gh api repos/{owner}/{repo}/milestones exited with code 1: gh: Validation Failed (HTTP 422)" }, milestone: null });
    const cut = remoteAt(remote, "release/next");
    expect(cut).not.toBeNull();
    // A milestone of the title a person closed meanwhile stops the continue at the milestone again.
    gh.write("milestones.json", [milestone(33, TITLE, "closed")]);
    c.send({ type: "continueRelease", requestId: 5, release: 1 });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe(`The repository holds a closed milestone "${TITLE}": reopen it on GitHub, or type another version`);
    gh.write("milestones.json", []);
    // A work item a person made from the release branch for issue 7 is already the release's.
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Open a release", cols: 80, rows: 24, issues: [7], handOver: true, base: "origin/release/next" });
    await c.message("done", (m) => m.requestId === 6);
    // The second issue's read fails at the hand-over, which undoes the work items it made. A second press of the version continues the opening it holds.
    gh.write("view-8.json", "{ not json");
    c.send(press(repo, 2));
    expect((await c.message("error", (m) => m.requestId === 2)).message).toMatch(/^Issue #8 could not be handed over, so no work item was created: /u);
    expect((await c.message("inbox", (m) => m.releases?.[0]?.stopped?.step === "hand-over")).workItems.map((item) => item.issue?.number)).toEqual([7]);
    gh.write("view-8.json", viewed(8, "Start a work item when a place frees"));
    const from = c.messages.length;
    c.send({ type: "continueRelease", requestId: 3, release: 1 });
    await c.message("releaseOpened", (m) => m.requestId === 3);
    // The continue clears the stop as it begins, so no client lists the earlier step's sentence while the steps run again.
    expect(c.messages.slice(from).some((m) => m.type === "inbox" && m.releases?.[0]?.state === "opening" && m.releases[0].stopped === null)).toBe(true);
    expect(remoteAt(remote, "release/next")).toBe(cut);
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toHaveLength(2);
    expect(gh.calls().filter((call) => call.startsWith("issue edit "))).toEqual([`issue edit 7 --milestone ${TITLE}`, `issue edit 8 --milestone ${TITLE}`]);
    // Issue 7's one read for a work item was the person's own creation's.
    expect(gh.calls().filter((call) => call.startsWith("issue view 7 --json number,"))).toHaveLength(1);
    const open = await c.message("inbox", (m) => m.releases?.[0]?.state === "open" && m.workItems.length === 2);
    expect(open.releases).toHaveLength(1);
    expect(open.workItems.map((item) => item.issue?.number).sort()).toEqual([7, 8]);
    c.send({ type: "continueRelease", requestId: 4, release: 1 });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("Release 0.8.0 is open already, so it has nothing left to continue");
  });

  it("refuses a second press of a version whose opening stopped where it names other issues or answers than the opening holds, offering the continue alone, and moves, makes and hands over nothing for it (A10; #1672's O6)", async () => {
    const { repo, gh, c } = await releasing();
    gh.fail("make", 1, "gh: Validation Failed (HTTP 422)");
    c.send(press(repo, 1));
    await c.message("error", (m) => m.requestId === 1);
    const kept = `Release 0.8.0 of this repository stopped while it opened, and it opens with the issues #7, #8 and the answers its first press gave: continue it from the list of releases`;
    for (const [requestId, other] of [
      [2, { issues: [8] }],
      [8, { issues: [8, 7] }],
      [3, { versionMove: 7 }],
      [4, { order: "Track 1: #8, #7." }],
      [5, { route: { route: "inspection", destination: "pull-request" } }],
      [6, { route: { route: "whole", destination: "stop" } }],
      [7, { releaseMerge: "owlery" }],
    ] as const) {
      c.send(press(repo, requestId, other));
      expect((await c.message("error", (m) => m.requestId === requestId)).message, JSON.stringify(other)).toBe(kept);
    }
    expect(gh.calls().filter((call) => call.includes("-X POST") || call.startsWith("issue "))).toHaveLength(1);
    // The last lists the daemon sent still hold the one release, stopped where its first press stopped, with what that press named.
    const last = c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<(typeof c.messages)[number], { type: "inbox" }> | undefined;
    expect(last?.releases).toEqual([expect.objectContaining({ issues: [7, 8], versionMove: 8, stopped: expect.objectContaining({ step: "milestone" }) })]);
  });

  it("keeps the proposal its first press carried from the release's first write, compares no proposal of a second press, which continues the opening, and writes the proposal's sentences into the milestone's description (#1677, A11, A12)", async () => {
    const { repo, gh, c, runDir } = await releasing();
    const proposal = { version: "0.8.0", versionGrounds: "Two features since the last release.", tracks: [{ issues: [{ number: 7, grounds: "The dialog comes first." }] }, { issues: [{ number: 8, grounds: "It stands alone." }] }], versionMove: 8 };
    gh.fail("make", 1, "gh: Validation Failed (HTTP 422)");
    c.send(press(repo, 1, { proposal }));
    await c.message("error", (m) => m.requestId === 1);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases[0].proposal).toEqual(proposal);
    c.send(press(repo, 2, { proposal: { ...proposal, version: "0.9.0" } }));
    await c.message("releaseOpened", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.releases?.[0]?.state === "open")).releases?.[0]?.proposal).toEqual(proposal);
    expect(gh.description()).toContain(
      [
        "The pull request of #8 is the release's first, and moves the version in each file the key `Version files` of `agentory/config.json` names at the release branch to the marker `<X>.<Y>.<Z+1>-next`, where `v<X>.<Y>.<Z>` is the newest release tag on the remote, or as the repository's documents give the move where the key names no file.",
        "Owlery's orchestrator proposed the number 0.8.0: Two features since the last release.",
        "The release takes the proposed number.",
        "It proposed the tracks in this order: Track 1: #7. Track 2: #8.",
        "#7, in track 1: The dialog comes first.",
        "#8, in track 2: It stands alone.",
        "The order of the issues is the person's, not the one proposed.",
        "It proposed #8 for the version's move, and the release names that issue.",
        "Route:",
      ].join(" "),
    );
  });

  it("runs two presses of one version one after the other: the second, from another client, is refused as open, and nothing is made twice (A10)", async () => {
    const { repo, gh, c, url } = await releasing();
    const other = await client(url);
    await other.message("ready");
    c.send(press(repo, 1));
    // The second press is sent once the daemon lists the first one's release, so the daemon has taken the first press before the second arrives.
    await other.message("inbox", (m) => m.releases?.[0]?.version === "0.8.0");
    other.send(press(repo, 2));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    expect((await other.message("error", (m) => m.requestId === 2)).message).toBe("Release 0.8.0 of this repository is already open in Owlery");
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toHaveLength(1);
    expect((await c.message("inbox", (m) => m.workItems.length === 2)).releases).toHaveLength(1);
  });

  it("answers the presses of a repository that open a release, continue one and take an issue on while a hook hangs in the hand-over of another's, whose own next press waits, and is taken once the hook ended (#1981)", async () => {
    const { base, repo, gh, c } = await releasing();
    const other = released("other");
    c.send({ type: "addRepository", requestId: 901, folder: other.repo });
    await c.message("done", (m) => m.requestId === 901);
    gh.write("view-9.json", viewed(9, "Hand an issue over"));
    gh.write("in-9", "");
    const hook = hangingProgram(cleanups, join(repo, ".git", "hooks", "post-checkout"), join(base, "hung.txt"));
    c.send(press(repo, 1, { issues: [7], versionMove: 7 }));
    await until(() => (hook.hung().length === 1 ? true : undefined), "the hook that hangs in the hand-over");
    // A second run of the opening's steps would read issue 7's milestone again.
    const reads = () => gh.calls().filter((call) => call === "issue view 7 --json milestone").length;
    const before = reads();
    c.send({ type: "continueRelease", requestId: 2, release: 1 });
    gh.fail("milestone", 1, "gh: Service Unavailable (HTTP 503)");
    c.send(press(other.repo, 3, { issues: [8] }));
    await c.message("error", (m) => m.requestId === 3);
    c.send({ type: "continueRelease", requestId: 4, release: 2 });
    await c.message("releaseOpened", (m) => m.requestId === 4);
    c.send({ type: "takeOnIssues", requestId: 5, release: 2, issues: [9] });
    await c.message("done", (m) => m.requestId === 5);
    expect([reads(), hook.hung().length, c.messages.some((m) => "requestId" in m && (m.requestId === 1 || m.requestId === 2))]).toEqual([before, 1, false]);
    rmSync(join(repo, ".git", "hooks", "post-checkout"));
    process.kill(hook.hung()[0]!, "SIGKILL");
    // The hand-over the hook refused is taken back, and the press behind it runs what is left.
    await c.message("error", (m) => m.requestId === 1);
    await c.message("releaseOpened", (m) => m.requestId === 2);
  });

  it("refuses a press from a folder whose repository git did not say as it arrived, though git would say it at the press's turn, and opens nothing (#1981)", async () => {
    const { base, repo, c } = await releasing();
    const [inside, bin, refused] = [join(repo, "src"), join(base, "bin"), join(base, "refused.txt")];
    for (const folder of [inside, bin]) mkdirSync(folder);
    const path = process.env.PATH ?? "";
    cleanups.push(() => void (process.env.PATH = path));
    // The turn asks git twice for the folder's repository, and git answers from the third time on.
    standIn(join(bin, "git"), `case "$PWD" in */src) echo . >> '${refused}'; if [ "$(wc -l < '${refused}')" -le 2 ]; then exit 128; fi ;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    c.send(press(inside, 1));
    const answer = await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "releaseOpened") && m.requestId === 1));
    expect(answer).toMatchObject({ type: "error", message: expect.stringMatching(/src is not inside a git repository$/u) });
    expect(c.messages.some((m) => m.type === "inbox" && (m.releases ?? []).length > 0)).toBe(false);
  });

  it("refuses, while a release of the repository on release/next is opening or open, the plan and the press of another version with the sentence that names it, before anything is pushed, written or kept, and takes the plan of the stopped opening's own version, which names that branch (#1672's O4 to O6)", async () => {
    const { repo, remote, gh, c, runDir } = await releasing();
    gh.fail("make", 1, "gh: Validation Failed (HTTP 422)");
    c.send(press(repo, 1));
    await c.message("error", (m) => m.requestId === 1);
    const refusedBoth = async (requestId: number, says: string): Promise<void> => {
      c.send({ type: "planRelease", requestId, repo, version: "0.9.0" });
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(says);
      c.send(press(repo, requestId + 1, { version: "0.9.0", issues: [7], versionMove: 7 }));
      expect((await c.message("error", (m) => m.requestId === requestId + 1)).message).toBe(says);
    };
    await refusedBoth(2, "Release 0.8.0 of this repository is still opening on release/next, and a repository holds one release on that branch at a time: continue its opening from the list of releases, and open the next release once it has closed");
    c.send({ type: "planRelease", requestId: 4, repo, version: "0.8.0" });
    expect(await c.message("releasePlan", (m) => m.requestId === 4)).toMatchObject({ version: "0.8.0", branch: "release/next", branchStands: true });
    c.send({ type: "continueRelease", requestId: 5, release: 1 });
    await c.message("releaseOpened", (m) => m.requestId === 5);
    await refusedBoth(6, "Release 0.8.0 of this repository is open on release/next, and a repository holds one release on that branch at a time: open the next release once it has closed");
    expect(gh.calls().filter((call) => call.includes("0.9.0"))).toEqual([]);
    expect(git(remote, "for-each-ref", "--format=%(refname)", "refs/heads").trim().split("\n")).toEqual(["refs/heads/main", "refs/heads/release/next"]);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases.map((release: Release) => release.version)).toEqual(["0.8.0"]);
  });

  it("runs two presses of different versions one after the other: the second, from another client, is refused while the first holds release/next, and nothing is made twice (#1672's O10)", async () => {
    const { repo, gh, c, url } = await releasing();
    const other = await client(url);
    await other.message("ready");
    c.send(press(repo, 1));
    await other.message("inbox", (m) => m.releases?.[0]?.version === "0.8.0");
    other.send(press(repo, 2, { version: "0.9.0" }));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    expect((await other.message("error", (m) => m.requestId === 2)).message).toBe("Release 0.8.0 of this repository is open on release/next, and a repository holds one release on that branch at a time: open the next release once it has closed");
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toHaveLength(1);
    expect((await c.message("inbox", (m) => m.workItems.length === 2)).releases?.map(({ version }) => version)).toEqual(["0.8.0"]);
  });

  it("opens a release on release/next once each release kept on it is closed, taking the branch as it stands, and a release an earlier build opened on release/v<version> whose opening stopped is listed, holds back no opening, names its own branch in the plan and continues on it (#1672's O8 and O9)", async () => {
    const answers = answersOf({ route: { route: "whole", destination: "pull-request" }, releaseMerge: "person", words: { workItemMerges: "Open each pull request", releaseMerge: "I merge it and tag it" } }, NOW - 2 * 86_400_000);
    const base = { repositoryId: 1, remote: "origin", defaultBranch: "main", cutFrom: null, order: "", answers, request: null, openedAt: NOW - 2 * 86_400_000, close: null, proposal: null, numberTaken: null } as const;
    const closed: Release = { ...base, id: 1, version: "0.7.0", branch: "release/next", milestone: null, issues: [8], versionMove: 8, state: "closed", stopped: null };
    const earlier: Release = { ...base, id: 2, version: "0.6.1", branch: "release/v0.6.1", milestone: { number: 40, title: "release: 0.6.1", url: "https://github.com/owner/project/milestone/40", made: true, description: null }, issues: [7], versionMove: 7, state: "opening", stopped: { step: "push", says: DAEMON_ENDED } };
    const { repo, remote, c } = await releasing({}, [closed, earlier]);
    git(repo, "push", "--quiet", "origin", "main:refs/heads/release/next");
    const main = git(repo, "rev-parse", "main").trim();
    expect((await c.message("inbox")).releases?.map(({ id, branch, state }) => [id, branch, state])).toEqual([
      [1, "release/next", "closed"],
      [2, "release/v0.6.1", "opening"],
    ]);
    c.send({ type: "planRelease", requestId: 1, repo, version: "0.6.1" });
    expect(await c.message("releasePlan", (m) => m.requestId === 1)).toMatchObject({ branch: "release/v0.6.1", branchStands: false });
    c.send({ type: "planRelease", requestId: 2, repo, version: "0.8.0" });
    expect(await c.message("releasePlan", (m) => m.requestId === 2)).toMatchObject({ branch: "release/next", branchStands: true });
    c.send(press(repo, 3));
    await c.message("releaseOpened", (m) => m.requestId === 3);
    c.send({ type: "continueRelease", requestId: 4, release: 2 });
    await c.message("releaseOpened", (m) => m.requestId === 4);
    expect([remoteAt(remote, "release/next"), remoteAt(remote, "release/v0.6.1")]).toEqual([main, main]);
    const lists = await c.message("inbox", (m) => m.releases?.find((release) => release.id === 2)?.state === "open" && m.workItems.length === 3);
    expect(lists.releases?.map(({ id, branch, state, cutFrom }) => [id, branch, state, cutFrom])).toEqual([
      [1, "release/next", "closed", null],
      [2, "release/v0.6.1", "open", main],
      [3, "release/next", "open", null],
    ]);
    expect(lists.workItems.map((item) => [item.issue?.number, item.baseBranch]).sort()).toEqual([
      [7, "origin/release/next"],
      [7, "origin/release/v0.6.1"],
      [8, "origin/release/next"],
    ]);
  });

  it("ends at its close the gh of a step under way and waits for it, and the next daemon lists the release stopped at that step with the sentence that the daemon ended, which a press continues (A11, A12)", async () => {
    const { repo, gh, c, d, options } = await releasing();
    gh.hold("make", true);
    c.send(press(repo, 1));
    await until(() => (gh.held().length === 1 ? true : undefined), "the held make of the milestone", { read: () => gh.held() });
    await d.close();
    expect(gh.held().map(runs)).toEqual([false]);
    gh.hold("make", false);
    const { url } = await daemon(options);
    const next = await client(url);
    const ready = await next.message("ready");
    expect(ready.releases?.[0]).toMatchObject({ state: "opening", stopped: { step: "milestone", says: DAEMON_ENDED } });
    next.send({ type: "addRepository", requestId: 1, folder: repo });
    next.send({ type: "continueRelease", requestId: 2, release: 1 });
    await next.message("releaseOpened", (m) => m.requestId === 2);
  });

  it("keeps the answer again on who merges a release whose kept answer gave Owlery the merge under words that do not grant it, with its words and the daemon's clock, sends the lists, and refuses it of a release that asks none (round 1's finding 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    writeStore(runDir, made.repo, []);
    const earlier = { by: "owlery", words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet", at: 0 } as const;
    const answersRelease: Release = { id: 0, repositoryId: 1, version: "", branch: "", remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7], versionMove: 7, order: "", answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: 0 }, releaseMerge: earlier }, request: null, state: "open", stopped: null, openedAt: 0, close: null, proposal: null, numberTaken: null };
    const kept = (id: number, state: string, releaseMerge: Release["answers"]["releaseMerge"]): Release => ({ ...answersRelease, id, version: `0.${String(id)}.0`, branch: `release/v0.${String(id)}.0`, state, answers: { ...answersRelease.answers, releaseMerge } });
    const granted = { by: "owlery" as const, words: releaseMergeWords("owlery", "main"), at: 0 };
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 6, releases: [kept(1, "open", earlier), kept(2, "closing", earlier), kept(3, "open", granted), kept(4, "closed", earlier), kept(5, "open", { ...granted, words: "Owlery merges it into main and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them" })] }));
    const { url } = await daemon({ runDir, worktreesRoot: made.root, now: () => NOW, commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "answerReleaseMerge", requestId: 1, release: 1, releaseMerge: "owlery", words: granted.words });
    const lists = await c.message("inbox", (m) => m.releases?.find((release) => release.id === 1)?.answers.releaseMerge.words === granted.words);
    expect(lists.releases?.find((release) => release.id === 1)?.answers.releaseMerge).toEqual({ ...granted, at: NOW });
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases[0].answers.releaseMerge).toEqual({ ...granted, at: NOW });
    c.send({ type: "answerReleaseMerge", requestId: 7, release: 2, releaseMerge: "both", words: "w" });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe("Say who merges the release into the default branch and tags it");
    c.send({ type: "answerReleaseMerge", requestId: 2, release: 2, releaseMerge: "person", words: releaseMergeWords("person", "main") });
    await c.message("inbox", (m) => m.releases?.find((release) => release.id === 2)?.answers.releaseMerge.by === "person");
    const refusals: [number, unknown, unknown, string][] = [
      [3, 1, "person", "Release 0.1.0 asks no answer on who merges it and tags it"],
      [4, 3, "person", "Release 0.3.0 asks no answer on who merges it and tags it"],
      [5, 4, "person", "Release 0.4.0 asks no answer on who merges it and tags it"],
      [8, 5, "person", "Release 0.5.0 asks no answer on who merges it and tags it"],
      [6, 9, "person", "Owlery keeps no release 9"],
    ];
    for (const [requestId, release, by, says] of refusals) {
      c.send({ type: "answerReleaseMerge", requestId, release, releaseMerge: by, words: "w" });
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(says);
    }
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases.map((release: Release) => release.answers.releaseMerge.words)).toEqual([granted.words, releaseMergeWords("person", "main"), granted.words, earlier.words, "Owlery merges it into main and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them"]);
  });

  it("keeps aside a releases.json it cannot read, starts with no release, and says so in ready, to the dialog and to the status line", async () => {
    const { runDir, options } = await releasing();
    writeFileSync(join(runDir, RELEASES_FILE), "{ not json");
    const { url } = await daemon(options);
    const ready = await (await client(url)).message("ready");
    expect(ready.releases).toEqual([]);
    expect(ready.releasesNotice).toMatch(/^Owlery could not read its list of releases, so it kept the file as .*releases-unread-[0-9TZ]+\.json and started with none\./u);
    // The status line says it too, whether or not the dialog is opened.
    expect(ready.storeNotice).toBe(ready.releasesNotice);
  });

  it.each([["states no counts", "{ not json"], ["states its counts", JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 1, nextGroupId: 1, repositories: 4 })]])("joins a release it keeps to no repository added while a list of repositories that %s is unread, and to its own once that list is back (A25)", async (_kind, unread) => {
    const { repo, d, runDir, options } = await releasing({}, [heldRelease()]);
    await d.close();
    const list = join(runDir, "repositories.json");
    const listed = readFileSync(list);
    writeFileSync(list, unread);
    const { daemon: second, url } = await daemon(options);
    const c = await client(url);
    expect((await c.message("ready")).releases?.map((release) => release.repo)).toEqual([null]);
    c.send({ type: "addRepository", requestId: 901, folder: repo });
    await c.message("done", (m) => m.requestId === 901);
    const inbox = await c.message("inbox", (m) => m.repositories.length === 1);
    expect([inbox.repositories.map(({ folder }) => folder), inbox.releases?.map((release) => release.repo)]).toEqual([[repo], [null]]);
    await second.close();
    writeFileSync(list, listed);
    const { url: last } = await daemon(options);
    expect((await (await client(last)).message("ready")).releases?.map((release) => release.repo)).toEqual([repo]);
  });
});

/** Has the changes of the daemon wait, as behind a long change, until `goes`. */
function changesWait(d: Awaited<ReturnType<typeof releasing>>["d"]): { goes: () => void } {
  let goes = (): void => undefined;
  void d["changes"].queue({ repository: 1 }, () => new Promise<void>((resolve) => (goes = resolve)));
  return { goes: () => goes() };
}

describe("a removal of the repository while a release of it opens (#2194, S5)", () => {
  const REMOVED = "The repository was removed from Owlery, or is being removed, so ";
  const STOPPED = `${REMOVED}the opening of release 0.8.0 stopped, and what it has made so far stays`;
  const remove = (requestId: number, workItems: number[] = []) => ({ type: "removeRepository", requestId, id: 1, workItems, running: NONE_RUNNING });

  it("opens no release where it came while the press was read, and pushes no branch", async () => {
    const { repo, remote, gh, d, c } = await releasing();
    gh.gate();
    c.send(press(repo, 1));
    await c.until(() => (gh.gated().length === 1 ? true : undefined));
    c.send(remove(2));
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    gh.open();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(`${REMOVED}release 0.8.0 was not opened`);
    expect([d["parts"].releases.releases.releases(), remoteAt(remote, "release/next")]).toEqual([[], null]);
  });

  it("pushes no branch where it came while the opening fetched what the branch is cut from", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-held-fetch-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    // The daemon's git asks for no password, which tells it from the case's own.
    const held = heldGit(folder, '[ "$GIT_TERMINAL_PROMPT" = 0 ] && [ "$1" = fetch ]');
    const { repo, remote, c } = await releasing();
    c.send(press(repo, 1));
    await c.until(() => (held.waiting() ? true : undefined));
    c.send(remove(2));
    await c.message("done", (m) => m.requestId === 2);
    held.release();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(STOPPED);
    expect(remoteAt(remote, "release/next")).toBeNull();
  });

  it("runs no step after the push of the release's branch under way, says what stays, and leaves the repository off the lists", async () => {
    const { base, repo, remote, gh, d, c } = await releasing();
    // The remote takes the push once the case lets it, or once the case's folder is gone.
    const [arrived, goes] = [join(base, "push-arrived"), join(base, "push-goes")];
    standIn(join(remote, "hooks", "pre-receive"), `touch '${arrived}'; while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    c.send(press(repo, 1));
    await c.until(() => (existsSync(arrived) ? true : undefined));
    c.send(remove(2));
    expect((await c.message("done", (m) => m.requestId === 2)).said).toBe('Owlery does not go on opening release 0.8.0. What it has made for it so far stays on GitHub: look there for the branch release/next and the milestone "release: 0.8.0".');
    writeFileSync(goes, "");
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(STOPPED);
    expect(remoteAt(remote, "release/next")).not.toBeNull();
    expect(gh.calls().filter((call) => !call.startsWith("api repos/{owner}/{repo}/milestones?state=all"))).toEqual([]);
    expect(d["parts"].store.repositories()).toEqual([]);
  });

  it("hands no issue over where it was pressed while the hand-over waited for its turn, and the repository does not come back to the lists", async () => {
    const { repo, gh, d, c } = await releasing();
    const { goes } = changesWait(d);
    const queued = vi.spyOn(d["parts"].creation, "handOverFrom");
    c.send(press(repo, 1));
    await c.until(() => (queued.mock.calls.length === 1 ? true : undefined));
    c.send(remove(2));
    // The daemon takes a client's messages in their order, so it has the press of the removal once it refuses what came after it.
    c.send({ type: "answerReleaseMerge", requestId: 4, release: 9, releaseMerge: "person", words: "" });
    await c.message("error", (m) => m.requestId === 4);
    goes();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(STOPPED);
    await c.message("done", (m) => m.requestId === 2);
    expect(d["parts"].store.repositories()).toEqual([]);
    expect(gh.calls().filter((call) => call.includes("--json number,"))).toEqual([]);
  });
});

describe("issues an open release takes on (#1238)", () => {
  /** A daemon that opened release 0.8.0 from issues 7 and 8, as `releasing` makes it, once each work item's chain started, with issues 9, 10 and 11 in the release's milestone on the stand-in for `gh`, each with a text to read, and how many calls of `gh` the opening made. */
  async function opened(more: Partial<DaemonOptions> = {}) {
    const made = await releasing(more);
    made.c.send(press(made.repo, 1));
    await made.c.message("releaseOpened", (m) => m.requestId === 1);
    await made.c.message("inbox", (m) => m.workItems.length === 2 && m.workItems.every((item) => item.chain !== null));
    for (const [number, title] of [[9, "Hand an issue over"], [10, "Follow the milestone"], [11, "Name an issue"]] as const) {
      made.gh.write(`view-${String(number)}.json`, viewed(number, title));
      made.gh.write(`in-${String(number)}`, "");
    }
    return { ...made, from: made.gh.calls().length };
  }

  /** A press that hands over the issues of release 1. */
  const takeOn = (requestId: number, issues: unknown, more: Record<string, unknown> = {}) => ({ type: "takeOnIssues", requestId, release: 1, issues, ...more });

  /** The calls of `gh` a take-on of the issues makes, from the call `from` on: the read of each issue's milestone and of the issue, and the read and the change of the release's milestone. The chain of each work item calls `gh` too, and those calls are not among them. */
  const takeOnCalls = (calls: string[], from: number, issues: readonly number[]): string[] => calls.slice(from).filter((call) => call.startsWith("api repos/{owner}/{repo}/milestones/33") || issues.some((number) => call.startsWith(`issue view ${String(number)} `)));

  /** The line H5 gives an issue on the cases' day. */
  const line = (number: number) => `Owlery took #${String(number)} on: handed over from release/next on 2026-12-15.`;

  it("adds each issue's line to the milestone's description, hands the issues over from the release branch as one request, keeps them with the release, sends the lists and answers done, and each work item's setup takes the command the press carries, and none where it carries no text (T1, T8, H5, H6)", async () => {
    const { repo, gh, c, runDir, from } = await opened();
    // The main checkout names paths to copy and no command, so a setup that was shown a command runs none and says so.
    writeFileSync(join(repo, ".worktreeinclude"), "");
    const before = gh.description();
    c.send(takeOn(2, [10, 9], { setupCommand: "pnpm install" }));
    const done = await c.message("done", (m) => m.requestId === 2);
    const lists = c.messages.slice(0, c.messages.indexOf(done)).filter((m) => m.type === "inbox").at(-1) as Extract<(typeof c.messages)[number], { type: "inbox" }> | undefined;
    expect(lists?.releases?.[0]?.issues).toEqual([7, 8, 10, 9]);
    const taken = lists?.workItems.filter((item) => item.issue?.number === 9 || item.issue?.number === 10) ?? [];
    expect(taken.map((item) => [item.issue?.number, item.baseBranch, item.route?.route, item.route?.destination, item.setup?.failure])).toEqual([
      [10, "origin/release/next", "whole", "pull-request", COMMAND_CHANGED],
      [9, "origin/release/next", "whole", "pull-request", COMMAND_CHANGED],
    ]);
    // Each routing ends with the release's sentences, as an opening's hand-over writes them.
    const [nine] = taken.filter((item) => item.issue?.number === 9);
    if (nine === undefined || nine.branch === null) throw new Error("no work item of issue #9 with a branch");
    const [directory = ""] = git(nine.worktree, "ls-tree", "--name-only", `${nine.branch}:agentory/threads`).split("\n");
    expect(git(nine.worktree, "show", `${nine.branch}:agentory/threads/${directory}/routing.md`)).toContain(` ${routingSays(lists?.releases?.[0] as Release, 9)}\n`);
    expect(new Set(taken.map((item) => item.request)).size).toBe(1);
    expect(taken[0]?.request).not.toBe(lists?.releases?.[0]?.request);
    expect(gh.description()).toBe(`${before}\n\n${line(10)}\n\n${line(9)}`);
    // The calls of gh in their order: each issue's milestone, the milestone's description and its one change, before the reads of the hand-over.
    expect(takeOnCalls(gh.calls(), from, [9, 10])).toEqual([
      "issue view 10 --json milestone",
      "issue view 9 --json milestone",
      "api repos/{owner}/{repo}/milestones/33",
      "api repos/{owner}/{repo}/milestones/33 -X PATCH -f description=Track 1: #7, #8.",
      "issue view 10 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments",
      "issue view 9 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments",
    ]);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases[0].issues).toEqual([7, 8, 10, 9]);
    c.send(takeOn(3, [11]));
    const second = await c.message("done", (m) => m.requestId === 3);
    const after = c.messages.slice(0, c.messages.indexOf(second)).filter((m) => m.type === "inbox").at(-1) as Extract<(typeof c.messages)[number], { type: "inbox" }> | undefined;
    expect(after?.workItems.find((item) => item.issue?.number === 11)?.setup).toMatchObject({ command: null, failure: null });
  });

  it("runs the setup command at an opening's hand-over and at a take-on's only where the person approved it for the repository or set it themselves, makes each work item all the same, and says in the plan whether they did (#1094)", async () => {
    const asked: string[] = [];
    const setupCommandFor = (command: string): never => {
      asked.push(command);
      throw new Error("no pane in this case");
    };
    const made = await releasing({ setupCommandFor });
    const { repo, gh, c } = made;
    writeFileSync(join(repo, ".worktreesetup"), "pnpm install\n");
    const setups = async (requestId: number, type: "done" | "releaseOpened", numbers: readonly number[]) => {
      const answer = await c.until(() => c.messages.find((m) => m.type === type && m.requestId === requestId));
      const items = c.messages.slice(0, c.messages.indexOf(answer)).flatMap((m) => (m.type === "inbox" ? [m.workItems] : [])).at(-1) ?? [];
      return numbers.map((number) => items.find((item) => item.issue?.number === number)?.setup);
    };
    const from = async (requestId: number) => {
      c.send({ type: "planRelease", requestId, repo, version: "0.8.0" });
      return (await c.message("releasePlan", (m) => m.requestId === requestId)).setupCommandFrom;
    };
    expect(await from(20)).toBe("unapproved");
    // An approval no opening carries is not read from one.
    c.send(press(repo, 1, { setupCommand: "pnpm install\n", approvesSetup: true }));
    expect(await setups(1, "releaseOpened", [7, 8])).toMatchObject([{ state: "succeeded", unapproved: true }, { state: "succeeded", unapproved: true }]);
    for (const number of [9, 10, 11, 12]) {
      gh.write(`view-${String(number)}.json`, viewed(number, `Issue ${String(number)}`));
      gh.write(`in-${String(number)}`, "");
    }
    c.send(takeOn(2, [9], { setupCommand: "pnpm install\n", approvesSetup: true }));
    expect(await setups(2, "done", [9])).toMatchObject([{ state: "succeeded", unapproved: true }]);
    expect(asked).toEqual([]);
    await approveSetup(c, "pnpm install\n");
    expect(await from(21)).toBe("approved");
    c.send(takeOn(3, [10], { setupCommand: "pnpm install\n" }));
    await c.message("done", (m) => m.requestId === 3);
    expect(asked).toEqual(["pnpm install\n"]);
    writeFileSync(join(repo, ".worktreesetup"), "pnpm install");
    c.send(takeOn(4, [11], { setupCommand: "pnpm install" }));
    expect(await setups(4, "done", [11])).toMatchObject([{ state: "failed", failure: COMMAND_CHANGED_SINCE_APPROVED }]);
    expect(asked).toEqual(["pnpm install\n"]);
    // A command of the person's own runs in its place with no approval, whatever the file holds (S1).
    c.send({ type: "setRepository", requestId: 30, id: 1, setupOwn: { command: "make mine\n" } });
    await c.message("done", (m) => m.requestId === 30);
    expect(await from(22)).toBe("person");
    c.send(takeOn(5, [12], { setupCommand: "make mine\n" }));
    expect((await setups(5, "done", [12]))[0]).toMatchObject({ command: "make mine\n" });
    expect(asked).toEqual(["pnpm install\n", "make mine\n"]);
  });

  it("answers the plan of the open release's own version, which the dialog asks for the setup a hand-over runs, on release/next, though that release holds the branch (#1238's W1 with #1672's O5)", async () => {
    const { repo, c } = await opened();
    c.send({ type: "planRelease", requestId: 2, repo, version: "0.8.0" });
    // The answer is read whatever its type, so a refusal fails the case with its sentence.
    const answer = await until(() => c.messages.find((m) => "requestId" in m && m.requestId === 2), "the plan's answer");
    expect(answer).toMatchObject({ type: "releasePlan", version: "0.8.0", branch: "release/next", branchStands: true });
  });

  it("refuses, before anything is written, a press for a release it keeps none of, with no issue, for an issue that has a work item of the release, and for an issue the milestone does not hold, read from GitHub, and says to add it there first (T2, T3)", async () => {
    const { gh, c, runDir, from } = await opened();
    const refused = async (requestId: number, message: Record<string, unknown>): Promise<string> => {
      c.send(message);
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    expect(await refused(2, takeOn(2, [9], { release: 9 }))).toBe("Owlery keeps no release 9");
    expect(await refused(3, takeOn(3, []))).toBe("Name one issue at least to hand over");
    expect(await refused(4, takeOn(4, [9, 7]))).toBe("Issue #7 has a work item of release 0.8.0 already, so it is not handed over again");
    expect(await refused(5, takeOn(5, [9, 12]))).toBe(`Issue #12 is not in the milestone "${TITLE}": add it to the milestone on GitHub first, then hand it over`);
    // Each refusal before the read of GitHub reads nothing there, and the one read from GitHub stops at the issue the milestone does not hold.
    expect(takeOnCalls(gh.calls(), from, [9, 12])).toEqual(["issue view 9 --json milestone", "issue view 12 --json milestone"]);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases[0].issues).toEqual([7, 8]);
    const last = c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<(typeof c.messages)[number], { type: "inbox" }> | undefined;
    expect(last?.workItems.map((item) => item.issue?.number)).toEqual([7, 8]);
  });

  it("refuses a press for a release that does not read open, for one whose repository the daemon no longer keeps, and for an open one that holds the merges into its branch while it closes, with no call of gh, and asks for a read of the milestone of a release that reads open alone (T2, S5, #1739's A14)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-releases-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const [sent, read]: [unknown[], number[]] = [[], []];
    const uses = { store: { repositories: () => [], repository: () => undefined, workItems: () => [] }, send: (_socket: WebSocket, message: unknown) => sent.push(message), readMilestoneNow: (id: number) => read.push(id) };
    const subject = new ReleasesSubject({ runDir, now: () => NOW, releaseClose: true }, uses as unknown as ReleasesUses);
    const answers = answersOf({ route: { route: "whole", destination: "pull-request" }, releaseMerge: "person", words: { workItemMerges: "Open each pull request", releaseMerge: "I merge it and tag it" } }, NOW);
    subject.releases.add({ repositoryId: 1, version: "0.8.0", remote: "origin", defaultBranch: "main", issues: [7], versionMove: 7, order: "", answers, proposal: null });
    const answered = async (requestId: number): Promise<unknown> => {
      subject.takeOnIssues({} as WebSocket, takeOn(requestId, [9]) as Parameters<ReleasesSubject["takeOnIssues"]>[1]);
      return until(() => sent.find((message) => (message as { requestId?: number }).requestId === requestId), "the press's answer");
    };
    expect(await answered(2)).toEqual({ type: "error", requestId: 2, message: "Release 0.8.0 reads opening, and only an open release takes an issue on" });
    subject.releases.set(1, { state: "open" });
    expect(await answered(3)).toEqual({ type: "error", requestId: 3, message: "Owlery keeps no repository of release 0.8.0 any more, so it hands none of its issues over" });
    // The daemon's uses hold no `gh`, so a press that went on to GitHub would answer with another error.
    subject.releases.setClose(1, { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: NOW, holdsSince: NOW });
    expect(await answered(4)).toEqual({ type: "error", requestId: 4, message: "Release 0.8.0 is closing and holds the merges into release/next until its tag stands, so it takes no issue on: move the issue to the milestone of a later release" });
    expect(read).toEqual([1, 1]);
  });

  it("hands nothing over where the read of the milestone or the change of its description fails, and where the hand-over fails keeps no work item, leaves the line and the release's issues, and the same press again hands over with no second line and no change of the description (T4, T5)", async () => {
    const { gh, c, runDir, from } = await opened();
    gh.fail("milestone", 4, "To get started with GitHub CLI, please run:  gh auth login");
    c.send(takeOn(6, [9]));
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("gh is not logged in to GitHub, so Owlery cannot read the issue's milestone: run `gh auth login` in a terminal, then hand the issue over again");
    gh.fail("read", 1, "gh: Not Found (HTTP 404)");
    c.send(takeOn(2, [9]));
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("gh api repos/{owner}/{repo}/milestones/33 exited with code 1: gh: Not Found (HTTP 404)");
    gh.fail("describe", 1, "gh: Validation Failed (HTTP 422)");
    c.send(takeOn(3, [9]));
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe("gh api repos/{owner}/{repo}/milestones/33 exited with code 1: gh: Validation Failed (HTTP 422)");
    expect(gh.description()).not.toContain("Owlery took #9 on:");
    expect(gh.calls().slice(from).some((call) => call.startsWith("issue view 9 --json number,"))).toBe(false);
    // The read of the issue fails at the hand-over, after the line was written.
    gh.write("view-9.json", "{ not json");
    c.send(takeOn(4, [9]));
    expect((await c.message("error", (m) => m.requestId === 4)).message).toMatch(/^Issue #9 could not be handed over, so no work item was created: /u);
    expect(gh.description().endsWith(`\n\n${line(9)}`)).toBe(true);
    expect(JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")).releases[0].issues).toEqual([7, 8]);
    gh.write("view-9.json", viewed(9, "Hand an issue over"));
    c.send(takeOn(5, [9]));
    await c.message("done", (m) => m.requestId === 5);
    expect(gh.description().split("Owlery took #9 on:")).toHaveLength(2);
    // The change that failed and the one before the failed hand-over, and none for the press again.
    expect(takeOnCalls(gh.calls(), from, [9]).filter((call) => call.includes("-X PATCH"))).toHaveLength(2);
    expect((await c.message("inbox", (m) => m.releases?.[0]?.issues.includes(9) === true)).workItems.map((item) => item.issue?.number)).toEqual([7, 8, 9]);
  });

  it("runs a take-on and the press after it one after the other, so a second press for the issue the first handed over is refused, and nothing is written twice (T6)", async () => {
    const { gh, c, url, from } = await opened();
    const other = await client(url);
    await other.message("ready");
    c.send(takeOn(2, [9]));
    // The second press is sent once the first one has called gh, so the daemon has taken the first press before the second arrives.
    await until(() => (gh.calls().slice(from).includes("issue view 9 --json milestone") ? true : undefined), "the first press's read of the issue's milestone", { read: () => gh.calls() });
    other.send(takeOn(3, [9]));
    await c.message("done", (m) => m.requestId === 2);
    expect((await other.message("error", (m) => m.requestId === 3)).message).toBe("Issue #9 has a work item of release 0.8.0 already, so it is not handed over again");
    expect(takeOnCalls(gh.calls(), from, [9]).filter((call) => call.includes("-X PATCH"))).toHaveLength(1);
    expect(gh.description().split("Owlery took #9 on:")).toHaveLength(2);
    const last = other.messages.filter((m) => m.type === "inbox").at(-1) as Extract<(typeof other.messages)[number], { type: "inbox" }> | undefined;
    expect(last?.workItems.map((item) => item.issue?.number)).toEqual([7, 8, 9]);
  });

  it("ends at its close the gh of a take-on under way and waits for it, and a press whose turn comes after the close starts nothing and says that the daemon is closing (T7)", async () => {
    const { gh, c, d, from } = await opened();
    gh.hold("read", true);
    c.send(takeOn(2, [9]));
    await until(() => (gh.held().length === 1 ? true : undefined), "the held read of the milestone", { read: () => gh.held() });
    await d.close();
    expect(gh.held().map(runs)).toEqual([false]);
    gh.hold("read", false);
    expect(takeOnCalls(gh.calls(), from, [9])).toEqual(["issue view 9 --json milestone", "api repos/{owner}/{repo}/milestones/33"]);
    const sent: unknown[] = [];
    const subject = new ReleasesSubject({ now: () => NOW }, { send: (_socket: WebSocket, message: unknown) => sent.push(message) } as unknown as ReleasesUses);
    await subject.close();
    subject.takeOnIssues({} as WebSocket, takeOn(3, [9]) as Parameters<ReleasesSubject["takeOnIssues"]>[1]);
    expect(await until(() => (sent.length === 1 ? sent : undefined), "the answer of a press after the close")).toEqual([{ type: "error", requestId: 3, message: "The daemon is closing, so the issues were not handed over" }]);
    // Its place among the presses would be read from the store and from git, and this subject holds no store.
    subject.openRelease({} as WebSocket, press("/none", 4) as unknown as Parameters<ReleasesSubject["openRelease"]>[1]);
    expect(await until(() => sent[1], "the answer of an opening after the close")).toEqual({ type: "error", requestId: 4, message: "The daemon is closing, so the release was not opened" });
  });

  it.each([
    ["writes nothing", "its reads were under way", 0],
    ["hands nothing over", "its hand-over waited for its turn", 1],
  ])("%s for a take-on where the person pressed the removal of the repository while %s, and says so (#2194)", async (_does, _moment, described) => {
    const { gh, d, c, from } = await opened();
    const { goes } = changesWait(d);
    const queued = vi.spyOn(d["parts"].creation, "handOverFrom");
    if (described === 0) gh.gate("read");
    c.send(takeOn(2, [9]));
    await c.until(() => (gh.gated().length + queued.mock.calls.length === 1 ? true : undefined));
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [1, 2], running: NONE_RUNNING });
    c.send({ type: "answerReleaseMerge", requestId: 4, release: 9, releaseMerge: "person", words: "" });
    await c.message("error", (m) => m.requestId === 4);
    if (described === 0) gh.open();
    else goes();
    expect((await c.message("error", (m) => m.requestId === 2)).message).toContain("The repository was removed from Owlery, or is being removed, so the issues were not handed over");
    const calls = takeOnCalls(gh.calls(), from, [9]);
    expect([calls.filter((call) => call.includes("-X PATCH")).length, calls.filter((call) => call.includes("--json number,"))]).toEqual([described, []]);
    goes();
  });

  it("reads the release's milestone at once when a take-on ends, whether it handed over or was refused, in a daemon that follows the open releases' milestones (S5)", async () => {
    const { gh, c } = await opened({ releaseMilestones: true });
    const reads = () => gh.calls().filter((call) => call.startsWith("api repos/{owner}/{repo}/issues?")).length;
    // The opening's end made the first read.
    await until(() => (reads() === 1 ? true : undefined), "the read at the opening's end", { read: () => gh.calls() });
    c.send(takeOn(2, [9]));
    await c.message("done", (m) => m.requestId === 2);
    await until(() => (reads() === 2 ? true : undefined), "the read at the take-on's end", { read: () => gh.calls() });
    c.send(takeOn(3, [12]));
    await c.message("error", (m) => m.requestId === 3);
    await until(() => (reads() === 3 ? true : undefined), "the read at the refusal's end", { read: () => gh.calls() });
  });
});
