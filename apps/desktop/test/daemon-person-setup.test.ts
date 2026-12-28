// layer: daemon
// The setup a person sets for a repository of their own (#1094) over a
// running daemon: their command runs in place of the repository's on each
// path that begins a setup, under no approval, their patterns join the
// repository's or keep a path from being copied, only the settings' save sets either, and each is kept with
// the repository, reaches every client and is forgotten with it, and the
// answer to that save names each line of the patterns that does nothing, as
// does the setup of a work item each that was to keep a file out
// (#2036, `idle-patterns.test.ts`). No case
// starts a pane, a pty or an agent (`daemon-setup-cases.ts`). The two texts'
// joining stands in `person-setup.test.ts`, git's read of the two in
// `included-paths.test.ts`, the ready worktree in
// `ready-worktree-person.test.ts`, and a release's setups in
// `daemon-releases.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { MachineReader } from "../src/daemon/machine";
import { NO_SETUP_NOW, UNAPPROVED_READY } from "../src/daemon/ready-worktree";
import { SETUP_OWN_REFUSED } from "../src/daemon/repository-settings";
import { APPROVAL_MOVED, COMMAND_CHANGED_SINCE_APPROVED } from "../src/daemon/setup-command";
import { COMMAND_CHANGED } from "../src/daemon/worktree-setup";
import { VIEWED, create, picking } from "./creation-issues-cases";
import { answerTo, archiveRemoving, restorePlanOf } from "./daemon-archive-cases";
import { READING } from "./daemon-machine-cases";
import { approveSetup, cleanups, client } from "./daemon-run";
import { COMMAND, CUT, type Made, made, noted, repositoryWithCommand, running } from "./daemon-setup-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const OWN = "make mine\n";
type Client = Awaited<ReturnType<typeof client>>;

/** Saves a setup of the person's own, as the settings do, and waits for the answer. */
async function save(c: Client, setupOwn: object, more: object = {}, id = 1): Promise<void> {
  expect(await answerTo(c, { type: "setRepository", id, setupOwn, ...more })).toMatchObject({ type: "done" });
}

/** The daemon of `running` with the repository added as its first. */
async function added(repo: Made, ...more: Parameters<typeof running> extends [unknown, ...infer R] ? R : never) {
  const run = await running(repo, ...more);
  expect(await answerTo(run.c, { type: "addRepository", folder: repo.repo })).toMatchObject({ type: "done" });
  return run;
}

let plans = 6000;
/** What the daemon's plan of a work item says of its setup. */
async function planned(c: Client, repo: string) {
  const requestId = plans++;
  c.send({ type: "planWorkItem", requestId, repo, title: "Planned" });
  const { setupCommand, setupCommandFrom, includes, repositorySetup } = await c.message("workItemPlan", (m) => m.requestId === requestId);
  return { setupCommand, setupCommandFrom, includes, repositorySetup };
}

/** The setups of the person's a client is told of as it comes, one for each repository. */
const listed = async (url: string) => (await (await client(url)).message("ready")).repositories.map(({ setupOwn }) => setupOwn);
/** The repository `repositories.json` holds first. */
const stored = (runDir: string) => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: Record<string, unknown>[] }).repositories[0]!;
const FILES = { command: COMMAND, patterns: ".env\n" };

