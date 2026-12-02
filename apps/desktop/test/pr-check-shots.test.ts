// layer: process
// The pull request check's count of the screenshots' links
// (`pr-check/lib/shots.py`): each file git carries at the head commit under a
// judged work item's `screenshots/` holds a link of the pull request's body,
// `![what it shows](../blob/<commit>/<path>?raw=true)`, at a commit whose
// object for the path is the head commit's, on any line of the body, and a
// ready pull request that the count alone refuses gets a title of its own.
// Each case runs the check as the workflow on GitHub does, with `python3` in
// a temporary repository and the pull request's payload.
import { afterEach, describe, expect, it } from "vitest";
import { git } from "./repositories";
import { world } from "./worlds";
import { bodySection, cleanups, clearedBuild, commitAll, gated, posting, reviewedBuild, rootedBuild, routing, run, runsTheCheck, type Sent, server, write } from "./pr-check-cases";

runsTheCheck(__filename);

/** The work item's screenshots, each path from the repository's top with its text: one at the folder's top, and one a folder deeper whose name a link writes percent-encoded. */
const BOARD = "agentory/threads/1-x/screenshots/board.png";
const VIEW = "agentory/threads/1-x/screenshots/dark/the view é.png";
const SHOTS = { [BOARD]: "board\n", [VIEW]: "view\n" };

/** PATH as a link writes it: each byte of its UTF-8 that is not an ASCII letter, a digit, `-`, `.`, `_`, `~` or `/` as `%XX`. */
const encoded = (path: string): string => [...Buffer.from(path, "utf8")].map((byte) => (/[A-Za-z0-9\-._~/]/u.test(String.fromCharCode(byte)) ? String.fromCharCode(byte) : `%${byte.toString(16).toUpperCase().padStart(2, "0")}`)).join("");

/** A link of the form the count reads, to PATH at COMMIT. */
const link = (commit: string, path: string, alt = "the board"): string => `![${alt}](../blob/${commit}/${encoded(path)}?raw=true)`;

// The sentence each refusal of the count ends with.
const LINK_IS = "the body holds one link for each file under the work item's `screenshots/`, `![what it shows](../blob/<commit>/<path>?raw=true)`, whose `<commit>` is the full id of a commit that holds the file as the head commit does";

/** The count's refusal of the file at PATH that the body links not, on the work item's directory ITEM. */
const unlinked = (path: string, item = "agentory/threads/1-x"): string => `${item}:0  the pull request's body holds no link to \`${path}\`, a screenshot the work item committed; ${LINK_IS}\n`;

/** The count's refusal of the file at PATH each of whose links names a commit that does not hold it as the head commit does. */
const stale = (path: string): string => `agentory/threads/1-x:0  each link of the pull request's body to \`${path}\` names a commit that does not hold it as the head commit does; ${LINK_IS}\n`;

/** Commits TEXT at PATH on a branch `other` cut from `main`, and returns that commit; the case's branch stays checked out. */
const elsewhere = (repo: string, path: string, text: string): string => {
  git(repo, "checkout", "--quiet", "-b", "other", "main");
  write(repo, path, text);
  commitAll(repo, "chore: the same path on another branch");
  const commit = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "checkout", "--quiet", "feature");
  return commit;
};

