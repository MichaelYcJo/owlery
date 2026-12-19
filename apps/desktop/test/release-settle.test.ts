// layer: logic
// The decisions of a release's settle that read no git, no `gh` and no store
// (`src/daemon/release-settle.ts`, #239, `frame/design.md` H2 and H4): the
// settle's branch, and the title and the body of its pull request. Their
// reach to git and GitHub stands in `release-settle-github.test.ts`.
import { describe, expect, it } from "vitest";
import { settleBody, settleBranch, settleTitle } from "../src/daemon/release-settle";

const TIP = "0123456789abcdef0123456789abcdef01234567";

describe("the settle's branch and its pull request's title", () => {
  it("names the branch for the release's version and the first seven characters of the tip, and the title for the version (H2, H4)", () => {
    expect(settleBranch("0.12.0", TIP)).toBe("settle/v0.12.0-0123456");
    expect(settleTitle("0.12.0")).toBe("chore: settle the records of release 0.12.0");
  });
});

describe("the settle's pull request's body", () => {
  it("says why Owlery opened it and that it writes no rule change, and names each directory removed and each kept with the rows that keep it, each as a code span (H4, A8)", () => {
    const body = settleBody({ version: "0.12.0", branch: "release/v0.12.0" }, ["agentory/threads/1-x", "agentory/threads/2-x"], [
      {
        directory: "agentory/threads/3-y",
        rows: [
          { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" },
          { line: null, why: "row G1 of gaps.md is open; closes #12" },
        ],
      },
    ]);
    expect(body).toBe(
      [
        "Owlery opened this pull request to settle release 0.12.0: the repository's setting \"Settle a release once its work has merged\" is on, and each work item of the release has merged into `release/v0.12.0`.",
        "",
        "Its one commit removes the work records Owlery's settle reader does not keep. It writes no rule change into the policy documents, and each file it removes stays in the repository's history.",
        "",
        "## Directories it removes",
        "",
        "- `agentory/threads/1-x`",
        "- `agentory/threads/2-x`",
        "",
        "## Directories it keeps",
        "",
        "- `agentory/threads/3-y`",
        "  - Line 3 of `decisions.md`: ``question 2 is open; asks: May the run push the branch to `origin`?``",
        "  - `row G1 of gaps.md is open; closes #12`",
      ].join("\n"),
    );
  });

  it("holds no heading of the directories it keeps where it keeps none", () => {
    expect(settleBody({ version: "0.12.0", branch: "release/v0.12.0" }, ["agentory/threads/1-x"], [])).not.toContain("## Directories it keeps");
  });
});
