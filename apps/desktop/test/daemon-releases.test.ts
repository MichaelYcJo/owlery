// layer: daemon
// A release opened from a milestone's issues (`src/daemon/daemon-releases.ts`,
// #919, `frame/design.md` A1 to A5 and A7 to A12): the dialog's reads, the
// press that cuts the release branch on a bare remote, takes or makes the
// milestone through a stand-in for `gh`, moves the picked issues and hands
// them over as one request, the refusals before anything is made, a step
// that fails and the press that continues it, two presses at once, and the
// daemon's end during a step, and what each work item a release hands over
// reads of it in its routing and its frame stage's prompt. Every daemon runs on the fake adapter, on a
// temporary repository whose remote is a bare repository beside it, and no
// case reaches GitHub. The decisions these cases see the daemon act on are
// calls in `release-opening.test.ts`, the store's in `releases.test.ts`, and
// the reach to milestones in `milestones.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ReleasesSubject, type ReleasesUses, remoteReadOf, releaseRemoteOf } from "../src/daemon/daemon-releases";
import { answersOf, routingSays, versionMoveSays } from "../src/daemon/release-opening";
import { DAEMON_ENDED, RELEASES_FILE } from "../src/daemon/releases";
import type { Release } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { DESTINATION_LABELS, ROUTE_OPTIONS } from "../src/shared/protocol-route";
import { noted } from "./chain-roles";
import { cleanups, client, daemon } from "./daemon-run";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** The 2026-12-15 09:00 of the machine's clock the cases' daemons read. */
const NOW = new Date(2026, 11, 15, 9).getTime();
const TITLE = "release: 0.8.0";
/** A milestone as GitHub's REST answer gives one. */
const milestone = (number: number, title: string, state = "open", description = "") => ({ number, title, description, open_issues: 0, state, html_url: `https://github.com/owner/project/milestone/${String(number)}` });
/** An issue as `gh issue view` gives the one a work item is made from. */
const viewed = (number: number, title: string) => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z", author: { login: "owner" }, createdAt: "2026-12-14T00:00:00Z", body: "", comments: [] });

/**
 * A stand-in for the person's `gh` under `base`, which notes each call and
 * answers the calls of a release from files: the list of milestones from
 * `milestones.json`, the make of one with `made.json`, which it then lists,
 * the change of a description with the milestone it holds, whose new text it
 * keeps in `description`, the read of an issue's milestone from whether
 * `in-<number>` stands, the move of an issue by making it, and the read of an
 * issue from `view-<number>.json`. A call of a kind `fail` names fails once
 * with its code and words, and one `hold` names notes its process id and
 * stands until a signal ends it. Any other call exits 97.
 */
function releaseGh(base: string) {
  const folder = join(base, "gh-releases");
  mkdirSync(folder);
  writeFileSync(join(folder, "milestones.json"), "[]");
  writeFileSync(join(folder, "made.json"), JSON.stringify(milestone(33, TITLE)));
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      "key=other",
      'case "$1 $2" in',
      '  "api repos/{owner}/{repo}/milestones?"*) key=list ;;',
      '  "api repos/{owner}/{repo}/milestones") key=make ;;',
      '  "api repos/{owner}/{repo}/milestones/"*) key=describe ;;',
      '  "issue list") key=issues ;;',
      '  "issue edit") key=edit ;;',
      '  "issue view") case "$*" in *"--json milestone") key=milestone ;; *) key=view ;; esac ;;',
      "esac",
      'if [ -e "$d/fail-$key" ]; then cat "$d/fail-$key.err" >&2; code=$(cat "$d/fail-$key"); rm -f "$d/fail-$key"; exit "$code"; fi',
      'if [ -e "$d/hold-$key" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
      'for a in "$@"; do case "$a" in description=*) printf \'%s\' "${a#description=}" > "$d/description" ;; esac; done',
      'case $key in',
      '  list) cat "$d/milestones.json" ;;',
      '  make) printf \'[%s]\' "$(cat "$d/made.json")" > "$d/milestones.json"; cat "$d/made.json" ;;',
      '  describe) cat "$d/made.json" ;;',
      '  issues) cat "$d/issues.json" 2>/dev/null || echo "[]" ;;',
      '  milestone) if [ -e "$d/in-$3" ]; then printf \'{"milestone":{"number":33,"title":"release: 0.8.0"}}\'; else printf \'{"milestone":null}\'; fi ;;',
      '  edit) touch "$d/in-$3"; echo "https://github.com/owner/project/issues/$3" ;;',
      '  view) cat "$d/view-$3.json" ;;',
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  return {
    gh: [join(folder, "gh")] as [string],
    calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
    held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
    description: () => readFileSync(join(folder, "description"), "utf8"),
    write: (file: string, value: unknown) => writeFileSync(join(folder, file), typeof value === "string" ? value : JSON.stringify(value)),
    fail: (key: string, code: number, words: string) => {
      writeFileSync(join(folder, `fail-${key}`), String(code));
      writeFileSync(join(folder, `fail-${key}.err`), `${words}\n`);
    },
    hold: (key: string, on: boolean) => (on ? writeFileSync(join(folder, `hold-${key}`), "") : rmSync(join(folder, `hold-${key}`), { force: true })),
    moved: (number: number) => existsSync(join(folder, `in-${String(number)}`)),
  };
}

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

