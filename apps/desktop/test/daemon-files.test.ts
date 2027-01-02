// layer: logic
// A build's daemon files outside the app's folder (`src/main/daemon-files.ts`):
// the copy of a build's files into `builds/` of a run folder, the judgment of
// a folder that stands there, the removal of the copies no daemon runs from,
// the course of a start through them, and the hash of a copy's other files
// that the build writes into the daemon's script, and whether a daemon was
// started from inside the app's folder. Each case builds a stand-in app
// folder in a package's layout under a temporary folder of its own, and hands
// the course a stand-in for the start of a daemon, which notes the script it
// was handed and starts nothing. The cases that start a process stand in
// `daemon-files-starts.test.ts`, and the built daemon run from a copy, with the
// hash the build wrote into it, in `daemon-files-app.test.ts`.
import { createHash } from "node:crypto";
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildOf } from "../src/daemon/discovery";
import { DaemonEnded } from "../src/main/daemon-client";
import { buildsFolder, copyHash, copyRefusal, type DaemonStartActs, findOrStart, removeOtherCopies, startedInside } from "../src/main/daemon-files";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/**
 * A process id no process holds: past the largest id macOS gives, 99,999. A
 * copy a start left under a name with this id is one whose writer ended.
 */
const ENDED_WRITER = 4_194_303;

/** A temporary folder of the case's own, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-daemon-files-")));
  cleanups.push(() => rmSync(made, { recursive: true, force: true }));
  return made;
}

/** Writes `text` at `path` under `base`, making the folders above it. */
function put(base: string, path: string, text: string, mode = 0o644): void {
  mkdirSync(dirname(join(base, path)), { recursive: true });
  writeFileSync(join(base, path), text, { mode });
}

/**
 * The files a copy of the stand-in app folder holds, by their path from the
 * copy, with their text: the members of `dist/`, and each module the build
 * leaves out that the folder holds.
 */
const COPIED = {
  "daemon.js": "the daemon's script",
  "chain.js": "the chain command",
  "held-stop.js": "the second thread of a stop",
  "ignored-files.js": "the thread that reads the files git ignores",
  "record-filter.js": "the program a crafter's git stores the records by",
  "bundle/agents/crafter.md": "a role's definition",
  "bundle/workflows/owl-chain.json": "the Owl Chain",
  "node_modules/node-pty/package.json": "node-pty's package",
  "node_modules/node-pty/build/Release/pty.node": "node-pty's native file",
  "node_modules/node-pty/build/Release/spawn-helper": "node-pty's helper",
  "node_modules/ws/package.json": "ws's package",
  "node_modules/ws/index.js": "ws's code",
};

/**
 * A stand-in app folder in a package's layout, under `base`: `dist/` with the
 * members a copy holds beside a source map, the main process's script and the
 * page, and `node_modules/` with node-pty, whose helper can be run, `ws` as a
 * link to a folder elsewhere, as pnpm lays a checkout's modules out, and a
 * module no daemon loads. `daemon` is the text of its daemon's script.
 */
function standInApp(base: string, daemon = COPIED["daemon.js"]): string {
  const app = join(base, "app");
  for (const [path, text] of Object.entries(COPIED)) {
    if (path.startsWith("node_modules/ws/")) put(join(base, "store"), path.slice("node_modules/".length), text);
    else if (path.startsWith("node_modules/")) put(app, path, text, path.endsWith("spawn-helper") ? 0o755 : 0o644);
    else put(join(app, "dist"), path, path === "daemon.js" ? daemon : text);
  }
  symlinkSync(join(base, "store", "ws"), join(app, "node_modules", "ws"));
  for (const path of ["dist/daemon.js.map", "dist/chain.js.map", "dist/main.js", "dist/index.html", "node_modules/electron-store/index.js"]) put(app, path, `${path}, which no copy holds`);
  return app;
}

/** Every file under a folder, by its path from the folder, with its text. */
function filesOf(top: string): Record<string, string> {
  const found: Record<string, string> = {};
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found[relative(top, path)] = readFileSync(path, "utf8");
    }
  };
  walk(top);
  return found;
}

