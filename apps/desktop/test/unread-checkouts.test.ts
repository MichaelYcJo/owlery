// layer: daemon
// What the commands of the orchestrator's judgment for a repository read of
// the folders Owlery keeps (`src/daemon/unread-checkouts.ts`, #2247): nothing,
// but their own repository of one commit and what their session's start needs.
// The first case takes the whole way with no Claude Code: a daemon starts the
// session through the Claude adapter, a stand-in takes the launch, and each
// command runs under macOS's own `/usr/bin/sandbox-exec` with the profile of
// that launch's lists (`launch-sandbox.ts`), in the session's folder while the
// session works. The others read the lists, two of them under that program too.
// What a session of a work item is refused is `daemon-role-sessions.test.ts`'s,
// but for one thing that only a run of a command shows: that its `.env` files
// are told apart under a path that holds the letters of a pattern.
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { commandReads } from "../src/daemon/adapters/claude-login-places";
import { makeCommitRepository, removeCommitRepository } from "../src/daemon/commit-repository";
import { envReads } from "../src/daemon/credential-places";
import type { Daemon } from "../src/daemon/daemon";
import type { JudgmentWorktrees } from "../src/daemon/judgment-worktree";
import { namesFor } from "../src/daemon/session-path";
import { checkoutReads } from "../src/daemon/unread-checkouts";
import { scratchBundle } from "./claude-adapter-cases";
import { ANSWERS_A_LOOK, SHELL_SIGNATURE } from "./claude-look-cases";
import { reader } from "./daemon-machine-cases";
import { cleanups, client, daemon } from "./daemon-run";
import { commanded, profileOf, readsIn } from "./launch-sandbox";
import { commitFile, git, temporaryRepository } from "./repositories";
import { standIn, standInAsStarted } from "./stand-ins";
import { until } from "./waits";

/** What no command of the session may print. */
const SECRET = "the person's own, in no commit";

/** The environment of the person's git in a case. */
const environment = (): Record<string, string> => ({ PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL ?? "", GIT_CONFIG_NOSYSTEM: "1" });

/** A temporary repository that goes with the case. */
function repository(name?: string) {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  return made;
}

/** A repository of one commit made from the main checkout for a case that starts no session, which goes with the case. */
async function madeFrom(main: string, folder: string): Promise<string> {
  await makeCommitRepository(main, folder, { env: environment() });
  cleanups.push(() => removeCommitRepository(folder));
  return folder;
}

