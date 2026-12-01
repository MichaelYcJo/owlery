// layer: logic
import { describe, expect, it } from "vitest";
import {
  agentKind,
  asksFetch,
  BASE_ANSWER_MS,
  baseKey,
  baseMenu,
  branchMenu,
  baseSays,
  lateSays,
  PLAN_AWAITED,
  planAnswer,
  planLine,
  registerFields,
  RUN_SETUP_SAYS,
  setupSection,
  shownSetup,
  workItemFields,
  ISSUE_NEEDS_RECORDS,
  ISSUES_OLDER_SAYS,
  issueActive,
  issueAddress,
  issueKey,
  issuePick,
  HAND_OVER_OPTION,
  pickedForm,
  issueListFoot,
  issueListHead,
  issueRefusal,
  issueRowHead,
  issueRows,
  issueSays,
  issueToRead,
  issueToSearch,
  SEARCH_OLDER_SAYS,
  typedIssue,
  type IssueList,
  type IssueRead,
  type IssueSearch,
  type FormPlan,
  unanswered,
  routeDialog,
  routeFields,
  routeOf,
  routeOpening,
} from "../src/renderer/view";
import { NOT_ANSWERED_SAYS } from "../src/renderer/view/connection";
import { setupMark } from "../src/renderer/view/line";
import { ageOf } from "../src/renderer/view/words";
import { issueMark } from "../src/renderer/view/work-item";
import { isRouteChoice, matchesBranch, mergesInto, unreadPattern } from "../src/shared/protocol";
import { BASE_FETCH_MS, type BaseFetch, type ListedIssue, type PaneKindInfo, type PlanDisk, type WorkItem } from "../src/shared/protocol";
import { HOUR, KINDS, LOGIN, NOW, RUNNING_SETUP } from "./view-fixtures";
describe("agentKind", () => {
  it("gives the first kind that reports its agent's state", () => {
    const two: PaneKindInfo[] = [...KINDS, { kind: "shell", label: "Second agent", reportsState: true, continues: false }];
    expect(agentKind(two)).toBe("claude");
  });

  it("gives nothing where no kind reports state", () => {
    expect(agentKind([{ kind: "shell", label: "Shell", reportsState: false, continues: false }])).toBeUndefined();
  });
});

describe("registerFields", () => {
  it("gives the folder the form's field holds, without the spaces around it, and refuses an empty one in the form's words", () => {
    expect(registerFields("  /r/project ")).toEqual({ folder: "/r/project" });
    expect(registerFields("   ")).toEqual({ error: "Choose the repository folder." });
  });
});

describe("setupSection", () => {
  it("says the command has run, and for how long, while it runs, and offers no run again", () => {
    expect(setupSection({ ...LOGIN, setup: RUNNING_SETUP }, 1000 + 3 * 60_000)).toEqual({ says: "The command has run for 3 min.", command: "pnpm install", copied: [".env", "node_modules/"], more: "", failed: [], runAgain: false });
  });

  it("names the command the record holds, which a run again carries, and none where the record names none", () => {
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 3, endedAt: 2000 } }, 9000)).toMatchObject({ command: "pnpm install", runAgain: true });
    // A command the file held in place of the one shown did not run, and is the one the section names now.
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: "make\n", paneId: null, state: "failed", failure: ".worktreesetup changed after the setup was shown, so no command ran.", endedAt: 2000 } }, 9000)).toMatchObject({ says: ".worktreesetup changed after the setup was shown, so no command ran.", command: "make" });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: null, state: "succeeded", endedAt: 2000 } }, 9000)).toMatchObject({ command: "" });
    expect(RUN_SETUP_SAYS).toBe("Copy what is missing from the main checkout and run the command this section names in a new pane. Where .worktreesetup holds another command now, none runs, and the section names the new one.");
  });

  it("says how the command ended, and offers to run the setup again", () => {
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "succeeded", exitCode: 0, endedAt: 2000 } }, 9000)).toMatchObject({ says: "The command ended with code 0.", runAgain: true });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 3, endedAt: 2000 } }, 9000)).toMatchObject({ says: "The command ended with code 3.", runAgain: true });
    // Where the daemon says why, that sentence stands in place of the code.
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, state: "failed", exitCode: 0, failure: "The setup pane ended before its command did.", endedAt: 2000 } }, 9000)).toMatchObject({ says: "The setup pane ended before its command did.", runAgain: true });
    expect(setupSection({ ...LOGIN, setup: { ...RUNNING_SETUP, command: null, state: "succeeded", endedAt: 2000 } }, 9000)).toMatchObject({ says: "No command runs: .worktreesetup names none.", runAgain: true });
  });

  it("lists the paths that were not copied with why, and says how many copied paths the list leaves out", () => {
    const setup = { ...RUNNING_SETUP, copied: ["a.log", "b.log"], copiedCount: 7, failedCopies: [{ path: ".env.secret", why: "EACCES: permission denied" }], state: "failed" as const, exitCode: 0, endedAt: 2000 };
    expect(setupSection({ ...LOGIN, setup }, 9000)).toEqual({ says: "The command ended with code 0.", command: "pnpm install", copied: ["a.log", "b.log"], more: "and 5 more", failed: [{ path: ".env.secret", why: "EACCES: permission denied" }], runAgain: true });
  });

  it("is nothing for a work item whose repository named no setup, and for one a daemon of an earlier build sent without the field", () => {
    expect(setupSection(LOGIN, 9000)).toBeNull();
    const { setup: _, ...earlier } = LOGIN;
    expect(setupSection(earlier as WorkItem, 9000)).toBeNull();
    expect(setupMark(earlier as WorkItem)).toBe("");
  });
});

describe("workItemFields", () => {
  it("gives the folder and the title without the spaces around them, with the generated name and the chosen base", () => {
    expect(workItemFields("  /r/project ", " Fix the login bug  ", "amber-heron", "origin/main", null)).toEqual({ repo: "/r/project", title: "Fix the login bug", name: "amber-heron", base: "origin/main" });
  });

  it("refuses an empty folder, so nothing is sent that the daemon would run in its own folder", () => {
    expect(workItemFields("   ", "Fix the login bug", "amber-heron", "main", "feature")).toEqual({ error: "Choose the repository folder." });
  });

  it("gives the fields of a creation for an empty name, which the daemon names by the generated name", () => {
    expect(workItemFields("/r/project", " ", "amber-heron", "main", null)).toEqual({ repo: "/r/project", title: "", name: "amber-heron", base: "main" });
  });

  it("gives no base where none is chosen, so the daemon starts the work item from the default base", () => {
    expect(workItemFields("/r/project", "", "amber-heron", null, null)).toEqual({ repo: "/r/project", title: "", name: "amber-heron" });
  });

  it("gives the branch picked to check out, and none where no branch is picked, so the daemon makes the worktree with no branch", () => {
    expect(workItemFields("/r/project", "", "amber-heron", "main", "feature")).toEqual({ repo: "/r/project", title: "", name: "amber-heron", base: "main", branch: "feature" });
    expect(workItemFields("/r/project", "", "amber-heron", "main", null)).toEqual({ repo: "/r/project", title: "", name: "amber-heron", base: "main" });
  });

  it("gives the numbers of the issues picked, in the order picked, and none where no issue is picked, so a plan and a creation by hand carry no issue", () => {
    expect(workItemFields("/r/project", "Start from an issue", "amber-heron", "main", null, [7])).toEqual({ repo: "/r/project", title: "Start from an issue", name: "amber-heron", base: "main", issues: [7] });
    expect(workItemFields("/r/project", "", "amber-heron", "main", null, [8, 7])).toMatchObject({ issues: [8, 7] });
    expect(workItemFields("/r/project", "", "amber-heron", "main", null, [])).not.toHaveProperty("issues");
    expect(workItemFields("/r/project", "", "amber-heron", "main", null)).not.toHaveProperty("issues");
  });
});

