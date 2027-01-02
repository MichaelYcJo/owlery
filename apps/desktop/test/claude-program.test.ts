// layer: process
// Which `claude` a session of a linked worktree starts
// (`src/daemon/claude-program.ts`, #2201): Claude Code's own file as it
// stands, and for any other the program it becomes in the main checkout,
// where no file of the worktree takes part. Each case stands a version
// manager's shim in the place of `claude`, which picks a program by a file of
// the folder it starts in, and reads which one the session ran and how. The
// names the session finds on its `PATH` are `session-path.test.ts`'s.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RoleAdapter, RoleEvent } from "../src/daemon/adapters/adapter";
import { claudeAdapter, claudeArgs, INITIALIZE_LINE, opened } from "../src/daemon/adapters/claude";
import { claudeFile, isClaudeCode, type Look, lookedFrom, type Process, processOf, programFor, programIn, takeSignature } from "../src/daemon/claude-program";
import { makeCommitRepository, removeCommitRepository } from "../src/daemon/commit-repository";
import { namesIn } from "../src/daemon/session-path";
import { cleanups, scratchBundle, script } from "./claude-adapter-cases";
import { claudeProgram, startsIn } from "./claude-look-cases";
import { commitFile, git, runs, temporaryRepository } from "./repositories";
import { standInAsStarted } from "./stand-ins";
import { STATE_MS, until } from "./waits";

/** The programs of the system that give the daemon no answer, as one that does not end in its time. */
const silent = vi.hoisted(() => new Set<string>());

vi.mock("node:child_process", async (original) => {
  const actual = await original<typeof import("node:child_process")>();
  const execFile = (...given: unknown[]): unknown => {
    if (!silent.has(given[0] as string)) return (actual.execFile as unknown as (...given: unknown[]) => unknown)(...given);
    setImmediate(given.at(-1) as (error: Error, stdout: string) => void, new Error("it was killed"), "");
    return {};
  };
  return { ...actual, execFile };
});