describe("the setup a person sets for a repository", () => {
  it("runs the person's command in place of the repository's under no approval, whole, names it in the plan as theirs beside the two files' texts, changes no file of the main checkout, and gives the repository's its place back once it is cleared (S1)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await added(repo);
    const before = git(repo.repo, "status", "--porcelain");
    await save(c, { command: OWN });
    expect(await planned(c, repo.repo)).toEqual({ setupCommand: OWN, setupCommandFrom: "person", includes: true, repositorySetup: FILES });
    expect((await made(c, repo.repo, { setupCommand: OWN })).setup).toMatchObject({ command: OWN, copied: [".env"] });
    expect([asked, await listed(url), git(repo.repo, "status", "--porcelain"), readFileSync(join(repo.repo, ".worktreesetup"), "utf8")]).toEqual([[OWN], [{ command: OWN, patterns: null }], before, COMMAND]);
    // A command of white space alone is none.
    await save(c, { command: " \n" });
    expect(await planned(c, repo.repo)).toMatchObject({ setupCommand: COMMAND, setupCommandFrom: "unapproved" });
    expect((await made(c, repo.repo)).setup).toMatchObject({ command: COMMAND, unapproved: true });
    expect([asked, await listed(url)]).toEqual([[OWN], [{ command: null, patterns: null }]]);
  });

  it("runs it beside an approval that stands, whatever the repository's file comes to hold and where it is gone or a folder, and fails and marks no setup for the change (S1, S5)", async () => {
    const repo = repositoryWithCommand();
    const { c, asked } = await added(repo);
    await approveSetup(c, COMMAND);
    await save(c, { command: OWN });
    const file = join(repo.repo, ".worktreesetup");
    const ways = [() => {}, () => writeFileSync(file, CUT), () => rmSync(file), () => mkdirSync(file)];
    for (const change of ways) {
      change();
      const { setup } = await made(c, repo.repo, { setupCommand: OWN });
      expect([setup?.command, setup?.unapproved, setup?.failure]).toEqual([OWN, undefined, "The setup pane could not start: no pane in this case"]);
    }
    expect(asked).toEqual(ways.map(() => OWN));
    rmSync(file, { recursive: true });
    writeFileSync(file, CUT);
    expect((await planned(c, repo.repo)).repositorySetup).toEqual({ ...FILES, command: CUT });
    // Once the person clears theirs, the changed text fails as one that differs from the approved one.
    await save(c, { command: null });
    expect((await made(c, repo.repo, { setupCommand: CUT })).setup).toMatchObject({ command: CUT, failure: COMMAND_CHANGED_SINCE_APPROVED });
    expect(asked).toHaveLength(ways.length);
  });

  it("takes the person's own setup from the settings' save alone: no creation, approval or file of the repository sets it, and a save of anything but texts sets nothing of its message", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await added(repo);
    writeFileSync(join(repo.repo, ".worktreesetup"), JSON.stringify({ setupOwn: { command: OWN } }));
    expect((await made(c, repo.repo, { setupCommand: OWN, setupOwn: { command: OWN } })).setup).toMatchObject({ state: "failed", failure: COMMAND_CHANGED });
    writeFileSync(join(repo.repo, ".worktreesetup"), COMMAND);
    await approveSetup(c, COMMAND);
    await made(c, repo.repo, { approvesSetup: true });
    for (const setupOwn of [OWN, null, { command: 7 }, { command: OWN, patterns: [".env"] }]) expect(await answerTo(c, { type: "setRepository", id: 1, name: "Renamed", setupOwn })).toMatchObject({ type: "error", message: SETUP_OWN_REFUSED });
    expect([asked, await listed(url), stored(repo.runDir)]).toEqual([[COMMAND], [{ command: null, patterns: null }], expect.objectContaining({ name: null })]);
    expect(stored(repo.runDir)).not.toHaveProperty("setupOwn");
    // An approval is of the file's text, so none is kept of a command of the person's.
    await save(c, { command: OWN });
    expect(await answerTo(c, { type: "createWorkItem", repo: repo.repo, title: "Approves mine", cols: 80, rows: 24, setupCommand: OWN, approvesSetup: true })).toMatchObject({ type: "error", message: APPROVAL_MOVED });
    expect(stored(repo.runDir).setupApproved).toBe(COMMAND);
  });

  it("copies what the person's patterns match beside the repository's, takes out one that opens with an exclamation mark, and copies theirs alone where .worktreeinclude does not stand (S2)", async () => {
    const repo = repositoryWithCommand();
    writeFileSync(join(repo.repo, ".gitignore"), ".env\n.env.local\n");
    git(repo.repo, "commit", "--quiet", "-am", "ignore the local file too");
    writeFileSync(join(repo.repo, ".env.local"), "LOCAL=1\n");
    writeFileSync(join(repo.repo, "seen.txt"), "git sees this\n");
    const { c } = await added(repo);
    const copied = async () => (await made(c, repo.repo)).setup?.copied;
    await save(c, { patterns: ".env.local\nseen.txt\n" });
    expect(await copied()).toEqual([".env", ".env.local"]);
    await save(c, { patterns: "# mine\n!.env\n.env.local\n" });
    expect(await copied()).toEqual([".env.local"]);
    rmSync(join(repo.repo, ".worktreeinclude"));
    expect([(await planned(c, repo.repo)).includes, await copied()]).toEqual([true, [".env.local"]]);
    await save(c, { patterns: "\n" });
    expect([(await planned(c, repo.repo)).includes, await copied()]).toEqual([false, []]);
  });

  it("copies a folder the repository names without the file the person leaves out in it, and lists the parts it copied (#2033)", async () => {
    const repo = repositoryWithCommand();
    writeFileSync(join(repo.repo, ".gitignore"), ".env\nconfig/\n");
    git(repo.repo, "commit", "--quiet", "-am", "ignore the config folder too");
    mkdirSync(join(repo.repo, "config", "deep"), { recursive: true });
    for (const name of ["dev.env", "prod.env", "deep/a.txt"]) writeFileSync(join(repo.repo, "config", name), `${name}\n`);
    writeFileSync(join(repo.repo, ".worktreeinclude"), "config/\n.env\n");
    const { c } = await added(repo);
    await save(c, { patterns: "!config/prod.env\n!.env\n" });
    const item = await made(c, repo.repo);
    expect(item.setup).toMatchObject({ copied: ["config/deep/", "config/dev.env"], copiedCount: 2, failedCopies: [], failure: null });
    expect(["config/deep/a.txt", "config/dev.env", "config/prod.env", ".env"].map((name) => existsSync(join(item.worktree, name)))).toEqual([true, true, false, false]);
  });

  it("copies of a folder the repository names, of which git ignores only some files, those files and no other (#2033)", async () => {
    const repo = repositoryWithCommand();
    writeFileSync(join(repo.repo, ".gitignore"), "*.key\n");
    git(repo.repo, "commit", "--quiet", "-am", "ignore the keys");
    mkdirSync(join(repo.repo, "part"));
    for (const name of ["a.key", "notes.txt"]) writeFileSync(join(repo.repo, "part", name), `${name}\n`);
    writeFileSync(join(repo.repo, ".worktreeinclude"), "part/\n");
    const { c } = await added(repo);
    const item = await made(c, repo.repo);
    expect([item.setup?.copied, item.setup?.failure, readdirSync(join(item.worktree, "part"))]).toEqual([["part/a.key"], null, ["a.key"]]);
  });

  it("runs the person's command in each work item of a hand-over, at a restore, whose plan and stamp hold it, and in a setup run again (S1)", async () => {
    const { asked, setupCommandFor } = noted();
    const { repo, gh, c } = await picking(true, { setupCommandFor });
    gh.answer("view-8", { out: JSON.stringify({ ...VIEWED, number: 8, title: "Hand over a second issue", url: "https://github.com/owner/project/issues/8" }) });
    await answerTo(c, { type: "addRepository", folder: repo });
    await save(c, { command: OWN });
    c.send(create(repo, 1, { issues: [7, 8], handOver: true, route: { route: "whole", destination: "pull-request" }, setupCommand: OWN }));
    await c.message("done", (m) => m.requestId === 1);
    expect(asked).toEqual([OWN, OWN]);

    const own = repositoryWithCommand();
    const run = await added(own);
    await save(run.c, { command: OWN });
    const item = await made(run.c, own.repo, { setupCommand: OWN });
    await answerTo(run.c, { type: "runSetup", workItemId: item.id, cols: 80, rows: 24, setupCommand: OWN });
    expect(await archiveRemoving(run.c, item.id)).toMatchObject({ type: "done" });
    const plan = await restorePlanOf(run.c, item.id);
    expect([plan.setupCommand, plan.setupCommandFrom, plan.includes]).toEqual([OWN, "person", true]);
    // A restore drawn before the person cleared their command is refused as one whose plan moved, and runs nothing (S7).
    await save(run.c, { command: null });
    expect(await answerTo(run.c, { type: "restoreWorkItem", id: item.id, stamp: plan.stamp, setupCommand: OWN, cols: 80, rows: 24 })).toMatchObject({ type: "error" });
    expect([run.asked, existsSync(item.worktree)]).toEqual([[OWN, OWN], false]);
    await save(run.c, { command: OWN });
    expect(await answerTo(run.c, { type: "restoreWorkItem", id: item.id, stamp: plan.stamp, setupCommand: OWN, cols: 80, rows: 24 })).toMatchObject({ type: "done" });
    expect(run.asked).toEqual([OWN, OWN, OWN]);
  });

  it("runs no command the press did not show where the person saved or cleared theirs in another window before it, and says that the setup's command changed (S7)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await added(repo);
    await approveSetup(c, COMMAND);
    const other = await client(url);
    await other.message("ready");
    await save(other, { command: OWN });
    // The form showed the repository's command, approved, and the person's stands now.
    const first = await made(c, repo.repo);
    expect(first.setup).toMatchObject({ command: OWN, state: "failed", failure: "The setup's command changed after the setup was shown, so no command ran." });
    await save(other, { command: null });
    expect((await made(c, repo.repo, { setupCommand: OWN })).setup).toMatchObject({ command: COMMAND, state: "failed", failure: COMMAND_CHANGED });
    await answerTo(c, { type: "runSetup", workItemId: first.id, cols: 80, rows: 24, setupCommand: OWN });
    expect(asked).toEqual([]);
  });

  it("writes a save to the store before it answers, tells every client, runs it after a restart, and leaves the text a save does not name, which another window set (S3, S9)", async () => {
    const repo = repositoryWithCommand();
    const { d, url, c } = await added(repo);
    const other = await client(url);
    await other.message("ready");
    await save(c, { command: OWN });
    expect(stored(repo.runDir)).toMatchObject({ setupOwn: { command: OWN } });
    await other.message("inbox", (m) => m.repositories[0]?.setupOwn?.command === OWN);
    await save(other, { patterns: "!.env\n" });
    expect(await listed(url)).toEqual([{ command: OWN, patterns: "!.env\n" }]);
    await d.close();
    const next = await running(repo);
    expect(await listed(next.url)).toEqual([{ command: OWN, patterns: "!.env\n" }]);
    expect((await made(next.c, repo.repo, { setupCommand: OWN })).setup).toMatchObject({ command: OWN, copied: [] });
    expect(next.asked).toEqual([OWN]);
  });

  it("answers a save whose patterns hold a line that does nothing with the line once the save is kept and told, and any other save with no word (#2036)", async () => {
    const repo = repositoryWithCommand();
    const { c, url } = await added(repo);
    // A mistyped line, one that keeps its file out, and one with a space before its mark.
    const patterns = "!.env.prdo\n!.env\n !.env\n";
    const answer = await answerTo(c, { type: "setRepository", id: 1, setupOwn: { patterns } });
    expect(answer).toMatchObject({ type: "done", said: expect.stringMatching(/^The settings are saved\. [^]*\n"!\.env\.prdo"\n" !\.env"\n/u) as unknown });
    // The lists came before the answer, which waits for the reading.
    expect(c.messages.slice(0, c.messages.indexOf(answer)).some((m) => m.type === "inbox" && m.repositories[0]?.setupOwn?.patterns === patterns)).toBe(true);
    expect([await listed(url), stored(repo.runDir).setupOwn]).toEqual([[{ command: null, patterns }], { patterns }]);
    for (const setupOwn of [{ patterns: "!.env\n" }, { command: OWN }, { patterns: null }, { patterns: " \n" }]) expect(await answerTo(c, { type: "setRepository", id: 1, setupOwn })).not.toHaveProperty("said");
    // An answer that sets no patterns names no line, whatever the kept ones hold.
    await save(c, { patterns });
    expect(await answerTo(c, { type: "setRepository", id: 1, name: "Renamed" })).not.toHaveProperty("said");
  });

  it("says nothing of the lines of a save whose patterns a later save changed while they were read, and names them where the later one set only another field (#2036)", async () => {
    const repo = repositoryWithCommand();
    // A git that waits, once it was asked for the ignored paths, until the case removes `held`, and first writes the file `held` names.
    const [bin, held] = [join(repo.base, "bin"), join(repo.base, "held")];
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `case "$*" in *--exclude-standard*) if [ -e '${held}' ]; then : > "$(cat '${held}')"; fi; while [ -e '${held}' ] && [ -e "$0" ]; do sleep 0.05; done ;; esac\nPATH='${path}' exec git "$@"`);
    vi.stubEnv("PATH", `${bin}:${path}`);
    cleanups.push(() => void vi.unstubAllEnvs());
    const { c } = await added(repo);
    /** Saves a pattern that does nothing, sends `later` while its lines are read, and gives the first save's answer once the daemon has told what the later one set. */
    const overtaken = async (asked: string, later: object, told: Parameters<typeof c.message<"inbox">>[1]) => {
      writeFileSync(held, join(repo.base, asked));
      const first = answerTo(c, { type: "setRepository", id: 1, setupOwn: { patterns: "!.env.prdo\n" } });
      await until(() => (existsSync(join(repo.base, asked)) ? true : undefined), "the lines of the first save being read");
      const second = answerTo(c, { type: "setRepository", id: 1, ...later });
      await c.message("inbox", told);
      rmSync(held);
      await second;
      return first;
    };
    const silent = await overtaken("first", { setupOwn: { patterns: "!.env\n" } }, (m) => m.repositories[0]?.setupOwn?.patterns === "!.env\n");
    expect([silent.type, "said" in silent]).toEqual(["done", false]);
    expect(await overtaken("second", { name: "Renamed" }, (m) => m.repositories[0]?.customName === "Renamed")).toMatchObject({ type: "done", said: expect.stringContaining('"!.env.prdo"') as unknown });
  });

  it("names in a work item's setup the keep-out line whose file was renamed since its save, with the setup's state and failure as they are without it, none where each such line keeps something out, and the lines of the last copy after a run again (S13, S14, S15, S17 of #2036)", async () => {
    const repo = repositoryWithCommand();
    writeFileSync(join(repo.repo, ".gitignore"), ".env\nlocal.key\nconfig/\n");
    git(repo.repo, "commit", "--quiet", "-am", "ignore the config folder too");
    mkdirSync(join(repo.repo, "config"));
    for (const name of ["dev.env", "prod.env"]) writeFileSync(join(repo.repo, "config", name), `${name}\n`);
    writeFileSync(join(repo.repo, ".worktreeinclude"), "config/\n");
    rmSync(join(repo.repo, ".worktreesetup"));
    const { url, c } = await added(repo);
    // The second line, which adds, names nothing.
    await save(c, { patterns: "!config/prod.env\nlocal.key\n" });
    const create = () => made(c, repo.repo, { setupCommand: null });
    const before = (await create()).setup!;
    expect([before.copied, before.state, before.failure]).toEqual([["config/dev.env"], "succeeded", null]);
    expect(before).not.toHaveProperty("idleKeepOuts");
    renameSync(join(repo.repo, "config", "prod.env"), join(repo.repo, "config", "production.env"));
    const item = await create();
    expect(item.setup).toEqual({ ...before, copied: ["config/"], idleKeepOuts: ["!config/prod.env"] });
    expect(existsSync(join(item.worktree, "config", "production.env"))).toBe(true);
    const again = async () => {
      expect(await answerTo(c, { type: "runSetup", workItemId: item.id, cols: 80, rows: 24, setupCommand: null })).toMatchObject({ type: "done" });
      return (await (await client(url)).message("ready")).workItems.find(({ id }) => id === item.id)?.setup;
    };
    await save(c, { patterns: "!config/production.env\n!config/prod.env\n!nothing\n" });
    expect((await again())?.idleKeepOuts).toEqual(["!config/prod.env", "!nothing"]);
    await save(c, { patterns: "!config/production.env\n" });
    expect(await again()).not.toHaveProperty("idleKeepOuts");
  });

  it("keeps a save whose lines cannot be read, and says why in the answer (#2036)", async () => {
    const repo = repositoryWithCommand();
    const { c, url } = await added(repo);
    rmSync(join(repo.repo, ".git", "HEAD"));
    const answer = await answerTo(c, { type: "setRepository", id: 1, setupOwn: { patterns: "!.env\n" } });
    expect(answer).toMatchObject({ type: "done", said: expect.stringMatching(/^The settings are saved\. Owlery could not tell what .* name: fatal: /u) as unknown });
    expect([await listed(url), stored(repo.runDir).setupOwn]).toEqual([[{ command: null, patterns: "!.env\n" }], { patterns: "!.env\n" }]);
  });

  it("forgets the person's setup with a repository it removes, so the repository added again holds none (S10)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await added(repo);
    await save(c, { command: OWN, patterns: "!.env\n" });
    expect(await answerTo(c, { type: "removeRepository", id: 1, workItems: [], running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect((await made(c, repo.repo, { setupCommand: OWN })).setup).toMatchObject({ command: COMMAND, copied: [".env"], failure: COMMAND_CHANGED });
    expect([asked, await listed(url)]).toEqual([[], [{ command: null, patterns: null }]]);
  });

  it("refuses a run again only where neither the files nor the person name a setup", async () => {
    const repo = repositoryWithCommand();
    const { c, asked } = await added(repo);
    const item = await made(c, repo.repo);
    for (const file of [".worktreeinclude", ".worktreesetup"]) rmSync(join(repo.repo, file));
    const again = () => answerTo(c, { type: "runSetup", workItemId: item.id, cols: 80, rows: 24, setupCommand: OWN });
    expect(await again()).toMatchObject({ type: "error", message: expect.stringContaining("you set none of your own") });
    await save(c, { command: OWN });
    expect(await again()).toMatchObject({ type: "done" });
    expect(asked).toEqual([OWN]);
  });

  it("judges a switch of the ready worktree by the setup the same save leaves, keeps the command a new worktree then runs, and follows each later save with no second press (S6)", async () => {
    const repo = repositoryWithCommand();
    for (const file of [".worktreeinclude", ".worktreesetup"]) rmSync(join(repo.repo, file));
    // A disk under what is kept free holds each ready worktree, so no case starts its command.
    const machine: MachineReader = { read: () => ({ ...READING, disk: { ...READING.disk!, freeBytes: 1e9 } }), memoryOf: () => Promise.resolve(new Map()), sizeOf: () => Promise.resolve(null) };
    const { url, c } = await added(repo, undefined, { machine });
    const ready = async (command: string | null, why: string | RegExp) => (await c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.command === command && (m.repositories[0].readyWorktree.why ?? "").match(why) !== null)).repositories[0]?.readyWorktree;
    // The switch is refused with the setup the message leaves, and then nothing of the message is set.
    expect(await answerTo(c, { type: "setRepository", id: 1, name: "Renamed", setupOwn: { command: " " }, keepReady: { setupCommand: OWN } })).toMatchObject({ type: "error", message: expect.stringContaining("you set no setup of your own") });
    expect((await (await client(url)).message("ready")).repositories[0]?.customName).toBeNull();
    await save(c, { command: OWN }, { keepReady: { setupCommand: null } });
    expect(await ready(OWN, "kept free")).toMatchObject({ state: "held" });
    await save(c, { command: "make another\n" });
    expect(await ready("make another\n", "kept free")).toMatchObject({ state: "held" });
    writeFileSync(join(repo.repo, ".worktreesetup"), COMMAND);
    await save(c, { command: null });
    expect(await ready(COMMAND, UNAPPROVED_READY)).toMatchObject({ state: "held" });
    rmSync(join(repo.repo, ".worktreesetup"));
    await save(c, { patterns: ".env\n" });
    c.messages.length = 0;
    await save(c, { patterns: null });
    expect(await ready(COMMAND, NO_SETUP_NOW)).toMatchObject({ state: "held" });
  });
});
