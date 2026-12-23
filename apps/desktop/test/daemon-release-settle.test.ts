// layer: daemon
// The settle the daemon starts in its read of a release's close
// (`src/daemon/daemon-release-settle.ts` and its call in
// `src/daemon/daemon-release-close.ts`, #239, `frame/design.md` A2, A4, A5,
// A7 and A9 to A16): with the repository's setting on, once each work item of
// the release has merged and no pull request is open into its branch, the
// daemon pushes the settle's branch and opens its pull request once and only
// once, the release's row says what the settle waits for or why it stopped,
// and the close goes on once the person merged it; with the setting off,
// nothing of that happens. Where the records root names the repository's
// version files, the settle's commit moves them to the release's number, a
// move alone starts a settle, and a version that cannot move stops it with
// its sentence (#1698's `frame/design.md` H4, S1, S2, S4 and S6). The release stands on the integration branch
// `release/next`, where a release this build opens stands (#1672's S1). Every daemon runs on the fake adapter, on a copy of
// one repository whose remote is a bare repository beside it, with a
// stand-in for the person's `gh` of `release-settle-world.ts`, so no case
// reaches GitHub. What the settle decides stands in `release-settle.test.ts`,
// and its reach to git and `gh` in `release-settle-github.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MergeTurns } from "../src/daemon/merge-turns";
import { settleBranch, settleSays } from "../src/daemon/release-settle";
import { RELEASES_FILE } from "../src/daemon/releases";
import { stopsSays } from "../src/daemon/version-files";
import { type ListedRelease, type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { BRANCH, NOW, RELEASE, SETTLE_TITLE, T, WORK, named, pullLine, reviewsOf, routing, settling, urlOf, versionTip, write } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { pause } from "./waits";

/** The close's sentence of a release that waits for the settle of `1-a`. */
const WAITS_FOR_SETTLE = "Waits for the settle of the release: agentory/threads/1-a stands on `release/next`, and a settle removes it. With the main checkout on `release/next` and level with the remote, press \"Settle the records…\" in the repository's menu and push the commit it makes, or turn on \"Settle a release once its work has merged\" in the repository's settings.";

/** Pushes a tip of the release's branch at which `1-a` declares that branch, so the removal keeps it as that branch's own work while the close still counts it unsettled. */
function ownWork(repo: string): void {
  git(repo, "switch", "--quiet", BRANCH);
  write(repo, `${T}/1-a/routing.md`, routing(BRANCH));
  git(repo, "commit", "--quiet", "-am", "docs: the release's own work");
  git(repo, "push", "--quiet", "origin", BRANCH);
  git(repo, "switch", "--quiet", "main");
}

/** The settle's sentence of `1-a` once it declares the release's branch, where the close waits for it. */
const KEEPS_OWN = `Owlery's settle keeps ${T}/1-a (its routing.md declares the branch ${BRANCH}, the release's branch, so it is that branch's own work), which the close of the release waits for, so it starts no settle: mend or remove it by hand.`;

/** The release `RELEASE` with Owlery to merge it into `main` and tag it. */
const OWLERY: Release = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { by: "owlery", words: releaseMergeWords("owlery", "main"), at: NOW } } };

/** The release `RELEASE` read `closing` with its pull request #92 into `main` open. */
const CLOSING: Release = { ...RELEASE, state: "closing", close: { pullRequest: { number: 92, url: urlOf(92) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } };

/** What the close says while it waits for the work item 2 of `addWork`. */
const WAITS_2 = "Waits for the work to merge: a work item with no issue (feat/work-2) has its pull request #1002 open.";

/** Adds a work item to the run folder's store beside the world's own, with its worktree on `feat/work-<id>`, the destination its route answers, and its pull request #1000 + `id` open into the release's branch, and where `merge` is given, commits a routing on its branch whose row `Merge` holds that answer. The case lists the pull request among those into the branch (`openInto`). */
function addWork(w: Awaited<ReturnType<typeof settling>>, { id, destination, createdAt = NOW, merge }: { id: number; destination: "merge" | "pull-request"; createdAt?: number; merge?: "Owlery" | "the person" }): void {
  const stored = join(w.base, "run", "repositories.json");
  const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const [work] = store.repositories[0]!.workItems;
  const branch = `feat/work-${String(id)}`;
  const worktree = join(w.root, `work-${String(id)}`);
  git(w.repo, "worktree", "add", "--quiet", "-b", branch, worktree, "main");
  if (merge !== undefined) {
    write(worktree, "agentory/README.md", `${MARKER}\n`);
    write(worktree, `${T}/${String(id)}-more/routing.md`, `${routing(branch)}| Merge | ${merge} |\n`);
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", "docs: the routing");
  }
  w.set(`branch-${String(1000 + id)}`, BRANCH);
  w.set(`base-${String(1000 + id)}`, BRANCH);
  store.repositories[0]!.workItems.push({ ...work, id, createdAt, worktree, branch, route: { route: "whole", destination, answeredAt: NOW }, pullRequest: { ...(work!.pullRequest as object), number: 1000 + id, url: urlOf(1000 + id), state: "open" } });
  writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
}

/** Commits a routing of the branch given, whose row `Merge` holds the answer, in one more directory of the records on the branch the worktree stands on. */
function addRouting(worktree: string, directory: string, branch: string, merge: "Owlery" | "the person"): void {
  write(worktree, `${T}/${directory}/routing.md`, `${routing(branch)}| Merge | ${merge} |\n`);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "docs: one more routing");
}

/** Marks the world's own work item archived in the run folder's store. */
function archiveWork(w: Awaited<ReturnType<typeof settling>>): void {
  const stored = join(w.base, "run", "repositories.json");
  const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  store.repositories[0]!.workItems[0]!.archivedAt = NOW;
  writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
}

/** Has the stand-in list the pull requests of those numbers open into the release's branch, beside the world's merged one. */
const openInto = (w: Awaited<ReturnType<typeof settling>>, ...numbers: number[]): void => w.set(`pulls-${named(BRANCH)}`, `${[WORK, ...numbers.map((number) => pullLine(number, `feat: work ${String(number)}`, "open"))].join("\n")}\n`);

