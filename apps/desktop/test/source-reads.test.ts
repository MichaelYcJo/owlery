// layer: process
// Reading a source repository with the person's git
// (`src/daemon/source-reads.ts`): the commit its `HEAD` names, what a commit
// holds under the two folders with the bytes of each plain file within the
// bound, a commit no branch's tip names fetched by its id, a source that
// cannot be read, one that never answers, which the limit and the close each
// end, the one git that reads a commit's files and the bound on what it
// keeps, and the checkout's commit. Every source is a repository the case
// makes, read at its `file://` address, and the one that never answers is a
// socket of the case's own process on the loopback.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { type Server, type Socket, createServer } from "node:net";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { SOURCE_READ_MS, SourceReads, SourceUnread } from "../src/daemon/source-reads";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A wait for a state the case reads, up to `ms`. */
async function until(holds: () => boolean, ms = 10_000): Promise<void> {
  const end = Date.now() + ms;
  while (!holds()) {
    if (Date.now() > end) throw new Error("the state did not come");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/** A source repository that holds a workflow with a document, a binary file and a link in its folder, a file past the bound, a module, and a file outside the two folders, each committed. */
function source() {
  const made = temporaryRepository("source");
  cleanups.push(made.remove);
  const at = (path: string): string => join(made.repo, path);
  mkdirSync(at("agentory/workflows/w"), { recursive: true });
  mkdirSync(at("agentory/inspectors"), { recursive: true });
  writeFileSync(at("agentory/workflows/w.json"), '{ "workflow": "w" }\n');
  writeFileSync(at("agentory/workflows/w/guide.md"), "# Guide\n");
  writeFileSync(at("agentory/workflows/w/logo.bin"), Buffer.from([0, 255, 10, 128]));
  writeFileSync(at("agentory/workflows/w/big.md"), Buffer.alloc(REPOSITORY_FILE_BYTES + 1, 97));
  symlinkSync("guide.md", at("agentory/workflows/w/link.md"));
  writeFileSync(at("agentory/inspectors/m.json"), '{ "inspector": "m" }\n');
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "shared");
  const first = git(made.repo, "rev-parse", "HEAD").trim();
  writeFileSync(at("agentory/workflows/w/guide.md"), "# Guide, again\n");
  git(made.repo, "commit", "--quiet", "--all", "-m", "again");
  // The source serves a part of a commit, as GitHub does, so a read has its files only where it fetches them by their ids.
  git(made.repo, "config", "uploadpack.allowFilter", "true");
  return { ...made, address: `file://${made.repo}`, first, head: git(made.repo, "rev-parse", "HEAD").trim() };
}

/** A server on the loopback that takes every connection and never answers, so git waits on its first exchange; each socket it took, and whether each has closed. */
async function silent(): Promise<{ address: string; sockets: { socket: Socket; closed: boolean }[] }> {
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
  cleanups.push(
    () =>
      new Promise<void>((resolve) => {
        for (const { socket } of sockets) socket.destroy();
        server.close(() => resolve());
      }),
  );
  const { port } = server.address() as { port: number };
  return { address: `https://127.0.0.1:${String(port)}/shared`, sockets };
}

describe("a read of a source", () => {
  it("gives the commit the source's HEAD names, and what it holds under the two folders: each file with its mode, object and size, the bytes of each plain file within the bound, and none of a link, of a file past the bound or of a path outside the folders (H3, row 6)", async () => {
    const made = source();
    const reads = new SourceReads();
    // The store is made under the system's temporary folder, which the case points at a folder of its own to see it removed.
    const temporary = join(made.base, "temporary");
    mkdirSync(temporary);
    const before = process.env.TMPDIR;
    process.env.TMPDIR = temporary;
    cleanups.push(() => {
      process.env.TMPDIR = before;
    });
    const read = await reads.read(async (store) => {
      expect(readdirSync(temporary)).toHaveLength(1);
      const head = await store.head(made.address);
      await store.fetch(made.address, [head]);
      return { head, tree: await store.tree(made.address, head, true) };
    });
    expect(readdirSync(temporary)).toEqual([]);
    expect(read.head).toBe(made.head);
    expect([...read.tree.keys()].sort()).toEqual(["agentory/inspectors/m.json", "agentory/workflows/w.json", "agentory/workflows/w/big.md", "agentory/workflows/w/guide.md", "agentory/workflows/w/link.md", "agentory/workflows/w/logo.bin"]);
    expect(read.tree.get("agentory/workflows/w/guide.md")).toEqual({ mode: "100644", object: git(made.repo, "rev-parse", "HEAD:agentory/workflows/w/guide.md").trim(), bytes: 15, content: Buffer.from("# Guide, again\n") });
    expect(read.tree.get("agentory/workflows/w/logo.bin")?.content).toEqual(Buffer.from([0, 255, 10, 128]));
    expect(read.tree.get("agentory/workflows/w/big.md")).toMatchObject({ mode: "100644", bytes: REPOSITORY_FILE_BYTES + 1, content: null });
    expect(read.tree.get("agentory/workflows/w/link.md")).toMatchObject({ mode: "120000", content: null });
    expect(read.tree.get("agentory/inspectors/m.json")?.content?.toString("utf8")).toBe('{ "inspector": "m" }\n');
  });

  it("fetches a commit no branch's tip names by its id, with its trees and no file where the read asks for none (H5)", async () => {
    const made = source();
    const tree = await new SourceReads().read(async (store) => {
      await store.fetch(made.address, [made.first]);
      return store.tree(made.address, made.first, false);
    });
    expect(tree.get("agentory/workflows/w/guide.md")).toEqual({ mode: "100644", object: git(made.repo, "rev-parse", `${made.first}:agentory/workflows/w/guide.md`).trim(), bytes: 0, content: null });
  });

  it("refuses a source git cannot read with a sentence that names the address and git's first line, and a commit the source does not hold (row 3)", async () => {
    const made = source();
    const reads = new SourceReads();
    const missing = `file://${join(made.base, "none")}`;
    const refused = await reads.read((store) => store.head(missing)).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(SourceUnread);
    expect((refused as SourceUnread).message).toMatch(new RegExp(`^\`${missing}\` could not be read: '.*none' does not appear to be a git repository\\.$`, "u"));
    expect((refused as SourceUnread).ended).toBe(false);
    // A source that serves no part of a commit warns of it first, and the sentence takes git's fatal line after the warning.
    git(made.repo, "config", "--unset", "uploadpack.allowFilter");
    const gone = await reads.read((store) => store.fetch(made.address, ["0".repeat(40)])).catch((error: unknown) => error);
    expect(gone).toBeInstanceOf(SourceUnread);
    expect((gone as SourceUnread).message).toMatch(new RegExp(`^\`${made.address}\` could not be read: .*not our ref 0{40}\\.$`, "u"));
  });

  it("ends a read the source does not answer at the limit, with the sentence that says so, and asks nothing on a terminal (row 3)", async () => {
    const { address, sockets } = await silent();
    const reads = new SourceReads({ limitMs: 500 });
    const refused = await reads.read((store) => store.head(address)).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(SourceUnread);
    expect((refused as SourceUnread).message).toBe(`\`${address}\` could not be read: git did not answer in 0.5 seconds and was ended.`);
    expect((refused as SourceUnread).ended).toBe(true);
    await until(() => sockets.length > 0 && sockets.every((held) => held.closed));
    expect(SOURCE_READ_MS).toBe(30_000);
  });

  it("ends the git of a read under way at the close and resolves the close once it has exited; a read asked for after the close runs no git (row 12)", async () => {
    const { address, sockets } = await silent();
    const reads = new SourceReads();
    let settled = false;
    const reading = reads.read((store) => store.head(address)).catch((error: unknown) => error);
    void reading.then(() => (settled = true));
    await until(() => sockets.length > 0);
    await reads.close();
    // The close resolved once the read had ended.
    await Promise.resolve();
    expect(settled).toBe(true);
    const refused = await reading;
    expect(refused).toBeInstanceOf(SourceUnread);
    expect((refused as SourceUnread).message).toBe(`\`${address}\` could not be read: Owlery closed during the read.`);
    // Git's group was ended before the close resolved, so its socket closes without the case ending it.
    await until(() => sockets.every((held) => held.closed), 3_000);
    const after = await reads.read((store) => store.head(address)).catch((error: unknown) => error);
    expect((after as SourceUnread).message).toBe("Owlery is closing, so no source is read.");
    expect(sockets).toHaveLength(1);
  });

  it("reads every file of a commit with one git however many it holds, and passes the ids it fetches on git's input, so neither the processes nor the command line grow with the files", async () => {
    const made = temporaryRepository("source");
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory/workflows/w"), { recursive: true });
    for (let each = 0; each < 40; each++) writeFileSync(join(made.repo, `agentory/workflows/w/doc-${String(each)}.md`), `doc ${String(each)}\n`);
    writeFileSync(join(made.repo, "agentory/workflows/w.json"), '{ "workflow": "w" }\n');
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "many files");
    git(made.repo, "config", "uploadpack.allowFilter", "true");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const address = `file://${made.repo}`;
    // A git of the case's own stands first on the PATH, writes each command it is given to a log, and runs the git it stands in for.
    const shim = join(made.base, "shim");
    const log = join(made.base, "git.log");
    mkdirSync(shim);
    const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    writeFileSync(join(shim, "git"), `#!/bin/sh\nprintf '%s\\n' "$*" >> '${log}'\nexec '${real}' "$@"\n`, { mode: 0o755 });
    const path = process.env.PATH;
    process.env.PATH = `${shim}:${path ?? ""}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    const reads = new SourceReads();
    const tree = await reads.read(async (store) => {
      await store.fetch(address, [head]);
      return store.tree(address, head, true);
    });
    expect(tree.get("agentory/workflows/w/doc-39.md")?.content?.toString("utf8")).toBe("doc 39\n");
    expect([...tree.values()].filter((file) => file.content !== null)).toHaveLength(41);
    const ran = readFileSync(log, "utf8").trim().split("\n");
    expect(ran.filter((line) => line.startsWith("cat-file"))).toEqual(["cat-file --batch"]);
    const fetches = ran.filter((line) => line.startsWith("fetch "));
    expect(fetches).toHaveLength(2);
    for (const line of fetches) expect(line.endsWith(` --stdin ${address}`), line).toBe(true);
    expect((await reads.checkoutTree(made.repo, head)).get("agentory/workflows/w/doc-0.md")?.content?.toString("utf8")).toBe("doc 0\n");
    // A commit that holds no plain file under the two folders starts no git to read files.
    expect(await reads.checkoutTree(made.repo, git(made.repo, "rev-parse", "HEAD~1").trim())).toEqual(new Map());
    expect(readFileSync(log, "utf8").trim().split("\n").filter((line) => line.startsWith("cat-file"))).toEqual(["cat-file --batch", "cat-file --batch"]);
  });

  it("refuses a commit whose plain files under the two folders pass 64 MiB, the most of them a read keeps, with the sentence that says so", async () => {
    const made = temporaryRepository("source");
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory/inspectors/m"), { recursive: true });
    for (let each = 0; each < 65; each++) {
      const bytes = Buffer.alloc(REPOSITORY_FILE_BYTES, 97);
      bytes.write(`file ${String(each)}\n`);
      writeFileSync(join(made.repo, `agentory/inspectors/m/part-${String(each)}.md`), bytes);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "65 MiB of files");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const refused = await new SourceReads().checkoutTree(made.repo, head).catch((error: unknown) => error);
    expect((refused as Error).message).toBe(`The files under \`agentory/workflows/\` and \`agentory/inspectors/\` at the commit \`${head}\` hold more than 64 MiB, which is more than Owlery reads of one commit.`);
  });

  it("reads the checkout's commit with the bytes of each file within the bound, and nothing for a checkout with no commit", async () => {
    const made = source();
    const reads = new SourceReads();
    const tree = await reads.checkoutTree(made.repo, made.first);
    expect(tree.get("agentory/workflows/w/guide.md")?.content?.toString("utf8")).toBe("# Guide\n");
    expect(tree.has("README.md")).toBe(false);
    expect(await reads.checkoutTree(made.repo, null)).toEqual(new Map());
  });
});
