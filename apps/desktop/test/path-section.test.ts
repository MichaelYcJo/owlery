// layer: logic
// The section of a pull request's body that draws the work item's path
// (`src/daemon/path-section.ts`, #724's `frame/design.md` H4): the drawing of
// the two work items of `fixtures/work-path/`, its links back, its groups and
// its limits, and what becomes of a text of a person's or a model's own in it.
import { describe, expect, it } from "vitest";
import { issuesClosed } from "../src/daemon/closing-issues";
import { PATH_CLOSE, PATH_OPEN, drawnText, pathSection, withPathBelow } from "../src/daemon/path-section";
import { quietMessage } from "../src/daemon/quiet-text";
import type { PathReturn, PathStep, WorkPath } from "../src/shared/protocol-path";
import { LONG_WORK, SHORT_WORK, fixesStep, heldPath, reviewStep, testsStep } from "./path-records";

const record = "x.md";
const ROUTE: PathStep = { kind: "route", record, label: "Whole Owl Chain" };
const plan = (phases: number): PathStep => ({ kind: "plan", record, phases });
const phase = (number: number): PathStep => ({ kind: "phase", record, number, says: null });
const question = (asks: string, answer: string | null, fallback: string | null = null): PathStep => ({ kind: "question", record, asks, answer, fallback, others: [] });
const inspection = (outcome: "cleared" | "withheld"): PathStep => ({ kind: "inspection", record, outcome, says: null, commit: "1" });
const review = (number: number, returns: PathReturn[] = []): PathStep => reviewStep(number, { problems: ["a problem"], returns });
const path = (steps: PathStep[], more: Partial<WorkPath> = {}): WorkPath => ({ head: "", steps, earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0, ...more });
/** The lines of the drawing, without its first and the blanks each opens with. */
const drawn = (given: WorkPath): string[] => {
  const lines = (pathSection(given) ?? "").split("\n");
  return lines.slice(lines.indexOf("```mermaid") + 2, lines.indexOf("```")).map((line) => line.slice(2));
};

