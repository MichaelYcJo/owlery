// layer: logic
import { describe, expect, it } from "vitest";
import { idleMergesHint, mergePatterns, mergesHint, renameChoice, SETTLES_SAYS, settingsBases, settingsFields, settlesField, settlesRow } from "../src/renderer/view/settings";
import { idleMergesSay } from "../src/shared/idle-merge-patterns";
import type { Repository } from "../src/shared/protocol-repository";
import { PROJECT } from "./view-fixtures";

const PLAN = { branch: "owlery/x", worktree: "/w/project/x", localBases: ["main", "develop"], remoteBases: ["origin/main"], held: [], defaultBase: "develop", setupCommand: null, includes: false, disk: null, owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] };

describe("settingsBases", () => {
  it("lists the repository's local and remote bases whole, under a first choice that stores none, and chooses the base the repository has where the plan lists it", () => {
    expect(settingsBases(PLAN, "develop")).toEqual({ local: ["main", "develop"], remote: ["origin/main"], value: "develop" });
    expect(settingsBases(PLAN, "origin/main").value).toBe("origin/main");
    expect(settingsBases(PLAN, null).value).toBe("");
  });

  it("lists a base the repository has and the plan does not, so the choice the daemon keeps stays the one shown, and lists that base alone until the daemon answers and where it refuses", () => {
    expect(settingsBases(PLAN, "gone")).toEqual({ local: ["main", "develop", "gone"], remote: ["origin/main"], value: "gone" });
    expect(settingsBases(null, "develop")).toEqual({ local: ["develop"], remote: [], value: "develop" });
    expect(settingsBases({ error: "/r/project is not inside a git repository" }, null)).toEqual({ local: [], remote: [], value: "" });
  });
});

describe("settingsFields", () => {
  const NAMED: Repository = { ...PROJECT, name: "The project", customName: "The project", defaultBase: "develop" };

  it("sends the name where it is another than the one a person gave, without the white space at its ends, and null for an empty one", () => {
    expect(settingsFields(PROJECT, "  The project ", "")).toEqual({ name: "The project" });
    expect(settingsFields(NAMED, "", "develop")).toEqual({ name: null });
    expect(settingsFields(NAMED, "Another", "develop")).toEqual({ name: "Another" });
  });

  it("sends the base where it is another than the one the repository has, null for the first choice, and nothing where neither field changed", () => {
    expect(settingsFields(PROJECT, "", "develop")).toEqual({ defaultBase: "develop" });
    expect(settingsFields(NAMED, "The project", "")).toEqual({ defaultBase: null });
    expect(settingsFields(NAMED, "Renamed", "main")).toEqual({ name: "Renamed", defaultBase: "main" });
    expect(settingsFields(NAMED, " The project ", "develop")).toEqual({});
    expect(settingsFields(PROJECT, "  ", "")).toEqual({});
  });

  it("sends the account where the menu's value is another than the one set on the repository, null for the first choice, which leaves it to the default, and nothing where it is the one set or the dialog gives no value", () => {
    const SET: Repository = { ...PROJECT, accountId: 2 };
    expect(settingsFields(PROJECT, "", "", "2")).toEqual({ accountId: 2 });
    expect(settingsFields(PROJECT, "", "", "0")).toEqual({ accountId: 0 });
    expect(settingsFields(PROJECT, "", "", "")).toEqual({});
    expect(settingsFields(SET, "", "", "2")).toEqual({});
    expect(settingsFields(SET, "", "", "")).toEqual({ accountId: null });
    expect(settingsFields(SET, "Named", "")).toEqual({ name: "Named" });
  });

  it("sends the patterns of the branches the person merges where they are other than the repository's, null for an empty field, and nothing where they are the same (scenario 6)", () => {
    const SET: Repository = { ...PROJECT, personMerges: ["~DEFAULT_BRANCH", "production"] };
    expect(settingsFields(PROJECT, "", "", "", "main, release/*")).toEqual({ personMerges: ["main", "release/*"] });
    expect(settingsFields(PROJECT, "", "", "", "  ")).toEqual({});
    expect(settingsFields(SET, "", "", "", "~DEFAULT_BRANCH production")).toEqual({});
    expect(settingsFields(SET, "", "", "", "")).toEqual({ personMerges: null });
    expect(settingsFields(SET, "", "")).toEqual({});
  });
});

describe("mergePatterns", () => {
  it("reads the patterns separated by commas or white space, once each, and none from an empty field (scenario 6)", () => {
    expect(mergePatterns(" main,release/* ,, hotfix/**  main ")).toEqual(["main", "release/*", "hotfix/**"]);
    expect(mergePatterns(" , ")).toBeNull();
  });

  it("says in the field's hint that no work item's pull request is merged into the default branch or a branch the patterns match, and only a release's and its settle's where the person gave Owlery the release's merge, naming the default branch the plan gave (scenario 9, #1107)", () => {
    expect(mergesHint("main")).toBe("Owlery merges no work item's pull request into the default branch, main, nor into a branch these patterns match. Into them it merges only a release's pull request and the pull request of its settle, where you gave Owlery the release's merge in \"Open a release…\". Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ~DEFAULT_BRANCH names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.");
    expect(mergesHint(null)).toBe("Owlery merges no work item's pull request into the default branch, nor into a branch these patterns match. Into them it merges only a release's pull request and the pull request of its settle, where you gave Owlery the release's merge in \"Open a release…\". Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ~DEFAULT_BRANCH names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.");
  });
});

