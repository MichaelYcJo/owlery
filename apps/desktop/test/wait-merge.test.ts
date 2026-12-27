// layer: daemon
// The line of a build that waits for the work of another work item here, while
// the merge of that one is the one the person gave Owlery (#2017, H1): the
// build is at work while Owlery can make that merge by itself, waits for the
// person while only they can let it go or its routing gives the merge to them,
// and is at work again from the merge to the hold's next turn. The case runs on
// the world of `heavy-merge-cases.ts` with its stand-in for `gh`, so nothing
// reaches GitHub. Which holds only the person ends stands in
// `pull-request-owed.test.ts` and `base-bring-up.test.ts`, and what the line
// reads of each state in `line-state.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";
import { workItemDirectory } from "../src/daemon/decision-record";
import { withStep } from "../src/daemon/decision-record-text";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { heldGit } from "./chain-run";
import { NOW, commitAll, head, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { committed } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { BASE, cleanups } from "./watch-merge-cases";

it("waits for the person while a step they have not taken holds the merge the build waits for, is at work once they took it, waits while the routing gives the merge to them, and stays at work once that merge is made, before the hold reads it (#2017, H1, round 2)", async () => {
  const w = await committed([], (record) => {
    writeFileSync(record, withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }));
    writeFileSync(join(record, "..", "issue.md"), issueText(7));
    git(join(record, ".."), "add", "--", "issue.md");
  });
  const build = w.workItems[1]!;
  const records = relative(build.worktree, workItemDirectory(build.worktree, branchOf(build)) ?? "");
  write(build.worktree, `${records}/frame/plan.md`, "# Plan\n\n```iadd\nbuild-after: #7\n```\n");
  commitAll(build.worktree, "docs: build after the first work");
  const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; pullRequest: PullRequest | null }[] }[] };
  Object.assign(store.repositories[0]!.workItems.find(({ id }) => id === build.id)!, { pullRequest: null, chain: { state: "rested", says: "The build waits.", stages: [], since: NOW, waits: "prerequisites" } satisfies Chain });
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  const c = await w.window();
  const lines = () => [w.first.id, build.id].map((id) => c.workItem(id)?.state?.is);
  const waited = () => c.workItem(build.id)?.chain?.waitsFor;

  // The daemon's first reads of the branch and of the pull request find the inspection and the step left, and the first work item's own line stays as it is.
  await c.until(() => (lines()[0] === "cleared" && c.workItem(w.first.id)?.pullRequest?.heldForPerson === true && waited() !== undefined ? true : undefined));
  expect([lines(), waited()]).toMatchObject([["cleared", "waiting"], [{ issue: 7, workItems: [w.first.id], person: true }]]);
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
