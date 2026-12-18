// layer: process
// The `.env` files a repository commits on purpose and the paths a push of a
// work item's branch sends that Owlery refuses (`src/daemon/env-files.ts`):
// the key `Committed env files` of the records root's `config.json` read from
// each text, and as the base holds it and never at the branch's head; and
// each path of a branch's commits refused because git ignores it, or because
// it is a `.env` file the key does not name; and the `.env` files a stage
// edited that Owlery marks. The pushes that refuse them are
// `hand-push.test.ts`'s and `pull-request-send-head.test.ts`'s, and the
// stage that marks them `chain-handover.test.ts`'s. Each case
// that reads git runs it in a temporary repository.
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ENV_KEY, baseCommittedEnv, committedEnv, envAround, envSentSays, stageEnvEdits, unsentPaths } from "../src/daemon/env-files";
import { commitFile, git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder, its folders made first, and commits them all with the message given. */
function committed(folder: string, files: Record<string, string>, message: string): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  git(folder, "add", "--force", "--", ...Object.keys(files));
  git(folder, "commit", "--quiet", "-m", message);
}

/** A `config.json` that holds the key with the value given beside another key. */
const keyed = (value: unknown): string => `${JSON.stringify({ "Record language": "English", [ENV_KEY]: value })}\n`;

