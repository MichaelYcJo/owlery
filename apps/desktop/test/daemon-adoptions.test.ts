// layer: pty
// The daemon's handling of a repository's shared workflows and inspector
// modules (`src/daemon/daemon-adoptions.ts`): the listing of a source by its
// address, with the note of each entry whose module the repository's list of
// accepted inspectors leaves out, the plan and the commit of an adoption and of an update, the
// repository's own files with the address they are adopted by, its copies
// with each one's state, the refusals of a plan that changed and of a commit
// that failed, and the close during a read of a source. Every daemon runs on
// the fake adapter with the role bundle, on a repository and a source
// repository the case makes, the source read at its `file://` address, and
// no case starts an agent.
import { chmodSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { type Server, type Socket, createServer } from "node:net";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHANGED_SAYS } from "../src/daemon/daemon-adoptions";
import { workItemWorkflow } from "../src/daemon/workflow-choice";
import { BUNDLE } from "./chain-command-run";
import { cleanups, client, daemon } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const W = "agentory/workflows/w.json";
const M = "agentory/inspectors/m.json";
const GUIDE = "agentory/inspectors/m/guide.md";
const LOGO = "agentory/workflows/w/logo.bin";

/** The Owl Chain's workflow file as the workflow `w`, which names the module `m`. */
function workflowW(): string {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  return `${JSON.stringify({ ...json, workflow: "w", inspector: "m" }, null, 2)}\n`;
}

/** The module `m`, whose stage carries the guide of its folder, on sonnet. */
const MODULE_M = `${JSON.stringify({ inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["./guide.md"], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md" }, null, 2)}\n`;

/** Writes each file under the folder and commits them all, and gives the commit. */
function commit(folder: string, files: Record<string, string | Buffer>, subject: string): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/** A source repository that holds the workflow `w` with a binary file of its folder, and the module `m` it names with its guide; its address and its head. */
function sharedSource() {
  const made = temporaryRepository("source");
  cleanups.push(made.remove);
  mkdirSync(join(made.repo, LOGO, ".."), { recursive: true });
  writeFileSync(join(made.repo, LOGO), Buffer.from([0, 255, 10]));
  chmodSync(join(made.repo, LOGO), 0o755);
  const head = commit(made.repo, { [W]: workflowW(), [M]: MODULE_M, [GUIDE]: "# Guide of m\n" }, "shared");
  return { repo: made.repo, address: `file://${made.repo}`, head };
}

/** A daemon with the role bundle that keeps one repository, number 1, and a client that was told so. */
async function kept() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, bundleDir: BUNDLE, commitPollMs: 60_000 });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("inbox");
  return { ...made, d, c };
}

/** The plan the daemon answers for `w` or `m` of the source, under a request id of its own. */
async function planned(c: Awaited<ReturnType<typeof kept>>["c"], requestId: number, address: string, kind = "workflow", name = "w") {
  c.send({ type: "planAdoption", requestId, id: 1, address, kind, name });
  return (await c.message("adoptionPlan", (m) => m.requestId === requestId)).plan;
}

/** The copy's file's JSON as the repository's commit holds it. */
const committedJson = (repo: string, path: string): Record<string, unknown> => JSON.parse(git(repo, "show", `HEAD:${path}`)) as Record<string, unknown>;

