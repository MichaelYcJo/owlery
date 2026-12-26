// layer: process
// The files of a worktree that another program runs without being asked to run
// the repository's code (`src/daemon/run-files.ts`, #469): which paths are of
// the class, which of them a file tool's call names, what differs between a
// read before a stage and one after it, the decision that names it, the read
// the daemon keeps meanwhile (`src/daemon/run-files-kept.ts`), and the names in
// both editions of `docs/architecture.md`. The
// stage that takes the two reads is `chain-run-files.test.ts`'s, and the
// grant's rule, whose readings of a path the call's names share, is
// `role-grants.test.ts`'s. Each case that reads a worktree runs git in a
// temporary repository.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RUN_GROUNDS, RUN_HEAVY, RUN_NAMES, type RunEdit, isRunFile, readRunFiles, runFileEdits, runFilesDecision, runFilesOfCall, withRunFiles } from "../src/daemon/run-files";
import { dropRunFiles, keepRunFiles, keptRunFiles } from "../src/daemon/run-files-kept";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  vi.unstubAllEnvs();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder, its folders made first. */
function writes(folder: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
}

/** Writes a repository's index by hand, with the one path, which git itself would refuse to put there where it holds a part `..`. */
function indexes(repo: string, path: string): void {
  const name = Buffer.from(path);
  const head = Buffer.alloc(12);
  head.write("DIRC");
  head.writeUInt32BE(2, 4);
  head.writeUInt32BE(1, 8);
  const entry = Buffer.alloc(Math.ceil((62 + name.length + 1) / 8) * 8);
  entry.writeUInt32BE(0o100644, 24);
  Buffer.from("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391", "hex").copy(entry, 40);
  entry.writeUInt16BE(name.length, 60);
  name.copy(entry, 62);
  const body = Buffer.concat([head, entry]);
  writeFileSync(join(repo, ".git", "index"), Buffer.concat([body, createHash("sha1").update(body).digest()]));
}

/** Commits everything the folder holds. */
function commits(folder: string, message = "keep the files"): void {
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", message);
}

/** What the module names of a stage that does `stage` in a repository that held `stood`, each file committed, after `before` changed it with no commit. */
async function staged(stood: Record<string, string>, before: (repo: string) => void, stage: (repo: string) => void): Promise<RunEdit[]> {
  const { repo } = repository();
  writes(repo, stood);
  commits(repo);
  before(repo);
  const read = await readRunFiles(repo);
  stage(repo);
  return runFileEdits(repo, read, await readRunFiles(repo, read.files.keys()));
}

const nothing = (): void => {};
const short = (edits: readonly RunEdit[]): string[] => edits.map(({ path, is, carried }) => `${path} ${is} ${carried}`);

describe("which paths are of the class (#469, H1)", () => {
  it("takes a path one of whose parts is a name of the class, a folder's or a file's, at the top or nested, in any letter case and with a code point that draws nothing in it, and no other (N3, N4)", () => {
    expect(RUN_NAMES.filter((name) => !isRunFile(name) || !isRunFile(`packages/x/${name}/file`))).toEqual([]);
    expect([".VSCODE/tasks.json", ".Mcp.JSON", ".vs‌code/tasks.json", ".bſHrc".replace("ſ", "aſ")].filter((path) => !isRunFile(path))).toEqual([]);
    expect(["package.json", ".husky/pre-commit", ".github/workflows/check.yml", "CLAUDE.md", ".envrc", "src/.vscode.ts", "vscode/tasks.json", ".claude.json"].filter(isRunFile)).toEqual([]);
  });
});

/** The names Owlery 0.20.0 looked for, as its `run-files.ts` states them. */
const OF_0_20_0 = [".claude", ".mcp.json", ".vscode", ".cursor", ".zed", ".idea", ".worktreesetup", ".bashrc", ".bash_profile", ".bash_login", ".profile", ".zshrc", ".zprofile", ".zshenv", ".zlogin"];