// Each run of the check starts Python and its git, which takes seconds while the rest of the suite runs beside it.
describe("the pull request check's count of the screenshots' links", { timeout: 30_000 }, () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const shotWork = world(() => clearedBuild(SHOTS));
  const reviewedShotWork = world(() => reviewedBuild(SHOTS));
  const clearedWork = world(() => clearedBuild());
  const rootedWork = world(rootedBuild);

  /** A copy of the branch `clearedBuild` builds with the screenshots in the work item's commit, and the commit that added them. */
  const shotBranch = async (): Promise<{ base: string; repo: string; gate: string; block: string[]; shots: string }> => {
    const made = await shotWork.copy(cleanups);
    return { ...made, shots: git(made.repo, "log", "-n", "1", "--format=%H", "--", BOARD).trim() };
  };

  it("passes a ready pull request whose body links each screenshot at a commit that holds it as the head commit does, on any line, in a list item or not, beside the inspection section or with none, and names no file", async () => {
    const made = await shotBranch();
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    // A commit of another branch whose file is the head commit's draws the same image, and counts.
    const same = elsewhere(made.repo, BOARD, SHOTS[BOARD]);
    const bodies = [
      [link(made.shots, BOARD), link(made.shots, VIEW, "")].join("\n"),
      ["A person's line.", "", ...bodySection(...made.block), "", "## Screenshots", "", `  - ${link(head, BOARD)}`, `  - ${link(head, VIEW, "the view, dark")}`].join("\r\n"),
      `Both on one line: ${link(same, BOARD)} and ${link(made.shots, VIEW)}, then more.`,
      // A file with a link that holds it and a link that does not is linked.
      [link(made.shots, BOARD), link(made.shots, VIEW), link(git(made.repo, "rev-parse", "main").trim(), VIEW)].join("\n"),
    ];
    for (const body of bodies) {
      const passed = await run(made, { body });
      expect(passed.exit, passed.output).toBe(0);
      expect(passed.output).not.toContain("screenshot");
    }
  });

  it("refuses each screenshot the body links not, on the work item's directory and naming the file, where the body holds no inspection section, where it holds one, where GitHub sends an empty body as null, and where a text names the file in another form, and never says beside it that the body was not read", async () => {
    const made = await shotBranch();
    const refused = async (options: Parameters<typeof run>[1], ...paths: string[]): Promise<string> => {
      const answer = await run(made, options);
      for (const path of paths) expect(answer.output).toContain(unlinked(path));
      // The count read the body it refuses from, so no notice says that the body went unread.
      expect(answer.output).not.toContain("not read: the pull request's body");
      for (const path of [BOARD, VIEW].filter((one) => !paths.includes(one))) expect(answer.output).not.toContain(path);
      expect(answer.exit, answer.output).toBe(1);
      return answer.output;
    };
    await refused({ body: "hello" }, BOARD, VIEW);
    await refused({ body: bodySection(...made.block).join("\n") }, BOARD, VIEW);
    await refused({ payload: { body: null } }, BOARD, VIEW);
    await refused({ body: `The view: ${link(made.shots, VIEW)}` }, BOARD);
    // Another form names the file, and no link of the form counts: a short commit, an address, a link drawn as text, a path left unencoded, a commit in capitals, and a link split over two lines.
    const others = [
      link(made.shots.slice(0, 7), BOARD),
      `![the board](https://github.com/owner/project/blob/${made.shots}/${encoded(BOARD)}?raw=true)`,
      `[the board](../blob/${made.shots}/${encoded(BOARD)}?raw=true)`,
      `![the board](../blob/${made.shots}/${BOARD}/../board.png)`,
      link(made.shots.toUpperCase(), BOARD),
      `![the\nboard](../blob/${made.shots}/${encoded(BOARD)}?raw=true)`,
      `![the view](../blob/${made.shots}/${VIEW}?raw=true)`,
    ];
    await refused({ body: others.join("\n") }, BOARD, VIEW);
  });

  it("refuses a screenshot each of whose links names a commit that holds another version of it, or none, or a commit the clone does not hold", async () => {
    const made = await shotBranch();
    const taken = elsewhere(made.repo, BOARD, "the board before it was taken again\n");
    const main = git(made.repo, "rev-parse", "main").trim();
    const answer = await run(made, { body: [link(taken, BOARD), link(main, BOARD), link("0123456789abcdef0123456789abcdef01234567", BOARD), link(made.shots, VIEW)].join("\n") });
    expect(answer.output).toContain(stale(BOARD));
    expect(answer.output).not.toContain(unlinked(BOARD));
    expect(answer.output).not.toContain(VIEW);
    expect(answer.exit, answer.output).toBe(1);
  });

  it("refuses nothing where the work item committed no screenshot, whatever the body holds, counts no submodule as a screenshot, and counts no link where there is no body to read, saying so in the body's notice", async () => {
    const made = await clearedWork.copy(cleanups);
    for (const body of ["hello", link(git(made.repo, "rev-parse", "HEAD").trim(), BOARD)]) {
      const passed = await run(made, { body });
      expect(passed.exit, passed.output).toBe(0);
      expect(passed.output).not.toContain("screenshot");
    }
    // A submodule under `screenshots/` is no file git carries there, and is not counted; its commit lapses the inspection, which other arms refuse.
    const gitlink = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "update-index", "--add", "--cacheinfo", `160000,${gitlink},agentory/threads/1-x/screenshots/module`);
    git(made.repo, "commit", "--quiet", "-m", "chore: a submodule among the screenshots", "-m", "IADD-Routing: 1-x");
    const submodule = await run(made, { body: "hello" });
    expect(submodule.output).toContain("chain-check: judged as a ready pull request");
    expect(submodule.output).not.toContain("holds no link to `agentory/threads/1-x/screenshots/module`");
    const shot = await shotBranch();
    const absent = await run(shot, { body: null });
    expect(absent.output).toContain("not read: the pull request's body, since the event payload holds no `pull_request.body`, so no inspection section of it is compared with `inspection.md`, whose newest verdict block Owlery's daemon copies there, and no screenshot's link of it is counted\n");
    expect(absent.output).not.toContain(BOARD);
    expect(absent.exit, absent.output).toBe(0);
    const worktree = await run(shot, { args: ["--worktree"] });
    expect(worktree.output).toContain("not read: the pull request's body, since the check reads the working tree (--worktree), and CI reads the body against HEAD, so no inspection section of it is compared with `inspection.md`, whose newest verdict block Owlery's daemon copies there, and no screenshot's link of it is counted\n");
    expect(worktree.output).not.toContain(BOARD);
  });

  it("posts the title of its own where the count alone refuses a ready pull request, neutral for a draft, and the title of another refusal where one stands beside it, with the count's refusals in the summary each time", async () => {
    const { url, sent } = await server();
    const env = posting(url);
    const last = (): Sent["body"] | undefined => sent.at(-1)?.body;
    const inSummary = `- ${unlinked(BOARD).trimEnd()}`;

    const made = await shotBranch();
    const alone = await run(made, { body: link(made.shots, VIEW), args: ["--post"], env });
    expect(alone.exit, alone.output).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "The body lacks a screenshot's link" } });
    expect(last()?.output.summary).toContain(inSummary);

    const draft = await run(made, { draft: true, body: link(made.shots, VIEW), args: ["--post"], env });
    expect(draft.exit, draft.output).toBe(0);
    expect(last()).toMatchObject({ conclusion: "neutral", output: { title: "Draft: judged when it is ready" } });
    expect(last()?.output.summary).toContain(inSummary);

    // The body arm refuses its section beside the count.
    const base = git(made.repo, "rev-parse", "main").trim();
    const both = await run(made, { body: [link(made.shots, VIEW), ...bodySection(`target: ${base} against main`, ...made.block.slice(1))].join("\n"), args: ["--post"], env });
    expect(both.exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "The records are refused" } });
    expect(last()?.output.summary).toContain(inSummary);
    expect(last()?.output.summary).toContain("the pull request's body, line 8: the section's verdict block holds");

    // The head holds no inspection.
    const uninspected = await reviewedShotWork.copy(cleanups);
    gated(uninspected);
    const none = await run(uninspected, { body: link(git(uninspected.repo, "rev-parse", "HEAD").trim(), VIEW), args: ["--post"], env });
    expect(none.exit).toBe(1);
    expect(last()).toMatchObject({ conclusion: "failure", output: { title: "Not cleared: no inspection at the head commit" } });
    expect(last()?.output.summary).toContain(inSummary);
    expect(sent).toHaveLength(4);
  }, 60_000);

  it("counts each declared work item's screenshots apart, and refuses each file the body links not on its own work item's directory", async () => {
    const made = await rootedWork.copy(cleanups);
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    const files = {
      "agentory/threads/1-x/screenshots/a.png": "a\n",
      "agentory/threads/1-x/screenshots/c.png": "c\n",
      "agentory/threads/2-y/screenshots/b.png": "b\n",
      "agentory/threads/2-y/screenshots/d.png": "d\n",
    };
    for (const item of ["1-x", "2-y"]) {
      write(made.repo, `agentory/threads/${item}/routing.md`, routing(item, "feature"));
      for (const [path, text] of Object.entries(files)) if (path.includes(`/${item}/`)) write(made.repo, path, text);
      commitAll(made.repo, `feat: ${item}`, item);
    }
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const answer = await run(made, { body: [link(head, "agentory/threads/1-x/screenshots/a.png"), link(head, "agentory/threads/2-y/screenshots/b.png")].join("\n") });
    expect(answer.output).toContain(unlinked("agentory/threads/1-x/screenshots/c.png"));
    expect(answer.output).toContain(unlinked("agentory/threads/2-y/screenshots/d.png", "agentory/threads/2-y"));
    for (const path of ["1-x/screenshots/a.png", "2-y/screenshots/b.png"]) expect(answer.output).not.toContain(path);
    expect(answer.output).not.toContain(unlinked("agentory/threads/2-y/screenshots/d.png"));
    expect(answer.output).not.toContain(unlinked("agentory/threads/1-x/screenshots/c.png", "agentory/threads/2-y"));
    expect(answer.exit).toBe(1);
  });
});
