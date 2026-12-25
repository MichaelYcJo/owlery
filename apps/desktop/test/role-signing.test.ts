// layer: process
// What git does with the settings a role's launch gives its commands
// (`src/daemon/role-signing.ts`): it signs nothing by itself, whichever
// config asks and whichever format signs, and starts the signing program only
// where a command asks for a signature. Each case runs git itself, under a
// home, a key and a repository of its own, with an environment made whole, so
// neither the suite's git settings nor those of a role session the suite runs
// in reach it. The cases of what the daemon reads of a branch's commits, and
// of a record that holds its decision already, call that read on the same
// repository; the chain that records the decision is
// `chain-role-signing.test.ts`'s. GPG is a stand-in that writes that it was started and fails,
// as a `gpg` with no key does; `gpg` itself is not run.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readDecisionRecord, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { SIGNING_SETTINGS, UNSIGNED_DECIDED, signingOff, unsignedDecision } from "../src/daemon/role-signing";
import { ownPath } from "./own-repository";
import { ready } from "./planted-repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A case's folder: a home whose git settings name a person and no signing, and a repository of one commit, with a branch `side` of one more. */
interface Signing {
  base: string;
  home: string;
  repo: string;
}

/** Runs git in the repository under the case's home and with `given`, and gives its exit code and its words. */
function git({ home, repo }: Signing, given: Record<string, string>, ...args: string[]): { code: number | null; said: string } {
  const { status, stdout, stderr } = spawnSync("git", args, { cwd: repo, encoding: "utf8", env: { PATH: process.env.PATH ?? "", HOME: home, GIT_CONFIG_NOSYSTEM: "1", ...given } });
  return { code: status, said: `${stdout}${stderr}` };
}

/** Runs git for the case's setup or its reads, holds that it passed, and gives what it printed. */
function passes(at: Signing, ...args: string[]): string {
  const { code, said } = git(at, {}, ...args);
  expect(code, `git ${args.join(" ")}: ${said}`).toBe(0);
  return said;
}

const built = world((): Signing => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-signing-")));
  const at = { base, home: join(base, "home"), repo: join(base, "repo") };
  mkdirSync(at.home);
  mkdirSync(at.repo);
  writeFileSync(join(at.home, ".gitconfig"), "[user]\n\tname = Owlery Test\n\temail = test@owlery.invalid\n[init]\n\tdefaultBranch = main\n");
  passes(at, "init", "--quiet");
  passes(at, "commit", "--quiet", "--allow-empty", "-m", "first");
  passes(at, "switch", "--quiet", "-c", "side");
  writeFileSync(join(at.repo, "side.txt"), "side\n");
  passes(at, "add", "side.txt");
  passes(at, "commit", "--quiet", "-m", "side");
  passes(at, "switch", "--quiet", "main");
  return at;
});

/** The settings files git reads in the case, by their bytes. */
const configs = ({ home, repo }: Signing): string[] => [join(home, ".gitconfig"), join(repo, ".git", "config")].map((file) => readFileSync(file, "utf8"));

/** Names in the repository's own config a signing program that writes that it was started and fails, and gives whether it was started. */
function failingProgram(at: Signing): () => boolean {
  const started = join(at.base, "started");
  passes(at, "config", "gpg.program", standIn(join(at.base, "gpg"), `echo started > '${started}'\nexit 2`));
  passes(at, "config", "user.signingkey", "0123456789ABCDEF");
  return () => existsSync(started);
}