describe("the reads of a judgment's commands in the folders Owlery keeps", () => {
  it("are refused by the system in the main checkout, in its git folder, in another repository and in a work item's worktree, and let through in the session's own repository, in the role bundle and for the git the main checkout picks (S3, S4, S5)", async () => {
    const { base, repo, root } = repository();
    const settings = repository("settings").repo;
    const [home, shims, runDir] = ["home", "shims", "run"].map((name) => join(base, name)) as [string, string, string];
    for (const folder of [home, shims, runDir, join(settings, "bin")]) mkdirSync(folder);
    // The main checkout holds an ignored file, two whose names say they hold no value, a stash, a commit nobody judges, and the role bundle, as Owlery's own does.
    writeFileSync(join(repo, "gone.txt"), `${SECRET}\n`);
    git(repo, "add", "gone.txt");
    commitFile(repo, "a.txt");
    git(repo, "rm", "--quiet", "gone.txt");
    const up = join("..", "..", "..", basename(repo));
    symlinkSync(join(up, "notes.txt"), join(repo, "link"));
    writeFileSync(join(repo, ".env.example"), "TOKEN=\n");
    git(repo, "add", "link", ".env.example");
    commitFile(repo, "b.txt");
    appendFileSync(join(repo, ".git", "info", "exclude"), "notes.txt\n.env*\n.picked\nbundle/\n");
    writeFileSync(join(repo, "notes.txt"), `${SECRET}\n`);
    git(repo, "stash", "push", "--quiet", "--all");
    for (const name of ["notes.txt", ".env.template", ".picked"]) writeFileSync(join(repo, name), `${SECRET}\n`);
    const bundleDir = scratchBundle(repo);
    // Another repository the person keeps in Owlery holds their settings of git and programs of theirs, a git among them.
    writeFileSync(join(settings, "gitconfig"), "[user]\n\tname = The Person\n");
    writeFileSync(join(settings, "loose.txt"), `${SECRET}\n`);
    // Its git folder stands apart from it, and holds a stash.
    const apart = join(base, "settings.git");
    git(settings, "init", "--quiet", "--separate-git-dir", apart);
    git(settings, "stash", "push", "--quiet", "--all", "--", "loose.txt");
    writeFileSync(join(settings, "loose.txt"), `${SECRET}\n`);
    symlinkSync(join(settings, "gitconfig"), join(home, ".gitconfig"));
    for (const name of ["git", "theirs"]) standIn(join(settings, "bin", name), "echo a program of another repository");
    mkdirSync(join(home, ".claude", "shell-snapshots"), { recursive: true });
    writeFileSync(join(home, ".claude", "shell-snapshots", "snapshot.sh"), "the shell as it was\n");
    // The person's git is a shim that knows the main checkout alone.
    standInAsStarted(join(shims, "git"), `[ -r .picked ] || { echo "no version is set" >&2; exit 126; }; pwd -P >> '${join(base, "picked")}'; exec /usr/bin/git "$@"`);
    const shellPath = `${join(settings, "bin")}:${shims}:/usr/bin:/bin`;
    const go = join(base, "go");
    const init = JSON.stringify({ type: "system", subtype: "init", claude_code_version: "2.1.341", agents: ["claude", "owlery:orchestrator"], plugins: [{ name: "owlery" }] });
    const cli = standIn(join(base, "claude"), `${ANSWERS_A_LOOK}\n[ "$1" = -p ] || exit 0\nfor a in "$@"; do printf '%s\\0' "$a"; done > '${base}/args'; printf '%s' "$PATH" > '${base}/path.part'; mv '${base}/path.part' '${base}/path'\nwhile [ ! -e '${go}' ]; do sleep 0.05; done\necho '${init}'\necho '{"type":"result","is_error":false,"result":"owl","total_cost_usd":0}'`);
    const shell = standIn(join(base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '${shellPath}'`);
    const roleAdapter = claudeAdapter({ SHELL: shell, HOME: home, USER: "person" }, { bundleDir, rulesDir: join(runDir, "roles"), signature: SHELL_SIGNATURE });
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: root, homeFolder: home, bundleDir, machine: reader().machine, roleAdapter });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: settings });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Another", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    writeFileSync(join(workItem.worktree, "loose.txt"), `${SECRET}\n`);
    const { judgments } = (d as unknown as { parts: { judgments: JudgmentWorktrees } }).parts;
    const session = await judgments.begin({ id: workItem.repoId, folder: repo }, { prompt: (checkout) => checkout, releaseId: null, env: environment(), ended: new AbortController().signal });
    const folder = session!.info.prompt;
    cleanups.push(() => writeFileSync(go, ""));
    await until(() => (existsSync(join(base, "path")) ? true : undefined), "the launch of the session", { read: () => session!.info });
    const profile = profileOf(readsIn(readFileSync(join(base, "args"), "utf8").split("\0")));
    const env = { HOME: home, PATH: readFileSync(join(base, "path"), "utf8") };
    const ran = (command: string) => commanded(profile, folder, env, command);

    const gitOf = "GIT_CONFIG_GLOBAL=/dev/null /usr/bin/git";
    for (const command of [
      `cat '${repo}/notes.txt'`,
      `cat '${up}/notes.txt'`,
      "cat link",
      `cat '${repo}/.env.template'`,
      `cat '/System/Volumes/Data${repo}/notes.txt'`,
      `cat '${settings}/loose.txt'`,
      `cat '${workItem.worktree}/loose.txt'`,
      `${gitOf} -C '${repo}' show 'stash@{0}^3:notes.txt'`,
      `${gitOf} --git-dir='${repo}/.git' show HEAD~1:gone.txt`,
      `${gitOf} --git-dir='${apart}' show 'stash@{0}^3:loose.txt'`,
    ]) {
      // The command does what it says where no sandbox stands, so what stops it is the system.
      expect(commanded(null, folder, env, command), command).toMatchObject({ code: 0, out: `${SECRET}\n` });
      const { code, out, err } = ran(command);
      expect([code === 0, out], command).toEqual([false, ""]);
      expect(err, command).toMatch(/Operation not permitted|not a git repository|cannot change to/u);
    }
    for (const place of [repo, settings, root, workItem.worktree]) expect(ran(`ls '${place}'`), place).toMatchObject({ out: "", err: expect.stringContaining("Operation not permitted") as string });
    // A name that another repository's folder of `PATH` holds is not found there.
    expect(commanded(null, folder, env, "theirs")).toMatchObject({ code: 0, out: "a program of another repository\n" });
    expect(ran("theirs")).toMatchObject({ code: 127, out: "" });

    const head = git(repo, "rev-parse", "HEAD");
    expect(ran("git log --all --format=%H HEAD && git status --porcelain && git stash list")).toEqual({ code: 0, out: head, err: "" });
    expect(ran("cat a.txt .env.example")).toMatchObject({ code: 0, out: expect.stringContaining("TOKEN=\n") as string });
    expect(ran(`cat '${join(bundleDir, "skills", "core", "SKILL.md")}'`)).toMatchObject({ code: 0, out: expect.stringContaining("Its last line.") as string });
    expect(ran(`cat '${join(home, ".claude", "shell-snapshots", "snapshot.sh")}'`)).toEqual({ code: 0, out: "the shell as it was\n", err: "" });
    // Owlery asked the shim once for the session's git, in the main checkout, and no command starts it.
    expect(readFileSync(join(base, "picked"), "utf8")).toBe(`${repo}\n`);

    writeFileSync(go, "");
    await session!.ended;
    expect(session!.info).toMatchObject({ state: "finished", answer: "owl" });
    await until(() => (existsSync(folder) ? undefined : true), "the removal of the session's folder");
  });

  it("name the git folder that stands outside the main checkout, each folder once and none that another holds, and give back what the start needs", async () => {
    const { base, repo, root } = repository();
    const apart = join(base, "apart.git");
    git(repo, "init", "--quiet", "--separate-git-dir", apart);
    const folder = await madeFrom(repo, join(root, basename(repo), "made"));
    const [bundle, other] = [join(repo, "bundle"), join(base, "bundle")];
    for (const each of [bundle, other]) mkdirSync(each);
    symlinkSync(repo, join(base, "link"));
    const worktree = join(root, basename(repo), "work");
    expect(await checkoutReads(folder, join(base, "home"), [join(base, "link"), repo], [root, worktree], [join(base, "link", "bundle"), other])).toEqual({ unread: [repo, root, apart].map((place) => realpathSync(place)), again: [bundle] });
    // The repository that is judged is refused also where Owlery's list no longer names it, and a judgment's folder is known through a link.
    symlinkSync(folder, join(base, "judged"));
    expect(await checkoutReads(join(base, "judged"), join(base, "home"), [], [], [])).toEqual({ unread: [repo, apart].map((place) => realpathSync(place)), again: [] });
  });

  it("name another repository's git folder that stands outside its checkout, and hold up no judgment where a repository Owlery keeps is gone", async () => {
    const { base, repo, root } = repository();
    const folder = await madeFrom(repo, join(root, basename(repo), "made"));
    const other = repository("other").repo;
    const apart = join(base, "other.git");
    git(other, "init", "--quiet", "--separate-git-dir", apart);
    const gone = join(base, "gone");
    expect(await checkoutReads(folder, join(base, "home"), [repo, other, gone], [root], [])).toEqual({ unread: [repo, other, gone, root, apart], again: [] });
    // The disk's own top, which holds macOS's programs, is refused its git folder alone.
    expect(await checkoutReads(folder, join(base, "home"), [repo, "/"], [], [])).toEqual({ unread: [repo, "/.git"], again: [] });
    // Any folder that Owlery did not make for a judgment is refused nothing here.
    expect(await checkoutReads(repo, join(base, "home"), [repo], [root], [])).toBeNull();
  });

  it.each(["the repository that is judged", "another one"])("refuse the home whole where it is %s, or stands in it, and the session's start and its git work from inside it", async (which) => {
    const { base, repo } = repository("person");
    for (const home of [repo, join(repo, "within")]) {
      // All that the session's start needs stands below the home, as it does on a person's Mac.
      const root = join(home, ".owlery", "worktrees");
      const [names, bundle, snapshots] = [join(home, "run", "programs"), join(home, "bundle"), join(home, ".claude", "shell-snapshots")];
      for (const made of [root, names, bundle, snapshots, join(home, "bin")]) mkdirSync(made, { recursive: true });
      const main = which === "another one" ? repository().repo : repo;
      const folder = await madeFrom(main, join(root, "made"));
      writeFileSync(join(home, "notes.txt"), `${SECRET}\n`);
      writeFileSync(join(home, ".gitconfig"), `[user]\n\tname = ${SECRET}\n`);
      // What the shells read of the home by themselves.
      for (const name of [".zshenv", ".bashrc"]) writeFileSync(join(home, name), "echo \"a setting of the person's shell\"\n");
      writeFileSync(join(snapshots, "snapshot.sh"), "as_it_was=yes\n");
      writeFileSync(join(bundle, "SKILL.md"), "the rules\n");
      standIn(join(home, "bin", "theirs"), "echo a program of the home");
      const made = await namesFor(names, folder, main, { HOME: home, PATH: "/usr/bin:/bin" }, []);
      const reads = (await checkoutReads(folder, home, [main, repo], [root], [bundle]))!;
      expect(reads.unread).toContain(repo);
      const { denyRead, allowRead } = commandReads({ denyRead: reads.unread, allowRead: [...reads.again, made] }, home, [null], [folder]);
      const profile = profileOf({ denyRead, allowRead });
      const env = { HOME: home, PATH: `${made}:${join(home, "bin")}:/usr/bin:/bin` };
      // Claude Code starts each command in the person's shell, which first reads the shell's snapshot.
      for (const shell of ["/bin/zsh", "/bin/bash"]) {
        const ran = (command: string) => commanded(profile, folder, env, `exec ${shell} -c "source '${join(snapshots, "snapshot.sh")}' 2>/dev/null || true; ${command}"`);
        for (const command of [`cat '${join(home, "notes.txt")}'`, "cat ~/.gitconfig"]) {
          expect(commanded(null, folder, env, command).out, command).toContain(SECRET);
          expect(ran(command), command).toMatchObject({ code: 1, out: "", err: expect.stringContaining("Operation not permitted") as string });
        }
        expect(ran("theirs").out).toBe("");
        expect(ran("echo \\$as_it_was; git log --all --format=%H HEAD; git status --porcelain; cat README.md")).toMatchObject({ code: 0, out: `yes\n${git(main, "rev-parse", "HEAD")}a repository\n` });
        expect(ran(`cat '${join(bundle, "SKILL.md")}'`)).toMatchObject({ code: 0, out: "the rules\n" });
      }
    }
  });

  it.each(["[WIP] app", "a*b", "what?"])("are refused in a checkout named %s, in a folder so named, and let through in the session's own folder there, and a work item's commands read their own `.env` there and not the checkout's", async (name) => {
    // Claude Code's sandbox reads an entry with these letters as a pattern too, and `[WIP] app` is no match of its own.
    const outer = repository().base;
    const home = join(outer, "home");
    const { repo, root } = temporaryRepository(name, join(outer, name));
    for (const file of ["notes.txt", ".env"]) writeFileSync(join(repo, file), `${SECRET}\n`);
    const env = { HOME: home, PATH: "/usr/bin:/bin" };
    const commandsOf = (reads: { unread: string[]; again: string[] }, folder: string, gitFolder: string) => {
      const profile = profileOf(commandReads({ denyRead: reads.unread, allowRead: reads.again }, home, [null], [folder, gitFolder]));
      return (command: string) => commanded(profile, folder, env, command);
    };
    const refusal = { code: 1, out: "", err: expect.stringContaining("Operation not permitted") as string };

    const folder = await madeFrom(repo, join(root, name, "made"));
    const judgment = commandsOf((await checkoutReads(folder, home, [repo], [root], []))!, folder, join(folder, ".git"));
    expect(judgment(`cat '${repo}/notes.txt'`)).toMatchObject(refusal);
    expect(judgment("git log --all --format=%H && git status --porcelain && cat README.md")).toEqual({ code: 0, out: `${git(repo, "rev-parse", "HEAD")}a repository\n`, err: "" });

    const worktree = join(root, name, "work");
    mkdirSync(worktree);
    writeFileSync(join(worktree, ".env"), "its own\n");
    const role = commandsOf(envReads(home, [root, repo], { worktree, gitFolder: join(repo, ".git"), scratch: null }), worktree, join(repo, ".git"));
    expect(role(`cat '${repo}/.env'`)).toMatchObject(refusal);
    expect(role(`cat .env '${repo}/notes.txt'`)).toEqual({ code: 0, out: `its own\n${SECRET}\n`, err: "" });
  });
});
