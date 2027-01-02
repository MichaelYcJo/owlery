// layer: process
// The look asked in the step that starts a write on GitHub
// (`src/daemon/write-look.ts`) and the merge that asks it
// (`src/daemon/merge-ask.ts`), S23 of #2218: what a person does while the
// daemon reads the environment that `gh` or git's push runs with is met before
// the process starts. `gh` is a stand-in that notes its calls, on a temporary
// repository, so no case reaches GitHub.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type GitHubCli, ghEnvironment, mergePullRequest, pushCommit } from "../src/daemon/github";
import { askMerge } from "../src/daemon/merge-ask";
import { underLook } from "../src/daemon/write-look";
import { PULL_REQUEST_URL, bareRemote, ghStandIn } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { commitFile, git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository with one commit on `main` and a remote, and the stand-in for `gh` in it. */
function world() {
  const { base, repo, remove } = temporaryRepository();
  cleanups.push(remove);
  commitFile(repo, "feature.txt");
  const gh = ghStandIn(cleanups, base);
  const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: repo, limitMs: 20_000 };
  return { base, repo, gh, cli };
}

describe("a look asked in the step that starts a write", () => {
  it("starts no call of gh and no push where the look names what keeps it back, and gives that; and runs the write once where it names nothing", async () => {
    const { base, repo, gh, cli } = world();
    const remote = bareRemote(base, repo);
    const at = head(repo);
    const branches = (): string => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)").trim();
    const merge = (looks: GitHubCli): Promise<void> => mergePullRequest(looks, PULL_REQUEST_URL, "rebase", at, null);
    const push = (looks: GitHubCli): Promise<void> => pushCommit(looks, "origin", at, "topic");
    expect([await underLook(cli, () => "gone", merge), await underLook(cli, () => "gone", push), gh.calls(), branches()]).toEqual(["gone", "gone", [], ""]);
    expect([await underLook(cli, () => null, merge), await underLook(cli, () => null, push), gh.calls().length, branches()]).toEqual([null, null, 1, `topic ${at}`]);
  });

  it("throws what the look throws with nothing started, though the write takes its failure for its own, and throws a failure of the write", async () => {
    const { repo, gh, cli } = world();
    const merge = (looks: GitHubCli): Promise<void> => mergePullRequest(looks, PULL_REQUEST_URL, "rebase", head(repo), null);
    const refused = (): null => {
      throw new Error("the look refused");
    };
    await expect(underLook(cli, refused, (looks) => merge(looks).catch(() => undefined))).rejects.toThrow("the look refused");
    expect(gh.calls()).toEqual([]);
    gh.answer("merge", { exit: 1, err: "not mergeable" });
    await expect(underLook(cli, () => null, merge)).rejects.toThrow("not mergeable");
  });
});

describe("the merge", () => {
  it.each([
    ["the caller judges again", (): { late: string | null; begun: string | null } => ({ late: "the work item is being deleted", begun: null })],
    ["the note of the merge refuses", (): { late: string | null; begun: string | null } => ({ late: null, begun: "the repository is being removed" })],
  ])("is not asked of GitHub where the last look before it held and a person acted before gh started, which %s (S23)", async (_what, acted) => {
    const { base, repo, gh, cli } = world();
    gh.answer("view", { out: JSON.stringify({ baseRefName: "main" }) });
    const { late, begun } = acted();
    let looks = 0;
    const end = await askMerge({ inFreeWorktree: (_worktree, act) => act(), worktree: join(base, "worktree"), folder: repo, branch: "main", cli, url: PULL_REQUEST_URL, base: "main", head: head(repo), method: "rebase", inTheWay: () => (looks++ === 0 ? null : late), begins: () => begun });
    expect(end).toEqual({ is: "in-the-way", by: late ?? begun });
    expect(gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view"]);
  });
});
