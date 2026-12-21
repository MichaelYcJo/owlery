// layer: logic
// The decisions of a release's number at its close
// (`src/daemon/release-number.ts`, issue #1673): whether the number is owed
// (N1 to N3), the set of changes the judgment is given (H3), its prompt
// (N5), the reading of its answer (H2, N7, N8), and the sentence of each
// number the release keeps as planned (N7, N9), each on values the case
// gives; and the orchestrator's definition in the tree, whose example of the
// release's block at a close the reader takes (D2). The opening's parts the
// module composes are held in `release-proposal.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CloseWorkItem } from "../src/daemon/release-close";
import { NUMBER_SAYS, TEXT_LEFT_OUT, closeChangesOf, closeNumberOf, numberOwed, numberPrompt } from "../src/daemon/release-number";
import { BODY_BYTES, PROPOSAL_ISSUES, changesShown } from "../src/daemon/release-proposal";
import { ownPath } from "./own-repository";

const F = "```";
const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F].join("\n");
const release = (version: string): string => block(`number: ${version}`, "grounds: A new capability.");

describe("whether a release owes the judgment of its number", () => {
  const merged = (issue: number): CloseWorkItem => ({ issue, branch: `feat/${String(issue)}`, archived: false, pullRequest: { number: issue + 100, state: "merged" } });
  const open = { state: "open", branch: "release/next" };
  const facts = { workItems: [merged(41), { ...merged(42), archived: true, pullRequest: null }], openPullRequests: [] };

  it("is owed for an open release that took no number, whose work that is not archived has all merged, with no pull request open into its branch (N1)", () => {
    expect(numberOwed(open, false, facts)).toBe(true);
  });

  it("is not owed while a work item has not merged, a pull request is open into the branch, or no work item is left that is not archived (N2)", () => {
    expect(numberOwed(open, false, { ...facts, workItems: [merged(41), { ...merged(43), pullRequest: { number: 143, state: "open" } }] })).toBe(false);
    expect(numberOwed(open, false, { ...facts, workItems: [merged(41), { ...merged(43), pullRequest: null }] })).toBe(false);
    expect(numberOwed(open, false, { ...facts, openPullRequests: [{ number: 150, title: "settle: v0.15.0" }] })).toBe(false);
    expect(numberOwed(open, false, { ...facts, workItems: [{ ...merged(41), archived: true }] })).toBe(false);
  });

  it("is not owed for a release that took its number, nor for one that reads `closing` or a state this build does not give (N3)", () => {
    expect(numberOwed(open, true, facts)).toBe(false);
    for (const state of ["closing", "closed", "opening", "settling"]) expect(numberOwed({ ...open, state }, false, facts), state).toBe(false);
  });
});

describe("the set of changes of a close", () => {
  it("holds one change for each pull request in the order given, with its reference, title, no label, the state merged and its description, cut as an issue's body is cut (H3)", () => {
    const long = `${"a".repeat(1000)}\n${"b".repeat(BODY_BYTES)}`;
    const set = closeChangesOf([
      { number: 52, title: "feat: a review", body: "What it gives." },
      { number: 51, title: "fix: a word", body: "" },
      { number: 53, title: "feat: long", body: long },
    ]);
    expect(set.slice(0, 2)).toEqual([
      { reference: "#52", title: "feat: a review", labels: [], state: "merged", text: "What it gives." },
      { reference: "#51", title: "fix: a word", labels: [], state: "merged", text: "" },
    ]);
    expect(set[2]?.text).toBe(`${"a".repeat(1000)}\n\n(Owlery cut this text at the last line end inside its first 4000 bytes: the pull request's description holds 5001 bytes.)`);
  });

  it("gives each change past the bound its title and a sentence that its text is left out (H3)", () => {
    const set = closeChangesOf(Array.from({ length: PROPOSAL_ISSUES + 2 }, (_, at) => ({ number: at + 1, title: `Change ${String(at + 1)}`, body: `Text ${String(at + 1)}.` })));
    expect(set.map(({ text }) => text).slice(PROPOSAL_ISSUES - 1)).toEqual([`Text ${String(PROPOSAL_ISSUES)}.`, TEXT_LEFT_OUT, TEXT_LEFT_OUT]);
    expect(set[PROPOSAL_ISSUES]?.title).toBe(`Change ${String(PROPOSAL_ISSUES + 1)}`);
    expect(TEXT_LEFT_OUT).toBe("Owlery leaves this change's text out: the judgment is given the texts of the first 40 changes alone.");
  });
});

