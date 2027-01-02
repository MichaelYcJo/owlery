// layer: logic
// The decisions of a release's proposal (`src/daemon/release-proposal.ts`,
// issue #1237): whether an ask is taken (A1), the set of changes the
// judgment is given (A2), its prompt (A3), and the reading of its answer
// (A4, A5, A11), the last release's tag among a remote's refs (A11), and the
// sentence of each proposal the daemon makes none of (A10, A12, A13), each on
// values the case gives. The kinds of block the answer
// holds are read in `record-blocks-text.test.ts`, and the orchestrator's form
// of them in `role-bundle-texts.test.ts`.
import { describe, expect, it } from "vitest";
import { SIGN_SAYS, seenText } from "../src/shared/unseen-text";
import { type IssueGiven, BODY_BYTES, PROPOSAL_ISSUES, PROPOSAL_SAYS, askRefused, bodyGiven, changesOf, changesShown, lastTagOf, numberOf, proposalOf, proposalPrompt, sessionEndSays, tracksOf } from "../src/daemon/release-proposal";

const F = "```";
const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F].join("\n");
const release = (version: string, moves = "#41"): string => block(`number: ${version}`, "grounds: A new capability.", `moves: ${moves}`);
const track = (number: number, reference: string): string => block(`track: ${String(number)}`, `issue: ${reference}`, `grounds: Why ${reference}.`);
const changes = ["#41", "#42", "#43"].map((reference) => ({ reference }));
const given = { changes, lastTag: "v0.14.0", held: [] as string[] };
/** An answer that reads: prose and another kind of block around a number and the three tracks, track 2's block first. */
const ANSWER = ["The release adds a review.", "", release("0.15.0"), "", track(2, "#42"), "", track(1, "#41"), "", block("converging: yes", "grounds: Not this judgment's."), "", track(1, "#43"), ""].join("\n");

describe("the ask of a release's proposal", () => {
  it("takes a list of distinct whole numbers from 1, of one to the bound of issues", () => {
    expect(askRefused([1])).toBeNull();
    expect(askRefused(Array.from({ length: PROPOSAL_ISSUES }, (_, at) => at + 1))).toBeNull();
  });

  it("refuses with one sentence an ask whose issues are no list, none, more than the bound, a value that is no whole number from 1, or a number twice", () => {
    for (const none of [null, "12", 12, { 0: 12 }]) expect(askRefused(none), JSON.stringify(none)).toBe("The ask names no list of issues, so Owlery proposes nothing.");
    expect(askRefused([])).toBe("The ask names no issue: pick one or more for the proposal.");
    expect(askRefused(Array.from({ length: PROPOSAL_ISSUES + 1 }, (_, at) => at + 1))).toBe("The ask names 41 issues, and one proposal takes 40 at most.");
    for (const [value, said] of [
      [0, "0"],
      [-3, "-3"],
      [1.5, "1.5"],
      [2 ** 53, "9007199254740992"],
      ["7", '"7"'],
      [null, "null"],
    ] as const)
      expect(askRefused([4, value]), said).toBe(`The ask names ${said}, which is no issue's number: a number is a whole number from 1.`);
    expect(askRefused([4, 9, 4])).toBe("The ask names #4 twice: pick each issue once.");
  });
});