afterEach(() => {
  silent.clear();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository whose main checkout names the program `one` and whose linked worktree names `two`, in the file a shim reads, and a program of each name in a folder whose name holds a space. */
function picked() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = join(made.base, "worktree");
  writeFileSync(join(made.repo, ".picked"), "one\n");
  git(made.repo, "add", ".picked");
  commitFile(made.repo, "a.txt");
  git(made.repo, "worktree", "add", "--quiet", "-b", "work", worktree);
  writeFileSync(join(worktree, ".picked"), "two\n");
  const log = join(made.base, "starts");
  const versions = join(made.base, "the versions");
  for (const name of ["one", "two"]) claudeProgram(join(versions, name, "claude"), log, name);
  return { ...made, worktree, log, versions };
}

/** The folder of a Node for a `PATH`: the one the package manager runs on, or the first of this run's `PATH` where no package manager started it. The cases themselves run on Electron's. */
const NODE = dirname(process.env.npm_node_execpath ?? execFileSync("/usr/bin/which", ["node"], { encoding: "utf8" }).trim());

/** What the program of a `claudeProgram` satisfies, in the place of Claude Code's own signature: it is that Node. */
const signature = `identifier "${/^Identifier=(.+)$/mu.exec(spawnSync("/usr/bin/codesign", ["-dv", join(NODE, "node")], { encoding: "utf8" }).stderr)?.[1] ?? ""}"`;

/** The arguments and the opening of a look at `main`, with an environment that finds Node. */
const lookAt = (main: string, path = `${NODE}:/usr/bin:/bin`): Look => ({ args: claudeArgs(main, "refresh"), env: { HOME: main, PATH: path }, opens: INITIALIZE_LINE, answers: opened });

/** The adapter of a daemon whose login shell names, at each question, the `claude` that the file `named` holds. */
function adapterAt(base: string, named: string, path: string): RoleAdapter {
  const shell = script(base, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' "$(cat '${named}')" '${path}'`);
  return claudeAdapter({ SHELL: shell, HOME: base, USER: "person" }, { bundleDir: scratchBundle(base), rulesDir: join(base, "run", "roles"), signature });
}

/** Starts a role in `cwd` with `cli` as the `claude` of the login shell, and gives its events once it has ended. */
function session(base: string, cwd: string, cli: string, path: string): Promise<RoleEvent[]> {
  const named = join(base, "named");
  writeFileSync(named, cli);
  return ran(adapterAt(base, named, path), cwd);
}

/** Starts a role in `cwd` by the adapter, and gives its events once it has ended. */
async function ran(adapter: RoleAdapter, cwd: string): Promise<RoleEvent[]> {
  const events: RoleEvent[] = [];
  await new Promise<void>((resolve, reject) => {
    adapter
      .start({ prompt: "Q", cwd, role: { role: "proofer", stage: "round" }, commands: { write: [cwd], refuse: [], unread: [], again: [], own: [] } }, (event) => {
        events.push(event);
        if (event.type === "exit") resolve();
      })
      .catch(reject);
  });
  return events;
}

describe("the claude of a session in a linked worktree", () => {
  const PATH = `${NODE}:/usr/bin:/bin`;
  const shims: [string, (versions: string) => string][] = [
    ["becomes the program", (versions) => `export SHIM_ADDED=yes PATH="$PATH:${versions}/$(cat .picked)/bin"; exec '${versions}'/"$(cat .picked)"/claude --by-the-shim "a b" "$@"`],
    ["starts the program as a child", (versions) => `export SHIM_ADDED=yes PATH="$PATH:${versions}/$(cat .picked)/bin"; '${versions}'/"$(cat .picked)"/claude --by-the-shim "a b" "$@"`],
  ];

  it.each(shims)("is the main checkout's pick where a shim that reads the folder it starts in %s, with what the shim gave it", async (_, text) => {
    const { base, repo, worktree, log, versions } = picked();
    const events = await session(base, worktree, script(base, "claude", text(versions)), PATH);
    expect(events.map(({ type }) => type)).toEqual(["result", "exit"]);
    const [look, started, turn, ...more] = startsIn(log);
    expect(more).toEqual([]);
    // The look is asked for no turn, with arguments that hold no tool and keep no conversation, and has ended.
    expect(look).toMatchObject({ cwd: repo, turn: false, args: ["one", "--by-the-shim", "a b", ...claudeArgs(repo, "refresh")] });
    expect(runs(look!.pid)).toBe(false);
    expect(started!.pid).not.toBe(look!.pid);
    expect(turn).toMatchObject({ pid: started!.pid, cwd: worktree, turn: true });
    expect(turn!.args.slice(0, 4)).toEqual(["one", "--by-the-shim", "a b", "-p"]);
    expect(turn!.args).toContain("--agent");
    expect(turn!.env).toMatchObject({ SHIM_ADDED: "yes", HOME: base });
    // The system's own words to a program are no names of its environment.
    expect(Object.keys(turn!.env).filter((name) => /^(?:executable_|dyld_|ptr_|main_stack)/u.test(name))).toEqual([]);
    const folders = turn!.env.PATH!.split(delimiter);
    // Owlery's own names come first, which the session's commands may read.
    const names = namesIn(join(base, "run", "roles", "programs"), repo);
    expect(folders).toEqual([names, ...PATH.split(":"), `${versions}/one/bin`]);
    expect(look!.env.PATH!.split(delimiter)).toEqual(folders);
    expect((JSON.parse(turn!.args[turn!.args.indexOf("--settings") + 1]!) as { sandbox: { filesystem: { allowRead: string[] } } }).sandbox.filesystem.allowRead).toContain(names);
  });

  it("runs on the Node that the main checkout picks where its first line names `env node`", async () => {
    const { base, repo, worktree, log, versions } = picked();
    const shims = join(base, "shims");
    mkdirSync(shims);
    script(shims, "node", `export NODE_PICKED="$(cat .picked)"; exec '${join(NODE, "node")}' "$@"`);
    await session(base, worktree, join(versions, "one", "claude"), `${shims}:${PATH}`);
    expect(startsIn(log).map(({ cwd, turn, env }) => [cwd, turn, env.NODE_PICKED])).toEqual([
      [repo, false, "one"],
      [worktree, false, "one"],
      [worktree, true, "one"],
    ]);
  });

  it("is the main checkout's file where a shim names it from the folder it starts in", async () => {
    const { base, repo, worktree, log } = picked();
    for (const [folder, name] of [[repo, "one"], [worktree, "two"]] as const) claudeProgram(join(folder, "tools", "claude.js"), log, name);
    await session(base, worktree, script(base, "claude", `exec node tools/claude.js --settings=.picked --named=nothing "$@" --last .picked`), PATH);
    expect(startsIn(log).map(({ cwd, turn, args }) => [cwd, turn, args[0]])).toEqual([
      [repo, false, "one"],
      [worktree, false, "one"],
      [worktree, true, "one"],
    ]);
    // So is each file an argument of the shim names, in an option's value too, and what names none stays as it is.
    const { args } = startsIn(log).at(-1)!;
    expect([args.slice(1, 3), args.slice(-2)]).toEqual([[`--settings=${join(repo, ".picked")}`, "--named=nothing"], ["--last", join(repo, ".picked")]]);
  });

  it("is the main checkout's pick in a repository that Owlery made from it, whose folder a shim does not know, and so is the session's git (#2247's S12)", async () => {
    const { base, repo, log, versions } = picked();
    git(repo, "rm", "--quiet", "--cached", ".picked");
    commitFile(repo, "b.txt");
    const made = join(base, "made");
    await makeCommitRepository(repo, made, { env: { PATH: process.env.PATH ?? "", HOME: base } });
    cleanups.push(() => void removeCommitRepository(made));
    const shims = join(base, "shims");
    mkdirSync(shims);
    standInAsStarted(join(shims, "git"), `[ -e .picked ] || exit 126; echo "$(pwd -P)" >> '${join(base, "gits")}'; exec /usr/bin/git "$@"`);
    const events = await session(base, made, script(base, "claude", `[ -e .picked ] || { echo "no version is set" >&2; exit 126; }; exec '${versions}'/"$(cat .picked)"/claude "$@"`), `${shims}:${PATH}`);
    expect(events.map(({ type }) => type)).toEqual(["result", "exit"]);
    expect(startsIn(log).map(({ cwd, turn, args }) => [cwd, turn, args[0]])).toEqual([
      [repo, false, "one"],
      [made, false, "one"],
      [made, true, "one"],
    ]);
    const { PATH: found } = startsIn(log).at(-1)!.env;
    expect(execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: made, env: { PATH: found, HOME: base }, encoding: "utf8" }).trim()).toBe(made);
    expect(readFileSync(join(base, "gits"), "utf8").trim()).toBe(repo);
  });

  it("starts with no look where the session stands in no linked worktree", async () => {
    const { base, repo, log, versions } = picked();
    await session(base, repo, join(versions, "one", "claude"), PATH);
    expect(startsIn(log).map(({ cwd, turn }) => [cwd, turn])).toEqual([
      [repo, false],
      [repo, true],
    ]);
    expect(await lookedFrom(repo, {})).toBeNull();
  });

  it("starts as it stands, with no look, where macOS reads the signature asked for", async () => {
    const { base, versions, log } = picked();
    const own = { signature: 'anchor apple and identifier "com.apple.ls"' };
    expect(await programFor("/bin/ls", base, lookAt(base), own)).toEqual({ file: "/bin/ls", before: [], after: [], env: {}, path: [] });
    // Another program of macOS and a file with no signature are no Claude Code.
    expect(await isClaudeCode("/bin/ls")).toBe(false);
    expect(await isClaudeCode(join(versions, "one", "claude"))).toBe(false);
    expect(await isClaudeCode(join(base, "nothing"))).toBe(false);
    expect(startsIn(log)).toEqual([]);
    // A check that did not end in its time is no answer, and the next one is asked.
    const other = 'anchor apple and identifier "com.apple.cat"';
    silent.add("/usr/bin/codesign");
    expect(await isClaudeCode("/bin/cat", other)).toBe(false);
    silent.clear();
    expect(await isClaudeCode("/bin/cat", other)).toBe(true);
  });

  it("does not start where no one program could be read, and the reason names the file and the way on", async () => {
    const { base, log, versions } = picked();
    const program = join(versions, "one", "claude");
    const refusal = async (name: string, text: string, limitMs?: number): Promise<string> => {
      const file = script(base, name, text);
      const error = await programFor(file, base, lookAt(base), { signature, ...(limitMs === undefined ? {} : { limitMs }) }).then(
        () => "it gave a program",
        (thrown: Error) => thrown.message,
      );
      return error.replaceAll(file, "<claude>");
    };
    const says = (why: string): string =>
      `Owlery could not read which program <claude> starts, so it starts none in the worktree, where a file of the worktree could choose it: ${why}. Owlery starts a claude that is Claude Code's own file, or a link to it, as it stands: put one into a folder of the login shell's PATH before it, or, where that shell has an alias named claude, give the alias the path of one`;
    const none = "macOS shows no one program of it that took Owlery's arguments";
    expect(await refusal("silent", "while read -r asked; do :; done", 200)).toBe(says("it gave no answer in 0.2 seconds to the handshake that opens a session"));
    expect(await refusal("ended", "echo 'no version is set' >&2; exit 3")).toBe(says("it ended before it answered: no version is set"));
    expect(await refusal("two", `sleep 30 | '${program}' "$@" >/dev/null & while [ ! -s '${log}' ]; do sleep 0.05; done; '${program}' "$@"`)).toBe(says(none));
    // A program that is started with its arguments changed holds no launch's, and its starter is a shell.
    expect(await refusal("apart", `first="$1"; shift; '${program}' "$first" --between "$@"; :`)).toMatch(/: macOS did not name \/bin\/(?:ba)?sh, the program that took Owlery's arguments, as Claude Code's own\. /u);
  });

  const unnamed: [string, (program: string) => string][] = [
    ["starts Claude Code with an argument put between Owlery's", (program) => `const [first, ...rest] = process.argv.slice(2); require("node:child_process").spawn(${JSON.stringify(program)}, [first, "--between", ...rest], { stdio: "inherit" });`],
    ["loads Claude Code into itself", (program) => `require(${JSON.stringify(program)});`],
  ];

  // Electron's Node stands for the runtime, whose environment macOS shows and whose signature is another.
  it.each(unnamed)("does not start where a script that no shell runs %s, since macOS names its runtime and not Claude Code", async (_, text) => {
    const { base, worktree, log, versions } = picked();
    const wrapper = join(base, "wrapper.js");
    writeFileSync(wrapper, text(join(versions, "one", "claude")));
    await expect(session(base, worktree, script(base, "claude", `ELECTRON_RUN_AS_NODE=1 exec '${process.execPath}' '${wrapper}' "$@"`), PATH)).rejects.toThrow(`: macOS did not name ${process.execPath}, the program that took Owlery's arguments, as Claude Code's own. `);
    const starts = startsIn(log);
    expect(starts.map(({ turn }) => turn)).toEqual([false]);
    await until(() => !runs(starts[0]!.pid) || undefined, "the end of the look's program");
  });

  it("does not start where macOS gives no list of the processes a shim started, and ends those of its group", async () => {
    const { base, worktree, log, versions } = picked();
    silent.add("/bin/ps");
    await expect(session(base, worktree, script(base, "claude", `'${join(versions, "one", "claude")}' "$@"`), PATH)).rejects.toThrow(": macOS gave no list of the processes it started. ");
    const starts = startsIn(log);
    expect(starts.map(({ turn }) => turn)).toEqual([false]);
    await until(() => !runs(starts[0]!.pid) || undefined, "the end of the look's program");
  });

  it("asks the login shell again after a refusal, so a `claude` the person put first then starts", async () => {
    const { base, worktree, log, versions } = picked();
    const named = join(base, "named");
    writeFileSync(named, script(base, "claude", "echo 'no version is set' >&2; exit 3"));
    const adapter = adapterAt(base, named, PATH);
    await expect(ran(adapter, worktree)).rejects.toThrow("no version is set");
    writeFileSync(named, join(versions, "one", "claude"));
    expect((await ran(adapter, worktree)).map(({ type }) => type)).toEqual(["result", "exit"]);
    expect(startsIn(log).at(-1)).toMatchObject({ cwd: worktree, turn: true });
  });

  it("does not start a program that the main checkout itself finds in a linked worktree", async () => {
    const { base, worktree, log } = picked();
    const inside = claudeProgram(join(worktree, "claude"), log, "inside");
    await expect(programFor(script(base, "claude", `exec '${inside}' "$@"`), base, lookAt(base), { signature })).rejects.toThrow(`it leads to ${inside}, which stands in a linked git worktree`);
    const one = claudeProgram(join(base, "one"), log, "one");
    await expect(programFor(script(base, "given", `exec '${one}' "$@" --settings='${inside}'`), base, lookAt(base), { signature })).rejects.toThrow(`it leads to ${inside}, which stands in a linked git worktree`);
  });
});

