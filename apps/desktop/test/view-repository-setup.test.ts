// layer: logic
// The setup of a repository in its settings (#1094): what they show of the
// repository's two files and send of the command and the patterns a person
// sets as their own (`src/renderer/view/repository-setup.ts`), what stands in
// the approval's part and the ready worktree's row beside them, whose command
// each place of the window says a setup runs, and how a setup's text is shown
// (`src/renderer/view/shown-command.ts`).
import { describe, expect, it } from "vitest";
import { setupSection } from "../src/renderer/view/facts";
import { planLine } from "../src/renderer/view/form";
import type { PlanAnswered } from "../src/renderer/view/plan";
import { keepReadyField, READY_NO_SETUP_SAYS, READY_OFF_SAYS, readyRow } from "../src/renderer/view/ready-worktree";
import { handOverSays, OPENED, planSays } from "../src/renderer/view/release";
import { OWN_COMMAND_SAYS, OWN_PATTERNS_SAYS, ownField, ownFields, ownSays, repositoryCommand, repositoryPatterns } from "../src/renderer/view/repository-setup";
import { restoreDialog, restoreRequest } from "../src/renderer/view/restore";
import { approvalField, approvesField, commandRow, setupAsk } from "../src/renderer/view/setup-approval";
import { holdsUnseen, shownText } from "../src/renderer/view/shown-command";
import type { ReleasePlan } from "../src/shared/protocol-release";
import type { RestorePlan } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

type Answered = Exclude<PlanAnswered, { error: string }>;
/** A release's plan in a repository whose person set `pnpm install`. */
const RELEASE: ReleasePlan = { type: "releasePlan", requestId: 3, version: "0.8.0", branch: "release/v0.8.0", milestoneTitle: "release: 0.8.0", remote: "origin", defaultBranch: "main", mergeOffered: true, branchStands: false, milestoneStands: false, setupCommand: "pnpm install", setupCommandFrom: "person", includes: true };
const FILES = { command: "make setup\n", patterns: ".env\n*.pem\n" };
/** A plan of a repository that names both files, whose person set `pnpm install`. */
const PLAN: Answered = { branch: "owlery/x", worktree: "/w/project/x", localBases: ["main"], remoteBases: [], held: [], defaultBase: "main", setupCommand: "pnpm install", setupCommandFrom: "person", repositorySetup: FILES, includes: true, disk: null, owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] };
/** What the release dialog says of that plan. */
const saysOf = (answer: ReleasePlan): string => planSays({ ...OPENED, version: "0.8.0", plan: { version: "0.8.0", answer } });
const EMPTY = { command: "", patterns: "" };
const OWN = { command: "pnpm install", patterns: "" };
/** A command that a page without signs draws as `echo safe` with nothing beside it, and the same as the window shows it. */
const HIDDEN = "echo safe​‮ # x⁦\r\n\trm -rf build \n";
const SHOWN = "echo safe⟨U+200B⟩⟨U+202E⟩ # x⟨U+2066⟩⟨U+000D⟩\n\trm -rf build⟨U+00A0⟩";

