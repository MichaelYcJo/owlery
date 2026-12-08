// layer: logic
// The checks of a work item's creation, decided from the message alone
// (`src/daemon/creation-checks.ts`): what a creation's message asks, or its
// first refusal; the naming a plan's message gives; the whole folder a
// creation, a plan, a read of issues and the fetch of a base name; and the
// sentence of a worktree that holds no records place. Each case calls a
// function and reads what it returns or the sentence it refuses with; none
// starts a command. The cases that run a creation, a plan, a read of issues
// and a fetch end to end through a daemon stand in `daemon-creation.test.ts`
// and `daemon-creation-issues.test.ts`.
import { describe, expect, it } from "vitest";
import { type CreationMessage, checkNaming, creationAsked, noRecordsPlaceSays, wholeFolder } from "../src/daemon/creation-checks";

const REPO = "/work/project";
/** A creation from the form that names no issue, as the window sends it. */
const FORM: CreationMessage = { repo: REPO, title: "Fix the login bug" };
const WHOLE = { route: "whole", destination: "pull-request" } as const;
const DIRECT = { route: "direct", destination: null } as const;
const WHOLE_PATH = (folder: unknown): string => `the repository folder has to be a whole path from /, and ${JSON.stringify(folder)} is not`;
const DIRECT_REFUSED = (issues: "issue" | "issues"): string => `the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the ${issues}.`;