// A plan's answer as the form holds it: a clone whose checkout stands on `feature`.
const PLAN: FormPlan = {
  repo: "/r/project",
  branch: "owlery/amber-heron",
  worktree: "/w/project/amber-heron",
  localBases: ["feature", "main", "owlery/fix-the-login-bug"],
  remoteBases: ["origin/main", "origin/release"],
  held: [{ branch: "feature", folder: "/r/project" }],
  defaultBase: "origin/main",
  setupCommand: null,
  includes: false,
  disk: null,
  owl: false,
  defaultBranch: "main",
  personMerges: ["~DEFAULT_BRANCH"],
};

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

describe("routeFields", () => {
  const OWL: FormPlan = { ...PLAN, owl: true, localBases: [...PLAN.localBases, "release/v0.3.0"] };

  it("stands on the whole Owl Chain and the pull request, with their hints, on a repository on the owl chain, and sends them (scenario 6)", () => {
    const fields = routeFields(OWL, "/r/project", false, "whole", "pull-request", "origin/main");
    expect(fields).toEqual({
      shown: true,
      route: "whole",
      routeHint: "Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
      destinationShown: true,
      destinations: [
        { value: "pull-request", label: "Open the pull request" },
        { value: "stop", label: "Stop at the branch" },
      ],
      destination: "pull-request",
      destinationHint: "Owlery opens the pull request once the inspection is cleared.",
    });
    expect(routeOf(fields)).toEqual({ route: "whole", destination: "pull-request" });
  });

  it("offers a merge into the base, without its remote's name, where the base matches no pattern of the branches the person merges, and names them in the hint (scenario 6)", () => {
    const fields = routeFields({ ...OWL, personMerges: ["~DEFAULT_BRANCH", "production"] }, "/r/project", false, "inspection", "merge", "origin/release");
    expect(fields.destinations.at(-1)).toEqual({ value: "merge", label: "Merge into release" });
    expect(fields.destination).toBe("merge");
    expect(fields.destinationHint).toBe("Owlery merges the pull request into release once its inspection is cleared at its head and every check has passed. It never merges into a branch you merge: main, production.");
    expect(routeFields(OWL, "/r/project", false, "whole", "merge", "release/v0.3.0").destinations.at(-1)?.label).toBe("Merge into release/v0.3.0");
    // Patterns that leave out the default branch keep it among the branches the hint names, first.
    expect(routeFields({ ...OWL, personMerges: ["production"] }, "/r/project", false, "whole", "merge", "release/v0.3.0").destinationHint).toBe("Owlery merges the pull request into release/v0.3.0 once its inspection is cleared at its head and every check has passed. It never merges into a branch you merge: main, production.");
    const leftOut = routeFields({ ...OWL, personMerges: ["production"] }, "/r/project", false, "whole", "merge", "origin/main");
    expect(leftOut.destinations.map(({ value }) => value)).toEqual(["pull-request", "stop"]);
    // A base the patterns match offers no merge, and a merge chosen gives way to the pull request.
    const intoMain = routeFields(OWL, "/r/project", false, "whole", "merge", "origin/main");
    expect([intoMain.destinations.map(({ value }) => value), intoMain.destination]).toEqual([["pull-request", "stop"], "pull-request"]);
  });

  it("leaves Stop at the branch alone under the review alone, hides When it is done under the direct route, and sends that route with no destination (scenario 6)", () => {
    const review = routeFields(OWL, "/r/project", false, "review", "pull-request", "release/v0.3.0");
    expect([review.destinations, review.destination, review.routeHint]).toEqual([[{ value: "stop", label: "Stop at the branch" }], "stop", "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it."]);
    expect(routeOf(review)).toEqual({ route: "review", destination: "stop" });
    const direct = routeFields(OWL, "/r/project", false, "direct", "stop", "main");
    expect([direct.destinationShown, direct.routeHint]).toEqual([false, "One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it."]);
    expect(routeOf(direct)).toEqual({ route: "direct", destination: null });
  });

  it("hides both fields and sends no route where the form registers a repository alone, where the repository is not on the owl chain, and before the plan of the folder answers (scenario 6)", () => {
    for (const [plan, repo, only] of [[OWL, "/r/project", true], [PLAN, "/r/project", false], [OWL, "/r/other", false], [null, "/r/project", false]] as const) {
      const fields = routeFields(plan, repo, only, "review", "stop", "main");
      expect([fields.shown, routeOf(fields)], `${repo} ${String(only)}`).toEqual([false, undefined]);
    }
  });
});

describe("routeOpening", () => {
  it("opens on the work item's route and destination where the field offers them, on Leave it to the orchestrator where the route was left to it, judged or not, and on the whole Owl Chain and the pull request for a routing's direct that keeps its records, the orchestrator's judged direct among them, and for no route (scenario 6)", () => {
    const judged = { day: "2026-11-30", read: "c".repeat(40), by: "orchestrator" as const, grounds: "One file of copy." };
    expect(routeOpening({ route: "inspection", destination: "merge" })).toEqual({ route: "inspection", destination: "merge" });
    expect(routeOpening({ route: "review", destination: "stop" })).toEqual({ route: "review", destination: "stop" });
    expect(routeOpening({ route: "direct", destination: null }).route).toBe("direct");
    expect(routeOpening({ route: "left", destination: "stop", left: { judged: null } })).toEqual({ route: "left", destination: "stop" });
    expect(routeOpening({ route: "inspection", destination: "pull-request", left: { judged } })).toEqual({ route: "left", destination: "pull-request" });
    // A routing's direct with a destination, which the orchestrator judged or whose block the person removed, is no route the field offers.
    expect(routeOpening({ route: "direct", destination: "pull-request", left: { judged } })).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening({ route: "direct", destination: "pull-request" })).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening(null)).toEqual({ route: "whole", destination: "pull-request" });
    expect(routeOpening(undefined)).toEqual({ route: "whole", destination: "pull-request" });
  });
});

describe("routeDialog", () => {
  const OWL: FormPlan = { ...PLAN, owl: true };

  it("holds the form's fields for the work item's repository and stored base, offers no merge into a base the branches the person merges match, and Stop at the branch alone under Review only (scenario 6)", () => {
    const intoMain = routeDialog(OWL, "/r/project", "whole", "merge", "origin/main");
    expect([intoMain.shown, intoMain.destinations.map(({ value }) => value), intoMain.destination, intoMain.says]).toEqual([true, ["pull-request", "stop"], "pull-request", ""]);
    expect(routeDialog(OWL, "/r/project", "inspection", "merge", "origin/release").destinations.at(-1)).toEqual({ value: "merge", label: "Merge into release" });
    const review = routeDialog(OWL, "/r/project", "review", "pull-request", "main");
    expect([review.destinations, review.destination]).toEqual([[{ value: "stop", label: "Stop at the branch" }], "stop"]);
  });

  it("adds to the hint of Direct, no records that the panes opened before the change carry the Owl Chain, and to no other route's (scenario 6)", () => {
    expect(routeDialog(OWL, "/r/project", "direct", "pull-request", "main").routeHint).toBe("One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it. Panes opened before the change carry the Owl Chain until you close them.");
    expect(routeDialog(OWL, "/r/project", "whole", "pull-request", "main").routeHint).toBe("Review rounds, the broad gate, and an inspection by an agent that built none of the work.");
  });

  it("says that the repository is not on the Owl Chain and holds no field where its plan says so, and says nothing and holds no field before the plan answers or where it was refused (scenario 6)", () => {
    const off = routeDialog(PLAN, "/r/project", "whole", "pull-request", "main");
    expect([off.shown, off.says]).toEqual([false, "This repository is not on the Owl Chain, so its work items have no route."]);
    for (const plan of [null, { repo: "/r/project", error: "no such folder" }] as const) {
      const fields = routeDialog(plan, "/r/project", "whole", "pull-request", "main");
      expect([fields.shown, fields.says]).toEqual([false, ""]);
    }
  });
});

