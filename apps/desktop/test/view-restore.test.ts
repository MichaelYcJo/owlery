// layer: logic
// What the restore dialog says of the plan of a restore of a work item whose
// folder an archive removed, and what its restore sends
// (`src/renderer/view/restore.ts`).
import { describe, expect, it } from "vitest";
import { restoreDialog, restoreRequest } from "../src/renderer/view/restore";
import type { RestorePlan } from "../src/shared/protocol-work-item";
import { signOf } from "../src/shared/unseen-text";

const PLAN: RestorePlan = { folder: "/w/project/fix-the-login-bug", blocked: null, moved: null, kept: { changed: 2, deleted: 1, staged: 1, untracked: 2, ignored: 1 }, setupCommand: "pnpm install", includes: false, stamp: "plan" };
const FROM = "1111111aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const TO = "2222222bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

describe("the restore dialog", () => {
  it("names the folder the worktree comes back to, what it puts back in the archive dialog's words, and the setup's command last", () => {
    expect(restoreDialog(PLAN)).toEqual({
      lead: "The worktree comes back at the folder it had:",
      folder: "/w/project/fix-the-login-bug",
      puts: "Puts back 2 changed files, 1 deleted file, 1 staged change, 2 untracked files and 1 ignored file.",
      moved: null,
      hooksSay: null,
      hooks: null,
      setupSays: "Then runs the repository's setup command:",
      setupCommand: "pnpm install",
      enabled: true,
    });
    expect(restoreDialog({ ...PLAN, includes: true, setupCommand: null })).toMatchObject({ setupSays: "Copies the ignored files the setup names from the main checkout.", setupCommand: null });
    expect(restoreDialog({ ...PLAN, includes: true })).toMatchObject({ setupSays: "Copies the ignored files the setup names from the main checkout. Then runs the repository's setup command:", setupCommand: "pnpm install" });
    expect(restoreDialog({ ...PLAN, setupCommand: null })).toMatchObject({ setupSays: null, setupCommand: null });
    expect(restoreDialog({ ...PLAN, setupCommandFrom: "unapproved" })).toMatchObject({ setupSays: "This command does not run, since you have not approved it. The repository's settings approve it:", setupCommand: "pnpm install", enabled: true });
    expect(restoreDialog({ ...PLAN, setupCommandFrom: "approved" })).toMatchObject({ setupSays: "Then runs the repository's setup command:" });
    expect(restoreDialog({ ...PLAN, kept: { changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 } }).puts).toBe("Puts back no file: the archive kept none, and the branch holds the work.");
  });

  it("names the archived commit and the tip of a branch that moved since the archive, by their short hashes, and says a branch that is gone is made again", () => {
    expect(restoreDialog({ ...PLAN, moved: { from: FROM, to: TO } }).moved).toBe("The branch moved since the archive, from 1111111 to 2222222. The worktree comes back on 2222222, with the kept files laid over it.");
    expect(restoreDialog({ ...PLAN, moved: { from: FROM, to: null } }).moved).toBe("The branch is gone since the archive, so the restore makes it again at the archived commit 1111111.");
  });

  it("says why the restore cannot run in the place of the lead, with Restore off, and that it is read while the plan has not arrived", () => {
    expect(restoreDialog({ ...PLAN, blocked: "The branch b is checked out in /w/other, so the restore cannot check it out." })).toMatchObject({ lead: "The branch b is checked out in /w/other, so the restore cannot check it out.", folder: null, enabled: false });
    expect(restoreDialog(null)).toEqual({ lead: "Reading what the restore puts back.", folder: null, puts: "", moved: null, hooksSay: null, hooks: null, setupSays: null, setupCommand: null, enabled: false });
  });

  it("names each hook git runs as it makes the folder, a line each with a sign for a character a person cannot see, and nothing where git runs none or a daemon of an earlier build names none", () => {
    expect(restoreDialog({ ...PLAN, hooks: ["/w/project/.git/hooks/post-checkout"] })).toMatchObject({ hooksSay: "As it makes the folder, git runs this hook, which can run files of the branch:", hooks: "/w/project/.git/hooks/post-checkout" });
    expect(restoreDialog({ ...PLAN, hooks: ["hook.lint.command = lint\u202e --all", "/w/project/.git/hooks/post-checkout"] })).toMatchObject({ hooksSay: "As it makes the folder, git runs these hooks, which can run files of the branch:", hooks: `hook.lint.command = lint${signOf("\u202e")} --all\n/w/project/.git/hooks/post-checkout` });
    expect(restoreDialog({ ...PLAN, hooks: [] })).toEqual(restoreDialog(PLAN));
  });

  it("sends the stamp of the plan the person read, the setup's command it showed, and the size of the setup's pane", () => {
    expect(restoreRequest(PLAN, { cols: 100, rows: 30 })).toEqual({ stamp: "plan", setupCommand: "pnpm install", cols: 100, rows: 30 });
  });
});
