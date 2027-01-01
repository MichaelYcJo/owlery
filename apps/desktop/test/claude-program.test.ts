// layer: process
// Which `claude` a session of a linked worktree starts
// (`src/daemon/claude-program.ts`, #2201): Claude Code's own file as it
// stands, and for any other the program it becomes in the main checkout,
// where no file of the worktree takes part. Each case stands a version
// manager's shim in the place of `claude`, which picks a program by a file of
// the folder it starts in, and reads which one the session ran and how. The
// names the session finds on its `PATH` are `session-path.test.ts`'s.
import { mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleEvent } from "../src/daemon/adapters/adapter";
import { claudeAdapter, claudeArgs, INITIALIZE_LINE, opened } from "../src/daemon/adapters/claude";
import { claudeFile, isClaudeCode, type Look, lookedFrom, type Process, processOf, programFor, programIn } from "../src/daemon/claude-program";
import { namesIn } from "../src/daemon/session-path";
import { cleanups, scratchBundle, script } from "./claude-adapter-cases";
import { claudeProgram, startsIn } from "./claude-look-cases";
import { commitFile, git, runs, temporaryRepository } from "./repositories";

afterEach(() => {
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

/** The folder of the Node the cases run on, for a `PATH`. */
const NODE = dirname(process.env.npm_node_execpath ?? process.execPath);

/** The arguments and the opening of a look at `main`, with an environment that finds Node. */
const lookAt = (main: string, path = `${NODE}:/usr/bin:/bin`): Look => ({ args: claudeArgs(main, "refresh"), env: { HOME: main, PATH: path }, opens: INITIALIZE_LINE, answers: opened });

/** Starts a role in `cwd` with `cli` as the `claude` of the login shell, and gives its events once it has ended. */
async function session(base: string, cwd: string, cli: string, path: string): Promise<RoleEvent[]> {
  const shell = script(base, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '${path}'`);
  const adapter = claudeAdapter({ SHELL: shell, HOME: base, USER: "person" }, { bundleDir: scratchBundle(base), rulesDir: join(base, "run", "roles") });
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
    await session(base, worktree, script(base, "claude", `exec node tools/claude.js "$@"`), PATH);
    expect(startsIn(log).map(({ cwd, turn, args }) => [cwd, turn, args[0]])).toEqual([
      [repo, false, "one"],
      [worktree, false, "one"],
      [worktree, true, "one"],
    ]);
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
  });

  it("does not start where no one program could be read, and the reason names the file and the way on", async () => {
    const { base, log, versions } = picked();
    const program = join(versions, "one", "claude");
    const refusal = async (name: string, text: string, limitMs?: number): Promise<string> => {
      const file = script(base, name, text);
      const error = await programFor(file, base, lookAt(base), limitMs === undefined ? {} : { limitMs }).then(
        () => "it gave a program",
        (thrown: Error) => thrown.message,
      );
      return error.replaceAll(file, "<claude>");
    };
    const says = (why: string): string =>
      `Owlery could not read which program <claude> starts, so it starts none in the worktree, where a file of the worktree could choose it: ${why}. Owlery starts a claude that is Claude Code's own file, or a link to it, as it stands: put one into a folder of the login shell's PATH before it`;
    const none = "macOS shows no one program of it that took Owlery's arguments";
    expect(await refusal("silent", "while read -r asked; do :; done", 200)).toBe(says("it did not answer in 0.2 seconds"));
    expect(await refusal("ended", "echo 'no version is set' >&2; exit 3")).toBe(says("it ended before it answered: no version is set"));
    expect(await refusal("two", `sleep 30 | '${program}' "$@" >/dev/null & while [ ! -s '${log}' ]; do sleep 0.05; done; '${program}' "$@"`)).toBe(says(none));
    expect(await refusal("apart", `read -r asked; printf '%s\\n' "$asked" | sed 's/.*/{"type":"control_response","response":{"request_id":"owlery-initialize"}}/'; sleep 30; :`)).toBe(says(none));
  });

  it("does not start a program that the main checkout itself finds in a linked worktree", async () => {
    const { base, worktree, log } = picked();
    const inside = claudeProgram(join(worktree, "claude"), log, "inside");
    await expect(programFor(script(base, "claude", `exec '${inside}' "$@"`), base, lookAt(base))).rejects.toThrow(`it starts ${inside}, which stands in a linked git worktree`);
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

  it("is none for two programs beside each other, and for a program of macOS that started another", () => {
    const shown = { file: "/claude", args: ["claude", ...LAUNCH], env: { PATH: "/usr/bin" } };
    const hidden = { file: "/bin/sh", args: ["sh", "/shim", ...LAUNCH], env: {} };
    expect(read([[1, 0], [2, 1]], [[1, hidden], [2, shown]])?.file).toBe("/claude");
    expect(read([[1, 0], [2, 1], [3, 1]], [[1, hidden], [2, shown], [3, shown]])).toBeNull();
    expect(read([[1, 0], [2, 1]], [[1, hidden], [2, { ...shown, args: ["claude"] }]])).toBeNull();
    // Claude Code's own children are not programs that took the arguments.
    expect(read([[1, 0], [2, 1]], [[1, shown], [2, { ...shown, args: ["git"] }]])?.file).toBe("/claude");
    expect(read([[1, 0]], [[1, hidden]])).toMatchObject({ file: "/bin/sh", before: ["/shim"] });
  });
});
