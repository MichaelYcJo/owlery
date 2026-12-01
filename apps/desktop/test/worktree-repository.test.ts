// layer: process
// The repository of a folder (`src/daemon/worktree-repository.ts`): its
// main checkout, the top-level folder a creation and a plan take, and the
// refusals of a folder outside any repository. Each case runs git in a
// temporary repository.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { mainCheckout, repositoryOf, repositoryOfSync } from "../src/daemon/worktree-repository";
import { createWorktree, planWorktree } from "../src/daemon/worktrees";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the repository of a folder", () => {
  /** A linked worktree of the repository, on a branch of its own, with a folder inside it. */
  function linked(made: { repo: string; base: string }): { worktree: string; inside: string } {
    const worktree = join(made.base, "linked");
    git(made.repo, "worktree", "add", "--quiet", "-b", "side", worktree);
    const inside = join(worktree, "src", "deep");
    mkdirSync(inside, { recursive: true });
    return { worktree, inside };
  }

  /** A bare repository with one commit, and a linked worktree of it. */
  function bare(made: { repo: string; base: string }): { worktree: string } {
    const folder = join(made.base, "bare.git");
    git(made.base, "clone", "--quiet", "--bare", made.repo, folder);
    const worktree = join(made.base, "of-bare");
    git(folder, "worktree", "add", "--quiet", "-b", "side", worktree);
    return { worktree };
  }

  it("reads the main checkout as the first worktree git lists, bare or not, and none where git listed no worktree", () => {
    const listed = "worktree /r/project\nHEAD 1234\nbranch refs/heads/main\n\nworktree /w/project/linked\nHEAD 1234\nbranch refs/heads/side\n\n";
    expect(mainCheckout(listed)).toEqual({ folder: "/r/project", bare: false });
    // A bare repository's folder, with a linked worktree that is not bare after it.
    expect(mainCheckout("worktree /r/bare.git\nbare\n\nworktree /w/of-bare\nHEAD 1234\nbranch refs/heads/side\n\n")).toEqual({ folder: "/r/bare.git", bare: true });
    expect(mainCheckout("")).toBeNull();
    expect(mainCheckout("HEAD 1234\n")).toBeNull();
  });

  it("is the top-level folder of the main checkout, for a folder inside the main checkout and for one inside a linked worktree alike", async () => {
    const made = repository();
    const { worktree, inside } = linked(made);
    mkdirSync(join(made.repo, "src"));
    for (const folder of [made.repo, join(made.repo, "src"), worktree, inside]) {
      expect(await repositoryOf(folder)).toBe(made.repo);
      expect(repositoryOfSync(folder)).toBe(made.repo);
    }
  });

  it("is the checkout's folder where git keeps the git directory elsewhere, a submodule's and one made with a separate git directory, and refuses a linked worktree of either, whose main checkout git does not name", async () => {
    const made = repository("super");
    const lib = repository("lib");
    git(made.repo, "-c", "protocol.file.allow=always", "submodule", "add", "--quiet", lib.repo, "sub");
    const sub = join(made.repo, "sub");
    mkdirSync(join(sub, "src"));
    const apart = join(made.base, "apart");
    git(made.base, "init", "--quiet", "--initial-branch=main", "--separate-git-dir", join(made.base, "apart.git"), apart);
    git(apart, "-c", "user.name=Owlery Test", "-c", "user.email=test@owlery.invalid", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "first");
    for (const [folder, checkout] of [[sub, sub], [join(sub, "src"), sub], [apart, apart]] as const) {
      expect(await repositoryOf(folder)).toBe(checkout);
      expect(repositoryOfSync(folder)).toBe(checkout);
    }
    expect((await createWorktree({ folder: sub, title: "In the submodule", root: made.root })).repo).toBe(sub);
    // For a linked worktree of either, git lists a git directory first, and names no checkout.
    for (const [checkout, name] of [[sub, "of-sub"], [apart, "of-apart"]] as const) {
      const worktree = join(made.base, name);
      git(checkout, "worktree", "add", "--quiet", "-b", "side", worktree);
      await expect(repositoryOf(worktree)).rejects.toThrow(`${worktree} is a worktree of a repository whose main checkout git does not name`);
      expect(repositoryOfSync(worktree)).toBeNull();
    }
  });

  it("refuses a folder outside any repository with the sentence a creation there gets, and a folder whose repository has a bare main checkout with a sentence of its own", async () => {
    const made = repository();
    const plain = join(made.base, "plain");
    mkdirSync(plain);
    const { worktree } = bare(made);
    await expect(repositoryOf(plain)).rejects.toThrow(`${plain} is not inside a git repository`);
    await expect(repositoryOf(join(made.base, "missing"))).rejects.toThrow(`${join(made.base, "missing")} is not inside a git repository`);
    await expect(repositoryOf(worktree)).rejects.toThrow(`${worktree} belongs to a bare repository, which has no checkout to keep`);
    // The bare repository's own folder is refused as its worktree is.
    const bareFolder = join(made.base, "bare.git");
    await expect(repositoryOf(bareFolder)).rejects.toThrow(`${bareFolder} belongs to a bare repository, which has no checkout to keep`);
    // The read at the daemon's start gives no folder for any of the four, and throws for none.
    expect([repositoryOfSync(plain), repositoryOfSync(join(made.base, "missing")), repositoryOfSync(worktree), repositoryOfSync(bareFolder)]).toEqual([null, null, null, null]);
  });

  it("waits two seconds in all at the daemon's start for a folder git does not answer for, over the two commands the read can take", () => {
    const made = repository();
    const bin = join(made.base, "slow-bin");
    mkdirSync(bin);
    // A git that answers no command within the wait, and ends at the signal the timeout sends.
    standIn(join(bin, "git"), "exec sleep 6");
    const path = process.env.PATH ?? "";
    process.env.PATH = `${bin}:${path}`;
    const began = Date.now();
    let read: string | null;
    try {
      read = repositoryOfSync(made.repo);
    } finally {
      process.env.PATH = path;
    }
    const waited = Date.now() - began;
    expect(read).toBeNull();
    expect(waited).toBeGreaterThanOrEqual(1900);
    expect(waited).toBeLessThan(3000);
  });

  it("puts a work item created in a linked worktree's folder under the main checkout, in the worktrees' folder of its name, and plans it there", async () => {
    const made = repository();
    const { inside } = linked(made);
    const plan = await planWorktree({ folder: inside, title: "From a worktree", root: made.root });
    expect([plan.branch, plan.worktree]).toEqual(["owlery/from-a-worktree", join(made.root, "project", "from-a-worktree")]);
    const place = await createWorktree({ folder: inside, title: "From a worktree", root: made.root });
    expect([place.repo, place.worktree]).toEqual([made.repo, join(made.root, "project", "from-a-worktree")]);
  });
});