describe("the key that names the .env files a repository commits on purpose (#547, H1)", () => {
  it("names the paths of an array, none for no text, no key and null, and none for each value that does not read, with a sentence that names the file and the key (S10)", () => {
    expect(committedEnv(keyed([".env.example", "packages/web/.env.test"]))).toEqual({ is: "named", paths: [".env.example", "packages/web/.env.test"] });
    expect(committedEnv(`﻿${keyed([])}`)).toEqual({ is: "named", paths: [] });
    expect([committedEnv(null), committedEnv('{"Record language": "English"}'), committedEnv(keyed(null)), committedEnv(JSON.stringify({ other: { [ENV_KEY]: [".env"] } }))]).toEqual([{ is: "none" }, { is: "none" }, { is: "none" }, { is: "none" }]);
    const unread = [
      { text: "{", unread: "parse", says: "`agentory/config.json` does not parse as JSON, so `Committed env files` cannot be read" },
      { text: "[]", unread: "object", says: "`agentory/config.json` holds a JSON array where the config is one object of keys, so `Committed env files` cannot be read" },
      { text: `{"${ENV_KEY}": [".env.example"], "${ENV_KEY}": []}`, unread: "twice", says: "`Committed env files` is written 2 times in `agentory/config.json`, and it holds one list" },
      { text: keyed(".env.example"), unread: "value", says: "`Committed env files` of `agentory/config.json` holds a JSON string, and its value is an array of paths from the repository's top, or null for none" },
      { text: keyed({ path: ".env.example" }), unread: "value", says: "`Committed env files` of `agentory/config.json` holds a JSON object, and its value is an array of paths from the repository's top, or null for none" },
      { text: keyed([".env.example", 7]), unread: "element", says: "`Committed env files` of `agentory/config.json` holds a JSON number at its place 2, and its value is an array of paths from the repository's top, or null for none" },
      { text: keyed([null]), unread: "element", says: "`Committed env files` of `agentory/config.json` holds a JSON null at its place 1, and its value is an array of paths from the repository's top, or null for none" },
      { text: keyed([".env.example", ""]), unread: "element", says: "`Committed env files` of `agentory/config.json` holds an empty string at its place 2, and its value is an array of paths from the repository's top, or null for none" },
    ];
    expect(unread.map(({ text }) => committedEnv(text))).toEqual(unread.map(({ unread: kind, says }) => ({ is: "unread", unread: kind, says })));
  });

  it("reads the key as the base branch holds it and not at the branch's head, so a branch cannot name its own file, and reads none with no base branch, a base git cannot resolve or no config.json, and a folder there as a file that does not parse (S9, S10)", async () => {
    const { repo } = repository();
    expect(await baseCommittedEnv(repo, "main")).toEqual({ is: "none" });
    committed(repo, { "agentory/config.json": keyed([".env.example"]) }, "name the example");
    git(repo, "checkout", "--quiet", "-b", "work");
    committed(repo, { "agentory/config.json": keyed([".env.example", ".env"]) }, "name the branch's own .env");
    expect(await baseCommittedEnv(repo, "main")).toEqual({ is: "named", paths: [".env.example"] });
    expect([await baseCommittedEnv(repo, null), await baseCommittedEnv(repo, "gone")]).toEqual([{ is: "none" }, { is: "none" }]);
    git(repo, "checkout", "--quiet", "main");
    git(repo, "rm", "--quiet", "agentory/config.json");
    committed(repo, { "agentory/config.json/inner.json": "{}\n" }, "a folder where the config stands");
    expect(await baseCommittedEnv(repo, "main")).toMatchObject({ is: "unread", unread: "parse" });
  });

  it("tells a read git fails apart from a base git cannot resolve, and says git's first line there (S14)", async () => {
    const { repo } = repository();
    committed(repo, { "agentory/config.json": keyed([".env.example"]) }, "name the example");
    // Git refuses the name `main@{u}` where `main` has no upstream, and exits.
    expect(await baseCommittedEnv(repo, "main@{u}")).toEqual({ is: "failed", says: "git could not read `agentory/config.json` at the base branch, and said \"fatal: no upstream configured for branch 'main'\"" });
    expect(await baseCommittedEnv(repo, "gone")).toEqual({ is: "none" });
    // A git that writes more lines than one where it fails is quoted by its first.
    const bin = join(repo, "..", `${basename(repo)}-two-line-git`);
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `case "$*" in *cat-file*) printf 'fatal: unable to read the object\\nhint: run git fsck\\n' >&2; exit 128 ;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    try {
      expect(await baseCommittedEnv(repo, "main")).toEqual({ is: "failed", says: 'git could not read `agentory/config.json` at the base branch, and said "fatal: unable to read the object"' });
    } finally {
      process.env.PATH = path;
      rmSync(bin, { recursive: true, force: true });
    }
  });
});

describe("the paths a push of a branch sends that Owlery refuses (#547, Scope item 2)", () => {
  /** A repository whose `main` holds no ignore rule, tracks `.env.example` and names it under the key, on a branch `work` made from it. */
  function naming(): string {
    const { repo } = repository();
    committed(repo, { ".env.example": "TOKEN=\n", "agentory/config.json": keyed([".env.example"]) }, "track and name the example");
    git(repo, "checkout", "--quiet", "-b", "work");
    return repo;
  }

  it("refuses each .env file git does not ignore that the base's key does not name, though a later commit removes it, and not the file the key names, nor another file (S6, S8)", async () => {
    const repo = naming();
    committed(repo, { ".env.example": "TOKEN=example\n", "src/.env.local": "TOKEN=local\n", "a.txt": "a\n", ".environment": "not one\n" }, "change the example and keep a local env");
    committed(repo, { ".env": "TOKEN=secret\n" }, "keep the token");
    git(repo, "rm", "--quiet", "--cached", ".env");
    git(repo, "commit", "--quiet", "-m", "untrack the token");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [], env: [".env", "src/.env.local"], unread: null });
  });

  it("refuses no path a commit only removes (S12)", async () => {
    const { repo } = repository();
    committed(repo, { ".env.local": "TOKEN=\n" }, "track a local env");
    git(repo, "checkout", "--quiet", "-b", "work");
    git(repo, "rm", "--quiet", ".env.local");
    git(repo, "commit", "--quiet", "-m", "remove the local env");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [], env: [], unread: null });
  });

  it("names nothing at the branch's own key, nothing where the base's value does not read, and says why there, and reads no key where no .env file stands (S9, S10)", async () => {
    const repo = naming();
    committed(repo, { "agentory/config.json": keyed([".env.example", ".env"]), ".env": "TOKEN=secret\n", ".env.example": "TOKEN=example\n" }, "name the branch's own .env");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [], env: [".env"], unread: null });
    git(repo, "checkout", "--quiet", "main");
    committed(repo, { "agentory/config.json": keyed(".env.example") }, "a value that does not read");
    git(repo, "checkout", "--quiet", "work");
    const unread = "`Committed env files` of `agentory/config.json` holds a JSON string, and its value is an array of paths from the repository's top, or null for none";
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [], env: [".env", ".env.example"], unread });
    expect(envSentSays([".env", ".env.example"], unread)).toBe(`The branch commits \`.env\`, \`.env.example\`, and Owlery sends no \`.env\` file that \`Committed env files\` of \`agentory/config.json\` at the base branch does not name as one the repository commits on purpose. That key names no file: ${unread}.`);
    expect(envSentSays([".env"], null)).toBe("The branch commits `.env`, and Owlery sends no `.env` file that `Committed env files` of `agentory/config.json` at the base branch does not name as one the repository commits on purpose.");
    // A base whose value does not read refuses no branch that commits no .env file.
    git(repo, "checkout", "--quiet", "-b", "plain", "main");
    commitFile(repo, "b.txt");
    expect(await unsentPaths(repo, "main", "plain", "main")).toEqual({ ignored: [], env: [], unread: null });
  });

  it("refuses each .env file where git fails to read the base's config.json, and says git's words, as the pushes' sentence then carries them (S14)", async () => {
    const repo = naming();
    committed(repo, { ".env.example": "TOKEN=example\n", ".env": "TOKEN=secret\n" }, "change the example and keep the token");
    const failed = "git could not read `agentory/config.json` at the base branch, and said \"fatal: no upstream configured for branch 'main'\"";
    expect(await unsentPaths(repo, "main", "work", "main@{u}")).toEqual({ ignored: [], env: [".env", ".env.example"], unread: failed });
    expect(envSentSays([".env"], failed)).toContain(`That key names no file: ${failed}.`);
  });
});

