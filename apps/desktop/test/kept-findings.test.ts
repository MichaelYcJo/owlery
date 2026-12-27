// layer: logic
// The findings a work item's record keeps for the person, as its view says
// them (`src/renderer/view/kept-findings.ts`): the lines of the list "Kept
// findings", and the issue "Copy issue" puts on the clipboard. The steps are
// the ones the daemon writes for a stage's `met:` block, read back out of a
// record. How the view draws and presses them stands in
// `kept-findings-view.test.ts`.
import { describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { readDecisionRecord, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { issueText } from "../src/renderer/failing-case-issue";
import { decisionMark, stepLines } from "../src/renderer/view/decisions";
import { findingIssue, KEPT_HEAD, keptLines } from "../src/renderer/view/kept-findings";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { metBlock } from "./chain-roles";
import { LOGIN } from "./view-fixtures";

const step = (costs: string, happens: string) => ({ ...metFindingsOf(metBlock(happens, costs), "crafter").steps[0]!, by: "crafter" });
const FILES = step("loses", "The archive loses a line.");
const KEPT = step("convenience", "The list is slow to open.");
/** The step this work's second part writes for the `should` findings of a round that cost a convenience, two findings in one step. */
const ROUND = { does: "Kept in the list, each open `should` of round 1 that costs a convenience: round-1#2, round-1#3.", how: "Read round-1.md.", grounds: "Owlery sorted them.", by: "owlery" };
const OTHER = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" };
const text = [FILES, KEPT, OTHER, ROUND].reduce(withStep, "");
const holding = (record: string): WorkItem => ({ ...LOGIN, steps: readDecisionRecord(record).steps.map((each) => ({ ...each, since: null })) });

describe("the kept findings of a work item", () => {
  it("stand under a head of their own, each line starting with what happens, taken or not, and no other step does (S9)", () => {
    expect(KEPT_HEAD).toBe("Kept findings");
    expect(keptLines(holding(withStepTaken(text, 2)))).toEqual([
      { id: 2, does: "The list is slow to open.", how: KEPT.how, grounds: `Grounds: ${KEPT.grounds}`, taken: true },
      { id: 4, does: "Each open `should` of round 1 that costs a convenience: round-1#2, round-1#3.", how: "Read round-1.md.", grounds: "Grounds: Owlery sorted them.", taken: false },
    ]);
    expect(stepLines(holding(text)).map(({ id, does }) => [id, does])).toEqual([[1, FILES.does], [3, "Publish the page."]]);
    for (const none of [LOGIN, { ...LOGIN, steps: undefined }, holding(withStep("", OTHER))]) expect(keptLines(none)).toEqual([]);
  });

  it("are counted by no line, before the merge and after it, where each other step left is (S8)", () => {
    const merged = (record: string): WorkItem => ({ ...holding(record), pullRequest: { number: 9, url: "https://github.com/o/r/pull/9", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null } });
    const says = (record: string): string[] => [holding(record), merged(record)].map((workItem) => decisionMark(workItem, null).text);
    expect(says([KEPT, ROUND].reduce(withStep, ""))).toEqual(["", ""]);
    expect(says(withStep("", FILES))).toEqual(["1 step for you", "1 step for you"]);
    expect(says(text)).toEqual(["2 steps for you", "2 steps for you"]);
    expect(says(withStepTaken(text, 1))).toEqual(["1 step for you", "1 step for you"]);
    expect(says(withStepTaken(withStepTaken(text, 1), 3))).toEqual(["", ""]);
  });
});

describe("the issue Owlery proposes for a finding", () => {
  it("is what happens, and a body of it, how a person comes to it, where it stands, whether it was run or read, and the branch, for a finding of either kind and for no other step (S10)", () => {
    for (const found of [FILES, KEPT]) {
      const happens = found === FILES ? "The archive loses a line." : "The list is slow to open.";
      expect(issueText(findingIssue(found, "feature/a", [])!)).toBe(`${happens}\n\n${happens}\n\n${found.how}\n\nMet outside the work of the branch \`feature/a\`.\n`);
      expect(found.how).toMatch(/Where: `[^`]+`.* Shown: /u);
    }
    expect(findingIssue(KEPT, null, [])!.body).toMatch(/Met outside the work of a work item with no branch\.$/u);
    for (const other of [ROUND, OTHER]) expect(findingIssue(other, "a", [])).toBeNull();
  });

  it.each([
    ["the worktree and the repository, from the repository's top", "In /Users/x/w/t1, run /Users/x/w/t1/bin/go and /Users/x/repo/a.ts. See `/private/var/w/a.ts` of /var/w.", "In ., run bin/go and a.ts. See `a.ts` of .."],
    ["another folder whose name goes on from the worktree's", "Open /Users/x/w/t10/a.ts and /Users/x/w/t1-b.", "Open ~/w/t10/a.ts and ~/w/t1-b."],
    ["a person's home", "Read `/Users/x/.app/s.json`, file:///Users/x/a and cc -I/Users/x/inc.", "Read `~/.app/s.json`, file://~/a and cc -I~/inc."],
    ["a temporary file and a mounted disk", "Run \"/private/tmp/s-501/go.sh\" over /var/folders/q/T/a, /tmp/b and /Volumes/Disk/c.", 'Run "(a path of this machine)" over (a path of this machine), (a path of this machine) and (a path of this machine)'],
    ["nothing that is no place of this machine", "Open src/tmp/a.ts, ./var/b, ~/x, /etc/hosts, `/dev/null`, https://a.example/tmp/b and the route /users/1.", "Open src/tmp/a.ts, ./var/b, ~/x, /etc/hosts, `/dev/null`, https://a.example/tmp/b and the route /users/1."],
  ])("holds no path of this machine: %s", (_what, said, posts) => {
    const issue = findingIssue({ does: `${KEPT.does.split(": ")[0]!}: ${said}`, how: said }, "b", ["/Users/x/w/t1", "/Users/x/repo", "/var/w", ""])!;
    expect(issue).toEqual({ title: posts, body: `${posts}\n\n${posts}\n\nMet outside the work of the branch \`b\`.` });
  });

  it("writes a path of a worktree inside the repository's folder from the worktree's top, in whichever order the two are given", () => {
    const step = { does: KEPT.does, how: "Open /r/w/a.ts and /r/b.ts." };
    for (const folders of [["/r", "/r/w"], ["/r/w", "/r"]]) expect(findingIssue(step, "b", folders)!.body).toContain("Open a.ts and b.ts.");
  });
});
