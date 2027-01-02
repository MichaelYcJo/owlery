// layer: daemon
// A person's word that a build starts without some of the work it waits for
// (#1248, H2 and H3, scenarios S2, S3 and S5 to S9), as the daemon takes it
// from a client's `startBuildWithout`: the commit of the plan's block and of
// `routing.md`, the chain that rests on or starts once, and the words it
// refuses. Beside it stands the wait's list after a commit a person makes by
// hand. Each case starts a daemon as `daemon-wait-cases.ts#waiting` gives it.
// Every stage runs on the fake adapter, so no case starts an agent or reaches
// GitHub. What the word decides from values stands in `wait-word.test.ts`,
// and a person's stop of the chain in `daemon-wait-stop.test.ts`.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { START_WITHOUT_SUBJECT } from "../src/daemon/chain/record-names";
import { NOT_WAITING_SAYS } from "../src/daemon/wait-word";
import { builds, commitInspection } from "./chain-roles";
import { heldGit } from "./chain-run";
import { type Cleanups, TODAY, TRAILER, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { commitsIn, newest } from "./daemon-route-commit-cases";
import { heldGit as heldAnswer } from "./daemon-run";
import { GROUNDS, MERGED, PLAN, ROUTING, planNaming, waitOn, waiting } from "./daemon-wait-cases";
import { branchOf, git } from "./repositories";
import { REFUSED_COMMIT } from "./signing-program";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Awaits the refusal of a word, and holds that the branch, the worktree and the chain stand as they stood before it and no session started. */
async function refused(stood: Awaited<ReturnType<typeof waiting>>, act: () => Promise<unknown>, message: string): Promise<void> {
  const [at, stands, chain] = [head(stood.worktree), status(stood.worktree), stood.c.workItem(1)?.chain];
  expect(await act()).toMatchObject({ type: "error", message });
  expect([head(stood.worktree), status(stood.worktree), stood.c.workItem(1)?.chain, stood.started.length]).toEqual([at, stands, chain, 0]);
}

describe("a person's word that a build starts without work it waits for (#1248)", () => {
  it("takes one issue out in one commit of the plan and the routing alone, and the chain rests on with the sentence and the list of the issue left, a merged issue in neither (S1, S2, S4)", async () => {
    const { c, worktree, word, plan, started } = await waiting(cleanups);
    expect(c.workItem(1)?.chain).toMatchObject({ state: "rested", waits: "prerequisites", ...waitOn(7, 8) });
    const count = commitsIn(worktree);
    expect(await word([7])).toMatchObject({ type: "done" });
    const chain = await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? c.workItem(1)?.chain : undefined));
    expect(chain).toMatchObject({ state: "rested", waits: "prerequisites", ...waitOn(8) });
    expect([commitsIn(worktree) - count, newest(worktree), status(worktree)]).toEqual([1, { subject: START_WITHOUT_SUBJECT, body: TRAILER, paths: [PLAN, ROUTING] }, []]);
    expect(plan()).toBe(planNaming("#8 #9"));
    expect(readFileSync(join(worktree, ROUTING), "utf8")).toContain(`\nChanged ${TODAY} by the person, in the work item's view: the build starts without waiting for #7. Grounds: ${GROUNDS}\n`);
    expect(started).toEqual([]);
  });

  it("starts the chain once where the word takes out each issue that holds the build, leaves the merged one in the block, and refuses a second word behind it and one while the chain runs (S3, S7)", async () => {
    let finish = (): void => {};
    const building = new Promise<void>((resolve) => (finish = resolve));
    cleanups.push(() => finish());
    const { c, worktree, word, plan, started } = await waiting(cleanups, {
      crafter: async (cwd, prompt) => {
        await building;
        return builds(cwd, prompt);
      },
    });
    const count = commitsIn(worktree);
    const answers = await Promise.all([word([7, 8]), word([8, 7])]);
    expect(answers.map(({ type }) => type)).toEqual(["done", "error"]);
    await until(() => (started.length > 0 ? true : undefined), "the build's session");
    expect(await word([7])).toMatchObject({ type: "error", message: NOT_WAITING_SAYS });
    expect([commitsIn(worktree) - count, plan()]).toEqual([1, planNaming("#9")]);
    expect(c.workItem(1)?.chain).not.toHaveProperty("waitsFor");
    finish();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("starts the chain once where the work left in the block merges after the word (S7)", async () => {
    const { c, made, gh, word, started } = await waiting(cleanups, { pullRequest: { ...MERGED, state: "open" }, restMs: 100 });
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 3 ? true : undefined));
    expect(c.workItem(1)?.state).toMatchObject({ is: "waiting", why: "prerequisites" });
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await c.until(() => (JSON.stringify(c.workItem(1)?.chain?.waitsFor?.map(({ issue }) => issue)) === "[9]" ? true : undefined));
    // Once the word took out the issues no work item is of, the line waits on for the one whose pull request only the person merges (#2017, S13).
    expect([c.workItem(1)?.state, c.workItem(1)?.chain?.waitsFor, c.workItem(2)?.state?.is]).toMatchObject([{ is: "waiting", why: "prerequisites" }, [{ issue: 9, workItems: [2], person: true }], "finished"]);
    expect(started).toEqual([]);
    gh.answer("view", { out: JSON.stringify({ number: 1, url: MERGED.url, state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: git(made.repo, "rev-parse", "main").trim() }, statusCheckRollup: [] }) });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("waits for the person where the work item the build waits for is cleared and its routing gives Owlery a merge the person did not choose in the window (#2017, H1, S13)", async () => {
    const { c, workItems, word } = await waiting(cleanups, { pullRequest: { ...MERGED, state: "open" } });
    const other = workItems[1]!;
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? true : undefined));
    commitInspection(other.worktree, { workItem: "1795388700-merged-work", branch: branchOf(other), base: other.baseCommit, route: { route: "whole", destination: "merge", answered: "Answered in the case." } });
    await c.until(() => (c.workItem(2)?.state?.is === "cleared" ? true : undefined));
    expect([c.workItem(2)?.route?.destination, c.workItem(1)]).toMatchObject(["merge", { state: { is: "waiting", why: "prerequisites" }, chain: { waitsFor: [{ issue: 9, person: true }] } }]);
  });

  it("refuses a word with no grounds, with an issue the block does not name or the build does not wait for, and on a work item with no chain whose pull request merged, and writes nothing (S5)", async () => {
    const stood = await waiting(cleanups);
    await refused(stood, () => stood.word([7], "  "), "Nothing was written: say why the build starts without that work.");
    await refused(stood, () => stood.word([7, 12]), `Nothing was written: ${PLAN} does not name #12 among the work its build is built after.`);
    await refused(stood, () => stood.word([9]), "Nothing was written: the build does not wait for #9.");
    await refused(stood, () => stood.word([7], GROUNDS, 2), "Nothing was written: the work item's pull request #1 merged, so no build of it is left to start.");
    await refused(stood, () => stood.word([7], GROUNDS, 99), "no work item 99");
  });

  it("refuses a word where the plan or the routing holds a change no commit holds, and where the worktree is not on the work item's branch, and leaves the change as it stands (S5)", async () => {
    const stood = await waiting(cleanups);
    for (const path of [PLAN, ROUTING]) {
      const text = readFileSync(join(stood.worktree, path), "utf8");
      write(stood.worktree, path, `${text}\nA person's line.\n`);
      await refused(stood, () => stood.word([7]), `Nothing was written: ${path} holds a change no commit holds. Commit it or take it back first.`);
      expect(readFileSync(join(stood.worktree, path), "utf8")).toBe(`${text}\nA person's line.\n`);
      write(stood.worktree, path, text);
    }
    git(stood.worktree, "checkout", "--quiet", "--detach");
    await refused(stood, () => stood.word([7]), `Nothing was written: the worktree is not on the branch ${stood.workItems[0]?.branch ?? ""}.`);
  });

  it("refuses a word on work whose pull request merged while its chain waited, with the merge, also where the merge is read while git answers what the word asked (#2074, S7)", async () => {
    const says = "Nothing was written: the work item's pull request #1 merged, so no build of it is left to start.";
    const merged = await waiting(cleanups, { own: MERGED });
    await merged.turned();
    await refused(merged, () => merged.word([7]), says);

    const stood = await waiting(cleanups, { own: { ...MERGED, state: "open" }, restMs: 100 });
    await stood.turned();
    const held = heldGit(cleanups, stood.made.base, 'case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") true;; *) false;; esac');
    const first = stood.word([7]);
    await until(() => (held.waiting() ? true : undefined), "the word's read of the paths no commit holds, held");
    stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: MERGED.url, state: "MERGED", isDraft: false, headRefOid: MERGED.head, baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: git(stood.made.repo, "rev-parse", "main").trim() }, statusCheckRollup: [] }) });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.state === "merged" ? true : undefined));
    await refused(stood, () => (held.release(), first), says);
  });

  it("refuses a word whose plan a person edited, or whose work item an archive took, while git answered what the word asked (S5)", async () => {
    const stood = await waiting(cleanups);
    const answered = 'case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") true;; *) false;; esac';
    const edited = heldAnswer(stood.made.base, answered, true);
    const first = stood.word([7]);
    await until(() => (edited.waiting() ? true : undefined), "the word's read of the paths no commit holds, answered and held");
    expect(stood.inTurn()).toBe(true);
    // The read's answer came before the edit, so it lists no change, and the text read again after it does.
    write(stood.worktree, PLAN, planNaming("#7 #8"));
    edited.release();
    expect(await first).toMatchObject({ type: "error", message: `Nothing was written: ${PLAN} holds a change no commit holds. Commit it or take it back first.` });
    expect(stood.plan()).toBe(planNaming("#7 #8"));
    git(stood.worktree, "checkout", "--quiet", "--", PLAN);

    const at = head(stood.worktree);
    const archived = heldGit(cleanups, stood.made.base, answered);
    const second = stood.word([7]);
    await until(() => (archived.waiting() ? true : undefined), "the second word's read of the paths no commit holds, held");
    const archive = stood.c.asked({ type: "archiveWorkItem", requestId: 900, id: 1, running: { panes: [], headless: [] } });
    await stood.c.until(() => (stood.c.workItem(1)?.archivedAt == null ? undefined : true));
    archived.release();
    expect(await second).toMatchObject({ type: "error", message: "Nothing was written: work item 1 is archived, restore it first." });
    expect([(await archive).type, head(stood.worktree), stood.started.length]).toEqual(["done", at, 0]);
  });

  it("leaves both files as they stood where git refuses the commit, answers with git's reason and starts no chain, and takes the same word again (S6)", async () => {
    const stood = await waiting(cleanups);
    refuseOnce(stood.worktree, START_WITHOUT_SUBJECT);
    const texts = () => [PLAN, ROUTING].map((path) => readFileSync(join(stood.worktree, path), "utf8"));
    const before = texts();
    // The commit names no folder of the person's machine (#2163), and each file is read against the text it then wrote.
    const grounds = `That work is done, as ${stood.worktree}/notes.md says.`;
    await refused(stood, () => stood.word([7, 8], grounds), `The build was not started without that work, since the commit that records it failed: ${REFUSED_COMMIT}`);
    expect(texts()).toEqual(before);
    expect(await stood.word([7], grounds)).toMatchObject({ type: "done" });
    expect(newest(stood.worktree).subject).toBe(START_WITHOUT_SUBJECT);
    expect(texts()[1]).toContain("Grounds: That work is done, as notes.md says.\n");
  });

  it("puts both files back where the program that signs the commit changed their white space alone before it refused, and gives git's reason alone (S6)", async () => {
    const stood = await waiting(cleanups);
    const text = (path: string): string => readFileSync(join(stood.worktree, path), "utf8");
    const before = [text(PLAN), text(ROUTING)];
    // The program takes about 2 s in the slowed run, and the word's answer comes after it.
    const slow = process.env.OWLERY_TEST_SLOW === "1" ? "sleep 2; " : "";
    refuseOnce(stood.worktree, START_WITHOUT_SUBJECT, `${slow}perl -0pi -e 's/without waiting for/without\\n  waiting for/' ${ROUTING}; printf '\\n\\n' >> ${PLAN}; grep -c '^  waiting for' ${ROUTING} >&2`);
    expect(await stood.word([7])).toMatchObject({ type: "error", message: `The build was not started without that work, since the commit that records it failed: error: 1\n${REFUSED_COMMIT.slice("error: ".length)}` });
    expect([text(PLAN), text(ROUTING), status(stood.worktree)]).toEqual([...before, []]);
  });

  it("leaves a file that holds other words once the commit is refused, or that cannot be written back, byte for byte as it stands, and names it with the word's change and git's reason (S6)", async () => {
    const stood = await waiting(cleanups);
    const text = (path: string): string => readFileSync(join(stood.worktree, path), "utf8");
    const kept = join(stood.made.base, "left-by-the-program");
    mkdirSync(kept);
    const frame = join(stood.worktree, PLAN, "..");
    cleanups.push(() => chmodSync(frame, 0o755));
    const [waits, routing] = [planNaming("#7 #8"), text(ROUTING)];
    const twin = (line: string): string => `${waits}\n~~~\nbuild-after: ${line}\n~~~\n`;
    const wrote = (path: string): string => `printf 'The program wrote this.\\n' >> ${path}`;
    const holds: Record<string, string> = {
      [PLAN]: `in ${PLAN}, the line "build-after: #7", which read "build-after: #7 #8" before`,
      [ROUTING]: `in ${ROUTING}, the line that opens "Changed ${TODAY} by the person, in the work item's view: the build starts without waiting for #8."`,
    };
    // What each row is, the plan and the routing the branch holds, what the program that signs the commit does before it refuses, and the files left as it left them.
    const rows: { is: string; plan: string; routing: string; does: string; left: string[] }[] = [
      { is: "both files with a line of the program's", plan: waits, routing, does: `${wrote(PLAN)}; ${wrote(ROUTING)}`, left: [PLAN, ROUTING] },
      { is: "a plan that quotes the block's old line", plan: twin("#7 #8"), routing, does: wrote(PLAN), left: [PLAN] },
      { is: "a plan whose block the program put back", plan: waits, routing, does: `perl -pi -e 's/^build-after: #7$/build-after: #7 #8/' ${PLAN}; ${wrote(PLAN)}`, left: [PLAN] },
      { is: "a plan that quotes the word's new line, whose block the program changed", plan: twin("#7"), routing, does: `perl -0pi -e 's/build-after: #7\\n/build-after: #12\\n/' ${PLAN}`, left: [PLAN] },
      { is: "a routing with no grounds, where the word writes their heading too", plan: waits, routing: routing.replace(/\n## Why this way[\s\S]*$/u, ""), does: wrote(ROUTING), left: [ROUTING] },
      { is: "a plan whose folder takes no write", plan: waits, routing, does: `chmod 555 '${frame}'`, left: [PLAN] },
      { is: "files the program put back itself", plan: waits, routing, does: [PLAN, ROUTING].map((path) => `git show HEAD:${path} > ${path}`).join("; "), left: [] },
    ];
    for (const row of rows) {
      write(stood.worktree, PLAN, row.plan);
      write(stood.worktree, ROUTING, row.routing);
      if (status(stood.worktree).length > 0) commitAll(stood.worktree, `docs: ${row.is}`);
      refuseOnce(stood.worktree, START_WITHOUT_SUBJECT, `${row.does}; cp ${PLAN} "${kept}/plan-left"; cp ${ROUTING} "${kept}/routing-left"`);
      const answer = await stood.word([8]);
      chmodSync(frame, 0o755);
      const [them, files] = row.left.length === 1 ? ["it as it stands", "the file"] : ["them as they stand", "the files"];
      const message =
        row.left.length === 0
          ? `The build was not started without that work, since the commit that records it failed: ${REFUSED_COMMIT}`
          : `The build was not started without that work. ${row.left.join(" and ")} changed while the commit that records it ran, or could not be written back, so Owlery left ${them}. Owlery's own change can still stand there: ${row.left.map((path) => holds[path]).join("; ")}. Undo that change, or take ${files} back, before you commit. The commit failed: ${REFUSED_COMMIT}`;
      expect(answer, row.is).toMatchObject({ type: "error", message });
      const stays = (path: string, name: string, before: string): string => (row.left.includes(path) ? readFileSync(join(kept, name), "utf8") : before);
      expect([text(PLAN), text(ROUTING)], row.is).toEqual([stays(PLAN, "plan-left", row.plan), stays(ROUTING, "routing-left", row.routing)]);
      git(stood.worktree, "checkout", "--quiet", "--", PLAN, ROUTING);
    }
    expect(stood.started).toEqual([]);
    expect(await stood.word([8])).toMatchObject({ type: "done" });
  });

  it("asks for the read of the wait by itself, where no read of the branch finds the commit", async () => {
    const { daemon, word, started } = await waiting(cleanups);
    // The read of a branch asks for the wait's read too, at a new head, so it finds none here.
    daemon["parts"].reads.readBranch = () => Promise.resolve(false);
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (started.length > 0 ? true : undefined), "the build's session");
  });

  it("starts the chain at the next daemon's start where the daemon ended after the commit and before it read the wait again (S8)", async () => {
    const stood = await waiting(cleanups);
    // The list of the records at the word's commit is held, which the hold's read of the plan asks, so the daemon closes with the wait unread.
    const held = heldGit(cleanups, stood.made.base, `case "$*" in "ls-tree -r -t -z ${head(stood.worktree)} "*) false;; "ls-tree -r -t -z "*) true;; *) false;; esac`);
    expect(await stood.word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (held.waiting() ? true : undefined), "the read of the wait after the word's commit, held");
    const closing = stood.close();
    held.release();
    await closing;
    expect([stood.storedChain()?.state, stood.storedChain()?.waits, stood.started.length]).toEqual(["rested", "prerequisites", 0]);
    const next = await stood.restart();
    await next.until(() => (next.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(stood.started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("stops the chain with what refused its start where nothing holds the build after the word, and does not say that other work merged (S9)", async () => {
    const stood = await waiting(cleanups);
    write(stood.worktree, "loose.txt", "A change no commit holds.\n");
    expect(await stood.word([7, 8])).toMatchObject({ type: "done" });
    const chain = await stood.c.chain(1, "stopped");
    expect(chain.says).toMatch(/^The chain did not start again after its wait for the work its build is built after\. .*loose\.txt/u);
    expect(chain).not.toHaveProperty("waitsFor");
    expect([newest(stood.worktree).paths, status(stood.worktree), stood.started.length]).toEqual([[PLAN, ROUTING], ["?? loose.txt"], 0]);
  });
});

describe("the list of a wait after a commit made by hand (#1248)", () => {
  it("is written again once the daemon reads the branch's new head, and the chain starts where the commit left nothing that holds the build", async () => {
    const { c, worktree, started } = await waiting(cleanups);
    write(worktree, PLAN, planNaming("#8 #9"));
    commitAll(worktree, "docs: wait for less");
    const chain = await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? c.workItem(1)?.chain : undefined));
    expect([chain, started]).toMatchObject([{ state: "rested", ...waitOn(8) }, []]);
    write(worktree, PLAN, planNaming("none"));
    commitAll(worktree, "docs: wait for nothing");
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });
});
