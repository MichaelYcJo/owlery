// layer: logic
// Where a work item's worktree goes (`src/daemon/worktrees.ts`): the slug a
// creation's folder takes from a title, and the folder the worktrees stand
// under. Each case calls the function with values and starts no process; the
// cases of a creation, which run git, are `worktrees.test.ts`'s.
import { homedir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { slugFor, worktreesRoot } from "../src/daemon/worktrees";

describe("slugFor", () => {
  it("lower-cases the title and turns each run of other characters into one dash", () => {
    expect(slugFor("Fix the login bug")).toBe("fix-the-login-bug");
    expect(slugFor("Add OAuth2 -- (again)!")).toBe("add-oauth2-again");
  });

  it("trims the dashes at both ends", () => {
    expect(slugFor("  [urgent] crash on start?  ")).toBe("urgent-crash-on-start");
  });

  it("cuts the slug to 40 characters, and leaves no dash where it cut", () => {
    expect(slugFor("a".repeat(60))).toBe("a".repeat(40));
    expect(slugFor(`${"a".repeat(39)} bcd`)).toBe("a".repeat(39));
  });

  it("leaves nothing of a title with no letter or digit of its own", () => {
    expect(slugFor("")).toBe("");
    expect(slugFor("로그인 버그")).toBe("");
    expect(slugFor(" -- ")).toBe("");
  });
});

describe("worktreesRoot", () => {
  it("is OWLERY_WORKTREES when set, and ~/.owlery/worktrees otherwise", () => {
    expect(worktreesRoot({ OWLERY_WORKTREES: "/somewhere/else" })).toBe("/somewhere/else");
    expect(worktreesRoot({})).toBe(join(homedir(), ".owlery", "worktrees"));
    expect(worktreesRoot({ OWLERY_WORKTREES: "" })).toBe(join(homedir(), ".owlery", "worktrees"));
  });
});