describe("git under the settings a role's launch gives", () => {
  it("makes a commit unsigned where the person's settings sign with an SSH key it cannot read, and writes no settings file (S1 of #2008)", async () => {
    const at = await built.copy(cleanups);
    const key = join(at.home, ".ssh", "sign");
    mkdirSync(join(at.home, ".ssh"));
    execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
    for (const [name, value] of [["gpg.format", "ssh"], ["user.signingkey", `${key}.pub`], ["commit.gpgsign", "true"]] as const) passes(at, "config", "--global", name, value);
    // The settings sign: the key can be read, and the commit holds a signature.
    expect(git(at, {}, "commit", "--quiet", "--allow-empty", "-m", "signed").code).toBe(0);
    expect(passes(at, "cat-file", "commit", "HEAD")).toContain("\ngpgsig ");
    chmodSync(join(at.home, ".ssh"), 0);
    cleanups.push(() => chmodSync(join(at.home, ".ssh"), 0o700));
    const [head, before] = [passes(at, "rev-parse", "HEAD"), configs(at)];
    // With the folder refused, git makes no commit until the launch's settings are given.
    expect(git(at, {}, "commit", "--quiet", "--allow-empty", "-m", "refused").code).not.toBe(0);
    expect(passes(at, "rev-parse", "HEAD")).toBe(head);
    expect(git(at, signingOff(), "commit", "--quiet", "--allow-empty", "-m", "unsigned")).toEqual({ code: 0, said: "" });
    expect(passes(at, "log", "-1", "--format=%s")).toBe("unsigned\n");
    expect(passes(at, "cat-file", "commit", "HEAD")).not.toContain("gpgsig");
    expect(configs(at)).toEqual(before);
  });

  it.each([["unset", null], ["`openpgp`", "openpgp"]])("starts no signing program and makes the commit unsigned where GPG signs, `gpg.format` %s (S2 of #2008)", async (_said, format) => {
    const at = await built.copy(cleanups);
    const started = failingProgram(at);
    if (format !== null) passes(at, "config", "--global", "gpg.format", format);
    passes(at, "config", "--global", "commit.gpgsign", "true");
    expect(git(at, signingOff(), "commit", "--quiet", "--allow-empty", "-m", "unsigned")).toEqual({ code: 0, said: "" });
    expect(started()).toBe(false);
    expect(passes(at, "cat-file", "commit", "HEAD")).not.toContain("gpgsig");
    // Without them the program is started and no commit is made.
    expect(git(at, {}, "commit", "--quiet", "--allow-empty", "-m", "refused").code).not.toBe(0);
    expect(started()).toBe(true);
    expect(passes(at, "log", "-1", "--format=%s")).toBe("unsigned\n");
  });

  it.each([
    ["a commit", "commit.gpgsign", ["commit", "--quiet", "--allow-empty", "-m", "made"], "HEAD"],
    ["the commit of a merge", "commit.gpgsign", ["merge", "--quiet", "--no-ff", "-m", "made", "side"], "HEAD"],
    ["an annotated tag under `tag.gpgsign`", "tag.gpgsign", ["tag", "-a", "-m", "made", "made"], "made"],
    // Git signs under it an annotated tag that no `-a` asked for, since `-a` on the command line wins over the setting.
    ["an annotated tag under `tag.forceSignAnnotated`", "tag.forceSignAnnotated", ["tag", "-m", "made", "made"], "made"],
  ])("makes %s unsigned where the repository's own config signs it (S3 of #2008)", async (_said, setting, act, made) => {
    const at = await built.copy(cleanups);
    const started = failingProgram(at);
    passes(at, "config", setting, "true");
    // The settings sign it: without the launch's, git starts the program, which fails.
    expect(git(at, {}, ...act).code).not.toBe(0);
    expect(started()).toBe(true);
    // A merge git could not commit leaves itself under way, which the next one would refuse.
    if (act[0] === "merge") passes(at, "merge", "--abort");
    expect(git(at, signingOff(), ...act)).toEqual({ code: 0, said: "" });
    const text = passes(at, "cat-file", "-p", made);
    expect(text).toContain("made\n");
    expect(text).not.toMatch(/gpgsig|SIGNATURE/u);
  });

  it("starts the signing program where a command asks for a signature itself, and makes no commit where the program fails (S4 of #2008)", async () => {
    const at = await built.copy(cleanups);
    const started = failingProgram(at);
    expect(git(at, signingOff(), "commit", "--quiet", "--allow-empty", "-S", "-m", "asked").code).not.toBe(0);
    expect(started()).toBe(true);
    expect(passes(at, "log", "-1", "--format=%s")).toBe("first\n");
  });
});

