// layer: logic
// What the window asks, shows and sends of the person's approval of a
// repository's setup command (`src/renderer/view/setup-approval.ts`, #1094):
// the "New work item" form's question, the settings' part, and what each
// sends. The sentences of the release dialog, the restore dialog and the
// view's "Setup" section stand in those views' own files.
import { describe, expect, it } from "vitest";
import type { FormPlan } from "../src/renderer/view/form";
import { approvalField, approvesField, ASK_SAYS, commandRow, setupAsk } from "../src/renderer/view/setup-approval";

const COMMAND = "pnpm install\n";
const PLAN = { branch: "owlery/x", worktree: "/w/project/x", localBases: ["main"], remoteBases: [], held: [], defaultBase: "main", setupCommand: COMMAND, setupCommandFrom: "unapproved" as const, includes: false, disk: null, owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] };
const FORM: FormPlan = { repo: "/r/project", ...PLAN };
const TICKED = { repo: "/r/project", command: COMMAND, ticked: true };
const NOT_ASKED = { shown: false, command: "", ticked: false, length: "" };

describe("the form's question", () => {
  it("shows a command the person has not approved whole, with its box clear until the person ticks it, and sends the approval only then", () => {
    const asked = setupAsk(FORM, " /r/project ", null);
    expect(asked).toEqual({ shown: true, command: COMMAND, ticked: false, length: "" });
    expect(approvesField(asked)).toEqual({});
    expect(approvesField(setupAsk(FORM, "/r/project", TICKED))).toEqual({ approvesSetup: true });
    expect(approvesField(setupAsk(FORM, "/r/project", { ...TICKED, ticked: false }))).toEqual({});
  });

  it("says when the command runs, what an approval does not cover, and what a clear box leaves, for one work item or several", () => {
    expect(ASK_SAYS).toBe(
      'This repository names this command. With the box ticked, it runs with your rights in each new worktree of the repository until its text changes. Your approval is of this text, and not of what the command runs from the worktree, such as a script or a package\'s install step that a later commit changes. With the box clear, the work is made and the command does not run: you can approve it later in the repository\'s settings, then press "Run setup again" in a work item\'s view.',
    );
  });

  it("clears the box where the plan names another command, by one character too, or the field names another repository", () => {
    expect(setupAsk({ ...FORM, setupCommand: "pnpm install" }, "/r/project", TICKED)).toEqual({ shown: true, command: "pnpm install", ticked: false, length: "" });
    expect(setupAsk({ ...FORM, repo: "/r/docs" }, "/r/docs", TICKED).ticked).toBe(false);
  });

  it("asks nothing before the plan of the folder answered, of a refused plan, of no command, of an approved one, and of one a daemon of an earlier build names, and sends no approval then", () => {
    for (const plan of [null, { repo: "/r/project", error: "no" }, { ...FORM, setupCommand: null }, { ...FORM, setupCommandFrom: "approved" as const }, { ...FORM, setupCommandFrom: undefined }]) {
      expect(setupAsk(plan, "/r/project", TICKED), JSON.stringify(plan)).toEqual(NOT_ASKED);
    }
    expect(setupAsk(FORM, "/r/docs", TICKED)).toEqual(NOT_ASKED);
    expect(approvesField({ ...NOT_ASKED, command: COMMAND, ticked: true })).toEqual({});
  });
});

describe("the length a box's label says", () => {
  const lengthOf = (setupCommand: string) => {
    const lengths = [setupAsk({ ...FORM, setupCommand }, "/r/project", null).length, commandRow({ folder: "/r/project", setupApproved: null }, { ...PLAN, setupCommand }, null).length];
    expect(new Set(lengths).size).toBe(1);
    return lengths[0];
  };

  it("counts the lines of a command of more than one as the window shows them, the blank ones inside it too and none at its ends", () => {
    expect(lengthOf(`echo safe${"\n".repeat(81)}rm -rf build\n\n`)).toBe(", of 82 lines");
    expect(lengthOf("\npnpm install\r\n\tpnpm build\n")).toBe(", of 2 lines");
    expect(lengthOf(COMMAND)).toBe("");
  });

  it("counts the characters where a line holds more than 100, alone or beside others, and says nothing of a shorter command of one line", () => {
    expect([lengthOf("a".repeat(100)), lengthOf("a".repeat(101))]).toEqual(["", ", of 101 characters"]);
    expect(lengthOf(`cd app\n${"a".repeat(5000)}`)).toBe(", of 2 lines and 5,007 characters");
  });
});

describe("the settings' part", () => {
  const at = (setupApproved: string | null | undefined) => ({ folder: "/r/project", setupApproved });

  it("shows the command whole, its box ticked while that text is the approved one, and says that it runs while the box is ticked, that a command changed since its approval does not run, and what an approval does not cover, ticked or clear, in the form's words (#2012)", () => {
    const COVERS = "Your approval is of this text, and not of what the command runs from the worktree, such as a script or a package's install step that a later commit changes.";
    const SAYS = `This repository names this command. While the box is ticked, it runs with your rights in each new worktree. ${COVERS}`;
    expect(ASK_SAYS).toContain(COVERS);
    expect(commandRow(at(COMMAND), PLAN, null)).toMatchObject({ shown: true, command: COMMAND, ticked: true, says: SAYS });
    expect(commandRow(at(null), PLAN, null)).toMatchObject({ ticked: false, says: SAYS });
    const changed = commandRow(at("pnpm install"), PLAN, null);
    expect(changed.ticked).toBe(false);
    expect(changed.says).toBe(`This repository names this command. While the box is ticked, it runs with your rights in each new worktree. It changed since you approved it, so it does not run until you approve it again. ${COVERS}`);
  });

  it("approves the text shown at a Save with the box ticked, takes an approval back with it clear, and sends nothing where the approval stands as the box has it", () => {
    const sends = (approved: string | null, ticked: boolean) => approvalField(at(approved), commandRow(at(approved), PLAN, { ...TICKED, ticked }));
    expect([sends(null, true), sends("pnpm install", true), sends(COMMAND, false), sends("pnpm install", false)]).toEqual([{ setupApproved: COMMAND }, { setupApproved: COMMAND }, { setupApproved: null }, { setupApproved: null }]);
    expect([sends(COMMAND, true), sends(null, false)]).toEqual([{}, {}]);
  });

  it("follows the approval another client gives or takes back while the person has not touched the box, and keeps no tick for a command that changed under it", () => {
    expect(approvalField(at(null), commandRow(at(null), PLAN, null))).toEqual({});
    expect(commandRow(at(null), { ...PLAN, setupCommand: "pnpm ci\n" }, TICKED).ticked).toBe(false);
    expect(commandRow({ ...at(null), folder: "/r/docs" }, PLAN, TICKED).ticked).toBe(false);
  });

  it("does not stand before the plan answered, for a refused plan, where no command stands, nor against a daemon of an earlier build, and a Save then sends nothing", () => {
    for (const row of [commandRow(at(COMMAND), null, null), commandRow(at(COMMAND), { error: "no" }, null), commandRow(at(COMMAND), { ...PLAN, setupCommand: null }, null), commandRow(at(undefined), PLAN, TICKED)]) {
      expect(row).toMatchObject({ shown: false, ticked: false });
      expect(approvalField(at(COMMAND), row)).toEqual({});
    }
  });
});
