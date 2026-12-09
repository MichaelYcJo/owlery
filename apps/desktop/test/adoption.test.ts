// layer: logic
// The plan of an adoption and of an update (`src/daemon/adoption.ts`): what a
// source lists against what the checkout's commit holds, the files a commit
// writes, the refusals of a file the loaders refuse, of a file past the
// bounds, of a module the source lacks and of a name the repository holds
// otherwise, why a plan is blocked, the first part of a path the working
// tree holds as a link where a commit writes, a copy's state against its
// source, and the repository's own files and copies. Every case calls the
// code with trees it builds, and with git's status and each `lstat` as
// functions that note their reads, and none starts a process. The cases that
// run a plan and its commit end to end through a daemon stand in
// `daemon-adoptions.test.ts`.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type Lstated, NO_BRANCH_SAYS, copyStateOf, differsAt, holdingsOf, linkAbove, linkSays, listingOf, namesIn, planBlocked, planOf, stampOf, subjectOf } from "../src/daemon/adoption";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import type { Tree, TreeFile } from "../src/daemon/source-reads";
import { BUNDLE } from "./chain-command-run";

const ADDRESS = "https://github.com/someone/flows";
const C1 = "1".repeat(40);
const C2 = "2".repeat(40);
const AT_C1 = { repository: ADDRESS, commit: C1 };
const AT_C2 = { repository: ADDRESS, commit: C2 };
const W = "agentory/workflows/w.json";
const M = "agentory/inspectors/m.json";

/** One file of a tree: its bytes, a plain file's mode unless another is given, and an object named by its bytes. */
function file(content: string | Buffer, mode = "100644"): TreeFile {
  const bytes = typeof content === "string" ? Buffer.from(content) : content;
  return { mode, object: createHash("sha1").update(bytes).digest("hex"), bytes: bytes.length, content: bytes };
}

/** A tree of the files given by their paths. */
const treeOf = (files: Record<string, TreeFile | string | Buffer>): Tree => new Map(Object.entries(files).map(([path, each]) => [path, typeof each === "string" || Buffer.isBuffer(each) ? file(each) : each]));

/** The Owl Chain's workflow file as the workflow `w`, which names the module `inspector`, with `more` laid over its top. */
function workflowW(inspector = "m", more: object = {}): string {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  return `${JSON.stringify({ ...json, workflow: "w", inspector, ...more }, null, 2)}\n`;
}

/** The module `name`, whose stage carries the guide of its folder, on sonnet, with `more` laid over its top. */
function moduleText(name = "m", more: object = {}): string {
  return `${JSON.stringify({ inspector: name, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["./guide.md"], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md", ...more }, null, 2)}\n`;
}

/** A source that holds the workflow `w` with a binary file of its folder, the module `m` it names with its guide, and a file outside both. */
function sharedSource(extra: Record<string, TreeFile | string | Buffer> = {}): Tree {
  return treeOf({ [W]: workflowW(), "agentory/workflows/w/logo.bin": Buffer.from([0, 255, 10]), [M]: moduleText(), "agentory/inspectors/m/guide.md": "# Guide of m\n", ...extra });
}

/** The text a copy's file holds of the source's file at `stated`. */
const copied = (text: string, stated = AT_C1): string => `${JSON.stringify({ ...(JSON.parse(text) as object), source: stated }, null, 2)}\n`;