describe("what the daemon reads of a role's commits", () => {
  /** Runs `work` with this process's git reading the case's home and no setting a role's launch gave the suite. */
  const under = <T>({ home }: Signing, work: () => T): T => {
    const inherited = Object.keys(process.env).filter((name) => /^GIT_CONFIG_(?:COUNT|KEY_\d+|VALUE_\d+)$/u.test(name));
    return withEnvironment({ ...Object.fromEntries(inherited.map((name) => [name, undefined])), GIT_CONFIG_GLOBAL: join(home, ".gitconfig"), GIT_CONFIG_NOSYSTEM: "1" }, work);
  };
  /** The case's repository, whose person's settings sign with a key of the case's own, and its head. */
  const signing = async (): Promise<Signing & { from: string }> => {
    const at = await built.copy(cleanups);
    const key = join(at.home, "sign");
    execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
    for (const [name, value] of [["gpg.format", "ssh"], ["user.signingkey", `${key}.pub`], ["commit.gpgsign", "true"]] as const) passes(at, "config", "--global", name, value);
    return { ...at, from: passes(at, "rev-parse", "HEAD").trim() };
  };
  const unsigned = (at: Signing, message: string): void => expect(git(at, signingOff(), "commit", "--quiet", "--allow-empty", "-m", message).code).toBe(0);

  it("owes the decision where a commit made since the start carries no signature, though it speaks of one and a signed one follows it, and none for signed commits alone, for an unsigned one before the start or for a start it could not read (#2008)", async () => {
    const at = await signing();
    const owes = (from: string | null) => under(at, () => unsignedDecision(at.repo, from, null, "owlery"));
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "the person's");
    expect([await owes(at.from), await owes(null)]).toEqual([null, null]);
    unsigned(at, "a role's\n\ngpgsig is a header");
    const after = passes(at, "rev-parse", "HEAD").trim();
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "Owlery's");
    expect(await owes(at.from)).toMatchObject({ kind: "local", decided: UNSIGNED_DECIDED, by: "owlery" });
    expect(await owes(after)).toBeNull();
  });

  it.each([
    ["the settings do not sign", (at: Signing) => { unsigned(at, "a role's"); passes(at, "config", "commit.gpgsign", "false"); }],
    ["no commit was made since the start", () => undefined],
    ["git cannot read the setting, which it does not throw", (at: Signing) => { unsigned(at, "a role's"); passes(at, "config", "commit.gpgsign", "neither"); }],
    ["a signed merge brought unsigned commits of another branch", (at: Signing) => passes(at, "merge", "--quiet", "--no-ff", "-m", "the base", "side")],
  ] as const)("owes none where %s (S9 of #2008)", async (_why, before) => {
    const at = await signing();
    before(at);
    expect(await under(at, () => unsignedDecision(at.repo, at.from, null, "owlery"))).toBeNull();
  });

  it("reads the signature of a commit in a repository whose objects are SHA-256 (#2008)", async () => {
    const own = await signing();
    const at = { ...own, repo: join(own.base, "sha256") };
    mkdirSync(at.repo);
    passes(at, "init", "--quiet", "--object-format=sha256");
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "first");
    const from = passes(at, "rev-parse", "HEAD").trim();
    const owes = () => under(at, () => unsignedDecision(at.repo, from, null, "owlery"));
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "the person's");
    expect(await owes()).toBeNull();
    unsigned(at, "a role's");
    expect(await owes()).not.toBeNull();
  });

  it.each<[string, (cwd: string, made: ReturnType<typeof ready>) => void]>([
    ["an untracked one", (cwd, made) => void made.plants(cwd, "vendor/x")],
    ["a committed one", (cwd, made) => made.enters(cwd, "vendor/x", made.plants(cwd, "vendor/x"))],
  ])("runs nothing a repository planted in the worktree names, %s, and starts no program the person's settings name for a log (#470, #583)", async (_which, plants) => {
    const at = await signing();
    const made = ready(cleanups);
    plants(at.repo, made);
    unsigned(at, "a role's");
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "Owlery's");
    const started = join(at.base, "started");
    const program = standIn(join(at.base, "starts"), `echo started > '${started}'`);
    writeFileSync(join(at.home, "signers"), "");
    for (const [name, value] of [["log.showSignature", "true"], ["gpg.ssh.allowedSignersFile", join(at.home, "signers")], ["gpg.ssh.program", program], ["core.pager", program], ["pager.log", "true"], ["diff.external", program], ["core.fsmonitor", program]] as const) passes(at, "config", "--global", name, value);
    expect(await under(at, () => unsignedDecision(at.repo, at.from, null, "owlery"))).not.toBeNull();
    expect([made.ran(), existsSync(started)]).toEqual([false, false]);
    // Both are live: a log that checks signatures starts the one, and a git that enters the repository the other.
    git(at, {}, "log", "-1");
    git({ ...at, repo: join(at.repo, "vendor", "x") }, {}, "status");
    expect([made.ran(), existsSync(started)]).toEqual([true, true]);
  });

  it("owes none where the record in the worktree holds the decision, whatever its state, and owes it beside another decision of the kind (S8 of #2008)", async () => {
    const at = await signing();
    unsigned(at, "a role's");
    const owes = () => under(at, () => unsignedDecision(at.repo, at.from, at.repo, "owlery"));
    const record = join(at.repo, "decisions.md");
    const owed = await owes();
    writeFileSync(record, withDecision("", { kind: "local", decided: "The build of phase 1 made `.env` on the machine.", grounds: "It was read." }));
    expect(await owes()).toEqual(owed);
    expect(owed).not.toBeNull();
    const held = owed === null ? "" : withDecision("", owed);
    const reversed = withReversal(held, 1, "Sign them.");
    expect(readDecisionRecord(reversed)).toMatchObject({ decisions: [{ state: { is: "reversed" } }], refusals: [] });
    for (const text of [held, reversed]) {
      writeFileSync(record, text);
      expect(await owes()).toBeNull();
    }
  });
});

