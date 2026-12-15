// layer: logic
// The method of a merge into a base (`src/daemon/merge-method.ts`, #918's H1):
// which method the repository and the rules on the base's branch both allow,
// the person's default among them, and the two calls of the person's `gh` that
// read them, given here as a function that answers each call and notes it, so
// no case starts a command.
import { describe, expect, it } from "vitest";
import { type GhAsk, branchPath, mergeMethodOf, readMergeMethod } from "../src/daemon/merge-method";

const ALL = ["squash", "merge", "rebase"] as const;
const repository = (preferred: "squash" | "merge" | "rebase" | null, allowed: readonly ("squash" | "merge" | "rebase")[] = ALL) => ({ allowed, preferred });

/** What `gh repo view` prints for the methods, as the frame's probe printed it. */
const view = (more: Record<string, unknown> = {}) => ({ squashMergeAllowed: true, mergeCommitAllowed: true, rebaseMergeAllowed: true, viewerDefaultMergeMethod: "MERGE", ...more });

/** A `gh` that answers `repo view` and each `api` path from `answers`, notes each call, and throws, as `ghCall` does, for a value that is an `Error`. */
function gh(answers: Record<string, unknown>): GhAsk & { calls: string[][] } {
  const calls: string[][] = [];
  const ask = async (group: string, call: string, args: readonly string[]): Promise<string> => {
    calls.push([group, call, ...args]);
    const answer = answers[`${group} ${call}`];
    if (answer === undefined) throw new Error(`gh ${group} ${call} exited with code 1`);
    if (answer instanceof Error) throw answer;
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(ask as GhAsk, { calls });
}

describe("the method of a merge into a base, from the repository's methods and the rules on the base (H1)", () => {
  it("is the person's default where the repository and the rules both allow it, and the first of squash, merge and rebase that both allow where they do not", () => {
    expect(mergeMethodOf("main", repository("merge"), ["merge"])).toEqual({ method: "merge", why: null });
    expect(mergeMethodOf("main", repository("rebase"), ALL)).toEqual({ method: "rebase", why: null });
    expect(mergeMethodOf("release/v1", repository("merge"), ["squash"])).toEqual({ method: "squash", why: null });
    expect(mergeMethodOf("release/v1", repository("squash", ["merge", "rebase"]), ALL)).toEqual({ method: "merge", why: null });
    expect(mergeMethodOf("release/v1", repository(null), ["rebase", "merge"])).toEqual({ method: "merge", why: null });
  });

  it("is no method where the repository and the rules allow none together, with a sentence that names the base", () => {
    expect(mergeMethodOf("release/v1", repository("merge", ["merge"]), ["squash"])).toEqual({ method: null, why: "No merge method is allowed both by the repository and by the rules on release/v1, so Owlery merges nothing into it." });
    expect(mergeMethodOf("main", repository(null, []), ALL).method).toBeNull();
  });
});

describe("the reads of the method through the person's gh (H1)", () => {
  const RULES = (base: string) => `api repos/{owner}/{repo}/rules/branches/${base}`;
  const rule = (methods: unknown) => ({ type: "pull_request", parameters: { required_approving_review_count: 0, ...(methods === undefined ? {} : { allowed_merge_methods: methods }) } });

  it("reads a release branch whose rules allow a squash alone as squash, against the person's default of merge, and a branch whose rules allow merge alone as merge", async () => {
    const read = gh({ "repo view": view(), [RULES("release/v0.9.0")]: [rule(["squash"])], [RULES("main")]: [rule(["merge"])] });
    expect(await readMergeMethod(read, "release/v0.9.0")).toEqual({ method: "squash", why: null });
    expect(await readMergeMethod(read, "main")).toEqual({ method: "merge", why: null });
    expect(read.calls.slice(0, 2)).toEqual([
      ["repo", "view", "--json", "squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod"],
      ["api", RULES("release/v0.9.0").slice(4)],
    ]);
  });

  it("keeps the person's default where no rule names methods, a rule with no list of methods and an answer with no pull request rule among them, and reads each other rule's list as a limit the next one narrows", async () => {
    expect(await readMergeMethod(gh({ "repo view": view({ viewerDefaultMergeMethod: "REBASE" }), [RULES("dev")]: [] }), "dev")).toEqual({ method: "rebase", why: null });
    expect(await readMergeMethod(gh({ "repo view": view(), [RULES("dev")]: [rule(undefined), { type: "deletion" }, { type: "pull_request" }] }), "dev")).toEqual({ method: "merge", why: null });
    expect(await readMergeMethod(gh({ "repo view": view({ viewerDefaultMergeMethod: "SQUASH" }), [RULES("dev")]: [rule(["squash", "merge"]), rule(["merge", "rebase"])] }), "dev")).toEqual({ method: "merge", why: null });
    expect(await readMergeMethod(gh({ "repo view": view(), [RULES("dev")]: [rule(["squash"]), rule(["rebase"])] }), "dev")).toMatchObject({ method: null });
  });

  it("reads the list of methods of a pull request rule alone, and no list another type of rule holds", async () => {
    const other = { type: "merge_queue", parameters: { allowed_merge_methods: ["rebase"] } };
    expect(await readMergeMethod(gh({ "repo view": view(), [RULES("dev")]: [other] }), "dev")).toEqual({ method: "merge", why: null });
  });

  it("limits the methods to those the repository allows, and takes the first of them where the person's default is none of the three", async () => {
    const read = gh({ "repo view": view({ squashMergeAllowed: false, mergeCommitAllowed: false, viewerDefaultMergeMethod: "SOMETHING_NEW" }), [RULES("dev")]: [] });
    expect(await readMergeMethod(read, "dev")).toEqual({ method: "rebase", why: null });
  });

  it("names a branch with a slash as the path of one segment each, and keeps a character a path would read otherwise out of it", () => {
    expect(branchPath("release/v0.9.0")).toBe("release/v0.9.0");
    expect(branchPath("a b/c#d?e")).toBe("a%20b/c%23d%3Fe");
  });

  it("gives no method and a sentence that names the base where a call fails or an answer does not read, and merges nothing on a guess", async () => {
    const rules = [rule(["squash"])];
    const cases: [string, GhAsk][] = [
      ["gh repo view fails", gh({ "repo view": new Error("gh repo view exited with code 1: no access"), [RULES("dev")]: rules })],
      ["gh repo view prints no JSON", gh({ "repo view": "not json", [RULES("dev")]: rules })],
      ["an allowance is no boolean", gh({ "repo view": view({ squashMergeAllowed: "yes" }), [RULES("dev")]: rules })],
      ["the rules call fails", gh({ "repo view": view(), [RULES("dev")]: new Error("gh api exited with code 1: HTTP 403") })],
      ["the rules are no list", gh({ "repo view": view(), [RULES("dev")]: { message: "Not Found" } })],
      ["a rule is no record", gh({ "repo view": view(), [RULES("dev")]: ["rule"] })],
      ["a list of methods is no list", gh({ "repo view": view(), [RULES("dev")]: [rule("squash")] })],
      ["a list holds a method of no name", gh({ "repo view": view(), [RULES("dev")]: [rule(["fast-forward"])] })],
    ];
    for (const [name, read] of cases) {
      const read1 = await readMergeMethod(read, "dev");
      expect(read1.method, name).toBeNull();
      expect(read1.why, name).toMatch(/for dev, so it merges nothing into it: /u);
    }
    expect(await readMergeMethod(cases[3]![1], "dev")).toEqual({ method: null, why: "Owlery could not read the rules for dev, so it merges nothing into it: gh api exited with code 1: HTTP 403." });
  });

  it("asks no rules where the repository's methods did not read", async () => {
    const read = gh({ "repo view": "not json", [RULES("dev")]: [] });
    await readMergeMethod(read, "dev");
    expect(read.calls.map(([group]) => group)).toEqual(["repo"]);
  });
});