describe("what a source lists", () => {
  it("names each workflow, then each module, by its file directly in its folder, and no owl-chain, no name outside the grammar and no file of a folder", () => {
    const tree = treeOf({ "agentory/workflows/b.json": "{}", "agentory/workflows/a.json": "{}", "agentory/workflows/owl-chain.json": "{}", "agentory/workflows/Bad.json": "{}", "agentory/workflows/a/inner.json": "{}", "agentory/inspectors/z.json": "{}", "agentory/inspectors/notes.md": "" });
    expect(namesIn(tree)).toEqual([
      { kind: "workflow", name: "a" },
      { kind: "workflow", name: "b" },
      { kind: "inspector", name: "z" },
    ]);
    expect(listingOf(new Map(), new Map(), AT_C1, BUNDLE)).toEqual([]);
  });

  it("lists a workflow with what the loaders read of its copy and the module it takes, and the module, each offered for adoption where the repository holds neither (rows 1 and 5)", () => {
    const [workflow, module] = listingOf(sharedSource(), new Map(), AT_C1, BUNDLE);
    expect(workflow).toMatchObject({ kind: "workflow", name: "w", file: W, refused: null, offer: "adopt", module: "m", read: { kind: "workflow", skeleton: "rounds-then-inspection", inspector: "m" } });
    expect(workflow?.read?.kind === "workflow" ? workflow.read.stages.find((stage) => stage.stage === "inspection") : undefined).toEqual({ stage: "inspection", role: "inspector", agent: "agents/inspector.md", model: "sonnet", documents: ["agentory/inspectors/m/guide.md"] });
    expect(workflow?.read?.kind === "workflow" ? workflow.read.stages.map((stage) => stage.stage) : []).toEqual(["frame", "build", "round", "fix-pass", "judgment", "inspection"]);
    expect(module).toEqual({ kind: "inspector", name: "m", file: M, refused: null, offer: "adopt", module: null, read: { kind: "inspector", checks: ["broad gate"], stage: { model: "sonnet", documents: ["agentory/inspectors/m/guide.md"] }, record: "templates/records/sdd-inspection.md" } });
    expect(listingOf(treeOf({ [W]: workflowW("owl-chain") }), new Map(), AT_C1, BUNDLE)[0]).toMatchObject({ offer: "adopt", module: null, read: { inspector: "owl-chain" } });
  });

  it("lists a file the loaders refuse as its copy would stand with their sentence, and offers no adoption (row 1)", () => {
    const listed = listingOf(treeOf({ [W]: workflowW("owl-chain", { skeleton: "other" }) }), new Map(), AT_C1, BUNDLE);
    expect(listed).toEqual([{ kind: "workflow", name: "w", file: W, read: null, refused: `The workflow file ${W} is refused at \`skeleton\`: it names "other", and the skeletons of this version are rounds-then-inspection and inspection-alone.`, offer: null, module: null }]);
    expect(listingOf(treeOf({ [M]: "not json" }), new Map(), AT_C1, BUNDLE)[0]?.refused).toMatch(/^The inspector module agentory\/inspectors\/m\.json holds no JSON: /u);
  });

  it("refuses a workflow whose module the source does not hold, naming the module's file (row 5)", () => {
    expect(listingOf(treeOf({ [W]: workflowW("gone") }), new Map(), AT_C1, BUNDLE)[0]).toMatchObject({ offer: null, module: "gone", refused: "The workflow `w` names the inspector module `gone`, and the source's commit holds no `agentory/inspectors/gone.json`, so the workflow is not adopted." });
  });

  it("refuses a name whose file of its folder is past the bound or no plain file, naming the path, and a workflow whose module is (row 6)", () => {
    const big = { mode: "100644", object: "b".repeat(40), bytes: REPOSITORY_FILE_BYTES + 1, content: null };
    const [workflow, module] = listingOf(sharedSource({ "agentory/inspectors/m/huge.md": big }), new Map(), AT_C1, BUNDLE);
    expect(module).toMatchObject({ offer: null, read: null, refused: `The source's commit holds \`agentory/inspectors/m/huge.md\` at ${String(REPOSITORY_FILE_BYTES + 1)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a repository, so the inspector module \`m\` is not adopted.` });
    expect(workflow).toMatchObject({ offer: null, refused: module?.refused });
    const linked = listingOf(sharedSource({ "agentory/workflows/w/link.md": { ...file("guide.md", "120000"), content: null } }), new Map(), AT_C1, BUNDLE)[0];
    expect(linked).toMatchObject({ offer: null, refused: "The source's commit holds `agentory/workflows/w/link.md` as no plain file, a link or a submodule among them, so the workflow `w` is not adopted." });
    expect(listingOf(treeOf({ "agentory/inspectors/s.json": moduleText("s"), "agentory/inspectors/s/sub": { mode: "160000", object: "c".repeat(40), bytes: 0, content: null } }), new Map(), AT_C1, BUNDLE)[0]?.refused).toBe("The source's commit holds `agentory/inspectors/s/sub` as no plain file, a link or a submodule among them, so the inspector module `s` is not adopted.");
  });

  it("refuses a name the repository holds other than as a copy of this source, naming the path, and offers the update of one it holds as a copy (row 1)", () => {
    const own = treeOf({ [M]: moduleText() });
    const [workflow, module] = listingOf(sharedSource(), own, AT_C1, BUNDLE);
    const says = `This repository's commit holds \`${M}\`, which is no copy of this source, so the inspector module \`m\` is not adopted over it. Rename or remove it in a commit, and read the source again.`;
    expect(module).toMatchObject({ offer: null, refused: says });
    expect(workflow).toMatchObject({ offer: null, refused: says, module: "m" });
    expect(listingOf(sharedSource(), treeOf({ "agentory/workflows/w/notes.md": "mine" }), AT_C1, BUNDLE)[0]?.refused).toBe("This repository's commit holds `agentory/workflows/w/notes.md`, which is no copy of this source, so the workflow `w` is not adopted over it. Rename or remove it in a commit, and read the source again.");
    const elsewhere = treeOf({ [M]: copied(moduleText(), { repository: "file:///elsewhere", commit: C1 }) });
    expect(listingOf(sharedSource(), elsewhere, AT_C1, BUNDLE)[1]?.refused).toBe(says);
    const copies = treeOf({ [W]: copied(workflowW(), AT_C1), [M]: copied(moduleText(), AT_C1) });
    expect(listingOf(sharedSource(), copies, AT_C2, BUNDLE).map((each) => each.offer)).toEqual(["update", "update"]);
  });

  it("refuses a name whose file or a path under its folder the checkout's commit holds as a link or a submodule, or whose folder or a folder above it it holds as no folder, naming the path, and plans no write through it", () => {
    const link = (to: string): TreeFile => ({ ...file(to, "120000"), content: null });
    const plainSays = (path: string, kind: string, name: string): string => `This repository's commit holds \`${path}\` as no plain file, a link or a submodule among them, so the ${kind} \`${name}\` is not adopted over it: a copy is written as plain files, and a write would follow a link to wherever it leads. Remove it in a commit, and read the source again.`;
    const folderSays = (path: string, kind: string, name: string): string => `This repository's commit holds \`${path}\` as no folder, a link among them, where the copy of the ${kind} \`${name}\` writes into a folder, so it is not adopted: a write would follow a link to wherever it leads. Remove it in a commit, and read the source again.`;
    // A copy of this source whose commit holds a link under its folder, as a teammate's commit may: its update is refused, the workflow that takes it with it too.
    const linkedGuide = treeOf({ [M]: copied(moduleText(), AT_C1), "agentory/inspectors/m/guide.md": link("/elsewhere/target.txt") });
    const [workflow, module] = listingOf(sharedSource(), linkedGuide, AT_C2, BUNDLE);
    expect(module).toMatchObject({ offer: null, refused: plainSays("agentory/inspectors/m/guide.md", "inspector module", "m") });
    expect(workflow).toMatchObject({ offer: null, refused: module?.refused });
    expect(planOf(sharedSource(), linkedGuide, "inspector", "m", AT_C2, BUNDLE)).toMatchObject({ files: [], offer: null, refused: module?.refused });
    // A link at the copy's file, at a folder under its folder, and a submodule under its folder.
    expect(listingOf(sharedSource(), treeOf({ [M]: link("elsewhere.json") }), AT_C1, BUNDLE)[1]?.refused).toBe(plainSays(M, "inspector module", "m"));
    expect(listingOf(sharedSource(), treeOf({ [M]: copied(moduleText(), AT_C1), "agentory/inspectors/m/docs": link("/elsewhere") }), AT_C2, BUNDLE)[1]?.refused).toBe(plainSays("agentory/inspectors/m/docs", "inspector module", "m"));
    expect(listingOf(sharedSource(), treeOf({ [W]: copied(workflowW(), AT_C1), "agentory/workflows/w/sub": { mode: "160000", object: "c".repeat(40), bytes: 0, content: null } }), AT_C2, BUNDLE)[0]?.refused).toBe(plainSays("agentory/workflows/w/sub", "workflow", "w"));
    // A link at the copy's folder, a plain file there, and a link at the folder of its kind above it.
    expect(planOf(sharedSource(), treeOf({ "agentory/inspectors/m": link("/elsewhere") }), "inspector", "m", AT_C1, BUNDLE)).toMatchObject({ files: [], refused: folderSays("agentory/inspectors/m", "inspector module", "m") });
    expect(listingOf(sharedSource(), treeOf({ "agentory/workflows/w": "a file\n" }), AT_C1, BUNDLE)[0]?.refused).toBe(folderSays("agentory/workflows/w", "workflow", "w"));
    const linkedKind = listingOf(sharedSource(), treeOf({ "agentory/inspectors": link("/elsewhere") }), AT_C1, BUNDLE);
    expect(linkedKind.map((each) => each.refused)).toEqual([folderSays("agentory/inspectors", "inspector module", "m"), folderSays("agentory/inspectors", "inspector module", "m")]);
  });
});

