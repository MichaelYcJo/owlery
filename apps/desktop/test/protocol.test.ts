// layer: logic
import { describe, expect, it } from "vitest";
import { isRouteChoice, matchesBranch, mergesInto, unreadPattern } from "../src/shared/protocol-route";

describe("matchesBranch", () => {
  it("matches a name to itself alone, a dot among its characters (scenario 6)", () => {
    expect(matchesBranch("main", "main", "main")).toBe(true);
    expect(matchesBranch("mainline", "main", "main")).toBe(false);
    expect(matchesBranch("v1.2", "v1.2", "main")).toBe(true);
    expect(matchesBranch("v1x2", "v1.2", "main")).toBe(false);
  });

  it("matches * within one part of a name and ** across / (scenario 6)", () => {
    expect(matchesBranch("release/v1", "release/*", "main")).toBe(true);
    expect(matchesBranch("release/v1/x", "release/*", "main")).toBe(false);
    expect(matchesBranch("hotfix/a", "hotfix/**", "main")).toBe(true);
    expect(matchesBranch("hotfix/a/b", "hotfix/**", "main")).toBe(true);
    expect(matchesBranch("hotfixes/a", "hotfix/**", "main")).toBe(false);
  });

  it("matches **/ across zero or more parts of a name, as GitHub's reading does (scenario 11)", () => {
    expect(matchesBranch("qa/foo", "qa/**/*", "main")).toBe(true);
    expect(matchesBranch("qa/a/b/foo", "qa/**/*", "main")).toBe(true);
    expect(matchesBranch("main", "**/main", "main")).toBe(true);
    expect(matchesBranch("x/y/main", "**/main", "main")).toBe(true);
    expect(matchesBranch("main", "**/*", "main")).toBe(true);
    expect(matchesBranch("qafoo", "qa/**/*", "main")).toBe(false);
  });

  it("reads a brace and a lone ] as themselves, as GitHub's reading without FNM_EXTGLOB does (scenario 11)", () => {
    expect(matchesBranch("release/a", "release/{a,b}", "main")).toBe(false);
    expect(matchesBranch("release/{a,b}", "release/{a,b}", "main")).toBe(true);
    expect(matchesBranch("a]b", "a]b", "main")).toBe(true);
  });

  it("matches every name to a pattern with a part of the ruleset syntax Owlery does not read, so it never lets a merge through (scenario 11)", () => {
    for (const pattern of ["release/v?", "release/v[0-9]", "release\\v1", "~ALL", "~OTHER", "refs/heads/release/*"]) {
      for (const name of ["main", "release/v1", "feature/x/y"]) expect(matchesBranch(name, pattern, "main"), `${pattern} ${name}`).toBe(true);
    }
  });

  it("matches ~DEFAULT_BRANCH to the default branch alone, and to every name where the default branch is not known (scenario 6)", () => {
    expect(matchesBranch("main", "~DEFAULT_BRANCH", "main")).toBe(true);
    expect(matchesBranch("trunk", "~DEFAULT_BRANCH", "main")).toBe(false);
    expect(matchesBranch("trunk", "~DEFAULT_BRANCH", null)).toBe(true);
  });
});

describe("mergesInto", () => {
  it("merges into a base, without its remote's name, that matches none of the patterns, and into none that matches one (scenario 6)", () => {
    expect(mergesInto("release/v0.3.0", false, ["~DEFAULT_BRANCH"], "main")).toBe(true);
    expect(mergesInto("feature/x", false, ["~DEFAULT_BRANCH"], "main")).toBe(true);
    expect(mergesInto("origin/main", true, ["~DEFAULT_BRANCH"], "main")).toBe(false);
    expect(mergesInto("main", false, ["~DEFAULT_BRANCH"], "main")).toBe(false);
    expect(mergesInto("origin/production", true, ["~DEFAULT_BRANCH", "production"], "main")).toBe(false);
    // A local branch whose name holds a slash keeps it whole.
    expect(mergesInto("origin/main", false, ["~DEFAULT_BRANCH"], "main")).toBe(true);
  });

  it("merges into the default branch under no list of patterns, one without ~DEFAULT_BRANCH and an empty one among them, and into no base where the default branch is not known (scenario 9)", () => {
    for (const patterns of [["release/*"], ["production"], []]) {
      expect(mergesInto("main", false, patterns, "main"), patterns.join(",")).toBe(false);
      expect(mergesInto("origin/main", true, patterns, "main"), patterns.join(",")).toBe(false);
      expect(mergesInto("feature/x", false, patterns, null), patterns.join(",")).toBe(false);
    }
    expect(mergesInto("feature/x", false, ["release/*"], "main")).toBe(true);
  });

  it("merges into no base where a pattern holds a part of the ruleset syntax Owlery does not read, the four of round 1's probe among them (scenario 11)", () => {
    for (const pattern of ["~ALL", "refs/heads/release/*", "release/v?", "release/v[0-9]"]) expect(mergesInto("release/v1", false, ["~DEFAULT_BRANCH", pattern], "main"), pattern).toBe(false);
    expect(mergesInto("release/v1", false, ["~DEFAULT_BRANCH", "release/{a,b}"], "main")).toBe(true);
  });
});

describe("unreadPattern", () => {
  it("names a pattern with ?, a bracket class, a backslash, a ~ name other than ~DEFAULT_BRANCH or the prefix refs/heads/, and none of the syntax Owlery reads (scenario 11)", () => {
    for (const pattern of ["~ALL", "refs/heads/release/*", "release/v?", "release/v[0-9]", "release\\v1", "~OTHER", "a~b"]) expect(unreadPattern(pattern), pattern).toBe(true);
    for (const pattern of ["~DEFAULT_BRANCH", "release/*", "hotfix/**", "release/{a,b}", "a]b", "qa/**/*", "main"]) expect(unreadPattern(pattern), pattern).toBe(false);
  });
});

describe("isRouteChoice", () => {
  it("reads each route with a destination it takes, and refuses every other (scenario 6)", () => {
    for (const route of ["whole", "left", "inspection"]) for (const destination of ["stop", "pull-request", "merge"]) expect(isRouteChoice({ route, destination }), `${route} ${destination}`).toBe(true);
    expect(isRouteChoice({ route: "review", destination: "stop" })).toBe(true);
    expect(isRouteChoice({ route: "direct", destination: null })).toBe(true);
    for (const wrong of [null, "whole", [], { route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, { route: "whole", destination: null }, { route: "whole" }, { route: "toString", destination: "stop" }]) expect(isRouteChoice(wrong), JSON.stringify(wrong)).toBe(false);
  });
});