describe("planAnswer", () => {
  it("tells the answer to the form's latest plan from the answer to an earlier one, which is not shown", () => {
    expect(planAnswer(7, new Set([5, 7]), 7)).toBe("latest");
    expect(planAnswer(7, new Set([5, 7]), 5)).toBe("earlier");
  });

  it("is of no plan where the form asked no plan under the id, so a creation's error keeps its place", () => {
    expect(planAnswer(7, new Set([5, 7]), 6)).toBe("other");
    expect(planAnswer(undefined, new Set(), 1)).toBe("other");
  });

  it("is an earlier plan's once the form has asked for no plan since it was emptied", () => {
    expect(planAnswer(undefined, new Set([5]), 5)).toBe("earlier");
  });
});

describe("planLine", () => {
  it("says, where no branch is picked, that the first commit or a rename makes the branch the plan names, with the name apart from the words, and shows the folder, and no setup where the repository names none", () => {
    expect(planLine(PLAN, " /r/project ", "")).toEqual({
      branch: [
        { text: "No branch yet. The first commit or a rename makes ", fact: false },
        { text: "owlery/amber-heron", fact: true },
        { text: ".", fact: false },
      ],
      worktree: "/w/project/amber-heron",
      setup: "",
      warning: "",
      failed: false,
    });
  });

  it("says that a picked local branch is checked out, and a remote's branch as a local branch of its name that tracks it, or as the local branch of that name where one stands", () => {
    const words = (picked: string) => planLine(PLAN, "/r/project", picked).branch.map(({ text, fact }) => (fact ? `[${text}]` : text)).join("");
    expect(words("main")).toBe("Checks out [main].");
    // A local branch's name may hold a slash, as a remote's branch's does.
    expect(words("owlery/fix-the-login-bug")).toBe("Checks out [owlery/fix-the-login-bug].");
    expect(words("origin/release")).toBe("Checks out [release], tracking [origin/release].");
    expect(words("origin/main")).toBe("Checks out [main].");
  });

  it("says, where an issue is picked and no branch, that the creation makes the branch with the issue's record, and checks out a branch picked beside the issue as without one", () => {
    const words = (picked: string, issues: number) => planLine(PLAN, "/r/project", picked, issues).branch.map(({ text, fact }) => (fact ? `[${text}]` : text)).join("");
    expect(words("", 1)).toBe("Makes [owlery/amber-heron] with the issue's record.");
    expect(words("", 0)).toBe("No branch yet. The first commit or a rename makes [owlery/amber-heron].");
    expect(words("main", 1)).toBe("Checks out [main].");
  });

  it("names, with two issues or more picked, no branch and no folder, since each work item takes its issue's, and keeps the setup and a warning that counts every worktree the creation makes (scenario 11)", () => {
    const several = planLine({ ...PLAN, setupCommand: "pnpm install", disk: { ...ROOM, standing: 1, cap: 2 } }, "/r/project", "", 2);
    expect(several).toEqual({ branch: [], worktree: "", setup: "Then runs: pnpm install", warning: "These are worktrees 2 to 3 of a cap of 2.", failed: false });
    expect(planLine({ ...PLAN, disk: { ...ROOM, standing: 1, cap: 3 } }, "/r/project", "", 2).warning).toBe("");
    expect(planLine({ ...PLAN, disk: { ...ROOM, freeBytes: 10_800_000_000, needsBytes: 440_000_512 } }, "/r/project", "", 2).warning).toBe("The disk may not hold these 2 worktrees: 10.8 GB free, 10 GB kept free, and a worktree of this repository takes 440 MB.");
    expect(planLine({ ...PLAN, disk: { ...ROOM, freeBytes: 10_800_000_000, needsBytes: 440_000_512 } }, "/r/project", "", 1).warning).toBe("");
  });

  it("shows the plan's branch as a name alone where the plan names no held branches, as a daemon of an earlier build's does, which cuts that branch at the creation", () => {
    expect(planLine({ ...PLAN, held: null }, "/r/project", "").branch).toEqual([{ text: "owlery/amber-heron", fact: true }]);
  });

  it("names the setup the repository's two files name: the copy where .worktreeinclude stands, and the command .worktreesetup holds", () => {
    expect(planLine({ ...PLAN, setupCommand: "pnpm install\n", includes: true }, "/r/project", "").setup).toBe("Copies the ignored files .worktreeinclude names from the main checkout. Then runs: pnpm install");
    expect(planLine({ ...PLAN, setupCommand: "pnpm install\n" }, "/r/project", "").setup).toBe("Then runs: pnpm install");
    expect(planLine({ ...PLAN, includes: true }, "/r/project", "").setup).toBe("Copies the ignored files .worktreeinclude names from the main checkout.");
  });

  it("shows the error's message in the place of the branch where the daemon refused the plan", () => {
    expect(planLine({ repo: "/r/nowhere", error: "/r/nowhere is not inside a git repository" }, "/r/nowhere", "")).toEqual({ branch: [{ text: "/r/nowhere is not inside a git repository", fact: false }], worktree: "", setup: "", warning: "", failed: true });
  });

  /** What a daemon that reads the machine sends with a plan: 25.1 GB free and nothing measured, one worktree standing and no cap. */
  const ROOM: PlanDisk = { freeBytes: 25_088_950_272, keepFreeBytes: 10_000_000_000, needsBytes: null, standing: 1, cap: null };

  it("warns where the disk would not hold the worktree, with the free disk, the 10 GB kept free and what a worktree of the repository takes, and not where it holds it (scenario 11)", () => {
    const warning = (disk: Partial<PlanDisk>) => planLine({ ...PLAN, disk: { ...ROOM, ...disk } }, "/r/project", "").warning;
    expect(warning({ freeBytes: 10_200_000_000, needsBytes: 440_000_512 })).toBe("The disk may not hold this worktree: 10.2 GB free, 10 GB kept free, and a worktree of this repository takes 440 MB.");
    // Exactly the 10 GB stays free.
    expect(warning({ freeBytes: 10_440_000_512, needsBytes: 440_000_512 })).toBe("");
    expect(warning({ freeBytes: 10_440_000_511, needsBytes: 440_000_512 })).not.toBe("");
    // No worktree of the repository was measured, so nothing says what this one takes, though less than the 10 GB is free.
    expect(warning({ freeBytes: 9_900_000_000 })).toBe("");
  });

  it("warns where the worktrees that stand are at their cap or over it, after the disk's warning, and says nothing where the daemon sent no disk (scenario 12)", () => {
    const warning = (disk: Partial<PlanDisk>) => planLine({ ...PLAN, disk: { ...ROOM, ...disk } }, "/r/project", "").warning;
    expect(warning({ standing: 2, cap: 2 })).toBe("This is worktree 3 of a cap of 2.");
    expect(warning({ standing: 4, cap: 2 })).toBe("This is worktree 5 of a cap of 2.");
    expect(warning({ standing: 1, cap: 2 })).toBe("");
    expect(warning({ freeBytes: 10_200_000_000, needsBytes: 440_000_512, standing: 2, cap: 2 })).toBe("The disk may not hold this worktree: 10.2 GB free, 10 GB kept free, and a worktree of this repository takes 440 MB. This is worktree 3 of a cap of 2.");
    expect(planLine({ ...PLAN, disk: null }, "/r/project", "").warning).toBe("");
  });

  it("shows nothing where the form holds no answer, and where the answer is of another repository's text", () => {
    const nothing = { branch: [], worktree: "", setup: "", warning: "", failed: false };
    expect(planLine(null, "/r/project", "")).toEqual(nothing);
    expect(planLine(PLAN, "/r/other", "")).toEqual(nothing);
    expect(planLine({ repo: "/r/nowhere", error: "/r/nowhere is not inside a git repository" }, "/r/project", "")).toEqual(nothing);
  });
});

