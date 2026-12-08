// layer: process
// The run's world store (`test/world-store.ts`): a world that several files
// of a run name is built once, by the first file that asks for it, and each
// file copies that build; a build that failed, or whose process ended, fails
// every other asker and is built no more; the key a shared build is stored
// under, and what it refuses; a shared world's two arms in a file; and the
// launcher's part, which names the store to the run inside its own folder
// and removes each world the store holds once vitest has exited, whether it
// ended by itself or after a signal (issue #1020). Two askers of one process
// stand in for two files of a run: an asker is known by the process id it
// gives, so a case names another process where an asker is one.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { removeWorlds } from "../scripts/test-in-electron.mjs";
import { ownPath } from "./own-repository";
import { bare, declaredBuild, rootedBuild } from "./pr-check-cases";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { WORLDS, BASE, exportedBy, storedWorld, worldKey, placeOf } from "./world-store";
import { copyWorld, readWorld, sharedWorld } from "./worlds";

const APP_DIR = realpathSync(join(__dirname, ".."));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

function folder(name: string): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), `owlery-${name}-`)));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A build of a world of one file that names its folder, whose value holds a field JSON does not write, and which notes the folder of each world it built; each world is removed at the case's end. */
function noted(label: string) {
  const bases: string[] = [];
  const build = async () => {
    const base = folder("work-items");
    writeFileSync(join(base, "names"), base);
    bases.push(base);
    return { base, label, unwritten: undefined };
  };
  return { build, bases };
}

/** The process id of a process that has ended. */
const ended = (): number => {
  const { pid } = spawnSync("true");
  if (pid === undefined) throw new Error("`true` was not started");
  return pid;
};

describe("the run's world store", () => {
  it("builds a world once where three files of a run ask for its key, two at once and one after, and each takes a copy of that build (A13)", async () => {
    const store = folder("world-store");
    const { build, bases } = noted("built");
    const key = worldKey("chain-run.ts", "stageWorld", ["built"]);
    const [first, second] = await Promise.all([storedWorld(store, key, build, readWorld), storedWorld(store, key, build, readWorld)]);
    const third = await storedWorld(store, key, build, readWorld);
    expect([bases.length, first.value.base]).toEqual([1, bases[0]]);
    expect([second, third]).toEqual([first, first]);
    // The file that built it takes the read as JSON gives it to every other file.
    expect([first, second, third].map(({ value }) => Object.keys(value))).toEqual([["base", "label"], ["base", "label"], ["base", "label"]]);
    const copy = copyWorld(third, cleanups);
    expect([copy.base === first.value.base, readFileSync(join(copy.base, "names"), "utf8")]).toEqual([false, copy.base]);
  });

  it("builds once each world two files name with different arguments, and copies neither for the other (A13)", async () => {
    const store = folder("world-store");
    const built = noted("built");
    const cleared = noted("cleared");
    const ofBuilt = await storedWorld(store, worldKey("chain-run.ts", "stageWorld", ["built"]), built.build, readWorld);
    const ofCleared = await storedWorld(store, worldKey("chain-run.ts", "stageWorld", ["cleared"]), cleared.build, readWorld);
    const again = await storedWorld(store, worldKey("chain-run.ts", "stageWorld", ["cleared"]), built.build, readWorld);
    expect([built.bases.length, cleared.bases.length]).toEqual([1, 1]);
    expect([ofBuilt.value.label, ofCleared.value.label, again.value.label]).toEqual(["built", "cleared", "cleared"]);
  });

  it("fails each other asker of a build that threw, naming the build and its arguments with the error, and builds it no more (A14)", async () => {
    const store = folder("world-store");
    const key = worldKey("chain-run.ts", "stageWorld", ["cleared", ["Cleared work"], { gate: null }]);
    let builds = 0;
    const broken = async (): Promise<{ base: string }> => {
      builds++;
      await new Promise((done) => setTimeout(done, 100));
      throw new Error("the build broke");
    };
    const said = `The shared world chain-run.ts#stageWorld("cleared",["Cleared work"],{"gate":null}) failed in the file that built it, and no file of this run builds it again: the build broke`;
    const [first, waiting] = await Promise.allSettled([storedWorld(store, key, broken, readWorld), storedWorld(store, key, broken, readWorld)]);
    const later = storedWorld(store, key, broken, readWorld);
    await expect(later).rejects.toThrow(said);
    expect([first.status === "rejected" && String(first.reason), waiting.status === "rejected" && String(waiting.reason), builds]).toEqual(["Error: the build broke", `Error: ${said}`, 1]);
  });

  it("fails an asker whose build's process ended before the build finished, naming that process, and builds it no more (A14)", async () => {
    const store = folder("world-store");
    const key = worldKey("daemon-run.ts", "paneWorkWorld", []);
    const pid = ended();
    // The building file's process ended in its build: its claim stands, and no world or failure follows it.
    void storedWorld(store, key, () => new Promise<{ base: string }>(() => {}), readWorld, { pid });
    const { build, bases } = noted("pane work");
    await expect(storedWorld(store, key, build, readWorld)).rejects.toThrow(`The shared world daemon-run.ts#paneWorkWorld() was not built: the process ${String(pid)} that built it ended before its build finished, and no file of this run builds it again.`);
    expect(bases).toEqual([]);
  });
});

