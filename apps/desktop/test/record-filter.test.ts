// layer: process
// What the git of a crafter's session stores of a record that names a folder
// of the person's machine (#2163, S43): each case commits with the system's
// `git` in a linked worktree, under the settings a launch gives a session
// (`src/daemon/session-commits.ts#recordFilterFor`), which start the program
// the build makes of `src/daemon/record-filter-main.ts`. The repository has a
// hook and attributes of its own. Which launch gives the settings is
// `claude-role-launch.test.ts`'s, what becomes of a commit that passed the
// filter by `session-folders.test.ts`'s, and the rule of a text
// `machine-paths.test.ts`'s.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type FilterPipes, filterRecords, storedRecord } from "../src/daemon/record-filter";
import { crafterGit, filterProgram } from "./record-filter-program";
import { git as plain, temporaryRepository } from "./repositories";
import { ownEnvironment } from "./with-environment";

const program = filterProgram();
const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const RECORD = "agentory/threads/1-greet/evidence/run.txt";

/** A repository with a linked worktree, whose `pre-commit` hook notes each commit, and a session's git in that worktree. `global` is the person's own git configuration in their home. */
async function session(options: { name?: string; attributes?: string; global?: string; before?: (on: { repo: string; home: string }) => void } = {}) {
  const made = temporaryRepository(options.name);
  cleanups.push(made.remove);
  const base = realpathSync(made.base);
  const repo = realpathSync(made.repo);
  const home = join(base, "ada.b");
  mkdirSync(home);
  const put = (at: string, text: string | Buffer): void => {
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  };
  if (options.global !== undefined) put(join(home, ".gitconfig"), options.global);
  if (options.attributes !== undefined) put(join(repo, ".gitattributes"), options.attributes);
  options.before?.({ repo, home });
  plain(repo, "add", "-A");
  plain(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: what stands before");
  const hook = join(repo, ".git", "hooks", "pre-commit");
  put(hook, `#!/bin/sh\necho ran >> '${join(base, "hook")}'\n`);
  chmodSync(hook, 0o755);
  const worktree = join(base, "work", "greet");
  plain(repo, "worktree", "add", "--quiet", "-b", "feat/greet", worktree);
  const roles = join(base, "run", "roles");
  const { folder, env: settings } = await crafterGit(roles, program, worktree, home);
  // The home's own configuration is the person's, which a session's git reads.
  const { GIT_CONFIG_GLOBAL: _suite, ...own } = ownEnvironment(home, { ...settings, GIT_AUTHOR_NAME: "a", GIT_AUTHOR_EMAIL: "a@owlery.invalid", GIT_COMMITTER_NAME: "a", GIT_COMMITTER_EMAIL: "a@owlery.invalid" });
  const env: Record<string, string> = own;
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: worktree, env, encoding: "utf8" });
  const write = (path: string, text: string | Buffer): void => put(join(worktree, path), text);
  return { base, repo, home, worktree, folder, roles, env, git, write, holds: (path: string, at = "HEAD") => plain(worktree, "show", `${at}:${path}`), hooks: () => (existsSync(join(base, "hook")) ? readFileSync(join(base, "hook"), "utf8").split("\n").length - 1 : 0) };
}
type On = Awaited<ReturnType<typeof session>>;
/** A text that names the worktree, the main checkout and the home. */
const ranIn = ({ worktree, repo, home }: On): string => `ran ${worktree}/src/greet.ts and ${repo}/a.ts with ${home}/.tool\n`;
const RAN = "ran src/greet.ts and a.ts with ~/.tool\n";