describe("branchMenu", () => {
  it("holds each local branch and each remote's branch, a branch a worktree has checked out disabled with that worktree's folder, and a remote's branch whose local branch is checked out disabled the same way, with no branch chosen", () => {
    const held = { ...PLAN, held: [...(PLAN as { held: { branch: string; folder: string }[] }).held, { branch: "main", folder: "/w/project/other" }] };
    expect(branchMenu(held, null, "/r/project")).toEqual({
      shown: true,
      local: [
        { value: "feature", label: "feature, checked out in /r/project", disabled: true },
        { value: "main", label: "main, checked out in /w/project/other", disabled: true },
        { value: "owlery/fix-the-login-bug", label: "owlery/fix-the-login-bug", disabled: false },
      ],
      remote: [
        { value: "origin/main", label: "origin/main, checked out in /w/project/other", disabled: true },
        { value: "origin/release", label: "origin/release", disabled: false },
      ],
      value: "",
    });
  });

  it("keeps the person's choice while the repository's text is the same and the menu offers it, and goes back to no branch otherwise", () => {
    expect(branchMenu(PLAN, { repo: "/r/project", branch: "main" }, "/r/project ").value).toBe("main");
    expect(branchMenu(PLAN, { repo: "/r/project", branch: "origin/release" }, "/r/project").value).toBe("origin/release");
    expect(branchMenu(PLAN, { repo: "/r/project", branch: "feature" }, "/r/project").value).toBe("");
    expect(branchMenu(PLAN, { repo: "/r/other", branch: "main" }, "/r/project").value).toBe("");
    expect(branchMenu(PLAN, { repo: "/r/project", branch: "gone" }, "/r/project").value).toBe("");
  });

  it("is hidden, and holds nothing, where the plan names no held branches, as a daemon of an earlier build's, which cuts a branch at the creation", () => {
    expect(branchMenu({ ...PLAN, held: null }, { repo: "/r/project", branch: "main" }, "/r/project")).toEqual({ shown: false, local: [], remote: [], value: "" });
  });

  it("is shown and holds nothing where the form holds no answer for the repository's text, or the daemon refused the plan", () => {
    const empty = { shown: true, local: [], remote: [], value: "" };
    expect(branchMenu(null, null, "/r/project")).toEqual(empty);
    expect(branchMenu(PLAN, { repo: "/r/project", branch: "main" }, "/r/other")).toEqual(empty);
    expect(branchMenu({ repo: "/r/project", error: "refused" }, null, "/r/project")).toEqual(empty);
  });
});

describe("shownSetup", () => {
  it("gives the command the form shows for the repository field's text, whole, and none where the daemon refused the plan, so a creation carries what the person read", () => {
    expect(shownSetup({ ...PLAN, setupCommand: "pnpm install\n" }, " /r/project ")).toEqual({ setupCommand: "pnpm install\n" });
    expect(shownSetup(PLAN, "/r/project")).toEqual({ setupCommand: null });
    expect(shownSetup({ repo: "/r/nowhere", error: "/r/nowhere is not inside a git repository" }, "/r/nowhere")).toEqual({ setupCommand: null });
  });

  it("gives nothing while the form holds no answer for the field's text, as after a key in the folder field and before the plan answers, so the form creates nothing yet", () => {
    expect(shownSetup(null, "/r/project")).toBeNull();
    expect(shownSetup({ ...PLAN, setupCommand: "pnpm install\n" }, "/r/project-2")).toBeNull();
    expect(PLAN_AWAITED).toBe("Wait until the form shows what this folder's work item gets, its setup among it.");
  });
});

describe("baseMenu", () => {
  it("holds the default base first and chosen, then the local branches and the remotes' branches, with the default base in neither", () => {
    expect(baseMenu(PLAN, null, "/r/project")).toEqual({ first: "origin/main", local: ["feature", "main", "owlery/fix-the-login-bug"], remote: ["origin/release"], value: "origin/main" });
    expect(baseMenu({ ...PLAN, remoteBases: [], defaultBase: "main" }, null, "/r/project")).toEqual({ first: "main", local: ["feature", "owlery/fix-the-login-bug"], remote: [], value: "main" });
  });

  it("keeps the person's choice while the repository's text is the same and the answer lists the base", () => {
    expect(baseMenu(PLAN, { repo: "/r/project", base: "feature" }, "/r/project ").value).toBe("feature");
    expect(baseMenu(PLAN, { repo: "/r/project", base: "origin/release" }, "/r/project").value).toBe("origin/release");
  });

  it("goes back to the default base where the choice was made for another repository's text, or the answer no longer lists it", () => {
    expect(baseMenu(PLAN, { repo: "/r/other", base: "feature" }, "/r/project").value).toBe("origin/main");
    expect(baseMenu(PLAN, { repo: "/r/project", base: "gone" }, "/r/project").value).toBe("origin/main");
  });

  it("holds nothing and chooses nothing where the form holds no answer, an error, or an answer of another repository's text", () => {
    const empty = { first: null, local: [], remote: [], value: null };
    expect(baseMenu(null, null, "/r/project")).toEqual(empty);
    expect(baseMenu({ repo: "/r/project", error: "refused" }, { repo: "/r/project", base: "main" }, "/r/project")).toEqual(empty);
    expect(baseMenu(PLAN, { repo: "/r/project", base: "feature" }, "/r/other")).toEqual(empty);
    expect(baseMenu({ ...PLAN, localBases: [], remoteBases: [], defaultBase: null }, null, "/r/project")).toEqual(empty);
  });

  it("chooses the first base listed where the repository has no default base, so the menu shows what the creation sends", () => {
    expect(baseMenu({ ...PLAN, localBases: [], remoteBases: ["fork/main"], defaultBase: null }, null, "/r/project")).toEqual({ first: null, local: [], remote: ["fork/main"], value: "fork/main" });
  });
});

describe("asksFetch", () => {
  it("asks for a remote's branch the form has not asked for under the repository's text", () => {
    expect(asksFetch(PLAN, "origin/main", " /r/project ", false, new Set())).toBe(true);
    expect(asksFetch(PLAN, "origin/release", "/r/project", false, new Set([baseKey("/r/project", "origin/main")]))).toBe(true);
    // The same base under another repository's text is another base.
    expect(asksFetch({ ...PLAN, repo: "/r/other" }, "origin/main", "/r/other", false, new Set([baseKey("/r/project", "origin/main")]))).toBe(true);
  });

  it("asks nothing for a base it asked for since it opened, whatever the spaces around the repository's text", () => {
    expect(asksFetch(PLAN, "origin/main", "/r/project ", false, new Set([baseKey(" /r/project", "origin/main")]))).toBe(false);
  });

  it("asks nothing for a local base, and none for a local branch that bears the name of a remote's, which the daemon reads as the local one", () => {
    expect(asksFetch(PLAN, "feature", "/r/project", false, new Set())).toBe(false);
    expect(asksFetch({ ...PLAN, localBases: ["origin/main"] }, "origin/main", "/r/project", false, new Set())).toBe(false);
  });

  it('asks nothing under "Register the repository only", with no base in the menu, for a base the plan does not list, and for a plan of another repository\'s text or a refused one', () => {
    expect(asksFetch(PLAN, "origin/main", "/r/project", true, new Set())).toBe(false);
    expect(asksFetch(PLAN, null, "/r/project", false, new Set())).toBe(false);
    expect(asksFetch(PLAN, "origin/gone", "/r/project", false, new Set())).toBe(false);
    expect(asksFetch(null, "origin/main", "/r/project", false, new Set())).toBe(false);
    expect(asksFetch(PLAN, "origin/main", "/r/other", false, new Set())).toBe(false);
    expect(asksFetch({ repo: "/r/project", error: "refused" }, "origin/main", "/r/project", false, new Set())).toBe(false);
  });
});

