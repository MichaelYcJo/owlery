// layer: process
// The inspection that follows one the base lapsed: the inspected commit had
// taken back work of another work item that its base gained only after the
// inspection (`src/daemon/base-gained.ts`). The branch did not move, so the
// diff since the cleared commit shows nothing at such a path, and the prompt
// names the path and carries its diff from the state the branch and its base
// last shared. The stages run through the chain command, as a pane's session
// calls it, and the prompt of a session the daemon's chain goes on with is
// read from `stage-records.ts#inspectionStage`. Which histories lapse stands
// in `pr-check-base-gained.test.ts`. No case starts an agent.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LAPSED_WITH_BASE_DIFF, LAPSED_WITH_BASE_LINE } from "../src/daemon/chain/base-gained-lines";
import { SHARED_CONFLICT_LINE } from "../src/daemon/chain/shared-conflict-lines";
import { standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { RESUMED_INSPECTION_LINE } from "../src/daemon/session-resume";
import { inspectionStage } from "../src/daemon/stage-records";
import { givenInspection, runSection } from "./chain-roles";
import { commitAll, head, write } from "./chain-work-item";
import { BRANCH, type CommandWorld, commandOn, commandWorld, inspectThrough } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { git } from "./repositories";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Merges `branch` into the checked-out branch in a merge commit, `writes` writing the resolution of a conflict. */
function merge(repo: string, branch: string, writes?: () => void): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", branch], { cwd: repo, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    if (writes === undefined) throw error;
  }
  writes?.();
  commitAll(repo, `chore: merge ${branch}`);
}

/** `BRANCH` holds the commit of the branch `other`, which writes `taken.txt` and `kept.txt`, and takes the first back whole; `main` holds neither. */
const takenBack = world((): CommandWorld => {
  const made = commandWorld();
  const { repo } = made;
  git(repo, "checkout", "--quiet", "main");
  write(repo, "taken.txt", "The first text\n");
  const main = commitAll(repo, "docs: the file both change");
  git(repo, "checkout", "--quiet", "-b", "other");
  write(repo, "taken.txt", "The other work item's text\n");
  write(repo, "kept.txt", "The other work item's own file\n");
  commitAll(repo, "feat: the other work item");
  git(repo, "checkout", "--quiet", BRANCH);
  merge(repo, "main");
  merge(repo, "other");
  write(repo, "taken.txt", "The first text\n");
  return { ...made, main, built: commitAll(repo, "feat: take the other text back") };
});

/** Has `main` take the branch `other`, by a merge commit whose resolution `writes` where one is given, and checks `BRANCH` out again. */
function gains(repo: string, writes?: () => void): void {
  git(repo, "checkout", "--quiet", "main");
  merge(repo, "other", writes);
  git(repo, "checkout", "--quiet", BRANCH);
}

/** The prompts of the inspection the order owes at the head, as `inspectionStage` gives them: the one of a new session, and the one of the session it may go on with. */
async function stageAt(repo: string) {
  const standing = await standingOf(repo, join(repo, DIRECTORY), head(repo), "main", "head");
  const step = stepOwed(standing);
  if (step.is !== "inspection") throw new Error(`the order owes ${step.is}, and no inspection`);
  return inspectionStage({ worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) }, standing, step, { named: "main", commit: null, reads: "main", branch: "main" });
}

describe("the inspection after one the base lapsed", () => {
  it("is owed on the commit the last one cleared, names each path the base's gain lapsed and carries its diff, on a new session and on a resumed one, and holds once it cleared against the base that gained the work (S11, S15)", async () => {
    const on = await commandOn(cleanups, { world: takenBack });
    const cleared = await inspectThrough(on);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    gains(on.repo);
    const gained = git(on.repo, "rev-parse", "main").trim();

    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "inspection", run: 2, commit: cleared, target: `${cleared} against main@${gained}` });
    const prompt = read(owed.prompt);
    expect(prompt).toContain(`run 1 of \`${DIRECTORY}/inspection.md\` cleared \`${cleared}\`, and that inspection lapsed since, with the base at the paths named below\n`);
    expect(prompt).not.toContain("a commit after it lapsed that inspection");
    expect(prompt).toContain(`\n${LAPSED_WITH_BASE_LINE}\n- \`taken.txt\`\nThe changes since`);
    expect(prompt).toContain("\nThe branch changed no path since the commit run 1 cleared.\n");
    const diff = prompt.slice(prompt.indexOf(LAPSED_WITH_BASE_DIFF));
    expect(diff).toContain("\n-The other work item's text\n+The first text\n");
    // The diff is of the lapsed paths alone, and not of the branch's other work.
    expect(diff.match(/^diff --git .*$/gmu)).toEqual(["diff --git a/taken.txt b/taken.txt"]);

    const { prompt: fresh, mayResume } = await stageAt(on.repo);
    expect(mayResume?.prompt.shown).toContain(RESUMED_INSPECTION_LINE);
    for (const each of [fresh, mayResume!.prompt]) {
      expect(each.shown).toContain(`\n${LAPSED_WITH_BASE_LINE}\n- \`taken.txt\`\nThe changes since`);
      expect(each.diff).toContain(`${LAPSED_WITH_BASE_DIFF}:\n\ndiff --git a/taken.txt b/taken.txt\n`);
    }

    await on.said(["inspect", on.answer("inspection-2.md", runSection(givenInspection(prompt))), "--inspected-by", "agent-second", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
  }, 60_000);

  it("says in both prompts that the shared commits conflict at a path the base's gain lapsed, where they do (S14, S15)", async () => {
    const on = await commandOn(cleanups, { world: takenBack });
    git(on.repo, "checkout", "--quiet", "main");
    write(on.repo, "taken.txt", "The base's text\n");
    commitAll(on.repo, "docs: the base changes it too");
    git(on.repo, "checkout", "--quiet", BRANCH);
    merge(on.repo, "main", () => write(on.repo, "taken.txt", "The branch's text\n"));
    await inspectThrough(on);
    gains(on.repo, () => write(on.repo, "taken.txt", "Both texts\n"));
    const { prompt, mayResume } = await stageAt(on.repo);
    for (const { shown } of [prompt, mayResume!.prompt]) {
      expect(shown).toContain(`\n${LAPSED_WITH_BASE_LINE}\n- \`taken.txt\`\n`);
      expect(shown).toContain(SHARED_CONFLICT_LINE);
      expect(shown.slice(shown.indexOf(SHARED_CONFLICT_LINE))).toContain("`taken.txt`");
    }
  }, 60_000);
});