/** Pushes one more commit to the release's branch, as the merge of other work makes it. */
function tipMoved(repo: string): void {
  git(repo, "switch", "--quiet", BRANCH);
  write(repo, "more.txt", "more of the release's work\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "feat: more work");
  git(repo, "push", "--quiet", "origin", BRANCH);
  git(repo, "switch", "--quiet", "main");
}

describe("the settle the daemon starts in a release's close", () => {
  it("pushes the settle's branch and opens its pull request once the release's work merged, opens no second one at later reads, after a restart or with its releases lost, and the close opens the release's pull request once the person merged the settle's (A4, A8, A9, A12)", async () => {
    const w = await settling();
    // The remote keeps the run folder's releases as they stood when a branch came to it, so the case reads what was stored before the push.
    const atPush = join(w.base, "at-push");
    standIn(join(w.remote, "hooks", "pre-receive"), `cat > /dev/null\ncp '${join(w.base, "run", RELEASES_FILE)}' '${atPush}'`);
    const clone = () => [git(w.repo, "rev-parse", "HEAD"), git(w.repo, "for-each-ref", "refs/heads"), git(w.repo, "--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all")];
    const before = clone();
    const first = await w.start();
    const waits = "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.";
    const opened = await first.release((release) => release.close?.says === waits);
    expect(opened.state).toBe("open");
    // The hold on the merges into the release's branch stood before the settle's branch was pushed (#1739's H1).
    expect(opened.close?.holdsSince).toBe(NOW);
    expect(JSON.parse(readFileSync(atPush, "utf8"))).toMatchObject({ releases: [{ state: "open", close: { holdsSince: NOW } }] });
    // The settle's commit is one on the tip that removes `1-a` alone, on its own branch, and the clone's checkout, index and branches stand as they were.
    const commit = w.remoteAt(w.settle);
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", commit).trim()).toBe(`${commit} ${w.tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", w.tip, commit).trim()).toBe(`D\t${T}/1-a/routing.md`);
    expect(clone()).toEqual(before);
    expect(w.opened(w.settle)).toEqual([expect.stringMatching(new RegExp(`^pr create --head ${w.settle} --title ${SETTLE_TITLE} --body-file \\S+ --base release/next$`, "u"))]);
    expect(w.body(w.settle)).toMatch(new RegExp(`^Owlery opened this pull request to settle release 0\\.8\\.0: [^\\n]*\\n[\\s\\S]*\\n## Directories it removes\\n\\n- \`${T}/1-a\`\\n\\n## Directories it keeps\\n\\n- \`${T}/2-b\`\\n  - Line 3 of \`decisions\\.md\`: \`\`question 2 is open; asks: May the run push the branch to \`origin\`\\?\`\`$`, "u"));
    // Three more reads, each of which finds the settle's pull request open, push nothing and open nothing.
    const reads = w.reads();
    await first.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    expect(first.latest()?.close?.says).toBe(waits);
    // The read that opened the pull request kept its sentence, and no read said anything else.
    expect(first.said()).toEqual([waits]);
    await first.d.close();
    w.forget();
    const second = await w.start();
    await second.release((release) => release.close?.says === waits);
    const again = w.reads();
    await second.c.until(() => (w.reads() >= again + 2 ? true : undefined));
    expect(second.latest()?.close?.says).toBe(waits);
    expect(w.opened(w.settle)).toHaveLength(1);
    expect(w.remoteAt(w.settle)).toBe(commit);
    // The person merges the settle's pull request, so the release's branch moves to its commit and reads settled.
    git(w.remote, "update-ref", `refs/heads/${BRANCH}`, commit);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: urlOf(91), state: "MERGED" }]));
    w.closePull(91, true);
    const closing = await second.release((release) => release.state === "closing" && release.close?.says !== null);
    expect(closing.close?.says).toBe("The release's pull request #92 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.");
    expect(w.opened(BRANCH)).toEqual([expect.stringMatching(/^pr create --head release\/next --title Release 0\.8\.0 --body-file \S+ --base main$/u)]);
    expect(w.opened(w.settle)).toHaveLength(1);
    // The person kept the release's merge, so no read judged Owlery's merge of the settle's pull request (#1107's A2).
    expect(w.calls().filter((call) => call.startsWith(`pr view ${urlOf(91)}`) || call.startsWith("pr merge") || call.startsWith("repo view"))).toEqual([]);
  });

  it("starts no settle with the repository's setting off, and the release says what the close says (A2)", async () => {
    const w = await settling({ settles: false });
    const run = await w.start();
    const waits = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(waits.close?.says).toBe(WAITS_FOR_SETTLE);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.latest()?.close?.says).toBe(WAITS_FOR_SETTLE);
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([]);
    expect(git(w.remote, "for-each-ref", "refs/heads/settle")).toBe("");
  });

  it("names the release branch's own work apart with the reason both settles keep it, and names no way to settle it, with the repository's setting off (#139's A12)", async () => {
    const w = await settling({ settles: false });
    ownWork(w.repo);
    const run = await w.start();
    const waits = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(waits.close?.says).toBe(`Waits for the records of the release: ${T}/1-a (its routing.md declares the branch ${BRANCH}, the release's branch, so it is that branch's own work) stands on \`${BRANCH}\`, and no settle removes it: mend or remove it by hand on that branch and push the change.`);
  });

  it("asks nobody to turn the repository's setting on where it is on and the close's own sentence shows, as at a read that finds the settle's pull request merged before the tip that merge made (#139's A13)", async () => {
    const w = await settling();
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: urlOf(91), state: "MERGED" }]));
    const run = await w.start();
    const waits = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(waits.close?.says).toBe(`Waits for the settle of the release: ${T}/1-a stands on \`${BRANCH}\`, and Owlery's settle removes it.`);
  });

  it("says that the settle did not start with the words of a call that failed and tries again, takes the branch it pushed before a gh that failed and opens the pull request, and with the setting turned off leaves that pull request open and says what the close says (A10, A14, A16)", async () => {
    const w = await settling();
    w.set("fail-list", "HTTP 502: Bad Gateway\n");
    w.set("fail-create", "HTTP 502: Bad Gateway\n");
    const run = await w.start();
    await run.release((release) => release.close?.says === "Owlery could not start the settle of release 0.8.0, and tries again at the next read: gh pr list exited with code 1: HTTP 502: Bad Gateway.");
    await run.release((release) => release.close?.says === "Owlery could not start the settle of release 0.8.0, and tries again at the next read: gh pr create exited with code 1: HTTP 502: Bad Gateway.");
    const opened = await run.release((release) => release.close?.says?.startsWith("Owlery opened the pull request #91") === true);
    expect(opened.state).toBe("open");
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", w.remoteAt(w.settle)).trim()).toBe(`${w.remoteAt(w.settle)} ${w.tip}`);
    // The stand-in notes the opening that failed and the one that opened #91.
    expect(w.opened(w.settle)).toHaveLength(2);
    run.c.send({ type: "setRepository", requestId: 1, id: 1, settlesReleases: false });
    await run.c.message("done", (m) => m.requestId === 1);
    const off = await run.release((release) => release.close?.says?.startsWith("Waits for the pull requests") === true);
    expect(off.close?.says).toBe(`Waits for the pull requests open into \`release/next\` to merge or close: #91 (${SETTLE_TITLE}).`);
    expect(w.calls().filter((call) => call.startsWith("pr ") && !call.startsWith("pr list") && !call.startsWith("pr create"))).toEqual([]);
  });

  it("stops at the settle's pull request of the tip closed without a merge, and at a branch of the settle's name that holds another commit, and pushes and opens nothing over either (A10, A11)", async () => {
    const w = await settling();
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    const run = await w.start();
    await run.release((release) => release.close?.says === "The settle's pull request #88 was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand.");
    expect(w.remoteAt(w.settle)).toBe("");
    w.set(`listed-${named(w.settle)}`, "[]");
    git(w.repo, "push", "--quiet", "origin", `${w.tip}:refs/heads/${w.settle}`);
    await run.release((release) => release.close?.says === `The branch \`${w.settle}\` stands on the remote origin at ${w.tip.slice(0, 7)}, which is no settle of the tip ${w.tip.slice(0, 7)}, so Owlery pushed nothing over it: remove the branch, or settle the records by hand.`);
    expect(w.remoteAt(w.settle)).toBe(w.tip);
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
  });

  it("starts no settle where the removal removes nothing at the tip, and the release says that the settle keeps the directory the close waits for, with the reason it keeps it (A7)", async () => {
    const w = await settling();
    ownWork(w.repo);
    const run = await w.start();
    const kept = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(kept.close?.says).toBe(KEEPS_OWN);
    expect(kept.close && "holdsSince" in kept.close).toBe(false);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([KEEPS_OWN]);
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
    expect(git(w.remote, "for-each-ref", "refs/heads/settle")).toBe("");
  });

  it("says, for a closing release whose tip holds only a directory the removal keeps, that the settle keeps it and that the release's pull request waits for the person's merge where the person kept it, and that the close waits for it where Owlery holds the merge (A7, A13)", async () => {
    // Under the person's merge nothing of the close waits for `1-a`, so the sentence goes on to the one that the release's pull request waits for that merge.
    const w = await settling({ release: CLOSING });
    w.set("branch-92", BRANCH);
    ownWork(w.repo);
    const run = await w.start();
    const keeps = `Owlery's settle keeps ${T}/1-a (its routing.md declares the branch ${BRANCH}, the release's branch, so it is that branch's own work), so it starts no settle: mend or remove it by hand before you merge the release's pull request. The release's pull request #92 waits for your merge into \`main\`, then for the tag \`v0.8.0\` on its merge commit.`;
    const said = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(said.close?.says).toBe(keeps);
    expect(said.state).toBe("closing");
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([keeps]);
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
    expect(git(w.remote, "for-each-ref", "refs/heads/settle")).toBe("");
    // Where Owlery holds the merge, the read before that merge waits for `1-a`, so the sentence is the one of the close's own read, and nothing is merged.
    const owlery = await settling({ release: { ...CLOSING, answers: { ...CLOSING.answers, releaseMerge: { by: "owlery", words: releaseMergeWords("owlery", "main"), at: NOW } } } });
    owlery.set("branch-92", BRANCH);
    ownWork(owlery.repo);
    const held = await owlery.start();
    await held.release((release) => release.close?.says === KEEPS_OWN);
    const before = owlery.reads();
    await held.c.until(() => (owlery.reads() >= before + 2 ? true : undefined));
    expect(held.said()).toEqual([KEEPS_OWN]);
    expect(owlery.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr create"))).toEqual([]);
  });

  it("lifts the hold on the merges into the release's branch while the settle's pull request of a closing release's tip reads closed without a merge, at each read though the release's own pull request is open, after a restart too, and begins it again once the settle's is open again (#1739's A6, A9)", async () => {
    const w = await settling({ release: { ...CLOSING, close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
    w.set("branch-92", BRANCH);
    const listed = (state: string) => w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state }]));
    listed("CLOSED");
    for (const start of ["the first daemon", "the one after it"]) {
      const run = await w.start();
      await run.release((release) => release.close?.holdsSince === null && release.close.says?.startsWith("The settle's pull request #88 was closed") === true);
      const reads = w.reads();
      await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
      // Of every list a daemon sent, none carries a hold that began after the first that carries it lifted.
      expect([...new Set(run.holds())], start).toEqual(start === "the first daemon" ? [NOW - 1, null] : [null]);
      if (start === "the first daemon") await run.d.close();
      else {
        listed("OPEN");
        expect((await run.release((release) => typeof release.close?.holdsSince === "number")).state).toBe("closing");
      }
    }
  });

  it("starts the settle of a closing release's tip while the release's pull request waits for the person's merge, and says that pull request waits once the settle's merged (A13)", async () => {
    // The release's pull request #92 into `main` opened before the tip that holds `1-a` reached the release's branch, as where a work item made later for the release merged after it.
    const w = await settling({ release: { ...CLOSING, close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
    w.set("branch-92", BRANCH);
    const run = await w.start();
    const waits = "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.";
    const said = await run.release((release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(said.close?.says).toBe(waits);
    expect(said.state).toBe("closing");
    // Two more reads keep the settle's sentence in the place of the one that says the release's pull request waits.
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([waits]);
    const commit = w.remoteAt(w.settle);
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", commit).trim()).toBe(`${commit} ${w.tip}`);
    // The person merges the settle's pull request, so the release's branch reads settled and its pull request waits for the person's merge again.
    git(w.remote, "update-ref", `refs/heads/${BRANCH}`, commit);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: urlOf(91), state: "MERGED" }]));
    w.closePull(91, true);
    await run.release((release) => release.close?.says === "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.");
    expect(w.opened(w.settle)).toHaveLength(1);
    expect(w.opened(BRANCH)).toEqual([]);
    // The hold on the merges into the release's branch keeps the clock at which it began through each read (#1739's H1).
    expect([...new Set(run.holds())]).toEqual([NOW - 1]);
  });

  it("keeps the hold lifted once the branch moved past the tip whose settle's pull request a person closed, while other work is open into it (#1739's A6)", async () => {
    const w = await settling({ release: CLOSING });
    w.set("branch-92", BRANCH);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    const run = await w.start();
    await run.release((release) => release.close?.holdsSince === null);
    // One of the pull requests that waited merges, and another is still open.
    w.set(`pulls-${named(BRANCH)}`, `${WORK}\n${pullLine(85, "feat: more work", "open")}\n`);
    tipMoved(w.repo);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    expect(run.latest()?.close?.holdsSince).toBeNull();
    expect(run.holds().filter((since) => typeof since === "number")).toEqual([]);
  });

  it("keeps the hold the settle's closed pull request lifted over a restart after the branch moved past that tip, and with the setting turned off, so the release waits for the delegated work it was stopped for, names it and merges nothing (#1739's A6c)", async () => {
    const w = await settling({ release: { ...OWLERY, state: "closing", close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
    w.set("branch-92", BRANCH);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    addWork(w, { id: 2, destination: "merge" });
    openInto(w, 1002);
    const waits = "Waits for the work to merge: a work item with no issue (feat/work-2) has its pull request #1002 open.";
    const first = await w.start();
    await first.release((release) => release.close?.holdsSince === null && release.close.says === waits);
    await first.d.close();
    tipMoved(w.repo);
    const run = await w.start();
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    expect([run.said(), [...new Set(run.holds())]]).toEqual([[waits], [null]]);
    run.c.send({ type: "setRepository", requestId: 1, id: 1, settlesReleases: false });
    await run.c.message("done", (m) => m.requestId === 1);
    const off = w.reads();
    await run.c.until(() => (w.reads() >= off + 3 ? true : undefined));
    expect([run.said(), [...new Set(run.holds())]]).toEqual([[waits], [null]]);
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr create"))).toEqual([]);
  });

  it("begins the hold the settle's closed pull request lifted again once the person who kept the release's merge turns the setting off, while the release's pull request waits for that merge (#1739's H1)", async () => {
    const w = await settling({ release: CLOSING });
    w.set("branch-92", BRANCH);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    const run = await w.start();
    await run.release((release) => release.close?.holdsSince === null);
    run.c.send({ type: "setRepository", requestId: 1, id: 1, settlesReleases: false });
    await run.c.message("done", (m) => m.requestId === 1);
    const held = await run.release((release) => typeof release.close?.holdsSince === "number");
    expect([held.state, held.close?.liftedBy]).toEqual(["closing", undefined]);
    // A lifted hold that names no pull request begins again there too, as one lifted for want of work before the person took the release's merge back.
    const unnamed = await settling({ settles: false, release: { ...CLOSING, close: { ...CLOSING.close!, holdsSince: null } } });
    unnamed.set("branch-92", BRANCH);
    await (await unnamed.start()).release((release) => typeof release.close?.holdsSince === "number");
  });

  it("keeps the hold lifted where the release's pull request opens again while the settle's of the tip reads closed, also once the branch moved past that tip, and begins it again where it opens again at a tip whose settle has none (#1739's A6)", async () => {
    const w = await settling({ release: CLOSING });
    w.set("branch-92", BRANCH);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    // Once the hold is lifted this work counts again and has not merged, so no read of the settle begins the hold or lifts it from then on.
    addWork(w, { id: 2, destination: "merge" });
    openInto(w, 1002);
    const run = await w.start();
    const waits = (release: ListedRelease): boolean => release.close?.says?.startsWith("The release's pull request #92 waits") === true;
    const releaseClosed = (release: ListedRelease): boolean => release.close?.says?.startsWith("The release's pull request #92 was closed") === true;
    /** Waits until the newest lists carry the release as `where` takes it. */
    const newest = (where: (release: ListedRelease) => boolean) => run.c.until(() => (where(run.latest()!) ? true : undefined));
    await newest((release) => release.close?.holdsSince === null && waits(release));
    w.set("closed-92", "");
    await newest(releaseClosed);
    w.drop("closed-92");
    await newest(waits);
    // The settle's closed pull request keeps the hold lifted also once the branch moved past its tip.
    tipMoved(w.repo);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    expect(run.holds().filter((since) => typeof since === "number")).toEqual([]);
    w.set("closed-92", "");
    await newest(releaseClosed);
    w.drop("closed-92");
    await newest((release) => typeof release.close?.holdsSince === "number");
  });

  it("lifts the hold of a closing release that no work item is left to close with, once, also where its pull request was closed and opened again before (#1739's A6d)", async () => {
    const w = await settling({ release: { ...OWLERY, state: "closing", close: { ...CLOSING.close!, holdsSince: null, liftedBy: "release" } } });
    w.set("branch-92", BRANCH);
    archiveWork(w);
    const run = await w.start();
    await run.release((release) => release.close?.holdsSince === null && release.close.says === "No work item of this release is left that is not archived, so there is nothing to close.");
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    // The pull request that opened again began the hold once, and no later read began another.
    expect(run.holds().filter((since, at, all) => since !== all[at - 1])).toEqual([null, NOW, null]);
  });

  it("lifts the hold of an open release whose merge the person kept where no work item is left to close with, and keeps it where the release's pull request waits for that merge (#1739's A6d)", async () => {
    const close = { ...CLOSING.close!, holdsSince: NOW - 1 };
    const open = await settling({ release: { ...RELEASE, close: { ...close, pullRequest: null } } });
    archiveWork(open);
    await (await open.start()).release((release) => release.close?.holdsSince === null);
    const closing = await settling({ release: { ...CLOSING, close } });
    closing.set("branch-92", BRANCH);
    archiveWork(closing);
    const run = await closing.start();
    await run.c.until(() => (closing.reads() >= 3 ? true : undefined));
    expect([run.latest()?.state, [...new Set(run.holds())]]).toEqual(["closing", [NOW - 1]]);
  });

  it("lifts the hold where the view of the settle's pull request reads it closed without a merge, which the list still read open, and asks no merge (#1739's A6)", async () => {
    const w = await settling({ release: OWLERY });
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "OPEN" }]));
    w.set("branch-88", BRANCH);
    w.set("base-88", BRANCH);
    w.set("closed-88", "");
    const run = await w.start();
    await run.release((release) => release.close?.holdsSince === null);
    expect(w.calls().filter((call) => call.startsWith("pr merge"))).toEqual([]);
  });

  it("holds before it opens the release's pull request where the settle's pull request for the tip reads closed without a merge and the close waits for nothing of that settle, and keeps that hold at later reads, also while other work is open into the branch (#1739's H1, A6b)", async () => {
    const w = await settling();
    // At this tip the settle would have a settler rewrite the memo of `2-b`, and the close waits for nothing.
    git(w.repo, "switch", "--quiet", BRANCH);
    write(w.repo, `${T}/2-b/gaps.md`, "# Closing memo\n");
    git(w.repo, "rm", "--quiet", "-r", `${T}/1-a`);
    git(w.repo, "add", "--all");
    git(w.repo, "commit", "--quiet", "-m", "docs: a memo with no block");
    git(w.repo, "push", "--quiet", "origin", BRANCH);
    git(w.repo, "switch", "--quiet", "main");
    const settle = settleBranch("0.8.0", w.remoteAt(BRANCH));
    w.set(`listed-${named(settle)}`, JSON.stringify([{ number: 88, url: urlOf(88), state: "CLOSED" }]));
    const run = await w.start();
    await run.release((release) => release.state === "closing" && release.close?.says?.startsWith("The release's pull request #91 waits") === true);
    expect(w.calls().filter((call) => call.startsWith(`pr list --head ${settle} `)).length).toBeGreaterThan(0);
    expect(w.atCreate(91)).toMatchObject([{ state: "open", close: { holdsSince: NOW } }]);
    // Pull request #85, which nobody gave Owlery to merge, holds the close at the same tip, and the settle's closed one lifts nothing.
    w.set(`pulls-${named(BRANCH)}`, `${WORK}\n${pullLine(85, "feat: more work", "open")}\n`);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
    // No list a daemon sent carries the hold lifted.
    expect([...new Set(run.holds())].filter((since) => since !== undefined)).toEqual([NOW]);
  });

  it("leaves out, while the release holds, the delegated work and its pull request, of the release and of none, and waits for the work whose merge the person kept, in the window or in the routing its branch commits, which it names (#1739's A4, A5, H2)", async () => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "Owlery" });
    // Its branch also holds the records of other work, whose routing says nothing of this one.
    addRouting(join(w.root, "work-2"), "9-other", "feat/other", "the person");
    addWork(w, { id: 3, destination: "merge", createdAt: NOW - 60_000 });
    addWork(w, { id: 4, destination: "pull-request" });
    addWork(w, { id: 5, destination: "merge", merge: "the person" });
    openInto(w, 1002, 1003, 1004, 1005);
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("Waits for") === true);
    expect(run.said()).toEqual(["Waits for the work to merge: a work item with no issue (feat/work-4) has its pull request #1004 open and a work item with no issue (feat/work-5) has its pull request #1005 open."]);
    expect(w.opened(w.settle)).toEqual([]);
    // The person merges #1004 and #1005, and the other two stay open while the release settles, merges and is tagged.
    for (const number of [1004, 1005]) {
      w.set(`merged-${String(number)}`, w.tip);
      w.closePull(number, true);
    }
    await run.release((release) => release.state === "closed");
    expect(w.calls().filter((call) => call.startsWith("merged "))).toEqual(["merged 91", "merged 92"]);
  });

  it.each<[string, (worktree: string, routing: string) => void]>([
    ["whose worktree lacks the routing, deleted and not committed", (worktree, file) => rmSync(join(worktree, file))],
    ["whose worktree's folder is gone", (worktree) => rmSync(worktree, { recursive: true })],
    ["whose worktree stands on another commit", (worktree) => git(worktree, "switch", "--quiet", "--detach", "main")],
    ["whose branch commits a second routing for its name that gives Owlery the merge", (worktree) => addRouting(worktree, "3-again", "feat/work-2", "Owlery")],
  ])("merges nothing of a release beside delegated work whose branch commits a routing that keeps its merge with the person, %s (#1739's H2)", async (_, change) => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "the person" });
    openInto(w, 1002);
    change(join(w.root, "work-2"), `${T}/2-more/routing.md`);
    const run = await w.start();
    // The first sentence the close keeps is the one of its wait, or the case would read a release that went on.
    const first = await run.release((release) => typeof release.close?.says === "string");
    expect(first.close?.says).toBe(WAITS_2);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([WAITS_2]);
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr create"))).toEqual([]);
  });

  describe("on a closing release whose own pull request is open and whose tip is settled, which Owlery merges at the next read that owes it (#1739's H2)", () => {
    /** That release beside the delegated work item 2, whose branch commits a routing with the answer given, or which has no branch and no pull request yet where that is null, on a daemon that has a `git` before the person's own, which fails each call the file `failing` holds a pattern of. */
    async function besideWork(merge: "Owlery" | "the person" | null) {
      const w = await settling({ release: { ...OWLERY, state: "closing", close: { ...CLOSING.close!, holdsSince: NOW - 1 } } });
      git(w.repo, "switch", "--quiet", BRANCH);
      git(w.repo, "rm", "--quiet", "-r", `${T}/1-a`);
      git(w.repo, "commit", "--quiet", "-m", "chore: settle");
      git(w.repo, "push", "--quiet", "origin", BRANCH);
      git(w.repo, "switch", "--quiet", "main");
      w.set("branch-92", BRANCH);
      addWork(w, { id: 2, destination: "merge", ...(merge === null ? {} : { merge }) });
      if (merge === null) {
        git(join(w.root, "work-2"), "switch", "--quiet", "--detach");
        git(w.repo, "branch", "--quiet", "-D", "feat/work-2");
        const stored = join(w.base, "run", "repositories.json");
        const store = JSON.parse(readFileSync(stored, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
        Object.assign(store.repositories[0]!.workItems[1]!, { branch: null, pullRequest: null });
        writeFileSync(stored, JSON.stringify(store), { mode: 0o600 });
      } else openInto(w, 1002);
      const bin = join(w.base, "bin");
      mkdirSync(bin);
      const failing = join(w.base, "failing");
      const path = process.env.PATH ?? "";
      const own = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
      standIn(join(bin, "git"), `if [ -e '${failing}' ] && printf '%s\\n' "$*" | grep -q -E -f '${failing}'; then echo "fatal: refused" >&2; exit 128; fi\nPATH='${path}' exec '${own}' "$@"`);
      vi.stubEnv("PATH", `${bin}:${path}`);
      const run = await w.start();
      const shipped = () => w.calls().filter((call) => call.startsWith("merged ") || call.startsWith("pr create"));
      /** Waits for three more reads of the close. */
      const readsMore = async (): Promise<void> => {
        const reads = w.reads();
        await run.c.until(() => (w.reads() >= reads + 3 ? true : undefined));
      };
      return { w, run, shipped, readsMore, fail: (pattern: string) => writeFileSync(failing, `${pattern}\n`) };
    }
    type Beside = Awaited<ReturnType<typeof besideWork>>;
    /** Removes the work item's worktree and then its branch, as a person clears both by hand. */
    const branchGone = ({ w }: Pick<Beside, "w">): void => {
      git(w.repo, "worktree", "remove", "--force", join(w.root, "work-2"));
      git(w.repo, "branch", "--quiet", "-D", "feat/work-2");
    };
    afterEach(() => vi.unstubAllEnvs());

    it.each<[string, (beside: Beside) => void]>([
      ["git cannot list what the branch's head commits", ({ w, fail }) => fail(`ls-tree .*${git(w.repo, "rev-parse", "feat/work-2").trim()}`)],
      ["git cannot read the objects of the routings at that head", ({ fail }) => fail("cat-file --batch$")],
      ["git cannot read the routing found at that head", ({ fail }) => fail(`:${T}/2-more/routing\\.md$`)],
      ["git cannot read the branch's head", ({ fail }) => fail("rev-parse .*refs/heads/feat/work-2")],
      ["the branch and its worktree are gone", branchGone],
    ])("waits for the delegated work whose committed routing keeps its merge with the person, names it and merges nothing, where %s", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      change(beside);
      await beside.readsMore();
      expect([beside.run.said(), beside.shipped()]).toEqual([[WAITS_2], []]);
    });

    it("ships beside the delegated work whose committed routing gives Owlery the merge, and leaves its pull request open", async () => {
      const { run, shipped } = await besideWork("Owlery");
      await run.release((release) => release.state === "closed");
      expect(shipped()).toEqual(["merged 92"]);
    });

    it("ships beside the delegated work that has no branch yet", async () => {
      const { run, shipped } = await besideWork(null);
      await run.release((release) => release.state === "closed");
      expect([run.said().filter((says) => says.startsWith("Waits for the work")), shipped()]).toEqual([[], ["merged 92"]]);
    });

    it.each<[string, (beside: Beside) => Promise<void> | void]>([
      ["GitHub lists its pull request merged", ({ w }) => w.closePull(1002, true)],
      [
        "its pull request is closed without a merge and the person archives it",
        async ({ w, run, shipped, readsMore }) => {
          w.closePull(1002, false);
          await readsMore();
          expect(shipped()).toEqual([]);
          run.c.send({ type: "archiveWorkItem", requestId: 1, id: 2, running: { panes: [], headless: [] } });
        },
      ],
    ])("ends its wait for work whose branch and worktree are gone once %s", async (_, change) => {
      const beside = await besideWork("the person");
      await beside.run.release((release) => release.close?.says === WAITS_2);
      branchGone(beside);
      await beside.readsMore();
      await change(beside);
      await beside.run.release((release) => release.state === "closed");
      expect(beside.shipped()).toEqual(["merged 92"]);
    });
  });

  it("says that a closing release's pull request waits for the person's merge where its settle does nothing, and reads no settle with the setting off (A2, A5)", async () => {
    const personMerges = "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.";
    // With the setting on and #85 open into the release's branch, the settle does nothing and the close's own steps say what they say, with no reading of whether the close is owed.
    const on = await settling({ release: CLOSING });
    on.set("branch-92", BRANCH);
    on.set(`pulls-${named(BRANCH)}`, `${WORK}\n${pullLine(85, "feat: later work", "open")}\n`);
    const held = await on.start();
    await held.c.until(() => (on.reads() >= 3 ? true : undefined));
    expect(held.said()).toEqual([personMerges]);
    expect(on.remoteAt(on.settle)).toBe("");
    // With the setting off, a read of the closing release reads no pull request into its branch.
    const off = await settling({ settles: false, release: CLOSING });
    off.set("branch-92", BRANCH);
    const run = await off.start();
    await run.c.until(() => (off.calls().filter((call) => call.startsWith(`pr view ${urlOf(92)}`)).length >= 3 ? true : undefined));
    expect(run.said()).toEqual([personMerges]);
    expect(off.reads()).toBe(0);
    expect(off.calls().filter((call) => call.startsWith("pr list") || call.startsWith("pr create"))).toEqual([]);
  });

  it("holds the settle while the release's work has not merged and while a pull request is open into the release's branch, the settle's of an earlier tip among them, and starts it on the tip's own branch once that one closed (A5, A13)", async () => {
    const w = await settling({ open: true });
    const earlier = settleBranch("0.8.0", "0".repeat(40));
    w.set(`pulls-${named(BRANCH)}`, `${WORK}\n${pullLine(85, SETTLE_TITLE, "open")}\n`);
    w.set(`listed-${named(earlier)}`, JSON.stringify([{ number: 85, url: urlOf(85), state: "OPEN" }]));
    const run = await w.start();
    await run.release((release) => release.close?.says === "Waits for the work to merge: a work item with no issue (feat/work) has its pull request #1001 open.");
    expect(w.calls().filter((call) => call.startsWith("pr list") || call.startsWith("pr create"))).toEqual([]);
    // The watch reads #1001 merged, and the close is read again.
    w.set("merged-1001", w.tip);
    await run.release((release) => release.close?.says === `Waits for the pull requests open into \`release/next\` to merge or close: #85 (${SETTLE_TITLE}).`);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
    expect(w.remoteAt(w.settle)).toBe("");
    // Neither the work nor the open pull request the close waited for began a hold on the merges into the branch (#1739's A6).
    expect(run.latest()?.close && "holdsSince" in run.latest()!.close!).toBe(false);
    w.closePull(85, false);
    await run.release((release) => release.close?.says === "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.");
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", w.remoteAt(w.settle)).trim()).toBe(`${w.remoteAt(w.settle)} ${w.tip}`);
    expect(git(w.remote, "for-each-ref", "--format=%(refname)", "refs/heads/settle")).toBe(`refs/heads/${w.settle}\n`);
  });
});