describe("the place of a world in a store", () => {
  it("is refused in a store that is no absolute path, which no launcher names", async () => {
    const { build, bases } = noted("nowhere");
    for (const store of ["", "worlds"]) await expect(storedWorld(store, worldKey("daemon-run.ts", "paneWorkWorld", []), build, readWorld)).rejects.toThrow(`A world store is an absolute path the launcher names in OWLERY_TEST_WORLDS, and the store given is ${JSON.stringify(store)}.`);
    expect(bases).toEqual([]);
  });
});

describe("the key of a shared build", () => {
  it("is the module's path from apps/desktop/test, the build's name and its arguments as JSON, the same however the module's path is spelled", () => {
    expect(worldKey("chain-run.ts", "stageWorld", ["cleared", ["Cleared work"], { gate: null, bound: 3 }])).toBe('chain-run.ts#stageWorld("cleared",["Cleared work"],{"gate":null,"bound":3})');
    expect(worldKey("./daemon-run.ts", "paneWorkWorld", [])).toBe("daemon-run.ts#paneWorkWorld()");
  });

  it("is refused where the arguments hold a value JSON cannot write, naming where it stands, and where the module stands outside apps/desktop/test", () => {
    const refused: [unknown[], string][] = [
      [[undefined], "undefined at the arguments[0]"],
      [[() => 1], "a function at the arguments[0]"],
      [[Number.NaN], "NaN at the arguments[0]"],
      [[{ at: new Date(0) }], "a Date at the arguments[0].at"],
      [[new Map()], "a Map at the arguments[0]"],
      [[new Array<number>(1)], "a hole at the arguments[0][0]"],
      [[{ [Symbol("own")]: 1 }], "a symbol key at the arguments[0]"],
      [[BigInt(1)], "a bigint at the arguments[0]"],
    ];
    for (const [args, found] of refused) expect(() => worldKey("chain-run.ts", "stageWorld", args)).toThrow(`A shared world of chain-run.ts#stageWorld is given ${found}, which JSON cannot write, so no other file could name the same build: a world built from it is its file's own, world(build).`);
    expect(() => worldKey("../scripts/layers.mjs", "filesAtOnce", [])).toThrow("A shared world names its build's module ../scripts/layers.mjs, which is no module of apps/desktop/test.");
  });

  it("names a build its module exports under the build's own name, and refuses one it does not", async () => {
    // A function of the same name as an export, which is not that export.
    const look = { bare: (): { base: string } => ({ base: "" }) };
    await expect(exportedBy("pr-check-cases.ts", bare)).resolves.toBeUndefined();
    await expect(exportedBy("pr-check-cases.ts", look.bare)).rejects.toThrow("A shared world names the build pr-check-cases.ts#bare, and pr-check-cases.ts exports no such function under that name");
  });
});

describe("a shared world in a run of the launcher", () => {
  const rooted = sharedWorld("pr-check-cases.ts", rootedBuild);

  it("is built in the store the launcher names, which holds its folder, and a case copies it", async () => {
    const store = process.env[WORLDS] ?? "";
    const base = readFileSync(`${placeOf(store, worldKey("pr-check-cases.ts", "rootedBuild", []))}${BASE}`, "utf8");
    const copy = await rooted.copy(cleanups);
    expect([existsSync(base), dirname(copy.base) === dirname(base), copy.base === base]).toEqual([true, true, false]);
  });
});

