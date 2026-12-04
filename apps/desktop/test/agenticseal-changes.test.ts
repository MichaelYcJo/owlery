// layer: process
// The list of what the role bundle's taken texts have not weighed of
// AgenticSeal, `scripts/agenticseal-changes.mjs` at the repository's top.
// The world is a repository that stands in for a clone of AgenticSeal, and a
// tree that stands in for Owlery's: the command copied to its `scripts/`, and
// a record at `apps/desktop/role-bundle/taken.json` beside it, which the
// command finds from its own place. The stand-in's history between the tags
// `v1.0.0` and `v1.2.0` holds a change, a rename, a child of the rename
// dated before it, a removal with no rename and one with a file added in its
// folder, a path removed that comes back, a commit that changes two paths of
// one text, a file added that no text records, and a merge that changes a
// text's path and adds a file in the merge alone, and a branch forked before
// a rename and a removal whose commits, dated after them, change the paths
// they left, the removed one after the main line put a file there again, and
// a removal the merge of that branch keeps, the main line changing the path
// after the merge. The
// main line also renames another file to a path a rename left, and adds
// another file at the path the text was renamed from, removes it, and renames
// the text back there. The tags `v1.3.0` and
// `v1.10.0` follow, each a commit further on.
// The stand-in's own configuration turns git's rename detection off, as a
// person's may, so the command's own detection is what follows a rename.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const COMMAND = ownPath("scripts/agenticseal-changes.mjs", __filename);
const RECORD = "apps/desktop/role-bundle/taken.json";
const USAGE = "The command takes --repo <a clone of AgenticSeal> and --to <release>, each once.";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Writes `text` at `path` of `folder`, making its folders. */
function write(folder: string, path: string, text: string): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