/**
 * A temporary repository whose `main` holds the records place with a broad gate, pushed to a
 * bare remote `origin` beside it, the stand-in for `gh` with issues 7 and 8
 * to read, and a daemon on a run folder of the case's own that keeps the
 * repository, with a client that was told what it holds.
 */
async function releasing(more: Partial<DaemonOptions> = {}) {
  const made = temporaryRepository();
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
  const gh = releaseGh(made.base);
  gh.write("view-7.json", viewed(7, "Open a release"));
  gh.write("view-8.json", viewed(8, "Start a work item when a place frees"));
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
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

describe("the release a work item belongs to", () => {
  it("is the release of the work item's repository whose branch its base branch, without a remote's name, is, and none for another base or another repository (H2, H6)", () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-releases-"));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    const subject = new ReleasesSubject({ runDir, now: () => NOW }, {} as ReleasesUses);
    const answers = answersOf({ route: { route: "whole", destination: "pull-request" }, releaseMerge: "person", words: { workItemMerges: "Open each pull request", releaseMerge: "I merge it and tag it" } }, NOW);
    const of = (repositoryId: number, version: string) => subject.releases.add({ repositoryId, version, remote: "origin", defaultBranch: "main", issues: [7], versionMove: 7, order: "", answers });
    const [first, other, later] = [of(1, "0.8.0"), of(2, "0.8.0"), of(1, "0.9.0")];
    expect([subject.releaseOf(1, "origin/release/v0.8.0"), subject.releaseOf(2, "upstream/release/v0.8.0"), subject.releaseOf(1, "release/v0.9.0")]).toEqual([first, other, later]);
    expect([subject.releaseOf(1, "main"), subject.releaseOf(1, null), subject.releaseOf(3, "origin/release/v0.8.0")]).toEqual([null, null, null]);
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
    expect(await c.message("releasePlan", (m) => m.requestId === 4)).toEqual({ type: "releasePlan", requestId: 4, version: "0.8.0", branch: "release/v0.8.0", milestoneTitle: TITLE, remote: "origin", defaultBranch: "main", mergeOffered: true, branchStands: false, milestoneStands: false, setupCommand: null, includes: false });
    c.send({ type: "planRelease", requestId: 5, repo, version: "v1" });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toMatch(/^"v1" is no version a release opens for/u);
  });

  it("cuts release/v<version> on the remote at its default branch's commit, makes the milestone with the order and the opening's paragraph, moves each picked issue into it in order, hands them over from the release branch as one request, keeps the release open, and every client lists it (A1)", async () => {
    const { repo, remote, gh, c, url, runDir } = await releasing();
    const main = git(repo, "rev-parse", "main").trim();
    c.send(press(repo, 1));
    expect(await c.message("releaseOpened", (m) => m.requestId === 1)).toEqual({ type: "releaseOpened", requestId: 1, release: 1 });
    expect(remoteAt(remote, "release/v0.8.0")).toBe(main);
    expect(gh.description()).toMatch(/^Track 1: #7, #8\.\n\nOwlery opened release 0\.8\.0 from these issues\. On 2026-12-15 the branch release\/v0\.8\.0 was cut from main at [0-9a-f]{40}\./u);
    expect([gh.moved(7), gh.moved(8)]).toEqual([true, true]);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open" && m.workItems.length === 2);
    const [release] = lists.releases ?? [];
    expect(release).toMatchObject({ id: 1, repo, version: "0.8.0", branch: "release/v0.8.0", remote: "origin", defaultBranch: "main", cutFrom: main, milestone: { number: 33, title: TITLE, made: true }, issues: [7, 8], versionMove: 8, state: "open", stopped: null, openedAt: NOW });
    expect(release?.answers).toEqual({ route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: NOW }, releaseMerge: { by: "person", words: "I merge it and tag it", at: NOW } });
    // The chain a hand-over starts can give its work item a request of its own where it stops before its batch, so the request is read from the release: the hand-over's, the first the store gave.
    expect(lists.workItems.map((item) => [item.issue?.number, item.baseBranch])).toEqual([
      [7, "origin/release/v0.8.0"],
      [8, "origin/release/v0.8.0"],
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

  it("commits in each work item's routing the release's sentences, the version's move in the routing of the issue named for it alone, and puts the line of the move in that work item's frame stage's prompt alone (A5)", async () => {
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
  });

  it("takes a release branch and an open milestone that already stand: the branch is not moved, the description keeps its text and gains the paragraph, and only the picked issue not in the milestone moves (A7)", async () => {
    const { repo, remote, gh, c } = await releasing();
    git(repo, "push", "--quiet", "origin", "main:refs/heads/release/v0.8.0");
    const stood = remoteAt(remote, "release/v0.8.0");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "a later commit");
    git(repo, "push", "--quiet", "origin", "main");
    gh.write("milestones.json", [milestone(33, TITLE, "open", "Goals of the release.")]);
    gh.write("in-8", "");
    c.send({ type: "planRelease", requestId: 1, repo, version: "0.8.0" });
    expect(await c.message("releasePlan", (m) => m.requestId === 1)).toMatchObject({ branchStands: true, milestoneStands: true });
    c.send(press(repo, 2));
    await c.message("releaseOpened", (m) => m.requestId === 2);
    expect(remoteAt(remote, "release/v0.8.0")).toBe(stood);
    expect(gh.description()).toMatch(/^Goals of the release\.\n\nOwlery opened release 0\.8\.0 from these issues\. On 2026-12-15 the branch release\/v0\.8\.0 already stood on origin, and was taken as it stood\./u);
    expect(gh.calls().filter((call) => call.startsWith("issue edit "))).toEqual([`issue edit 7 --milestone ${TITLE}`]);
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toEqual([]);
    const lists = await c.message("inbox", (m) => m.releases?.[0]?.state === "open");
    expect(lists.releases?.[0]).toMatchObject({ cutFrom: null, milestone: { number: 33, made: false } });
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
    c.send({ type: "setRepository", requestId: 5, id: 1, personMerges: ["~DEFAULT_BRANCH", "release/*"] });
    await c.message("done", (m) => m.requestId === 5);
    expect(await refused(6, { route: { route: "whole", destination: "merge" } })).toBe("Owlery merges no work item into release/v0.8.0, since it is one of the branches you merge: choose to open the pull request or to stop at the branch");
    // A remote whose HEAD names a branch it does not hold gives no default branch.
    git(remote, "symbolic-ref", "HEAD", "refs/heads/none");
    expect(await refused(10)).toBe("The default branch of origin cannot be read, so Owlery cannot tell where to cut the release branch from");
    git(remote, "symbolic-ref", "HEAD", "refs/heads/main");
    git(repo, "remote", "remove", "origin");
    expect(await refused(7)).toBe("The repository has no remote, so Owlery has nowhere to push the release branch: add the remote on GitHub to the clone first");
    expect(remoteAt(remote, "release/v0.8.0")).toBeNull();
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
    const cut = remoteAt(remote, "release/v0.8.0");
    expect(cut).not.toBeNull();
    // A milestone of the title a person closed meanwhile stops the continue at the milestone again.
    gh.write("milestones.json", [milestone(33, TITLE, "closed")]);
    c.send({ type: "continueRelease", requestId: 5, release: 1 });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe(`The repository holds a closed milestone "${TITLE}": reopen it on GitHub, or type another version`);
    gh.write("milestones.json", []);
    // A work item a person made from the release branch for issue 7 is already the release's.
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Open a release", cols: 80, rows: 24, issues: [7], handOver: true, base: "origin/release/v0.8.0" });
    await c.message("done", (m) => m.requestId === 6);
    // The second issue's read fails at the hand-over, which undoes the work items it made. A second press of the version continues the opening it holds.
    gh.write("view-8.json", "{ not json");
    c.send(press(repo, 2, { issues: [8], versionMove: 8 }));
    expect((await c.message("error", (m) => m.requestId === 2)).message).toMatch(/^Issue #8 could not be handed over, so no work item was created: /u);
    expect((await c.message("inbox", (m) => m.releases?.[0]?.stopped?.step === "hand-over")).workItems.map((item) => item.issue?.number)).toEqual([7]);
    gh.write("view-8.json", viewed(8, "Start a work item when a place frees"));
    const from = c.messages.length;
    c.send({ type: "continueRelease", requestId: 3, release: 1 });
    await c.message("releaseOpened", (m) => m.requestId === 3);
    // The continue clears the stop as it begins, so no client lists the earlier step's sentence while the steps run again.
    expect(c.messages.slice(from).some((m) => m.type === "inbox" && m.releases?.[0]?.state === "opening" && m.releases[0].stopped === null)).toBe(true);
    expect(remoteAt(remote, "release/v0.8.0")).toBe(cut);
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

  it("runs two presses of one version one after the other: the second, from another client, is refused as open, and nothing is made twice (A10)", async () => {
    const { repo, gh, c, url } = await releasing();
    const other = await client(url);
    await other.message("ready");
    c.send(press(repo, 1));
    other.send(press(repo, 2));
    await c.message("releaseOpened", (m) => m.requestId === 1);
    expect((await other.message("error", (m) => m.requestId === 2)).message).toBe("Release 0.8.0 of this repository is already open in Owlery");
    expect(gh.calls().filter((call) => call.includes("-X POST"))).toHaveLength(1);
    expect((await c.message("inbox", (m) => m.workItems.length === 2)).releases).toHaveLength(1);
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

  it("keeps aside a releases.json it cannot read, starts with no release, and says so in ready", async () => {
    const { runDir, options } = await releasing();
    writeFileSync(join(runDir, RELEASES_FILE), "{ not json");
    const { url } = await daemon(options);
    const ready = await (await client(url)).message("ready");
    expect(ready.releases).toEqual([]);
    expect(ready.releasesNotice).toMatch(/^Owlery could not read its list of releases, so it kept the file as .*releases-unread-[0-9TZ]+\.json and started with none\./u);
  });
});