describe("the set of changes of an opening", () => {
  const issue = { number: 41, title: "Review a milestone", labels: ["feature", "daemon"], state: "open" as const, body: "Line one.\nLine two." };

  it("holds one change for each issue in the ask's order, with its reference, title, labels, state and body, and nothing of its comments", () => {
    const picked = { ...issue, author: "someone", createdAt: "", comments: [{ author: null, association: "NONE", createdAt: "", body: "A comment's text.", hidden: false }] };
    const set = changesOf([{ ...issue, number: 43, state: "closed", body: "", labels: [] }, picked]);
    expect(set).toEqual([
      { reference: "#43", title: "Review a milestone", labels: [], state: "closed", text: "" },
      { reference: "#41", title: "Review a milestone", labels: ["feature", "daemon"], state: "open", text: "Line one.\nLine two." },
    ]);
    expect(JSON.stringify(set)).not.toContain("A comment's text.");
    const long = `${"a".repeat(BODY_BYTES)}\nThe rest.`;
    expect(changesOf([{ ...issue, body: long }])[0]?.text).toBe(bodyGiven(long));
    expect(bodyGiven(long)).not.toBe(long);
  });

  it("gives a body of the bound or fewer bytes whole, and cuts a longer one at the last line end inside the bound, with a sentence that says so", () => {
    const whole = "a".repeat(BODY_BYTES - 1) + "\n";
    expect(bodyGiven(whole)).toBe(whole);
    // The last line end inside the bound is the `\r\n` after the b's, and the `c`s pass the bound.
    const lines = `${"a".repeat(1000)}\n${"b".repeat(1000)}\r\n${"c".repeat(3000)}`;
    expect(bodyGiven(lines)).toBe(`${"a".repeat(1000)}\n${"b".repeat(1000)}\n\n(Owlery cut this text at the last line end inside its first 4000 bytes: the issue's body holds 5002 bytes.)`);
  });

  it("cuts a longer body with no line end inside the bound at its last whole character inside it", () => {
    const korean = "가".repeat(1400);
    const got = bodyGiven(korean);
    expect(got).toBe(`${"가".repeat(1333)}\n\n(Owlery cut this text at the last whole character inside its first 4000 bytes: the issue's body holds 4200 bytes.)`);
  });
});

describe("an issue whose text holds characters a person cannot see (#2044 S5)", () => {
  const issue = { number: 41, title: "Review\u200B a milestone", labels: ["feature", "da\u{E0072}\u{E0075}emon"], state: "open" as const, body: "Line one.\u202E\r\nLine two." };

  it("is given with a sign in the place of each run of them, in its title, a label and its body, and the prompt says once what a sign stands for", () => {
    const [change] = changesOf([issue]);
    expect(change).toEqual({ reference: "#41", title: "Review⟨U+200B⟩ a milestone", labels: ["feature", "da⟨U+E0072 and 1 more⟩emon"], state: "open", text: "Line one.⟨U+202E⟩\nLine two.", signed: true });
    const plain = { ...issue, title: "Review", labels: ["feature"], body: "`⟨U+200B⟩` stands there." };
    const prompt = (issues: IssueGiven[]) => proposalPrompt({ checkout: "/repo", changes: changesOf(issues), lastTag: null, held: [], costs: [] }).shown;
    const shown = prompt([plain, issue]);
    expect(seenText(shown)).toBe(shown);
    expect(shown.split(`\n${SIGN_SAYS}\n`)).toHaveLength(2);
    // The title, a label and the body alone has the prompt say it, and a text that spells a sign itself does not.
    for (const more of [{ title: issue.title }, { labels: issue.labels }, { body: issue.body }]) expect(prompt([{ ...plain, ...more }]), JSON.stringify(more)).toContain(SIGN_SAYS);
    expect(prompt([plain])).not.toContain(SIGN_SAYS);
  });

  it("has its body cut with its signs counted, a sign and a joined emoji's joiner left out where the cut parts them, and says nothing of a sign the cut left out", () => {
    // Without its signs the body holds fewer bytes than the bound.
    const signs = `${"a\u200B".repeat(400)}\n`;
    expect(Buffer.byteLength(signs, "utf8")).toBeLessThan(BODY_BYTES);
    expect(bodyGiven(signs)).toBe(`${"a⟨U+200B⟩".repeat(307)}a\n\n(Owlery cut this text at the last whole character inside its first 4000 bytes: the issue's body holds 5201 bytes.)`);
    const joined = `${"a".repeat(BODY_BYTES - 7)}\u{1F468}\u200D\u{1F469}`;
    expect(bodyGiven(joined)).toMatch(new RegExp(`^a{${String(BODY_BYTES - 7)}}\\u{1F468}\\n\\n\\(Owlery cut`, "u"));
    const past = { ...issue, title: "Review", labels: [], body: `${"a".repeat(BODY_BYTES)}\nb\u200B` };
    expect(changesOf([past])[0]?.signed).toBeUndefined();
  });
});