describe("the prompt of a release's number at its close", () => {
  const set = closeChangesOf([
    { number: 52, title: "feat: a review", body: "What it gives." },
    { number: 53, title: "fix: a word", body: "" },
  ]);

  it("names the main checkout on its first line and says the judgment is a release's number at its close for no work item, then the tag, the planned number, the other releases, each change and the form of the answer, and no cost (N5)", () => {
    const { shown, diff } = numberPrompt({ checkout: "/repo/main", changes: set, lastTag: "v0.14.0", planned: "0.15.0", held: ["0.16.0", "0.17.0"] });
    expect(diff).toBe("");
    expect(shown.split("\n")[0]).toBe("The proposal of a release's number at its close, for the repository whose main checkout is `/repo/main`: a judgment made for the repository, which belongs to no work item. Every path below is from that checkout's top.");
    const parts = [
      "- The last release's tag on the remote: `v0.14.0`.\n- The number the release was planned to take, given at its opening: `0.15.0`.\n- The other releases Owlery holds for the repository that are not closed: `0.16.0` and `0.17.0`. A number of one of these does not read.",
      "The release closes: its work has merged into its branch, and the number it takes now is its own. Propose that number by the rule of your definition. The branch gained 2 changes, in the order they merged:",
      changesShown(set).join("\n"),
      "Your answer holds one `aicd` block of the release, written so:\n\n```aicd\nnumber: <the version the release takes at its close>\ngrounds: <why that number, on one line>\n```\n\nIt holds no `moves:` line and no `track:` block, since the release's changes have merged. Owlery reads the block, and the release takes the number with its grounds. Write no file and run no command: read the repository's documents in that checkout.",
    ];
    for (const part of parts) expect(shown, part).toContain(part);
    expect(shown.indexOf(parts[1] ?? "")).toBeLessThan(shown.indexOf("### #52, change 1 of 2"));
    expect(shown.indexOf("### #53, change 2 of 2")).toBeLessThan(shown.indexOf(parts[3] ?? ""));
    expect(shown).not.toMatch(/cost|ledger/iu);
  });

  it("says in place of each absent input that no release was tagged and that Owlery holds no other release (N5)", () => {
    const { shown } = numberPrompt({ checkout: "/repo/main", changes: set.slice(0, 1), lastTag: null, planned: "0.15.0", held: [] });
    for (const said of [
      "- The last release's tag: none. No tag of the remote reads as a release's version, so no release was tagged.",
      "- The other releases Owlery holds for the repository that are not closed: none. Owlery holds no other release of it.",
      "The branch gained one change, in the order they merged:",
    ])
      expect(shown, said).toContain(said);
  });
});

describe("the reading of an answer at a close", () => {
  const given = { lastTag: "v0.14.0", held: [] as string[] };

  it("reads the number and its grounds among prose and other blocks, the planned number among them (H2, N6)", () => {
    const answer = ["The release adds a review.", "", block("converging: yes", "grounds: Not this judgment's."), "", release("0.15.0"), ""].join("\n");
    expect(closeNumberOf(answer, given)).toEqual({ read: { version: "0.15.0", grounds: "A new capability." } });
    expect(closeNumberOf(release("1.0-beta"), { ...given, lastTag: null })).toEqual({ read: { version: "1.0-beta", grounds: "A new capability." } });
  });

  it("reads the number of a block that holds a `moves:` line, beside `track:` blocks, and reads neither (N8)", () => {
    const answer = [block("number: 0.16.0", "grounds: It.", "moves: #99"), block("track: 1", "issue: #99", "grounds: It."), block("track: one")].join("\n");
    expect(closeNumberOf(answer, given)).toEqual({ read: { version: "0.16.0", grounds: "It." } });
  });

  it("keeps the release as planned with one sentence that names the first defect it met (N7)", () => {
    const says = (answer: string, held: readonly string[] = [], lastTag: string | null = "v0.14.0"): unknown => {
      const read = closeNumberOf(answer, { lastTag, held });
      return "why" in read ? NUMBER_SAYS.unread("0.15.0", read.why) : read;
    };
    const kept = (why: string): string => `The orchestrator's answer gives no number, so the release keeps its planned number 0.15.0: ${why}.`;
    expect(says("No block.")).toBe(kept("it holds no release's number: no `aicd` block of it opens with `number:`"));
    expect(says([release("0.15.0"), release("0.16.0")].join("\n"))).toBe(kept("it holds 2 blocks that open with `number:`, and a proposal names one number"));
    expect(says(block("number: 0.15.0"))).toBe(kept("the reader refuses line 1 of its release's block: the release block holds no `grounds:` line, and it holds one"));
    expect(says(block("number: 0.15 or 0.16", "grounds: It."))).toBe(kept("the reader refuses line 2 of its release's block: `number: 0.15 or 0.16` does not read whole as `number: <value>`: it is the version the release takes at its close, one word"));
    expect(says(block("number: 0.15.0", "grounds: It.", "moves: #1", "moves: #2"))).toBe(kept("the reader refuses line 5 of its release's block: a second `moves:` line: a release block holds one"));
    expect(says(release("v0.15.0"))).toBe(kept("it proposes `v0.15.0`, which no release takes: a release's version starts with a digit, holds only ASCII letters, digits, `.` and `-`, holds no `..`, and ends with neither `.`, `-` nor `.lock`"));
    for (const version of ["0.15", "0.15.0-rc.1"]) expect(says(release(version)), version).toBe(kept(`it proposes \`${version}\`, which is no version of three whole numbers to stand above the last release's tag \`v0.14.0\``));
    for (const version of ["0.14.0", "0.13.9"]) expect(says(release(version)), version).toBe(kept(`it proposes \`${version}\`, which does not stand above the last release's tag \`v0.14.0\``));
    expect(says(release("0.16.0"), ["0.17.0", "0.16.0"])).toBe(kept("it proposes `0.16.0`, the version of a release Owlery holds that is not closed"));
  });
});

