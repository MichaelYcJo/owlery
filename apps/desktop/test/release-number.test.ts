// layer: logic
// The decisions of a release's number at its close
// (`src/daemon/release-number.ts`, issue #1673): whether the number is owed
// (N1 to N3), the set of changes the judgment is given (H3), its prompt
// (N5), the reading of its answer (H2, N7, N8), the sentence of each
// number the release keeps as planned (N7, N9), the rename of its milestone
// (M1 to M5) and the paragraph of the number in the body of its pull request
// (B1 to B3), each on values the case gives, and, from issue #1699, the rule
// of the person's word on the number and of the wait for it (H3), why a word
// is refused (W6), that no rename is owed while the release waits (W10), the
// line of a renamed milestone and the paragraph of a release that took a word
// (W10, B1). The opening's parts the module composes are held in
// `release-proposal.test.ts`, and the orchestrator's definition of the
// judgment at a close, which the reader takes (D2), in
// `role-bundle-texts.test.ts`.
import { describe, expect, it } from "vitest";
import { closingIssues } from "../src/daemon/closing-issues";
import { type CloseWorkItem, codeSpan, pullRequestBody } from "../src/daemon/release-close";
import { NUMBER_SAYS, TEXT_LEFT_OUT, WORD_REFUSED, closeChangesOf, closeNumberOf, numberOwed, numberParagraph, numberPrompt, renameLine, renameOwed, renamedDescription, tagsRefusal, wordRefusal } from "../src/daemon/release-number";
import { type Release, type ReleaseAnswers, type TakenNumber, releaseMergeWords, takesWord, waitsForWord } from "../src/shared/protocol-release";
import { BODY_BYTES, PROPOSAL_ISSUES, changesShown } from "../src/daemon/release-proposal";
import { SIGN_SAYS, seenText } from "../src/shared/unseen-text";

const F = "```";
const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F].join("\n");
const release = (version: string): string => block(`number: ${version}`, "grounds: A new capability.");