describe("the settle that moves the version (#1698's `frame/design.md` H4)", () => {
  const WAITS = "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.";
  const MOVED = ["## Files whose version it moves", "", "- `VERSION`: from `0.7.1-next` to `0.8.0`", "- `app/package.json`: from `0.7.1-next` to `0.8.0`"].join("\n");

  it("starts a settle for a move alone, at a tip where the close waits for no directory, whose one commit on the tip writes the number into each version file, takes the branch it pushed before a gh that failed, names each file in its body, and lets the close go on once the person merged it (S1, S7)", async () => {
    const w = await settling();
    const tip = versionTip(w, "0.7.1-next", true);
    // The first opening fails after the push, so the next read takes the branch it pushed, which holds the move, as the settle of the tip.
    w.set("fail-create", "HTTP 502: Bad Gateway\n");
    const run = await w.start();
    await run.release((release) => release.close?.says === "Owlery could not start the settle of release 0.8.0, and tries again at the next read: gh pr create exited with code 1: HTTP 502: Bad Gateway.");
    await run.release((release) => release.close?.says === WAITS);
    const settle = settleBranch("0.8.0", tip);
    const commit = w.remoteAt(settle);
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", commit).trim()).toBe(`${commit} ${tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, commit).trim().split("\n")).toEqual(["M\tVERSION", "M\tapp/package.json"]);
    expect(git(w.remote, "show", `${commit}:VERSION`)).toBe("0.8.0\n");
    expect(git(w.remote, "show", `${commit}:app/package.json`)).toBe('{\n  "name": "app",\n  "version": "0.8.0"\n}\n');
    expect(git(w.remote, "log", "-1", "--format=%s", commit).trim()).toBe("chore: move the version to 0.8.0");
    expect(w.body(settle)).toContain(`\n\nIts one commit writes the release's number 0.8.0 into each file below, which names an older version, and removes no work record. It writes no rule change into the policy documents.\n\n${MOVED}\n\n## Directories it keeps\n`);
    // The person merges the settle's pull request, so the release's branch holds the number and the close opens the release's pull request.
    git(w.remote, "update-ref", `refs/heads/${BRANCH}`, commit);
    w.set(`listed-${named(settle)}`, JSON.stringify([{ number: 91, url: urlOf(91), state: "MERGED" }]));
    w.closePull(91, true);
    await run.release((release) => release.state === "closing");
    expect(w.opened(BRANCH)).toHaveLength(1);
    expect(w.opened(settle)).toHaveLength(2);
  });

  it("stops with the version file's sentence and pushes and opens nothing where a file names a version that is not older, at each read, and starts once a change into the branch mends it (S4)", async () => {
    const w = await settling();
    const stopped = versionTip(w, "1.0.0");
    const run = await w.start();
    const says = settleSays.stopped(stopsSays("VERSION", "1.0.0", "0.8.0"), BRANCH);
    await run.release((release) => release.close?.says === says);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([says]);
    expect(run.latest()?.close && "holdsSince" in run.latest()!.close!).toBe(false);
    expect(git(w.remote, "for-each-ref", "refs/heads/settle")).toBe("");
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
    expect(w.remoteAt(settleBranch("0.8.0", stopped))).toBe("");
    // A pull request into the branch moves the version back to the marker, and the next read starts the settle of the new tip, which removes `1-a` and moves the version.
    const tip = versionTip(w, "0.7.1-next");
    await run.release((release) => release.close?.says === WAITS);
    const commit = w.remoteAt(settleBranch("0.8.0", tip));
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, commit).trim().split("\n")).toEqual(["M\tVERSION", `D\t${T}/1-a/routing.md`, "M\tapp/package.json"]);
    expect(git(w.remote, "log", "-1", "--format=%s", commit).trim()).toBe("chore: settle the released work records and move the version to 0.8.0");
  });

  it("merges the settle's pull request that removes and moves where the person gave Owlery the release's merge, and tags a tree that names the tag's version (S2, S6)", async () => {
    const w = await settling({ release: OWLERY });
    const tip = versionTip(w, "0.7.1-next");
    const run = await w.start();
    await run.release((release) => release.state === "closed");
    const settled = w.remoteAt(settleBranch("0.8.0", tip));
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", settled).trim()).toBe(`${settled} ${tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, settled).trim().split("\n")).toEqual(["M\tVERSION", `D\t${T}/1-a/routing.md`, "M\tapp/package.json"]);
    expect(w.calls().filter((call) => call.startsWith("pr merge"))[0]).toBe(`pr merge ${urlOf(91)} --merge --match-head-commit ${settled}`);
    expect(git(w.remote, "show", "refs/tags/v0.8.0:VERSION")).toBe("0.8.0\n");
    expect(git(w.remote, "show", "refs/tags/v0.8.0:app/package.json")).toContain('"version": "0.8.0"');
  });
});

