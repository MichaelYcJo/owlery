// layer: process
// `repositories.ts#temporaryRepository` given a folder, which the screenshot run's scene stands in at one name in every run (./screenshots-folder.ts): the repository and the worktrees' folder stand under it, made where it is not there, and it is removed with the repository.
import { existsSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { git, temporaryRepository } from "./repositories";
import { removeFolder } from "./remove-folder";

it("makes the repository and the worktrees' folder under the folder it is given, made where it is not there, and removes that folder", () => {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "owlery-repository-at-")));
  try {
    const at = join(parent, "scene");
    const made = temporaryRepository("project", at);
    expect(made.base).toBe(at);
    expect(made.repo).toBe(join(at, "project"));
    expect(made.root).toBe(join(at, "worktrees"));
    expect(git(made.repo, "log", "--format=%s").trim()).toBe("first");
    made.remove();
    expect(existsSync(at)).toBe(false);
  } finally {
    removeFolder(parent);
  }
});