describe("the plan of an adoption and of an update", () => {
  it("writes the copy of a workflow and of its module as H4 states them: each file with source set to the address and the commit read, each file of the folders byte for byte and no other file, in git's order of their paths (rows 4 and 5)", () => {
    // A module whose name the copy's name opens is no file of the copy.
    const plan = planOf(sharedSource({ "agentory/inspectors/mm.json": moduleText("mm"), "agentory/workflows/w2.json": workflowW("owl-chain") }), new Map(), "workflow", "w", AT_C1, BUNDLE);
    expect(plan).toMatchObject({ refused: null, module: "m", offer: "adopt" });
    expect(plan.files.map(({ path, action, mode }) => ({ path, action, mode }))).toEqual([
      { path: M, action: "add", mode: "100644" },
      { path: "agentory/inspectors/m/guide.md", action: "add", mode: "100644" },
      { path: W, action: "add", mode: "100644" },
      { path: "agentory/workflows/w/logo.bin", action: "add", mode: "100644" },
    ]);
    const byPath = new Map(plan.files.map((each) => [each.path, each]));
    expect(byPath.get(W)?.after).toBe(copied(workflowW()));
    expect(byPath.get(M)?.content?.toString("utf8")).toBe(copied(moduleText()));
    expect(byPath.get("agentory/workflows/w/logo.bin")?.content).toEqual(Buffer.from([0, 255, 10]));
    expect(byPath.get(W)?.before).toBeNull();
    expect(subjectOf("adopt", "workflow", "w", "m", ADDRESS)).toBe(`chore: adopt the workflow w and its inspector module m from ${ADDRESS}`);
    expect(subjectOf("update", "inspector", "m", null, ADDRESS)).toBe(`chore: update the inspector module m from ${ADDRESS}`);
  });

  it("updates a copy to the source's newer commit: each file it changes with its text before and after, so the person's own edit shows as lines taken out, and each file of the copy's folder the source no longer holds removed (row 10)", () => {
    const copy = treeOf({ [M]: copied(moduleText(), AT_C1), "agentory/inspectors/m/guide.md": "# Guide of m\nmy own line\n", "agentory/inspectors/m/old.md": "gone\n", "agentory/inspectors/m/same.md": "kept\n" });
    const newer = treeOf({ [M]: moduleText(), "agentory/inspectors/m/guide.md": "# Guide of m, newer\n", "agentory/inspectors/m/same.md": "kept\n" });
    const plan = planOf(newer, copy, "inspector", "m", AT_C2, BUNDLE);
    expect(plan.offer).toBe("update");
    expect(plan.files.map(({ path, action, before, after }) => ({ path, action, before, after }))).toEqual([
      { path: M, action: "change", before: copied(moduleText(), AT_C1), after: copied(moduleText(), AT_C2) },
      { path: "agentory/inspectors/m/guide.md", action: "change", before: "# Guide of m\nmy own line\n", after: "# Guide of m, newer\n" },
      { path: "agentory/inspectors/m/old.md", action: "remove", before: "gone\n", after: null },
    ]);
    expect(planOf(newer, treeOf({ [M]: copied(moduleText(), AT_C2), "agentory/inspectors/m/guide.md": "# Guide of m, newer\n", "agentory/inspectors/m/same.md": "kept\n" }), "inspector", "m", AT_C2, BUNDLE).files).toEqual([]);
    const executable = planOf(treeOf({ [M]: moduleText(), "agentory/inspectors/m/guide.md": file("# Guide of m\n", "100755") }), treeOf({ [M]: copied(moduleText(), AT_C2), "agentory/inspectors/m/guide.md": "# Guide of m\n" }), "inspector", "m", AT_C2, BUNDLE);
    expect(executable.files.map(({ path, action, mode }) => ({ path, action, mode }))).toEqual([{ path: "agentory/inspectors/m/guide.md", action: "change", mode: "100755" }]);
  });

  it("writes nothing for a name the listing refuses or the source does not hold, with the sentence", () => {
    expect(planOf(sharedSource(), treeOf({ [M]: moduleText() }), "inspector", "m", AT_C1, BUNDLE)).toMatchObject({ files: [], offer: null, refused: expect.stringMatching(/^This repository's commit holds `agentory\/inspectors\/m\.json`, which is no copy of this source/u) as unknown });
    expect(planOf(sharedSource(), new Map(), "workflow", "x", AT_C1, BUNDLE)).toEqual({ files: [], refused: "The source's commit holds no workflow `x`.", module: null, offer: null });
  });

  it("stamps a plan so that another checkout commit, branch, source commit or file of the plan gives another stamp", () => {
    const { files } = planOf(sharedSource(), new Map(), "inspector", "m", AT_C1, BUNDLE);
    const stamp = stampOf(C1, "main", AT_C1, files);
    expect(stamp).toMatch(/^[0-9a-f]{64}$/u);
    expect(stampOf(C1, "main", AT_C1, files)).toBe(stamp);
    for (const other of [stampOf(C2, "main", AT_C1, files), stampOf(C1, "other", AT_C1, files), stampOf(C1, "main", AT_C2, files), stampOf(null, "main", AT_C1, files), stampOf(C1, "main", AT_C1, files.slice(1)), stampOf(C1, "main", AT_C1, files.map((each) => ({ ...each, content: Buffer.from("other") })))]) expect(other).not.toBe(stamp);
  });
});

describe("why a plan is blocked", () => {
  const PATHS = ["agentory/inspectors/m.json", "agentory/inspectors/m/guide.md"];
  /** What a plan reads, with each status asked noted in `read`; the checkout differs at `differing`. */
  const blockReads = (read: string[][], differing: string[] = []) => ({
    differing: (paths: readonly string[]) => {
      read.push([...paths]);
      return Promise.resolve(differing);
    },
  });

  it("is not blocked where the checkout holds each path as its commit does and a branch is checked out, once it asked git's status of the paths the plan writes", async () => {
    const read: string[][] = [];
    expect(await planBlocked(null, PATHS, "main", blockReads(read))).toBeNull();
    expect(read).toEqual([PATHS]);
  });

  it("is blocked by the listing's refusal, and a plan that writes no path by nothing, neither asking git's status", async () => {
    const read: string[][] = [];
    expect(await planBlocked("The source's commit holds no workflow `x`.", PATHS, null, blockReads(read, ["agentory/inspectors/m.json"]))).toBe("The source's commit holds no workflow `x`.");
    expect(await planBlocked(null, [], null, blockReads(read, ["agentory/inspectors/m.json"]))).toBeNull();
    expect(read).toEqual([]);
  });

  it("is blocked where the checkout differs from its commit at a path it writes, naming one, two and more paths, before it reads the branch", async () => {
    expect(await planBlocked(null, PATHS, null, blockReads([], ["agentory/inspectors/m/guide.md"]))).toBe("This checkout does not hold `agentory/inspectors/m/guide.md` as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.");
    expect(await planBlocked(null, PATHS, "main", blockReads([], ["a", "b"]))).toBe("This checkout does not hold `a` and `b` as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.");
    expect(await planBlocked(null, PATHS, "main", blockReads([], ["a", "b", "c"]))).toBe("This checkout does not hold `a`, `b` and `c` as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.");
  });

  it("is blocked where no branch is checked out and the checkout holds each path as its commit does", async () => {
    expect(await planBlocked(null, PATHS, null, blockReads([]))).toBe(NO_BRANCH_SAYS);
    expect(NO_BRANCH_SAYS).toBe("No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and read the plan again.");
  });
});

describe("the first part of a path the working tree holds as a link", () => {
  /** An `lstat` of the working tree given by what stands at each path, each asked path noted in `read`. */
  const lstatOf = (read: string[], standing: Record<string, "link" | "folder" | "file">) => (at: string): Lstated => {
    read.push(at);
    const held = standing[at];
    return held === undefined ? null : { link: held === "link", folder: held === "folder" };
  };
  const PATH = "agentory/inspectors/m/guide.md";

  it("names none where each folder above the path is a folder and the path is a plain file or stands nowhere, asking each part from the top down", () => {
    const read: string[] = [];
    expect(linkAbove(PATH, lstatOf(read, { agentory: "folder", "agentory/inspectors": "folder", "agentory/inspectors/m": "folder", [PATH]: "file" }))).toBeNull();
    expect(read).toEqual(["agentory", "agentory/inspectors", "agentory/inspectors/m", PATH]);
  });

  it("stops at the first part where nothing stands, since nothing stands under it", () => {
    const read: string[] = [];
    expect(linkAbove(PATH, lstatOf(read, { agentory: "folder" }))).toBeNull();
    expect(read).toEqual(["agentory", "agentory/inspectors"]);
  });

  it("names the first part that is a link, a folder above the path and the path itself alike, and asks no part under it", () => {
    const read: string[] = [];
    expect(linkAbove(PATH, lstatOf(read, { agentory: "folder", "agentory/inspectors": "folder", "agentory/inspectors/m": "link", [PATH]: "link" }))).toBe("agentory/inspectors/m");
    expect(read).toEqual(["agentory", "agentory/inspectors", "agentory/inspectors/m"]);
    expect(linkAbove(PATH, lstatOf([], { agentory: "folder", "agentory/inspectors": "folder", "agentory/inspectors/m": "folder", [PATH]: "link" }))).toBe(PATH);
  });

  it("names a part above the path that stands as no folder, and not the path itself standing as a file", () => {
    expect(linkAbove(PATH, lstatOf([], { agentory: "folder", "agentory/inspectors": "folder", "agentory/inspectors/m": "file" }))).toBe("agentory/inspectors/m");
    expect(linkAbove("top.md", lstatOf([], { "top.md": "file" }))).toBeNull();
  });

  it("says the part it names, which the commit would write through", () => {
    expect(linkSays("agentory/inspectors/m")).toBe("This checkout holds `agentory/inspectors/m` as a link, or as no folder where the commit writes under it, so the commit would write through it to wherever it leads. Remove it, or put it back as the commit has it, and read the plan again.");
  });
});

describe("a copy's state against its source", () => {
  const at = (files: Record<string, string>): Tree => treeOf(files);
  const copyTree = at({ [M]: moduleText(), "agentory/inspectors/m/guide.md": "one\n", "README.md": "a\n" });

  it("has no newer version where the source's HEAD differs from the copy's commit only outside the copy's file and folder, and one at the HEAD's commit where it differs inside them (H5, row 9)", () => {
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({ [M]: moduleText(), "agentory/inspectors/m/guide.md": "one\n", "README.md": "changed\n", "agentory/workflows/x.json": "{}" }), copyTree })).toEqual({ state: "current" });
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({ [M]: moduleText(), "agentory/inspectors/m/guide.md": "two\n" }), copyTree })).toEqual({ state: "newer", commit: C2 });
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({ [M]: moduleText(), "agentory/inspectors/m/guide.md": "one\n", "agentory/inspectors/m/added.md": "" }), copyTree })).toEqual({ state: "newer", commit: C2 });
    expect(differsAt(copyTree, treeOf({ [M]: file(moduleText(), "100755"), "agentory/inspectors/m/guide.md": "one\n" }), "inspector", "m")).toBe(true);
  });

  it("says the source's HEAD no longer holds the copy's file, the source no longer holds the copy's commit with the HEAD's commit where it holds the file, and the source could not be read (row 9)", () => {
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({ "README.md": "a\n" }), copyTree })).toEqual({ state: "gone-at-head", commit: C2 });
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({ [M]: moduleText() }), copyTree: null })).toEqual({ state: "commit-gone", commit: C2 });
    expect(copyStateOf("inspector", "m", { head: C2, headTree: at({}), copyTree: null })).toEqual({ state: "commit-gone", commit: null });
    expect(copyStateOf("workflow", "w", { unread: "the sentence" })).toEqual({ state: "unread", says: "the sentence" });
  });
});

describe("the repository's own files and copies", () => {
  it("lists each file that states no source as the repository's own with what the loaders read, one whose source does not read with the loaders' sentence, and each that states a source as a copy (row 11)", () => {
    const checkout = treeOf({ [W]: workflowW("owl-chain"), [M]: copied(moduleText(), AT_C1), "agentory/inspectors/m/guide.md": "# Guide\n", "agentory/inspectors/bad.json": `${JSON.stringify({ ...(JSON.parse(moduleText("bad")) as object), source: { repository: ADDRESS } })}\n` });
    const { own, copies } = holdingsOf(checkout, BUNDLE);
    expect(own).toEqual([
      { kind: "workflow", name: "w", file: W, read: expect.objectContaining({ kind: "workflow", inspector: "owl-chain" }) as unknown, refused: null },
      { kind: "inspector", name: "bad", file: "agentory/inspectors/bad.json", read: null, refused: "The inspector module agentory/inspectors/bad.json is refused at `source.commit`: it is missing." },
    ]);
    expect(copies).toEqual([{ kind: "inspector", name: "m", file: M, source: AT_C1 }]);
  });
});