describe("the prompt of a release's proposal", () => {
  const set = changesOf([
    { number: 41, title: "Review a milestone", labels: ["feature"], state: "open", body: "The text of #41." },
    { number: 42, title: "Cut the export", labels: [], state: "closed", body: "" },
  ]);

  it("names the folder of the session on its first line and says the judgment is a release's proposal for no work item, then the tag, the held releases, the costs, each change and the form of the answer", () => {
    const { shown, diff } = proposalPrompt({ checkout: "/worktrees/main/judged", changes: set, lastTag: "v0.14.0", held: ["0.15.0", "0.16.0"], costs: ["feat/x: 1 review round; rounds, fix passes and judgments $1.00; broad gate and inspection $0.50"] });
    expect(diff).toBe("");
    const [first] = shown.split("\n");
    expect(first).toBe("The proposal of a release of the repository checked out at `/worktrees/main/judged`, a git repository made for this session that holds the one commit the main checkout stands at, and no other: a judgment made for the repository, which belongs to no work item. Owlery refuses the session's commands the files of the main checkout and of every other folder it keeps. Every path below is from that checkout's top.");
    for (const said of [
      "- The last release's tag on the remote: `v0.14.0`.",
      "- The releases Owlery holds for the repository that are not closed: `0.15.0` and `0.16.0`. A proposal of one of these numbers does not read.",
      "What the repository's earlier work items cost, by Owlery's ledger, the most recent first:\n- feat/x: 1 review round;",
      "The release takes on 2 changes, in the order the person picked them:",
      "### #41, change 1 of 2\n\n- Title: Review a milestone\n- State: open\n- Labels: `feature`\n\nIts text:\n\nThe text of #41.\n",
      "### #42, change 2 of 2\n\n- Title: Cut the export\n- State: closed\n- Labels: none\n\nIts text is empty.\n",
      "```aicd\nnumber: <the version the release is planned to take>\ngrounds: <why that number, on one line>\nmoves: <the reference of the change whose pull request moves the version, as `#12`>\n```",
      "```aicd\ntrack: <the number of the track the change runs in, a whole number from 1>\nissue: <the change's reference, as `#12`>\ngrounds: <why it runs in that track and at that place, on one line>\n```",
      "Owlery reads the blocks and gives the proposal to the window that asked, and writes none of it. Write no file and run no command",
    ])
      expect(shown, said).toContain(said);
    expect(shown.indexOf("### #41")).toBeLessThan(shown.indexOf("### #42"));
  });

  it("says in place of each absent input that no release was tagged, that Owlery holds no other release, and that the ledger holds no earlier work item", () => {
    const { shown } = proposalPrompt({ checkout: "/worktrees/main/judged", changes: set.slice(0, 1), lastTag: null, held: [], costs: [] });
    for (const said of [
      "- The last release's tag: none. No tag of the remote reads as a release's version, so no release was tagged.",
      "- The releases Owlery holds for the repository that are not closed: none. Owlery holds no other release of it.",
      "Owlery's ledger holds no earlier work item of this repository, so no cost of one is given.",
      "The release takes on one change, in the order the person picked them:",
    ])
      expect(shown, said).toContain(said);
  });

  it("shows a set of changes that are no issues as it shows an opening's", () => {
    expect(changesShown([{ reference: "abc1234", title: "A commit", labels: [], state: "merged", text: "What it did." }]).join("\n")).toBe("### abc1234, change 1 of 1\n\n- Title: A commit\n- State: merged\n- Labels: none\n\nIts text:\n\nWhat it did.\n");
  });
});