describe("a shared world in a run that names no store", () => {
  const store = process.env[WORLDS];
  delete process.env[WORLDS];
  const declared = sharedWorld("pr-check-cases.ts", declaredBuild, { "own.txt": "own\n" });
  if (store !== undefined) process.env[WORLDS] = store;

  it("is built in its file as a world of its own, and the store holds nothing of it", async () => {
    const copy = await declared.copy(cleanups);
    expect(readFileSync(join(copy.repo, "own.txt"), "utf8")).toBe("own\n");
    expect(existsSync(`${placeOf(store ?? "", worldKey("pr-check-cases.ts", "declaredBuild", [{ "own.txt": "own\n" }]))}.claim`)).toBe(false);
  });
});

/** This process's environment without a variable of Owlery's or of this run's vitest, as a plain shell's holds none. */
function plainEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_") && !name.startsWith("VITEST") && name !== "NODE_ENV" && name !== "TEST"));
}

/**
 * Starts the launcher with a stand-in for Electron in place of vitest, where
 * `require("electron")` looks under ELECTRON_OVERRIDE_DIST_PATH: the stand-in
 * writes the world store the launcher named to `$OUT/store`, then does
 * `then`. Gives the folder `OUT` names, the launcher's process and its exit.
 */
function launched(then: string) {
  const dist = folder("electron");
  const pathFile = join(dirname(createRequire(import.meta.url).resolve("electron")), "path.txt");
  const electron = join(dist, existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "electron");
  mkdirSync(dirname(electron), { recursive: true });
  standIn(electron, `printf '%s' "$${WORLDS}" > "$OUT/store.part" && mv "$OUT/store.part" "$OUT/store"\n${then}`);
  const out = folder("launched");
  // The mark of a held turn, so the launcher asks for no turn of the machine's.
  const child = spawn(process.execPath, [LAUNCHER, "--project", "logic", "--all"], { cwd: APP_DIR, env: { ...plainEnvironment(), ELECTRON_RUN_AS_NODE: "1", ELECTRON_OVERRIDE_DIST_PATH: dist, OWLERY_TEST_TURN: "held", OUT: out }, stdio: "ignore" });
  const exit = new Promise<number | null>((done) => child.on("exit", (code) => done(code)));
  cleanups.push(async () => {
    child.kill("SIGKILL");
    await exit;
  });
  return { out, child, exit };
}

/** The store a launched run named, once its stand-in wrote it, and a world built into it from this process. */
async function storedIn(out: string): Promise<{ store: string; base: string }> {
  const store = await until(() => (existsSync(join(out, "store")) ? readFileSync(join(out, "store"), "utf8") : undefined), "the store the launcher named");
  // The store stands in the launcher's own folder, or a case would build into a folder of its own process.
  expect(basename(dirname(store))).toMatch(/^owlery-suite-git-/u);
  const { build } = noted("launched");
  const read = await storedWorld(store, worldKey("chain-run.ts", "stageWorld", ["built"]), build, readWorld);
  return { store, base: read.value.base };
}

describe("the launcher's world store", () => {
  it("holds no world where it was never made, as where the run's own folder could not be written", () => {
    expect(() => removeWorlds(join(folder("launcher-home"), "worlds"))).not.toThrow();
  });

  it("names to vitest a store inside its own folder, and once vitest has ended by itself, removes each world the store holds and then its folder (A12)", async () => {
    const run = launched(`while [ ! -e "$OUT/go" ]; do sleep 0.05; done`);
    const { store, base } = await storedIn(run.out);
    // A build that failed with a sentence that is a folder's path names no world, and the launcher leaves that folder.
    const kept = folder("kept");
    await expect(storedWorld(store, worldKey("chain-run.ts", "stageWorld", ["gated"]), () => Promise.reject(new Error(kept)), readWorld)).rejects.toThrow(kept);
    expect(existsSync(base)).toBe(true);
    writeFileSync(join(run.out, "go"), "");
    expect([await run.exit, existsSync(base), existsSync(dirname(store)), existsSync(kept)]).toEqual([0, false, false, true]);
  });

  it.each(["SIGTERM", "SIGHUP"] as const)("removes each world the store holds and then its folder once vitest has ended after %s (A12)", async (signal) => {
    const run = launched("exec sleep 30");
    const { store, base } = await storedIn(run.out);
    run.child.kill(signal);
    expect([await run.exit, existsSync(base), existsSync(dirname(store))]).toEqual([1, false, false]);
  });
});