describe("a crafter's own commit of a record", () => {
  it.each<[string, (on: On) => void]>([
    ["git add", (on) => void (on.git("add", "-A"), on.git("commit", "--quiet", "-m", "docs: keep the run"))],
    ["git commit -a", (on) => void (on.git("add", "--intent-to-add", RECORD), on.git("commit", "--quiet", "-a", "-m", "docs: keep the run"))],
    ["a path", (on) => void (on.git("add", "--intent-to-add", RECORD), on.git("commit", "--quiet", "-m", "docs: keep the run", "--", RECORD))],
  ])("holds the rule's spelling by %s, runs the repository's hook, and leaves the file and the repository's settings as they were (S43)", async (_by, commits) => {
    const on = await session();
    const before = readFileSync(join(on.repo, ".git", "config"), "utf8");
    on.write(RECORD, ranIn(on));
    commits(on);
    expect([on.holds(RECORD), readFileSync(join(on.worktree, RECORD), "utf8"), on.hooks()]).toEqual([RAN, ranIn(on), 1]);
    // The session reads its own commit, and no change beside it, also once git has to read the file again.
    const later = new Date(Date.now() + 5000);
    utimesSync(join(on.worktree, RECORD), later, later);
    expect([on.git("status", "--porcelain"), on.git("rev-parse", "HEAD")]).toEqual(["", plain(on.worktree, "rev-parse", "HEAD")]);
    expect([readFileSync(join(on.repo, ".git", "config"), "utf8"), existsSync(join(on.repo, ".git", "info", "attributes"))]).toEqual([before, false]);
  });

  it("keeps each byte of a file outside the records root, of one that is no text and of one that names no folder (S43)", async () => {
    const on = await session();
    const bytes = Buffer.concat([Buffer.from(ranIn(on)), Buffer.from([0, 255, 254])]);
    const long = `${"a line of a long record\n".repeat(20_000)}`;
    for (const [path, text] of [["src/greet.ts", ranIn(on)], ["docs/agentory/run.txt", ranIn(on)], ["agentory/shot.png", bytes], ["agentory/long.md", long], ["agentory/empty.md", ""]] as const) on.write(path, text);
    on.git("add", "-A");
    on.git("commit", "--quiet", "-m", "feat: greet");
    expect([on.holds("src/greet.ts"), on.holds("docs/agentory/run.txt"), on.holds("agentory/long.md") === long, on.holds("agentory/empty.md")]).toEqual([ranIn(on), ranIn(on), true, ""]);
    expect(execFileSync("git", ["show", "HEAD:agentory/shot.png"], { cwd: on.worktree }).equals(bytes)).toBe(true);
  });

  it("holds a record of several packets by the rule, whole (S43)", async () => {
    const on = await session();
    on.write(RECORD, ranIn(on).repeat(3000));
    on.git("add", "-A");
    on.git("commit", "--quiet", "-m", "docs: keep the run");
    expect(on.holds(RECORD) === RAN.repeat(3000)).toBe(true);
  });

  it("lists no change of a record that the head holds with a folder in it and that the session did not touch, and respells the line it adds there (S43)", async () => {
    let old = "";
    const on = await session({ before: ({ repo, home }) => {
      old = `an earlier build ran in ${home}/log\n`;
      mkdirSync(join(repo, "agentory"));
      writeFileSync(join(repo, "agentory", "old.md"), old);
    } });
    const file = join(on.worktree, "agentory", "old.md");
    const later = new Date(Date.now() + 5000);
    utimesSync(file, later, later);
    expect(on.git("status", "--porcelain")).toBe("");
    writeFileSync(file, `${old}now ${on.home}/log\n`);
    on.git("commit", "--quiet", "-a", "-m", "docs: more");
    expect(on.holds("agentory/old.md")).toBe(`${old}now ~/log\n`);
  });

  it("follows the repository's own filter and the person's own attributes, which hold for the same files as before (S43, S44)", async () => {
    const on = await session({
      attributes: "agentory/theirs.md filter=upper\n",
      global: '[core]\n\tattributesFile = ~/own-attributes\n[filter "upper"]\n\tclean = tr a-z A-Z\n',
      before: ({ home }) => writeFileSync(join(home, "own-attributes"), "\uFEFF*.loud filter=upper\n"),
    });
    for (const path of ["agentory/theirs.md", "agentory/a.loud", "b.loud", RECORD]) on.write(path, ranIn(on));
    on.git("add", "-A");
    on.git("commit", "--quiet", "-m", "docs: keep the run");
    expect(["agentory/theirs.md", "agentory/a.loud", "b.loud", RECORD].map((path) => on.holds(path))).toEqual([ranIn(on).toUpperCase(), ranIn(on).toUpperCase(), ranIn(on).toUpperCase(), RAN]);
  });

  it("is the worktree's alone: git in the main checkout and in a repository the session makes stores a file as it is (S43)", async () => {
    const on = await session();
    const inner = join(on.worktree, "inner");
    mkdirSync(inner);
    execFileSync("git", ["init", "--quiet"], { cwd: inner, env: on.env });
    const stored = [on.repo, inner].map((cwd) => {
      mkdirSync(join(cwd, "agentory"), { recursive: true });
      writeFileSync(join(cwd, "agentory", "a.md"), ranIn(on));
      execFileSync("git", ["add", "agentory/a.md"], { cwd, env: on.env });
      return execFileSync("git", ["show", ":agentory/a.md"], { cwd, env: on.env, encoding: "utf8" });
    });
    expect(stored).toEqual([ranIn(on), ranIn(on)]);
  });

  it("holds in a folder whose name git reads as a pattern or a quote (S43)", async () => {
    const on = await session({ name: "it's [a] \"*\\ project" });
    on.write(RECORD, ranIn(on));
    on.git("add", "-A");
    expect(on.git("show", `:${RECORD}`)).toBe(RAN);
  });

  it("goes through with the file as it is, and says nothing of Owlery's program, where that program does not start", async () => {
    const on = await session();
    writeFileSync(join(on.folder, "record-filter.js"), "throw new Error('broken');\n");
    on.write(RECORD, ranIn(on));
    const added = spawnSync("git", ["add", "-A"], { cwd: on.worktree, env: on.env, encoding: "utf8" });
    on.git("commit", "--quiet", "-m", "docs: keep the run");
    expect([added.status, added.stderr.includes("broken"), on.holds(RECORD), on.hooks()]).toEqual([0, false, ranIn(on), 1]);
  });

  it("runs on the daemon's folders whatever a command of the session set, and reads of the run folder the launch's own folder alone (S43)", async () => {
    const on = await session();
    on.write(RECORD, `${ranIn(on)}${join(on.base, "run")}/x\n`);
    const profile = `(version 1)(allow default)(deny file-read* (subpath "${join(on.base, "run")}"))(allow file-read* (subpath "${on.folder}"))(deny file-write* (subpath "${on.folder}"))`;
    execFileSync("/usr/bin/sandbox-exec", ["-p", profile, "git", "add", "-A"], { cwd: on.worktree, env: { ...on.env, NODE_OPTIONS: "--no-such-option", OWLERY_RUN_DIR: "/elsewhere" } });
    expect(on.git("show", `:${RECORD}`)).toBe(`${RAN}$OWLERY_RUN_DIR/x\n`);
  });

  it("is given by one folder for the same program and attributes, and by another once the person's attributes change", async () => {
    const on = await session();
    const again = await crafterGit(on.roles, program, on.worktree, on.home);
    mkdirSync(join(on.home, ".config", "git"), { recursive: true });
    writeFileSync(join(on.home, ".config", "git", "attributes"), "*.x binary\n");
    const changed = await crafterGit(on.roles, program, on.worktree, on.home);
    expect([again.folder === on.folder, changed.folder === on.folder, readdirSync(join(on.roles, "records")).length]).toEqual([true, false, 2]);
    expect(readFileSync(join(changed.folder, "attributes"), "utf8")).toBe("/agentory/** filter=owlery-records\n*.x binary\n");
  });
});

