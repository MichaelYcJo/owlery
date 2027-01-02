// layer: process
// Which programs a git starts that is to start no file of a linked worktree
// (`src/daemon/git-hooks.ts#apartFrom`, #2086), as the push of a pull
// request's branch does from the main checkout, and each ask of the remote
// before it. Each case names a program of the worktree in git's configuration
// or environment, shows that git by itself starts that one, and then asks the
// same git with what `apartFrom` gives. No case reaches another host. The
// hooks of such a push are `pull-request-push.test.ts`'s, and the programs of a
// git in a worktree `git-programs.test.ts`'s and `git-remote-programs.test.ts`'s.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { asMade } from "../src/daemon/as-made";
import { apartFrom, ownPlace } from "../src/daemon/git-hooks";
import { startersIn } from "../src/daemon/git-programs";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { ownEnvironment } from "./with-environment";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  startersIn(null);
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository whose `tools/prog` notes that the main checkout's ran, its linked worktree `item`, where a stage wrote another, and a link to the folder of that one. */
const built = world(() => {
  const { base, repo } = temporaryRepository();
  const program = (folder: string, who: string): void => {
    mkdirSync(join(folder, "tools"), { recursive: true });
    standIn(join(folder, "tools", "prog"), `echo '${who}' >> "$OWLERY_CASE_MARKS"`);
  };
  program(repo, "main");
  git(repo, "add", "tools");
  git(repo, "commit", "--quiet", "-m", "chore: the tools");
  const worktree = join(base, "item");
  git(repo, "worktree", "add", "--quiet", "-b", "feat/item", worktree);
  program(worktree, "stage");
  return { base, repo, worktree };
});

async function item() {
  const on = await built.copy(cleanups);
  symlinkSync(join(on.worktree, "tools"), join(on.base, "a link"));
  const marks = join(on.base, "marks.txt");
  const env = ownEnvironment(on.base, { GIT_TERMINAL_PROMPT: "0", OWLERY_CASE_MARKS: marks });
  /** Which of the two programs git ran with the arguments, in the folder and the environment given. */
  const ran = async (args: readonly string[], cwd: string, with_: NodeJS.ProcessEnv): Promise<string[]> => {
    await new Promise<void>((ends) => execFile("git", args, { cwd, env: with_ }, () => ends()).stdin?.end("protocol=https\nhost=owlery.invalid\n\n"));
    const noted = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(noted)];
  };
  /** What git runs in the main checkout by itself, and with what `apartFrom` gives. */
  const both = async (args: readonly string[], more: Record<string, string> = {}): Promise<[string[], string[]]> => {
    const given = { ...env, ...more };
    return [await ran(args, on.repo, given), await ran(args, on.repo, await apartFrom(await ownPlace(on.worktree, given), given))];
  };
  return { ...on, env, ran, both };
}

const REACHES = ["ls-remote", "ssh://owlery.invalid/remote"];
const ASKS = ["credential", "fill"];
const signs = (...more: string[]): string[] => [...more, "-c", "user.name=owl", "-c", "user.email=owl@owlery.invalid", "commit-tree", "-S", "-m", "signed", "HEAD^{tree}"];
const PROGRAM = "../item/tools/prog";