describe("the reading of a proposal's answer", () => {
  it("reads the number, its grounds, the tracks in the order of their numbers with each track's issues in the order of their blocks, and the issue that moves the version, among prose and other blocks", () => {
    expect(proposalOf(ANSWER, given)).toEqual({
      proposal: {
        version: "0.15.0",
        versionGrounds: "A new capability.",
        tracks: [{ issues: [{ number: 41, grounds: "Why #41." }, { number: 43, grounds: "Why #43." }] }, { issues: [{ number: 42, grounds: "Why #42." }] }],
        versionMove: 41,
      },
    });
  });

  it("holds the version to no tag where the remote holds none, and to the opening's version alone (A11)", () => {
    const answer = ANSWER.replace("number: 0.15.0", "number: 1.0-beta");
    expect(proposalOf(answer, { ...given, lastTag: null })).toMatchObject({ proposal: { version: "1.0-beta" } });
  });

  it("reads the number of a set whose references are no issues' (H1)", () => {
    expect(numberOf(release("2.4.1", "abc1234"), { references: ["abc1234"], lastTag: "2.4.0", held: [] })).toEqual({ read: { version: "2.4.1", grounds: "A new capability.", moves: "abc1234" } });
    expect(tracksOf(track(1, "abc1234"), ["abc1234"])).toEqual({ read: [[{ reference: "abc1234", grounds: "Why abc1234." }]] });
  });

  it("gives one sentence and no proposal for each answer that does not read, naming the first defect it met (A5)", () => {
    const tracks = [track(1, "#41"), track(1, "#42"), track(2, "#43")].join("\n");
    const says = (answer: string, held: readonly string[] = [], lastTag: string | null = "v0.14.0"): unknown => proposalOf(answer, { changes, lastTag, held });
    const no = (why: string): { says: string } => ({ says: `The orchestrator's answer gives no proposal: ${why}.` });
    expect(says(tracks)).toEqual(no("it holds no release's number: no `aicd` block of it opens with `number:`"));
    expect(says([release("0.15.0"), release("0.16.0"), tracks].join("\n"))).toEqual(no("it holds 2 blocks that open with `number:`, and a proposal names one number"));
    expect(says([block("number: 0.15.0", "grounds: It."), tracks].join("\n"))).toEqual(no("the reader refuses line 1 of its release's block: the release block holds no `moves:` line, and it holds one"));
    expect(says([release("0.15.0"), block("track: 1", "issue: #41", "", "grounds: It."), tracks].join("\n"))).toEqual(no("the reader refuses line 9 of its order: a blank line inside an `aicd` block: its lines are fields, one after another, and the block is not read past it"));
    expect(says([release("v0.15.0"), tracks].join("\n"))).toEqual(
      no("it proposes `v0.15.0`, which no release takes: a release's version starts with a digit, holds only ASCII letters, digits, `.` and `-`, holds no `..`, and ends with neither `.`, `-` nor `.lock`"),
    );
    for (const version of ["0.15", "0.15.0-rc.1"]) expect(says([release(version), tracks].join("\n")), version).toEqual(no(`it proposes \`${version}\`, which is no version of three whole numbers to stand above the last release's tag \`v0.14.0\``));
    for (const version of ["0.14.0", "0.13.9"]) expect(says([release(version), tracks].join("\n")), version).toEqual(no(`it proposes \`${version}\`, which does not stand above the last release's tag \`v0.14.0\``));
    expect(says([release("0.15.0"), tracks].join("\n"), ["0.16.0", "0.15.0"])).toEqual(no("it proposes `0.15.0`, the version of a release Owlery holds that is not closed"));
    expect(says([release("0.15.0", "#99"), tracks].join("\n"))).toEqual(no("its `moves:` line names `#99`, which is no change it was given"));
    expect(says([release("0.15.0"), tracks, track(3, "#99")].join("\n"))).toEqual(no("a `track:` block names `#99`, which is no change it was given"));
    expect(says([release("0.15.0"), tracks, track(3, "#41")].join("\n"))).toEqual(no("two `track:` blocks name `#41`, and each change runs in one track"));
    expect(says([release("0.15.0"), track(1, "#41"), track(2, "#43")].join("\n"))).toEqual(no("no `track:` block names `#42`, and each change it was given runs in one track"));
  });
});

describe("the last release's tag of a remote", () => {
  it("is the tag that reads as the highest version of three whole numbers, named as the remote names it, an annotated tag's peeled line read as its tag (H1)", () => {
    const refs = ["a1\trefs/tags/v0.9.0", "b2\trefs/tags/0.10.0", "c3\trefs/tags/v0.10.0", "d4\trefs/tags/v0.10.0^{}", "e5\trefs/tags/v0.11.0-rc.1", "f6\trefs/tags/v0.9.10^{}", "g7\trefs/heads/v0.12.0", ""].join("\n");
    expect(lastTagOf(refs)).toBe("0.10.0");
    expect(lastTagOf(["f6\trefs/tags/v0.9.10^{}", "a1\trefs/tags/v0.9.2"].join("\n"))).toBe("v0.9.10");
  });

  it("is none where no tag reads as such a version, or the remote holds no tag (A11)", () => {
    expect(lastTagOf(["a1\trefs/tags/nightly", "b2\trefs/tags/v1.0", "c3\trefs/heads/v1.0.0"].join("\n"))).toBeNull();
    expect(lastTagOf("")).toBeNull();
  });
});

