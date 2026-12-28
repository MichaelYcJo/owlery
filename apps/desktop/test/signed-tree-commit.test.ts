// layer: process
// The commits of a release's settle made from a tree
// (`src/daemon/signed-tree-commit.ts`), and the person's git that signs
// (`src/daemon/signing-git.ts`), #2065's `frame/design.md` *Scope* item 5 and
// H2: whether a setting signs as git reads it, a commit made unsigned and made
// again with a signature on the same tree, parent and message, and what a
// signature that failed, or that did not end, gives. Git and `ssh-keygen` are
// real, with a key the case made (`signed-repositories.ts#signs`), and git runs
// with no home folder and no agent of the person's. The settle that signs
// stands in `daemon-release-signature.test.ts`.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { GitHubCli } from "../src/daemon/github";
import { releaseGit } from "../src/daemon/release-close-github";
import { signedAgain, treeCommit } from "../src/daemon/signed-tree-commit";
import { SignatureFailed, signingIn } from "../src/daemon/signing-git";
import { git, temporaryRepository } from "./repositories";
import { signs } from "./signed-repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The message of the commits the cases make, with a body and the settle's trailer. */
const MESSAGE = "docs: settle the rule changes\n\nA body of two lines,\nand its second.\n\nAICD-Routing: no work item";

/** The run's `PATH` and its own configuration of git, so no person's configuration, home folder or agent is reached. */
const environment = (): Record<string, string> => Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));

/** A repository whose git signs its commits with a key of the case's own, with the reach the settle has to it and what its one commit gives a commit made from its tree. */
function signing(more: Partial<GitHubCli> = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  signs(made.repo);
  const cli: GitHubCli = { gh: ["/usr/bin/false"], env: environment(), cwd: made.repo, limitMs: 30_000, ...more };
  const parent = git(made.repo, "rev-parse", "HEAD").trim();
  const tree = git(made.repo, "rev-parse", "HEAD^{tree}").trim();
  /** The tree, the parents, the message and whether it holds a signature, of a commit. */
  const parts = (commit: string): unknown[] => {
    const [head = "", ...body] = git(made.repo, "cat-file", "commit", commit).split("\n\n");
    return [...head.split("\n").filter((line) => /^(?:tree|parent) /u.test(line)), body.join("\n\n").trim(), head.includes("BEGIN SSH SIGNATURE")];
  };
  return { ...made, reach: { folder: made.repo, cli }, git: releaseGit(made.repo, cli), of: { tree, parent, message: MESSAGE }, parts, holds: [`tree ${tree}`, `parent ${parent}`, MESSAGE] };
}

/** What a call that must throw a `SignatureFailed` threw. */
const failure = async (made: Promise<unknown>): Promise<SignatureFailed> => {
  const error = await made.then(() => null, (thrown: unknown) => thrown);
  expect(error).toBeInstanceOf(SignatureFailed);
  return error as SignatureFailed;
};

describe("a commit made from a tree", () => {
  it("is unsigned through the settle's git whatever the setting says, and holds the same tree, parent and message once it is made again with a signature, also where git shows signatures in a log", async () => {
    const w = signing();
    git(w.repo, "config", "log.showSignature", "true");
    const unsigned = await treeCommit(w.git, null, w.of);
    expect(w.parts(unsigned)).toEqual([...w.holds, false]);
    const { git: sign } = signingIn(w.reach, "commit.gpgsign");
    const signed = await signedAgain(w.git, sign, unsigned);
    expect(w.parts(signed)).toEqual([...w.holds, true]);
    expect(w.parts(await signedAgain(w.git, sign, signed))).toEqual([...w.holds, true]);
  });

  it("gives the commit's id where git printed more before it, and throws where git printed none", async () => {
    const w = signing();
    // A trace of git's own goes where a warning of git's goes.
    const { git: sign } = signingIn({ ...w.reach, cli: { ...w.reach.cli, env: { ...w.reach.cli.env, GIT_TRACE: "1" } } }, "commit.gpgsign");
    expect(await sign(["rev-parse", "HEAD"])).toContain("trace: ");
    expect(w.parts(await treeCommit(w.git, sign, w.of))).toEqual([...w.holds, true]);
    await expect(treeCommit(w.git, () => Promise.resolve("warning: nothing"), w.of)).rejects.toThrow("git commit-tree printed no commit: warning: nothing");
  });
});

describe("the person's git that signs", () => {
  it("reads each setting as git reads a boolean, off where it is unset, and throws git's words where it is none", async () => {
    const w = signing();
    const { signs: commits } = signingIn(w.reach, "commit.gpgsign");
    const { signs: tags } = signingIn(w.reach, "tag.gpgSign");
    expect([await commits(), await tags()]).toEqual([true, false]);
    git(w.repo, "config", "commit.gpgsign", "off");
    git(w.repo, "config", "tag.gpgsign", "yes");
    expect([await commits(), await tags()]).toEqual([false, true]);
    git(w.repo, "config", "tag.gpgsign", "perhaps");
    await expect(tags()).rejects.toThrow("bad boolean config value 'perhaps' for 'tag.gpgsign'");
  });

  it("throws every line git and the signing program printed where the signature fails", async () => {
    const w = signing();
    git(w.repo, "config", "gpg.ssh.program", standIn(join(w.base, "refuses"), "printf 'one\\n\\n  two\\n' >&2; exit 1"));
    const failed = await failure(treeCommit(w.git, signingIn(w.reach, "commit.gpgsign").git, w.of));
    expect([failed.ended, failed.lines]).toEqual([null, ["error: one", "two"]]);
  });

  it("ends a signature at its limit, and says that it did not end", async () => {
    const w = signing();
    git(w.repo, "config", "gpg.ssh.program", standIn(join(w.base, "waits"), `while [ -e '${w.base}' ]; do sleep 0.05; done`));
    const failed = await failure(treeCommit(w.git, signingIn(w.reach, "commit.gpgsign", 500).git, w.of));
    expect([failed.ended, failed.lines]).toEqual(["git commit-tree did not end in 0.5 seconds and was ended", []]);
  });

  it("ends a signature as the daemon closes", async () => {
    const closing = new AbortController();
    const w = signing({ ended: closing.signal });
    const started = join(w.base, "started");
    git(w.repo, "config", "gpg.ssh.program", standIn(join(w.base, "waits"), `echo x > '${started}'; while [ -e '${w.base}' ]; do sleep 0.05; done`));
    const failing = failure(treeCommit(w.git, signingIn(w.reach, "commit.gpgsign").git, w.of));
    await until(() => (existsSync(started) ? true : undefined), "the start of the signing program");
    closing.abort();
    expect((await failing).ended).toBe("git commit-tree was ended as Owlery's daemon closed");
  });
});
