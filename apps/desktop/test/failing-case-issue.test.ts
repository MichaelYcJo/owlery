// layer: logic
// The issue Owlery proposes for a case that fails on this machine
// (`src/renderer/failing-case-issue.ts`, #1587, S9): its title, its body and
// the text "Copy issue" puts on the clipboard, for a named case and for a
// failure outside every case. The press in the built app stands in
// `failing-cases-view.test.ts`.
import { describe, expect, it } from "vitest";
import { issueText, proposedIssue } from "../src/renderer/failing-case-issue";
import type { FailingCase } from "../src/shared/protocol-repository";

const T = Date.UTC(2026, 11, 19, 10, 0, 0);
const NAMED: FailingCase = {
  file: "apps/desktop/test/a.test.ts",
  name: "a group > fails",
  branches: [
    { branch: "feat/two", head: "b".repeat(40), startedAt: T + 60_000 },
    { branch: "feat/one", head: null, startedAt: T },
  ],
  message: "ENOENT: ~/x.json",
};

describe("the issue proposed for a case that fails on this machine", () => {
  it("names the case and its file in the title and says it failed in the broad gates of the count of branches on one machine, and lists each branch with its commit and its run's start, quotes the message and says Owlery did not read what makes the case fail (S9)", () => {
    const issue = proposedIssue(NAMED, "project");
    expect(issue.title).toBe("`a group > fails` in `apps/desktop/test/a.test.ts` failed in the broad gates of 2 branches on one machine");
    expect(issue.body).toBe(
      [
        "`a group > fails` in `apps/desktop/test/a.test.ts` of project failed in the broad gate of each of these 2 branches on one machine, each with the commit and the start of its newest failed run:",
        "",
        `- \`feat/two\`, at \`${"b".repeat(40)}\`, in the gate run started 2026-12-19T10:01:00.000Z`,
        "- `feat/one`, at a commit the run did not name, in the gate run started 2026-12-19T10:00:00.000Z",
        "",
        "The first line of the newest failure's message:",
        "",
        "```",
        "ENOENT: ~/x.json",
        "```",
        "",
        "Owlery read these failures from the records the suite keeps of its failed runs on that machine. It did not read what makes the case fail: the case's code, the machine and the load it ran under are each still to be read.",
      ].join("\n"),
    );
    expect(issueText(issue)).toBe(`${issue.title}\n\n${issue.body}\n`);
  });

  it("names a failure outside every case by its file, says where no message was kept, and fences a message that holds backticks with a longer fence (S4, S9)", () => {
    const outside = proposedIssue({ ...NAMED, name: null, message: null }, "project");
    expect(outside.title).toBe("A failure outside every case of `apps/desktop/test/a.test.ts` failed in the broad gates of 2 branches on one machine");
    expect(outside.body).toContain("\n\nThe newest failure kept no message.\n\n");
    const fenced = proposedIssue({ ...NAMED, message: "expected ``` to be `x`" }, "project");
    expect(fenced.body).toContain("\n````\nexpected ``` to be `x`\n````\n");
  });

  it("wraps a name, a file and a branch that hold backticks in a longer run of them, with a space inside where one opens or ends the text, so each stays one code span (S9)", () => {
    // The reader of the kept records takes any string as a run's commit, so a commit is wrapped the same way.
    const ticked = proposedIssue({ ...NAMED, name: "reads at a `readLists`", file: "test/``odd``.test.ts", branches: [{ ...NAMED.branches[0]!, branch: "feat/`x`", head: "b`1" }, NAMED.branches[1]!] }, "project");
    expect(ticked.title).toBe("`` reads at a `readLists` `` in ```test/``odd``.test.ts``` failed in the broad gates of 2 branches on one machine");
    expect(ticked.body).toContain("\n- `` feat/`x` ``, at ``b`1``, in");
    expect(proposedIssue({ ...NAMED, name: "a `b` c" }, "project").title).toMatch(/^``a `b` c`` in /u);
    expect(proposedIssue({ ...NAMED, name: "`b` opens it" }, "project").title).toMatch(/^`` `b` opens it `` in /u);
    expect(proposedIssue({ ...NAMED, name: null, file: "test/`odd`.test.ts" }, "project").title).toMatch(/^A failure outside every case of ``test\/`odd`\.test\.ts`` failed /u);
  });

  it("counts the branches in the title and the body", () => {
    const three = proposedIssue({ ...NAMED, branches: [...NAMED.branches, { branch: "feat/three", head: "c".repeat(40), startedAt: T - 60_000 }] }, "project");
    expect([three.title.endsWith("failed in the broad gates of 3 branches on one machine"), three.body.includes("each of these 3 branches")]).toEqual([true, true]);
  });
});