describe("the sentences of a proposal the daemon makes none of", () => {
  it("names the folder, the remotes, the issue and the remote it stopped at, each as one sentence with the clause it was given (A10)", () => {
    expect(PROPOSAL_SAYS.failed("no gh stands on the PATH of the login shell, so Owlery cannot propose the release.")).toBe("Owlery proposes nothing: no gh stands on the PATH of the login shell, so Owlery cannot propose the release.");
    expect(PROPOSAL_SAYS.noRepository("/work/project")).toBe("Owlery keeps no repository at /work/project, so it proposes nothing: add the repository first.");
    expect(PROPOSAL_SAYS.noRemote).toBe("The repository has no remote, so Owlery reads no release's tag and proposes nothing: add the remote on GitHub to the clone first.");
    expect(PROPOSAL_SAYS.noOrigin(["fork", "upstream"])).toBe("The repository has the remotes fork, upstream, and none of them is named origin, so Owlery cannot tell which one's tags name the last release, and proposes nothing.");
    expect(PROPOSAL_SAYS.issueUnread(9, "gh issue view exited with code 1: no such issue")).toBe("Owlery could not read issue #9, so it proposes nothing: gh issue view exited with code 1: no such issue.");
    expect(PROPOSAL_SAYS.tagsUnread("origin", "git ls-remote exited with code 128.")).toBe("Owlery could not read the tags of the remote origin, so it proposes nothing: git ls-remote exited with code 128.");
  });

  it("says an ask that a newer ask, its withdrawal or the repository's removal ended, and a withdrawal of no ask that runs (A12, A13)", () => {
    expect(PROPOSAL_SAYS.replaced).toBe("A newer ask for a proposal of this repository took this ask's place, so Owlery proposes nothing for it.");
    expect(PROPOSAL_SAYS.withdrawn).toBe("The ask was withdrawn, so Owlery proposes nothing for it.");
    expect(PROPOSAL_SAYS.removed).toBe("The repository was removed from Owlery, so it proposes nothing.");
    expect(PROPOSAL_SAYS.noSuchAsk(4)).toBe("No ask 4 of this window for a proposal runs, so nothing was withdrawn.");
  });

  it("says a session that stopped at its limit with what its error names, one stopped at a request, one that never started and one that failed (A10)", () => {
    expect(sessionEndSays({ error: "the session reached its stage's budget of 25 tokens, having spent 30 tokens", stopped: "limit" }, true)).toBe("The orchestrator's session stopped at its limit, so Owlery proposes nothing: the session reached its stage's budget of 25 tokens, having spent 30 tokens.");
    expect(sessionEndSays({ error: "the session reached its time limit and was stopped", stopped: "limit" }, true)).toBe("The orchestrator's session stopped at its limit, so Owlery proposes nothing: the session reached its time limit and was stopped.");
    expect(sessionEndSays({ error: "the session was stopped at a request before it finished", stopped: "request" }, true)).toBe("The orchestrator's session was stopped before it answered, so Owlery proposes nothing.");
    expect(sessionEndSays({ error: "the fake adapter was told not to start", stopped: null }, false)).toBe("The orchestrator's session did not start, so Owlery proposes nothing: the fake adapter was told not to start.");
    expect(sessionEndSays({ error: "the session exited with code 1 and gave no result.", stopped: null }, true)).toBe("The orchestrator's session failed, so Owlery proposes nothing: the session exited with code 1 and gave no result.");
    expect(sessionEndSays({ error: null, stopped: null }, true)).toBe("The orchestrator's session failed, so Owlery proposes nothing: it gave no reason.");
  });
});