describe("baseSays", () => {
  const COMMIT = "0123456789abcdef0123456789abcdef01234567";
  const fetched: BaseFetch = { base: "origin/main", commit: COMMIT, fetch: "fetched", failure: null, since: null };
  // Built in a case, since the times it names are declared further down.
  const kept = (): BaseFetch => ({ base: "origin/main", commit: COMMIT, fetch: "kept", failure: "fatal: '/r/origin' does not appear to be a git repository", since: NOW - 72 * HOUR });

  it("says that the branch is being fetched while the answer is awaited", () => {
    expect(baseSays("origin/main", "awaited", NOW)).toBe("Fetching origin/main…");
  });

  it("says the commit the remote's branch is at once it was fetched, cut to seven characters", () => {
    expect(baseSays("origin/main", fetched, NOW)).toBe("Fetched: origin/main is at 0123456.");
  });

  it("says why a branch could not be fetched, the commit it starts at, and how long the clone has held it", () => {
    expect(baseSays("origin/main", kept(), NOW)).toBe(`origin/main could not be fetched (fatal: '/r/origin' does not appear to be a git repository). It starts as last fetched, at 0123456, which the clone has held for ${ageOf(NOW - 72 * HOUR, NOW)}.`);
    expect(ageOf(NOW - 72 * HOUR, NOW)).toBe("3 days");
  });

  it("says no age where git recorded no move of the clone's branch", () => {
    expect(baseSays("origin/main", { ...kept(), failure: "origin did not answer in 10 seconds", since: null }, NOW)).toBe("origin/main could not be fetched (origin did not answer in 10 seconds). It starts as last fetched, at 0123456.");
  });

  it("says the daemon's refusal in the refusal's own words", () => {
    expect(baseSays("origin/main", { error: "/r/project is not inside a git repository" }, NOW)).toBe("/r/project is not inside a git repository");
  });

  it("says nothing for a local base, for a base nothing was asked of, for one no answer came for, and with no base in the menu", () => {
    expect(baseSays("main", { base: "main", commit: COMMIT, fetch: "none", failure: null, since: null }, NOW)).toBe("");
    expect(baseSays("origin/main", undefined, NOW)).toBe("");
    expect(baseSays("origin/main", null, NOW)).toBe("");
    expect(baseSays(null, "awaited", NOW)).toBe("");
  });

  describe("lateSays", () => {
    it("says the sentence of a branch that could not be fetched, for the status line of a creation sent before the answer", () => {
      expect(lateSays("origin/main", kept(), NOW)).toBe(baseSays("origin/main", kept(), NOW));
      expect(lateSays("origin/main", kept(), NOW)).toContain("could not be fetched");
    });

    it("says nothing of a branch that was fetched, of a refusal, and while no answer came", () => {
      expect(lateSays("origin/main", fetched, NOW)).toBe("");
      expect(lateSays("origin/main", { error: "refused" }, NOW)).toBe("");
      expect(lateSays("origin/main", "awaited", NOW)).toBe("");
      expect(lateSays("origin/main", null, NOW)).toBe("");
    });
  });

  describe("unanswered", () => {
    it("waits two seconds longer for an answer than the daemon gives a fetch", () => {
      expect(BASE_ANSWER_MS).toBe(BASE_FETCH_MS + 2_000);
    });

    it("holds no answer once the wait has passed with none, so the form stops saying that it fetches", () => {
      expect(unanswered("awaited")).toBeNull();
      expect(baseSays("origin/main", unanswered("awaited"), NOW)).toBe("");
    });

    it("keeps an answer that came before the wait passed", () => {
      expect(unanswered(fetched)).toBe(fetched);
      expect(unanswered(kept())).toEqual(kept());
      expect(unanswered({ error: "refused" })).toEqual({ error: "refused" });
      expect(unanswered(null)).toBeNull();
    });
  });
});