describe("a program of a linked worktree, at a git that is to start none", () => {
  it.each<[string, { config?: string[]; env?: Record<string, string>; args: string[] }]>([
    ["core.sshCommand", { config: ["core.sshCommand", PROGRAM], args: REACHES }],
    ["GIT_SSH_COMMAND", { env: { GIT_SSH_COMMAND: PROGRAM }, args: REACHES }],
    ["GIT_SSH", { env: { GIT_SSH: PROGRAM }, args: REACHES }],
    ["credential.helper", { config: ["credential.helper", `!${PROGRAM}`], args: ASKS }],
    ["credential.<address>.helper", { config: ["credential.https://owlery.invalid.helper", `!${PROGRAM}`], args: ASKS }],
    ["core.askPass", { config: ["core.askPass", PROGRAM], args: ASKS }],
    ["GIT_ASKPASS", { env: { GIT_ASKPASS: PROGRAM }, args: ASKS }],
    ["SSH_ASKPASS", { env: { SSH_ASKPASS: PROGRAM }, args: ASKS }],
    ["gpg.program", { config: ["gpg.program", PROGRAM], args: signs() }],
    ["gpg.program, as one that need not stand,", { config: ["gpg.program", ":(optional)../a link/prog"], args: signs() }],
    ["gpg.x509.program", { config: ["gpg.x509.program", PROGRAM], args: signs("-c", "gpg.format=x509") }],
    ["gpg.ssh.program", { config: ["gpg.ssh.program", PROGRAM], args: signs("-c", "gpg.format=ssh", "-c", "user.signingKey=key::ssh-ed25519 AAAA") }],
    ["gpg.ssh.defaultKeyCommand", { config: ["gpg.ssh.defaultKeyCommand", PROGRAM], args: signs("-c", "gpg.format=ssh") }],
  ])("is the main checkout's where %s names it", async (_, { config, env, args }) => {
    const on = await item();
    if (config !== undefined) git(on.repo, "config", ...config);
    expect(await on.both(args, env)).toEqual([["stage"], ["main"]]);
  });

  it.each<[string, (on: { base: string; worktree: string }) => string]>([
    ["its full path", ({ worktree }) => `${worktree}/tools/prog`],
    ["a path through the worktree and back", ({ worktree }) => `${worktree}/tools/../../item/tools/prog`],
    ["a link, in quotes and with a space", ({ base }) => `sh -c '"${base}/a link/prog"'`],
    ["a link, with its space marked", ({ base }) => `${base.replaceAll(" ", "\\ ")}/a\\ link/prog -v`],
    ["the person's home", () => `sh "$HOME/a link/prog"`],
    ["the home's short form", () => "~/item/tools/prog"],
    ["a folder and a name the command makes", ({ worktree }) => `name=prog; ${worktree}/../item/tools/$name`],
    ["a path after an option's letters", () => `sh -c 'PATH="\${1#-I}:$PATH"; prog' sh -I../item/tools`],
    ["a path with words after it in one quote", () => `sh -c '../item/tools/prog ../item/tools -v'`],
    ["other letters' cases", ({ base }) => `${base}/ITEM/Tools/prog`],
  ])("is the main checkout's by %s", async (_, named) => {
    const on = await item();
    git(on.repo, "config", "core.sshCommand", named(on));
    expect(await on.both(REACHES)).toEqual([["stage"], ["main"]]);
  });

  it("is the main checkout's where a path leads into a registered worktree that holds no `.git` any more, and a file of that one gives no setting", async () => {
    const on = await item();
    const other = join(on.base, "other");
    git(on.repo, "worktree", "add", "--quiet", "--detach", other);
    standIn(join(other, "tools", "prog"), `echo 'stage' >> "$OWLERY_CASE_MARKS"`);
    writeFileSync(join(other, "shared.config"), "[owlery]\n\tcase = yes\n");
    rmSync(join(other, ".git"));
    git(on.repo, "config", "core.sshCommand", "../other/tools/prog");
    expect(await on.both(REACHES)).toEqual([["stage"], ["main"]]);
    git(on.repo, "config", "include.path", "../../other/shared.config");
    await expect(apartFrom(await ownPlace(on.worktree, on.env), on.env)).rejects.toThrow("other/shared.config`, a file of a linked worktree");
  });

  it("is none where the main checkout's place for it leads back into the worktree", async () => {
    const on = await item();
    rmSync(join(on.repo, "tools"), { recursive: true });
    symlinkSync(join(on.worktree, "tools"), join(on.repo, "tools"));
    git(on.repo, "config", "core.sshCommand", "./tools/prog");
    expect(await on.both(REACHES)).toEqual([["stage"], []]);
  });

  it("is none where no main checkout is known", async () => {
    const on = await item();
    const store = join(on.base, "store");
    renameSync(join(on.repo, ".git"), store);
    writeFileSync(join(on.worktree, ".git"), `gitdir: ${join(store, "worktrees", "item")}\n`);
    git(on.worktree, "config", "core.sshCommand", `${on.worktree}/tools/prog`);
    // What stands at the same place below git's folder is no file of a checkout.
    mkdirSync(join(store, "tools"));
    standIn(join(store, "tools", "prog"), `echo "git's folder" >> "$OWLERY_CASE_MARKS"`);
    const place = await ownPlace(on.worktree, on.env);
    expect(place.is).toBe("the git directory");
    expect([await on.ran(REACHES, place.folder, on.env), await on.ran(REACHES, place.folder, await apartFrom(place, on.env))]).toEqual([["stage"], []]);
  });
});

describe("what such a git is given", () => {
  it("is nothing where each path leads elsewhere: into the main checkout, or into a linked worktree of another repository", async () => {
    const [on, other] = [await item(), await item()];
    git(on.repo, "config", "core.sshCommand", "./tools/prog");
    git(on.repo, "config", "core.askPass", `${other.worktree}/tools/prog`);
    git(on.repo, "config", "credential.helper", `${on.worktree}/../project/tools/prog`);
    expect(await apartFrom(await ownPlace(on.worktree, on.env), on.env)).toEqual(asMade(on.env));
  });

  it("is a throw that names the file where the configuration takes settings from one of a linked worktree, and none for the main checkout's", async () => {
    const on = await item();
    for (const folder of [on.repo, on.worktree]) writeFileSync(join(folder, "shared.config"), "[owlery]\n\tcase = yes\n");
    const { env } = on;
    const place = await ownPlace(on.worktree, env);
    git(on.repo, "config", "include.path", "../shared.config");
    expect(await apartFrom(place, env)).toEqual(asMade(env));
    git(on.repo, "config", "include.path", `${on.repo}/../item/shared.config`);
    await expect(apartFrom(place, env)).rejects.toThrow(`git's configuration takes settings from \`${on.repo}/../item/shared.config\`, a file of`);
  });
});