describe("the section of the path", () => {
  it("folds one flowchart between its two marker lines, a step to a line, in the words of the window, under a summary that counts phases, reviews and problems and says how the last inspection ended (#724, S15)", () => {
    expect(pathSection(heldPath(SHORT_WORK))).toBe(
      [
        PATH_OPEN,
        "<details>",
        "<summary>The path of this work: 1 phase, 2 reviews, 4 problems found, inspection cleared</summary>",
        "",
        "```mermaid",
        "flowchart TD",
        '  s1["Route: Whole Owl Chain"]',
        '  s1 --> s2["Plan: 1 phase"]',
        '  s2 --> s3["Phase 1"]',
        '  s3 --> s4["Review 1: 4 problems"]',
        '  s4 --> s5["Fixes: 4 fixed"]',
        '  s5 --> s6["Review 2: no problem"]',
        '  s6 --> s7["Tests: passed on a rerun"]',
        '  s7 --> s8(["Inspection: cleared"])',
        "```",
        "",
        "</details>",
        PATH_CLOSE,
      ].join("\n"),
    );
  });

  it("draws a long work whole, with what a merged part held in one node, and each problem that goes back to an earlier review as a dotted line with its words, and sums up the newest inspection", () => {
    expect(pathSection(heldPath(LONG_WORK))).toContain("<summary>The path of this work: 4 phases, 12 reviews, 23 problems found, inspection withheld</summary>");
    const lines = drawn(heldPath(LONG_WORK));
    expect(lines[2]).toBe('s2 --> s3[["Earlier part: merged<br>· Phase 1<br>· Phase 2<br>· Review 1: 4 problems<br>· Review 2: 2 problems<br>· Review 3: 3 problems<br>· Review 4: no problem<br>· Review 5: no problem<br>· Tests: passed on a rerun<br>· Tests: passed<br>· Inspection: cleared"]]');
    expect(lines.slice(3, 10)).toEqual(['s3 --> s4["Phase 3"]', 's4 --> s5["Phase 4"]', 's5 --> s6["Review 6: 6 problems"]', 's6 --> s7["Fixes: 6 fixed"]', 's7 --> s8["Review 7: 1 problem"]', 's8 --> s9["Fixes: 1 fixed, came back"]', 's9 --> s10["Review 8: 1 problem"]']);
    expect(lines.slice(20)).toEqual(['s6 -.->|"same place"| s3', 's8 -.->|"from its fixes"| s6', 's10 -.->|"came back"| s8', 's18 -.->|"same place"| s16', 's18 -.->|"changed since"| s13', 's20 -.->|"from its fixes"| s18']);
  });

  it("draws one line back for a pair of steps with all its links say, none for a link inside one node, no words for a link this build does not know, and the way from a change of the plan to the plan", () => {
    const link = (problem: number, how: string, round: number): PathReturn => ({ problem, how, round, number: 1 }) as PathReturn;
    const steps = [plan(1), review(1), review(2, [link(1, "again", 1), link(1, "same-place", 1), link(2, "by-fix", 1)]), { kind: "plan-changed", record, round: 2 } as PathStep, review(3, [link(1, "later", 2), link(2, "again", 7)])];
    expect(drawn(path(steps)).slice(5)).toEqual(['s3 -.->|"came back, from its fixes"| s2', "s4 -.-> s1", "s5 -.-> s3"]);
    expect(drawn(path([phase(2)], { earlier: [review(1), review(2, [link(1, "again", 1)])] })).filter((line) => line.includes("-.->"))).toEqual([]);
  });

  it("puts an answer on the line that leaves its question, and in the question's node where no line leaves it, and says that a question has no answer", () => {
    expect(drawn(path([question("Show it?", "On hover"), question("Keep it?", null), question("Ship it?", "Yes")]))).toEqual(['s1{{"Show it?"}}', 's1 -->|"On hover"| s2{{"Keep it? (no answer)"}}', 's2 --> s3{{"Ship it? (Yes)"}}']);
    const cut = drawn(path([question("why ".repeat(40), "because ".repeat(40)), phase(1)]));
    expect(cut).toEqual([`s1{{"${"why ".repeat(20).trim()}…"}}`, `s1 -->|"${"because ".repeat(5).trim()}…"| s2["Phase 1"]`]);
  });

  it("names the default at a question nobody answered, cut as an answer is, wherever its node stands, and none at one that was answered", () => {
    const unanswered = question("Keep it?", null, "Keep it");
    expect(drawn(path([unanswered, question("Ship it?", "Yes", "No")], { unplaced: [unanswered] }))).toEqual(['s1{{"Keep it? (no answer, default “Keep it”)"}}', 's1 --> s2{{"Ship it? (Yes)"}}', 's2 ~~~ s3[["Order unknown: 1 step, 1 question with no answer<br>· Keep it? (no answer, default “Keep it”)"]]']);
    expect(drawn(path([question("Why?", null, "because ".repeat(40))]))).toEqual([`s1{{"Why? (no answer, default “${"because ".repeat(5).trim()}…”)"}}`]);
  });

  it("counts in the note of each group the runs that failed, and the questions nobody answered as ones with no answer, and never as open, which a reader takes for work that waits", () => {
    const [unanswered, failed] = [question("Keep it?", null), testsStep({ outcome: "failed" })];
    expect(drawn(path([phase(3)], { earlier: [phase(1), unanswered, failed], unplaced: [unanswered, unanswered] }))).toEqual([
      's1[["Earlier part: merged, 1 question with no answer, 1 run failed<br>· Phase 1<br>· Keep it? (no answer)<br>· Tests: failed"]]',
      's1 --> s2["Phase 3"]',
      's2 ~~~ s3[["Order unknown: 2 steps, 2 questions with no answer<br>· Keep it? (no answer)<br>· Keep it? (no answer)"]]',
    ]);
    const ended = Array.from({ length: 7 }, (_, at) => [phase(at + 9), review(at + 1), inspection("withheld")]).flat();
    const older = [plan(15), unanswered, ...Array.from({ length: 8 }, (_, at) => phase(at + 1)), inspection("withheld"), failed, unanswered];
    // Past 60 steps, in the short form: a group of phases, one that takes its words from its last step, and the oldest steps.
    expect(drawn(path([...older, ...Array.from({ length: 50 }, (_, at) => review(at + 1))])).slice(1, 4)).toEqual(['s1 --> s2[["Phases 1–8: 1 question with no answer"]]', 's2 --> s3(["Inspection: withheld"])', 's3 --> s4[["Reviews 1–44: 44 problems, 1 question with no answer, 1 run failed"]]']);
    expect(drawn(path([...older, { kind: "plan-changed", record, round: 1 }, ...Array.from({ length: 50 }, (_, at) => review(at + 1))]))[3]).toBe('s3 --> s4[["Keep it?: 1 question with no answer, 1 run failed"]]');
    expect(drawn(path([...older, ...ended], { earlier: Array.from({ length: 40 }, (_, at) => phase(at + 1)) })).find((line) => line.includes("Earlier steps"))).toMatch(/Earlier steps: [0-9]+ steps, 2 questions with no answer, 1 run failed"/u);
  });

  it("draws a run whose record names ignored files that changed, or stages nobody checked them around, as the window's short words have it: passed", () => {
    expect(drawn(path([testsStep({ ignoredChanged: true, ignoredUnread: true })]))).toEqual(['s1["Tests: passed"]']);
  });

  it("gives the steps of no known order no line, and says no last inspection where the order of one is not known", () => {
    const given = path([question("Ship it?", "Yes")], { earlier: [inspection("cleared")], unplaced: [phase(1), inspection("withheld")] });
    expect(drawn(given)).toEqual(['s1{{"Ship it?"}}', 's1 -->|"Yes"| s2[["Earlier part: merged<br>· Inspection: cleared"]]', 's2 ~~~ s3[["Order unknown: 2 steps<br>· Phase 1<br>· Inspection: withheld"]]']);
    expect(pathSection(given)).toContain("<summary>The path of this work: 1 phase</summary>");
  });

  it("leads from the older reviews of the branch to the part that merged, with each line back out of it, and sums up the last inspection the drawing shows", () => {
    const link: PathReturn = { problem: 1, how: "again", round: 1, number: 1 };
    const given = path([plan(2), review(1), inspection("withheld"), review(2), phase(2)], { earlier: [review(3, [link]), inspection("cleared")] });
    expect(drawn(given).slice(3)).toEqual(['s3 --> s4["Review 2: 1 problem"]', 's4 --> s5[["Earlier part: merged<br>· Review 3: 1 problem<br>· Inspection: cleared"]]', 's5 --> s6["Phase 2"]', 's5 -.->|"came back"| s2']);
    expect(pathSection(given)).toContain("3 problems found, inspection cleared</summary>");
  });

  it("says under the drawing how many records gave no step, and names none", () => {
    expect(pathSection(path([phase(1)], { unread: ["trail/rounds/@name.md"] }))).toContain('\n```\n\nOwlery could not read 1 record of this work whole.\n\n</details>\n');
    expect(pathSection(path([phase(1)], { unread: ["trail/rounds/@name.md"] }))).not.toContain("name.md");
  });

  it("is none where the head holds no records or no step", () => {
    expect([pathSection(null), pathSection(path([]))]).toEqual([null, null]);
  });
});

describe("a path past what a reader takes in or GitHub draws", () => {
  const steps = (count: number): PathStep[] => [ROUTE, plan(1), ...Array.from({ length: count - 1 }, (_, at) => (at % 2 === 0 ? review(at / 2 + 1) : fixesStep((at + 1) / 2, 1)))];

  it("is drawn whole up to 60 steps, those of a merged part counted, and in its short form past them", () => {
    expect(drawn(path(steps(60)))).toHaveLength(61);
    const short = drawn(path(steps(61)));
    expect(short.length).toBeLessThan(12);
    expect(short[2]).toBe('s2 --> s3[["Reviews 1–27: 27 problems"]]');
    expect(drawn(path(steps(55), { earlier: Array.from({ length: 6 }, (_, at) => phase(at + 1)) })).length).toBeLessThan(12);
  });

  it("is drawn in its short form where the source would pass the 50,000 characters, or its lines the 500, GitHub's viewer draws", () => {
    const wide = path([plan(1), ...Array.from({ length: 58 }, () => question("{".repeat(80), "{".repeat(40)))]);
    expect(drawn(wide).length).toBeLessThan(16);
    expect(drawn(wide)[0]).toBe('s1["Plan: 1 phase"]');
    const tangled = path([plan(1), ...Array.from({ length: 40 }, (_, at) => review(at + 1, Array.from({ length: at }, (_, to) => ({ problem: 1, how: "again", round: to + 1, number: 1 }))))]);
    expect(drawn(tangled).length).toBeLessThan(40);
    expect(drawn(tangled)[0]).toBe('s1["Plan: 1 phase"]');
  });

  it("goes below a body where the two fit the limit, and leaves the body as it was where they do not (#724, S16)", () => {
    expect(withPathBelow("A body.\n", "the path", 18)).toBe("A body.\n\nthe path\n");
    expect(withPathBelow("A body.\n", "the path", 17)).toBe("A body.\n");
    expect(withPathBelow("A body.\n", null, 99)).toBe("A body.\n");
  });
});

/** Texts that would be more than a text in the drawing's language, in Markdown, in HTML or in a commit's message, were they written as they are. */
const LIVE = [
  'say "yes" or `no`; then --> s1["x"] )) }} ]]',
  '%%{init: {"theme": "forest"}}%% end',
  "It fixes #12, closes GH-34, thanks @octocat and @org/team",
  "Fixes https://github.com/o/r/issues/5 and www.example.com/x",
  "<b>bold</b> <img src=x onerror=alert(1)> &lt;i&gt; &#35;12",
  "1. first\n2. second",
  "2) second",
  "- item",
  "+ item",
  "# heading",
  "> quote",
  "[words](x) ![image](y) **bold** _it_ ~~gone~~ $$x^2$$ a\\b",
  "```\nend\n%% a comment\nsubgraph x\nclick s1 href \"x\"\n```\n</details>",
  `x\n${PATH_CLOSE}\ny`,
  "style a:#f00; classDef x fill:#fff;",
  "end",
  "fa:fa-car | x | #quot;",
  "a\u2028b\u0085c\u0000d",
  "질문: 개수를 보일까요? → 아니요; 다음 (괄호)",
];
/** What an entity of the drawing stands for, by its name, as HTML has it. */
const SAID: Record<string, string> = { quot: '"', num: "#", amp: "&", semi: ";", lt: "<", gt: ">", commat: "@", grave: "`", bsol: "\\", vert: "|", lbrack: "[", rbrack: "]", lbrace: "{", rbrace: "}", ast: "*", lowbar: "_", sim: "~", Hat: "^", percnt: "%", dollar: "$", colon: ":", period: ".", rpar: ")", plus: "+", hyphen: "-" };
const read = (label: string): string => label.replace(/#([A-Za-z]+);/gu, (_, name: string) => SAID[name] ?? `(no sign for ${name})`);

describe("a text of a person's or a model's own in the drawing (#724, S17)", () => {
  const given = (text: string): WorkPath => path([ROUTE, question(text, "Yes"), phase(1)]);
  const flat = (text: string): string => text.replace(/[\s\u0085\u0000]+/gu, " ").trim();

  it.each(LIVE)("stays a text, and the drawing one drawing: %j", (text) => {
    const label = drawnText(text);
    expect(read(label)).toBe(flat(text));
    // No sign is left that ends the quoted text or that Mermaid, Markdown or HTML read inside it.
    expect(label).not.toMatch(/["&<>@`\\|[\]{}*_~^%$\n]|:(?! )|#(?![A-Za-z]+;)|^(?:[-+]|[0-9]+[.)])/u);
    // Mermaid takes the last semicolon of a line in which this stands, which would leave an entity open.
    expect(label).not.toMatch(/(?:style|classDef).*:\S*#.*;/u);
    const lines = drawn(given(text.slice(0, 60)));
    expect(lines).toHaveLength(3);
    expect(lines[1]).toMatch(/^s1 --> s2\{\{"[^"]+"\}\}$/u);
    expect(lines[2]).toBe('s2 -->|"Yes"| s3["Phase 1"]');
    const fallback = text.slice(0, 30).trim();
    const [named = ""] = drawn(path([question("Which?", null, fallback)]));
    expect(named).toMatch(/^s1\{\{"Which\? \(no answer, default “[^"&<>@`\\|[\]{}\n]+”\)"\}\}$/u);
    expect(read(named)).toBe(`s1{{"Which? (no answer, default “${flat(fallback)}”)"}}`);
  });

  it("closes no issue, names nobody and holds no address, in the body and in the message of a commit a squash writes from it", () => {
    const every = pathSection(path(LIVE.flatMap((text) => [question(text, text), question(text, null, text), testsStep()]))) ?? "";
    expect(every.split("\n").filter((line) => line.startsWith("```") || line === "</details>" || line === PATH_CLOSE)).toEqual(["```mermaid", "```", "</details>", PATH_CLOSE]);
    expect(quietMessage(every, "owner/project", new Set())).toBe(every);
    expect([...issuesClosed(every, "owner/project")]).toEqual([]);
    expect(every).not.toMatch(/@[a-z0-9]|#[0-9]|GH-[0-9]|:\/\/|www\./iu);
  });
});