describe("a setup's text as the window shows it", () => {
  it("shows a sign of its code in the place of each character a person cannot see or that turns the text's order, and leaves line breaks, tabs and every other text as they are (S11)", () => {
    expect(shownText(HIDDEN)).toBe(SHOWN);
    // A control, a delete, a soft hyphen, a joiner, a filler of Hangul, a variation selector, a line separator, a wide space, a blank cell, a mark at the start of a file, a private and a tag character.
    expect(shownText("a\u0007\u007f­‍ㅤ️ 　⠀﻿\u{e0041}b")).toBe("a⟨U+0007⟩⟨U+007F⟩⟨U+00AD⟩⟨U+200D⟩⟨U+3164⟩⟨U+FE0F⟩⟨U+2028⟩⟨U+3000⟩⟨U+2800⟩⟨U+FEFF⟩⟨U+E000⟩⟨U+E0041⟩b");
    const plain = "for f in *; do\n\techo \"$f\" 한글 é é 😀\ndone";
    expect([shownText(plain), holdsUnseen(plain), holdsUnseen(HIDDEN)]).toEqual([plain, false, true]);
  });

  it("drops the spaces, tabs and line breaks at its ends, and no other character there", () => {
    expect(shownText(" \n\tpnpm install \n")).toBe("pnpm install");
    expect(shownText("﻿pnpm install \r\n")).toBe("⟨U+FEFF⟩pnpm install⟨U+00A0⟩⟨U+000D⟩");
  });

  it("stands in each place that shows a setup's command, while the client sends the text itself (S11)", () => {
    const asks: Answered = { ...PLAN, setupCommand: HIDDEN, setupCommandFrom: "approved" };
    const restore: RestorePlan = { folder: "/w/x", blocked: null, moved: null, kept: { changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 }, setupCommand: HIDDEN, includes: false, stamp: "plan" };
    const said = (from: "approved" | "unapproved"): string[] => {
      const release: ReleasePlan = { ...RELEASE, setupCommand: HIDDEN, setupCommandFrom: from };
      return [handOverSays(release), saysOf(release)];
    };
    const setup = { copied: [], copiedCount: 0, failedCopies: [], command: HIDDEN, paneId: null, state: "succeeded" as const, exitCode: 0, failure: null, startedAt: 1, endedAt: 2 };
    for (const text of [planLine({ repo: "/r/project", ...asks }, "/r/project", "").setup, ...said("approved"), ...said("unapproved"), readyRow({ readyWorktree: null }, asks, 0).command]) expect(text.endsWith(`: ${SHOWN}`), text).toBe(true);
    expect([restoreDialog(restore).setupCommand, setupSection({ ...LOGIN, setup }, 9000)?.command]).toEqual([SHOWN, SHOWN]);
    // What each sends is the text the daemon gave.
    expect(restoreRequest(restore, { cols: 80, rows: 24 }).setupCommand).toBe(HIDDEN);
    expect(keepReadyField({ readyWorktree: null }, true, asks)).toEqual({ keepReady: { setupCommand: HIDDEN } });
    const row = commandRow({ folder: "/r/project", setupApproved: null }, { ...asks, repositorySetup: { ...FILES, command: HIDDEN } }, { repo: "/r/project", command: HIDDEN, ticked: true });
    expect(approvalField({ setupApproved: null }, row)).toEqual({ setupApproved: HIDDEN });
  });
});

describe("whose command the window says runs", () => {
  it("names the person's command as theirs and the repository's as the repository's, on every path, and asks for no approval of the person's (S1)", () => {
    const form = (plan: Answered) => planLine({ repo: "/r/project", ...plan }, "/r/project", "").setup;
    const approved: Answered = { ...PLAN, setupCommandFrom: "approved" };
    expect(form(PLAN)).toBe("Copies the ignored files the setup names from the main checkout. Then runs your setup command: pnpm install");
    expect(form(approved)).toContain("Then runs the repository's setup command: pnpm install");
    // A daemon of an earlier build runs the repository's command alone.
    expect(form({ ...PLAN, setupCommandFrom: undefined })).toContain("Then runs the repository's setup command: ");
    expect([handOverSays(RELEASE), handOverSays({ ...RELEASE, setupCommandFrom: "approved" })]).toEqual(["A hand-over's work item copies the ignored files the setup names from the main checkout, then runs your setup command: pnpm install", "A hand-over's work item copies the ignored files the setup names from the main checkout, then runs the repository's setup command: pnpm install"]);
    expect([readyRow({ readyWorktree: null }, PLAN, 0).command, readyRow({ readyWorktree: null }, approved, 0).command]).toEqual(["Your setup command: pnpm install", "The repository's setup command: pnpm install"]);
    expect(saysOf(RELEASE)).toContain("Each work item then runs your setup command: pnpm install");
    const asked = setupAsk({ repo: "/r/project", ...PLAN }, "/r/project", { repo: "/r/project", command: "pnpm install", ticked: true });
    expect([asked.shown, approvesField(asked)]).toEqual([false, {}]);
  });
});

