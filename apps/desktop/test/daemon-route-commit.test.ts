// layer: daemon
// The commit of the person's change of a work item's route in its view
// (`src/daemon/daemon-route.ts`): what it commits, what it waits for, and what
// it writes where the commit cannot be made, a close of the daemon between
// the change and its commit among them, each in the order the running
// daemon makes its reads, writes, commits and messages. What the change and
// its commit decide from what is read stands in `src/daemon/route-change.ts`,
// whose cases are calls in `route-change.test.ts`. No case starts a pane: the
// cases whose change waits for a pane's session or its stage stand in
// `daemon-route-commit-panes.test.ts`. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { routingText } from "../src/daemon/chain/routing";
import { withBranch } from "../src/daemon/routing-declaration";
import { branchOf, git } from "./repositories";
import { client, heldGit, stageWorld, standing } from "./chain-run";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { world } from "./worlds";
import { DIRECTORY, NAME, TODAY, commitAll, head, write } from "./chain-work-item";
import { cleanups, withStoredWorkItems, storedWorlds, logged } from "./daemon-run";
import { NOW, DAY, status, commitsIn, newest, storedItems, onOwlChain, QUICK, CHANGED, declared, change, lastOf, routeRests } from "./daemon-route-commit-cases";
import { STANDS_READ } from "./daemon-record-cases";
import { heldWork } from "./held-work";
import { pause, STATE_MS, until } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles. */
const stored = storedWorlds(["Routed"], ["Declared"], ["Hooked"], ["Undeclared"], ["Under way"], ["Fails held"], ["Changed twice"]);

/** Has a program sign the repository's commits that holds each until the case lets it go, and then refuses it or not: `arrived` counts the commits that reached it, `release` lets the one of that number, from 1, go, and `ends` turns the signing off. */
function heldSigner(made: { base: string; repo: string }, refuses: boolean): { arrived: () => number; release: (commit: number) => void; ends: () => void } {
  const notes = join(made.base, "commits-at-the-signer");
  const go = (commit: number): string => join(made.base, `commit-goes-${String(commit)}`);
  writeFileSync(notes, "");
  const signsNoMore = signsThrough(made.repo, `echo commit >> '${notes}'\nnumber=$(($(wc -l < '${notes}')))\nwhile [ ! -e "${go(0).slice(0, -1)}$number" ] && [ -e "$0" ]; do sleep 0.02; done\n${refuses ? REFUSES : ""}`);
  const release = (commit: number): void => writeFileSync(go(commit), "");
  const releaseAll = (): void => [1, 2, 3].forEach(release);
  cleanups.push(releaseAll);
  // A commit the program holds then goes to its end too.
  const ends = (): void => (signsNoMore(), releaseAll());
  return { arrived: () => readFileSync(notes, "utf8").split("\n").length - 1, release, ends };
}

/** Renames the work item's branch in a terminal, and waits until Owlery followed it. A rename in the window waits for the change's commit, and this one does not. */
async function renamedInTerminal(c: Awaited<ReturnType<typeof withStoredWorkItems>>["c"], { id, worktree }: { id: number; worktree: string }): Promise<void> {
  git(worktree, "branch", "-m", "owlery/second-name");
  await c.message("inbox", (m) => m.workItems.some((item) => item.id === id && item.branch === "owlery/second-name"));
}

