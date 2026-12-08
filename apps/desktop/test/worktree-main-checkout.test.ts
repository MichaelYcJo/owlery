// layer: logic
// The main checkout of a repository as git's list of its worktrees names it
// (`src/daemon/worktree-repository.ts#mainCheckout`), read from the text
// `git worktree list --porcelain` prints. The case gives the text as a value
// and starts no process; the cases that run git for a folder's repository are
// `worktree-repository.test.ts`'s.
import { describe, expect, it } from "vitest";
import { mainCheckout } from "../src/daemon/worktree-repository";

describe("the repository of a folder", () => {
  it("reads the main checkout as the first worktree git lists, bare or not, and none where git listed no worktree", () => {
    const listed = "worktree /r/project\nHEAD 1234\nbranch refs/heads/main\n\nworktree /w/project/linked\nHEAD 1234\nbranch refs/heads/side\n\n";
    expect(mainCheckout(listed)).toEqual({ folder: "/r/project", bare: false });
    // A bare repository's folder, with a linked worktree that is not bare after it.
    expect(mainCheckout("worktree /r/bare.git\nbare\n\nworktree /w/of-bare\nHEAD 1234\nbranch refs/heads/side\n\n")).toEqual({ folder: "/r/bare.git", bare: true });
    expect(mainCheckout("")).toBeNull();
    expect(mainCheckout("HEAD 1234\n")).toBeNull();
  });
});