describe("the repository's setup in its settings", () => {
  it("reads both texts whole from the plan, whatever command runs, takes an earlier build's command as the repository's, and none before the plan answered (S3, S5, S8)", () => {
    expect([repositoryCommand(PLAN), repositoryPatterns(PLAN)]).toEqual([FILES.command, FILES.patterns]);
    const earlier: Answered = { ...PLAN, setupCommandFrom: "approved", repositorySetup: undefined };
    expect([repositoryCommand(earlier), repositoryPatterns(earlier)]).toEqual(["pnpm install", null]);
    // The person's command is never taken for the repository's where no file names one.
    expect(repositoryCommand({ ...PLAN, repositorySetup: { command: null, patterns: null } })).toBeNull();
    for (const plan of [null, { error: "no" }]) expect([repositoryCommand(plan), repositoryPatterns(plan)]).toEqual([null, null]);
  });

  it("draws no field against a daemon of an earlier build, and otherwise fields that hold what is set (S3, S8)", () => {
    expect(ownFields({})).toBeNull();
    expect(ownFields({ setupOwn: { command: null, patterns: ".env\n" } })).toEqual({ command: "", patterns: ".env\n" });
    expect(ownField(null, null)).toEqual({});
  });

  it("sends each field the person changed since the dialog opened and no other, and null for one they emptied (S3)", () => {
    const opened = { command: "pnpm install", patterns: ".env" };
    expect(ownField(opened, opened)).toEqual({});
    expect(ownField(opened, { ...opened, command: "pnpm ci" })).toEqual({ setupOwn: { command: "pnpm ci" } });
    expect(ownField(opened, { command: " \n", patterns: ".env\n.npmrc" })).toEqual({ setupOwn: { command: null, patterns: ".env\n.npmrc" } });
    expect(ownField(EMPTY, { command: " ", patterns: "\n" })).toEqual({});
  });

  it("says that a line opening with ! keeps a file or a folder from being copied whoever named it, and that a later one takes it in again (#2033)", () => {
    expect(OWN_PATTERNS_SAYS).toBe("One pattern a line, in the syntax of .gitignore: each ignored file they match is copied beside the repository's. One that starts with ! keeps a file, or a folder with all it holds, from being copied, also where the repository names the folder it stands in, and a later pattern of yours takes one in again. Owlery keeps your command and your patterns on this Mac and writes neither into the repository.");
  });

  it("says of the person's own command which shell reads it where their login shell is no POSIX shell (#2099)", () => {
    expect(OWN_COMMAND_SAYS).toBe("Runs with your rights in each new worktree in place of the repository's setup command, with no question. If your login shell is fish, tcsh, csh or nushell, /bin/sh reads it. Leave it empty to use the repository's.");
  });

  it("shows the characters a person cannot see of what a field holds under its hint, and the hint alone where it holds none (S11)", () => {
    expect(ownSays(OWN_COMMAND_SAYS, "pnpm install")).toBe(OWN_COMMAND_SAYS);
    expect(ownSays(OWN_COMMAND_SAYS, "pnpm​ install")).toBe(`${OWN_COMMAND_SAYS}\nIt holds characters you cannot see, shown here by their codes:\npnpm⟨U+200B⟩ install`);
  });
});

describe("the approval and the ready worktree beside the person's own setup", () => {
  const at = (setupApproved: string | null) => ({ folder: "/r/project", setupApproved });
  const TICKED = { repo: "/r/project", command: FILES.command, ticked: true };

  it("keeps the box clear and off while the person's command stands in its field, says which one runs, and sends nothing of the approval (S4)", () => {
    const row = commandRow(at(FILES.command), PLAN, TICKED, OWN);
    expect(row).toEqual({ shown: true, command: FILES.command, ticked: false, length: "", enabled: false, says: "This repository names this command. Your setup command below runs in each new worktree in place of it, so this one does not run. An approval you gave it stays as it is." });
    expect([approvalField(at(FILES.command), row), approvalField(at(null), row)]).toEqual([{}, {}]);
  });

  it("has the box as the approval has it once the field is empty, for the repository's text and not the person's, so one Save clears the person's and approves the repository's (S4)", () => {
    expect(commandRow(at(FILES.command), PLAN, null, { command: " ", patterns: ".env" })).toMatchObject({ command: FILES.command, ticked: true, enabled: true });
    const row = commandRow(at(null), PLAN, TICKED, EMPTY);
    expect({ ...approvalField(at(null), row), ...ownField(OWN, EMPTY) }).toEqual({ setupApproved: FILES.command, setupOwn: { command: null } });
  });

  it("takes a tick to keep a worktree ready where the person's own setup is the only one, saved or typed, and says why not where there is none (S6)", () => {
    const none: Answered = { ...PLAN, setupCommand: null, setupCommandFrom: undefined, includes: false, repositorySetup: { command: null, patterns: null } };
    expect(readyRow({ readyWorktree: null }, none, 0, EMPTY)).toMatchObject({ enabled: false, command: "", says: READY_NO_SETUP_SAYS });
    for (const own of [OWN, { command: "", patterns: ".env" }]) {
      expect(readyRow({ readyWorktree: null }, none, 0, own)).toMatchObject({ enabled: true, says: READY_OFF_SAYS });
      expect(keepReadyField({ readyWorktree: null }, true, none, own)).toEqual({ keepReady: { setupCommand: null } });
    }
    expect(keepReadyField({ readyWorktree: null }, true, none, EMPTY)).toEqual({});
  });
});