describe("the commit of the person's change of the route in the work item's view", () => {
  it("commits the change at the message where nothing runs: the head's commit holds routing.md alone, with the subject and the trailer, every other change of the worktree stands as it stood, done comes before the lists that carry the change, and the store holds no change owed (#393 scenarios 9, 14, 18 and 19)", async () => {
    const { c, made, runDir, workItems } = await withStoredWorkItems(stored(["Routed"]), { now: () => NOW });
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const name = "1795925900-routed";
    const place = `agentory/threads/${name}`;
    const routing = join(a.worktree, place, "routing.md");
    mkdirSync(join(a.worktree, place), { recursive: true });
    writeFileSync(routing, routingText(name, branchOf(a), DAY, null, { route: "whole", destination: "pull-request", answered: DAY }));
    writeFileSync(join(a.worktree, "feature.txt"), "one\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const before = commitsIn(a.worktree);
    // A person's edit of a source file, a staged file, and a frame stage's drafts, none of which a commit holds.
    writeFileSync(join(a.worktree, "feature.txt"), "two\n");
    writeFileSync(join(a.worktree, "staged.txt"), "staged\n");
    git(a.worktree, "add", "staged.txt");
    mkdirSync(join(a.worktree, place, "frame"));
    writeFileSync(join(a.worktree, place, "frame", "design.md"), "# A draft\n");
    const from = c.messages.length;
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "The diff is one file\nof copy." });
    await c.message("done", (m) => m.requestId === 1);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's change of the work item's route", body: `AICD-Routing: ${name}`, paths: [`${place}/routing.md`] });
    const text = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect(text).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n");
    expect(text).toContain(`\n\nChanged ${DAY} by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: The diff is one file of copy.\n`);
    expect(status(a.worktree)).toEqual(["?? agentory/threads/1795925900-routed/frame/design.md", "A  staged.txt", " M feature.txt"].sort());
    // The answer comes first, and the lists that carry the route the head now names after it.
    const done = c.messages.findIndex((m, index) => index >= from && m.type === "done" && m.requestId === 1);
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.workItems.some((item) => item.id === a.id && item.route?.route === "inspection")) ? true : undefined));
    const carried = c.messages.findIndex((m, index) => index >= from && m.type === "inbox" && m.workItems.some((item) => item.id === a.id && item.route?.route === "inspection"));
    expect(done).toBeLessThan(carried);
    // The read of the new head can carry the route before the commit's own turn has cleared the change it holds.
    await c.until(() => (storedItems(runDir)[0]?.routeChange === null ? true : undefined));
    expect(storedItems(runDir).map(({ route, routeChange }) => ({ route: route === null ? null : { route: route.route, destination: route.destination, in: route.in }, routeChange }))).toEqual([{ route: { route: "inspection", destination: "pull-request", in: undefined }, routeChange: null }]);
  });

  it("declares the directory with the new route where none names the branch (#393 scenarios 25, 26 and 31)", async () => {
    const { c, made, runDir, workItems } = await withStoredWorkItems(stored(["Declared"]), { now: () => NOW });
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const first = commitsIn(a.worktree);
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The issue asks the whole chain." });
    await c.message("done", (m) => m.requestId === 1);
    await c.until(() => (commitsIn(a.worktree) === first + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: declare the work item's routing");
    const [path] = newest(a.worktree).paths;
    expect(path).toMatch(/^agentory\/threads\/\d+-declared\/routing\.md$/u);
    const text = git(a.worktree, "show", `HEAD:${path ?? ""}`);
    expect(text).toContain("| Review | through the review chain |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | the person |\n");
    expect(text).toContain(`\nAnswered ${DAY} by the person, in the work item's view of Owlery's window.\n`);
    expect(text).toContain(`The person chose the route "Whole Owl Chain" and "Open the pull request" in the work item's view of Owlery's window. Grounds: The issue asks the whole chain. `);
    await c.until(() => (storedItems(runDir).find(({ id }) => id === a.id)?.routeChange === null ? true : undefined));
  });

  it("writes `routing.md` back as it stood where the commit fails, says the failure in `routeOwed` and the log once, and a later pass commits the change once git signs no more (#393 scenario 22)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Hooked"]), QUICK);
    const a = workItems[0]!;
    const { routing } = declared(made, a);
    const before = commitsIn(a.worktree);
    const stood = readFileSync(routing, "utf8");
    const signsNoMore = signsThrough(made.repo, REFUSES);
    const said = logged();
    // The commit names no folder of the person's machine (#2163), and the file is read against the text it then wrote.
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, `One file of copy, ${a.worktree}/copy.md.`);
    await routeRests(c, a.id, { waits: "retry", why: SIGNER_REFUSES });
    // A wait that measures time on purpose: it holds two waits of the retry, and each try in them fails as the first did.
    await pause(3 * QUICK.wordRetryMs, "two waits of the retry");
    // The next try is held at its first read of where the worktree stands, before it writes the routing, once a try has reset what it staged,
    // so the case reads the worktree between two tries: a try under way holds the routing written and staged until its reset, and a loaded run
    // read it there (#580). A try reads where the worktree stands again after it writes the routing, so the read that follows a reset is held.
    const reset = join(made.base, "a-try-reset");
    const next = heldGit(cleanups, made.base, `{ [ "$1" != reset ] || touch '${reset}'; [ "$1" = rev-parse ] && [ "$2" = --git-path ] && [ -e '${reset}' ]; }`);
    await c.until(() => (next.waiting() ? true : undefined));
    expect([commitsIn(a.worktree), readFileSync(routing, "utf8"), status(a.worktree)]).toEqual([before, stood, []]);
    expect(said.filter((line) => line.includes(SIGNER_REFUSES))).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's change of work item \d+'s route was not committed: /u);
    signsNoMore();
    next.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe(CHANGED);
    expect(readFileSync(routing, "utf8")).toContain("One file of copy, copy.md.");
    await routeRests(c, a.id, null);
  });

  it("takes back the routing and the directory a declaration wrote where its commit fails, so the worktree holds no routing no commit holds, and declares the directory again once git signs no more (#393 scenarios 22 and 25)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Undeclared"]), QUICK);
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const before = commitsIn(a.worktree);
    const signsNoMore = signsThrough(made.repo, REFUSES);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    // The declaration's reason names the directory it wrote, whose name its time gives.
    const refused = await c.until(() => (lastOf(c, a.id)?.routeOwed?.waits === "retry" ? lastOf(c, a.id)?.routeOwed : undefined));
    expect(refused?.why).toMatch(/^agentory\/threads\/\d+-undeclared\/routing\.md was written and not committed: error: the signer refuses$/u);
    // The next try is held at its first read of where the worktree stands, once a try has reset what it staged and taken its routing away, so the case reads the worktree between two tries (#580).
    const threads = join(a.worktree, "agentory", "threads");
    const reset = join(made.base, "a-try-reset");
    const next = heldGit(cleanups, made.base, `{ [ "$1" != reset ] || touch '${reset}'; [ "$1" = rev-parse ] && [ "$2" = --git-path ] && [ -e '${reset}' ] && ! ls '${threads}'/*/routing.md >/dev/null 2>&1; }`);
    await c.until(() => (next.waiting() ? true : undefined));
    // The declaration's own directory is gone; an empty `threads` folder above it, which git does not see, may stay.
    expect([commitsIn(a.worktree), status(a.worktree), existsSync(threads) ? readdirSync(threads) : []]).toEqual([before, [], []]);
    signsNoMore();
    next.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: declare the work item's routing");
    const [path] = newest(a.worktree).paths;
    expect(git(a.worktree, "show", `HEAD:${path ?? ""}`)).toContain("| Review | straight to the PR |\n");
    expect(status(a.worktree)).toEqual([]);
  });

  it("keeps the branch's new name that the follow of a rename in a terminal wrote while the change's commit was held, and takes back the change alone, where the signing program then refuses, and later commits hold both (#1936, W1)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Hooked"]), { ...QUICK, commitPollMs: 30 });
    const a = workItems[0]!;
    const { place, routing } = declared(made, a);
    const stood = readFileSync(routing, "utf8");
    const signer = heldSigner(made, true);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (signer.arrived() === 1 ? true : undefined));
    await renamedInTerminal(c, a);
    signer.release(1);
    // The follow's own try stands next in the worktree's turn, so its commit is at the signer once the change's has failed and was taken back.
    await c.until(() => (signer.arrived() === 2 ? true : undefined));
    expect(readFileSync(routing, "utf8")).toBe(withBranch(stood, "owlery/second-name"));
    signer.ends();
    await c.until(() => (git(a.worktree, "log", "--format=%s").includes(CHANGED) ? true : undefined));
    await routeRests(c, a.id, null);
    const text = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect([text.includes("| Branch | owlery/second-name |\n"), text.includes("| Review | straight to the PR |\n"), text.split("Changed ").length - 1, status(a.worktree)]).toEqual([true, true, 1, []]);
  });

  it.each([
    ["and none stands beside it", null],
    ["and leaves another directory that stood before the change and names the new branch by then", "1-earlier"],
  ])("takes out the directory the change declared where the follow of a rename in a terminal gave it the branch's new name while its commit was held and the signing program then refuses, %s (#1936, W3)", async (_beside, earlier) => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Undeclared"]), { ...QUICK, commitPollMs: 30 });
    const a = workItems[0]!;
    const threads = join(a.worktree, "agentory", "threads");
    /** The other directory's routing names a branch. */
    const names = (branch: string): void => {
      if (earlier === null) return;
      mkdirSync(join(threads, earlier), { recursive: true });
      writeFileSync(join(threads, earlier, "routing.md"), routingText(earlier, branch, DAY, null, null));
    };
    names("owlery/earlier");
    onOwlChain(made, [a.worktree]);
    const signer = heldSigner(made, true);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (signer.arrived() === 1 ? true : undefined));
    expect(readdirSync(threads).filter((name) => name !== earlier)).toEqual([expect.stringMatching(/^\d+-undeclared$/u)]);
    await renamedInTerminal(c, a);
    // A name another directory holds is not followed, so the directory that stood before the declaration takes the name after it.
    names("owlery/second-name");
    signer.release(1);
    // The change's next try writes before it commits: a directory named after the new branch, or the other one that names it.
    await c.until(() => (signer.arrived() === 2 ? true : undefined));
    expect(readdirSync(threads)).toEqual([earlier ?? expect.stringMatching(/^\d+-second-name$/u)]);
  });

  it("says a change waits for nothing while its first try is under way: an inbox sent while the try's `git commit` is held carries `routeOwed` null, and the commit is made once it is let go", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Under way"]), QUICK);
    const a = workItems[0]!;
    declared(made, a);
    const before = commitsIn(a.worktree);
    const held = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.until(() => (held.waiting() ? true : undefined));
    const from = c.messages.length;
    c.send({ type: "setWorkItem", requestId: 2, id: a.id, pinned: true });
    await c.message("done", (m) => m.requestId === 2);
    const sent = await c.until(() => c.messages.slice(from).flatMap((m) => (m.type === "inbox" ? m.workItems.filter((each) => each.id === a.id) : [])).at(0));
    expect(sent.routeOwed).toBeNull();
    held.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    await routeRests(c, a.id, null);
  });

  it("is refused for a work item whose folder a person removed by hand, with a sentence that names the folder, the stored route as it stood, no folder made and no commit, and the same change is taken and committed once the worktree stands there again (#1922, C1)", async () => {
    const { c, made, runDir, workItems } = await withStoredWorkItems(stored(["Routed"]), QUICK);
    const a = workItems[0]!;
    declared(made, a);
    const before = [git(made.repo, "for-each-ref"), storedItems(runDir)];
    rmSync(a.worktree, { recursive: true });
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    expect(await c.message("error", (m) => m.requestId === 1)).toMatchObject({ message: `Nothing was written into the work item, since its folder ${a.worktree} is gone. Once its worktree stands there again on its branch, send again what was not written.` });
    expect([git(made.repo, "for-each-ref"), storedItems(runDir), existsSync(a.worktree)]).toEqual([...before, false]);
    git(made.repo, "worktree", "prune");
    git(made.repo, "worktree", "add", "--quiet", a.worktree, branchOf(a));
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (newest(a.worktree).subject === CHANGED ? true : undefined));
  });

  it.each([
    ["git is asked where the worktree stands", STANDS_READ],
    ["git commits the change", '[ "$1" = commit ]'],
  ])("waits with no failed try where the folder goes while %s, and is committed once the worktree stands there again (#1922, C2)", async (_when, held_at) => {
    const { c, d, made, runDir, workItems } = await withStoredWorkItems(stored(["Routed"]), QUICK);
    const a = workItems[0]!;
    declared(made, a);
    const before = commitsIn(a.worktree);
    const log = logged();
    const held = heldGit(cleanups, made.base, held_at);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (held.waiting() ? true : undefined));
    const under = d["wordCommits"].get(a.worktree);
    rmSync(a.worktree, { recursive: true });
    held.release();
    await under;
    await until(() => (d["routeRunning"].has(a.id) ? undefined : true), "the try to end");
    expect([log.filter((line) => line.includes("route")), d["routeTries"].size, storedItems(runDir)[0]?.routeChange === null, existsSync(a.worktree)]).toEqual([[], 0, false, false]);
    expect(lastOf(c, a.id)?.routeOwed).toBeNull();
    git(made.repo, "worktree", "prune");
    git(made.repo, "worktree", "add", "--quiet", a.worktree, branchOf(a));
    await c.until(() => (newest(a.worktree).subject === CHANGED ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(before + 1);
  });

  it("starts no try of the pass while the try made at the change is held in its commit, so where that try fails the next one waits the first wait and not its double (#987 R1, R2)", async () => {
    const retryMs = 1_500;
    const { c, d, made, workItems } = await withStoredWorkItems(stored(["Fails held"]), { ...QUICK, wordRetryMs: retryMs, commitPollMs: 50 });
    const a = workItems[0]!;
    declared(made, a);
    // The pass tries again at once where the branch's head is another than at the failure, so the daemon has read the head first.
    await until(() => (d["branches"].get(a.id)?.head === head(a.worktree) ? true : undefined), "the daemon's read of the branch's head");
    const signer = heldSigner(made, true);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (signer.arrived() === 1 ? true : undefined));
    await pause(6 * QUICK.wordPassMs, "turns of the pass while the try is held");
    const released = Date.now();
    signer.release(1);
    await routeRests(c, a.id, { waits: "retry", why: SIGNER_REFUSES });
    const failed = Date.now();
    await c.until(() => (signer.arrived() === 2 ? true : undefined));
    const again = Date.now();
    // The first try ended after its release, so a second try before the wait after that is one the pass had queued behind it.
    expect(again - released).toBeGreaterThanOrEqual(retryMs);
    const tried = d["routeTries"].get(a.id);
    expect(tried?.failures).toBe(1);
    expect(tried?.due).toBeLessThanOrEqual(failed + retryMs);
    signer.release(2);
  });

  it("commits a second change sent while the first one's try is held, and the pass starts no try before the tries of both have ended (#987 R3)", async () => {
    const { c, d, made, workItems } = await withStoredWorkItems(stored(["Changed twice"]), QUICK);
    const a = workItems[0]!;
    const { place } = declared(made, a);
    const before = commitsIn(a.worktree);
    const signer = heldSigner(made, false);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await c.until(() => (signer.arrived() === 1 ? true : undefined));
    const first = d["wordCommits"].get(a.worktree);
    await change(c, 2, a.id, { route: "review", destination: "stop" }, "A review is enough.");
    await until(() => (d["wordCommits"].get(a.worktree) === first ? undefined : true), "the second change's try behind the first's");
    const last = d["wordCommits"].get(a.worktree);
    signer.release(1);
    await c.until(() => (signer.arrived() === 2 ? true : undefined));
    // The first try has ended and the second is held. A try the pass started would stand last in the worktree's turn.
    await pause(6 * QUICK.wordPassMs, "turns of the pass while the second try is held");
    const queued = d["wordCommits"].get(a.worktree);
    signer.release(2);
    expect(queued === last).toBe(true);
    await routeRests(c, a.id, null);
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD:${place}/routing.md`)).toContain("| Destination | stop before the pull request |\n");
  });
});

describe("the person's change of the route across a close of the daemon", () => {
  /** The work item `Waiting work` as `standing` builds it, built once for the group. */
  const waitingWork = world(() => stageWorld("built", ["Waiting work"]));

  const subject = (worktree: string): string => git(worktree, "log", "-1", "--format=%s").trim();

  it("keeps the change a working session held at the close, and the next daemon on the same run folder commits it once nothing works; a commit of the change that the close ended leaves `routing.md` as it stood and nothing staged, and the next daemon commits the change (#393 scenario 23)", async () => {
    // The session works until the first daemon closes.
    const stood = await standing(cleanups, ["Waiting work"], { world: waitingWork, roleAdapter: fakeAdapter({ work: heldWork().work }), wordPassMs: 50, wordRetryMs: 200, commitCloseWaitMs: 300, readyMs: STATE_MS });
    const a = stood.workItems[0]!;
    mkdirSync(join(stood.made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(stood.made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const routing = join(a.worktree, DIRECTORY, "routing.md");
    await stood.d.startRoleSession(a.id, "Quick?", { role: "proofer", stage: "round" });
    expect(await stood.c.asked({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." }, STATE_MS)).toEqual({ type: "done", requestId: 1 });
    await stood.c.until(() => (stood.c.workItem(a.id)?.routeOwed?.waits === "session" ? true : undefined), STATE_MS);
    const at = head(a.worktree);
    await stood.d.close();
    const owed = (): unknown => (JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { routeChange: unknown }[] }[] }).repositories[0]?.workItems[0]?.routeChange;
    expect(owed()).toMatchObject({ grounds: "One file of copy." });
    expect(head(a.worktree)).toBe(at);
    const second = await stood.start({ roleAdapter: fakeAdapter() });
    const c = await client(second, cleanups);
    await c.message("ready", () => true, STATE_MS);
    await c.until(() => (head(a.worktree) !== at ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Review | straight to the PR |\n");
    // The store clears the change once its commit has ended, after git made it; a change sent before that would carry the same time on the cases' clock, and the clearing would take it too.
    await c.until(() => (owed() === null ? true : undefined), STATE_MS);

    // The next change's commit waits for a signing program that does not end until the case says so, and the daemon closes meanwhile.
    const arrived = join(stood.made.base, "arrived");
    const ends = join(stood.made.base, "ends");
    const signsNoMore = signsThrough(stood.made.repo, `touch '${arrived}'\nwhile [ ! -e '${ends}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    cleanups.push(() => writeFileSync(ends, ""));
    const text = readFileSync(routing, "utf8");
    const moved = head(a.worktree);
    expect(await c.asked({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "review", destination: "stop" }, grounds: "A review is enough." }, STATE_MS)).toEqual({ type: "done", requestId: 2 });
    await c.until(() => (existsSync(arrived) ? true : undefined), STATE_MS);
    await second.d.close();
    expect([readFileSync(routing, "utf8"), head(a.worktree), git(a.worktree, "status", "--porcelain").trim()]).toEqual([text, moved, ""]);
    writeFileSync(ends, "");
    signsNoMore();
    const third = await stood.start({ roleAdapter: fakeAdapter() });
    const later = await client(third, cleanups);
    await later.message("ready", () => true, STATE_MS);
    await later.until(() => (head(a.worktree) !== moved ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Destination | stop before the pull request |\n");
  });
});