describe("the sentences of a release kept as planned", () => {
  it("says a set with no change, which starts no session (N9)", () => {
    expect(NUMBER_SAYS.noChange("0.15.0")).toBe("No pull request of this release merged into its branch, so Owlery asked the orchestrator for no number, and the release keeps its planned number 0.15.0.");
  });

  it("says a session that did not start, stopped at its limit, was stopped at a request, or failed, each with the session's words where it has any (N9)", () => {
    const ended = (error: string | null, stopped: "limit" | "request" | null, started = true): string => NUMBER_SAYS.sessionEnded({ error, stopped }, started, "0.15.0");
    expect(ended("the fake adapter was told not to start", null, false)).toBe("The orchestrator's session did not start, so the release keeps its planned number 0.15.0: the fake adapter was told not to start.");
    expect(ended("the session reached its stage's budget of 25 tokens, having spent 30 tokens.", "limit")).toBe("The orchestrator's session stopped at its limit, so the release keeps its planned number 0.15.0: the session reached its stage's budget of 25 tokens, having spent 30 tokens.");
    expect(ended("the session was stopped at a request before it finished", "request")).toBe("The orchestrator's session was stopped before it answered, so the release keeps its planned number 0.15.0: the session was stopped at a request before it finished.");
    expect(ended("the session exited with code 1 and gave no result.", null)).toBe("The orchestrator's session failed, so the release keeps its planned number 0.15.0: the session exited with code 1 and gave no result.");
    expect(ended(null, null)).toBe("The orchestrator's session failed, so the release keeps its planned number 0.15.0.");
  });
});

describe("the orchestrator's definition of a release's number at its close", () => {
  const definition = readFileSync(join(ownPath("apps/desktop/role-bundle", __filename), "agents/orchestrator.md"), "utf8");

  it("holds that the daemon asks a release's proposal at a close too, the form of the block at a close, and the rule of the number at a close, and its example reads as the daemon's reader of a close takes it (D2)", () => {
    const flat = definition.replace(/\s+/gu, " ");
    for (const said of [
      "It asks the proposal again at a release's close, for the number the release takes.",
      "The daemon asks a release's proposal a second time at the release's close, for the number alone, which the release then takes.",
      "The number of a proposal asked at a release's close it keeps with the release, which takes that number.",
      "Where your prompt says the release closes, the release's proposal is one block of the release alone. It holds the version the release takes and its grounds, and no `moves:` line, since the release's changes have merged, and no `track:` block stands beside it:",
      "Owlery reads no `moves:` line and no `track:` block of an answer at a close. It refuses an answer at a close that holds no `number:` block or two, a version a release does not take, a version that does not stand above the last release's tag your prompt names, and the version of a release your prompt names as not closed, and the release then keeps the number it was planned to take.",
      "and one asked at a release's close keeps the release's planned number with one sentence of why.",
      "At a release's close it names the number the release was planned to take in place of the costs, and gives as the changes the pull requests that merged into the release's branch.",
      "Where your prompt says the release closes, the number you propose is the release's own: weigh it by the same measure from the changes that merged, and propose the planned number your prompt names where that measure gives it.",
      "Your prompt asks one of six judgments",
    ])
      expect(flat, said).toContain(said);
    const atClose = [...definition.matchAll(/```aicd\nnumber:[\s\S]*?\n```/gu)].map(([found]) => found).filter((found) => !found.includes("\nmoves: "));
    expect(atClose).toHaveLength(1);
    expect(closeNumberOf(atClose.join("\n"), { lastTag: "v0.15.0", held: [] })).toEqual({ read: { version: "0.16.0", grounds: expect.stringContaining("The minor number moves") as string } });
  });
});
