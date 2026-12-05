// layer: pty
// The daemon's handling of the calls of GitHub the dialog of a repository's
// shared workflows asks for (`src/daemon/daemon-shared-github.ts`): the
// search by the mark with the repository's own left out, the count of a
// listed source's copies, the read and the setting of the mark, GitHub's
// answers kept for a minute on a clock the case moves, no `gh` on the login
// shell's `PATH`, and the close during a call. Every daemon runs on the fake
// adapter with the role bundle, on a repository the case makes, and its `gh`
// is a stand-in that notes each call; no case reaches GitHub (acceptance rows
// 1 to 5, 7, 8 and 12 of #793).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { KEPT_MS } from "../src/daemon/github-answers";
import { MARK_TOPIC } from "../src/daemon/publish-mark";
import { BUNDLE } from "./chain-command-run";
import { cleanups, client, daemon } from "./daemon-run";
import { githubStandIn, rateLimitText } from "./github-stand-in";
import { git, temporaryRepository } from "./repositories";

/** One repository as `gh search repos --json` prints it. */
const printed = (fullName: string) => ({ fullName, description: null, stargazersCount: 1, pushedAt: "2026-12-04T10:00:00Z", isArchived: false });

/** One hit of `gh search code` whose copy of `path` names `address`. */
const hit = (path: string, repository: string, address: string) => ({ path, repository: { nameWithOwner: repository }, textMatches: [{ fragment: `"source": { "repository": "${address}"` }] });

/** A repository number 1 whose `origin` stands at `origin`, a stand-in `gh`, and a daemon with the role bundle on a clock the case moves, with a client that was told of the repository. */
async function kept(origin: string | null = "https://github.com/me/mine.git") {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  if (origin !== null) git(made.repo, "remote", "add", "origin", origin);
  const gh = githubStandIn(made.base, made.repo);
  const clock = { now: 1_800_000_000_000 };
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, bundleDir: BUNDLE, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => clock.now, commitPollMs: 60_000 });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("inbox");
  return { ...made, gh, clock, d, c };
}

/** Commits a workflow of the repository's own, the Owl Chain's under the name `own`. */
function commitOwn(repo: string): void {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  mkdirSync(join(repo, "agentory", "workflows"), { recursive: true });
  writeFileSync(join(repo, "agentory", "workflows", "own.json"), `${JSON.stringify({ ...json, workflow: "own" }, null, 2)}\n`);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "chore: a workflow of our own");
}

