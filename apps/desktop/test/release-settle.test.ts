// layer: logic
// The decisions of a release's settle that read no git, no `gh` and no store
// (`src/daemon/release-settle.ts`, #239, `frame/design.md` *Scope* items 3 and
// 7, H2, H4, A4 to A7, A9 to A11 and A13): whether a read of the close reads
// the settle and what the settle then does, the settle's branch, the title and
// the body of its pull request, and its sentences. Their reach to git and
// GitHub stands in `release-settle-github.test.ts`, and the daemon's steps in
// `daemon-release-settle.test.ts`.
import { describe, expect, it } from "vitest";
import type { CloseWorkItem } from "../src/daemon/release-close";
import type { SettleKept } from "../src/shared/protocol-settle";
import { settleBody, settleBranch, settleRead, settleSays, settleStep, settleTitle } from "../src/daemon/release-settle";

const TIP = "0123456789abcdef0123456789abcdef01234567";

/** A work item of the release whose pull request reads as given, or none, archived where said. */
const item = (state: "open" | "merged" | "closed" | null, archived = false): CloseWorkItem => ({ issue: 7, branch: "feat/x", archived, pullRequest: state === null ? null : { number: 11, state } });
const UNSETTLED = [{ directory: "agentory/threads/1-x", why: null }];

describe("whether a read of the close reads the settle", () => {
  it("reads it once each work item that is not archived merged and the tip holds a directory the close waits for, and an archived one holds nothing (A4)", () => {
    expect(settleRead({ workItems: [item("merged"), item(null, true), item("open", true)], unsettled: UNSETTLED })).toBe(true);
  });

  it("does not read it while a work item has not merged, where none is left that is not archived, or where the tip reads settled (A5, A6)", () => {
    for (const workItems of [[item("merged"), item("open")], [item("merged"), item("closed")], [item("merged"), item(null)], [item("merged", true)], []]) expect(settleRead({ workItems, unsettled: UNSETTLED })).toBe(false);
    expect(settleRead({ workItems: [item("merged")], unsettled: [] })).toBe(false);
  });
});

describe("what the settle does at a read of the close", () => {
  const BRANCH = "release/v0.12.0";
  const pull = (number: number, state: "open" | "merged" | "closed") => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state });
  const open = (...numbers: number[]) => numbers.map((number) => ({ number, title: `pull ${String(number)}` }));
  const step = (openPullRequests: ReturnType<typeof open>, found: ReturnType<typeof pull> | null, removes = ["agentory/threads/1-x"], kept: SettleKept[] = [], personMerges: string | null = null) => settleStep({ branch: BRANCH, openPullRequests, found, removes, kept, personMerges });
  /** A directory the close waits for that the removal keeps, as the release's branch's own work. */
  const OWN: SettleKept = { directory: "agentory/threads/2-y", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }] };

  it("starts where no pull request is open into the branch, none of the tip's settle is listed and the removal removes a directory (A4, A10)", () => {
    expect(step([], null)).toEqual({ does: "start" });
  });

  it("waits for the person's merge where the settle's pull request of the tip is open, whether or not the list of open ones held it yet, and starts nothing again (A4, A9)", () => {
    expect(step(open(91), pull(91, "open"))).toEqual({ does: "say", says: settleSays.waits(91, BRANCH) });
    expect(step([], pull(91, "open"))).toEqual({ does: "say", says: settleSays.waits(91, BRANCH) });
  });

  it("does nothing while another pull request is open into the branch, a settle's of an earlier tip among them, beside the tip's own or not, so the close names each (A5, A13)", () => {
    expect(step(open(85), null)).toEqual({ does: "nothing" });
    expect(step(open(85, 91), pull(91, "open"))).toEqual({ does: "nothing" });
    expect(step(open(85), pull(91, "closed"))).toEqual({ does: "nothing" });
  });

  it("says that the settle keeps each directory the close waits for where the removal removes none, a closed pull request of the tip's settle beside it or not, and nothing where it keeps none of them or the tip's settle merged (A7)", () => {
    expect(step([], null, [], [OWN])).toEqual({ does: "say", says: settleSays.keeps([OWN]) });
    expect(step([], pull(91, "closed"), [], [OWN])).toEqual({ does: "say", says: settleSays.keeps([OWN]) });
    expect(step([], null, [])).toEqual({ does: "nothing" });
    expect(step([], pull(91, "merged"))).toEqual({ does: "nothing" });
  });

  it("says, where the person keeps the merge of the release's pull request, that the settle keeps each directory and that the pull request waits for that merge, and nothing where it keeps none (A7)", () => {
    const personMerges = "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.";
    expect(step([], null, [], [OWN], personMerges)).toEqual({ does: "say", says: settleSays.keeps([OWN], personMerges) });
    expect(step([], null, [], [], personMerges)).toEqual({ does: "nothing" });
  });

  it("starts where the removal removes a directory beside one it keeps that the close waits for (A7, A8)", () => {
    expect(step([], null, ["agentory/threads/1-x"], [OWN])).toEqual({ does: "start" });
  });

  it("stops where the settle's pull request of the tip was closed without a merge, and opens no other (A11)", () => {
    expect(step([], pull(91, "closed"))).toEqual({ does: "say", says: settleSays.closed(91) });
  });
});

