// layer: process
// What a start of a `git` sees of a change made since the start before it,
// where the ways along the folders of `PATH` are kept with what they stood on
// (`src/daemon/path-ways.ts`, #2290). Each case reads the `PATH` a start is
// given before and after one change, where the start before it was waited for
// and the one after it was read with no turn of the event loop, and the other
// way round, since both take the same ways. Where the change is one of the
// disk's own, the answers of the disk are swapped in. Which folder a start
// gives for which is `worktree-starts.test.ts`'s.
import type { BigIntStats } from "node:fs";
import { mkdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { gitStartSync, hookEnvironment } from "../src/daemon/git-hooks";
import { waysOf } from "../src/daemon/path-ways";
import { atOnce } from "../src/daemon/read-steps";
import { checkoutsFrom } from "../src/daemon/worktree-starts";
import { git } from "./repositories";
import { until } from "./waits";
import { cleanups, repository } from "./worktrees-cases";

/** What the disk was asked with `lstat`, and what it answers in a case in the place of its own answer, by the path: for a look, a link's text and the kind of a disk. */
const disk = vi.hoisted(() => ({
  asked: [] as string[],
  looks: new Map<string, (own: () => BigIntStats) => BigIntStats>(),
  hung: [] as string[],
  links: new Map<string, string>(),
  kinds: new Map<string, number>(),
}));
type Swapped = (path: string, options: { bigint: true }) => BigIntStats;

vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  const lstatSync: Swapped = (path, options) => {
    disk.asked.push(path);
    const own = (): BigIntStats => actual.lstatSync(path, options);
    return disk.looks.get(path)?.(own) ?? own();
  };
  return {
    ...actual,
    lstatSync,
    readlinkSync: (path: string) => disk.links.get(path) ?? actual.readlinkSync(path),
    statfsSync: (path: string) => (disk.kinds.has(path) ? { type: disk.kinds.get(path) } : actual.statfsSync(path)),
  };
});
vi.mock("node:fs/promises", async (importOriginal) => {
  const [actual, sync] = [await importOriginal<typeof import("node:fs/promises")>(), await import("node:fs")];
  return {
    ...actual,
    lstat: async (path: string, options: { bigint: true }) => {
      if (disk.hung.some((folder) => `${path}/`.startsWith(`${folder}/`))) return (disk.asked.push(path), new Promise(() => undefined));
      return sync.lstatSync(path, options);
    },
    readlink: async (path: string) => sync.readlinkSync(path),
    statfs: async (path: string) => sync.statfsSync(path),
  };
});