describe("the .env files a stage edited that Owlery marks (#547, Scope item 4)", () => {
  it("marks each .env file a stage made, changed, committed or removed, tracked or not, that the base's key does not name, and says where each stands: a commit of the stage, or none (S1 to S3, S8, S9, S12)", async () => {
    const { repo } = repository();
    committed(repo, { ".env.example": "TOKEN=\n", ".env.test": "TOKEN=test\n", ".env.old": "TOKEN=old\n", "agentory/config.json": keyed([".env.example"]) }, "track three env files and name the example");
    git(repo, "checkout", "--quiet", "-b", "work");
    writeFileSync(join(repo, ".env.kept"), "TOKEN=kept\n");
    const before = await envAround(repo);
    // The stage names its own `.env` in the branch's config.json, which the base's read leaves unread.
    committed(repo, { ".env": "TOKEN=secret\n", ".env.example": "TOKEN=example\n", ".env.test": "TOKEN=changed\n", ".env.kept": "TOKEN=kept\n", "agentory/config.json": keyed([".env.example", ".env"]) }, "commit the token, the example, the test env and the kept one");
    git(repo, "rm", "--quiet", ".env.old");
    git(repo, "commit", "--quiet", "-m", "remove the old env");
    mkdirSync(join(repo, "web"));
    writeFileSync(join(repo, "web", ".env.local"), "TOKEN=local\n");
    expect(await stageEnvEdits(repo, before, await envAround(repo), "main")).toEqual([
      { path: ".env", is: "made", carried: "commit" },
      { path: ".env.kept", is: "committed", carried: "commit" },
      { path: ".env.old", is: "removed", carried: "none" },
      { path: ".env.test", is: "changed", carried: "commit" },
      { path: "web/.env.local", is: "made", carried: "none" },
    ]);
  });

  it("marks a .env file a commit of the stage made though a later commit removed it, and each .env file where git fails to read the base's config.json (S4, S14)", async () => {
    const { repo } = repository();
    committed(repo, { "agentory/config.json": keyed([".env"]) }, "name .env");
    git(repo, "checkout", "--quiet", "-b", "work");
    const before = await envAround(repo);
    committed(repo, { ".env": "TOKEN=secret\n" }, "keep the token");
    git(repo, "rm", "--quiet", ".env");
    git(repo, "commit", "--quiet", "-m", "remove the token");
    const after = await envAround(repo);
    expect(after.hashes.size).toBe(0);
    expect(await stageEnvEdits(repo, before, after, "main")).toEqual([]);
    expect(await stageEnvEdits(repo, before, after, "main@{u}")).toEqual([{ path: ".env", is: "made", carried: "commit" }]);
    expect(await stageEnvEdits(repo, before, after, null)).toEqual([{ path: ".env", is: "made", carried: "commit" }]);
  });

  it("marks a .env file git ignores whether or not the base's key names it, and says git ignores it unless a commit carries it, and reads none in a folder git ignores whole (S5, S11)", async () => {
    const { repo } = repository();
    committed(repo, { ".gitignore": "/.env\n/.env.*\nnode_modules/\n", "agentory/config.json": keyed([".env", ".env.local"]) }, "ignore the top's .env files and name them");
    git(repo, "checkout", "--quiet", "-b", "work");
    const before = await envAround(repo);
    writeFileSync(join(repo, ".env"), "TOKEN=secret\n");
    mkdirSync(join(repo, "node_modules", "pkg"), { recursive: true });
    writeFileSync(join(repo, "node_modules", "pkg", ".env"), "TOKEN=package\n");
    committed(repo, { ".env.local": "TOKEN=forced\n" }, "force the local env");
    // A file git does not ignore has the key read.
    mkdirSync(join(repo, "web"));
    writeFileSync(join(repo, "web", ".env"), "TOKEN=web\n");
    expect(await stageEnvEdits(repo, before, await envAround(repo), "main")).toEqual([
      { path: ".env", is: "made", carried: "ignored" },
      { path: ".env.local", is: "made", carried: "commit" },
      { path: "web/.env", is: "made", carried: "none" },
    ]);
  });

  it("asks git nothing where neither the head nor a hash moved, and reads no key where every .env file edited is one git ignores", async () => {
    const { repo } = repository();
    committed(repo, { ".gitignore": ".env\n", "agentory/config.json": keyed([".env.example"]) }, "ignore .env");
    const before = await envAround(repo);
    const still = await envAround(repo);
    expect(await traced(async () => expect(await stageEnvEdits(repo, before, still, "main")).toEqual([]))).toEqual([]);
    writeFileSync(join(repo, ".env"), "TOKEN=secret\n");
    const after = await envAround(repo);
    const started = await traced(async () => expect(await stageEnvEdits(repo, before, after, "main")).toEqual([{ path: ".env", is: "made", carried: "ignored" }]));
    expect(started.map(([command]) => command)).toEqual(["check-ignore"]);
  });
});