/** The build of a daemon's script that holds `text`, as `buildOf` names it. */
function sha(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/** The names under the run folder's `builds/`, sorted. */
function buildsOf(runDir: string): string[] {
  return readdirSync(buildsFolder(runDir)).sort();
}

/** What a start of the cases gives: the script it was handed, as `daemon.json` names it. */
type Found = { script?: string };

/**
 * The acts of a packaged app on `app` and `runDir`, where no daemon answers
 * unless `answering` is given, and whose start notes the script it was handed
 * in `started` and gives a daemon that runs it, or does what `start` does.
 */
function acts(app: string, runDir: string, given: { answering?: Found; packaged?: boolean; start?: (script: string) => Promise<Found> } = {}): { acts: DaemonStartActs<Found>; started: string[] } {
  const started: string[] = [];
  return {
    started,
    acts: {
      appDir: app,
      runDir,
      packaged: given.packaged ?? true,
      answering: async () => given.answering,
      start: async (script) => {
        started.push(script);
        return given.start ? given.start(script) : { script };
      },
    },
  };
}

describe("findOrStart in a packaged app", () => {
  it("makes a whole copy of the app's build in builds/<build> of the run folder where no daemon answers and no copy stands, and starts the daemon from its script: the copy holds the script, the chain command, the second thread of a stop, the thread that reads the files git ignores, the role bundle and each module the build leaves out that the app holds, as files with their sources' bytes, and no source map, no other file of dist/ and no other module", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const build = buildOf(join(app, "dist", "daemon.js")) ?? "";
    const { acts: given, started } = acts(app, runDir);

    const found = await findOrStart(given);

    const copy = join(buildsFolder(runDir), build);
    expect(started).toEqual([join(copy, "daemon.js")]);
    expect(found).toEqual({ script: join(copy, "daemon.js") });
    expect(buildsOf(runDir)).toEqual([build]);
    expect(filesOf(copy)).toEqual(COPIED);
    // The module pnpm links is a folder of the copy's own, so nothing of the copy reads the app's folder.
    expect(lstatSync(join(copy, "node_modules", "ws")).isDirectory()).toBe(true);
    expect(statSync(join(copy, "node_modules", "node-pty", "build", "Release", "spawn-helper")).mode & 0o777).toBe(0o755);
  });

  it("starts a later daemon from the copy that stands, whose script has the bytes of the app's own, and writes no file under it or beside it", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    await findOrStart(acts(app, runDir).acts);
    const copy = join(buildsFolder(runDir), buildOf(join(app, "dist", "daemon.js")) ?? "");
    // A file the app's folder does not hold: a copy written again would not keep it.
    put(copy, "kept.txt", "a file no copy holds");
    const before = filesOf(copy);
    const times = Object.keys(before).map((path) => statSync(join(copy, path)).mtimeMs);
    // A folder's time of change moves where an entry is made or removed in it, as a copy written beside this one and removed again would do.
    const buildsTime = statSync(buildsFolder(runDir)).mtimeMs;

    const { acts: given, started } = acts(app, runDir);
    await findOrStart(given);

    expect(started).toEqual([join(copy, "daemon.js")]);
    expect(filesOf(copy)).toEqual(before);
    expect(Object.keys(before).map((path) => statSync(join(copy, path)).mtimeMs)).toEqual(times);
    expect(statSync(buildsFolder(runDir)).mtimeMs).toBe(buildsTime);
  });

  it("runs no daemon from a folder an interrupted start left with some of the members under a name that is no build's, and makes the whole copy beside it", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const build = buildOf(join(app, "dist", "daemon.js")) ?? "";
    const left = join(buildsFolder(runDir), `.partial-${ENDED_WRITER}-0a1b`);
    put(left, "daemon.js", COPIED["daemon.js"]);
    put(left, "chain.js", COPIED["chain.js"]);
    const { acts: given, started } = acts(app, runDir);

    await findOrStart(given);

    expect(started).toEqual([join(buildsFolder(runDir), build, "daemon.js")]);
    expect(filesOf(join(buildsFolder(runDir), build))).toEqual(COPIED);
  });

  it.each([
    ["whose script is absent", (copy: string) => rmSync(join(copy, "daemon.js"))],
    ["whose script cannot be read", (copy: string) => chmodSync(join(copy, "daemon.js"), 0o000)],
    ["whose script has other bytes than the app's own", (copy: string) => writeFileSync(join(copy, "daemon.js"), "another build's script")],
  ])("runs no daemon from a folder under the app's build's name %s, and starts the daemon from a whole copy put in its place", async (_state, spoil) => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    await findOrStart(acts(app, runDir).acts);
    const copy = join(buildsFolder(runDir), buildOf(join(app, "dist", "daemon.js")) ?? "");
    spoil(copy);
    const { acts: given, started } = acts(app, runDir);

    await findOrStart(given);

    expect(started).toEqual([join(copy, "daemon.js")]);
    expect(filesOf(copy)).toEqual(COPIED);
    expect(buildsOf(runDir)).toEqual([buildOf(join(app, "dist", "daemon.js"))]);
  });

  it("starts no daemon, not from the app's own folder either, where it may not write under builds/, and rejects with a sentence that names the folder and what refused", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const builds = buildsFolder(runDir);
    mkdirSync(builds, { recursive: true });
    chmodSync(builds, 0o500);
    cleanups.push(() => chmodSync(builds, 0o700));
    const { acts: given, started } = acts(app, runDir);

    const refused = await findOrStart(given).then(
      () => new Error("findOrStart resolved"),
      (error: unknown) => error as Error,
    );

    // The copy's own folder takes a random name, so the sentence is matched up to it and from its end.
    const opening = copyRefusal(builds, `EACCES: permission denied, mkdir '${builds}/.partial-${process.pid}-`);
    expect(opening.startsWith(`Owlery could not copy the files of its background process into ${builds}, so it started none: `)).toBe(true);
    expect(refused.message.startsWith(opening)).toBe(true);
    expect(refused.message.slice(opening.length)).toMatch(/^[0-9a-f]{12}'$/u);
    expect(started).toEqual([]);
    expect(readdirSync(builds)).toEqual([]);
  });

  it("rejects with a sentence that names the app's script where that script cannot be read, and starts no daemon", async () => {
    const base = folder();
    const app = standInApp(base);
    rmSync(join(app, "dist", "daemon.js"));
    const runDir = join(base, "run");
    const { acts: given, started } = acts(app, runDir);

    await expect(findOrStart(given)).rejects.toThrow(`Owlery could not copy the files of its background process into ${buildsFolder(runDir)}, so it started none: ${join(app, "dist", "daemon.js")} cannot be read`);
    expect(started).toEqual([]);
    expect(existsSync(buildsFolder(runDir))).toBe(false);
  });

  it("leaves no part of its own copy where a member cannot be copied, rejects with a sentence that names what refused, and starts no daemon", async () => {
    const base = folder();
    const app = standInApp(base);
    rmSync(join(app, "dist", "chain.js"));
    const runDir = join(base, "run");
    const { acts: given, started } = acts(app, runDir);

    await expect(findOrStart(given)).rejects.toThrow(`Owlery could not copy the files of its background process into ${buildsFolder(runDir)}, so it started none: ENOENT: no such file or directory, stat '${join(app, "dist", "chain.js")}'`);
    expect(started).toEqual([]);
    expect(buildsOf(runDir)).toEqual([]);
  });

  it("removes the copy where the process it started from it ended before it answered, rejects with the start's error, and makes the copy again at the next start", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const copy = join(buildsFolder(runDir), buildOf(join(app, "dist", "daemon.js")) ?? "");
    const ended = new DaemonEnded("the daemon did not start (exit code 1)");

    await expect(findOrStart(acts(app, runDir, { start: () => Promise.reject(ended) }).acts)).rejects.toBe(ended);
    expect(existsSync(copy)).toBe(false);

    const { acts: given, started } = acts(app, runDir);
    await findOrStart(given);
    expect(started).toEqual([join(copy, "daemon.js")]);
    expect(filesOf(copy)).toEqual(COPIED);
  });

  it("keeps the copy where the start failed with a process that lives and did not answer in time", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const copy = join(buildsFolder(runDir), buildOf(join(app, "dist", "daemon.js")) ?? "");
    const late = new Error("the daemon did not start");

    await expect(findOrStart(acts(app, runDir, { start: () => Promise.reject(late) }).acts)).rejects.toBe(late);

    expect(filesOf(copy)).toEqual(COPIED);
  });
});

