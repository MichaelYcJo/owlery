// layer: process
// The keeper of ready worktrees (`src/daemon/ready-worktree.ts`) and the setup
// the person set for the repository (#1094): it runs the person's command
// under no approval, copies what their patterns add and nothing they leave out, makes the ready
// worktree again after a save that changes either, and gives a creation none
// that was made before the save. What the setup a creation takes says of the
// keep-out lines is read as it takes the ready worktree (#2036). Each case gives the keeper a start that runs
// no process, and runs git in a copy of the file's world
// (`ready-keeper.ts`). A save sent to a running daemon stands in
// `daemon-person-setup.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { walkDigest } from "../src/daemon/ready-made-from";
import { COMMAND_CHANGED_READY, NO_SETUP_NOW, noSetupSays } from "../src/daemon/ready-worktree";
import { readKeepings, writeKeepings } from "./ready-file";
import { COMMAND, keeperCases, linked, reaches, startOf } from "./ready-keeper";
import { git } from "./repositories";

const { keeperOf, readyOne } = keeperCases();
const OWN = "make mine\n";
const PERSONS = { own: { command: OWN, patterns: null }, set: () => {} };

describe("the keeper of ready worktrees and the setup the person set", () => {
  it("runs the person's command with no approval, and gives the ready worktree to a creation that shows it and to none that shows the repository's (S1, S6)", async () => {
    const k = await keeperOf();
    k.approved.command = undefined;
    k.own.now = { command: OWN };
    await k.keeper.setKeeping(k.repo, { setupCommand: OWN });
    const run = await startOf(k.started, 0);
    expect(run.args.at(-1)).toContain("make mine");
    run.exit(0);
    await reaches(k.keeper, k.repo, "ready");
    const commit = git(k.repo, "rev-parse", "main").trim();
    const folder = join(k.root, "project", "taken");
    expect(await k.keeper.take(k.repo, commit, folder, COMMAND)).toBeNull();
    const taken = await k.keeper.take(k.repo, commit, folder, OWN);
    expect(taken?.setup).toMatchObject({ command: OWN, copied: [".env"], state: "succeeded" });
    taken?.done();
  });

  it("gives a creation none made before a save of the person's command or patterns, before any refresh, and makes it again with what the save set (S6)", async () => {
    const k = await readyOne();
    const commit = git(k.repo, "rev-parse", "main").trim();
    const take = (shown: string) => k.keeper.take(k.repo, commit, join(k.root, "project", "taken"), shown);
    k.own.now = { patterns: "!.env\n" };
    expect(await take(COMMAND)).toBeNull();
    k.own.now = { command: OWN };
    expect([await take(COMMAND), await take(OWN)]).toEqual([null, null]);
    k.keeper.followPerson(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect([k.keeper.shown(k.repo)?.command, k.started[1]?.args.at(-1)]).toEqual([OWN, expect.stringContaining("make mine")]);
    k.own.now = { command: OWN, patterns: "!.env\n" };
    void k.keeper.refresh(k.repo);
    const third = await startOf(k.started, 2);
    expect([linked(k.repo).length, existsSync(join(third.cwd, ".env"))]).toEqual([1, false]);
    // Cleared, the repository's command stands again under its approval.
    k.own.now = undefined;
    k.keeper.followPerson(k.repo);
    const last = await startOf(k.started, 3);
    expect([third.ended, last.args.at(-1), existsSync(join(last.cwd, ".env"))]).toEqual([true, expect.stringContaining("pnpm install"), true]);
  });

  it("gives a creation none where the person's patterns were saved while the take read the main checkout (S6)", async () => {
    const k = await readyOne();
    const commit = git(k.repo, "rev-parse", "main").trim();
    const taking = k.keeper.take(k.repo, commit, join(k.root, "project", "taken"), COMMAND);
    k.own.now = { patterns: "!.env\n" };
    expect(await taking).toBeNull();
  });

  it("holds the ready worktree where the person's command came to stand without a save it followed, as after a stop between the store's write and the keeper's (C4)", async () => {
    const k = await readyOne();
    k.own.now = { command: OWN };
    await k.keeper.refresh(k.repo);
    expect([k.keeper.shown(k.repo), linked(k.repo)]).toEqual([expect.objectContaining({ command: COMMAND, state: "held", why: COMMAND_CHANGED_READY }), []]);
  });

  it("keeps one for a repository that holds neither file and whose person set patterns alone, holds none once they are cleared, and refuses the switch where nothing is set (S6)", async () => {
    const k = await keeperOf();
    for (const file of [".worktreeinclude", ".worktreesetup"]) rmSync(join(k.repo, file));
    await expect(k.keeper.setKeeping(k.repo, { setupCommand: null })).rejects.toThrow(noSetupSays(k.repo));
    k.own.now = { patterns: ".env\n" };
    await k.keeper.setKeeping(k.repo, { setupCommand: null });
    await reaches(k.keeper, k.repo, "ready");
    expect([existsSync(join(linked(k.repo)[0]!.folder, ".env")), k.started]).toEqual([true, []]);
    // A change of a file that the person's patterns alone name leaves the ready worktree to no creation.
    writeFileSync(join(k.repo, ".env"), "KEY=another\n");
    expect(await k.keeper.take(k.repo, git(k.repo, "rev-parse", "main").trim(), join(k.root, "project", "taken"), null)).toBeNull();
    k.own.now = undefined;
    await k.keeper.refresh(k.repo);
    expect([k.keeper.shown(k.repo)?.why, linked(k.repo)]).toEqual([NO_SETUP_NOW, []]);
  });

  it("holds no file the person leaves out in a folder the repository names, stays as it is where that file alone changes, and is made again where another of the folder does (#2033)", async () => {
    const k = await keeperOf();
    writeFileSync(join(k.repo, ".gitignore"), ".env\nconfig/\n");
    git(k.repo, "commit", "--quiet", "-am", "ignore the config folder too");
    mkdirSync(join(k.repo, "config"));
    for (const name of ["dev.env", "prod.env"]) writeFileSync(join(k.repo, "config", name), `${name}\n`);
    writeFileSync(join(k.repo, ".worktreeinclude"), "config/\n");
    k.own.now = { patterns: "!config/prod.env\n" };
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    (await startOf(k.started, 0)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    const first = linked(k.repo)[0]!.folder;
    expect(readdirSync(join(first, "config"))).toEqual(["dev.env"]);
    writeFileSync(join(k.repo, "config", "prod.env"), "another secret\n");
    await k.keeper.refresh(k.repo);
    expect([k.started.length, linked(k.repo).map(({ folder }) => folder)]).toEqual([1, [first]]);
    // One an earlier build made with the file in it was made from the folder whole.
    const file = readKeepings(k.runDir);
    const kept = file.keepings.get(k.repo)!;
    await k.keeper.close();
    writeFileSync(join(first, "config", "prod.env"), "secret\n");
    writeKeepings(k.runDir, new Map([[k.repo, { ...kept, made: { ...kept.made!, paths: { "config/": await walkDigest(join(k.repo, "config")) } } }]]), file.leaving);
    const next = k.again();
    await next.start();
    expect(await next.take(k.repo, git(k.repo, "rev-parse", "main").trim(), join(k.root, "project", "taken"), COMMAND)).toBeNull();
    void next.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(next, k.repo, "ready");
    const second = linked(k.repo)[0]!.folder;
    expect([linked(k.repo).length, second === first, readdirSync(join(second, "config"))]).toEqual([1, false, ["dev.env"]]);
    writeFileSync(join(k.repo, "config", "dev.env"), "changed\n");
    void next.refresh(k.repo);
    expect(readFileSync(join((await startOf(k.started, 2)).cwd, "config", "dev.env"), "utf8")).toBe("changed\n");
  });

  it.each([
    ["not a line whose file came to stand once it was made, which is kept out, and the line that kept nothing out all along", false, ["!.env.prdo"]],
    ["a line whose file stood as it was made and is gone since, beside the line that kept nothing out all along", true, ["!.env.prod", "!.env.prdo"]],
  ])("names, of the keep-out lines at the take, %s (S16 of #2036)", async (_, stoodAtTheMaking, expected) => {
    const k = await keeperOf();
    for (const name of [".gitignore", ".worktreeinclude"]) writeFileSync(join(k.repo, name), ".env*\n");
    git(k.repo, "commit", "--quiet", "-am", "ignore every .env file");
    const file = join(k.repo, ".env.prod");
    if (stoodAtTheMaking) writeFileSync(file, "SECRET=1\n");
    k.own.now = { patterns: "!.env.prod\n!.env.prdo\n" };
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    (await startOf(k.started, 0)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    if (stoodAtTheMaking) rmSync(file);
    else writeFileSync(file, "SECRET=1\n");
    const folder = join(k.root, "project", "taken");
    const taken = await k.keeper.take(k.repo, git(k.repo, "rev-parse", "main").trim(), folder, COMMAND);
    expect(taken?.setup).toMatchObject({ copied: [".env"], state: "succeeded", failure: null, takenReady: true, idleKeepOuts: expected });
    expect(existsSync(join(folder, ".env.prod"))).toBe(false);
    taken?.done();
  });

  it("writes the rest of a save before it keeps the switch, keeps the command the save leaves in place of the one shown, and writes nothing where the switch is refused", async () => {
    const k = await keeperOf();
    let writes = 0;
    const set = () => {
      writes += 1;
      k.own.now = { command: OWN };
      expect(k.keeper.shown(k.repo)).toBeNull();
    };
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND }, { ...PERSONS, set });
    expect([writes, k.keeper.shown(k.repo)?.command]).toEqual([1, OWN]);
    await startOf(k.started, 0);
    await k.keeper.setKeeping(k.repo, null, { ...PERSONS, set: () => void (writes += 1) });
    k.own.now = undefined;
    for (const file of [".worktreeinclude", ".worktreesetup"]) rmSync(join(k.repo, file));
    await expect(k.keeper.setKeeping(k.repo, { setupCommand: COMMAND }, { own: { command: null, patterns: null }, set })).rejects.toThrow(noSetupSays(k.repo));
    expect(writes).toBe(2);
  });

  it("starts nothing at the command's turn where the person's command was saved while it waited, before any refresh", async () => {
    const k = await keeperOf();
    const held = (await k.turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await reaches(k.keeper, k.repo, "waiting");
    await expect.poll(() => k.turns.queue().length).toBe(2);
    k.own.now = { command: OWN };
    held.end();
    await reaches(k.keeper, k.repo, "failed");
    expect(k.started).toEqual([]);
  });
});
