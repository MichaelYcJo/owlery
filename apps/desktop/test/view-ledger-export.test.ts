// layer: logic
import { describe, expect, it } from "vitest";
import { ledgerCopiedSays, ledgerReadingSays, ledgerRefusedSays } from "../src/renderer/view/ledger-export";

describe("what the status line says of a copy of a repository's ledger (#76)", () => {
  it("says, while the daemon reads, whose ledger it reads", () => {
    expect(ledgerReadingSays("project")).toBe("Reading the ledger of project.");
  });

  it("says that the ledger is on the clipboard as Markdown, and of how many work items, one or several (A10)", () => {
    expect(ledgerCopiedSays("project", 1)).toBe("The ledger of project is on the clipboard as Markdown, with 1 work item.");
    expect(ledgerCopiedSays("project", 3)).toBe("The ledger of project is on the clipboard as Markdown, with 3 work items.");
  });

  it("says the daemon's refusal, and that the clipboard holds what it held (A13)", () => {
    const message = "The ledger holds no stage of this repository yet, so there is nothing to copy.";
    expect(ledgerRefusedSays({ message })).toBe(`${message} The clipboard holds what it held before.`);
  });

  it("says, for a request the daemon does not know, that a restart of the daemon brings the copy in, in place of the daemon's sentence (A13)", () => {
    const says = ledgerRefusedSays({ message: "Unknown request type: exportLedger", unknown: true });
    expect(says).toBe(`Owlery's background process is from another build and copies no ledger. Choose "Restart Daemon…" from the menu to replace it. The clipboard holds what it held before.`);
    expect(says).not.toContain("exportLedger");
  });
});