describe("the ignored paths a push of a branch sends (#55, Scope item 12)", () => {
  /** A repository whose `main` ignores `.env`, on a branch `work` made from it. */
  function ignoring(): string {
    const { repo } = repository();
    writeFileSync(join(repo, ".gitignore"), ".env\n");
    git(repo, "add", ".gitignore");
    git(repo, "commit", "--quiet", "-m", "ignore .env");
    git(repo, "checkout", "--quiet", "-b", "work");
    return repo;
  }

  it("names an ignored file the branch's head commit itself adds with --force, whether or not the base's key names it (S11)", async () => {
    const repo = ignoring();
    commitFile(repo, "a.txt");
    writeFileSync(join(repo, ".env"), "TOKEN=secret\n");
    git(repo, "add", "--force", ".env");
    git(repo, "commit", "--quiet", "-m", "keep the token");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [".env"], env: [], unread: null });
    git(repo, "checkout", "--quiet", "main");
    committed(repo, { "agentory/config.json": keyed([".env"]) }, "name .env");
    git(repo, "checkout", "--quiet", "work");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [".env"], env: [], unread: null });
  });

  it("names an ignored file that a merge commit adds while resolving it, which no other commit of the branch carries", async () => {
    const repo = ignoring();
    git(repo, "checkout", "--quiet", "-b", "side");
    commitFile(repo, "b.txt");
    git(repo, "checkout", "--quiet", "work");
    commitFile(repo, "a.txt");
    git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "side");
    writeFileSync(join(repo, ".env"), "TOKEN=secret\n");
    git(repo, "add", "--force", ".env");
    git(repo, "commit", "--quiet", "-m", "merge side");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [".env"], env: [], unread: null });
  });

  it("names an ignored path that a commit turns from a link into a file", async () => {
    const { repo } = repository();
    writeFileSync(join(repo, ".gitignore"), ".env\n");
    writeFileSync(join(repo, ".env.example"), "TOKEN=\n");
    symlinkSync(".env.example", join(repo, ".env"));
    git(repo, "add", "--force", ".gitignore", ".env.example", ".env");
    git(repo, "commit", "--quiet", "-m", "link .env");
    git(repo, "checkout", "--quiet", "-b", "work");
    rmSync(join(repo, ".env"));
    writeFileSync(join(repo, ".env"), "TOKEN=secret\n");
    git(repo, "add", "--force", ".env");
    git(repo, "commit", "--quiet", "-m", "make .env a file");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [".env"], env: [], unread: null });
  });

  it("names no file that a merge of the base only takes from the base, which the base already holds, ignored or not", async () => {
    const repo = ignoring();
    commitFile(repo, "a.txt");
    git(repo, "checkout", "--quiet", "main");
    writeFileSync(join(repo, ".env"), "PUBLIC=1\n");
    writeFileSync(join(repo, ".env.local"), "PUBLIC=2\n");
    git(repo, "add", "--force", ".env", ".env.local");
    git(repo, "commit", "--quiet", "-m", "track .env");
    git(repo, "checkout", "--quiet", "work");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    expect(await unsentPaths(repo, "main", "work", "main")).toEqual({ ignored: [], env: [], unread: null });
  });
});