describe("findOrStart: the copies no daemon runs from", () => {
  /** A whole copy of another build under the run folder's `builds/`, and its script. */
  function otherCopy(runDir: string, text: string): string {
    const copy = join(buildsFolder(runDir), sha(text));
    put(copy, "daemon.js", text);
    put(copy, "node_modules/ws/index.js", "ws's code");
    return join(copy, "daemon.js");
  }

  it("keeps the copy the daemon that answers was started from, makes no copy of its own and starts nothing, and removes every other folder under builds/, a half copy whose writer ended among them", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const kept = otherCopy(runDir, "a kept daemon's script");
    otherCopy(runDir, "an older daemon's script");
    put(join(buildsFolder(runDir), `.partial-${ENDED_WRITER}-0a1b`), "daemon.js", COPIED["daemon.js"]);
    const { acts: given, started } = acts(app, runDir, { answering: { script: kept } });

    expect(await findOrStart(given)).toEqual({ script: kept });

    expect(started).toEqual([]);
    expect(buildsOf(runDir)).toEqual([sha("a kept daemon's script")]);
  });

  it("keeps the copy of the daemon it started alone", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    otherCopy(runDir, "an older daemon's script");

    await findOrStart(acts(app, runDir).acts);

    expect(buildsOf(runDir)).toEqual([buildOf(join(app, "dist", "daemon.js"))]);
  });

  it.each([
    ["names no script, as a daemon of an earlier build", {}],
    ["names a script outside builds/, as a daemon started from a checkout", { script: "/Users/person/owlery/apps/desktop/dist/daemon.js" }],
    ["names a script in a folder of a build's name outside builds/, as a daemon started from the copy of another run folder", { script: `/Users/person/elsewhere/run/builds/${sha("an older daemon's script")}/daemon.js` }],
  ])("keeps no folder under builds/ where the daemon that answers %s", async (_daemon, answering: Found) => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    otherCopy(runDir, "an older daemon's script");
    put(join(buildsFolder(runDir), `.partial-${ENDED_WRITER}-0a1b`), "daemon.js", COPIED["daemon.js"]);

    await findOrStart(acts(app, runDir, { answering }).acts);

    expect(buildsOf(runDir)).toEqual([]);
  });

  it("leaves a copy that a living process is writing, and removes one whose writer ended", async () => {
    const base = folder();
    const runDir = join(base, "run");
    const kept = otherCopy(runDir, "a kept daemon's script");
    const writing = `.partial-${process.pid}-0a1b`;
    put(join(buildsFolder(runDir), writing), "daemon.js", COPIED["daemon.js"]);
    put(join(buildsFolder(runDir), `.partial-${ENDED_WRITER}-2c3d`), "daemon.js", COPIED["daemon.js"]);

    await removeOtherCopies(runDir, kept);

    expect(buildsOf(runDir)).toEqual([writing, sha("a kept daemon's script")].sort());
  });

  it("starts both of two starts on one run folder at once from the one whole copy, and leaves no other folder under builds/", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    const copy = join(buildsFolder(runDir), buildOf(join(app, "dist", "daemon.js")) ?? "");
    const first = acts(app, runDir);
    const second = acts(app, runDir);

    await Promise.all([findOrStart(first.acts), findOrStart(second.acts)]);

    expect([...first.started, ...second.started]).toEqual([join(copy, "daemon.js"), join(copy, "daemon.js")]);
    expect(buildsOf(runDir)).toEqual([buildOf(join(app, "dist", "daemon.js"))]);
    expect(filesOf(copy)).toEqual(COPIED);
  });
});

