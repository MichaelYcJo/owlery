// layer: logic
// The method of a merge into a base (`src/daemon/merge-method.ts`, #918's H1):
// which method the repository and the rules on the base's branch both allow,
// the status checks those rules require (#1641's M3),
// the person's default among them, what `gh repo view` gives of the
// repository's methods, and the call of the person's `gh` that reads the
// rules, given here as a function that answers each call and notes it, so no
// case starts a command.
import { describe, expect, it } from "vitest";
import type { GhRead } from "../src/daemon/check-output";
import { METHOD_FIELDS, branchPath, mergeMethodOf, readMergeMethod, repositoryMethods } from "../src/daemon/merge-method";

const ALL = ["squash", "merge", "rebase"] as const;
const repository = (preferred: "squash" | "merge" | "rebase" | null, allowed: readonly ("squash" | "merge" | "rebase")[] = ALL) => ({ allowed, preferred });

/** What `gh repo view` prints for the methods, as the frame's probe printed it. */
const view = (more: Record<string, unknown> = {}) => ({ squashMergeAllowed: true, mergeCommitAllowed: true, rebaseMergeAllowed: true, viewerDefaultMergeMethod: "MERGE", ...more });

/** A `gh` that answers each `api` path from `answers`, notes each call, and throws, as `ghCall` does, for a value that is an `Error`. */
function gh(answers: Record<string, unknown>): GhRead & { calls: string[][] } {
  const calls: string[][] = [];
  const ask = async (group: string, call: string, args: readonly string[]): Promise<string> => {
    calls.push([group, call, ...args]);
    const answer = answers[`${group} ${call}`];
    if (answer === undefined) throw new Error(`gh ${group} ${call} exited with code 1`);
    if (answer instanceof Error) throw answer;
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(ask as GhRead, { calls });
}

describe("the repository's methods, from what gh repo view gives (H1)", () => {
  it("reads the methods the repository allows in the order squash, merge, rebase, and the person's default, from the fields it names", () => {
    expect(METHOD_FIELDS).toBe("squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod");
    expect(repositoryMethods(view())).toEqual({ allowed: ALL, preferred: "merge" });
    expect(repositoryMethods(view({ squashMergeAllowed: false, viewerDefaultMergeMethod: "SQUASH" }))).toEqual({ allowed: ["merge", "rebase"], preferred: "squash" });
    expect(repositoryMethods(view({ mergeCommitAllowed: false, rebaseMergeAllowed: false, viewerDefaultMergeMethod: "REBASE" }))).toEqual({ allowed: ["squash"], preferred: "rebase" });
  });

  it("reads a default that names none of the three as no default, and gives nothing where an allowance is no boolean or the answer no record", () => {
    for (const viewer of ["SOMETHING_NEW", null, undefined]) expect(repositoryMethods(view({ viewerDefaultMergeMethod: viewer }))?.preferred, String(viewer)).toBeNull();
    for (const [name, value] of [["squash", view({ squashMergeAllowed: "yes" })], ["merge", view({ mergeCommitAllowed: undefined })], ["rebase", view({ rebaseMergeAllowed: null })], ["no record", "not json"], ["a list", [view()]], ["null", null]] as const) expect(repositoryMethods(value), name).toBeNull();
  });
});

describe("the method of a merge into a base, from the repository's methods and the rules on the base (H1)", () => {
  it("is the person's default where the repository and the rules both allow it, and the first of squash, merge and rebase that both allow where they do not", () => {
    expect(mergeMethodOf("main", repository("merge"), ["merge"])).toEqual({ method: "merge", why: null });
    expect(mergeMethodOf("main", repository("rebase"), ALL)).toEqual({ method: "rebase", why: null });
    expect(mergeMethodOf("release/v1", repository("merge"), ["squash"])).toEqual({ method: "squash", why: null });
    expect(mergeMethodOf("release/v1", repository("squash", ["merge", "rebase"]), ALL)).toEqual({ method: "merge", why: null });
    expect(mergeMethodOf("release/v1", repository(null), ["rebase", "merge"])).toEqual({ method: "merge", why: null });
  });

  it("is no method where the repository and the rules allow none together, with a sentence that names the base", () => {
    expect(mergeMethodOf("release/v1", repository("merge", ["merge"]), ["squash"])).toEqual({ method: null, why: "No merge method is allowed both by the repository and by the rules on release/v1, so Owlery merges nothing into it.", disallowed: true });
    expect(mergeMethodOf("main", repository(null, []), ALL).method).toBeNull();
  });
});

describe("the read of the rules on the base through the person's gh (H1)", () => {
  const RULES = (base: string) => `api repos/{owner}/{repo}/rules/branches/${base}`;
  const rule = (methods: unknown) => ({ type: "pull_request", parameters: { required_approving_review_count: 0, ...(methods === undefined ? {} : { allowed_merge_methods: methods }) } });

  it("reads a release branch whose rules allow a squash alone as squash, against the person's default of merge, and a branch whose rules allow merge alone as merge, with one call of gh api each", async () => {
    const read = gh({ [RULES("release/v0.9.0")]: [rule(["squash"])], [RULES("main")]: [rule(["merge"])] });
    expect(await readMergeMethod(read, "release/v0.9.0", repository("merge"))).toEqual({ method: "squash", why: null });
    expect(await readMergeMethod(read, "main", repository("merge"))).toEqual({ method: "merge", why: null });
    expect(read.calls).toEqual([
      ["api", RULES("release/v0.9.0").slice(4)],
      ["api", RULES("main").slice(4)],
    ]);
  });

  it("keeps the person's default where no rule names methods, a rule with no list of methods and an answer with no pull request rule among them, and reads each other rule's list as a limit the next one narrows", async () => {
    expect(await readMergeMethod(gh({ [RULES("dev")]: [] }), "dev", repository("rebase"))).toEqual({ method: "rebase", why: null });
    expect(await readMergeMethod(gh({ [RULES("dev")]: [rule(undefined), { type: "deletion" }, { type: "pull_request" }] }), "dev", repository("merge"))).toEqual({ method: "merge", why: null });
    expect(await readMergeMethod(gh({ [RULES("dev")]: [rule(["squash", "merge"]), rule(["merge", "rebase"])] }), "dev", repository("squash"))).toEqual({ method: "merge", why: null });
    expect(await readMergeMethod(gh({ [RULES("dev")]: [rule(["squash"]), rule(["rebase"])] }), "dev", repository("merge"))).toMatchObject({ method: null });
  });

  it("reads the list of methods of a pull request rule alone, and no list another type of rule holds", async () => {
    const other = { type: "merge_queue", parameters: { allowed_merge_methods: ["rebase"] } };
    expect(await readMergeMethod(gh({ [RULES("dev")]: [other] }), "dev", repository("merge"))).toEqual({ method: "merge", why: null });
  });

  it("gives each status check the rules require, with the one app a rule counts it from, beside the method, and leaves out an entry that names no check and a rule of another type (#1641, M3)", async () => {
    const required = (type: string, checks: unknown) => ({ type, parameters: { required_status_checks: checks } });
    const answer = [rule(["squash"]), required("required_status_checks", [{ context: "check", integration_id: 15368 }, { context: "records" }, { integration_id: 1 }, "x"]), required("required_status_checks", [{ context: "lint", integration_id: null }]), required("other", [{ context: "no" }]), required("required_status_checks", "x")];
    expect(await readMergeMethod(gh({ [RULES("dev")]: answer }), "dev", repository("squash"))).toEqual({ method: "squash", why: null, required: [{ context: "check", app: 15368 }, { context: "records", app: null }, { context: "lint", app: null }] });
    expect(await readMergeMethod(gh({ [RULES("dev")]: [rule(["rebase"]), answer[1]] }), "dev", repository("squash", ["squash"]))).not.toHaveProperty("required");
  });

  it("limits the methods to those the repository allows, and takes the first of them where the person has no default", async () => {
    expect(await readMergeMethod(gh({ [RULES("dev")]: [] }), "dev", repository(null, ["rebase"]))).toEqual({ method: "rebase", why: null });
  });

  it("names a branch with a slash as the path of one segment each, and keeps a character a path would read otherwise out of it", () => {
    expect(branchPath("release/v0.9.0")).toBe("release/v0.9.0");
    expect(branchPath("a b/c#d?e")).toBe("a%20b/c%23d%3Fe");
  });

  it("gives no method and a sentence that names the base where the call fails or its answer does not read, and merges nothing on a guess", async () => {
    const cases: [string, GhRead][] = [
      ["the rules call fails", gh({ [RULES("dev")]: new Error("gh api exited with code 1: HTTP 403") })],
      ["the rules print no JSON", gh({ [RULES("dev")]: "not json" })],
      ["the rules are no list", gh({ [RULES("dev")]: { message: "Not Found" } })],
      ["a rule is no record", gh({ [RULES("dev")]: ["rule"] })],
      ["a list of methods is no list", gh({ [RULES("dev")]: [rule("squash")] })],
      ["a list holds a method of no name", gh({ [RULES("dev")]: [rule(["fast-forward"])] })],
    ];
    for (const [name, read] of cases) {
      const read1 = await readMergeMethod(read, "dev", repository("squash"));
      expect(read1.method, name).toBeNull();
      expect(read1.why, name).toMatch(/^Owlery could not read the rules for dev, so it merges nothing into it: /u);
    }
    expect(await readMergeMethod(cases[0]![1], "dev", repository("squash"))).toEqual({ method: null, why: "Owlery could not read the rules for dev, so it merges nothing into it: gh api exited with code 1: HTTP 403." });
    expect(await readMergeMethod(cases[1]![1], "dev", repository("squash"))).toEqual({ method: null, why: "Owlery could not read the rules for dev, so it merges nothing into it: gh api printed no rules Owlery reads." });
  });
});
