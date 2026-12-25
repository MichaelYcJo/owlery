// layer: logic
// Whether a repository's setup command may run (`src/daemon/setup-command.ts`,
// #1094): how the text of `.worktreesetup` stands to the text the person
// approved for that repository, and what an answer says of it. The setups
// that ask stand in `worktree-setup.test.ts`, `ready-worktree-approval.test.ts`
// and `daemon-setup-approval.test.ts`.
import { describe, expect, it } from "vitest";
import { approvalOf, approvedIn, commandFrom } from "../src/daemon/setup-command";
import type { RepositoryStore } from "../src/daemon/repositories";

const COMMAND = "pnpm install\n";
/** A store that keeps two repositories, the first with `COMMAND` approved and the second with no approval. */
const store = { repositories: () => [{ folder: "/r/project", setupApproved: COMMAND }, { folder: "/r/docs" }] } as unknown as Pick<RepositoryStore, "repositories">;

describe("whether a repository's setup command may run", () => {
  it("takes a command for the approved one only where every character is the same, and tells no approval from an approval of another text", () => {
    expect(approvalOf(COMMAND, COMMAND)).toBe("approved");
    for (const other of ["pnpm install", "pnpm install\n\n", " pnpm install\n", "pnpm  install\n", "pnpm instal1\n", "Pnpm install\n", ""]) {
      expect([other, approvalOf(other, COMMAND), approvalOf(COMMAND, other)]).toEqual([other, "changed", "changed"]);
      expect(approvalOf(other, null)).toBe("unapproved");
    }
    expect([approvalOf(null, null), approvalOf(null, COMMAND)]).toEqual(["none", "none"]);
  });

  it("reads the approval of the repository asked about alone, and none for a repository the store does not keep", () => {
    expect(["/r/project", "/r/docs", "/r/gone", "/r/project/"].map((repo) => approvedIn(store, repo))).toEqual([COMMAND, null, null, null]);
  });

  it("says of a command whether it is the approved one of its repository, and nothing where no command stands", () => {
    expect(commandFrom(store, "/r/project", COMMAND)).toEqual({ setupCommandFrom: "approved" });
    expect(commandFrom(store, "/r/project", "pnpm install")).toEqual({ setupCommandFrom: "unapproved" });
    expect(commandFrom(store, "/r/docs", COMMAND)).toEqual({ setupCommandFrom: "unapproved" });
    expect(commandFrom(store, "/r/project", null)).toEqual({});
  });
});
