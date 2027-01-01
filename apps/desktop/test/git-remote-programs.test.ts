// layer: process
// Where the programs that reach a remote run at a git Owlery starts for a
// linked worktree, which `git` and `gh` it starts for it, and what a git of
// `gh` is given (`src/daemon/git-programs.ts`, `src/daemon/git-hooks.ts`,
// #314); and the making of a worktree for which git's configuration names
// programs of its own (`src/daemon/worktree-making.ts`). Each case runs in a
// copy of one repository whose scripts a stage wrote anew in the worktree,
// and shows with a git of its own that git runs the stage's. The remote is a
// bare repository in the case's folder: a stand-in for `ssh` runs git's
// command for it here, and a server of the case's own answers on the loopback
// address and asks for a login. No case reaches another host or a person's
// login. The programs that change a file, sign and merge are
// `git-programs.test.ts`'s.
import { execFile, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";
import { commitRunner, setGitLimit } from "../src/daemon/bounded-git";
import { PullRequestSubject } from "../src/daemon/daemon-pull-request";
import { includesByWorktree } from "../src/daemon/git-hooks";
import { leadingNowhere, type Setting, startedElsewhere, startersIn } from "../src/daemon/git-programs";
import { pushCommit, remoteBranchHead, runProcess } from "../src/daemon/github";
import { pushWorkItem } from "../src/daemon/hand-push";
import { makeSettleWorktree } from "../src/daemon/release-settle-worktree";
import { readArchive } from "../src/daemon/worktree-archive";
import { fetchBase } from "../src/daemon/worktree-bases";
import { addWorktree } from "../src/daemon/worktree-making";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, temporaryRepository, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { commits, put } from "./submodule-worktrees";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  setGitLimit();
  startersIn(null);
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const BRANCH = "feat/item";
const LIMIT_MS = 60_000;

/** Has the scripts of a checkout be those of `who`, each of which notes who ran in the file the environment names. */
function scripts(folder: string, who: string): void {
  const notes = (what: string): string => `printf '%s\\n' "${who} ${what}" >> "$OWLERY_CASE_MARKS"`;
  mkdirSync(join(folder, "scripts"), { recursive: true });
  mkdirSync(join(folder, "tools"), { recursive: true });
  put(folder, "scripts/clean", `${notes("clean")}\ncat\n`);
  put(folder, "scripts/smudge", `${notes("smudge")}\ncat\n`);
  // Git gives the options, the host and the command the host runs, last, which this runs here.
  standIn(join(folder, "scripts/ssh"), `for last; do :; done\n${notes("ssh $*")}\neval "$last"`);
  standIn(join(folder, "scripts/ask"), `${notes("ask")}\necho owl`);
  put(folder, "scripts/helper", `${notes("helper $*")}\n[ "$1 $2" != "gives get" ] || printf 'username=owl\\npassword=owl\\n'\n`);
  put(folder, "scripts/refs", `${notes("refs")}\n`);
}

/** A repository whose scripts are the main checkout's, on `main`, a bare repository that is its remote, and a linked worktree whose scripts a stage wrote anew and committed nowhere. */
const built = world(() => {
  const { base, repo } = temporaryRepository(`it's 100% "a"`);
  scripts(repo, "main");
  put(repo, ".gitattributes", "*.md filter=f\n");
  // Git writes this one after the scripts, so a filter named by a relative path finds them in a new worktree.
  put(repo, "zoo.md", "plain\n");
  commits(repo, "the scripts");
  const remote = join(base, "remote.git");
  git(base, "clone", "--quiet", "--bare", repo, remote);
  git(remote, "config", "http.receivepack", "true");
  git(repo, "remote", "add", "origin", remote);
  git(repo, "fetch", "--quiet");
  const worktree = join(base, `the "item" isn't 50%`);
  git(repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
  scripts(worktree, "stage");
  return { base, repo, remote, worktree };
});

/** A copy of the world with the settings in the repository's configuration, and what its programs noted since the last ask, each once in the order of their first notes. */
async function item(settings: Record<string, string> = {}) {
  const on = await built.copy(cleanups);
  const marks = join(on.base, "marks.txt");
  const sets = (more: Record<string, string>): void => {
    for (const [key, value] of Object.entries(more)) git(on.repo, "config", "--add", key, value);
  };
  sets(settings);
  process.env.OWLERY_CASE_MARKS = marks;
  cleanups.push(() => void delete process.env.OWLERY_CASE_MARKS);
  const ran = (): string[] => {
    const lines = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(lines)];
  };
  const tip = git(on.worktree, "rev-parse", "HEAD").trim();
  return { ...on, sets, ran, tip };
}
type Item = Awaited<ReturnType<typeof item>>;

/** Has the remote be reached over SSH at a port. */
const overSsh = (on: Item): void => void git(on.repo, "remote", "set-url", "origin", `ssh://git@owlery.invalid:2222${on.remote}`);

/** Serves the remote on the loopback address by git's own program for it, to one who gives the name and the password `owl`, and gives the address. */
async function overHttp(on: Item): Promise<string> {
  const server = createServer((request, response) => {
    if (request.headers.authorization !== `Basic ${Buffer.from("owl:owl").toString("base64")}`) {
      response.writeHead(401, { "www-authenticate": 'Basic realm="owl"' }).end();
      return;
    }
    const { pathname, search } = new URL(request.url ?? "/", "http://owlery.invalid");
    const { OWLERY_CASE_MARKS: _, ...env } = process.env;
    const child = spawn("git", ["http-backend"], { env: { ...env, GIT_PROJECT_ROOT: on.base, GIT_HTTP_EXPORT_ALL: "1", REMOTE_USER: "owl", REQUEST_METHOD: request.method, PATH_INFO: pathname, QUERY_STRING: search.slice(1), CONTENT_TYPE: request.headers["content-type"] ?? "", HTTP_CONTENT_ENCODING: request.headers["content-encoding"] ?? "", GIT_PROTOCOL: String(request.headers["git-protocol"] ?? "") }, stdio: ["pipe", "pipe", "ignore"] });
    request.pipe(child.stdin);
    child.stdin.on("error", () => undefined);
    const parts: Buffer[] = [];
    child.stdout.on("data", (part: Buffer) => void parts.push(part));
    child.on("close", () => {
      const all = Buffer.concat(parts);
      const end = all.indexOf("\r\n\r\n");
      const headers = all.subarray(0, end).toString("latin1").split("\r\n").map((line) => line.split(/: (.*)/su) as [string, string]);
      const status = headers.find(([name]) => name === "Status")?.[1] ?? "200";
      response.writeHead(Number.parseInt(status, 10), Object.fromEntries(headers.filter(([name]) => name !== "Status"))).end(all.subarray(end + 4));
    });
  });
  await new Promise<void>((listens) => server.listen(0, "127.0.0.1", listens));
  cleanups.push(() => new Promise<void>((closed) => (server.closeAllConnections(), server.close(() => closed()))));
  const address = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
  git(on.repo, "remote", "set-url", "origin", `${address}/remote.git`);
  return address;
}

/** The environment of the case, in which nothing of the suite's own asks for a password: git asks no other program where `GIT_ASKPASS` stands empty. */
function environment(more: Record<string, string> = {}): Record<string, string> {
  const { GIT_ASKPASS: _, SSH_ASKPASS: __, ...env } = process.env as Record<string, string>;
  return { ...env, ...more };
}

/** Shows that git, asked by itself, runs the stage's programs at a read of the remote. */
async function runsTheStages(on: Item, ran: unknown, env: Record<string, string> = {}): Promise<void> {
  await promisify(execFile)("git", ["ls-remote", "origin"], { cwd: on.worktree, env: environment({ GIT_TERMINAL_PROMPT: "0", ...env }) });
  expect(on.ran()).toEqual(ran);
}

/** Reads the remote's branch, pushes the branch as the pull request stage does and as the window does, and gives what ran at each. */
async function reaches(on: Item, env: Record<string, string> = {}): Promise<{ read: string[]; push: string[]; window: string[] }> {
  const cli = { cwd: on.worktree, env: environment(env), limitMs: LIMIT_MS };
  expect(await remoteBranchHead(cli, "origin", BRANCH)).toBe(null);
  const read = on.ran();
  await pushCommit(cli, "origin", on.tip, BRANCH);
  const push = on.ran();
  expect(git(on.remote, "rev-parse", `refs/heads/${BRANCH}`).trim()).toBe(on.tip);
  git(on.remote, "update-ref", "-d", `refs/heads/${BRANCH}`);
  const pushed = await pushWorkItem({ worktree: on.worktree, branch: BRANCH, baseCommit: git(on.repo, "rev-parse", "main").trim(), baseBranch: "main", earlier: { createdAt: 0, beside: [] } }, { env: cli.env, limitMs: LIMIT_MS, github: () => { throw new Error("no gh"); } });
  expect([pushed.commit, git(on.remote, "rev-parse", `refs/heads/${BRANCH}`).trim()]).toEqual([on.tip, on.tip]);
  return { read, push, window: on.ran() };
}

/** What `reaches` gives where each act ran the same. */
const each = (ran: unknown) => ({ read: ran, push: ran, window: ran });

const SSH = (who: string) => [expect.stringMatching(new RegExp(`^${who} ssh .*-p 2222 git@owlery\\.invalid git-`, "u"))];

describe("a program that reaches a remote, which a stage wrote anew", () => {
  it.each([
    ["core.sshCommand", { "core.sshCommand": "./scripts/ssh" }, {}],
    ["GIT_SSH_COMMAND", {}, { GIT_SSH_COMMAND: "scripts/ssh" }],
    ["GIT_SSH", {}, { GIT_SSH: "./scripts/ssh" }],
  ])("does not run at Owlery's push and its read of the remote where %s names it: the main checkout's does, and is given the address's port as before (S41)", async (_, settings, env) => {
    const on = await item(settings);
    overSsh(on);
    await runsTheStages(on, SSH("stage"), env);
    expect(await reaches(on, env)).toEqual(each(SSH("main")));
  });

  it("does not run where it is a helper that holds the login, in the order of the configuration, and one for another address does not answer (S41)", async () => {
    const on = await item();
    const address = await overHttp(on);
    on.sets({ "credential.helper": "!sh scripts/helper first", [`credential.${address}.helper`]: "!sh scripts/helper gives", "credential.http://other.invalid.helper": "!sh scripts/helper other" });
    const helpers = (who: string): string[] => [`${who} helper first get`, `${who} helper gives get`, `${who} helper first store`, `${who} helper gives store`];
    await runsTheStages(on, helpers("stage"));
    expect(await reaches(on)).toEqual(each(helpers("main")));
  });

  it("asks the helpers after an empty entry alone, as git does", async () => {
    const on = await item();
    await overHttp(on);
    for (const helper of ["!sh scripts/helper first", "", "!sh scripts/helper gives"]) on.sets({ "credential.helper": helper });
    expect((await reaches(on)).read).toEqual(["main helper gives get", "main helper gives store"]);
  });

  it.each([
    ["core.askPass", { "core.askPass": "./scripts/ask" }, {}],
    ["GIT_ASKPASS", {}, { GIT_ASKPASS: "./scripts/ask" }],
    ["SSH_ASKPASS", {}, { SSH_ASKPASS: "./scripts/ask" }],
  ])("does not run where %s has it ask for the password (S41)", async (_, settings, env) => {
    const on = await item(settings);
    startersIn(join(on.base, "run"));
    await overHttp(on);
    await runsTheStages(on, ["stage ask"], env);
    expect(await reaches(on, env)).toEqual(each(["main ask"]));
  });

  it("does not run at a fetch where it lists the refs of a repository whose objects this one borrows, nor where it is the fetch's own ssh (S41)", async () => {
    const on = await item({ "core.alternateRefsCommand": "sh scripts/refs", "core.sshCommand": "./scripts/ssh" });
    const lent = join(on.base, "lent.git");
    git(on.base, "clone", "--quiet", "--bare", on.remote, lent);
    writeFileSync(join(on.repo, ".git/objects/info/alternates"), `${join(lent, "objects")}\n`);
    const moves = (text: string): void => {
      const other = join(on.base, text);
      git(on.base, "clone", "--quiet", on.remote, other);
      git(other, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", text);
      git(other, "push", "--quiet", "origin", "main");
    };
    moves("one");
    git(on.worktree, "fetch", "--quiet", "origin");
    expect(on.ran()).toContain("stage refs");
    moves("two");
    overSsh(on);
    await fetchBase(on.worktree, "origin/main");
    expect(git(on.repo, "rev-parse", "origin/main")).toBe(git(on.remote, "rev-parse", "main"));
    expect([...new Set(on.ran().map((line) => line.split(" ").slice(0, 2).join(" ")))].sort()).toEqual(["main refs", "main ssh"]);
  });
});

describe("the settings that start a program that reaches a remote in the main checkout", () => {
  const PLACE = { main: "/main", worktrees: ["/main/trees/item"] };
  const of = (settings: Setting[], env: Record<string, string> = {}) => startedElsewhere(settings, PLACE, { HOME: "/home/owl", ...env });

  it.each([
    ["ssh", [["core.sshcommand", "/usr/bin/SSH -v"]], {}, "ssh"],
    ["plink", [["core.sshcommand", `"C:/some folder/Plink.exe" -batch`]], {}, "plink"],
    ["tortoiseplink by GIT_SSH", [], { GIT_SSH: "/opt/a folder/TortoisePlink.exe" }, "tortoiseplink"],
    ["one git asks itself", [["core.sshcommand", "sh connect"]], {}, undefined],
    ["one the configuration names", [["core.sshcommand", "ssh"], ["ssh.variant", "simple"]], {}, undefined],
    ["one the environment names", [["core.sshcommand", "ssh"]], { GIT_SSH_VARIANT: "simple" }, undefined],
    ["none said, by a configuration of `auto`", [["core.sshcommand", "ssh"], ["ssh.variant", "auto"]], {}, "ssh"],
    ["none, where no command is named", [["ssh.variant", "auto"]], {}, undefined],
  ] as [string, Setting[], Record<string, string>, string | undefined][])("tell git the form of the command's own first word: %s", (_, settings, env, form) => {
    expect(of(settings, env).variables.GIT_SSH_VARIANT).toBe(form);
  });

  it("give a command that names the worktree by its full path the main checkout's, and leave a helper by a name or a full path what git makes of it", () => {
    const [, ...helpers] = of([["credential.helper", "store --file=/x"], ["credential.https://a.B.helper", "/main/trees/item/helper"], ["credential.helper", ""]]).settings;
    expect(helpers.map(([key, value]) => [key, value.replace(/^!cd .*?(?:exit 1; |&& )/u, "")])).toEqual([["credential.helper", "git credential-store --file=/x"], ["credential.https://a.B.helper", "/main/helper"], ["credential.helper", ""]]);
    expect(of([], { GIT_ASKPASS: "/main/trees/item/ask" }).variables.OWLERY_PROGRAM_ASKS_GIT).toBe("/main/ask");
  });

  it("stay as they are at a git that a program of Owlery's git started with the script already given, so the script does not start itself", () => {
    const first = of([["core.askpass", "./ask"]], { GIT_ASKPASS: "./ask" });
    const again = of([["core.askpass", first.settings[0]?.[1] ?? ""]], first.variables);
    expect([again.settings, Object.keys(again.variables)]).toEqual([[], []]);
  });

  it("are none where nothing is named, or is named empty", () => {
    expect(of([["credential.helper", ""], ["core.askpass", ""], ["core.sshcommand", ""], ["core.alternaterefscommand", ""]], { GIT_SSH_COMMAND: "", GIT_SSH: "", GIT_ASKPASS: "", SSH_ASKPASS: "" })).toEqual({ settings: [], variables: {} });
  });
});

/** The filter whose programs are scripts of the tree. */
const FILTER = { "filter.f.clean": "sh scripts/clean", "filter.f.smudge": "sh scripts/smudge" };
const HASHES = ["hash-object", "--path", "any.md", "README.md"];

/** Has the repository's `pre-commit` note that it ran, and gives the arguments of a commit. */
function hooked(on: Item): string[] {
  standIn(join(on.repo, ".git/hooks/pre-commit"), `echo hook >> "$OWLERY_CASE_MARKS"`);
  return ["commit", "--quiet", "--allow-empty", "-m", "more"];
}

describe("what leads git past the rule", () => {
  it("is no `git` and no `gh` of the worktree in a folder that PATH names by a relative path: the main checkout's starts (S42)", async () => {
    const on = await item();
    const path = process.env.PATH ?? "";
    for (const [folder, who] of [[on.repo, "main"], [on.worktree, "stage"]] as const) for (const name of ["git", "gh"]) standIn(join(folder, "tools", name), `echo '${who} ${name}' >> "$OWLERY_CASE_MARKS"\n[ ${name} = gh ] || PATH='${path}' exec git "$@"`);
    const env = environment({ PATH: `tools:${path}` });
    await promisify(execFile)("git", ["rev-parse", "HEAD"], { cwd: on.worktree, env });
    expect(on.ran()).toEqual(["stage git"]);
    expect((await commitRunner({ env })(on.worktree, ["rev-parse", "HEAD"])).said).toBe(on.tip);
    expect(on.ran()).toEqual(["main git"]);
    expect((await runProcess("git", ["rev-parse", "HEAD"], { cwd: on.worktree, env, limitMs: LIMIT_MS })).out.trim()).toBe(on.tip);
    expect(on.ran()).toEqual(["main git"]);
    const cli = PullRequestSubject.prototype.githubCli.call({ options: {} } as never, env, on.worktree, "read the pull request");
    expect(cli.gh).toEqual([join(on.repo, "tools/gh")]);
  });

  it("is no tool of the worktree at a hook of the person's own commit: one of a folder that PATH names by `~/` is the home's, as `bash` reads it, and one of another relative folder the main checkout's (#2207)", async () => {
    const on = await item();
    const home = join(on.base, "home");
    const tool = (folder: string, name: string, who: string): void => {
      mkdirSync(folder, { recursive: true });
      standIn(join(folder, name), `echo '${who} ${name}' >> "$OWLERY_CASE_MARKS"`);
    };
    tool(join(home, "bin"), "owl-home", "home");
    tool(join(on.repo, "tools"), "owl-tree", "main");
    for (const [folder, name] of [["~/bin", "owl-home"], ["tools", "owl-tree"]] as const) tool(join(on.worktree, folder), name, "stage");
    const commit = hooked(on);
    standIn(join(on.repo, ".git/hooks/pre-commit"), "exec bash -c 'owl-home && owl-tree'");
    const env = environment({ HOME: home, PATH: `~/bin:tools:${process.env.PATH ?? ""}` });
    expect(await commitRunner({ env, hooks: "kept" })(on.worktree, commit)).toMatchObject({ code: 0 });
    expect(on.ran()).toEqual(["home owl-home", "main owl-tree"]);
  });

  it("is no folder of the worktree by any name that PATH or GIT_EXEC_PATH gives it, and the home's alone where PATH names it by `~` and HOME is a full path (#2207)", () => {
    const led = (env: Record<string, string>): NodeJS.ProcessEnv => leadingNowhere(env, "/repo");
    expect(led({ HOME: "/home/owl", PATH: "~/bin:~:~other/bin:a/~/b::/bin", GIT_EXEC_PATH: "~/core" })).toEqual({ HOME: "/home/owl", PATH: "/home/owl/bin:/home/owl:/repo/~other/bin:/repo/a/~/b:/repo:/bin", GIT_EXEC_PATH: "/repo/~/core" });
    for (const home of [{}, { HOME: "" }, { HOME: "home" }] as Record<string, string>[]) expect(led({ ...home, PATH: "~/bin:/bin" })).toEqual({ ...home, PATH: "/repo/~/bin:/bin" });
  });

  it("is no `du` of any checkout, by which the plan of an archive measures the files: the system's own starts (#2201)", async () => {
    const on = await item();
    const path = process.env.PATH ?? "";
    for (const [folder, who] of [[on.repo, "main"], [on.worktree, "stage"]] as const) standIn(join(folder, "tools/du"), `echo '${who} du' >> "$OWLERY_CASE_MARKS"\nexec /usr/bin/du "$@"`);
    process.env.PATH = `tools:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    expect((await readArchive(on.repo, on.worktree, { store: join(on.base, "store"), sizes: true })).freesKilobytes).toBeGreaterThan(0);
    expect(on.ran()).toEqual([]);
  });

  it("is no git that `gh` starts in the worktree: it runs no hook, and the main checkout's programs (S43)", async () => {
    const on = await item(FILTER);
    const commit = hooked(on);
    const gh = standIn(join(on.base, "gh"), `git status --short > /dev/null && git ${HASHES.join(" ")} && git ${commit.join(" ")}`);
    const calls = async (): Promise<void> => void (await promisify(execFile)(gh, [], { cwd: on.worktree }));
    await calls();
    expect(on.ran()).toEqual(expect.arrayContaining(["stage clean", "hook"]));
    const ended = await runProcess(gh, ["pr", "view"], { cwd: on.worktree, env: environment(), limitMs: LIMIT_MS });
    expect([ended.code, on.ran()]).toEqual([0, ["main clean"]]);
    // In the main checkout `gh` is given what it was given before.
    await runProcess(gh, ["pr", "view"], { cwd: on.repo, env: environment(), limitMs: LIMIT_MS });
    expect(on.ran()).toEqual(expect.arrayContaining(["main clean", "hook"]));
  });

  it("holds a call of `gh` in the worktree, with git's words, where the configuration cannot be read", async () => {
    const on = await item();
    writeFileSync(join(on.repo, ".git/config"), "[broken\n");
    const gh = standIn(join(on.base, "gh"), `echo gh >> "$OWLERY_CASE_MARKS"`);
    const ended = await runProcess(gh, ["pr", "view"], { cwd: on.worktree, env: environment(), limitMs: LIMIT_MS });
    expect([ended.code, ended.err.includes("bad config line 1"), on.ran()]).toEqual([128, true, []]);
  });

  it("is neither GIT_CONFIG, which hides the configuration from its reading, nor GIT_CONFIG_PARAMETERS, which stands over what git is given (S44)", async () => {
    const on = await item(FILTER);
    const commit = hooked(on);
    writeFileSync(join(on.base, "empty"), "");
    const past = "'filter.f.clean'='sh scripts/clean' 'core.hooksPath'='.git-hooks'";
    mkdirSync(join(on.worktree, ".git-hooks"));
    standIn(join(on.worktree, ".git-hooks/pre-commit"), `echo 'stage hook' >> "$OWLERY_CASE_MARKS"`);
    for (const more of [{ GIT_CONFIG: join(on.base, "empty") }, { GIT_CONFIG_PARAMETERS: past }] as Record<string, string>[]) {
      const env = environment(more);
      await promisify(execFile)("git", commit, { cwd: on.worktree, env });
      await promisify(execFile)("git", HASHES, { cwd: on.worktree, env });
      expect(on.ran().sort()).toEqual(["GIT_CONFIG" in more ? "hook" : "stage hook", "stage clean"].sort());
      const run = commitRunner({ env });
      expect([(await run(on.worktree, commit)).code, (await run(on.worktree, HASHES)).code, on.ran()]).toEqual([0, 0, ["main clean"]]);
    }
  });

  it("is no earlier reading where an include asks for the branch and the ref that HEAD names comes to name another (S45)", async () => {
    const on = await item();
    const included = join(on.base, "included");
    writeFileSync(included, `[filter "f"]\n\tclean = sh scripts/clean\n[hook "branch"]\n\tevent = pre-commit\n\tcommand = "echo hook >> \\"$OWLERY_CASE_MARKS\\"; true"\n`);
    on.sets({ "includeIf.onbranch:two.path": included });
    git(on.repo, "branch", "one", on.tip);
    git(on.repo, "branch", "two", on.tip);
    git(on.worktree, "symbolic-ref", `refs/heads/${BRANCH}`, "refs/heads/one");
    const commit = ["commit", "--quiet", "--allow-empty", "-m", "more"];
    const run = commitRunner();
    for (let times = 0; times < 3; times += 1) await run(on.worktree, HASHES);
    expect(on.ran()).toEqual([]);
    git(on.worktree, "symbolic-ref", `refs/heads/${BRANCH}`, "refs/heads/two");
    expect([(await run(on.worktree, HASHES)).code, (await run(on.worktree, commit)).code, on.ran()]).toEqual([0, 0, ["main clean"]]);
    git(on.worktree, ...commit);
    git(on.worktree, ...HASHES);
    expect(on.ran().sort()).toEqual(["hook", "stage clean"]);
  });
});

/** An item whose stage committed its scripts, on a branch `feat/new` too, with an include that names the filter for the new worktree alone, by the branch or by the git directory of a worktree in a folder `name`, and a hook that prepares a worktree. */
async function included(condition: (name: string) => string, name = "made") {
  const on = await item();
  commits(on.worktree, "the stage's scripts");
  const tip = git(on.worktree, "rev-parse", "HEAD").trim();
  git(on.repo, "branch", "feat/new", tip);
  const file = join(on.base, "included");
  writeFileSync(file, `[filter "f"]\n\tsmudge = sh scripts/smudge\n\tclean = cat\n`);
  on.sets({ [`includeIf.${condition(name)}.path`]: file });
  standIn(join(on.repo, ".git/hooks/post-checkout"), `echo hook >> "$OWLERY_CASE_MARKS"`);
  return { ...on, tip, made: join(on.base, name) };
}

/** The folders git lists a worktree at beside the main checkout and the item's. */
const added = (on: Item): string[] => git(on.repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).slice(2);

const refusal = (call: Promise<unknown>): Promise<string> => call.then(() => "no refusal", (error: Error) => error.message);

describe("the making of a worktree for which an include names a filter that the main checkout's configuration does not", () => {
  it.each([
    ["its branch", () => "onbranch:feat/new", []],
    ["its git directory", (name: string) => `gitdir:worktrees/${name}`, ["--detach", "--lock", "--reason", "kept"]],
    ["its git directory in any case", (name: string) => `gitdir/i:WORKTREES/${name}`, ["--detach"]],
  ])("starts the main checkout's by %s, runs the hook that prepares one once, and leaves a whole worktree", async (_, condition, options) => {
    const on = await included(condition);
    const at = options.length === 0 ? "feat/new" : on.tip;
    git(on.repo, "worktree", "add", "--quiet", ...options, on.made, at);
    expect(on.ran()).toEqual(["stage smudge", "hook"]);
    git(on.repo, "worktree", "remove", "--force", "--force", on.made);
    await addWorktree(on.repo, on.made, options, at);
    expect(on.ran()).toEqual(["main smudge", "hook"]);
    expect([git(on.made, "status", "--porcelain"), git(on.made, "rev-parse", "--abbrev-ref", "HEAD").trim(), existsSync(join(on.repo, ".git/worktrees/made/locked"))]).toEqual(["", options.length === 0 ? "feat/new" : "HEAD", options.length > 1]);
  });

  it("starts the main checkout's for a settle's worktree too, whose making runs no hook", async () => {
    const on = await included(() => "gitdir:worktrees/", "settles");
    const settle = await makeSettleWorktree({ folder: on.repo, cli: { gh: ["gh"], env: environment(), cwd: on.repo, limitMs: LIMIT_MS } }, join(on.base, "settles"), on.tip);
    expect([on.ran(), existsSync(join(settle, "README.md")), git(settle, "status", "--porcelain")]).toEqual([["main smudge"], true, ""]);
  });

  it("has a hook on each change of a ref see the making once, as at git's own", async () => {
    const on = await included(() => "gitdir:worktrees/made");
    const seen = join(on.base, "refs.txt");
    const lines = (): string[] => {
      const all = readFileSync(seen, "utf8").trim().split("\n");
      rmSync(seen);
      return all;
    };
    standIn(join(on.repo, ".git/hooks/reference-transaction"), `cat > /dev/null; echo "$1" >> '${seen}'`);
    git(on.repo, "worktree", "add", "--quiet", "--detach", on.made, on.tip);
    const own = lines();
    git(on.repo, "worktree", "remove", "--force", on.made);
    rmSync(seen, { force: true });
    await addWorktree(on.repo, on.made, ["--detach"], on.tip);
    expect([own.length > 0, lines()]).toEqual([true, own]);
  });

  it("starts one git to make it where no include asks for a worktree's own branch or git directory", async () => {
    const on = await item({ "includeIf.hasconfig:remote.*.url:nowhere.path": "nothing" });
    expect(await includesByWorktree(on.repo)).toBe(false);
    const adds = (await traced(() => addWorktree(on.repo, join(on.base, "made"), ["--detach"], on.tip))).filter(([command, act]) => command === "worktree" && act !== "list");
    expect(adds.map((args) => args.slice(0, 2))).toEqual([["worktree", "add"]]);
  });

  /** The tests of `gitThat` for each git between the empty worktree and the whole one: the reading of the configuration in the empty one, its removal, once, and the making of the whole one. */
  const BETWEEN = (on: Awaited<ReturnType<typeof included>>): [string, string][] => [
    ["config", `[ "$1" = config ] && [ "$(pwd -P)" = '${on.made}' ]`],
    ["remove", `[ "$1 $2" = "worktree remove" ] && mkdir '${join(on.base, "once")}' 2> /dev/null`],
    ["add", `[ "$1 $2" = "worktree add" ] && case " $* " in *" --no-checkout "*) false ;; *) true ;; esac`],
  ];

  it.each([0, 1, 2])("leaves nothing where git refuses one of the steps after the empty worktree, and says git's words (step %i)", async (step) => {
    const on = await included(() => "onbranch:feat/new");
    gitThat(cleanups, on.base, BETWEEN(on)[step]?.[1] ?? "", "refuse");
    expect(await refusal(addWorktree(on.repo, on.made, [], "feat/new"))).toBe("kept by the stand-in");
    expect([added(on), existsSync(on.made), on.ran()]).toEqual([[], false, []]);
  });

  it.each([0, 2])("leaves nothing where git is ended at the limit in one of them, and says so of the making (step %i)", async (step) => {
    const on = await included(() => "onbranch:feat/new");
    const { ended } = gitThat(cleanups, on.base, BETWEEN(on)[step]?.[1] ?? "", "hang");
    setGitLimit(SHORT_LIMIT_MS);
    expect(await refusal(addWorktree(on.repo, on.made, [], "feat/new"))).toBe(notEnded("worktree add"));
    // A machine so slow that the limit passes at an earlier step ends the making with the same words, and no git hung.
    await ended();
    expect([added(on), existsSync(on.made)]).toEqual([[], false]);
  });

  it.each([0, 2])("leaves nothing where the daemon's close ends git in one of them (step %i)", async (step) => {
    const on = await included(() => "onbranch:feat/new");
    const { hung, ended } = gitThat(cleanups, on.base, BETWEEN(on)[step]?.[1] ?? "", "hang");
    const ending = new AbortController();
    const adding = refusal(addWorktree(on.repo, on.made, [], "feat/new", ending.signal));
    await until(() => (hung().length === 1 ? true : undefined), "the git that hangs");
    ending.abort();
    expect(await adding).toBe("git worktree add was ended as Owlery's daemon closed");
    expect([added(on), existsSync(on.made), await ended()]).toEqual([[], false, 1]);
  });

  it("leaves nothing where the filter fails, and says git's words", async () => {
    const on = await included(() => "onbranch:feat/new");
    writeFileSync(join(on.repo, "scripts/smudge"), "echo 'no smudge today' >&2\nexit 1\n");
    expect(await refusal(addWorktree(on.repo, on.made, [], "feat/new"))).toContain("no smudge today");
    expect([added(on), existsSync(on.made), on.ran()]).toEqual([[], false, []]);
  });
});