/** The sentence a check refuses with, or null where it refuses nothing. */
function refusal(check: () => unknown): string | null {
  try {
    check();
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("what a creation's message asks", () => {
  it("takes a creation from the form with no issue, no hand-over and no route, and one with a route, a base, a branch and a name", () => {
    expect(creationAsked(FORM)).toEqual({ numbers: [], handing: false, route: null });
    expect(creationAsked({ ...FORM, title: "", name: "amber-heron", base: "origin/main", branch: "feat/login", route: WHOLE })).toEqual({ numbers: [], handing: false, route: WHOLE });
    // A route sent as null names none, and a base or a branch git does not hold is git's to refuse.
    expect(creationAsked({ ...FORM, route: null, base: "", branch: "nope" })).toEqual({ numbers: [], handing: false, route: null });
  });

  it("takes the issues in the order the person picked them, hands over two or more, and one only where the message says so with true", () => {
    expect(creationAsked({ ...FORM, issues: [7] })).toEqual({ numbers: [7], handing: false, route: null });
    expect(creationAsked({ ...FORM, issues: [8, 7] })).toEqual({ numbers: [8, 7], handing: true, route: null });
    expect(creationAsked({ ...FORM, issues: [7], handOver: true, route: WHOLE })).toEqual({ numbers: [7], handing: true, route: WHOLE });
    expect(creationAsked({ ...FORM, issues: [Number.MAX_SAFE_INTEGER] })).toEqual({ numbers: [Number.MAX_SAFE_INTEGER], handing: false, route: null });
  });

  it("refuses issues that are no list, a number that is no whole number from 1, and an issue named twice", () => {
    expect(refusal(() => creationAsked({ ...FORM, issues: 7 }))).toBe("a work item starts from issues named by their numbers, and 7 names none");
    expect(refusal(() => creationAsked({ ...FORM, issues: null }))).toBe("a work item starts from issues named by their numbers, and null names none");
    for (const issue of [0, -1, 1.5, "7", Number.MAX_SAFE_INTEGER + 1, null]) expect(refusal(() => creationAsked({ ...FORM, issues: [7, issue] })), String(issue)).toBe(`a work item starts from an issue by its number, and ${JSON.stringify(issue)} is none`);
    expect(refusal(() => creationAsked({ ...FORM, issues: [7, 8, 7] }))).toBe("issue #7 is named twice, so no work item was created");
  });

  it("refuses a hand-over said with anything but true, and one that names no issue", () => {
    for (const handOver of ["yes", false, 1, null]) expect(refusal(() => creationAsked({ ...FORM, issues: [7], handOver })), String(handOver)).toBe(`a creation hands its issues over with true, and ${JSON.stringify(handOver)} is not it, so no work item was created`);
    expect(refusal(() => creationAsked({ ...FORM, issues: [], handOver: true }))).toBe("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
    expect(refusal(() => creationAsked({ ...FORM, handOver: true }))).toBe("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
  });

  it("reads, for a hand-over, the folder alone and no title, name or branch, and refuses a folder that is no text or no whole path", () => {
    expect(creationAsked({ repo: REPO, title: 7, name: 7, branch: 7, issues: [7, 8] })).toEqual({ numbers: [7, 8], handing: true, route: null });
    expect(creationAsked({ repo: REPO, title: undefined, branch: 7, issues: [7], handOver: true })).toEqual({ numbers: [7], handing: true, route: null });
    expect(refusal(() => creationAsked({ repo: 7, title: "Anything", issues: [7, 8] }))).toBe("a work item needs a repository folder");
    for (const relative of [".", "src", ""]) expect(refusal(() => creationAsked({ repo: relative, title: "Anything", issues: [7, 8] }))).toBe(WHOLE_PATH(relative));
  });

  it("refuses, for a creation that hands nothing over, the naming as a plan's is refused, and a branch to check out that is no text", () => {
    expect(refusal(() => creationAsked({ ...FORM, title: 7 }))).toBe("a work item needs a repository folder and a title");
    expect(refusal(() => creationAsked({ repo: 7, title: "Anything" }))).toBe("a work item needs a repository folder and a title");
    for (const relative of [".", "src", ""]) expect(refusal(() => creationAsked({ ...FORM, repo: relative }))).toBe(WHOLE_PATH(relative));
    expect(refusal(() => creationAsked({ ...FORM, name: 7 }))).toBe("a work item's name, where one is sent, is a string");
    expect(refusal(() => creationAsked({ ...FORM, issues: [7], branch: 7 }))).toBe("a work item checks out a branch by its name, and 7 is none");
    expect(refusal(() => creationAsked({ ...FORM, branch: null }))).toBe("a work item checks out a branch by its name, and null is none");
  });

  it("refuses a base that is no text, for a creation and for a hand-over", () => {
    for (const base of [7, null]) {
      expect(refusal(() => creationAsked({ ...FORM, base })), String(base)).toBe(`a work item starts from a branch's name, and ${JSON.stringify(base)} is none`);
      expect(refusal(() => creationAsked({ ...FORM, base, issues: [7, 8] })), String(base)).toBe(`a work item starts from a branch's name, and ${JSON.stringify(base)} is none`);
    }
  });

  it("refuses a route that names none of a work item's, and the direct route for a creation that names an issue, naming the issue or the issues", () => {
    for (const route of [{ route: "chain", destination: "stop" }, { route: "review", destination: "pull-request" }, "whole"]) expect(refusal(() => creationAsked({ ...FORM, route })), JSON.stringify(route)).toBe(`${JSON.stringify(route)} names no route of a work item, so no work item was created.`);
    expect(refusal(() => creationAsked({ ...FORM, issues: [7], route: DIRECT }))).toBe(DIRECT_REFUSED("issue"));
    expect(refusal(() => creationAsked({ ...FORM, issues: [7], handOver: true, route: DIRECT }))).toBe(DIRECT_REFUSED("issue"));
    expect(refusal(() => creationAsked({ ...FORM, issues: [7, 8], route: DIRECT }))).toBe(DIRECT_REFUSED("issues"));
    // The direct route makes a work item that names no issue.
    expect(creationAsked({ ...FORM, route: DIRECT })).toEqual({ numbers: [], handing: false, route: DIRECT });
  });

  it("refuses with the first check a message fails, in the order the issues, the hand-over, the folder and the naming, the base, the branch, the route and the direct route", () => {
    expect(refusal(() => creationAsked({ repo: "src", title: 7, issues: [0], handOver: "yes" }))).toBe("a work item starts from an issue by its number, and 0 is none");
    expect(refusal(() => creationAsked({ repo: "src", title: 7, issues: [7], handOver: "yes" }))).toBe('a creation hands its issues over with true, and "yes" is not it, so no work item was created');
    expect(refusal(() => creationAsked({ repo: "src", title: 7, base: 7 }))).toBe("a work item needs a repository folder and a title");
    expect(refusal(() => creationAsked({ repo: "src", title: "Anything", base: 7 }))).toBe(WHOLE_PATH("src"));
    expect(refusal(() => creationAsked({ ...FORM, base: 7, branch: 7 }))).toBe("a work item starts from a branch's name, and 7 is none");
    expect(refusal(() => creationAsked({ ...FORM, branch: 7, route: "whole" }))).toBe("a work item checks out a branch by its name, and 7 is none");
    expect(refusal(() => creationAsked({ ...FORM, issues: [7], route: "direct" }))).toBe('"direct" names no route of a work item, so no work item was created.');
  });
});

describe("the naming a plan's message gives", () => {
  it("takes a title, the empty one among them, with or without a name, in a whole folder", () => {
    expect(refusal(() => checkNaming({ repo: REPO, title: "" }))).toBeNull();
    expect(refusal(() => checkNaming({ repo: REPO, title: "로그인 버그", name: "amber-heron" }))).toBeNull();
  });

  it("refuses a folder or a title that is no text, a folder that is no whole path, and a name that is no text, in that order", () => {
    expect(refusal(() => checkNaming({ repo: REPO, title: 7 }))).toBe("a work item needs a repository folder and a title");
    expect(refusal(() => checkNaming({ repo: undefined, title: "Anything" }))).toBe("a work item needs a repository folder and a title");
    for (const relative of [".", "src", ""]) expect(refusal(() => checkNaming({ repo: relative, title: "Anything", name: 7 }))).toBe(WHOLE_PATH(relative));
    expect(refusal(() => checkNaming({ repo: REPO, title: "Named", name: 7 }))).toBe("a work item's name, where one is sent, is a string");
    expect(refusal(() => checkNaming({ repo: REPO, title: "Named", name: null }))).toBe("a work item's name, where one is sent, is a string");
  });
});

describe("the whole folder a request names", () => {
  it("gives a folder that is a whole path from /, and refuses one that is not, or no text", () => {
    expect(wholeFolder(REPO)).toBe(REPO);
    expect(wholeFolder("/")).toBe("/");
    for (const folder of [".", "src", "project", "", "./work", 7, null]) expect(refusal(() => wholeFolder(folder)), String(folder)).toBe(WHOLE_PATH(folder));
    expect(refusal(() => wholeFolder(undefined))).toBe("the repository folder has to be a whole path from /, and undefined is not");
  });
});

describe("the sentence of a worktree that holds no records place", () => {
  it("names the branch the person picked, otherwise the base, otherwise the commit the work item starts from", () => {
    expect(noRecordsPlaceSays({ branch: "feat/login", baseBranch: "main" })).toBe("the branch feat/login holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on feat/login first");
    expect(noRecordsPlaceSays({ branch: null, baseBranch: "main" })).toBe("the base main holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on main first");
    expect(noRecordsPlaceSays({ branch: null, baseBranch: null })).toBe("the commit the work item starts from holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on that commit first");
  });
});