describe("the Issue field of the New work item form", () => {
  const URL = (number: number) => `https://github.com/owner/project/issues/${String(number)}`;
  const REDIRECT = { number: 41, title: "The login redirect drops the query string", url: URL(41), labels: ["bug"], assignees: ["dana"], updatedAt: "2026-11-28T00:00:00Z" };
  const EXPORT = { number: 43, title: "Export the history as CSV", url: URL(43), labels: ["enhancement", "history"], assignees: [], updatedAt: "2026-11-27T00:00:00Z" };
  const LISTED: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [], cut: false };
  const NO_READS = new Map<number, IssueRead>();
  const CLOSED = { number: 9, title: "Drop the INI reader", url: URL(9), labels: [], assignees: ["sam"], updatedAt: "2026-10-01T00:00:00Z", state: "closed" as const };
  const numbers = (rows: { number: number }[]) => rows.map((row) => row.number);

  it("reads a number typed as 7 or #7, and an issue's address with the repository it names, and no number in words, a pull request's address or 0", () => {
    expect(typedIssue(" 7 ")).toEqual({ number: 7, repo: null });
    expect(typedIssue("#7")).toEqual({ number: 7, repo: null });
    expect(typedIssue("https://github.com/owner/project/issues/7")).toEqual({ number: 7, repo: "owner/project" });
    expect(typedIssue("https://github.com/owner/project/issues/7#issuecomment-1")).toEqual({ number: 7, repo: "owner/project" });
    expect(typedIssue("https://github.com/owner/project/pull/7")).toBeNull();
    expect(typedIssue("#0")).toBeNull();
    expect(typedIssue("login 7")).toBeNull();
    expect(issueAddress("https://github.com/owner/project/issues/41")).toEqual({ repo: "owner/project", number: 41 });
  });

  it("lists the issues assigned to the person first, under Assigned to you, then the newest under Newest open issues, each issue once, and the newest alone under no head where none is assigned (Q1)", () => {
    // Issue 43 is assigned to the person and older than 41, and the newest list holds it too.
    const mine: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [EXPORT], cut: false };
    const rows = issueRows(mine, "", NO_READS, []);
    expect(rows.map((row) => [row.number, row.group])).toEqual([[43, "assigned"], [41, "newest"]]);
    expect(rows.map((_, at) => issueRowHead(rows, at))).toEqual(["Assigned to you", "Newest open issues"]);
    // An assigned issue the newest do not hold, past the newest 100, stands first too.
    const older = { ...CLOSED, number: 3, url: URL(3), title: "Name the settings file" };
    expect(numbers(issueRows({ state: "listed", issues: [REDIRECT, EXPORT], assigned: [older, EXPORT], cut: true }, "", NO_READS, []))).toEqual([3, 43, 41]);
    // None assigned: the newest, as the daemon gave them, under no head.
    const none = issueRows(LISTED, "", NO_READS, []);
    expect(numbers(none)).toEqual([41, 43]);
    expect(none.map((_, at) => issueRowHead(none, at))).toEqual(["", ""]);
    // Words filter both groups, and a head stands above the first row of each group that is left.
    const left = issueRows(mine, "the", NO_READS, []);
    expect(left.map((_, at) => issueRowHead(left, at))).toEqual(["Assigned to you", "Newest open issues"]);
    const newestOnly = issueRows(mine, "login", NO_READS, []);
    expect(newestOnly.map((_, at) => issueRowHead(newestOnly, at))).toEqual([""]);
    // A typed number reaches an assigned issue the newest do not hold, and the list names its repository from it.
    expect(issueRows({ state: "listed", issues: [], assigned: [older], cut: false }, "#3", NO_READS, [])).toEqual([{ number: 3, title: "Name the settings file", url: URL(3), facts: "sam", carriedBy: null, closed: false, group: "assigned" }]);
    expect(issueToRead({ state: "listed", issues: [], assigned: [older], cut: false }, "#3", NO_READS)).toBeNull();
    expect(issueListHead({ state: "listed", issues: [], assigned: [older], cut: false })).toBe("Open issues of owner/project");
    expect(issueSays({ state: "listed", issues: [], assigned: [older], cut: false }, "", NO_READS, [], [], false).text).toBe("");
  });

  it("filters the listed issues by every word typed, in the number, the title, a label or an assignee's login, whatever the case, and lists every one for no word", () => {
    expect(numbers(issueRows(LISTED, "", NO_READS, []))).toEqual([41, 43]);
    expect(numbers(issueRows(LISTED, "LOGIN query", NO_READS, []))).toEqual([41]);
    expect(numbers(issueRows(LISTED, "history", NO_READS, []))).toEqual([43]);
    expect(numbers(issueRows(LISTED, "dana", NO_READS, []))).toEqual([41]);
    // A number among words is a word, matched in the issue's number as `#41`.
    expect(numbers(issueRows(LISTED, "#4 export", NO_READS, []))).toEqual([43]);
    expect(numbers(issueRows(LISTED, "nothing matches", NO_READS, []))).toEqual([]);
    expect(issueRows(LISTED, "", NO_READS, [])[1]).toEqual({ number: 43, title: "Export the history as CSV", url: URL(43), facts: "enhancement, history", carriedBy: null, closed: false, group: "newest" });
    expect(issueRows(LISTED, "", NO_READS, [])[0]?.facts).toBe("bug · dana");
  });

  it("offers for a typed number or a pasted address the listed issue of that number, and asks to read a number the list does not hold, once, which it then offers, closed or open", () => {
    expect(numbers(issueRows(LISTED, "#41", NO_READS, []))).toEqual([41]);
    expect(issueToRead(LISTED, "#41", NO_READS)).toBeNull();
    expect(issueToRead(LISTED, "9", NO_READS)).toBe(9);
    expect(issueToRead(LISTED, URL(9), NO_READS)).toBe(9);
    expect(issueToRead(LISTED, "export", NO_READS)).toBeNull();
    const reading = new Map<number, IssueRead>([[9, { state: "reading" }]]);
    expect(issueToRead(LISTED, "9", reading)).toBeNull();
    expect(issueRows(LISTED, "9", reading, [])).toEqual([]);
    expect(issueSays(LISTED, "9", reading, [], [], false)).toEqual({ text: "Reading #9…", again: false });
    const read = new Map<number, IssueRead>([[9, { state: "read", issue: CLOSED }]]);
    expect(issueRows(LISTED, URL(9), read, [])).toEqual([{ number: 9, title: "Drop the INI reader", url: URL(9), facts: "sam", carriedBy: null, closed: true, group: "newest" }]);
    // A number the list does not hold is read before the list answers too.
    expect(issueToRead({ state: "listing" }, "9", NO_READS)).toBe(9);
  });

  it("offers no issue for an address of another repository than the one the issues are read of, and says so", () => {
    const read = new Map<number, IssueRead>([[41, { state: "read", issue: { ...REDIRECT, state: "open" } }]]);
    const typed = "https://github.com/other/tool/issues/41";
    expect(issueRows(LISTED, typed, read, [])).toEqual([]);
    expect(issueToRead(LISTED, typed, NO_READS)).toBeNull();
    // Nor is a read asked for a number the list does not hold, since the read is of the listed issues' repository.
    expect(issueToRead(LISTED, "https://github.com/other/tool/issues/9", NO_READS)).toBeNull();
    expect(issueSays(LISTED, typed, read, [], [], false).text).toBe(`${typed} is an issue of other/tool, and the issues read here are of owner/project.`);
    // The list names its repository, so no read is asked for the address.
    expect(issueSays(LISTED, typed, NO_READS, [], [], false).text).toBe(`${typed} is an issue of other/tool, and the issues read here are of owner/project.`);
    expect(issueSays(LISTED, URL(41), NO_READS, issueRows(LISTED, URL(41), NO_READS, []), [], false).text).toBe("");
  });

  it("names in an issue's row the work item the window holds that carries the issue's address, and the row can still be picked", () => {
    const carrier = { ...LOGIN, title: "Fix the login redirect", issue: { number: 41, title: REDIRECT.title, url: URL(41) } };
    const rows = issueRows(LISTED, "", NO_READS, [LOGIN, carrier]);
    expect(rows.map((row) => row.carriedBy)).toEqual(["Fix the login redirect", null]);
    expect(issueKey("Enter", true, rows.length, 0)).toEqual({ act: "pick", at: 0 });
  });

  it("picks the highlighted issue at Return in place of the pick, adds it at ⌘Return after the issues picked, once, and with two or more picked hides the name, the branch and the kind of pane and creates as many work items (scenario 11)", () => {
    const [login, history] = issueRows(LISTED, "", NO_READS, []);
    if (login === undefined || history === undefined) throw new Error("the list holds two issues");
    expect(issueKey("Enter", true, 2, 1, true)).toEqual({ act: "add", at: 1 });
    expect(issueKey("Enter", true, 2, 1)).toEqual({ act: "pick", at: 1 });
    expect(issueKey("Enter", true, 2, null, true)).toEqual({ act: "close" });
    expect(issueKey("Enter", false, 2, 1, true)).toBeNull();
    const added = issuePick([login], history, true);
    expect(added.map(({ number }) => number)).toEqual([41, 43]);
    expect(issuePick(added, login, true).map(({ number }) => number)).toEqual([41, 43]);
    expect(issuePick(added, history, false).map(({ number }) => number)).toEqual([43]);
    expect(pickedForm(0)).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(1)).toEqual({ several: false, offers: true, handsOver: false, create: "Create" });
    expect(pickedForm(2)).toEqual({ several: true, offers: false, handsOver: true, create: "Create 2 work items" });
  });

  it("offers in Open, with one issue picked, the hand-over that opens no pane, under which Name and Branch are hidden as for two issues; not with no issue, not with two, where Open is hidden, and not on the direct route, which the daemon refuses an issue on (#55, Scope item 1, scenario 2)", () => {
    expect(HAND_OVER_OPTION).toEqual({ value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." });
    const { value } = HAND_OVER_OPTION;
    expect(pickedForm(1, value)).toEqual({ several: false, offers: true, handsOver: true, create: "Create" });
    expect(pickedForm(1, value, "whole")).toEqual({ several: false, offers: true, handsOver: true, create: "Create" });
    expect(pickedForm(1, "claude", "whole")).toEqual({ several: false, offers: true, handsOver: false, create: "Create" });
    expect(pickedForm(1, value, "direct")).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(0, value)).toEqual({ several: false, offers: false, handsOver: false, create: "Create" });
    expect(pickedForm(2, "claude", "direct")).toEqual({ several: true, offers: false, handsOver: true, create: "Create 2 work items" });
  });

  it("heads the list with the repository its issues' addresses name, and says under a cut list with nothing typed how many it holds and that words search them all, or a number reaches another", () => {
    expect(issueListHead(LISTED)).toBe("Open issues of owner/project");
    expect(issueListHead({ state: "listed", issues: [], assigned: [], cut: false })).toBe("");
    expect(issueListHead({ state: "listing" })).toBe("");
    const cut: IssueList = { state: "listed", issues: [REDIRECT, EXPORT], assigned: [], cut: true };
    expect(issueListFoot(cut, "")).toBe("The 2 newest open issues. Type words to search them all, or a number.");
    expect(issueListFoot(cut, "#9")).toBe("");
    // Words typed search them all, so the cut list's sentence stands under no words.
    expect(issueListFoot(cut, "export")).toBe("");
    expect(issueListFoot(LISTED, "")).toBe("");
  });

  describe("the search of GitHub for the words typed (#397)", () => {
    const SCROLL = { number: 38, title: "Keep the scroll position of a pane", url: URL(38), labels: ["enhancement"], assignees: [], updatedAt: "2026-11-20T00:00:00Z" };
    const NAMED = { number: 30, title: "Name a pane by its folder", url: URL(30), labels: [], assignees: ["sam"], updatedAt: "2026-11-10T00:00:00Z" };
    const NO_SEARCHES = new Map<string, IssueSearch>();
    /** The searches of one opening: the answer for `words`, which found `issues`. */
    const found = (words: string, issues: ListedIssue[], cut = false) => new Map<string, IssueSearch>([[words, { state: "found", issues, cut }]]);

    it("asks to search the words typed once the list is read, with their spaces cut to one, once for each words at an opening, and again for words whose search was refused; and not for nothing typed, a number, an address, before the list is read, while it is refused, or once the daemon does not know the search (scenarios 4 and 5)", () => {
      expect(issueToSearch(LISTED, "scroll", NO_SEARCHES, false)).toBe("scroll");
      expect(issueToSearch(LISTED, "  scroll   position ", NO_SEARCHES, false)).toBe("scroll position");
      // Words a listed issue matches are searched too, since the search reads bodies and comments.
      expect(issueToSearch(LISTED, "login", NO_SEARCHES, false)).toBe("login");
      for (const typed of ["", "   ", "41", "#9", URL(9), "https://github.com/other/tool/issues/9"]) expect(issueToSearch(LISTED, typed, NO_SEARCHES, false), typed).toBeNull();
      for (const list of [{ state: "unasked" }, { state: "listing" }, { state: "refused", says: "the repository has no remote, so it has no issue on GitHub to pick", again: true }] as IssueList[]) expect(issueToSearch(list, "scroll", NO_SEARCHES, false), list.state).toBeNull();
      expect(issueToSearch(LISTED, "scroll", NO_SEARCHES, true)).toBeNull();
      const searches = new Map<string, IssueSearch>([
        ["scroll", { state: "found", issues: [SCROLL], cut: false }],
        ["scrolls", { state: "searching" }],
        ["pane", { state: "refused", says: "gh issue list exited with code 1: rate limited" }],
      ]);
      // Typed again after "scrolls", "scroll" is answered already, and "scrolls" is under way.
      expect(issueToSearch(LISTED, "scroll ", searches, false)).toBeNull();
      expect(issueToSearch(LISTED, "scrolls", searches, false)).toBeNull();
      expect(issueToSearch(LISTED, "pane", searches, false)).toBe("pane");
    });

    it("lists each issue the search found for the words typed after every listed row, under Found on GitHub, in gh's order, each issue once by its address, naming the work item that carries it; and no row for an answer to other words or a search under way (scenarios 2, 3 and 4)", () => {
      // A cut list holds no issue with the word, and the search found one past the newest.
      const cut: IssueList = { ...LISTED, cut: true };
      const past = issueRows(cut, "scroll", NO_READS, [], found("scroll", [SCROLL]));
      expect(past).toEqual([{ number: 38, title: SCROLL.title, url: URL(38), facts: "enhancement", carriedBy: null, closed: false, group: "found" }]);
      expect(past.map((_, at) => issueRowHead(past, at))).toEqual(["Found on GitHub"]);
      // Issue 43 is listed and found: it stands once, in its listed group, and 38 after it.
      const both = issueRows(LISTED, "history", NO_READS, [], found("history", [EXPORT, SCROLL]));
      expect(both.map((row) => [row.number, row.group])).toEqual([[43, "newest"], [38, "found"]]);
      expect(both.map((_, at) => issueRowHead(both, at))).toEqual(["Newest open issues", "Found on GitHub"]);
      // Under each group the person has: the assigned, the newest, then the found in gh's order.
      const mine: IssueList = { ...LISTED, assigned: [EXPORT] };
      const three = issueRows(mine, "the", NO_READS, [], found("the", [REDIRECT, SCROLL, NAMED]));
      expect(three.map((row) => [row.number, row.group])).toEqual([[43, "assigned"], [41, "newest"], [38, "found"], [30, "found"]]);
      expect(three.map((_, at) => issueRowHead(three, at))).toEqual(["Assigned to you", "Newest open issues", "Found on GitHub", ""]);
      // A listed issue the words do not match where the list reads, and the search found by its body, stands under Found on GitHub.
      expect(issueRows(LISTED, "querystring", NO_READS, [], found("querystring", [REDIRECT])).map((row) => [row.number, row.group])).toEqual([[41, "found"]]);
      // The answer is kept by the words, so the same words with other spaces find it, and other words do not.
      expect(numbers(issueRows(LISTED, " scroll ", NO_READS, [], found("scroll", [SCROLL])))).toEqual([38]);
      expect(numbers(issueRows(LISTED, "scrol", NO_READS, [], found("scroll", [SCROLL])))).toEqual([]);
      expect(numbers(issueRows(LISTED, "scroll", NO_READS, [], new Map<string, IssueSearch>([["scroll", { state: "searching" }]])))).toEqual([]);
      // A typed number shows its one issue, and no found row.
      expect(numbers(issueRows(LISTED, "41", NO_READS, [], found("41", [SCROLL])))).toEqual([41]);
      const carrier = { ...LOGIN, title: "Keep the scroll", issue: { number: 38, title: SCROLL.title, url: URL(38) } };
      expect(issueRows(LISTED, "scroll", NO_READS, [carrier], found("scroll", [SCROLL]))[0]?.carriedBy).toBe("Keep the scroll");
      // Words such as `x ) OR ( y` reach past the repository in gh's query, so an issue or a pull request of another repository the search gave stands nowhere (round 1, finding 1).
      const foreign = { ...SCROLL, number: 87, url: "https://github.com/other/tool/issues/87" };
      const pull = { ...SCROLL, number: 12, url: "https://github.com/owner/project/pull/12" };
      expect(numbers(issueRows(LISTED, "scroll", NO_READS, [], found("scroll", [foreign, pull, SCROLL])))).toEqual([38]);
      // A list that names no repository, as one with no open issue, shows no found row, since no address can be held to it.
      expect(numbers(issueRows({ state: "listed", issues: [], assigned: [], cut: false }, "scroll", NO_READS, [], found("scroll", [SCROLL])))).toEqual([]);
    });

    it("says under the list that it searches GitHub for the words, and that the search found as many as it asks for, with nothing for an answer that holds fewer (scenario 8)", () => {
      expect(issueListFoot(LISTED, "scroll", new Map<string, IssueSearch>([["scroll", { state: "searching" }]]))).toBe('Searching GitHub for "scroll"…');
      const hundred = Array.from({ length: 100 }, (_, at) => ({ ...SCROLL, number: 100 + at, url: URL(100 + at) }));
      expect(issueListFoot(LISTED, "scroll", found("scroll", hundred, true))).toBe("The first 100 issues GitHub's search found. Type more words for fewer.");
      expect(issueListFoot(LISTED, "scroll", found("scroll", [SCROLL]))).toBe("");
      // An answer to other words is said nowhere.
      expect(issueListFoot(LISTED, "scrolls", found("scroll", hundred, true))).toBe("");
    });

    it("says under the field that no open issue matches once the search found none, the search's refusal, and, where the daemon does not know the search, that no listed issue matches and that the daemon searches no issues; and nothing while a row stands or the search is under way (scenarios 6 and 8)", () => {
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, found("scroll", []), false)).toEqual({ text: 'No open issue matches "scroll". Type a number for another.', again: false });
      const refusal = "gh is not logged in to GitHub, so Owlery cannot search the issues: run `gh auth login` in a terminal, then type the words again";
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, new Map<string, IssueSearch>([["scroll", { state: "refused", says: refusal }]]), false)).toEqual({ text: refusal, again: false });
      expect(issueSays(LISTED, "nothing", NO_READS, [], [], false, NO_SEARCHES, true).text).toBe(`No listed issue matches "nothing". Type a number for another. ${SEARCH_OLDER_SAYS}`);
      expect(SEARCH_OLDER_SAYS).toBe(`Owlery's background process is from another build and searches no issues. Choose "Restart Daemon…" from the menu to replace it.`);
      // The foot says that it searches, and before the pause nothing is asked yet.
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, new Map<string, IssueSearch>([["scroll", { state: "searching" }]]), false).text).toBe("");
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], false, NO_SEARCHES, false).text).toBe("");
      const rows = issueRows(LISTED, "scroll", NO_READS, [], found("scroll", [SCROLL]));
      expect(issueSays(LISTED, "scroll", NO_READS, rows, [], false, found("scroll", [SCROLL]), false).text).toBe("");
      expect(issueSays(LISTED, "scroll", NO_READS, [], [], true, found("scroll", []), false).text).toBe(`No open issue matches "scroll". Type a number for another. ${ISSUE_NEEDS_RECORDS}`);
    });
  });

  it("says that the list is read, why it was refused with List again, that the repository has no open issue, and that a closed issue picked is closed", () => {
    expect(issueSays({ state: "listing" }, "", NO_READS, [], [], false)).toEqual({ text: "Listing the open issues…", again: false });
    const refusal = "gh is not logged in to GitHub, so Owlery cannot list the issues: run `gh auth login` in a terminal, then list again";
    expect(issueSays({ state: "refused", says: refusal, again: true }, "", NO_READS, [], [], false)).toEqual({ text: refusal, again: true });
    expect(issueSays({ state: "listed", issues: [], assigned: [], cut: false }, "", NO_READS, [], [], false).text).toBe("The repository has no open issue. Type the number of a closed one.");
    expect(issueSays(LISTED, "", NO_READS, issueRows(LISTED, "", NO_READS, []), [], false)).toEqual({ text: "", again: false });
    const closed = issueRows(LISTED, "9", new Map([[9, { state: "read", issue: CLOSED }]]), []);
    expect(issueSays(LISTED, "", NO_READS, [], closed, false).text).toBe("#9 is closed.");
    expect(issueSays(LISTED, "", NO_READS, [], issueRows(LISTED, "", NO_READS, []).slice(0, 1), false).text).toBe("");
    // Each closed issue of several picked is said, before what the words typed after them say.
    const [open] = issueRows(LISTED, "", NO_READS, []);
    expect(issueSays(LISTED, "nothing", NO_READS, [], [...(open === undefined ? [] : [open]), ...closed], false, new Map<string, IssueSearch>([["nothing", { state: "found", issues: [], cut: false }]])).text).toBe('#9 is closed. No open issue matches "nothing". Type a number for another.');
  });

  it("says why the read of a number was refused, as for a pull request's number, and offers nothing for it", () => {
    const why = "#12 is a pull request's number, and a work item starts from an issue";
    const reads = new Map<number, IssueRead>([[12, { state: "refused", says: why }]]);
    expect(issueRows(LISTED, "#12", reads, [])).toEqual([]);
    expect(issueSays(LISTED, "#12", reads, [], [], false)).toEqual({ text: why, again: false });
  });

  it("says after its sentence that a pick needs the records place where the repository lacks it", () => {
    expect(issueSays(LISTED, "", NO_READS, [], [], true).text).toBe(ISSUE_NEEDS_RECORDS);
    expect(issueSays({ state: "listing" }, "", NO_READS, [], [], true).text).toBe(`Listing the open issues… ${ISSUE_NEEDS_RECORDS}`);
  });

  it("says that a daemon of an earlier build lists no issues, where it does not know the request or the window's wait ended it, and offers no List again", () => {
    expect(issueRefusal({ message: "unknown request listIssues", unknown: true })).toEqual({ says: ISSUES_OLDER_SAYS, older: true });
    expect(issueRefusal({ message: NOT_ANSWERED_SAYS })).toEqual({ says: ISSUES_OLDER_SAYS, older: true });
    expect(issueRefusal({ message: "the repository has no remote, so it has no issue on GitHub to pick" })).toEqual({ says: "the repository has no remote, so it has no issue on GitHub to pick", older: false });
    expect(ISSUES_OLDER_SAYS).toBe(`Owlery's background process is from another build and lists no issues. Choose "Restart Daemon…" from the menu to replace it.`);
  });

  it("opens the list with ↓, moves the highlight with ↓ and ↑ within the rows, picks with Return, closes with Return where no row is highlighted and with Escape, and leaves every key to the dialog while the list is closed (Q3)", () => {
    expect(issueKey("ArrowDown", false, 2, null)).toEqual({ act: "open" });
    expect(issueKey("Enter", false, 2, null)).toBeNull();
    expect(issueKey("Escape", false, 2, null)).toBeNull();
    expect(issueKey("ArrowDown", true, 2, null)).toEqual({ act: "move", to: 0 });
    expect(issueKey("ArrowDown", true, 2, 0)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowDown", true, 2, 1)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowUp", true, 2, null)).toEqual({ act: "move", to: 1 });
    expect(issueKey("ArrowUp", true, 2, 0)).toEqual({ act: "move", to: 0 });
    expect(issueKey("ArrowDown", true, 0, null)).toEqual({ act: "move", to: null });
    expect(issueKey("Enter", true, 2, 1)).toEqual({ act: "pick", at: 1 });
    expect(issueKey("Enter", true, 2, null)).toEqual({ act: "close" });
    expect(issueKey("Escape", true, 2, 1)).toEqual({ act: "close" });
    expect(issueKey("a", true, 2, 1)).toBeNull();
  });

  it("highlights the first row once something is typed and a row matches, so Return picks it, and none for an empty field", () => {
    expect(issueActive("#41", 1)).toBe(0);
    expect(issueActive("", 2)).toBeNull();
    expect(issueActive("nothing", 0)).toBeNull();
  });

  it("marks a line with the issue's number, its address and what a pointer over it is told, and nothing for a work item with no issue or of a daemon of an earlier build", () => {
    expect(issueMark({ issue: { number: 50, title: "A title", url: URL(50) } })).toEqual({ text: "#50", url: URL(50), says: "Open issue #50 on GitHub" });
    expect(issueMark({ issue: null })).toBeNull();
    expect(issueMark(LOGIN)).toBeNull();
  });
});
