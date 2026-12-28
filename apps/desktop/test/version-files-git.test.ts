// layer: process
// What `src/daemon/version-files-git.ts` reads at a commit (#1698, V2): the
// key `Version files` of the records root's `config.json`, and each file it
// names, from git's objects in a temporary repository: a file with its mode
// and text, a path the commit does not hold, a directory, a link, and a
// submodule, and what the key and the files owe against a number.
// `version-files.test.ts` holds the decisions on texts.
import { chmodSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { workflowText } from "../src/daemon/records-place";
import { VERSION_FILES_KEY } from "../src/daemon/version-files";
import { fileAt, versionAt, versionFilesAt } from "../src/daemon/version-files-git";
import { git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder, its folders made first, and commits them all; returns the commit. */
function committed(folder: string, files: Record<string, string>, message: string): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  git(folder, "add", "--force", "--", ...Object.keys(files));
  git(folder, "commit", "--quiet", "-m", message);
  return git(folder, "rev-parse", "HEAD").trim();
}

const config = (paths: unknown): string => `${JSON.stringify({ [VERSION_FILES_KEY]: paths })}\n`;

describe("the version files read at a commit (#1698, V2)", () => {
  it("reads a file with its mode and text, and a path the commit does not hold, a directory, a link and a submodule as what each is, from the commit and never from the worktree", async () => {
    const { repo } = repository();
    mkdirSync(join(repo, "tool"));
    writeFileSync(join(repo, "tool", "run.sh"), "0.1.0\n");
    chmodSync(join(repo, "tool", "run.sh"), 0o755);
    symlinkSync("VERSION", join(repo, "LINK"));
    git(repo, "add", "tool/run.sh", "LINK");
    git(repo, "update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},vendor`);
    const head = committed(repo, { VERSION: "0.15.1-next\n" }, "files");
    writeFileSync(join(repo, "VERSION"), "changed in the worktree only\n");
    expect(await fileAt(repo, head, "VERSION")).toEqual({ is: "file", mode: "100644", text: "0.15.1-next\n" });
    expect(await fileAt(repo, head, "tool/run.sh")).toEqual({ is: "file", mode: "100755", text: "0.1.0\n" });
    expect(await fileAt(repo, head, "tool")).toEqual({ is: "other", what: "directory" });
    expect(await fileAt(repo, head, "LINK")).toEqual({ is: "other", what: "link" });
    expect(await fileAt(repo, head, "vendor")).toEqual({ is: "other", what: "submodule" });
    expect(await fileAt(repo, head, "MISSING")).toEqual({ is: "absent" });
    expect(await fileAt(repo, head, "VERSION/inside")).toEqual({ is: "absent" });
    // A path that opens with `:` is a path, and no pathspec of git's: it names no file `VERSION` (round-1#1).
    expect(await fileAt(repo, head, ":/VERSION")).toEqual({ is: "absent" });
    expect(await fileAt(repo, head, ":(top)VERSION")).toEqual({ is: "absent" });
    await expect(fileAt(repo, "no-such-commit", "VERSION")).rejects.toThrow(/./u);
    // The path is from the repository's top whichever folder git runs in.
    expect(await fileAt(join(repo, "tool"), head, "VERSION")).toEqual({ is: "file", mode: "100644", text: "0.15.1-next\n" });
  });

  it("reads the key as the commit holds it, none where the commit holds no config.json, and a refusal with git's words for a name that is no commit", async () => {
    const { repo } = repository();
    const bare = committed(repo, { README: "x\n" }, "no config");
    const named = committed(repo, { "agentory/config.json": config(["VERSION"]) }, "name it");
    writeFileSync(join(repo, "agentory", "config.json"), config(["OTHER"]));
    expect(await versionFilesAt(repo, bare)).toEqual({ is: "none" });
    expect(await versionFilesAt(repo, named)).toEqual({ is: "named", paths: ["VERSION"] });
    expect(await versionFilesAt(repo, "no-such-commit")).toMatchObject({ is: "unread", unread: "git", says: expect.stringContaining("`Version files`") as unknown });
  });

  it("gives what the key and its files owe at the commit: none for no key, the move with each file's mode and text, a hold, and a refusal for a file the commit lacks, a name that is no commit and one that opens with a dash", async () => {
    const { repo } = repository();
    const bare = committed(repo, { README: "x\n" }, "no key");
    const owing = committed(repo, { "agentory/config.json": config(["apps/desktop/package.json", ".github/workflows/owlery-inspection.yml", "VERSION"]), "apps/desktop/package.json": '{\n  "version": "0.15.1-next"\n}\n', ".github/workflows/owlery-inspection.yml": workflowText("0.15.1-next"), VERSION: "0.15.1-next\n" }, "owing");
    expect(await versionAt(repo, bare, "0.16.0")).toEqual({ is: "none" });
    expect(await versionAt(repo, owing, "0.16.0")).toEqual({
      is: "moves",
      moves: [
        { path: "apps/desktop/package.json", version: "0.15.1-next", mode: "100644", text: '{\n  "version": "0.16.0"\n}\n' },
        { path: ".github/workflows/owlery-inspection.yml", version: "0.15.1-next", mode: "100644", text: workflowText("0.16.0") },
        { path: "VERSION", version: "0.15.1-next", mode: "100644", text: "0.16.0\n" },
      ],
    });
    expect(await versionAt(repo, owing, "0.15.1-next")).toEqual({ is: "holds" });
    const lacking = committed(repo, { "agentory/config.json": config(["VERSION", "GONE"]) }, "name a file the commit lacks");
    expect(await versionAt(repo, lacking, "0.16.0")).toEqual({ is: "refused", says: "`GONE` is named in `Version files` of `agentory/config.json` and does not read: the commit holds no object at that path" });
    expect(await versionAt(repo, "no-such-commit", "0.16.0")).toMatchObject({ is: "refused", readFailed: true });
    const broken = committed(repo, { "agentory/config.json": config(["BROKEN"]), BROKEN: "0.1.0 broken blob\n" }, "a blob git cannot read");
    const blob = git(repo, "rev-parse", `${broken}:BROKEN`).trim();
    rmSync(join(repo, ".git", "objects", blob.slice(0, 2), blob.slice(2)));
    expect(await versionAt(repo, broken, "0.16.0")).toMatchObject({ is: "refused", says: expect.stringContaining("git could not read `BROKEN` at the commit, and said") as unknown, readFailed: true });
    expect(await versionAt(repo, "--all", "0.16.0")).toEqual({ is: "refused", says: "`--all` is no commit's name, so `Version files` cannot be read" });
  });
});
