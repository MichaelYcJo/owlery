// layer: daemon
// The line of a build that waits for the work of another work item here, while
// the merge of that one is the one the person gave Owlery (#2017, H1): the
// build is at work while Owlery can make that merge by itself, waits for the
// person while only they can let it go or its routing gives the merge to them,
// and is at work again from the merge to the hold's next turn; where GitHub's
// head is not the branch's; and where a closing release holds the merge. The cases run on
// the world of `heavy-merge-cases.ts` with its stand-in for `gh`, so nothing
// reaches GitHub. Which holds only the person ends stands in
// `pull-request-owed.test.ts` and `base-bring-up.test.ts`, and what the line
// reads of each state in `line-state.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { expect, it } from "vitest";
import { workItemDirectory } from "../src/daemon/decision-record";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { heldGit } from "./chain-run";
import { NOW, commitAll, head, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { DECISION, committed } from "./heavy-merge-cases";
import { closeOf, heldRelease, latestRelease, writeRelease } from "./held-release";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { BASE, cleanups } from "./watch-merge-cases";

/** The world of `committed`, whose first work item is of issue #7 and holds the record given, and whose second rests with a build that waits for that issue; and `lines`, the two lines' states as the client given holds them, and `waited`, what the build then waits for. */
async function waiting(record: string) {
  const w = await committed([], (at) => {
    writeFileSync(at, record);
    writeFileSync(join(at, "..", "issue.md"), issueText(7));
    git(join(at, ".."), "add", "--", "issue.md");
  });
  const build = w.workItems[1]!;
  const records = relative(build.worktree, workItemDirectory(build.worktree, branchOf(build)) ?? "");
  write(build.worktree, `${records}/frame/plan.md`, "# Plan\n\n```iadd\nbuild-after: #7\n```\n");
  commitAll(build.worktree, "docs: build after the first work");
  const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; pullRequest: PullRequest | null }[] }[] };
  Object.assign(store.repositories[0]!.workItems.find(({ id }) => id === build.id)!, { pullRequest: null, chain: { state: "rested", says: "The build waits.", stages: [], since: NOW, waits: "prerequisites" } satisfies Chain });
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  type Read = Pick<Awaited<ReturnType<typeof w.window>>, "workItem">;
  return { ...w, build, lines: (c: Read) => [w.first.id, build.id].map((id) => c.workItem(id)?.state?.is), waited: (c: Read) => c.workItem(build.id)?.chain?.waitsFor };
}

/** Release 0.8.0 closing on `release/x`, with its own merge given to Owlery. */
const OWLERYS = heldRelease({ answers: { ...heldRelease().answers, releaseMerge: { by: "owlery", words: releaseMergeWords("owlery", "main"), at: NOW } } });
/** A record that holds no merge: a decision no one called heavy. */
const RECORD = withDecision("", { ...DECISION, heavy: null });

it("waits for the person while a step they have not taken holds the merge the build waits for, is at work once they took it, waits while the routing gives the merge to them, and stays at work once that merge is made, before the hold reads it (#2017, H1, round 2)", async () => {
  const w = await waiting(withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }));
  const { build } = w;
  const c = await w.window();
  const lines = () => w.lines(c);
  const waited = () => w.waited(c);

  // The daemon's first reads of the branch and of the pull request find the inspection and the step left, which the first work item's own line waits on too (#2016, H1).
  await c.until(() => (lines()[0] === "waiting" && c.workItem(w.first.id)?.pullRequest?.personHold === "step" && waited() !== undefined ? true : undefined));
  expect([lines(), waited()]).toMatchObject([["waiting", "waiting"], [{ issue: 7, workItems: [w.first.id], person: true }]]);
  // The daemon reads GitHub again once the branch moves, and would find a head Owlery did not send, so that read is held from here to the merge: the lists alone say that the step is taken and what the routing gives.
  expect(await c.asked({ type: "readLists", requestId: 3 })).toMatchObject({ type: "done" });
  w.gh.set("view-held-1");
  const { worktree } = w.first;
  const sent = head(worktree);
  expect(await c.asked({ type: "markStepTaken", requestId: 1, workItemId: w.first.id, stepId: 1 })).toMatchObject({ type: "done" });
  await c.until(() => (lines()[1] === "working" ? true : undefined));
  expect([lines(), waited()?.map(({ person }) => person)]).toEqual([["cleared", "working"], [undefined]]);

  // The routing at the head takes the merge back from Owlery, and gives it again, each cleared by an inspection of its own, once Owlery's own commit of the step stands.
  await c.until(() => ((c.workItem(w.first.id)?.branchHead ?? sent) !== sent ? true : undefined));
  const committedIn = (file: string, change: (text: string) => string): void => {
    writeFileSync(join(w.at.folder, file), change(readFileSync(join(w.at.folder, file), "utf8")));
    git(worktree, "commit", "--quiet", "-m", `docs: change ${file}`, "--", relative(worktree, join(w.at.folder, file)));
  };
  for (const [merge, line] of [["the person", "waiting"], ["Owlery", "working"]] as const) {
    committedIn("routing.md", (text) => text.replace(/^\| Merge \|.*$/mu, `| Merge | ${merge} |`));
    committedIn("inspection.md", (text) => text.replace(/^target: [0-9a-f]+/mu, `target: ${head(worktree)}`));
    await c.until(() => (c.workItem(w.first.id)?.branchHead === head(worktree) ? true : undefined));
    expect(lines(), merge).toEqual(["cleared", line]);
  }

  // The merge is made, and the hold's turn that follows it is held at its read of the base.
  const turn = heldGit(cleanups, w.made.base, `[ "$1 $4" = 'rev-parse refs/heads/${BASE}^{commit}' ]`);
  w.gh.set("merged-1");
  w.gh.set("view-released-1");
  expect(await c.asked({ type: "readLists", requestId: 2 })).toMatchObject({ type: "done" });
  await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
  await until(() => (turn.waiting() ? true : undefined), "the hold's read of the base after the merge, held");
  expect([lines(), c.workItem(build.id)?.chain?.waits]).toEqual([["finished", "working"], "prerequisites"]);
  turn.release();
  await c.until(() => (c.workItem(build.id)?.chain?.waits === undefined ? true : undefined));
});