describe("the dialog's calls of GitHub", () => {
  it("searches by the mark at a request alone, leaves out the repository the dialog is open on, answers the same words within a minute from GitHub's answer with its time and no call, and calls again at the minute and for other words (rows 1, 4 and 12)", async () => {
    const { gh, clock, c } = await kept();
    gh.answer("search repos", { out: JSON.stringify([printed("someone/flows"), printed("me/mine")]) });
    const asked = clock.now;
    c.send({ type: "searchShared", requestId: 2, id: 1, words: "review" });
    const { search } = await c.message("sharedFound", (m) => m.requestId === 2);
    expect(search).toEqual({ words: "review", topic: MARK_TOPIC, found: [{ repository: "someone/flows", address: "https://github.com/someone/flows", description: null, stars: 1, pushedAt: "2026-12-04T10:00:00Z", archived: false }], cut: false, at: asked, kept: false });
    clock.now += KEPT_MS - 1;
    c.send({ type: "searchShared", requestId: 3, id: 1, words: "review" });
    expect((await c.message("sharedFound", (m) => m.requestId === 3)).search).toEqual({ ...search, kept: true });
    expect(gh.calls().filter((call) => call.startsWith("search repos"))).toHaveLength(1);
    c.send({ type: "searchShared", requestId: 4, id: 1, words: "review chain" });
    expect((await c.message("sharedFound", (m) => m.requestId === 4)).search.kept).toBe(false);
    clock.now += 1;
    c.send({ type: "searchShared", requestId: 5, id: 1, words: "review" });
    expect((await c.message("sharedFound", (m) => m.requestId === 5)).search).toMatchObject({ at: clock.now, kept: false });
    expect(gh.calls().filter((call) => call.startsWith("search repos"))).toHaveLength(3);
    expect(gh.calls().filter((call) => !call.startsWith("search repos"))).toEqual([]);
    c.send({ type: "searchShared", requestId: 6, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("a search is asked with its words, which may be none");
  });

  it("counts the copies of a GitHub source with the repositories that hold them, keeps GitHub's answer and not its refusal at the limit, and refuses a source on another host before gh runs (rows 3, 4, 5 and 12)", async () => {
    const { gh, clock, c } = await kept();
    const source = "https://github.com/someone/flows";
    gh.answer("search code", { err: "HTTP 403: API rate limit exceeded for user ID 1.\n", exit: 1 });
    const reset = new Date(2026, 11, 5, 14, 3, 7).getTime() / 1000;
    gh.answer("api rate_limit", { out: rateLimitText({ code_search: 0 }, reset) });
    c.send({ type: "countUsers", requestId: 2, id: 1, address: source });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("GitHub allows 10 searches of code a minute, and they are spent until 14:03:07: list the source again after that");
    gh.answer("search code", { out: JSON.stringify([hit("agentory/workflows/review.json", "team/one", source)]) });
    c.send({ type: "countUsers", requestId: 3, id: 1, address: source });
    const { users } = await c.message("sourceUsers", (m) => m.requestId === 3);
    expect(users).toEqual({ address: source, users: [{ file: "agentory/workflows/review.json", repositories: ["team/one"] }], cut: false, at: clock.now, kept: false });
    clock.now += 1000;
    c.send({ type: "countUsers", requestId: 4, id: 1, address: source });
    expect((await c.message("sourceUsers", (m) => m.requestId === 4)).users).toEqual({ ...users, kept: true });
    expect(gh.calls().filter((call) => call.startsWith("search code"))).toHaveLength(2);
    const before = gh.calls().length;
    c.send({ type: "countUsers", requestId: 5, id: 1, address: "https://gitlab.com/someone/flows" });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("`https://gitlab.com/someone/flows` is no address on GitHub, and who uses a source is counted on GitHub alone");
    expect(gh.calls()).toHaveLength(before);
    c.send({ type: "countUsers", requestId: 6, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("a count is asked with the address of a source");
  });

  it("reads the mark only where the repository holds a workflow of its own at a GitHub address, and sets it at the request with --add-topic, then reads it again (rows 4 and 7)", async () => {
    const { gh, c, repo } = await kept();
    c.send({ type: "readMark", requestId: 2, id: 1 });
    expect((await c.message("publishMark", (m) => m.requestId === 2)).mark).toBeNull();
    c.send({ type: "setMark", requestId: 3, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe("This repository offers no mark: its origin stands at no GitHub address, or its commit holds no workflow or inspector module of its own.");
    expect(gh.calls()).toEqual([]);
    commitOwn(repo);
    gh.answer("repo view", { out: JSON.stringify({ repositoryTopics: null }) });
    c.send({ type: "readMark", requestId: 4, id: 1 });
    expect((await c.message("publishMark", (m) => m.requestId === 4)).mark).toEqual({ repository: "me/mine", topic: MARK_TOPIC, marked: false });
    gh.answer("repo view", { out: JSON.stringify({ repositoryTopics: [{ name: MARK_TOPIC }] }) });
    c.send({ type: "setMark", requestId: 5, id: 1 });
    expect((await c.message("publishMark", (m) => m.requestId === 5)).mark).toEqual({ repository: "me/mine", topic: MARK_TOPIC, marked: true });
    expect(gh.calls()).toEqual(["repo view me/mine --json repositoryTopics", `repo edit me/mine --add-topic ${MARK_TOPIC}`, "repo view me/mine --json repositoryTopics"]);
  });

  it("offers no mark and calls no gh where the repository's origin stands at no GitHub address", async () => {
    const { gh, c, repo } = await kept("https://gitlab.com/me/mine.git");
    commitOwn(repo);
    c.send({ type: "readMark", requestId: 2, id: 1 });
    expect((await c.message("publishMark", (m) => m.requestId === 2)).mark).toBeNull();
    expect(gh.calls()).toEqual([]);
  });

  it("says that no gh stands on the login shell's PATH, and that gh is not logged in where it exits with 4, naming what Owlery cannot do (row 2)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const empty = join(made.base, "no-gh");
    mkdirSync(empty);
    // The harness's `gh` answers no call, so the case asks for the `PATH`'s.
    const { url } = await daemon({ worktreesRoot: made.root, bundleDir: BUNDLE, gh: undefined, gateEnv: { PATH: empty } });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("inbox");
    c.send({ type: "searchShared", requestId: 2, id: 1, words: "" });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("no gh stands on the PATH of the login shell, so Owlery cannot search GitHub; GitHub's CLI is at https://cli.github.com");
    const logged = await kept();
    logged.gh.answer("search repos", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    logged.c.send({ type: "searchShared", requestId: 2, id: 1, words: "" });
    expect((await logged.c.message("error", (m) => m.requestId === 2)).message).toBe("gh is not logged in to GitHub, so Owlery cannot search GitHub: run `gh auth login` in a terminal, then search again");
  });

  it("ends a gh call under way at the daemon's close and resolves the close once it has exited (row 8)", async () => {
    const { gh, c, d } = await kept();
    gh.answer("search code", { hold: true });
    c.send({ type: "countUsers", requestId: 2, id: 1, address: "https://github.com/someone/flows" });
    await c.until(() => (gh.held().length === 1 ? true : undefined), 10_000);
    const [pid = 0] = gh.held();
    await d.close();
    expect(() => process.kill(pid, 0)).toThrow();
  });
});