/** Stages every change and commits it at noon of day `day` of January 2026, as author and committer, giving the commit's abbreviated hash. */
function commitOn(repo: string, day: number, subject: string, extra: string[] = []): string {
  git(repo, "add", "--all");
  const date = `2026-01-${String(day).padStart(2, "0")}T12:00:00+0000`;
  execFileSync("git", ["commit", "--quiet", ...extra, "-m", subject], { cwd: repo, stdio: "pipe", env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  return git(repo, "log", "-1", "--format=%h").trim();
}

/** Lines of text, as many as `count`, each naming `what`: a file git cannot take for another's rename. */
function body(what: string, count = 6): string {
  return Array.from({ length: count }, (_, index) => `${what}, line ${index + 1}\n`).join("");
}

/** The record the cases start from, its texts out of the order of their paths. */
const TAKEN = {
  taken: {
    "templates/t.md": { from: ["templates/t.md"], release: "1.2.0" },
    "agents/a.md": { from: ["agents/a.md"], release: "1.0.0" },
    "agents/beside.md": { from: ["agents/side.md"], release: "1.0.0" },
    "agents/renamed.md": { from: ["agents/old.md"], release: "1.0.0" },
    "docs/forms/kept.md": { from: ["docs/forms/gone.md"], release: "1.0.0" },
    "skills/dropped.md": { from: ["skills/dropped.md"], release: "1.0.0" },
    "skills/kept.md": { from: ["skills/kept.md"], release: "1.0.0" },
    "skills/two/SKILL.md": { from: ["skills/two/SKILL.md", "skills/two/extra.md"], release: "1.0.0" },
    "templates/later.md": { from: ["templates/later.md"], release: "1.3.0" },
  },
  own: ["agents/own.md"],
};

function built() {
  const made = temporaryRepository("agenticseal");
  const { base, repo } = made;
  for (const path of ["agents/a.md", "agents/old.md", "agents/side.md", "docs/forms/gone.md", "skills/dropped.md", "skills/kept.md", "skills/two/SKILL.md", "skills/two/extra.md", "templates/t.md", "lib/rule.md", "lib/other.md"]) write(repo, path, body(path));
  commitOn(repo, 1, "the base");
  git(repo, "tag", "v1.0.0");
  // A branch forked before the rename and the removal below, whose commits change the paths they left.
  git(repo, "branch", "parallel");
  write(repo, "agents/a.md", body("agents/a.md, changed"));
  const changed = commitOn(repo, 2, "a changes");
  write(repo, "README.md", "a change no text records\n");
  commitOn(repo, 3, "the readme changes");
  git(repo, "mv", "agents/old.md", "agents/new.md");
  git(repo, "mv", "agents/side.md", "agents/beside.md");
  const moved = commitOn(repo, 4, "old becomes new");
  // A child of the rename whose date is older than the rename's, on a branch the main line merges.
  git(repo, "checkout", "--quiet", "-b", "skewed");
  write(repo, "agents/new.md", body("agents/new.md, changed"));
  const after = commitOn(repo, 3, "new changes");
  git(repo, "checkout", "--quiet", "main");
  mergeOn(repo, 5, "skewed");
  git(repo, "rm", "--quiet", "docs/forms/gone.md", "skills/dropped.md", "skills/kept.md");
  write(repo, "docs/forms/came.md", body("the form that came", 9));
  write(repo, "docs/elsewhere/x.md", body("a file in another folder", 9));
  // Another file at the path the rename above left.
  write(repo, "agents/old.md", body("another file at agents/old.md"));
  const removed = commitOn(repo, 6, "gone goes");
  write(repo, "skills/two/SKILL.md", body("skills/two/SKILL.md, changed"));
  write(repo, "skills/two/extra.md", body("skills/two/extra.md, changed"));
  git(repo, "rm", "--quiet", "agents/old.md");
  // Another file renamed to the path the rename of agents/side.md left.
  git(repo, "mv", "lib/other.md", "agents/side.md");
  const two = commitOn(repo, 7, "two paths change");
  write(repo, "skills/split/SKILL.md", body("a rule split out"));
  // A path a text stood at until its removal comes back.
  write(repo, "docs/forms/gone.md", body("a form of the old name"));
  const split = commitOn(repo, 8, "a rule splits out");
  // The parallel branch changes the path the rename left and the two the removal left, dated after each, and merges with the conflict of skills/dropped.md resolved as a removal.
  git(repo, "checkout", "--quiet", "parallel");
  write(repo, "agents/side.md", `${body("agents/side.md")}a rule fixed beside the rename\n`);
  const beside = commitOn(repo, 5, "side changes beside its rename");
  write(repo, "skills/dropped.md", `${body("skills/dropped.md")}a rule fixed beside the removal\n`);
  write(repo, "skills/kept.md", `${body("skills/kept.md")}a rule fixed beside the removal the merge undoes\n`);
  const besideRemoval = commitOn(repo, 7, "dropped changes beside its removal");
  write(repo, "docs/forms/gone.md", `${body("docs/forms/gone.md")}a rule fixed after the name came back\n`);
  const besideReturn = commitOn(repo, 9, "gone changes beside its return");
  git(repo, "checkout", "--quiet", "main");
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "parallel"], { cwd: repo, stdio: "pipe" });
  } catch {
    // The conflict of a change to a file the main line removed.
  }
  git(repo, "rm", "--quiet", "skills/dropped.md");
  // The merge keeps the branch's skills/kept.md, a path the main line removed.
  git(repo, "add", "skills/kept.md");
  // The main line's files stand at the paths that came back, and not the branch's.
  git(repo, "checkout", "--quiet", "--ours", "--", "docs/forms/gone.md", "agents/side.md");
  commitOn(repo, 8, "parallel merges");
  // The text renamed back to the path it left.
  git(repo, "mv", "agents/new.md", "agents/old.md");
  const back = commitOn(repo, 9, "new goes back to old");
  git(repo, "checkout", "--quiet", "-b", "side");
  write(repo, "README.md", "a change on a side branch\n");
  // A file that stood outside the four folders moves into one.
  git(repo, "mv", "lib/rule.md", "skills/moved.md");
  const side = commitOn(repo, 9, "the side branch");
  git(repo, "checkout", "--quiet", "main");
  // A file a text is recorded from, which the earliest release did not hold.
  write(repo, "templates/later.md", body("templates/later.md"));
  write(repo, "docs/forms/gone.md", body("a form of the old name, changed"));
  write(repo, "agents/side.md", body("lib/other.md, changed"));
  write(repo, "agents/old.md", body("agents/old.md, changed back"));
  write(repo, "skills/kept.md", body("skills/kept.md, changed after the merge kept it"));
  const later = commitOn(repo, 10, "a later template");
  execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "side"], { cwd: repo, stdio: "pipe" });
  write(repo, "agents/a.md", body("agents/a.md, changed in the merge"));
  write(repo, "skills/merged/SKILL.md", body("a file the merge alone adds"));
  commitOn(repo, 11, "the merge");
  git(repo, "tag", "v1.2.0");
  write(repo, "templates/later.md", body("templates/later.md, changed"));
  commitOn(repo, 12, "the later template changes");
  git(repo, "tag", "v1.3.0");
  write(repo, "templates/later.md", body("templates/later.md, changed again"));
  const tenth = commitOn(repo, 13, "the later template changes again");
  git(repo, "tag", "v1.10.0");
  git(repo, "config", "diff.renames", "false");
  const top = join(base, "owlery");
  mkdirSync(join(top, "scripts"), { recursive: true });
  copyFileSync(COMMAND, join(top, "scripts", "agenticseal-changes.mjs"));
  write(top, RECORD, `${JSON.stringify(TAKEN, null, 2)}\n`);
  return { base, repo, top, hashes: { changed, moved, after, beside, besideRemoval, besideReturn, removed, two, split, back, side, later, tenth } };
}