describe("Owlery's merge of the settle's pull request (#1107)", () => {
  const OPENED = "Owlery opened the pull request #91 to settle the release, and merges it into `release/next` once its checks have passed.";
  const MERGED = "Owlery merged the settle's pull request #91 into `release/next`, and the close goes on at its next read.";
  /** The call that reads the base of the pull request of a number again before its merge (`base-again.ts#readBaseAgain`), as the stand-in notes it. */
  const baseAgain = (number: number): string => `pr view ${urlOf(number)} --json baseRefName`;

  it("merges the settle's pull request at the settle's commit, right after it read its base again, where the person gave Owlery the release's merge, and the close opens, merges and tags the release's pull request with no act of the person and no sentence that a merge waits for the person (A1, A9, H1, H2)", async () => {
    const w = await settling({ release: OWLERY });
    const run = await w.start();
    const closed = await run.release((release) => release.state === "closed");
    const settled = w.remoteAt(w.settle);
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", settled).trim()).toBe(`${settled} ${w.tip}`);
    // The release's branch is the merge of the settle's commit, and `main` the merge of that branch.
    const branch = w.remoteAt(BRANCH);
    expect(git(w.remote, "rev-parse", `${branch}^1`, `${branch}^2`).trim().split("\n")).toEqual([w.tip, settled]);
    expect(git(w.remote, "rev-parse", "refs/heads/main^2").trim()).toBe(branch);
    expect(closed.close?.mergeCommit).toBe(w.remoteAt("main"));
    const calls = w.calls();
    expect(calls.filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(91)} --merge --match-head-commit ${settled}`, `pr merge ${urlOf(92)} --merge --match-head-commit ${branch}`]);
    const merging = calls.indexOf(`pr merge ${urlOf(91)} --merge --match-head-commit ${settled}`);
    expect(calls[merging - 1]).toBe(baseAgain(91));
    expect(calls).toContain(`api repos/{owner}/{repo}/compare/release/next...${settled}`);
    expect(w.opened(w.settle)).toHaveLength(1);
    expect(run.said()).toEqual([OPENED, MERGED]);
  });

  it("asks no merge while a check runs at the head and while Owlery could not read whether the check inspection judged the work, with none of the merge's reads, while dana's request for changes stands, where the base read again fails or names another base, where GitHub refuses the merge or does not read it merged after it, or where the head is no settle Owlery made, and goes on once the person merged it (A3 to A6, A8, A10)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start();
    const says = (said: string) => run.release((release) => release.close?.says === said);
    await says("A check on the head of the settle's pull request #91 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.");
    expect(w.calls().filter((call) => call.startsWith("repo view") || call.startsWith("api graphql") || call.includes("/compare/") || call.startsWith("pr merge"))).toEqual([]);
    // GitHub lists the status inspection as passed, and its description does not read, so the view does not read the head inspected (#1640).
    w.set("undescribed-91", "");
    w.drop("pending-91");
    await says("Owlery could not read from GitHub whether the check inspection on the head of the settle's pull request #91 judged the work, so it does not merge it until a later read does.");
    expect(w.calls().filter((call) => call.startsWith("repo view") || call.startsWith("api graphql") || call.includes("/compare/") || call.startsWith("pr merge"))).toEqual([]);
    w.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
    w.drop("undescribed-91");
    await says("Owlery holds the merge of the settle's pull request #91 while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it.");
    w.set("base-again-fails-91", "HTTP 502: Bad Gateway");
    w.drop("reviews");
    await says("Owlery could not read the pull request's base again before its merge into release/next, so it does not merge it: gh pr view exited with code 1: HTTP 502: Bad Gateway.");
    w.set("base-again-91", "main");
    w.drop("base-again-fails-91");
    await says("The pull request's base on GitHub is now main, and Owlery judged its merge into release/next, so it does not merge it.");
    w.set("refuse-91", "GraphQL: Base branch was modified. Review and try the merge again.");
    w.drop("base-again-91");
    await says("Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Base branch was modified. Review and try the merge again.");
    // GitHub takes the merge and does not read the pull request merged after it, as where it queues the merge.
    w.set("accept-91", "");
    w.drop("refuse-91");
    await says("GitHub does not read the settle's pull request #91 as merged after Owlery's merge, so the close reads it again.");
    // A person pushes one more commit onto the settle's branch, so its head is no settle Owlery made.
    const settled = w.remoteAt(w.settle);
    const more = git(w.remote, "commit-tree", `${settled}^{tree}`, "-p", settled, "-m", "one more commit").trim();
    git(w.remote, "update-ref", `refs/heads/${w.settle}`, more);
    await says(`The head ${more.slice(0, 7)} of the settle's pull request #91 is not the settle Owlery made of the tip ${w.tip.slice(0, 7)}, so Owlery does not merge it, and it waits for your merge into \`release/next\`.`);
    w.drop("accept-91");
    const asked = w.calls().filter((call) => call.startsWith(`pr merge ${urlOf(91)}`)).length;
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(w.calls().filter((call) => call.startsWith(`pr merge ${urlOf(91)}`))).toHaveLength(asked);
    // The person merges it on GitHub, and the close goes on with no merge of it asked again.
    const merge = git(w.remote, "commit-tree", `${more}^{tree}`, "-p", w.tip, "-p", more, "-m", "Merge pull request #91").trim();
    git(w.remote, "update-ref", `refs/heads/${BRANCH}`, merge);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: urlOf(91), state: "MERGED" }]));
    w.closePull(91, true);
    await run.release((release) => release.state === "closed");
    expect(w.calls().filter((call) => call.startsWith(`pr merge ${urlOf(91)}`))).toHaveLength(asked);
    expect(w.calls().filter((call) => call.startsWith("merged"))).toEqual(["merged 92"]);
  });

  it("asks no merge and fetches no settle's branch where the view reads the settle's pull request merged, which the list read open, as where another daemon merged it and GitHub deleted its branch, and says that it merged (A10)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("A check on the head of the settle's pull request #91") === true);
    // Another daemon merged #91 since the list read it open, and GitHub deleted its branch: the view reads it merged at the head it had, which the remote keeps under another name, and the list still reads it open.
    const settled = w.remoteAt(w.settle);
    git(w.remote, "update-ref", "refs/heads/kept-91", settled);
    w.set("branch-91", "kept-91");
    git(w.remote, "update-ref", "-d", `refs/heads/${w.settle}`);
    w.set("merged-91", settled);
    w.drop("pending-91");
    await run.release((release) => release.close?.says === "The settle's pull request #91 merged into `release/next`, and the close goes on at its next read.");
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view") || call.includes("/compare/") || call === baseAgain(91))).toEqual([]);
  });

  it("keeps the close's sentence of a read that failed, with gh's words, where the view of the settle's pull request fails in a read that judges its merge, and merges it once at a later read (A1)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("A check on the head of the settle's pull request #91") === true);
    w.set("fail-view", "HTTP 502: Bad Gateway\n");
    w.drop("pending-91");
    await run.release((release) => release.close?.says === "Owlery could not read the close of release 0.8.0, and reads it again: gh pr view exited with code 1: HTTP 502: Bad Gateway.");
    await run.release((release) => release.close?.says === MERGED);
    expect(w.calls().filter((call) => call.startsWith(`pr merge ${urlOf(91)}`))).toEqual([`pr merge ${urlOf(91)} --merge --match-head-commit ${w.remoteAt(w.settle)}`]);
  });

  it("merges the settle's pull request only in its turn of the merges into the release's branch, after a merge that took its turn before it has ended (A11)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says?.startsWith("A check on the head of the settle's pull request #91") === true);
    const turns = (run.d as unknown as { parts: { pullRequest: { mergeTurns: MergeTurns } } }).parts.pullRequest.mergeTurns;
    const held = turns.take(w.repo, BRANCH);
    // The turns the daemon takes after the case's, each by its base, so the case reads that the settle's merge waits for its turn.
    const taken: string[] = [];
    const take = turns.take.bind(turns);
    turns.take = (repository, base) => {
      taken.push(base);
      return take(repository, base);
    };
    w.drop("pending-91");
    await run.c.until(() => (taken.includes(BRANCH) ? true : undefined));
    // A wait that measures time on purpose: the merge holds no state while it waits for its turn, so the case gives a merge that did not wait the time it takes, then reads that none came.
    await pause(500, "a merge into the release's branch that did not wait for its turn");
    expect(w.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view") || call.includes("/compare/") || call === baseAgain(91))).toEqual([]);
    held.end();
    await run.release((release) => release.close?.says === MERGED);
  });

  it("takes the merge of the settle as the person's where the answer gave Owlery the release's merge under words that do not grant it (A2)", async () => {
    const w = await settling({ release: { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { by: "owlery", words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet", at: NOW } } } });
    const run = await w.start();
    const waits = "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.";
    await run.release((release) => release.close?.says === waits);
    const reads = w.reads();
    await run.c.until(() => (w.reads() >= reads + 2 ? true : undefined));
    expect(run.said()).toEqual([waits]);
    expect(w.calls().filter((call) => call.startsWith(`pr view ${urlOf(91)}`) || call.startsWith("pr merge") || call.startsWith("repo view"))).toEqual([]);
  });

  it("starts the settle of a closing release's tip that holds work that came later, merges its pull request, then merges and tags the release's pull request once its head holds that merge (A12)", async () => {
    const w = await settling({ release: { ...OWLERY, state: "closing", close: { pullRequest: { number: 92, url: urlOf(92) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } } });
    w.set("branch-92", BRANCH);
    const run = await w.start();
    const closed = await run.release((release) => release.state === "closed");
    const settled = w.remoteAt(w.settle);
    const branch = w.remoteAt(BRANCH);
    expect(git(w.remote, "rev-parse", `${branch}^2`).trim()).toBe(settled);
    expect(w.calls().filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(91)} --merge --match-head-commit ${settled}`, `pr merge ${urlOf(92)} --merge --match-head-commit ${branch}`]);
    expect(closed.close?.mergeCommit).toBe(w.remoteAt("main"));
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0^{commit}").trim()).toBe(w.remoteAt("main"));
    expect(w.opened(BRANCH)).toEqual([]);
    expect(run.said()).toEqual([OPENED, MERGED]);
  });
});