describe("the file that is started for the login shell's claude", () => {
  it("is the main checkout's own at its place where the way there comes to a linked worktree, and none where the main checkout holds none", async () => {
    const { base, repo, worktree, log } = picked();
    const inside = claudeProgram(join(worktree, "tools", "claude"), log, "two");
    const link = join(base, "linked");
    symlinkSync(join(worktree, "tools"), link);
    await expect(claudeFile(join(link, "claude"))).rejects.toThrow(`Owlery does not start ${join(link, "claude")}, the claude of the login shell, since it leads into a linked git worktree and no claude stands at its place in the main checkout.`);
    const own = claudeProgram(join(repo, "tools", "claude"), log, "one");
    expect([await claudeFile(inside), await claudeFile(join(link, "claude")), await claudeFile(own)]).toEqual([own, own, own]);
    await session(base, repo, inside, `${NODE}:/usr/bin:/bin`);
    expect(startsIn(log).map(({ cwd, args }) => [cwd, args[0]])).toEqual([
      [repo, "one"],
      [repo, "one"],
    ]);
  });

  it("is the main checkout's own for an alias that leads into a linked worktree too, while a pane starts the file the alias names, as the person's terminal does (S33 of #2099)", async () => {
    const { base, repo, worktree, log } = picked();
    const inside = claudeProgram(join(worktree, "tools", "claude"), log, "two");
    const adapter = claudeAdapter({ SHELL: script(base, "zsh", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' 'alias claude=${inside}' '/usr/bin:/bin'`), HOME: base, USER: "person" }, { signature, lookupTimeoutMs: STATE_MS });
    // Where the main checkout has none at its place, no session starts, and a pane still does.
    await expect(adapter.logins?.signIn(base)).rejects.toThrow(`Owlery does not start ${inside}, the claude of the login shell`);
    expect(adapter.aliasedCli?.()).toBe(inside);
    const own = claudeProgram(join(repo, "tools", "claude"), log, "one");
    expect([(await adapter.logins?.signIn(base))?.command, adapter.aliasedCli?.()]).toEqual([own, inside]);
  });
});

describe("the answer a look waits for", () => {
  it("is the one to its own handshake", () => {
    const answer = (id: string): string => JSON.stringify({ type: "control_response", response: { subtype: "success", request_id: id } });
    expect([answer("owlery-initialize"), answer("another"), INITIALIZE_LINE, "no JSON"].map(opened)).toEqual([true, false, false, false]);
  });
});

describe("what the system says of a process", () => {
  /** The bytes of `KERN_PROCARGS2`: the count, the file, zeros, and each text with a zero after it. */
  const bytes = (count: number, file: string, texts: string[]): Buffer => {
    const counted = Buffer.alloc(4);
    counted.writeInt32LE(count);
    return Buffer.concat([counted, Buffer.from(`${file}\0\0\0\0${texts.map((text) => `${text}\0`).join("")}`)]);
  };
  const LAUNCH = ["-p", "--add-dir", "/main"];
  const read = (parents: [number, number][], processes: [number, Process][], given = { PATH: "/usr/bin" }) => programIn(new Map(parents), new Map(processes), LAUNCH, "/main", given);

  it("is read with an argument that is empty and one that holds a space, and a text cut short is none", () => {
    expect(processOf(bytes(3, "/a b/node", ["node", "", "a b", "A=1", "B=x=y", "", "executable_file=0x1"]))).toEqual({ file: "/a b/node", args: ["node", "", "a b"], env: { A: "1", B: "x=y" } });
    expect(processOf(bytes(4, "/node", ["node", "x"]))).toBeNull();
    expect(processOf(bytes(1, "/node", ["node", "", "th_port="]))?.env).toEqual({});
    expect(processOf(Buffer.alloc(2))).toBeNull();
  });

  it("gives the program with what its starter added: arguments on both sides, names, and the folders of `PATH` after the session's", () => {
    const env = { PATH: "/added:/usr/bin:bin", HOME: "/h", NEW: "1", PWD: "/main", OLDPWD: "/", SHLVL: "2", _: "/x" };
    expect(read([[1, 0]], [[1, { file: "/node", args: ["node", "/cli.js", ...LAUNCH, "--last"], env }]], { PATH: "/usr/bin", HOME: "/other" } as never)).toEqual({ file: "/node", argv0: "node", before: ["/cli.js"], after: ["--last"], env: { NEW: "1" }, path: ["/added", "/main/bin"] });
  });

  it("is none for two programs beside each other, and the one behind its starters for a chain of them", () => {
    const shown = { file: "/claude", args: ["claude", ...LAUNCH], env: { PATH: "/usr/bin" } };
    const hidden = { file: "/bin/sh", args: ["sh", "/shim", ...LAUNCH], env: {} };
    expect(read([[1, 0], [2, 1]], [[1, hidden], [2, shown]])?.file).toBe("/claude");
    expect(read([[1, 0], [2, 1], [3, 1]], [[1, hidden], [2, shown], [3, shown]])).toBeNull();
    // Claude Code's own children are not programs that took the arguments.
    expect(read([[1, 0], [2, 1]], [[1, shown], [2, { ...shown, args: ["git"] }]])?.file).toBe("/claude");
    expect(read([[1, 0]], [[1, hidden]])).toMatchObject({ file: "/bin/sh", before: ["/shim"] });
  });
});

describe("the signature asked for in the place of Claude Code's own", () => {
  it("is taken out of the environment the daemon was started with, and is none where that holds an empty one", () => {
    const env = { OWLERY_CLAUDE_SIGNATURE: "anchor apple", HOME: "/h" };
    expect([takeSignature(env), env, takeSignature(env), takeSignature({ OWLERY_CLAUDE_SIGNATURE: "" })]).toEqual(["anchor apple", { HOME: "/h" }, undefined, undefined]);
  });
});