/** Merges `branch` into the branch checked out with a merge commit of its own, at noon of day `day` of January 2026. */
function mergeOn(repo: string, day: number, branch: string): void {
  const date = `2026-01-${String(day).padStart(2, "0")}T12:00:00+0000`;
  execFileSync("git", ["merge", "--quiet", "--no-ff", "-m", `${branch} merges`, branch], { cwd: repo, stdio: "pipe", env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
}

const stand = world(built);

type Ran = { status: number | null; stdout: string; stderr: string };

/** Runs the copy of the command in `top` with `args`, in the folder `cwd` and with the variables of `env` beside the case's, as `node scripts/agenticseal-changes.mjs` runs. */
function changes(top: string, args: string[], cwd: string, env: Record<string, string> = {}): Ran {
  const ran = spawnSync(process.execPath, [join(top, "scripts", "agenticseal-changes.mjs"), ...args], { cwd, encoding: "utf8", env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", ...env } });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

/** The same run as `changes`, started without waiting, so two can run at once. */
function changesStarted(top: string, args: string[], cwd: string): Promise<Ran> {
  return new Promise((done, failed) => {
    const child = spawn(process.execPath, [join(top, "scripts", "agenticseal-changes.mjs"), ...args], { cwd, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString("utf8")));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString("utf8")));
    child.on("error", failed);
    child.on("close", (status) => done({ status, stdout, stderr }));
  });
}

/** Every entry under `folder`, `.git` among them, with its size and the time it last changed. */
function snapshot(folder: string): Record<string, string> {
  const seen: Record<string, string> = {};
  for (const name of readdirSync(folder, { recursive: true }) as string[]) {
    const stat = statSync(join(folder, name));
    seen[name] = `${stat.size} ${stat.mtimeMs}`;
  }
  return seen;
}

/** The list the command prints for the stand-in up to 1.2.0. */
function listUpTo120(hashes: ReturnType<typeof built>["hashes"]): string {
  return [
    "# The AgenticSeal changes up to 1.2.0 that the role bundle's taken texts have not weighed",
    "",
    "## agents/a.md",
    "",
    "Weighed up to 1.0.0, from `agents/a.md`.",
    "",
    `- \`${hashes.changed}\` 2026-01-02, \`agents/a.md\` changed: a changes`,
    "",
    "## agents/beside.md",
    "",
    "Weighed up to 1.0.0, from `agents/side.md`.",
    "",
    `- \`${hashes.moved}\` 2026-01-04, \`agents/side.md\` renamed to \`agents/beside.md\`: old becomes new`,
    // A commit of a branch forked before the rename, changing the path the rename left, follows it, and the main line's change of the file renamed to that path is not listed.
    `- \`${hashes.beside}\` 2026-01-05, \`agents/side.md\` changed: side changes beside its rename`,
    "",
    "## agents/renamed.md",
    "",
    "Weighed up to 1.0.0, from `agents/old.md`.",
    "",
    `- \`${hashes.moved}\` 2026-01-04, \`agents/old.md\` renamed to \`agents/new.md\`: old becomes new`,
    // The rename's child, whose date is older, follows it.
    `- \`${hashes.after}\` 2026-01-03, \`agents/new.md\` changed: new changes`,
    // The other file added at the path the rename left, and its removal, are not listed, and the text renamed back there is followed again.
    `- \`${hashes.back}\` 2026-01-09, \`agents/new.md\` renamed to \`agents/old.md\`: new goes back to old`,
    `- \`${hashes.later}\` 2026-01-10, \`agents/old.md\` changed: a later template`,
    "",
    "## docs/forms/kept.md",
    "",
    "Weighed up to 1.0.0, from `docs/forms/gone.md`.",
    "",
    // Another file comes back at the path and changes after its removal, and the walk follows it no further. A commit of a branch forked before the removal, changing the removed path, is listed, though its date follows the other file's add.
    `- \`${hashes.removed}\` 2026-01-06, \`docs/forms/gone.md\` removed, with \`docs/forms/came.md\` added in its folder: gone goes`,
    `- \`${hashes.besideReturn}\` 2026-01-09, \`docs/forms/gone.md\` changed: gone changes beside its return`,
    "",
    "## skills/dropped.md",
    "",
    "Weighed up to 1.0.0, from `skills/dropped.md`.",
    "",
    `- \`${hashes.removed}\` 2026-01-06, \`skills/dropped.md\` removed, with no file added in its folder: gone goes`,
    // A commit of a branch forked before the removal, changing the removed path, follows it.
    `- \`${hashes.besideRemoval}\` 2026-01-07, \`skills/dropped.md\` changed: dropped changes beside its removal`,
    "",
    "## skills/kept.md",
    "",
    "Weighed up to 1.0.0, from `skills/kept.md`.",
    "",
    `- \`${hashes.removed}\` 2026-01-06, \`skills/kept.md\` removed, with no file added in its folder: gone goes`,
    `- \`${hashes.besideRemoval}\` 2026-01-07, \`skills/kept.md\` changed: dropped changes beside its removal`,
    // A removed path that a merge keeps, changed later on the main line, is a change of the text (S7).
    `- \`${hashes.later}\` 2026-01-10, \`skills/kept.md\` changed: a later template`,
    "",
    "## skills/two/SKILL.md",
    "",
    "Weighed up to 1.0.0, from `skills/two/SKILL.md` and `skills/two/extra.md`.",
    "",
    `- \`${hashes.two}\` 2026-01-07, \`skills/two/SKILL.md\` changed, \`skills/two/extra.md\` changed: two paths change`,
    "",
    "## templates/later.md",
    "",
    "Weighed up to 1.3.0, from `templates/later.md`.",
    "",
    "Nothing to weigh up to 1.2.0.",
    "",
    "## templates/t.md",
    "",
    "Weighed up to 1.2.0, from `templates/t.md`.",
    "",
    "Nothing to weigh up to 1.2.0.",
    "",
    "## Files AgenticSeal added that no taken text records",
    "",
    "Each file under `agents/`, `skills/`, `docs/` and `templates/` at 1.2.0 that 1.0.0 did not hold, which no text's `from` names and no rename of a text's path reaches, with the oldest commit that added it.",
    "",
    `- \`docs/elsewhere/x.md\`, added at \`${hashes.removed}\` 2026-01-06: gone goes`,
    `- \`docs/forms/came.md\`, added at \`${hashes.removed}\` 2026-01-06: gone goes`,
    "- `skills/merged/SKILL.md`, which no commit of the range that is no merge added",
    `- \`skills/moved.md\`, added at \`${hashes.side}\` 2026-01-09: the side branch`,
    `- \`skills/split/SKILL.md\`, added at \`${hashes.split}\` 2026-01-08: a rule splits out`,
    "",
  ].join("\n");
}

describe("the list of the changes the taken texts have not weighed", () => {
  it("lists for each taken text, in the order of the bundle paths, each commit that is no merge and changed its paths, a parent before its child, follows a rename where the clone's configuration detects none, names a removal with what its commit added in the folder, lists a change of a path a rename or a removal left where the commit descends from no other file put there since, lists a commit of two paths once, and names the added files no text records (S5, S6, S7, S8, S9 and S15)", async () => {
    const copy = await stand.copy(cleanups);
    // From a folder other than the tree's top, with --repo given from that folder.
    expect(changes(copy.top, ["--repo", "agenticseal", "--to", "1.2.0"], copy.base)).toEqual({ status: 0, stdout: listUpTo120(copy.hashes), stderr: "" });
  });

  it("says each text has nothing to weigh and no added file stands where --to is no later than every recorded release, or earlier than each (S8 and S15)", async () => {
    const copy = await stand.copy(cleanups);
    const ran = changes(copy.top, ["--repo", copy.repo, "--to", "1.0.0"], copy.top);
    expect([ran.status, ran.stderr]).toEqual([0, ""]);
    const sections = ran.stdout.split("\n## ").slice(1);
    expect(sections).toHaveLength(10);
    // A split at each heading's line end leaves each section ending at its last line's.
    for (const section of sections.slice(0, 9)) expect(section, section).toMatch(/\n\nNothing to weigh up to 1\.0\.0\.\n$/u);
    expect(sections[9]).toMatch(/^Files AgenticSeal added that no taken text records\n\n[^\n]+\n\nNone stands\.\n$/u);
    // A --to before the earliest recorded release names no file that release lacks and --to holds.
    write(copy.top, RECORD, JSON.stringify({ taken: { "agents/a.md": { from: ["agents/a.md"], release: "1.2.0" } }, own: [] }));
    const before = changes(copy.top, ["--repo", copy.repo, "--to", "1.0.0"], copy.top);
    expect([before.status, before.stderr]).toEqual([0, ""]);
    expect(before.stdout).toMatch(/\n\nNothing to weigh up to 1\.0\.0\.\n\n## Files AgenticSeal added that no taken text records\n\n[^\n]+\n\nNone stands\.\n$/u);
  });

  it("reads --to v1.2.0 as --to 1.2.0 (S11)", async () => {
    const copy = await stand.copy(cleanups);
    expect(changes(copy.top, ["--to", "v1.2.0", "--repo", copy.repo], copy.base)).toEqual({ status: 0, stdout: listUpTo120(copy.hashes), stderr: "" });
  });

  it("reads each number of a release as a number, so 1.3.0 comes before 1.10.0, and says a text whose range changed none of its paths has nothing to weigh (S5 and S8)", async () => {
    const copy = await stand.copy(cleanups);
    const ran = changes(copy.top, ["--repo", copy.repo, "--to", "1.10.0"], copy.base);
    expect([ran.status, ran.stderr]).toEqual([0, ""]);
    expect(ran.stdout).toContain(`## templates/later.md\n\nWeighed up to 1.3.0, from \`templates/later.md\`.\n\n- \`${copy.hashes.tenth}\` 2026-01-13, \`templates/later.md\` changed: the later template changes again\n\n`);
    // templates/t.md stands at 1.2.0, before 1.10.0, and no commit after v1.2.0 changes it.
    expect(ran.stdout).toContain("## templates/t.md\n\nWeighed up to 1.2.0, from `templates/t.md`.\n\nNothing to weigh up to 1.10.0.\n");
  });

  it("writes nothing in the clone or the tree, so two runs at once print the same list and leave both as they stood (S12)", async () => {
    const copy = await stand.copy(cleanups);
    const refs = git(copy.repo, "for-each-ref");
    const before = { clone: snapshot(copy.repo), tree: snapshot(copy.top) };
    const runs = await Promise.all([0, 1].map(() => changesStarted(copy.top, ["--repo", copy.repo, "--to", "1.2.0"], copy.base)));
    for (const ran of runs) expect(ran).toEqual({ status: 0, stdout: listUpTo120(copy.hashes), stderr: "" });
    expect({ clone: snapshot(copy.repo), tree: snapshot(copy.top) }).toEqual(before);
    expect(git(copy.repo, "for-each-ref")).toBe(refs);
    expect(git(copy.repo, "status", "--porcelain")).toBe("");
  });
});

describe("the command's refusals", () => {
  /** The refusal the command gives for `args`, which prints no list and exits 1. */
  function refusal(top: string, args: string[], cwd: string, env: Record<string, string> = {}): string {
    const ran = changes(top, args, cwd, env);
    expect([ran.status, ran.stdout], args.join(" ")).toEqual([1, ""]);
    return ran.stderr;
  }

  it("names each missing, unknown, repeated or empty argument and a --to of no release's form (S10)", async () => {
    const copy = await stand.copy(cleanups);
    const on = (args: string[]): string => refusal(copy.top, args, copy.base);
    expect(on([])).toBe(`--repo is missing. ${USAGE}\n--to is missing. ${USAGE}\n`);
    expect(on(["--repo", copy.repo, "--to", "1.2.0", "--all"])).toBe(`--all is no argument of the command. ${USAGE}\n`);
    expect(on(["--repo", copy.repo, "--to"])).toBe(`--to has no value. ${USAGE}\n`);
    expect(on(["--repo", "--to", "1.2.0"])).toBe(`--repo has no value. ${USAGE}\n`);
    expect(on(["--repo", copy.repo, "--repo", copy.repo, "--to", "1.2.0"])).toBe(`--repo is given twice. ${USAGE}\n`);
    expect(on(["--repo", copy.repo, "--to", "1.2"])).toBe("--to 1.2 is no release of the form X.Y.Z or vX.Y.Z.\n");
  });

  it("names a --repo that is no folder or no git repository, git that does not start, and a call of git that fails (S10)", async () => {
    const copy = await stand.copy(cleanups);
    const empty = join(copy.base, "empty");
    mkdirSync(empty);
    expect(refusal(copy.top, ["--repo", empty, "--to", "1.2.0"], copy.base)).toMatch(new RegExp(`^--repo ${empty} is no git repository: fatal: not a git repository[^\\n]*\\n$`, "u"));
    const none = join(copy.base, "none");
    expect(refusal(copy.top, ["--repo", none, "--to", "1.2.0"], copy.base)).toBe(`--repo ${none} is no folder.\n`);
    expect(refusal(copy.top, ["--repo", copy.repo, "--to", "1.2.0"], copy.base, { PATH: "" })).toBe("git rev-parse --git-dir could not start: spawnSync git ENOENT\n");
    // The removal's commit is read for a rename, which reads the blob of the file it added.
    const blob = git(copy.repo, "rev-parse", "v1.2.0:docs/forms/came.md").trim();
    rmSync(join(copy.repo, ".git", "objects", blob.slice(0, 2), blob.slice(2)));
    expect(refusal(copy.top, ["--repo", copy.repo, "--to", "1.2.0"], copy.base)).toMatch(/^git log -z --reverse --date-order --no-merges -M --name-status --format=%x01%H%x00%h%x00%cs%x00%s refs\/tags\/v1\.0\.0\.\.refs\/tags\/v1\.2\.0 exited \d+: [^\n]+\n$/u);
  });

  it("names each missing tag, of --to and of a recorded release, and each recorded path its release's tag does not hold, one line each (S10)", async () => {
    const copy = await stand.copy(cleanups);
    expect(refusal(copy.top, ["--repo", copy.repo, "--to", "9.9.9"], copy.base)).toBe("The clone holds no tag v9.9.9, the release --to names.\n");
    // The text first by its path records the later of the two missing releases, which a comparison of text would put first, and the lines follow the releases by their numbers.
    write(copy.top, RECORD, JSON.stringify({ ...TAKEN, taken: { ...TAKEN.taken, "agents/a.md": { from: ["agents/a.md"], release: "1.0.10" }, "agents/renamed.md": { from: ["agents/old.md"], release: "1.0.5" }, "docs/forms/kept.md": { from: ["docs/forms/gone.md"], release: "1.0.5" }, "templates/t.md": { from: ["templates/t.md", "templates/nope.md"], release: "1.2.0" } } }));
    expect(refusal(copy.top, ["--repo", copy.repo, "--to", "9.9.9"], copy.base)).toBe(
      [
        "The clone holds no tag v9.9.9, the release --to names.",
        `The clone holds no tag v1.0.5, the release ${RECORD} records for \`agents/renamed.md\` and \`docs/forms/kept.md\`.`,
        `The clone holds no tag v1.0.10, the release ${RECORD} records for \`agents/a.md\`.`,
        `${RECORD} takes templates/t.md from \`templates/nope.md\`, which the tag v1.2.0 does not hold.`,
        "",
      ].join("\n"),
    );
  });

  it("names a record it cannot read, one with no object taken, and each entry with no from or no release of the form X.Y.Z (S10)", async () => {
    const copy = await stand.copy(cleanups);
    const record = join(copy.top, RECORD);
    const on = (): string => refusal(copy.top, ["--repo", copy.repo, "--to", "1.2.0"], copy.base);
    rmSync(record);
    expect(on()).toMatch(new RegExp(`^${RECORD} could not be read: ENOENT: [^\\n]+\\n$`, "u"));
    write(copy.top, RECORD, "{ not json");
    expect(on()).toMatch(new RegExp(`^${RECORD} could not be read: [^\\n]*JSON[^\\n]*\\n$`, "u"));
    write(copy.top, RECORD, JSON.stringify({ own: [] }));
    expect(on()).toBe(`${RECORD} holds no object taken.\n`);
    write(copy.top, RECORD, JSON.stringify({ taken: { "agents/a.md": { from: [], release: "1.0.0" }, "agents/b.md": { from: ["agents/a.md"], release: "v1.0.0" }, "agents/c.md": { from: [""], release: "1.0.0" }, "agents/d.md": { from: ["agents/a.md"] } }, own: [] }));
    expect(on()).toBe([`${RECORD}: agents/a.md has no from of AgenticSeal paths.`, `${RECORD}: agents/b.md has no release of the form X.Y.Z.`, `${RECORD}: agents/c.md has no from of AgenticSeal paths.`, `${RECORD}: agents/d.md has no release of the form X.Y.Z.`, ""].join("\n"));
  });
});