it("is at work while GitHub has still to take the head Owlery pushed, and waits for the person where GitHub holds a commit the branch does not, as one pushed from elsewhere (#2017, round 3)", async () => {
  const w = await waiting(RECORD);
  const { first, build } = w;
  // GitHub names a commit the branch's head holds, as before it took the push.
  w.gh.set("head-1", git(first.worktree, "rev-parse", "HEAD~1").trim());
  const c = await w.window();
  await c.until(() => (c.workItem(first.id)?.pullRequest?.held?.startsWith("The pull request's head") === true && w.lines(c)[0] === "cleared" && w.waited(c) !== undefined ? true : undefined));
  expect([w.lines(c), w.waited(c)]).toMatchObject([["cleared", "working"], [{ issue: 7, workItems: [first.id] }]]);
  expect(w.waited(c)?.[0]).not.toHaveProperty("person");

  w.gh.set("head-1", "d".repeat(40));
  expect(await c.asked({ type: "readLists", requestId: 1 })).toMatchObject({ type: "done" });
  await c.until(() => (c.workItem(first.id)?.pullRequest?.held?.startsWith("The pull request's head ddddddd") === true ? true : undefined));
  // Nothing here pushes or takes that commit, so the first work item's own line waits for the person too (#2016, H1's head).
  expect([w.lines(c), w.waited(c), c.workItem(first.id)?.pullRequest?.personHold, c.workItem(build.id)?.chain?.waits]).toMatchObject([["waiting", "waiting"], [{ issue: 7, workItems: [first.id], person: true }], "head", "prerequisites"]);
});

it.each([
  ["waits for the person where the release that holds the merge keeps its own merge with them", heldRelease(), "waits for your merge", "waiting"],
  ["is at work where Owlery makes the merge of the release that holds it", OWLERYS, "exited with code 97", "working"],
  ["waits for the person where that release's settle waited for them, though the close's next read of GitHub fails", { ...OWLERYS, state: "open", close: closeOf({ pullRequest: null, holdsSince: NOW, says: "The settle waits for your merge.", heldForPerson: true }) } satisfies Release, "exited with code 97", "waiting"],
])("%s (#2017, round 3)", async (_, release, says, line) => {
  const w = await waiting(RECORD);
  writeRelease(dirname(w.file), release);
  const c = await w.window({ releaseClose: true });
  // GitHub is read again once the close's first read ended, so the hold is the one that read left.
  await c.until(() => (latestRelease(c.messages)?.close?.says?.includes(says) === true ? true : undefined));
  expect(await c.asked({ type: "readLists", requestId: 1 })).toMatchObject({ type: "done" });
  await c.until(() => (c.workItem(w.first.id)?.pullRequest?.releaseHold === "0.8.0" && w.lines(c)[0] === "cleared" && w.waited(c) !== undefined ? true : undefined));
  expect(w.lines(c)).toEqual(["cleared", line]);
});