describe("the settle's sentences", () => {
  it("say what the settle waits for, why it stopped, and that a call failed with its words (A4, A10, A11, A14)", () => {
    expect(settleSays.waits(91, "release/v0.12.0")).toBe("Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/v0.12.0`.");
    expect(settleSays.closed(91)).toBe("The settle's pull request #91 was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand.");
    expect(settleSays.other("settle/v0.12.0-0123456", "origin", "fedcba9876543210", TIP)).toBe("The branch `settle/v0.12.0-0123456` stands on the remote origin at fedcba9, which is no settle of the tip 0123456, so Owlery pushed nothing over it: remove the branch, or settle the records by hand.");
    expect(settleSays.failed("0.12.0", "gh pr list exited with code 1: HTTP 502: Bad Gateway.")).toBe("Owlery could not start the settle of release 0.12.0, and tries again at the next read: gh pr list exited with code 1: HTTP 502: Bad Gateway.");
  });

  it("say that the settle keeps each directory the close waits for, each with the reasons the removal keeps it, so it starts none (A7)", () => {
    expect(settleSays.keeps([{ directory: "agentory/threads/1-x", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }] }])).toBe(
      "Owlery's settle keeps agentory/threads/1-x (its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work), which the close of the release waits for, so it starts no settle: mend or remove it by hand.",
    );
    expect(
      settleSays.keeps([
        { directory: "agentory/threads/1-x", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }, { line: null, why: "agentory/threads/1-x/decisions.md is a link" }] },
        { directory: "agentory/threads/2-x", rows: [{ line: null, why: "agentory/threads/2-x is a link" }] },
      ]),
    ).toBe(
      "Owlery's settle keeps agentory/threads/1-x (its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work; agentory/threads/1-x/decisions.md is a link) and agentory/threads/2-x (agentory/threads/2-x is a link), which the close of the release waits for, so it starts no settle: mend or remove them by hand.",
    );
  });

  it("say, where the person keeps the merge of the release's pull request, that the settle keeps each directory and that the pull request waits for that merge, and not that the close waits for them (A7)", () => {
    const personMerges = "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.";
    expect(settleSays.keeps([{ directory: "agentory/threads/1-x", rows: [{ line: null, why: "agentory/threads/1-x is a link" }] }], personMerges)).toBe(
      "Owlery's settle keeps agentory/threads/1-x (agentory/threads/1-x is a link), so it starts no settle: mend or remove it by hand before you merge the release's pull request. The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.",
    );
    expect(
      settleSays.keeps(
        [
          { directory: "agentory/threads/1-x", rows: [{ line: null, why: "agentory/threads/1-x is a link" }] },
          { directory: "agentory/threads/2-x", rows: [{ line: null, why: "agentory/threads/2-x is a link" }] },
        ],
        personMerges,
      ),
    ).toBe(
      "Owlery's settle keeps agentory/threads/1-x (agentory/threads/1-x is a link) and agentory/threads/2-x (agentory/threads/2-x is a link), so it starts no settle: mend or remove them by hand before you merge the release's pull request. The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.",
    );
  });
});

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