describe("the reads kept for a stage the daemon's end may cut (#469, M8; #2031, H1)", () => {
  const of = { id: 7, createdAt: 5, worktree: "/w" };
  const files = { names: [...RUN_NAMES], head: "a".repeat(40), merging: null, files: new Map([[".mcp.json", { is: "x", at: [".mcp.json", "tools/servers.json"] }]]), staged: new Map([[".zshrc", "b".repeat(40)]]) };
  const env = { head: "a".repeat(40), hashes: new Map([["api/.env", "c".repeat(64)]]) };

  it("gives back the reads as they were kept until they are let go, one git could not give left out, to that work item alone, and keeps nothing where both failed", () => {
    const { base } = repository();
    for (const read of [{ files, env }, { files, env: null }, { files: null, env, stood: [] }, { files: null, env, stood: [1, 4] }, { files: null, env }]) {
      keepRunFiles(base, of, read);
      expect(keptRunFiles(base, of)).toEqual({ is: "read", ...read, ended: null });
    }
    // An earlier build reads a file with none of its own fields as none.
    expect(Object.keys(JSON.parse(readFileSync(join(base, "run-files", "7.json"), "utf8")) as object)).toEqual(["form", "createdAt", "worktree", "env"]);
    expect([{ ...of, id: 8 }, { ...of, createdAt: 6 }, { ...of, worktree: "/x" }].map((other) => keptRunFiles(base, other).is)).toEqual(["none", "none", "none"]);
    dropRunFiles(base, 7);
    expect([keptRunFiles(base, of), keptRunFiles(undefined, of)]).toEqual([{ is: "none" }, { is: "none" }]);
    keepRunFiles(base, of, { files: null, env: null });
    expect(keptRunFiles(base, of)).toEqual({ is: "none" });
  });

  it("reads a file an earlier build wrote as one with no read of the `.env` files and the names that build looked for, and one that is cut short or of another form as one that does not read (T6, T14)", () => {
    const { base } = repository();
    keepRunFiles(base, of, { files, env });
    const file = join(base, "run-files", "7.json");
    const { env: held, names, ...earlier } = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect([held, names]).toEqual([{ head: "a".repeat(40), hashes: [["api/.env", "c".repeat(64)]] }, [...RUN_NAMES]]);
    writeFileSync(file, JSON.stringify(earlier));
    expect(keptRunFiles(base, of)).toEqual({ is: "read", files: { ...files, names: OF_0_20_0 }, env: null, ended: null });
    for (const wrong of [{ form: 2 }, { names: null }, { names: [1] }, { head: null }, { head: undefined }, { merging: 1 }, { files: {} }, { files: [[".mcp.json", { is: "x" }]] }, { files: [[".mcp.json", { is: "x", at: [1] }]] }, { stood: null }, { stood: ["1"] }, { staged: undefined }, { staged: [[".zshrc", 1]] }, { env: null }, { env: { head: "a" } }, { env: { head: "a", hashes: [["a"]] } }, { head: undefined, merging: undefined, files: undefined, staged: undefined }]) {
      writeFileSync(file, JSON.stringify({ ...earlier, ...wrong }));
      expect(keptRunFiles(base, of), JSON.stringify(wrong)).toEqual({ is: "unread" });
    }
    writeFileSync(file, "{");
    expect(keptRunFiles(base, of)).toEqual({ is: "unread" });
  });
});

describe("a path one of the two reads did not look for (#2031)", () => {
  it("is none, in a checkout below `.claude/worktrees/` too, and a file below a folder of a name both looked for is told", async () => {
    const { repo } = repository();
    writes(repo, { ".codex/config.toml": "a\n", "web/.codex/hooks.json": "{}\n", ".vscode/tasks.json": "a\n", ".claude/worktrees/a/.codex/config.toml": "a\n", ".claude/worktrees/a/.mcp.json": "a\n" });
    git(join(repo, ".claude/worktrees/a"), "init", "--quiet");
    const all = await readRunFiles(repo);
    expect([...all.files.keys()].filter((path) => path.includes(".codex")).length).toBe(3);
    const before = { ...all, names: OF_0_20_0, files: new Map([...all.files].filter(([path]) => !path.includes(".codex"))) };
    expect(await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys()))).toEqual([]);
    writes(repo, { ".codex/config.toml": "b\n", ".vscode/.codex/a": "a\n", ".claude/worktrees/a/.mcp.json": "b\n", ".claude/.codex/a": "a\n" });
    git(repo, "add", "--force", ".codex");
    expect(short(await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys()))).map((said) => said.split(" ").slice(0, 2).join(" "))).toEqual([".claude/.codex/a made", ".claude/worktrees/a/.mcp.json changed", ".vscode/.codex/a made"]);
    // A build that looks for fewer names than the one that kept the read says of no such file that it was removed.
    expect(await runFileEdits(repo, all, before)).toEqual([]);
  });
});