describe("the filter's answers to git", () => {
  /** The filter over an input cut into the bytes git sends, and what it wrote. */
  const answers = (input: string, stores: (path: string, bytes: Buffer) => Buffer): string => {
    const bytes = Buffer.from(input);
    let at = 0;
    const written: Buffer[] = [];
    const pipes: FilterPipes = { read: (count) => (at + count > bytes.length ? null : bytes.subarray(at, (at += count))), write: (each) => void written.push(each) };
    filterRecords(pipes, stores);
    return Buffer.concat(written).toString("utf8");
  };
  const line = (text: string): string => `${(Buffer.byteLength(text) + 5).toString(16).padStart(4, "0")}${text}\n`;
  const OPENS = `${line("git-filter-client")}${line("version=2")}0000${line("capability=clean")}${line("capability=smudge")}0000`;
  const SAYS = `${line("git-filter-server")}${line("version=2")}0000${line("capability=clean")}0000`;
  const asks = (path: string, text: string): string => `${line("command=clean")}${line(`pathname=${path}`)}0000${line(text)}0000`;

  it("offers the store alone, refuses a file that throws and answers the next, and ends where the input does", () => {
    const stores = (path: string, bytes: Buffer): Buffer => {
      if (path === "b") throw new Error("unread");
      return bytes;
    };
    expect(answers(`${OPENS}${asks("a=1", "one")}${asks("b", "two")}${asks("c", "three")}0011`, stores)).toBe(`${SAYS}${line("status=success")}0000${line("one")}00000000${line("status=error")}0000${line("status=success")}0000${line("three")}00000000`);
    expect(answers("", stores)).toBe("");
  });

  it("asks what the index holds only of a text the rule changes", () => {
    let asked = 0;
    const stood = (): string | null => ((asked += 1), null);
    const rule = (text: string): string => text.replaceAll("/home", "~");
    const bytes = Buffer.from("a\n");
    expect([storedRecord(bytes, rule, stood) === bytes, asked, storedRecord(Buffer.from("/home\n"), rule, stood).toString(), asked]).toEqual([true, 0, "~\n", 1]);
  });
});