/** The answers of a release whose merge into `main` is the person's or Owlery's, as the dialog keeps them. */
const answersOf = (by: "person" | "owlery"): ReleaseAnswers => ({
  route: { route: "whole", destination: "merge" },
  workItemMerges: { by: "owlery", words: "Merge each into release/next", at: 0 },
  releaseMerge: { by, words: releaseMergeWords(by, "main"), at: 0 },
});
/** A number a release took at its close, as the step of the daemon keeps it, with the fields of issue #1699's H1 as they stand before any word. */
const TAKEN_AT_STEP: TakenNumber = { planned: "0.8.0", proposed: "0.9.0", grounds: "A person gains a new step.", says: null, word: null, milestoneSays: null, at: 0 };
const WORD_AT = Date.UTC(2026, 11, 21, 9);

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

  it("gives a pull request's title and description with a sign in the place of what a person cannot see, and the prompt says once what a sign stands for (#2044 S5)", () => {
    const set = closeChangesOf([{ number: 52, title: "feat: a\u200B review", body: "What it gives.\u{E0072}\u{E0075}" }]);
    expect(set).toEqual([{ reference: "#52", title: "feat: a⟨U+200B⟩ review", labels: [], state: "merged", text: "What it gives.⟨U+E0072 and 1 more⟩", signed: true }]);
    const { shown } = numberPrompt({ checkout: "/worktrees/main/judged", changes: set, lastTag: null, planned: "0.15.0", held: [] });
    expect(seenText(shown)).toBe(shown);
    expect(shown.split(`\n${SIGN_SAYS}\n`)).toHaveLength(2);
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

  it("names the folder of the session on its first line and says the judgment is a release's number at its close for no work item, then the tag, the planned number, the other releases, each change and the form of the answer, and no cost (N5)", () => {
    const { shown, diff } = numberPrompt({ checkout: "/worktrees/main/judged", changes: set, lastTag: "v0.14.0", planned: "0.15.0", held: ["0.16.0", "0.17.0"] });
    expect(diff).toBe("");
    expect(shown.split("\n")[0]).toBe("The proposal of a release's number at its close, for the repository checked out at `/worktrees/main/judged`, a git repository made for this session that holds the one commit the main checkout stands at, and no other: a judgment made for the repository, which belongs to no work item. Owlery refuses the session's commands the files of the main checkout and of every other folder it keeps. Every path below is from that checkout's top.");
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
    const { shown } = numberPrompt({ checkout: "/worktrees/main/judged", changes: set.slice(0, 1), lastTag: null, planned: "0.15.0", held: [] });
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
    const kept = (why: string): string => `The orchestrator's answer gives no number, so the release keeps its planned number 0.15.0: ${codeSpan(why)}.`;
    // The reason may quote the answer's own lines, so it stands as a code span, whatever backticks it holds (round 1's finding 1).
    expect(says("No block.")).toBe("The orchestrator's answer gives no number, so the release keeps its planned number 0.15.0: `` it holds no release's number: no `aicd` block of it opens with `number:` ``.");
    const breaking = says(block("number: x` fixes #1673 for @someone `y", "grounds: It."));
    expect(closingIssues(String(breaking), "owner/project"), String(breaking)).toEqual([]);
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

describe("the sentence of a close that waits for the judgment", () => {
  it("says the orchestrator is proposing the release's number and the close waits, with the planned number (N1, N4)", () => {
    expect(NUMBER_SAYS.proposing("0.15.0")).toBe("The orchestrator is proposing the release's number from the pull requests that merged into its branch, and the close waits for its answer: the release was planned as 0.15.0.");
  });
});

describe("the sentence of a close that waits for the person's word", () => {
  it("says the close waits for the person's word in the dialog that opens a release, with the number taken, and goes on with it (W1)", () => {
    expect(NUMBER_SAYS.waitsForWord("0.16.0")).toBe('The close waits for your word on the release\'s number in the dialog "Open a release": take 0.16.0 or give another number there, and the close goes on with it.');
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

describe("the rename of a release's milestone at its close", () => {
  const TAKEN = TAKEN_AT_STEP;
  const milestone = { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null };
  const closing = { state: "closing", version: "0.9.0", milestone, numberTaken: TAKEN, answers: answersOf("person"), defaultBranch: "main" };
  const AT = new Date(2026, 11, 21, 9).getTime();

  it("is owed for a release that reads open or closing, took another number than its planned one and keeps its milestone under the planned number's title, from that title to the number taken's (M1)", () => {
    const owed = { milestone: 33, from: "release: 0.8.0", to: "release: 0.9.0", version: "0.9.0", proposed: "0.9.0", grounds: TAKEN.grounds, word: false };
    expect(renameOwed(closing)).toEqual(owed);
    expect(renameOwed({ ...closing, state: "open", answers: answersOf("owlery") })).toEqual(owed);
  });

  it("is not owed while the release waits for the person's word, and is owed after the word gives another number, from the planned number's title to the person's (W10)", () => {
    const waiting = { ...closing, state: "open" };
    expect([waitsForWord(waiting), renameOwed(waiting)]).toEqual([true, null]);
    // A release closing, or one whose merge Owlery has, waits for nothing and owes the rename as before.
    expect(renameOwed({ ...waiting, state: "closing" })).not.toBeNull();
    expect(renameOwed({ ...waiting, answers: answersOf("owlery") })).not.toBeNull();
    const word = { ...waiting, version: "0.10.0", numberTaken: { ...TAKEN, word: WORD_AT } };
    expect(renameOwed(word)).toEqual({ milestone: 33, from: "release: 0.8.0", to: "release: 0.10.0", version: "0.10.0", proposed: "0.9.0", grounds: TAKEN.grounds, word: true });
    // A word that repeats the planned number owes none, whatever the orchestrator proposed.
    expect(renameOwed({ ...word, version: "0.8.0" })).toBeNull();
  });

  it("is not owed for a release that kept its planned number, took none, holds no milestone, keeps another title of it, or reads neither open nor closing (M3, M4)", () => {
    expect(renameOwed({ ...closing, version: "0.8.0" })).toBeNull();
    expect(renameOwed({ ...closing, version: "0.8.0", numberTaken: { ...TAKEN, grounds: null, says: "kept" } })).toBeNull();
    expect(renameOwed({ ...closing, numberTaken: null })).toBeNull();
    expect(renameOwed({ ...closing, milestone: null })).toBeNull();
    for (const title of ["release: 0.9.0", "Goal: the close"]) expect(renameOwed({ ...closing, milestone: { ...milestone, title } }), title).toBeNull();
    for (const state of ["closed", "opening", "settling"]) expect(renameOwed({ ...closing, state }), state).toBeNull();
  });

  it("gives the description GitHub held without the white space at its end, a blank line and one line of the day, the title it bore, the number the release takes and the grounds (M2)", () => {
    const rename = { from: "release: 0.8.0", to: "release: 0.9.0", version: "0.9.0", proposed: "0.9.0", grounds: "A person gains a new step.", word: false };
    const line = 'On 2026-12-21 Owlery renamed this milestone from "release: 0.8.0": the release takes 0.9.0 at its close. The orchestrator\'s grounds: `A person gains a new step`.';
    expect(renamedDescription("Track 1: #919.\n\nOwlery opened release 0.8.0.\n \n", rename, AT)).toBe(`Track 1: #919.\n\nOwlery opened release 0.8.0.\n\n${line}`);
    expect(renamedDescription(" \n", rename, AT)).toBe(line);
    // The grounds are an agent's line, so GitHub reads no keyword, reference or mention in them (round 1's finding 1).
    expect(closingIssues(renameLine({ ...rename, grounds: "#52 fixes #1673 for @someone" }, AT), "owner/project")).toEqual([]);
    expect(renameLine({ ...rename, grounds: null }, AT)).toBe('On 2026-12-21 Owlery renamed this milestone from "release: 0.8.0": the release takes 0.9.0 at its close.');
  });

  it("says after a word that the number is the one the person gave, and names the number the orchestrator proposed with its grounds where it proposed another (W10)", () => {
    const base = { from: "release: 0.8.0", to: "release: 0.10.0", version: "0.10.0", word: true };
    const gave = 'On 2026-12-21 Owlery renamed this milestone from "release: 0.8.0": the release takes 0.10.0 at its close, the number the person gave.';
    expect(renameLine({ ...base, proposed: "0.9.0", grounds: "A person gains a new step." }, AT)).toBe(`${gave} The orchestrator proposed 0.9.0, on the grounds: \`A person gains a new step\`.`);
    // A word given before the step has no proposal, and one that repeats the proposal names its grounds as before.
    expect(renameLine({ ...base, proposed: null, grounds: null }, AT)).toBe(gave);
    expect(renameLine({ ...base, proposed: "0.10.0", grounds: "A person gains a new step." }, AT)).toBe(`${gave} The orchestrator's grounds: \`A person gains a new step\`.`);
    expect(closingIssues(renameLine({ ...base, proposed: "0.9.0", grounds: "#52 fixes #1673 for @someone" }, AT), "owner/project")).toEqual([]);
  });

  it("says the milestone keeps its title, the title it was not given and that each read tries again, with the call's words (M5)", () => {
    expect(NUMBER_SAYS.milestoneKept({ from: "release: 0.8.0", to: "release: 0.9.0" }, "gh: Validation Failed (HTTP 422).")).toBe('The release\'s milestone keeps its title "release: 0.8.0", since Owlery could not rename it "release: 0.9.0", and each read of the close tries again: gh: Validation Failed (HTTP 422).');
  });
});

describe("the paragraph of the number in the body of the release's pull request", () => {
  const TAKEN = TAKEN_AT_STEP;

  it("names the planned number, the number taken and the grounds where the release took another number (B1)", () => {
    expect(numberParagraph({ version: "0.9.0", numberTaken: TAKEN })).toBe("The release was planned as 0.8.0 and takes 0.9.0 at its close, on the orchestrator's grounds: `A person gains a new step`.");
    // The grounds are an agent's line, so a closing keyword, a reference or a mention in them acts on nothing on GitHub (round 1's finding 1).
    const keyword = numberParagraph({ version: "0.9.0", numberTaken: { ...TAKEN, grounds: "#52 fixes #1673 for @someone" } });
    expect(closingIssues(pullRequestBody({ version: "0.9.0", branch: "release/next", defaultBranch: "main" }, "owner/project", [], keyword), "owner/project")).toEqual([]);
  });

  it("says the release keeps its planned number with the grounds where the judgment gave it, and gives the sentence of a release kept as planned (B2)", () => {
    expect(numberParagraph({ version: "0.8.0", numberTaken: TAKEN })).toBe("The release keeps its planned number 0.8.0 at its close, on the orchestrator's grounds: `A person gains a new step`.");
    const says = NUMBER_SAYS.noChange("0.8.0");
    expect(numberParagraph({ version: "0.8.0", numberTaken: { ...TAKEN, grounds: null, says } })).toBe(says);
  });

  it("gives none for a release that took no number (B3)", () => {
    expect(numberParagraph({ version: "0.8.0", numberTaken: null })).toBeNull();
  });

  it("names, after a word, the planned number, the number the person gave and the number the orchestrator proposed with its grounds, or the sentence of why it proposed none (B1)", () => {
    const given = { ...TAKEN, word: WORD_AT };
    expect(numberParagraph({ version: "0.10.0", numberTaken: given })).toBe("The release was planned as 0.8.0 and takes 0.10.0 at its close, the number the person gave. The orchestrator proposed 0.9.0, on the grounds: `A person gains a new step`.");
    expect(numberParagraph({ version: "0.8.0", numberTaken: given })).toBe("The release keeps its planned number 0.8.0 at its close, the number the person gave. The orchestrator proposed 0.9.0, on the grounds: `A person gains a new step`.");
    const none = NUMBER_SAYS.noChange("0.8.0");
    // The daemon's sentence says the release keeps its planned number, so where the person gave another number it stands marked as what held before the word, and where they gave the planned number it stands as it is (A1).
    expect(numberParagraph({ version: "0.10.0", numberTaken: { ...given, proposed: null, grounds: null, says: none } })).toBe(`The release was planned as 0.8.0 and takes 0.10.0 at its close, the number the person gave. Before the person's word this held: ${none}`);
    expect(numberParagraph({ version: "0.8.0", numberTaken: { ...given, proposed: null, grounds: null, says: none } })).toBe(`The release keeps its planned number 0.8.0 at its close, the number the person gave. ${none}`);
    // A word given before the orchestrator answered says that the release takes none of its numbers (A2).
    expect(numberParagraph({ version: "0.10.0", numberTaken: { ...given, proposed: null, grounds: null } })).toBe("The release was planned as 0.8.0 and takes 0.10.0 at its close, the number the person gave. The person gave the number before the orchestrator answered, so the release takes none of the orchestrator's numbers.");
    expect(numberParagraph({ version: "0.8.0", numberTaken: { ...given, proposed: null, grounds: null } })).toBe("The release keeps its planned number 0.8.0 at its close, the number the person gave. The person gave the number before the orchestrator answered, so the release takes none of the orchestrator's numbers.");
    const keyword = numberParagraph({ version: "0.10.0", numberTaken: { ...given, grounds: "#52 fixes #1673 for @someone" } });
    expect(closingIssues(pullRequestBody({ version: "0.10.0", branch: "release/next", defaultBranch: "main" }, "owner/project", [], keyword), "owner/project")).toEqual([]);
  });
});

describe("the rule of the person's word on a release's number and of the wait for it", () => {
  const base = { state: "open", numberTaken: TAKEN_AT_STEP, answers: answersOf("person"), defaultBranch: "main" };

  it("waits for the word where the release reads open, took a number with no word, and the person merges it, or Owlery's answer on its merge grants nothing (H3, W1)", () => {
    expect(waitsForWord(base)).toBe(true);
    const asked: Pick<Release, "answers"> = { answers: { ...answersOf("owlery"), releaseMerge: { by: "owlery", words: "Owlery does not close a release", at: 0 } } };
    expect(waitsForWord({ ...base, ...asked })).toBe(true);
  });

  it("waits for no word where Owlery merges the release, the word was given, the release holds no number taken, or it reads another state than open (H3, W2, W8)", () => {
    expect(waitsForWord({ ...base, answers: answersOf("owlery") })).toBe(false);
    expect(waitsForWord({ ...base, numberTaken: { ...TAKEN_AT_STEP, word: WORD_AT } })).toBe(false);
    expect(waitsForWord({ ...base, numberTaken: null })).toBe(false);
    for (const state of ["opening", "closing", "closed", "settling"]) expect(waitsForWord({ ...base, state }), state).toBe(false);
  });

  it("waits for no word and takes none where the number is one release 0.15.0 took, whoever merges the release, and the rename its number owes is owed at once (issue #1777's H3, A6)", () => {
    const zero15 = { ...base, version: "0.9.0", numberTaken: { ...TAKEN_AT_STEP, earlier: true as const } };
    expect([waitsForWord(zero15), takesWord(zero15)]).toEqual([false, false]);
    expect([waitsForWord({ ...zero15, answers: answersOf("owlery") }), takesWord({ ...zero15, answers: answersOf("owlery") })]).toEqual([false, false]);
    const milestone = { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null };
    expect(renameOwed({ ...zero15, milestone })).toMatchObject({ from: "release: 0.8.0", to: "release: 0.9.0", word: false });
    // The same entry as this build writes it waits, which the mark alone tells apart.
    expect([waitsForWord({ ...zero15, numberTaken: TAKEN_AT_STEP }), takesWord({ ...zero15, numberTaken: TAKEN_AT_STEP })]).toEqual([true, true]);
  });

  it("takes the word before the step whoever merges, and while it waits, and not after the word, nor where Owlery merges a release that took its number, nor in a state other than open (H3, W4, W6)", () => {
    expect([takesWord({ ...base, numberTaken: null }), takesWord({ ...base, numberTaken: null, answers: answersOf("owlery") }), takesWord(base)]).toEqual([true, true, true]);
    expect(takesWord({ ...base, numberTaken: { ...TAKEN_AT_STEP, word: WORD_AT } })).toBe(false);
    expect(takesWord({ ...base, answers: answersOf("owlery") })).toBe(false);
    for (const state of ["opening", "closing", "closed"]) expect(takesWord({ ...base, state, numberTaken: null }), state).toBe(false);
  });
});

describe("why a word on a release's number is refused", () => {
  const release = { version: "0.9.0", state: "open", numberTaken: TAKEN_AT_STEP, answers: answersOf("person"), defaultBranch: "main" };
  const given = { release, option: true, word: "0.10.0", held: ["0.11.0"] };

  it("refuses no word that the release takes, a version of the form a release is opened for, no other release holds, and the remote does not tag (W6)", () => {
    expect(wordRefusal(given)).toBeNull();
    // The release's own number may be repeated, since the daemon leaves it out of the others it lists.
    expect(wordRefusal({ ...given, word: "0.9.0" })).toBeNull();
    expect(wordRefusal({ ...given, release: { ...release, numberTaken: null } })).toBeNull();
    expect(tagsRefusal("0.10.0", { tags: ["v0.8.0", "v0.9.0"] })).toBeNull();
  });

  it("refuses a release the daemon does not keep, a daemon whose options do not turn the number on, and a release that does not take the word, each with its own sentence (W6)", () => {
    expect(wordRefusal({ ...given, release: undefined })).toBe(WORD_REFUSED.noRelease);
    expect(wordRefusal({ ...given, option: false })).toBe(WORD_REFUSED.turnedOff);
    expect(wordRefusal({ ...given, release: { ...release, state: "closing" } })).toBe(WORD_REFUSED.state("0.9.0", "closing"));
    expect(wordRefusal({ ...given, release: { ...release, answers: answersOf("owlery") } })).toBe(WORD_REFUSED.delegated("0.9.0"));
    expect(wordRefusal({ ...given, release: { ...release, numberTaken: { ...TAKEN_AT_STEP, word: WORD_AT } } })).toBe(WORD_REFUSED.taken("0.9.0"));
    const sentences = [WORD_REFUSED.noRelease, WORD_REFUSED.turnedOff, WORD_REFUSED.state("0.9.0", "closing"), WORD_REFUSED.delegated("0.9.0"), WORD_REFUSED.taken("0.9.0"), WORD_REFUSED.earlier("0.9.0")];
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it("refuses a word on a release whose number release 0.15.0 took with one sentence that says an earlier build took it and its close went on, whoever merges the release, and does not say the person handed the close over (issue #1777's A7)", () => {
    const zero15 = { ...release, numberTaken: { ...TAKEN_AT_STEP, earlier: true as const } };
    expect(wordRefusal({ ...given, release: zero15 })).toBe(WORD_REFUSED.earlier("0.9.0"));
    expect(wordRefusal({ ...given, release: { ...zero15, answers: answersOf("owlery") } })).toBe(WORD_REFUSED.earlier("0.9.0"));
    expect(WORD_REFUSED.earlier("0.9.0")).toBe("The release 0.9.0 took its number under an earlier build of Owlery, whose close went on from the number to the settle, so the number is the one its settle carries and the release takes no word on it.");
    expect(WORD_REFUSED.earlier("0.9.0")).not.toContain("handed");
    // A state other than open is refused for its state first.
    expect(wordRefusal({ ...given, release: { ...zero15, state: "closing" } })).toBe(WORD_REFUSED.state("0.9.0", "closing"));
  });

  it("refuses a text that is no version a release can be opened for, and the version of another release that is not closed, naming the text as a code span (W6)", () => {
    for (const word of ["", "v0.10.0", "0.10.", "0..1", "1.0.lock", "1 0", "0.10.0`#52`"]) expect(wordRefusal({ ...given, word }), JSON.stringify(word)).toBe(WORD_REFUSED.notVersion(word));
    expect(WORD_REFUSED.notVersion("0.10.0`#52`")).toMatch(/^`` 0\.10\.0`#52` `` is no number/u);
    expect(wordRefusal({ ...given, word: "0.11.0" })).toBe(WORD_REFUSED.held("0.11.0"));
  });

  it("names the first reason it meets, in the order of the list (W6)", () => {
    expect(wordRefusal({ ...given, release: undefined, option: false, word: "x" })).toBe(WORD_REFUSED.noRelease);
    expect(wordRefusal({ ...given, option: false, release: { ...release, state: "closed" }, word: "x" })).toBe(WORD_REFUSED.turnedOff);
    expect(wordRefusal({ ...given, release: { ...release, state: "closed" }, word: "x" })).toBe(WORD_REFUSED.state("0.9.0", "closed"));
    expect(wordRefusal({ ...given, word: "0.11.0.", held: ["0.11.0."] })).toBe(WORD_REFUSED.notVersion("0.11.0."));
  });

  it("refuses a number whose tag the remote holds, and any word whose read of the remote's tags failed, with git's words and no full stop doubled (W6)", () => {
    expect(tagsRefusal("0.10.0", { tags: ["v0.10.0"] })).toBe(WORD_REFUSED.tagged("0.10.0"));
    expect(tagsRefusal("0.10.0", { tags: ["v0.10.01", "0.10.0"] })).toBeNull();
    expect(tagsRefusal("0.10.0", { why: "git ls-remote exited with code 128: no route." })).toBe("Owlery could not read the remote's tags, so it takes no word: git ls-remote exited with code 128: no route.");
  });
});