describe("the rule of both editions of `docs/architecture.md` (#469, D1)", () => {
  it("holds the names of the class and no other", () => {
    for (const [file, opening, names] of [["docs/architecture.md", "**A stage may edit a file that another program runs", /Such a file has a part of its path.*?from its home/u], ["docs/architecture.ko.md", "**단계는 저장소의 코드를 돌리라는 말 없이도", /그런 파일은.*?`\.zlogin`입니다/u]] as const) {
      const rule = readFileSync(ownPath(file, __filename), "utf8").split("\n").find((line) => line.startsWith(opening)) ?? "";
      const named = [...(names.exec(rule)?.[0] ?? "").matchAll(/`(\.[^`]+)`/gu)].map(([, name]) => name).filter((name) => name !== ".git");
      expect(named.sort(), file).toEqual([...RUN_NAMES].sort());
    }
  });
});

describe("the files of the class a file tool's call names (#469, L2)", () => {
  it("adds to the files named already each other one, once, and none that differs from one of them in letter case alone", () => {
    expect(withRunFiles([".mcp.json"], [".vscode/tasks.json", ".MCP.json", ".VSCODE/tasks.json", ".vscode/launch.json"])).toEqual([".mcp.json", ".vscode/tasks.json", ".vscode/launch.json"]);
  });

  it("names the path from the worktree's top by its text and by where it lands, once for one file: an absolute path, one with white space around it, one whose `..` its text settles, one through a link to a folder of the class and one through a link of the class", () => {
    const { repo } = repository();
    writes(repo, { ".vscode/settings.json": "{}\n", "tools/servers.json": "{}\n", "src/a.ts": "a\n" });
    symlinkSync(".vscode", join(repo, "editor"));
    symlinkSync("tools", join(repo, ".claude"));
    const named = (path: string): string[] => runFilesOfCall(path, repo);
    expect([named(".vscode/tasks.json"), named(join(repo, ".vscode/tasks.json")), named("src/../.vscode/tasks.json"), named("editor/tasks.json")]).toEqual(Array.from({ length: 4 }, () => [".vscode/tasks.json"]));
    expect(named(" .mcp.json")).toEqual([".mcp.json"]);
    expect(named(".claude/servers.json")).toEqual([".claude/servers.json"]);
    // The volume may read the two spellings as one file, which is then named once.
    expect(named(".VSCODE/tasks.json")).toEqual([".VSCODE/tasks.json"]);
    expect([named("src/a.ts"), named("package.json"), named("../.vscode/tasks.json"), named(join(dirname(repo), ".claude", "settings.json"))]).toEqual([[], [], [], []]);
  });
});

describe("what a stage did to the files of the class (#469)", () => {
  it("names a file made, changed or removed, nested and in another letter case too, in the order of the paths, with whether a commit made since changes it (N1, N3, N4, M1)", async () => {
    const edits = await staged({ ".mcp.json": "{}\n", ".zshrc": "a\n", ".idea/run.xml": "run\n", "src/a.ts": "a\n" }, nothing, (repo) => {
      writes(repo, { "packages/x/.claude/settings.json": "{}\n", ".VSCODE/tasks.json": "{}\n", "src/a.ts": "b\n", ".mcp.json": '{"a": 1}\n' });
      commits(repo);
      rmSync(join(repo, ".zshrc"));
      writes(repo, { ".idea/run.xml": "run it\n" });
    });
    expect(short(edits)).toEqual([".VSCODE/tasks.json made commit", ".idea/run.xml changed none", ".mcp.json changed commit", ".zshrc removed none", "packages/x/.claude/settings.json made commit"]);
  });

  it("names nothing where the stage left each file as it found it: the person's own, committed or not, one git ignores, one another program made before the stage, one written with the bytes it had, one changed and put back, and an empty folder made below a name of the class (N9)", async () => {
    const edits = await staged(
      { ".gitignore": ".claude/settings.local.json\n", ".vscode/settings.json": "{}\n", ".idea/run.xml": "run\n" },
      (repo) => writes(repo, { ".vscode/settings.json": '{"mine": true}\n', ".claude/settings.local.json": "{}\n", ".mcp.json": "{}\n" }),
      (repo) => {
        writes(repo, { ".mcp.json": "{}\n", "src/part.ts": "part\n", ".idea/run.xml": "other\n" });
        writes(repo, { ".idea/run.xml": "run\n" });
        mkdirSync(join(repo, ".claude", ".cc-writes"));
        git(repo, "add", "src/part.ts");
        git(repo, "commit", "--quiet", "-m", "build the part");
      },
    );
    expect(edits).toEqual([]);
  });

  it("names a link the stage makes under a name of the class, and a file or a folder's file that a link of the class leads to by its path there, where the stage changes its bytes alone (N5, N6)", async () => {
    expect(short(await staged({ "servers.json": "{}\n" }, nothing, (repo) => symlinkSync("servers.json", join(repo, ".mcp.json"))))).toEqual([".mcp.json made none"]);
    const linked = await staged(
      { "conf/servers.json": "{}\n", "conf/editor/tasks.json": "{}\n", "conf/editor/kept.json": "{}\n" },
      (repo) => {
        symlinkSync("conf/servers.json", join(repo, ".mcp.json"));
        symlinkSync("conf/editor", join(repo, ".vscode"));
        commits(repo);
      },
      (repo) => {
        writes(repo, { "conf/servers.json": '{"a": 1}\n' });
        commits(repo);
        writes(repo, { "conf/editor/tasks.json": '{"b": 1}\n' });
      },
    );
    expect(short(linked)).toEqual([".mcp.json changed commit", ".vscode/tasks.json changed none"]);
  });

  it("reads a link by its text alone where it leads outside the worktree, to nothing or to a folder that holds it, and ends on links that lead to each other's folders", async () => {
    const { base, repo } = repository();
    writes(base, { "outside/tasks.json": "{}\n" });
    writes(repo, { ".claude/a.json": "{}\n", "shared/b.json": "{}\n" });
    for (const [text, path] of [[join(base, "outside"), ".vscode"], ["nowhere", ".zshrc"], ["..", ".claude/top"], ["../shared", ".claude/shared"], ["../.claude", "shared/back"]] as const) symlinkSync(text, join(repo, path));
    const before = await readRunFiles(repo);
    expect([...before.files.keys()].sort()).toEqual([".claude/a.json", ".claude/shared", ".claude/shared/b.json", ".claude/shared/back", ".claude/top", ".vscode", ".zshrc"]);
    writes(base, { "outside/tasks.json": "moved\n" });
    expect(await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys()))).toEqual([]);
  });

  it("names a file moved to a name of the class as made, each file of a folder of the class moved away as removed, and does not say where a file stands that git cannot say it of (N7)", async () => {
    const edits = await staged({ "tasks.json": "{}\n", ".idea/a.xml": "a\n", ".idea/b/c.xml": "c\n" }, nothing, (repo) => {
      mkdirSync(join(repo, ".vscode"));
      renameSync(join(repo, "tasks.json"), join(repo, ".vscode", "tasks.json"));
      renameSync(join(repo, ".idea"), join(repo, "idea"));
    });
    expect(short(edits)).toEqual([".idea/a.xml removed none", ".idea/b/c.xml removed none", ".vscode/tasks.json made none"]);
    // `.idea/a.xml` stands below a link after the stage, where git says of no path whether it is ignored.
    const beyond = await staged({ "other/keep.xml": "k\n" }, (repo) => writes(repo, { ".idea/a.xml": "a\n" }), (repo) => {
      rmSync(join(repo, ".idea"), { recursive: true });
      symlinkSync("other", join(repo, ".idea"));
    });
    expect(short(beyond)).toEqual([".idea made none", ".idea/a.xml removed unsaid", ".idea/keep.xml made none"]);
  });

  it("names a file below a folder of the class that git ignores whole, wherever it stands, and none below a folder git ignores whole under another name (N8)", async () => {
    const edits = await staged({ ".gitignore": ".vscode/\nnode_modules/\n.mcp.json\n" }, nothing, (repo) => writes(repo, { ".vscode/deep/tasks.json": "{}\n", "web/.vscode/tasks.json": "{}\n", ".mcp.json": "{}\n", "node_modules/pkg/.vscode/tasks.json": "{}\n" }));
    expect(short(edits)).toEqual([".mcp.json made ignored", ".vscode/deep/tasks.json made ignored", "web/.vscode/tasks.json made ignored"]);
  });

  it("names the settings and the hooks a stage leaves for Codex, at the top and in a folder below it (#470)", async () => {
    const edits = await staged({ ".codex/config.toml": "a\n" }, nothing, (repo) => writes(repo, { ".codex/config.toml": "b\n", "web/.codex/hooks.json": "{}\n" }));
    expect(short(edits)).toEqual([".codex/config.toml changed none", "web/.codex/hooks.json made none"]);
  });

  it("says of a file git tracks though a rule ignores it that no commit made since changes it, and not that no commit carries it", async () => {
    const edits = await staged({ ".mcp.json": "{}\n", ".gitignore": "" }, (repo) => appendFileSync(join(repo, ".gitignore"), ".mcp.json\n"), (repo) => writes(repo, { ".mcp.json": "changed\n" }));
    expect(short(edits)).toEqual([".mcp.json changed none"]);
  });

  it("names a file a commit alone changes, whose worktree copy kept its bytes, as committed, also one that a commit gives and the worktree does not hold, and none whose commit a later one took back (M2)", async () => {
    const edits = await staged({ ".zshrc": "a\n", ".idea/run.xml": "run\n" }, (repo) => writes(repo, { ".mcp.json": "{}\n" }), (repo) => {
      git(repo, "add", ".mcp.json");
      git(repo, "commit", "--quiet", "-m", "keep the servers");
      writes(repo, { ".zshrc": "b\n", ".vscode/tasks.json": "{}\n", ".bashrc": "b\n", ".idea/run.xml": "other\n" });
      commits(repo, "change them");
      git(repo, "rm", "--quiet", "--cached", ".vscode/tasks.json");
      git(repo, "checkout", "--quiet", "HEAD~1", "--", ".idea/run.xml");
      git(repo, "commit", "--quiet", "-m", "take two back");
      writes(repo, { ".zshrc": "a\n" });
      rmSync(join(repo, ".vscode"), { recursive: true });
      rmSync(join(repo, ".bashrc"));
    });
    expect(short(edits)).toEqual([".bashrc committed commit", ".mcp.json committed commit", ".zshrc committed commit"]);
  });

  it("names none of the files a merge under way before the stage brought from its other side, once the stage concludes it, and the one whose conflict it resolved", async () => {
    const { repo } = repository();
    writes(repo, { ".zshrc": "a\n" });
    commits(repo);
    git(repo, "checkout", "--quiet", "-b", "work");
    writes(repo, { ".zshrc": "ours\n" });
    commits(repo, "ours");
    git(repo, "checkout", "--quiet", "main");
    writes(repo, { ".zshrc": "theirs\n", ".vscode/tasks.json": "{}\n" });
    commits(repo, "theirs");
    git(repo, "checkout", "--quiet", "work");
    expect(() => git(repo, "merge", "--quiet", "main")).toThrow();
    const before = await readRunFiles(repo);
    writes(repo, { ".zshrc": "ours and theirs\n" });
    commits(repo, "merge");
    expect(short(await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys())))).toEqual([".zshrc changed commit"]);
  });

  it("names a file below a folder of the class that holds an entry `.git`, whether that is a repository, a folder the stage makes one or an empty file, by the file and not by the entry, and still reads a file of an earlier read whose folder of another name the stage made a repository (N8)", async () => {
    const marked = await staged({ ".gitignore": ".vscode/\n" }, (repo) => writes(repo, { ".vscode/.git": "", ".vscode/tasks.json": "{}\n", ".vscode/kept.json": "{}\n" }), (repo) => writes(repo, { ".vscode/tasks.json": "changed\n", ".vscode/launch.json": "{}\n" }));
    expect(short(marked)).toEqual([".vscode/launch.json made ignored", ".vscode/tasks.json changed ignored"]);
    const made = await staged({ "src/a.ts": "a\n" }, (repo) => writes(repo, { ".claude/settings.json": "{}\n", ".claude/kept.json": "{}\n", "web/.vscode/tasks.json": "{}\n" }), (repo) => {
      git(join(repo, ".claude"), "init", "--quiet");
      git(join(repo, "web"), "init", "--quiet");
      writes(repo, { ".claude/settings.json": "changed\n", "web/.vscode/tasks.json": "changed\n" });
    });
    expect(made.map(({ path, is }) => `${path} ${is}`)).toEqual([".claude/settings.json changed", "web/.vscode/tasks.json changed"]);
    const own = await staged({ "src/a.ts": "a\n" }, (repo) => {
      writes(repo, { ".claude/settings.json": "{}\n", ".claude/kept.json": "{}\n" });
      git(join(repo, ".claude"), "init", "--quiet");
    }, (repo) => {
      writes(repo, { ".claude/settings.json": "changed\n" });
      commits(join(repo, ".claude"));
    });
    expect(own.map(({ path, is }) => `${path} ${is}`)).toEqual([".claude/settings.json changed"]);
  });

  it("names of a checkout below `.claude/worktrees/` the files of the class from its own top, tracked, untracked, ignored or in a checkout of its own, and reads none of its others, so its dependencies fill no bound (N8)", async () => {
    const { repo } = repository();
    writes(repo, { ".gitignore": "node_modules/\n.zed/\n", "web/.vscode/tasks.json": "{}\n" });
    commits(repo);
    const worktree = join(repo, ".claude/worktrees/team/a");
    git(repo, "worktree", "add", "--quiet", "-b", "other", worktree);
    git(worktree, "worktree", "add", "--quiet", "-b", "inner", join(worktree, ".claude/worktrees/b"));
    writes(worktree, Object.fromEntries(Array.from({ length: 40 }, (_, index) => [`node_modules/p${String(index)}/index.js`, "p\n"])));
    git(repo, "init", "--quiet", join(worktree, ".claude/skills/own"));
    writes(worktree, { "src/a.ts": "a\n", ".claude/skills/own/run.sh": "a\n" });
    const bound = { entries: 30, bytes: 10_000 };
    const before = await readRunFiles(repo, [], bound);
    writes(worktree, { "src/a.ts": "changed\n", "src/b.ts": "b\n", "web/.vscode/tasks.json": "changed\n", ".mcp.json": "{}\n", ".zed/tasks.json": "[]\n", ".claude/skills/own/run.sh": "changed\n", ".claude/worktrees/b/.zshrc": "z\n", ".claude/worktrees/b/c.ts": "c\n" });
    const edits = await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys(), bound));
    expect(edits.map(({ path, is }) => `${path.replace(".claude/worktrees/team/a/", "")} ${is}`)).toEqual([".claude/skills/own/run.sh changed", ".claude/worktrees/b/.zshrc made", ".mcp.json made", ".zed/tasks.json made", "web/.vscode/tasks.json changed"]);
  });

  it("reads each file below a folder of `.claude/worktrees/` whose entry `.git` git cannot list by, or by which it reads another folder (N8)", async () => {
    const gits: [string, (folder: string) => void][] = [
      ["an empty file", (folder) => writes(folder, { ".git": "" })],
      ["an empty folder", (folder) => mkdirSync(join(folder, ".git"))],
      ["a repository of another folder", (folder) => (git(folder, "init", "--quiet"), git(folder, "config", "core.worktree", "../../src"))],
      ["a repository of a folder above", (folder) => (git(folder, "init", "--quiet"), git(folder, "config", "core.worktree", "../.."))],
    ];
    for (const [name, makes] of gits) {
      // Git lists the ignored folder as one, so the read walks to the checkout.
      const edits = await staged({ ".gitignore": ".claude/\n", "src/a.ts": "a\n" }, (repo) => {
        const folder = join(repo, ".claude/worktrees/a");
        writes(folder, { "tasks.json": "{}\n" });
        makes(folder);
      }, (repo) => writes(repo, { ".claude/worktrees/a/tasks.json": "changed\n" }));
      expect(edits.map(({ path, is }) => `${path} ${is}`), name).toEqual([".claude/worktrees/a/tasks.json changed"]);
    }
  });

  it("runs no command that the configuration of a checkout below `.claude/worktrees/` names: no monitor of files, and none that fetches an object the checkout lacks", async () => {
    const { base, repo } = repository();
    const folder = join(repo, ".claude/worktrees/a");
    writes(folder, { ".mcp.json": "{}\n" });
    git(folder, "init", "--quiet");
    const command = (name: string): string => {
      writeFileSync(join(base, name), `#!/bin/sh\ntouch '${join(base, name)}-ran'\nexit 1\n`);
      chmodSync(join(base, name), 0o755);
      return join(base, name);
    };
    const ran = (): boolean[] => ["monitor", "fetch"].map((name) => existsSync(join(base, `${name}-ran`)));
    // The daemon's git, as one that does not read the variable `unread`.
    const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    const older = (unread: string): void => {
      mkdirSync(join(base, unread));
      writeFileSync(join(base, unread, "git"), `#!/bin/sh\nunset ${unread}\nexec '${real}' "$@"\n`);
      chmodSync(join(base, unread, "git"), 0o755);
      vi.stubEnv("PATH", `${join(base, unread)}:${process.env.PATH ?? ""}`);
    };
    // Git reads the ignore file from the index, whose object only a fetch would give.
    git(folder, "update-index", "--add", "--cacheinfo", `100644,${"1".repeat(40)},.gitignore`);
    git(folder, "update-index", "--skip-worktree", ".gitignore");
    for (const [key, value] of [["core.repositoryformatversion", "1"], ["extensions.partialClone", "origin"], ["remote.origin.url", repo], ["remote.origin.promisor", "true"], ["remote.origin.uploadpack", command("fetch")], ["protocol.file.allow", "always"], ["core.fsmonitor", command("monitor")]] as const) git(folder, "config", key, value);
    // Each guard on the fetch holds alone.
    for (const unread of ["GIT_NO_LAZY_FETCH", "GIT_ALLOW_PROTOCOL"]) {
      older(unread);
      expect([...(await readRunFiles(repo)).files.keys()], unread).toEqual([".claude/worktrees/a/.mcp.json"]);
      expect(ran(), unread).toEqual([false, false]);
      vi.unstubAllEnvs();
    }
    // The same listing without the guards runs both, so neither having run says that the guards held.
    git(folder, "ls-files", "--others", "--exclude-standard");
    expect(ran()).toEqual([true, true]);
  });

  it("reads no path of the index that leaves its folder, by `..` or past a link, in the worktree or in a checkout below `.claude/worktrees/`, and names one put there by its path alone (N6)", async () => {
    // A read that opened the file outside would pass the bound first.
    const bound = { entries: 50, bytes: 5_000 };
    const outside = "x".repeat(10_000);
    const past = (folder: string, to: string): void => {
      mkdirSync(join(folder, "q/.vscode"), { recursive: true });
      symlinkSync(to, join(folder, "q/.vscode/k"));
      git(folder, "update-index", "--add", "--cacheinfo", "100644,e69de29bb2d1d6434b8b29ae775ad8c2e48c5391,q/.vscode/k/secret.txt");
    };
    const cases: [string, string, (folder: string, up: string) => void, string[]][] = [
      ["`..` in the worktree", "", (folder, up) => indexes(folder, `x/.vscode/../${up}../person/secret.txt`), []],
      ["`..` in a checkout", ".claude/worktrees/a", (folder, up) => indexes(folder, `x/.vscode/../${up}../person/secret.txt`), []],
      ["a link in the worktree", "", (folder, up) => past(folder, `../../${up}person`), ["q/.vscode/k"]],
      ["a link in a checkout", ".claude/worktrees/a", (folder, up) => past(folder, `../../${up}person`), [".claude/worktrees/a/q/.vscode/k"]],
    ];
    for (const [name, place, puts, held] of cases) {
      const { base, repo } = repository();
      const folder = join(repo, place);
      writes(base, { "person/secret.txt": outside });
      if (place !== "") git(repo, "init", "--quiet", folder);
      const first = await readRunFiles(repo, [], bound);
      puts(folder, "../".repeat(place === "" ? 1 : 4));
      const before = await readRunFiles(repo, first.files.keys(), bound);
      expect([...before.files.keys()], name).toEqual(held);
      // The index of a checkout is not the one a person's commit of this worktree takes.
      expect((await runFileEdits(repo, first, before)).filter(({ is }) => is === "staged").length, name).toBe(place === "" ? 1 : 0);
      writes(base, { "person/secret.txt": `${outside}changed` });
      expect(await runFileEdits(repo, before, await readRunFiles(repo, before.files.keys(), bound)), name).toEqual([]);
    }
  });

  it("reads no file of an earlier read whose folder became a link that leads outside the worktree, and names it as removed (N6)", async () => {
    const { base, repo } = repository();
    writes(base, { "person/.vscode/tasks.json": "x".repeat(10_000) });
    writes(repo, { "web/.vscode/tasks.json": "{}\n" });
    const before = await readRunFiles(repo);
    rmSync(join(repo, "web"), { recursive: true });
    symlinkSync(join(base, "person"), join(repo, "web"));
    const after = await readRunFiles(repo, before.files.keys(), { entries: 50, bytes: 5_000 });
    expect((await runFileEdits(repo, before, after)).map(({ path, is }) => `${path} ${is}`)).toEqual(["web/.vscode/tasks.json removed"]);
  });

  it("leaves out the objects and the logs behind a link to the repository's git folder, and reads a link that leads to one of them (N6)", async () => {
    const { repo } = repository();
    symlinkSync(".git", join(repo, ".idea"));
    symlinkSync(".git/logs/held", join(repo, ".vscode"));
    writes(repo, { ".git/logs/held/tasks.json": "{}\n", ".git/held/logs/a": "a\n" });
    const held = [...(await readRunFiles(repo)).files.keys()];
    expect(held.filter((path) => /^\.idea\/(?:objects|logs)\//u.test(path))).toEqual([]);
    expect(held).toEqual(expect.arrayContaining([".idea/HEAD", ".idea/held/logs/a", ".vscode/tasks.json"]));
  });

  it("names no file whose mode alone changed, in the index or in a commit, and one that differs in its last byte alone, and says of one whose text changed in the worktree and whose mode alone a commit changed that no commit changes it", async () => {
    const long = "x".repeat(300_000);
    const edits = await staged({ ".zshrc": "a\n", ".profile": "p\n", ".mcp.json": `${long}a`, ".idea/run.xml": "run\n" }, nothing, (repo) => {
      git(repo, "update-index", "--chmod=+x", ".profile", ".idea/run.xml");
      git(repo, "commit", "--quiet", "-m", "let it run");
      git(repo, "update-index", "--chmod=+x", ".zshrc");
      writes(repo, { ".mcp.json": `${long}b`, ".idea/run.xml": "run it\n" });
    });
    expect(short(edits)).toEqual([".idea/run.xml changed none", ".mcp.json changed none"]);
  });

  it("names a file or a folder's file that a link of the class leads to in the repository's git folder, which stands outside a linked worktree, where the stage changes its bytes alone (N6)", async () => {
    const { base, repo } = repository();
    const worktree = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "-b", "work", worktree);
    for (const [place, name] of [[repo, "main"], [worktree, "linked"]] as const) {
      const held = join(repo, ".git", `held-${name}`);
      writes(held, { "tasks.json": "{}\n", "kept.json": "{}\n", "servers.json": "{}\n" });
      symlinkSync(held, join(place, ".vscode"));
      symlinkSync(join(held, "servers.json"), join(place, ".mcp.json"));
      const before = await readRunFiles(place);
      writes(held, { "tasks.json": "changed\n", "servers.json": "changed\n" });
      const edits = await runFileEdits(place, before, await readRunFiles(place, before.files.keys()));
      expect(edits.map(({ path, is }) => `${path} ${is}`), name).toEqual([".mcp.json changed", ".vscode/servers.json changed", ".vscode/tasks.json changed"]);
    }
  });

  it("names a file the stage leaves in the index with other bytes than the head's or with none in the worktree, once, and none that stood there before the stage, that the index only takes out, or that the worktree's edit names (N10)", async () => {
    const edits = await staged({ ".zshrc": "a\n", ".profile": "p\n", ".idea/run.xml": "run\n" }, (repo) => {
      writes(repo, { ".mcp.json": "{}\n" });
      git(repo, "add", ".mcp.json");
    }, (repo) => {
      writes(repo, { ".vscode/tasks.json": "{}\n", ".zshrc": "b\n", ".cursor/hooks.json": "{}\n", "src/a.ts": "a\n" });
      git(repo, "add", "--all");
      git(repo, "rm", "--quiet", "--cached", ".profile");
      rmSync(join(repo, ".vscode"), { recursive: true });
      writes(repo, { ".zshrc": "a\n" });
    });
    expect(short(edits)).toEqual([".cursor/hooks.json made none", ".vscode/tasks.json staged none", ".zshrc staged none"]);
  });

  it("holds a file whose bytes cannot be read as itself, so one the stage closes is changed and one closed before is none, and throws git's words where git lists nothing and its own past the bound", async () => {
    const edits = await staged({ ".zshrc": "a\n", ".profile": "p\n" }, (repo) => chmodSync(join(repo, ".profile"), 0), (repo) => chmodSync(join(repo, ".zshrc"), 0));
    expect(edits.map(({ path, is }) => `${path} ${is}`)).toEqual([".zshrc changed"]);
    const { repo } = repository();
    writes(repo, { ".vscode/a": "12345\n", ".vscode/b": "12345\n" });
    await expect(readRunFiles(repo, [], { entries: 1, bytes: 100 })).rejects.toThrow("holds more such files than Owlery reads");
    await expect(readRunFiles(repo, [], { entries: 9, bytes: 7 })).rejects.toThrow("holds more such files than Owlery reads");
    writeFileSync(join(repo, ".git", "index"), "no index\n");
    await expect(readRunFiles(repo)).rejects.toThrow(/index/u);
  });
});

describe("the decision that names them (#469, H2)", () => {
  const decided = (edits: RunEdit[]): string | undefined => runFilesDecision({ edits }, "build", 1, "owlery")?.decided;

  it("names the stage, each file with what became of it since the read before the stage and where it stands, is heavy, and says on its grounds that the reads name no writer", () => {
    expect(runFilesDecision({ edits: [{ path: ".mcp.json", is: "made", carried: "none" }] }, "fix-pass", 2, "owlery")).toEqual({
      kind: "local",
      decided: "The fix pass of round 2 ended with `.mcp.json` made since Owlery read the worktree before it; no commit made since then changes it.",
      grounds: RUN_GROUNDS,
      heavy: RUN_HEAVY,
      by: "owlery",
    });
    expect(RUN_GROUNDS).toContain("do not say who wrote a file: the stage, the person or another program");
    expect(
      decided([
        { path: ".claude/a", is: "changed", carried: "ignored" },
        { path: ".claude/b", is: "made", carried: "ignored" },
        { path: ".idea/a", is: "removed", carried: "unsaid" },
        { path: ".mcp.json", is: "committed", carried: "commit" },
      ]),
    ).toBe("The build of phase 1 ended with `.claude/a` changed, `.claude/b` made, `.idea/a` removed and `.mcp.json` committed since Owlery read the worktree before it; the commits made since then change `.mcp.json`; git ignores `.claude/a` and `.claude/b`, so no commit carries them.");
    // A path that would close the line and open another reads as one string.
    expect(decided([{ path: ".claude/x\nheavy: no", is: "made", carried: "ignored" }])).toBe('The build of phase 1 ended with `".claude/x\\nheavy: no"` made since Owlery read the worktree before it; git ignores it, so no commit carries it.');
  });

  it("is none where nothing differs and where nothing was to be read, and says which read failed, with why, where one did (M5)", () => {
    expect([runFilesDecision({ edits: [] }, "build", 1, "owlery"), runFilesDecision(null, "build", 1, "owlery")]).toEqual([null, null]);
    expect(runFilesDecision({ unread: "before", why: "fatal: index file corrupt." }, "build", 1, "owlery")).toMatchObject({ kind: "local", heavy: RUN_HEAVY, decided: "The build of phase 1 ended, and Owlery names no edit of a file that another program runs, since its read of those files before the stage failed: fatal: index file corrupt." });
  });
});