describe("findOrStart in an app started from a checkout", () => {
  it("starts the daemon from the app's own dist/daemon.js and writes nothing under builds/", async () => {
    const base = folder();
    const app = standInApp(base);
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { acts: given, started } = acts(app, runDir, { packaged: false });

    await findOrStart(given);

    expect(started).toEqual([join(app, "dist", "daemon.js")]);
    expect(readdirSync(runDir)).toEqual([]);
  });
});

describe("copyHash", () => {
  /** The hash of a stand-in app folder's copy, read from its `dist/` and its `node_modules/`. */
  const hashOf = (app: string): string => copyHash(join(app, "dist"), join(app, "node_modules"));

  it.each<[string, (app: string, base: string) => void]>([
    ["a byte of the chain command", (app) => put(app, "dist/chain.js", "the chain command, changed")],
    ["a byte of a file of the role bundle", (app) => put(app, "dist/bundle/agents/crafter.md", "a role's definition, changed")],
    ["a byte of the second thread of a stop", (app) => put(app, "dist/held-stop.js", "the second thread of a stop, changed")],
    ["a byte of the program a crafter's git stores the records by", (app) => put(app, "dist/record-filter.js", "the program a crafter's git stores the records by, changed")],
    ["a byte of the thread that reads the files git ignores", (app) => put(app, "dist/ignored-files.js", "the thread that reads the files git ignores, changed")],
    ["a file added to the role bundle", (app) => put(app, "dist/bundle/agents/proofer.md", "a role's definition")],
    ["a file removed from the role bundle", (app) => rmSync(join(app, "dist/bundle/workflows/owl-chain.json"))],
    ["a file of the role bundle renamed", (app) => renameSync(join(app, "dist/bundle/agents/crafter.md"), join(app, "dist/bundle/agents/framer.md"))],
    ["a byte of node-pty's native file", (app) => put(app, "node_modules/node-pty/build/Release/pty.node", "node-pty's native file, changed")],
    ["a byte of a module the app reaches through a symbolic link", (_app, base) => put(join(base, "store"), "ws/index.js", "ws's code, changed")],
    ["a module the build leaves out that stands in this app alone", (app) => put(app, "node_modules/bufferutil/index.js", "bufferutil's code")],
  ])("changes with %s", (_what, change) => {
    const base = folder();
    const app = standInApp(base);
    const before = hashOf(app);
    change(app, base);
    expect(hashOf(app)).not.toBe(before);
  });

  it("reads no byte of daemon.js, and none of a source map, another file of dist/ or another module", () => {
    const app = standInApp(folder());
    const before = hashOf(app);
    for (const path of ["dist/daemon.js", "dist/chain.js.map", "dist/main.js", "node_modules/electron-store/index.js"]) put(app, path, `${path}, changed`);
    expect(hashOf(app)).toBe(before);
  });

  it("gives one hash for two stand-in app folders of the same files at two places, as 64 hexadecimal characters", () => {
    const one = hashOf(standInApp(folder()));
    expect(one).toMatch(/^[0-9a-f]{64}$/u);
    expect(hashOf(standInApp(folder()))).toBe(one);
  });
});

describe("startedInside", () => {
  it("reads a daemon whose script stands under the app's folder, or whose daemon.json names none, as one started from inside it, and one whose script stands outside it, a folder beside it of a longer name among them, as one that was not (S9)", () => {
    const app = "/Applications/Owlery.app";
    expect(startedInside("/Applications/Owlery.app/Contents/Resources/app/dist/daemon.js", app)).toBe(true);
    expect(startedInside(undefined, app)).toBe(true);
    expect(startedInside("/Users/someone/Library/Application Support/Owlery/run/builds/abc/daemon.js", app)).toBe(false);
    expect(startedInside("/Applications/Owlery.app.old/Contents/Resources/app/dist/daemon.js", app)).toBe(false);
    expect(startedInside("/Applications/..Owlery/daemon.js", "/Applications")).toBe(true);
    expect(startedInside(app, app)).toBe(false);
    expect(startedInside("/Applications", app)).toBe(false);
  });
});