describe("the shared workflows of a repository", () => {
  it("lists a source by its address at the commit its HEAD names; refuses an address outside the grammar before git runs, a source git cannot read, and a repository it does not keep (rows 1, 2 and 3)", async () => {
    const source = sharedSource();
    const { c, base } = await kept();
    c.send({ type: "listSource", requestId: 2, id: 1, address: `${source.address}/` });
    const { listing } = await c.message("sourceListing", (m) => m.requestId === 2);
    expect(listing).toMatchObject({ address: source.address, owner: null, commit: source.head });
    expect(listing.listed.map(({ kind, name, offer, module, refused }) => ({ kind, name, offer, module, refused }))).toEqual([
      { kind: "workflow", name: "w", offer: "adopt", module: "m", refused: null },
      { kind: "inspector", name: "m", offer: "adopt", module: null, refused: null },
    ]);
    c.send({ type: "listSource", requestId: 3, id: 1, address: "git@github.com:someone/flows.git" });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toMatch(/^`git@github\.com:someone\/flows\.git` is an address over ssh/u);
    c.send({ type: "listSource", requestId: 4, id: 1, address: `file://${join(base, "none")}` });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toMatch(new RegExp(`^\`file://${join(base, "none")}\` could not be read: .*does not appear to be a git repository\\.$`, "u"));
    c.send({ type: "listSource", requestId: 5, id: 9, address: source.address });
    expect(await c.message("error", (m) => m.requestId === 5)).toMatchObject({ message: "no repository 9" });
  });

  it("notes on each entry of a listing whose module the list of accepted inspectors at the checkout's commit leaves out, a workflow by the module it names, `owl-chain` among them, and on each entry where that list does not read, and on none where no list stands or it names the module; the entry still offers its adoption (row 6 of #793)", async () => {
    const source = sharedSource();
    commit(source.repo, { "agentory/workflows/plain.json": `${JSON.stringify({ ...(JSON.parse(workflowW()) as object), workflow: "plain", inspector: "owl-chain" }, null, 2)}\n` }, "a workflow on the Owl Chain");
    const { c, repo } = await kept();
    const notes = async (requestId: number) => {
      c.send({ type: "listSource", requestId, id: 1, address: source.address });
      const { listing } = await c.message("sourceListing", (m) => m.requestId === requestId);
      return listing.listed.map(({ name, offer, accepted }) => ({ name, offer, accepted }));
    };
    expect(await notes(2)).toEqual([
      { name: "plain", offer: "adopt", accepted: null },
      { name: "w", offer: "adopt", accepted: null },
      { name: "m", offer: "adopt", accepted: null },
    ]);
    commit(repo, { "agentory/config.json": '{ "Accepted inspectors": ["owl-chain"] }\n' }, "chore: accept the Owl Chain alone");
    // The list of the working tree is not the commit's, and the note reads the commit.
    writeFileSync(join(repo, "agentory/config.json"), '{ "Accepted inspectors": ["owl-chain", "m"] }\n');
    expect(await notes(3)).toEqual([
      { name: "plain", offer: "adopt", accepted: null },
      { name: "w", offer: "adopt", accepted: { is: "left-out", module: "m" } },
      { name: "m", offer: "adopt", accepted: { is: "left-out", module: "m" } },
    ]);
    commit(repo, {}, "chore: accept m");
    expect((await notes(4)).map(({ accepted }) => accepted)).toEqual([null, null, null]);
    commit(repo, { "agentory/config.json": '{ "Accepted inspectors": ["m"] }\n' }, "chore: accept m alone");
    expect((await notes(5)).map(({ accepted }) => accepted)).toEqual([{ is: "left-out", module: "owl-chain" }, null, null]);
    commit(repo, { "agentory/config.json": '{ "Accepted inspectors": "m" }\n' }, "chore: a list that does not read");
    const says = "`Accepted inspectors` of `agentory/config.json` holds a JSON string, and its value is an array of module names";
    expect((await notes(6)).map(({ accepted }) => accepted)).toEqual([
      { is: "unread", says },
      { is: "unread", says },
      { is: "unread", says },
    ]);
  });

  it("plans an adoption and writes nothing, then commits what the person read: the copies with their source, those paths alone, on the checkout's branch, with nothing pushed; a work item whose workflow names the copy runs it (rows 4, 5 and 7)", async () => {
    const source = sharedSource();
    const { c, repo } = await kept();
    writeFileSync(join(repo, "other.txt"), "staged\n");
    git(repo, "add", "other.txt");
    const before = git(repo, "rev-parse", "HEAD").trim();
    const plan = await planned(c, 2, source.address);
    expect(plan).toMatchObject({ kind: "workflow", name: "w", source: { repository: source.address, commit: source.head }, branch: "main", subject: `chore: adopt the workflow w and its inspector module m from ${source.address}`, blocked: null });
    expect(plan.files.map(({ path, action }) => `${action} ${path}`)).toEqual([`add ${M}`, `add ${GUIDE}`, `add ${W}`, `add ${LOGO}`]);
    expect(git(repo, "status", "--porcelain=v1", "--untracked-files=all")).toBe("A  other.txt\n");
    c.send({ type: "adopt", requestId: 3, id: 1, address: source.address, kind: "workflow", name: "w", stamp: plan.stamp });
    await c.message("done", (m) => m.requestId === 3);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "log", "-1", "--format=%s").trim()).toBe(plan.subject);
    expect(git(repo, "show", "--name-only", "--format=", "HEAD").trim().split("\n")).toEqual([M, GUIDE, W, LOGO]);
    expect(committedJson(repo, W).source).toEqual({ repository: source.address, commit: source.head });
    expect(committedJson(repo, M).source).toEqual({ repository: source.address, commit: source.head });
    expect(git(repo, "ls-tree", "HEAD", "--", LOGO).split("\t")[0]).toBe(git(source.repo, "ls-tree", "HEAD", "--", LOGO).split("\t")[0]);
    expect(git(repo, "ls-tree", "HEAD", "--", LOGO)).toMatch(/^100755 /u);
    expect(git(repo, "status", "--porcelain=v1", "--untracked-files=all")).toBe("A  other.txt\n");
    expect(git(repo, "for-each-ref", "refs/remotes")).toBe("");
    git(repo, "reset", "--quiet", "--", "other.txt");
    const head = commit(repo, { "agentory/config.json": '{ "Workflow": "w" }\n' }, "chore: run w");
    const workflow = await workItemWorkflow(repo, null, head, BUNDLE);
    expect(workflow).toMatchObject({ workflow: "w", inspector: "m" });
    expect(workflow.stages["inspector at inspection"]).toMatchObject({ model: "sonnet", documents: [GUIDE] });
  });

  it("reads the repository's own files under the address its origin is adopted by, and each copy's state: none newer, none after a commit outside the copy, newer after a commit to its module's document, which the update commits, and the update to the HEAD's commit of a copy whose commit the source lost (rows 9, 10 and 11)", async () => {
    const source = sharedSource();
    const { c, repo } = await kept();
    git(repo, "remote", "add", "origin", "git@github.com:someone/mine.git");
    commit(repo, { "agentory/workflows/own.json": `${JSON.stringify({ ...(JSON.parse(workflowW()) as object), workflow: "own", inspector: "owl-chain" })}\n` }, "chore: a workflow of our own");
    const plan = await planned(c, 2, source.address, "inspector", "m");
    c.send({ type: "adopt", requestId: 3, id: 1, address: source.address, kind: "inspector", name: "m", stamp: plan.stamp });
    await c.message("done", (m) => m.requestId === 3);
    const read = async (requestId: number) => {
      c.send({ type: "readAdoptions", requestId, id: 1 });
      return (await c.message("adoptions", (m) => m.requestId === requestId)).adoptions;
    };
    const first = await read(4);
    expect(first.address).toBe("https://github.com/someone/mine");
    expect(first.own).toEqual([{ kind: "workflow", name: "own", file: "agentory/workflows/own.json", read: expect.objectContaining({ inspector: "owl-chain" }) as unknown, refused: null }]);
    expect(first.copies).toEqual([{ kind: "inspector", name: "m", file: M, source: { repository: source.address, commit: source.head }, state: { state: "current" } }]);
    commit(source.repo, { "README.md": "changed elsewhere\n" }, "elsewhere");
    expect((await read(5)).copies[0]?.state).toEqual({ state: "current" });
    const newer = commit(source.repo, { [GUIDE]: "# Guide of m, newer\n" }, "a newer guide");
    commit(repo, { "agentory/inspectors/m/mine.md": "a file of my own\n" }, "chore: a file of my own in the copy");
    expect((await read(6)).copies[0]?.state).toEqual({ state: "newer", commit: newer });
    const update = await planned(c, 7, source.address, "inspector", "m");
    expect(update.subject).toBe(`chore: update the inspector module m from ${source.address}`);
    expect(update.files.map(({ path, action, before, after }) => ({ path, action, before, after }))).toEqual([
      { path: M, action: "change", before: git(repo, "show", `HEAD:${M}`), after: `${JSON.stringify({ ...(JSON.parse(MODULE_M) as object), source: { repository: source.address, commit: newer } }, null, 2)}\n` },
      { path: GUIDE, action: "change", before: "# Guide of m\n", after: "# Guide of m, newer\n" },
      { path: "agentory/inspectors/m/mine.md", action: "remove", before: "a file of my own\n", after: null },
    ]);
    c.send({ type: "adopt", requestId: 8, id: 1, address: source.address, kind: "inspector", name: "m", stamp: update.stamp });
    await c.message("done", (m) => m.requestId === 8);
    expect(git(repo, "show", `HEAD:${GUIDE}`)).toBe("# Guide of m, newer\n");
    expect(git(repo, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/inspectors/m").trim().split("\n")).toEqual([GUIDE]);
    expect(git(repo, "status", "--porcelain=v1", "--untracked-files=all")).toBe("");
    expect((await read(9)).copies[0]?.state).toEqual({ state: "current" });
    // A copy whose commit the source no longer holds is offered the update to the commit its HEAD names, which holds the file.
    const gone = { repository: source.address, commit: "0".repeat(40) };
    const head = git(source.repo, "rev-parse", "HEAD").trim();
    commit(repo, { [M]: `${JSON.stringify({ ...(JSON.parse(MODULE_M) as object), source: gone }, null, 2)}\n` }, "chore: a copy of a commit the source lost");
    expect((await read(10)).copies[0]).toMatchObject({ source: gone, state: { state: "commit-gone", commit: head } });
  });

  it("refuses the second of two plans made at once once the first has committed, a plan whose paths the checkout holds otherwise than its commit, and one with no branch to land on (rows 7 and 13)", async () => {
    const source = sharedSource();
    const { c, repo } = await kept();
    const one = await planned(c, 2, source.address, "inspector", "m");
    const two = await planned(c, 3, source.address, "inspector", "m");
    expect(two.stamp).toBe(one.stamp);
    c.send({ type: "adopt", requestId: 4, id: 1, address: source.address, kind: "inspector", name: "m", stamp: one.stamp });
    await c.message("done", (m) => m.requestId === 4);
    const head = git(repo, "rev-parse", "HEAD").trim();
    c.send({ type: "adopt", requestId: 5, id: 1, address: source.address, kind: "inspector", name: "m", stamp: two.stamp });
    expect(await c.message("error", (m) => m.requestId === 5)).toMatchObject({ message: CHANGED_SAYS });
    expect(git(repo, "rev-parse", "HEAD").trim()).toBe(head);
    commit(source.repo, { [GUIDE]: "# Guide of m, newer\n" }, "a newer guide");
    writeFileSync(join(repo, GUIDE), "my own edit\n");
    const blocked = await planned(c, 6, source.address, "inspector", "m");
    expect(blocked.blocked).toBe(`This checkout does not hold \`${GUIDE}\` as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.`);
    c.send({ type: "adopt", requestId: 7, id: 1, address: source.address, kind: "inspector", name: "m", stamp: blocked.stamp });
    expect(await c.message("error", (m) => m.requestId === 7)).toMatchObject({ message: blocked.blocked });
    expect(readFileSync(join(repo, GUIDE), "utf8")).toBe("my own edit\n");
    git(repo, "checkout", "--quiet", "--", GUIDE);
    git(repo, "checkout", "--quiet", "--detach");
    expect((await planned(c, 8, source.address, "inspector", "m")).blocked).toBe("No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and read the plan again.");
  });

  it("writes, reads and changes the mode of nothing through a link: refuses the plan and the commit where the checkout's commit holds a link under the copy's folder or at it, and the commit where the working tree holds one above a path, with the outside folder unchanged", async () => {
    const elsewhere = temporaryRepository("elsewhere");
    cleanups.push(elsewhere.remove);
    const outside = join(elsewhere.base, "outside");
    mkdirSync(outside);
    writeFileSync(join(outside, "target.txt"), "outside original\n");
    const source = sharedSource();
    const { c, repo } = await kept();
    // A copy, then a commit that holds a link to a file outside in place of its guide, then a newer guide in the source.
    const first = await planned(c, 2, source.address, "inspector", "m");
    c.send({ type: "adopt", requestId: 3, id: 1, address: source.address, kind: "inspector", name: "m", stamp: first.stamp });
    await c.message("done", (m) => m.requestId === 3);
    rmSync(join(repo, GUIDE));
    symlinkSync(join(outside, "target.txt"), join(repo, GUIDE));
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "a link in the copy's folder");
    commit(source.repo, { [GUIDE]: "# Guide of m, newer\n" }, "a newer guide");
    const update = await planned(c, 4, source.address, "inspector", "m");
    expect(update).toMatchObject({ files: [], blocked: `This repository's commit holds \`${GUIDE}\` as no plain file, a link or a submodule among them, so the inspector module \`m\` is not adopted over it: a copy is written as plain files, and a write would follow a link to wherever it leads. Remove it in a commit, and read the source again.` });
    c.send({ type: "adopt", requestId: 5, id: 1, address: source.address, kind: "inspector", name: "m", stamp: update.stamp });
    expect(await c.message("error", (m) => m.requestId === 5)).toMatchObject({ message: update.blocked });
    expect(readFileSync(join(outside, "target.txt"), "utf8")).toBe("outside original\n");
    // A commit that holds the copy's folder as a link to a folder outside, and no copy.
    git(repo, "rm", "--quiet", "-r", "agentory/inspectors");
    mkdirSync(join(repo, "agentory/inspectors"), { recursive: true });
    symlinkSync(outside, join(repo, "agentory/inspectors/m"));
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "a link at the module's folder");
    const linked = await planned(c, 6, source.address, "inspector", "m");
    expect(linked).toMatchObject({ files: [], blocked: "This repository's commit holds `agentory/inspectors/m` as no folder, a link among them, where the copy of the inspector module `m` writes into a folder, so it is not adopted: a write would follow a link to wherever it leads. Remove it in a commit, and read the source again." });
    c.send({ type: "adopt", requestId: 7, id: 1, address: source.address, kind: "inspector", name: "m", stamp: linked.stamp });
    expect(await c.message("error", (m) => m.requestId === 7)).toMatchObject({ message: linked.blocked });
    // The same link in the working tree alone, above a path the commit does not hold, which git's status does not report.
    git(repo, "rm", "--quiet", "--cached", "agentory/inspectors/m");
    git(repo, "commit", "--quiet", "-m", "no link");
    const head = git(repo, "rev-parse", "HEAD").trim();
    const above = await planned(c, 8, source.address, "inspector", "m");
    expect(above).toMatchObject({ blocked: null });
    expect(above.files.map(({ path, action }) => `${action} ${path}`)).toEqual([`add ${M}`, `add ${GUIDE}`]);
    c.send({ type: "adopt", requestId: 9, id: 1, address: source.address, kind: "inspector", name: "m", stamp: above.stamp });
    expect(await c.message("error", (m) => m.requestId === 9)).toMatchObject({ message: "This checkout holds `agentory/inspectors/m` as a link, or as no folder where the commit writes under it, so the commit would write through it to wherever it leads. Remove it, or put it back as the commit has it, and read the plan again." });
    expect(readdirSync(outside)).toEqual(["target.txt"]);
    expect(readFileSync(join(outside, "target.txt"), "utf8")).toBe("outside original\n");
    expect(git(repo, "rev-parse", "HEAD").trim()).toBe(head);
    expect(git(repo, "status", "--porcelain=v1", "--untracked-files=all")).toBe("?? agentory/inspectors/m\n");
    // A plain file the working tree alone holds where the commit writes into a folder is refused the same way.
    rmSync(join(repo, "agentory/inspectors/m"));
    writeFileSync(join(repo, "agentory/inspectors/m"), "a file of my own\n");
    const file = await planned(c, 10, source.address, "inspector", "m");
    expect(file).toMatchObject({ blocked: null });
    c.send({ type: "adopt", requestId: 11, id: 1, address: source.address, kind: "inspector", name: "m", stamp: file.stamp });
    expect((await c.message("error", (m) => m.requestId === 11)).message).toBe("This checkout holds `agentory/inspectors/m` as a link, or as no folder where the commit writes under it, so the commit would write through it to wherever it leads. Remove it, or put it back as the commit has it, and read the plan again.");
    expect(git(repo, "rev-parse", "HEAD").trim()).toBe(head);
    expect(readFileSync(join(repo, "agentory/inspectors/m"), "utf8")).toBe("a file of my own\n");
  });

  it("writes back and removes nothing through a link that came to stand during a commit that fails: a hook replaces a file the update changed, and a folder it created with a folder in it, with links outside, and fails", async () => {
    const elsewhere = temporaryRepository("elsewhere");
    cleanups.push(elsewhere.remove);
    const outside = join(elsewhere.base, "outside");
    mkdirSync(outside);
    writeFileSync(join(outside, "target.txt"), "outside original\n");
    writeFileSync(join(outside, "added.md"), "outside added\n");
    mkdirSync(join(outside, "deeper"));
    const source = sharedSource();
    const { c, repo } = await kept();
    const first = await planned(c, 2, source.address, "inspector", "m");
    c.send({ type: "adopt", requestId: 3, id: 1, address: source.address, kind: "inspector", name: "m", stamp: first.stamp });
    await c.message("done", (m) => m.requestId === 3);
    commit(source.repo, { [GUIDE]: "# Guide of m, newer\n", "agentory/inspectors/m/sub/added.md": "added\n", "agentory/inspectors/m/sub/deeper/more.md": "more\n" }, "a newer guide and two folders");
    // The hook runs while the commit waits on git: it holds the commit between its writes and its cleanup.
    standIn(join(repo, ".git", "hooks", "pre-commit"), `rm -f ${GUIDE} && ln -s '${join(outside, "target.txt")}' ${GUIDE} && rm -rf agentory/inspectors/m/sub && ln -s '${outside}' agentory/inspectors/m/sub\necho "the hook refused the commit" >&2\nexit 1`);
    const update = await planned(c, 4, source.address, "inspector", "m");
    expect(update.files.map(({ path, action }) => `${action} ${path}`)).toEqual([`change ${M}`, `change ${GUIDE}`, "add agentory/inspectors/m/sub/added.md", "add agentory/inspectors/m/sub/deeper/more.md"]);
    c.send({ type: "adopt", requestId: 5, id: 1, address: source.address, kind: "inspector", name: "m", stamp: update.stamp });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toContain("the hook refused the commit");
    expect(readFileSync(join(outside, "target.txt"), "utf8")).toBe("outside original\n");
    expect(readFileSync(join(outside, "added.md"), "utf8")).toBe("outside added\n");
    expect(readdirSync(join(outside, "deeper"))).toEqual([]);
    expect(readFileSync(join(repo, M), "utf8")).toBe(git(repo, "show", `HEAD:${M}`));
  });

  it("takes its paths out of the index, removes what it created and writes back what it changed or removed where the commit fails, and answers with the hook's words (row 7)", async () => {
    const source = sharedSource();
    const { c, repo } = await kept();
    const first = await planned(c, 2, source.address, "inspector", "m");
    c.send({ type: "adopt", requestId: 3, id: 1, address: source.address, kind: "inspector", name: "m", stamp: first.stamp });
    await c.message("done", (m) => m.requestId === 3);
    commit(repo, { "agentory/inspectors/m/mine.md": "a file of my own\n" }, "chore: a file of my own beside the copy");
    commit(source.repo, { [GUIDE]: "# Guide of m, newer\n", "agentory/inspectors/m/added.md": "added\n" }, "a newer guide");
    standIn(join(repo, ".git", "hooks", "pre-commit"), 'echo "the hook refused the commit" >&2\nexit 1');
    const update = await planned(c, 4, source.address, "inspector", "m");
    expect(update.files.map(({ path, action }) => `${action} ${path}`)).toEqual([`change ${M}`, "add agentory/inspectors/m/added.md", `change ${GUIDE}`, "remove agentory/inspectors/m/mine.md"]);
    const head = git(repo, "rev-parse", "HEAD").trim();
    c.send({ type: "adopt", requestId: 5, id: 1, address: source.address, kind: "inspector", name: "m", stamp: update.stamp });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toContain("the hook refused the commit");
    expect(git(repo, "rev-parse", "HEAD").trim()).toBe(head);
    expect(git(repo, "status", "--porcelain=v1", "--untracked-files=all")).toBe("");
    expect(readFileSync(join(repo, "agentory/inspectors/m/mine.md"), "utf8")).toBe("a file of my own\n");
    expect(readFileSync(join(repo, GUIDE), "utf8")).toBe("# Guide of m\n");
  });

  it("ends the git of a source's read at the daemon's close and resolves the close once it has exited (row 12)", async () => {
    const sockets: { socket: Socket; closed: boolean }[] = [];
    const server: Server = createServer((socket) => {
      const held = { socket, closed: false };
      socket.on("close", () => (held.closed = true));
      socket.on("error", () => undefined);
      // Read and dropped, so the socket sees the end git's exit makes of it.
      socket.resume();
      sockets.push(held);
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    cleanups.push(() => new Promise<void>((resolve) => server.close(() => resolve())));
    const { port } = server.address() as { port: number };
    const { c, d } = await kept();
    c.send({ type: "listSource", requestId: 2, id: 1, address: `https://127.0.0.1:${String(port)}/shared` });
    await c.until(() => (sockets.length > 0 ? true : undefined), 10_000);
    await d.close();
    await c.until(() => (sockets.every((held) => held.closed) ? true : undefined), 3_000);
    expect(sockets).toHaveLength(1);
  });
});