beforeEach(() => {
  // Each folder of a case is young. A start that comes an hour later finds it settled.
  const now = Date.now;
  vi.spyOn(Date, "now").mockImplementation(() => now() + 3_600_000);
});
afterEach(() => {
  vi.restoreAllMocks();
  checkoutsFrom(() => []);
  for (const held of [disk.looks, disk.links, disk.kinds]) held.clear();
  for (const list of [disk.asked, disk.hung]) list.length = 0;
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Has the look at a path say what is given in the place of what it says itself. */
const says = (path: string, other: Partial<BigIntStats>): void => void disk.looks.set(path, (own) => Object.assign(own(), other));

/** A repository with a linked worktree `item`, beside which stands an empty folder `bin`. */
function scene() {
  const { base, repo } = repository();
  // Cases of other files make their folders beside this one, and those are no change of this case's.
  for (let above = dirname(base); above !== "/"; above = dirname(above)) says(above, { ctimeNs: 1n });
  const worktree = join(base, "item");
  git(repo, "worktree", "add", "--quiet", "-b", "feat/item", worktree);
  mkdirSync(join(base, "bin"));
  return { base, repo, worktree, bin: join(base, "bin"), leads: join(worktree, "tools", "git") };
}
type Scene = ReturnType<typeof scene>;

/** The `PATH` a start in the main checkout gives its git, where the daemon's names the folder. */
const READS = {
  "waited for": async (on: Scene, folder: string) => (await hookEnvironment(on.repo, { PATH: `${folder}:/usr/bin` }))?.PATH,
  "read at once": async (on: Scene, folder: string) => gitStartSync(on.repo, { PATH: `${folder}:/usr/bin` }).env?.PATH,
};
const WAYS = [["waited for", "read at once"], ["read at once", "waited for"]] as const;

/** Takes what a start gives with what the second of two asked of the scene's folders by the names a folder's own time speaks for. */
async function settled(on: Scene, folder: string, how: keyof typeof READS): Promise<[string | undefined, string[]]> {
  await READS[how](on, folder);
  disk.asked.length = 0;
  const path = await READS[how](on, folder);
  return [path, disk.asked.filter((asked) => asked.startsWith(`${on.base}/`) && /\/(?:git|gh|\.git)$/u.test(asked))];
}

/** A change between two starts: what stands before it, the change, and the folder of `PATH` with what a start gives for it before and after, null where the folder is left out. */
type Change = [string, (on: Scene) => void, (on: Scene) => void, (on: Scene) => { folder: string; before: string | null; after: string | null }];

const CHANGES: Change[] = [
  ["a link into a worktree made in a folder", () => undefined, (on) => symlinkSync(on.leads, join(on.bin, "git")), ({ bin }) => ({ folder: bin, before: bin, after: null })],
  ["a link into one put in the place of a program", (on) => writeFileSync(join(on.bin, "gh"), ""), (on) => {
    symlinkSync(on.leads, join(on.base, "gh"));
    renameSync(join(on.base, "gh"), join(on.bin, "gh"));
  }, ({ bin }) => ({ folder: bin, before: bin, after: null })],
  ["a link into one taken away", (on) => symlinkSync(on.leads, join(on.bin, "git")), (on) => rmSync(join(on.bin, "git")), ({ bin }) => ({ folder: bin, before: null, after: bin })],
  ["a folder replaced by a link", () => undefined, (on) => {
    renameSync(on.bin, join(on.base, "old"));
    symlinkSync(join(on.worktree, "bin"), on.bin);
  }, ({ bin, repo }) => ({ folder: bin, before: bin, after: join(repo, "bin") })],
  ["a link on the way pointed elsewhere", (on) => {
    mkdirSync(join(on.bin, "deep"));
    symlinkSync(on.bin, join(on.base, "way"));
  }, (on) => {
    rmSync(join(on.base, "way"));
    symlinkSync(on.worktree, join(on.base, "way"));
  }, ({ base, repo }) => ({ folder: join(base, "way/deep"), before: join(base, "way/deep"), after: join(repo, "deep") })],
  ["a folder that did not stand", () => undefined, (on) => symlinkSync(on.worktree, join(on.base, "later")), ({ base, repo }) => ({ folder: join(base, "later/bin"), before: join(base, "later/bin"), after: join(repo, "bin") })],
  ["a worktree made in a folder that stood", () => undefined, (on) => void git(on.repo, "worktree", "add", "--quiet", "--detach", on.bin), ({ bin, repo }) => ({ folder: join(bin, "deep"), before: join(bin, "deep"), after: join(repo, "deep") })],
  ["a worktree removed", () => undefined, (on) => void git(on.repo, "worktree", "remove", on.worktree), ({ worktree, repo }) => ({ folder: join(worktree, "bin"), before: join(repo, "bin"), after: join(worktree, "bin") })],
  ["a `.git` file written anew in its place", () => undefined, (on) => writeFileSync(join(on.worktree, ".git"), `gitdir: ${join(on.repo, ".git")}\n`), ({ worktree, repo }) => ({ folder: join(worktree, "bin"), before: join(repo, "bin"), after: join(worktree, "bin") })],
  ["a main checkout that Owlery comes to keep", (on) => void git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git")), (on) => checkoutsFrom(() => [on.repo]), ({ worktree, repo }) => ({ folder: join(worktree, "bin"), before: null, after: join(repo, "bin") })],
  ["one that it keeps no more", (on) => {
    git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git"));
    checkoutsFrom(() => [on.repo]);
  }, () => checkoutsFrom(() => []), ({ worktree, repo }) => ({ folder: join(worktree, "bin"), before: join(repo, "bin"), after: null })],
];

const given = (folder: string | null): string => (folder === null ? "/usr/bin" : `${folder}:/usr/bin`);

it.each(CHANGES.flatMap(([title, ...of]) => WAYS.map(([first, then]) => [title, first, then, ...of] as const)))("a start sees %s since the one before, %s and then %s", async (_, first, then, stands, change, is) => {
  const on = scene();
  stands(on);
  const { folder, before, after } = is(on);
  expect(await settled(on, folder, first)).toEqual([given(before), []]);
  change(on);
  expect(await READS[then](on, folder)).toBe(given(after));
});

/** What a folder's time does not tell: how the disk answers for the scene's `bin` before a link into the worktree is made in it, and from then on. */
const UNTOLD: [string, (on: Scene) => void, (on: Scene) => void][] = [
  ["in a folder on a disk of another kind, which writes no time", ({ bin }) => {
    says(bin, { dev: 99n, ctimeNs: 1n });
    disk.kinds.set(bin, -1);
  }, () => undefined],
  ["within the time the folder was written at", ({ bin }) => {
    const ctimeNs = BigInt(Date.now()) * 1_000_000n;
    says(bin, { ctimeNs });
  }, () => undefined],
  ["in a folder of the same time on a disk put over this one", ({ bin }) => says(bin, { dev: 98n, ctimeNs: 1n }), ({ bin }) => says(bin, { dev: 97n, ctimeNs: 1n })],
];

it.each(UNTOLD.flatMap(([title, ...of]) => WAYS.map(([first, then]) => [title, first, then, ...of] as const)))("a start sees a link made %s, %s and then %s", async (_, first, then, stands, change) => {
  const on = scene();
  stands(on);
  expect((await settled(on, on.bin, first))[0]).toBe(given(on.bin));
  change(on);
  symlinkSync(on.leads, join(on.bin, "git"));
  expect(await READS[then](on, on.bin)).toBe("/usr/bin");
});

it.each(WAYS)("a start sees a link put in the place of another within one time of a disk that writes times far apart, %s and then %s", async (first, then) => {
  const on = scene();
  const place = join(on.bin, "git");
  symlinkSync("/usr/bin/git", place);
  disk.kinds.set(on.bin, -1);
  // The folder and each link carry one time, which stands long before the first start by this Mac's clock, as by the clock of another machine.
  for (const path of [on.bin, place]) says(path, { dev: 99n, ctimeNs: 1n });
  expect((await settled(on, on.bin, first))[0]).toBe(given(on.bin));
  rmSync(place);
  symlinkSync(on.leads, place);
  expect(await READS[then](on, on.bin)).toBe("/usr/bin");
});

it.each(WAYS)("a start sees a link put in the place of the program that a link in a folder leads to, on a disk that writes times far apart, %s and then %s", async (first, then) => {
  const on = scene();
  const far = join(on.base, "far");
  mkdirSync(far);
  writeFileSync(join(far, "git"), "");
  symlinkSync(join(far, "git"), join(on.bin, "git"));
  disk.kinds.set(far, -1);
  for (const path of [far, join(far, "git")]) says(path, { dev: 99n, ctimeNs: 1n });
  expect((await settled(on, on.bin, first))[0]).toBe(given(on.bin));
  rmSync(join(far, "git"));
  symlinkSync(on.leads, join(far, "git"));
  expect(await READS[then](on, on.bin)).toBe("/usr/bin");
});

it.each(Object.keys(READS) as (keyof typeof READS)[])("a start walks a folder of `PATH` it cannot tell of alone, and keeps one that was young once it is not, %s", async (how) => {
  const on = scene();
  const [shut, young] = [join(on.base, "shut"), join(on.base, "young")];
  for (const folder of [shut, join(young, "deep")]) mkdirSync(folder, { recursive: true });
  disk.looks.set(join(shut, ".git"), () => {
    throw Object.assign(new Error("permission denied"), { code: "EACCES" });
  });
  says(young, { ctimeNs: BigInt(Date.now()) * 1_000_000n });
  const folders = [on.bin, shut, join(young, "deep")];
  /** Starts twice, and gives the `PATH` with the folders the second start looked into, and how often it looked at the young one's. */
  const walked = async (): Promise<[string | undefined, string[], number]> => {
    const [path, asked] = await settled(on, folders.join(":"), how);
    return [path, folders.filter((folder) => asked.includes(join(folder, "git"))), disk.asked.filter((at) => at === folders[2]).length];
  };
  expect(await walked()).toEqual([given(folders.join(":")), folders.slice(1), 1]);
  disk.looks.delete(young);
  await READS[how](on, folders.join(":"));
  expect(await walked()).toEqual([given(folders.join(":")), [shut], 1]);
  // The one kept first still answers for what is changed in it, and so does the one kept since.
  symlinkSync(on.leads, join(on.bin, "git"));
  expect(await READS[how](on, folders.join(":"))).toBe(given(folders.slice(1).join(":")));
  symlinkSync(on.leads, join(young, "deep", "git"));
  expect(await READS[how](on, folders.join(":"))).toBe(given(shut));
});

it.each(WAYS)("a start sees what comes into `/`, whose time says nothing of it, and what the system did not say, %s and then %s", async (first, then) => {
  const on = scene();
  const folder = "/owlery-stands-nowhere";
  expect((await settled(on, folder, first))[0]).toBe(given(folder));
  symlinkSync(on.worktree, join(on.base, "way"));
  const { lstatSync } = await vi.importActual<typeof import("node:fs")>("node:fs");
  disk.looks.set(folder, () => lstatSync(join(on.base, "way"), { bigint: true }));
  disk.links.set(folder, on.worktree);
  expect(await READS[then](on, folder)).toBe(given(on.repo));

  // `/` can be a folder of `PATH` itself.
  expect((await settled(on, "/", first))[0]).toBe(given("/"));
  symlinkSync(on.leads, join(on.base, "program"));
  disk.looks.set("/git", () => lstatSync(join(on.base, "program"), { bigint: true }));
  disk.links.set("/git", on.leads);
  expect(await READS[then](on, "/")).toBe("/usr/bin");

  symlinkSync(on.leads, join(on.bin, "git"));
  for (const refused of [join(on.bin, "git"), on.bin]) {
    disk.looks.set(refused, () => {
      throw Object.assign(new Error("not permitted"), { code: "EPERM" });
    });
    expect((await settled(on, on.bin, first))[0]).toBe(given(on.bin));
    disk.looks.delete(refused);
    expect(await READS[then](on, on.bin)).toBe("/usr/bin");
  }
});

it("a start sees what was changed while two before it read", async () => {
  const on = scene();
  const place = join(on.bin, "git");
  disk.looks.set(place, (own) => {
    try {
      return own();
    } finally {
      // The look finds nothing, and the link is made before the reading ends.
      disk.looks.delete(place);
      symlinkSync(on.leads, place);
    }
  });
  await Promise.all([READS["waited for"](on, on.bin), READS["waited for"](on, on.bin)]);
  expect(await READS["waited for"](on, on.bin)).toBe("/usr/bin");
});

it("a start sees what was changed in a folder of a kept way while the one before it walked another way through that folder", async () => {
  const on = scene();
  const shut = join(on.bin, "shut");
  const folders = [on.bin, shut].join(":");
  disk.looks.set(join(shut, "git"), () => {
    throw Object.assign(new Error("permission denied"), { code: "EACCES" });
  });
  mkdirSync(shut);
  expect((await settled(on, folders, "waited for"))[0]).toBe(given(folders));
  disk.looks.delete(join(shut, "git"));
  let looks = 0;
  disk.looks.set(on.bin, (own) => {
    // The first look finds the folder as it was. The link is made before the second, which the walk of the other way takes.
    if (++looks === 2) symlinkSync(on.leads, join(on.bin, "git"));
    return own();
  });
  await READS["waited for"](on, folders);
  expect(looks).toBe(2);
  expect(await READS["waited for"](on, folders)).toBe(given(shut));
});

it.each<[string, string, (on: Scene, folders: string) => Promise<unknown>]>([
  ["at the first start", "", async () => undefined],
  ["at a later one, put over a folder of the Mac's own disk", "/one/deep", (on, folders) => READS["waited for"](on, folders)],
  ["at a later one, whose folders it held before", "", async (on, folders) => {
    for (const at of ["", "/one", "/one/deep", "/two", "/three"]) says(`${on.bin}${at}`, { dev: 99n });
    disk.kinds.set(on.bin, -1);
    await READS["waited for"](on, folders);
  }],
])("a disk that does not answer holds one look of a start, %s", async (_, at, before) => {
  const on = scene();
  const folders = ["one/deep", "two", "three"].map((name) => join(on.bin, name));
  for (const folder of folders) mkdirSync(folder, { recursive: true });
  await before(on, folders.join(":"));
  disk.hung.push(on.bin);
  disk.asked.length = 0;
  const ends = new AbortController();
  const start = expect(hookEnvironment(on.repo, { PATH: `${folders.join(":")}:/usr/bin` }, { ended: ends.signal })).rejects.toMatchObject({ by: "signal" });
  await until(() => disk.asked.find((asked) => asked.startsWith(on.bin)), "the look at the disk that does not answer");
  // A whole start beside it gives the held one the turns in which it would ask for more.
  await READS["waited for"](on, join(on.base, "elsewhere"));
  const held = disk.asked.filter((asked) => `${asked}/`.startsWith(`${on.bin}/`));
  ends.abort();
  await start;
  // A kept way is asked at its deepest first, whose answer speaks for each folder above it, so it takes few turns.
  expect(held).toEqual([`${on.bin}${at}`]);
});

it("the oldest ways are given up once many are kept", () => {
  const on = scene();
  const asksAnew = (name: string): boolean => {
    disk.asked.length = 0;
    atOnce(waysOf([join(on.base, name)]));
    return disk.asked.includes(join(on.base, name));
  };
  expect([asksAnew("first"), asksAnew("first")]).toEqual([true, false]);
  for (let at = 0; at < 256; at++) asksAnew(String(at));
  expect([asksAnew("255"), asksAnew("first")]).toEqual([false, true]);
});