describe("idleMergesHint", () => {
  it("names the stored patterns that match no branch the plan lists, in the words a Save says after its opening, and nothing where each matches one, until the daemon has answered and where it refused (S35, S36 of #2080)", () => {
    expect(idleMergesHint({ ...PLAN, personMerges: ["release/*", "develop", "~DEFAULT_BRANCH"] })).toBe(idleMergesSay(["release/*"]));
    expect(idleMergesHint({ ...PLAN, personMerges: ["release/*"], remoteBases: ["origin/release/1.4"] })).toBe("");
    expect([idleMergesHint(PLAN), idleMergesHint(null), idleMergesHint({ error: "/r/project is not inside a git repository" })]).toEqual(["", "", ""]);
  });
});

describe("the box that settles a repository's releases", () => {
  it("stands where the daemon sends whether it settles the repository's releases, ticked where it does, and stands nowhere against a daemon of an earlier build, which sends nothing of it (A1, A3 of #239)", () => {
    expect(settlesRow({ settlesReleases: true })).toEqual({ shown: true, on: true });
    expect(settlesRow({ settlesReleases: false })).toEqual({ shown: true, on: false });
    expect(settlesRow({})).toEqual({ shown: false, on: false });
  });

  it("sends the box's state where it is another than the repository's, and nothing where it is the same or the daemon sends nothing of it (A1, A3 of #239)", () => {
    expect(settlesField({ settlesReleases: false }, true)).toEqual({ settlesReleases: true });
    expect(settlesField({ settlesReleases: true }, false)).toEqual({ settlesReleases: false });
    expect(settlesField({ settlesReleases: true }, true)).toEqual({});
    expect(settlesField({ settlesReleases: false }, false)).toEqual({});
    expect(settlesField({}, true)).toEqual({});
  });

  it("says under the box when Owlery settles a release, that its one commit removes the records Owlery does not keep and moves each version file the key names to the release's number (#1698's *Scope* item 8), that the person merges its pull request or Owlery where it holds the release's merge, and that a session first writes the rule changes and decides the rows where a released work item holds a design and the repository has policy documents or a memo that keeps its directory, spends the person's usage, and leaves to the person a pull request it changed, and that no session runs and no pull request opens where Owlery keeps every released record and no version file is to move (A14 of #1633)", () => {
    expect(SETTLES_SAYS).toBe('Once every work item of a release opened in "Open a release…" has merged, Owlery removes the released work records it does not keep, and moves each version file the repository\'s key "Version files" names to the number the release took, in a commit on a branch of its own and opens its pull request into the release branch, which you merge, or Owlery merges where you gave Owlery the release\'s merge; where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent\'s session first writes the released rule changes into the policy documents and decides the open rows, which spends your usage, and where that session changed a policy document or a memo, you merge that pull request yourself. Where Owlery keeps every released work record, no closing memo is in an earlier form or lacks its blocks and no version file is to move, no session runs and no pull request opens, so the released rule changes stay unwritten.');
  });
});

describe("renameChoice", () => {
  it("enables the choice to rename the branch too where the plan names a branch and nothing stands in the way, and says the branch", () => {
    expect(renameChoice({ branch: "owlery/second-name", blocked: null }, true)).toEqual({ enabled: true, makes: false, says: "The branch becomes owlery/second-name." });
  });

  it("disables the choice and says why, where the plan says the branch keeps its name, and where the daemon refused the plan", () => {
    expect(renameChoice({ branch: "owlery/first-name", blocked: "The branch is already owlery/first-name." }, true)).toEqual({ enabled: false, makes: false, says: "The branch is already owlery/first-name." });
    expect(renameChoice({ branch: null, blocked: "The name leaves no letter or digit to name a branch by." }, true)).toEqual({ enabled: false, makes: false, says: "The name leaves no letter or digit to name a branch by." });
    expect(renameChoice({ error: "no work item 9" }, true)).toEqual({ enabled: false, makes: false, says: "no work item 9" });
  });

  it("says for a work item with no branch yet that the rename makes the branch, with the choice taken and not to be taken back, and says why where none can be made now", () => {
    expect(renameChoice({ branch: "owlery/fix-the-login-bug", blocked: null }, false)).toEqual({ enabled: false, makes: true, says: "The rename makes the branch owlery/fix-the-login-bug." });
    expect(renameChoice({ branch: "owlery/fix-the-login-bug", blocked: "The branch cannot be made while a merge is under way in the worktree." }, false)).toEqual({ enabled: false, makes: false, says: "The branch cannot be made while a merge is under way in the worktree." });
    expect(renameChoice({ error: "no work item 9" }, false)).toEqual({ enabled: false, makes: false, says: "no work item 9" });
  });

  it("disables the choice and says nothing until the daemon has answered", () => {
    expect(renameChoice(null, true)).toEqual({ enabled: false, makes: false, says: "" });
    expect(renameChoice(null, false)).toEqual({ enabled: false, makes: false, says: "" });
  });
});