describe("the rule of both editions of `docs/architecture.md`", () => {
  it("names each setting a role's launch turns off, in the paragraph of the commands' sandbox (#2008)", () => {
    for (const [file, opening] of [["docs/architecture.md", "**A role session's commands run in the operating system's sandbox"], ["docs/architecture.ko.md", "**역할 세션의 명령은 운영체제의 샌드박스 안에서 돌고"]] as const) {
      const rule = readFileSync(ownPath(file, __filename), "utf8").split("\n").find((line) => line.startsWith(opening)) ?? "";
      expect(SIGNING_SETTINGS.filter((setting) => !rule.includes(`\`${setting}\``)), file).toEqual([]);
    }
  });

  it("says in both that the first stage whose session commits where the settings sign is marked heavy once for the work item (#2008)", () => {
    for (const [file, says] of [
      ["docs/architecture.md", "The first stage of a work item whose session commits where the person's git settings sign commits is marked heavy too, once for the work item: its decision says that the commits a role session makes on the branch are not signed, and no later commit adds a signature to one ([Agent adapters](#agent-adapters)). The stage's commits are read as it ends, over a repository it left in the worktree too, since neither `git config --get` nor `git log --format=raw` enters one."],
      ["docs/architecture.ko.md", "사람의 git 설정이 커밋에 서명하게 하는 곳에서 세션이 커밋한 첫 단계도 작업마다 한 번 무거운 결정으로 표시합니다. 그 결정은 그 브랜치에서 역할 세션이 만드는 커밋에 서명이 없다고 말하며, 나중의 어떤 커밋도 그런 커밋에 서명을 더하지 못합니다([에이전트 어댑터](#에이전트-어댑터)). 단계의 커밋은 단계가 끝날 때 읽고, 단계가 워크트리에 저장소를 남겼을 때에도 그렇습니다. `git config --get`도 `git log --format=raw`도 그 저장소에 들어가지 않기 때문입니다."],
    ] as const) expect(readFileSync(ownPath(file, __filename), "utf8").includes(says), file).toBe(true);
  });
});
