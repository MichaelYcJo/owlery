// layer: daemon
// The merge the person gave Owlery after they mark a step taken (#2097, S1 to
// S3, S5, S7 to S10; H1 and H2), on a daemon over real git with a bare
// remote: the commit of the mark reaches the pull request by itself, whatever
// ran the chain, and nothing else of the branch does. The mark is the
// window's own message, each push and each commit is real, and the stand-in
// for `gh` is `watch-merge-cases.ts`'s, which names the head the remote holds,
// so nothing reaches GitHub. Which commits are marks, and what stands of a
// failed send, from values and git alone, stands in `unsent-marks.test.ts`,
// what holds a send in `pull-request-owed.test.ts`, what the view says in
// `merge-offer.test.ts`, and that the check on GitHub reads the inspection as
// cleared at such a commit in `left-steps.test.ts`.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RECORDS_LEFT_WAITS } from "../src/daemon/session-left";
import { WatchWaits } from "../src/daemon/watch-waits";
import type { PullRequest } from "../src/shared/protocol-github";
import { branchNotPushedSays, mergeOffer } from "../src/shared/merge-offer";
import type { RouteChoice } from "../src/shared/protocol-route";
import { commitAll, head, write } from "./chain-work-item";
import { onOwlChain } from "./daemon-route-commit-cases";
import { type World, committed } from "./heavy-merge-cases";
import { branchOf, git } from "./repositories";
import { ENDED, RETURNED } from "./returned-record";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { BASE, checkRun, failingGit, urlOf } from "./watch-merge-cases";

type Window = Awaited<ReturnType<World["window"]>>;

const LEFT = ["Publish the page.", "Tell the team."];
/** A record that holds as many steps left, numbered from 1. */
const left = (count: number): string => LEFT.slice(0, count).reduce((text, does) => withStep(text, { does, how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }), "");

/** The world of `heavy-merge-cases.ts` whose first work item's record holds `count` steps left, or is the text given, its branch and its base on the world's bare remote, which notes each push it took in `pushes`. The second work item's checks run on, so no merge of it comes between. */
async function published(count: number | string = 1) {
  const w = await committed(["running-2", "remote"], (record) => writeFileSync(record, typeof count === "string" ? count : left(count)));
  const { repo, base } = w.made;
  const bare = join(base, "origin.git");
  const noted = join(bare, "pushes");
  git(repo, "push", "--quiet", "origin", "main", BASE, ...w.workItems.map(branchOf));
  standIn(join(bare, "hooks", "post-receive"), `cat >> '${noted}'`);
  const listed = (more: object = {}): void => w.gh.set("list", JSON.stringify([{ number: w.first.id, url: urlOf(w.first.id), headRefOid: "", body: "Closes #7.", isCrossRepository: false, ...more }]));
  listed();
  return {
    ...w,
    bare,
    listed,
    at: { ...w.at, start: head(w.first.worktree) },
    /** The commit the remote holds the branch at. */
    there: (): string => git(bare, "rev-parse", `refs/heads/${w.branch}`).trim(),
    /** The pushes of the branch the remote took, each as the commit it stood at and the one it was given. */
    pushes: (): string[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line.endsWith(`refs/heads/${w.branch}`)).map((line) => line.split(" ").slice(0, 2).join(" ")) : []),
    /** Commits the mark of a step as Owlery's own word does, with no daemon. */
    marks: (step: number): string => {
      writeFileSync(w.at.record, withStepTaken(readFileSync(w.at.record, "utf8"), step));
      return commitAll(w.first.worktree, "chore: record your words");
    },
  };
}
type Published = Awaited<ReturnType<typeof published>>;

const pull = (w: Published, c: Window): PullRequest => c.workItem(w.first.id)!.pullRequest!;
const line = (w: Published, c: Window) => ({ held: pull(w, c).held, personHold: pull(w, c).personHold, heldForPerson: pull(w, c).heldForPerson });
/** Marks a step taken as the window does. */
const take = async (w: Published, c: Window, stepId: number): Promise<void> => expect(await c.asked({ type: "markStepTaken", requestId: 100 + stepId, workItemId: w.first.id, stepId })).toMatchObject({ type: "done" });
const readAgain = async (c: Window, requestId: number): Promise<void> => expect(await c.asked({ type: "readLists", requestId })).toEqual({ type: "done", requestId });
/** The merge with its reads asked for often, as a person who waits sees it. */
const OFTEN: Partial<DaemonOptions> = { prPollMs: 200, prRestPollMs: 200 };
const merged = (w: Published, c: Window) => c.until(() => (pull(w, c).state === "merged" ? true : undefined));
/** Waits until the first step left alone holds the merge. */
const heldByStep = (w: Published, c: Window) => c.until(() => (line(w, c).personHold === "step" ? true : undefined));

describe("a step marked taken, whose commit the merge waits for (S1 to S3)", () => {
  it("is committed, sent to the pull request with the body written for it, and merged, with nothing more of the person's (S1)", async () => {
    const w = await published();
    // A read that finds nothing under way has the next one wait for the length of the case, so the mark has the first read due at once, and the send the second soon.
    const c = await w.window({ prPollMs: 200 });
    await heldByStep(w, c);
    await take(w, c, 1);
    await merged(w, c);
    const mark = head(w.first.worktree);
    expect(git(w.first.worktree, "rev-parse", "HEAD~1").trim()).toBe(w.at.start);
    expect(w.pushes()).toEqual([`${w.at.start} ${mark}`]);
    expect(w.merges()).toEqual([expect.stringContaining(`--match-head-commit ${mark}`)]);
    const body = w.gh.holds(`body-${String(w.first.id)}`);
    expect(body).toContain("Closes #7.");
    expect(body).toContain("<!-- owlery:inspection -->");
    expect(c.workItem(w.first.id)?.inspection?.state).toBe("cleared");
    // It opened none.
    expect(w.gh.calls().filter((call) => call.includes(" pr create"))).toEqual([]);
  });

  it("goes on with no new inspection where the step is the one beside a decision whose reversal the fix pass did not carry out, which stays as it stood (#2048 S8)", async () => {
    const w = await published(RETURNED);
    const c = await w.window({ prPollMs: 200 });
    await heldByStep(w, c);
    expect(w.merges()).toEqual([]);
    await take(w, c, 2);
    await merged(w, c);
    expect(readFileSync(w.at.record, "utf8")).toBe(ENDED);
    expect([git(w.first.worktree, "rev-parse", "HEAD~1").trim(), w.pushes()]).toEqual([w.at.start, [`${w.at.start} ${head(w.first.worktree)}`]]);
    expect([c.workItem(w.first.id)?.decisions.map(({ state }) => state), c.workItem(w.first.id)?.inspection?.state]).toEqual([["returned"], "cleared"]);
  });

  it("is told to what keeps the daemon, as a head the chain sent is, so a check GitHub lists later finds it running (#2049)", async () => {
    const w = await published();
    const c = await w.window({ prPollMs: 200 });
    await heldByStep(w, c);
    // What a sent head keeps, and for how many reads, is `stay.test.ts`'s.
    const sent = vi.spyOn(WatchWaits.prototype, "sent");
    await take(w, c, 1);
    await merged(w, c);
    const told = [...sent.mock.calls];
    sent.mockRestore();
    expect(told).toEqual([[w.first.id]]);
  });

  it("is sent by the first read of a daemon that starts over the commit, and after a chain that stopped, whose stage never runs (S2)", async () => {
    const w = await published();
    const mark = w.marks(1);
    const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown }[] }[] };
    store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)!.chain = { state: "stopped", says: "The pull request stage failed: the call was cut.", stages: [], since: 5 };
    writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
    const c = await w.window();
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    expect([w.there(), c.workItem(w.first.id)?.chain]).toEqual([mark, expect.objectContaining({ state: "stopped", stages: [] })]);
    expect(w.pushes()).toEqual([`${w.at.start} ${mark}`]);
  });

  it("is not sent while Owlery put nothing back of what an agent left in the records, since the mark can be the agent's own (#2037)", async () => {
    const w = await published();
    w.marks(1);
    const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown }[] }[] };
    const stage = { kind: "fix-pass", round: 1, state: "failed", failure: "the worktree was not on the branch", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null, recordsLeft: true };
    store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)!.chain = { state: "stopped", says: "The fix pass of round 1 failed.", stages: [stage], since: 5 };
    writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
    const c = await w.window();
    await c.until(() => (line(w, c).held?.includes(RECORDS_LEFT_WAITS) === true ? true : undefined));
    expect(line(w, c)).toMatchObject({ held: `Owlery does not push the steps marked taken to the pull request: ${RECORDS_LEFT_WAITS}.`, heldForPerson: true });
    await readAgain(c, 1);
    expect([w.pushes(), w.there()]).toEqual([[], w.at.start]);
  });

  it("waits while another step is left, naming it, and goes with the second mark in one push (S3)", async () => {
    const w = await published(2);
    const c = await w.window();
    await heldByStep(w, c);
    await take(w, c, 1);
    const first = await until(() => (head(w.first.worktree) === w.at.start ? undefined : head(w.first.worktree)), "the commit of the first mark");
    // The lists say who pushes it, and the hold names what keeps it.
    await c.until(() => (pull(w, c).marksUnsent === true ? true : undefined));
    await readAgain(c, 1);
    expect(line(w, c)).toMatchObject({ personHold: "step", heldForPerson: true });
    expect([pull(w, c).marksUnsent, w.pushes()]).toEqual([true, []]);
    // GitHub's checks run on at whatever head it holds, which the send does not ask, and which keep the merge back after it.
    w.gh.set(`running-${String(w.first.id)}`);
    // A read git fails says nothing of them, so what the read before it said stands.
    const works = failingGit(w.made.base, 'case "$*" in *rev-list*) fails ;; esac');
    await readAgain(c, 2);
    expect(pull(w, c)).toMatchObject({ marksUnsent: true, held: expect.stringContaining("Owlery could not read the clone") as string });
    works();
    await take(w, c, 2);
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    const second = head(w.first.worktree);
    expect(git(w.first.worktree, "rev-parse", "HEAD~1").trim()).toBe(first);
    await c.until(() => (pull(w, c).head === second ? true : undefined));
    expect(w.pushes()).toEqual([`${w.at.start} ${second}`]);
    expect(pull(w, c)).not.toHaveProperty("marksUnsent");
    // GitHub names the head before the push for a while: it is waited for, and nothing is sent again.
    const sends = w.gh.calls().filter((call) => call.includes(" pr edit ")).length;
    w.gh.set(`head-${String(w.first.id)}`, w.at.start);
    await readAgain(c, 3);
    expect(line(w, c)).toMatchObject({ held: expect.stringContaining("so Owlery does not merge it until the two are one commit.") as string, personHold: undefined });
    expect(w.gh.calls().filter((call) => call.includes(" pr edit "))).toHaveLength(sends);
  });

  it("is no more said to be Owlery's to push once a commit that is no mark lands after it, at once and with no read asked for", async () => {
    const w = await published();
    // The draft holds the merge, and nothing of the record does, so what the lists say of the marks alone has the pull request read at the next commit.
    w.gh.set(`draft-${String(w.first.id)}`);
    const c = await w.window();
    await c.until(() => (line(w, c).personHold === "draft" ? true : undefined));
    await take(w, c, 1);
    await c.until(() => (pull(w, c).marksUnsent === true ? true : undefined));
    // The read the mark had made due has ended, so the commit alone makes the next one due.
    await readAgain(c, 1);
    expect(pull(w, c).marksUnsent).toBe(true);
    write(w.first.worktree, join(dirname(w.at.path), "pr.md"), "A report.\n");
    commitAll(w.first.worktree, "docs: a report");
    await c.until(() => (pull(w, c).marksUnsent === undefined ? true : undefined));
    expect([line(w, c).personHold, w.pushes()]).toEqual(["draft", []]);
  });
});

describe("the read a mark has due (S2)", () => {
  it("comes at once where what holds the merge is no hold of the record, though the branch's new head was read before the marks were judged", async () => {
    const w = await published();
    w.gh.set(`checks-${String(w.first.id)}`, JSON.stringify([checkRun("inspection", "SUCCESS"), checkRun("build", "FAILURE")]));
    const c = await w.window({ prPollMs: 200 });
    await c.until(() => (pull(w, c).held?.includes("The check build failed") === true ? true : undefined));
    await readAgain(c, 1);
    // Git answers which commits part the branch only once the daemon read the branch's new head, which makes no read due by then, since nothing stored says yet that marks wait.
    const answers = join(w.made.base, "answers");
    failingGit(w.made.base, `case "$*" in *"^${w.at.start}"*) while [ ! -e '${answers}' ] && [ -d '${w.made.base}' ]; do sleep 0.1; done ;; esac`);
    await take(w, c, 1);
    await c.until(() => (c.workItem(w.first.id)?.branchHead !== w.at.start ? true : undefined));
    expect(pull(w, c).marksUnsent).toBeUndefined();
    writeFileSync(answers, "");
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    expect(w.pushes()).toEqual([`${w.at.start} ${head(w.first.worktree)}`]);
  });

  it("comes soon again after the look found the pull request and sent the marks in one read, so the merge goes", async () => {
    const w = await published();
    const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: unknown }[] }[] };
    store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)!.pullRequest = null;
    writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
    const mark = w.marks(1);
    w.gh.set("found", JSON.stringify([{ number: w.first.id, url: urlOf(w.first.id), headRefName: w.branch, isCrossRepository: false }]));
    // The look's list waits until the window is ready, whose hello has each read under way followed by another at once.
    w.gh.set("list-held");
    const sent = vi.spyOn(WatchWaits.prototype, "sent");
    const c = await w.window({ prPollMs: 200 });
    w.gh.set("list-released");
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    // The look tells what keeps the daemon of its send, as the read does (#2049).
    const told = [...sent.mock.calls];
    sent.mockRestore();
    expect(told).toEqual([[w.first.id]]);
    expect(w.pushes()).toEqual([`${w.at.start} ${mark}`]);
  });
});

describe("a mark committed while the pull request is read", () => {
  it("is sent by that read, which stores what it sent, so the body is written once", async () => {
    const w = await published();
    const held = `view-held-${String(w.first.id)}`;
    w.gh.set(held);
    const c = await w.window();
    await until(() => (w.gh.calls().some((call) => call.includes(` pr view ${urlOf(w.first.id)} `)) ? true : undefined), "the read of the pull request");
    await take(w, c, 1);
    // The commit of the mark stored the field while the read waits for GitHub.
    await c.until(() => (pull(w, c).marksUnsent === true ? true : undefined));
    w.gh.unset(held);
    w.gh.set(`view-released-${String(w.first.id)}`);
    await c.until(() => (pull(w, c).head === head(w.first.worktree) ? true : undefined));
    await readAgain(c, 1);
    expect(w.pushes()).toEqual([`${w.at.start} ${head(w.first.worktree)}`]);
    expect(w.gh.calls().filter((call) => call.includes(" pr edit "))).toHaveLength(1);
  });
});

describe("a branch that marks alone do not part from the pull request (S5)", () => {
  it.each<[string, (w: Published) => void]>([
    ["a closing record", (w) => (write(w.first.worktree, join(dirname(w.at.path), "pr.md"), "A report.\n"), void commitAll(w.first.worktree, "docs: a report"))],
    ["a mark and a closing record after it", (w) => (w.marks(1), write(w.first.worktree, join(dirname(w.at.path), "pr.md"), "A report.\n"), void commitAll(w.first.worktree, "docs: a report"))],
    ["a commit of another's that GitHub holds and the branch does not", (w) => {
      const { worktree } = w.first;
      git(worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: another's");
      git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${w.branch}`);
      git(worktree, "reset", "--quiet", "--hard", "HEAD~1");
      rmSync(join(w.bare, "pushes"));
      w.marks(1);
    }],
  ])("is pushed by nobody but the person, who is told, where it holds %s", async (_name, make) => {
    const w = await published();
    make(w);
    const at = w.there();
    const c = await w.window();
    await c.until(() => (line(w, c).personHold === "head" ? true : undefined));
    await readAgain(c, 1);
    expect(line(w, c)).toEqual({ held: `The pull request's head ${at.slice(0, 7)} is not the branch's head ${head(w.first.worktree).slice(0, 7)}, so Owlery does not merge it until the two are one commit.`, personHold: "head", heldForPerson: true });
    expect([w.there(), w.pushes(), w.merges(), pull(w, c).marksUnsent]).toEqual([at, [], [], undefined]);
  });
});

/** What the hold said, in the lists of the window, its first ones (`ready`) among them, in their order, each run of one once. */
const said = (w: Published, c: Window): { held: string; personHold: string | undefined }[] => {
  const holds = c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? m.workItems.filter(({ id }) => id === w.first.id) : [])).flatMap(({ pullRequest }) => (pullRequest?.held?.startsWith("Owlery could not send") === true ? [{ held: pullRequest.held, personHold: pullRequest.personHold }] : []));
  return holds.filter((each, index) => JSON.stringify(each) !== JSON.stringify(holds[index - 1]));
};

describe("a send that fails (S7, H2)", () => {
  it("calls nobody at the first failure, is the person's from the second at the same commit, through a daemon that starts again, and ends with the send that goes", async () => {
    const w = await published();
    const refuses = join(w.bare, "hooks", "pre-receive");
    const tried = join(w.bare, "tried");
    standIn(refuses, `echo refused >> '${tried}'; echo 'the remote is read-only' >&2; exit 1`);
    /** How many pushes the remote refused. */
    const tries = (): number => readFileSync(tried, "utf8").split("\n").length - 1;
    const mark = w.marks(1);
    const opening = `Owlery could not send the branch's commit ${mark.slice(0, 7)}, which marks steps taken, to the pull request: `;
    const c = await w.window(OFTEN);
    await c.until(() => (line(w, c).personHold === "head" ? true : undefined));
    const [first, second, ...more] = said(w, c);
    expect([first?.personHold, second?.personHold, more]).toEqual([undefined, "head", []]);
    for (const each of [first, second]) expect(each?.held).toMatch(new RegExp(`^${opening}.*read-only`, "su"));
    expect(first?.held).toMatch(/\. Owlery tries again by itself\.$/u);
    expect(second?.held).toMatch(/\. Put that right or push the branch yourself\. Owlery goes on trying, and judges the merge again once the commit is there\.$/u);
    expect(line(w, c)).toMatchObject({ heldForPerson: true });
    expect([w.pushes(), w.merges()]).toEqual([[], []]);
    await w.d.close();
    const again = await w.window(OFTEN);
    // The next daemon's first try fails as well, and the hold stays the person's: its third try comes once the lists of the first two could be sent.
    const from = tries();
    await again.until(() => (line(w, again).personHold === "head" ? true : undefined));
    await until(() => (tries() >= from + 3 ? true : undefined), "three more tries");
    expect(said(w, again).map(({ personHold }) => personHold)).toEqual(["head"]);
    rmSync(refuses);
    await merged(w, again);
    expect(w.pushes()).toEqual([`${w.at.start} ${mark}`]);
  });

  it("has the view ask for the push as its hold does from the second failure on, where a chain stands stopped and the line does not wait for the push", async () => {
    const w = await published();
    standIn(join(w.bare, "hooks", "pre-receive"), "exit 1");
    w.marks(1);
    const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown }[] }[] };
    store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)!.chain = { state: "stopped", says: "Stopped. You stopped the chain.", stages: [], since: 5 };
    writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
    const c = await w.window(OFTEN);
    await c.until(() => (pull(w, c).held?.includes("push the branch yourself") === true && c.workItem(w.first.id)?.branchHead !== undefined ? true : undefined));
    expect(line(w, c)).toMatchObject({ personHold: undefined, heldForPerson: true });
    expect(mergeOffer(c.workItem(w.first.id)!)).toEqual({ is: "refused", why: branchNotPushedSays(head(w.first.worktree), w.at.start) });
  });

  it("asks nothing of the remote again before the rest of a failed try is over", async () => {
    const w = await published();
    const tries = join(w.bare, "tries");
    standIn(join(w.bare, "hooks", "pre-receive"), `echo try >> '${tries}'; exit 1`);
    w.marks(1);
    const c = await w.window();
    await c.until(() => (said(w, c).length > 0 ? true : undefined));
    for (const requestId of [1, 2]) await readAgain(c, requestId);
    expect(readFileSync(tries, "utf8")).toBe("try\n");
    expect(said(w, c).map(({ personHold }) => personHold)).toEqual([undefined]);
  });

  it("holds the merge as the person's where the body could not be written twice after the push, and merges once it is", async () => {
    const w = await published();
    w.gh.set("edit-fails");
    const mark = w.marks(1);
    const c = await w.window(OFTEN);
    await c.until(() => (line(w, c).personHold === "body" ? true : undefined));
    expect([w.pushes(), w.merges()]).toEqual([[`${w.at.start} ${mark}`], []]);
    expect(said(w, c)).toEqual([]);
    w.gh.unset("edit-fails");
    await merged(w, c);
    expect(w.pushes()).toHaveLength(1);
  });

  it("pushes nothing where the branch carries a `.env` file, though the mark is no part of it", async () => {
    const w = await published();
    const { worktree } = w.first;
    // The person pushed that file themselves, and the gate and the inspector read the commit that holds it.
    write(worktree, ".env", "KEY=1\n");
    git(worktree, "add", "--force", ".env");
    git(worktree, "commit", "--quiet", "-m", "chore: a key");
    const read = head(worktree);
    for (const [file, line] of [[join("trail", "gate.md"), "run"], [INSPECTION_FILE, "target"]] as const) {
      const path = join(w.at.folder, file);
      writeFileSync(path, readFileSync(path, "utf8").replace(new RegExp(`^${line}: [0-9a-f]+`, "mu"), `${line}: ${read}`));
      commitAll(worktree, `docs: record the ${line}`);
    }
    git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${w.branch}`);
    const at = w.there();
    w.marks(1);
    const c = await w.window();
    await c.until(() => (said(w, c).length > 0 ? true : undefined));
    expect(said(w, c)[0]?.held).toContain(".env");
    expect(w.there()).toBe(at);
  });
});

describe("what moves while Owlery sends (S8 to S10)", () => {
  /** A daemon over a mark not sent, whose send waits at its list of the branch's pull requests until `goes`. */
  async function sending(options: Partial<DaemonOptions> = {}) {
    const w = await published();
    w.gh.set("list-held");
    const mark = w.marks(1);
    const c = await w.window(options);
    const lists = (): number => w.gh.calls().filter((call) => call.includes(" pr list ") && call.includes("--state open")).length;
    await until(() => (lists() > 0 ? true : undefined), "the send's list of the open pull requests");
    return { ...w, mark, c, goes: () => w.gh.set("list-released") };
  }

  it("pushes nothing over the same commit the person pushed meanwhile, writes the body for it, and merges at a read that comes as soon as one after a push (S8)", async () => {
    // Only a read that sent has the next one come after the short wait here: the head is the one sent and its checks passed.
    const w = await sending({ prPollMs: 200 });
    git(w.first.worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${w.branch}`);
    w.goes();
    await until(() => w.gh.holds(`body-${String(w.first.id)}`) ?? undefined, "the body");
    await w.c.until(() => (pull(w, w.c).head === w.mark ? true : undefined));
    await merged(w, w.c);
    expect(w.pushes()).toEqual([`${w.at.start} ${w.mark}`]);
    expect(said(w, w.c)).toEqual([]);
  });

  it("keeps what the person wrote into the description on GitHub while the push ran", async () => {
    const w = await published();
    const [own] = JSON.parse(w.gh.holds("list")!) as [Record<string, unknown>];
    const edited = join(w.bare, "edited.json");
    writeFileSync(edited, JSON.stringify([{ ...own, body: "Closes #7.\nCloses #8." }]));
    // The edit lands as the remote takes the push, so after the send's first list.
    standIn(join(w.bare, "hooks", "pre-receive"), `cat > /dev/null; cp '${edited}' '${join(w.made.base, "merge-gh", "list")}'`);
    w.marks(1);
    const c = await w.window({ prPollMs: 200 });
    await merged(w, c);
    expect(w.gh.holds(`body-${String(w.first.id)}`)).toContain("Closes #8.");
  });

  it.each(["merged", "closed"] as const)("holds nothing on a pull request that the person %s on GitHub while the push ran", async (state) => {
    const w = await published();
    const folder = join(w.made.base, "merge-gh");
    // The person's act lands as the remote takes the push, so GitHub lists the pull request as open no more after it.
    standIn(join(w.bare, "hooks", "pre-receive"), `cat > /dev/null; touch '${join(folder, `${state}-${String(w.first.id)}`)}'; echo '[]' > '${join(folder, "list")}'`);
    w.marks(1);
    const c = await w.window({ prPollMs: 200 });
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === state ? true : undefined));
    expect(line(w, c)).toEqual({ held: undefined, personHold: undefined, heldForPerson: undefined });
    expect([pull(w, c).rewriteFailure, w.merges(), w.pushes().length]).toEqual([undefined, [], 1]);
  });

  it("pushes no mark the branch holds no more, as after the person amended its commit", async () => {
    const w = await sending();
    write(w.first.worktree, "feature.txt", "More.\n");
    git(w.first.worktree, "add", "feature.txt");
    git(w.first.worktree, "commit", "--quiet", "--amend", "--no-edit");
    w.goes();
    // The read after the send's judges the branch as it now stands.
    await readAgain(w.c, 1);
    await w.c.until(() => (pull(w, w.c).held?.includes(`is not the branch's head ${head(w.first.worktree).slice(0, 7)}`) === true ? true : undefined));
    expect([w.there(), w.pushes(), said(w, w.c)]).toEqual([w.at.start, [], []]);
  });

  it("forces no push over a commit another put on the branch meanwhile, and brings back no branch that went", async () => {
    for (const gone of [false, true]) {
      const w = await sending();
      const other = git(w.bare, "commit-tree", `${w.at.start}^{tree}`, "-p", w.at.start, "-m", "chore: another's").trim();
      git(w.bare, "update-ref", ...(gone ? ["-d", `refs/heads/${w.branch}`] : [`refs/heads/${w.branch}`, other]));
      w.goes();
      const held = await w.c.until(() => said(w, w.c)[0]?.held);
      expect(held).toContain(gone ? `holds no branch ${w.branch} now` : `moved to ${other.slice(0, 7)}, and Owlery forces no push`);
      expect(git(w.bare, "for-each-ref", "--format=%(objectname)", `refs/heads/${w.branch}`).trim()).toBe(gone ? "" : other);
      expect(w.pushes()).toEqual([]);
      await w.d.close();
    }
  });

  it.each<[string, (own: Record<string, unknown>) => object[], string]>([
    ["is closed by then, and opens none in its place (S9)", () => [], "GitHub lists pull request #1 no more as open"],
    ["stands beside a second one of the branch by then", (own) => [own, { ...own, number: 9, url: urlOf(9) }], "the branch has the open pull requests #1, #9, and Owlery updates one"],
    ["is of a fork's branch", (own) => [{ ...own, isCrossRepository: true }], "the branch of pull request #1 stands in a fork"],
  ])("pushes nothing where the pull request %s", async (_name, lists, says) => {
    const w = await sending();
    w.gh.set("list", JSON.stringify(lists((JSON.parse(w.gh.holds("list")!) as Record<string, unknown>[])[0]!)));
    w.goes();
    expect(await w.c.until(() => said(w, w.c)[0]?.held)).toContain(says);
    expect([w.pushes(), w.gh.calls().filter((call) => call.includes(" pr create"))]).toEqual([[], []]);
  });

  it.each<[string, RouteChoice]>([
    ["took the merge back", { route: "inspection", destination: "pull-request" }],
    ["changed the route and left Owlery the merge", { route: "whole", destination: "merge" }],
  ])("pushes nothing once the person %s, whose change of the route waits for its commit", async (_name, route) => {
    const w = await sending();
    onOwlChain(w.made, []);
    git(w.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(w.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await w.c.asked({ type: "changeRoute", requestId: 5, workItemId: w.first.id, route, grounds: "I read it again." })).toEqual({ type: "done", requestId: 5 });
    w.goes();
    await until(() => (head(w.first.worktree) === w.mark ? undefined : true), "the commit of the change");
    await readAgain(w.c, 1);
    expect([w.pushes(), w.merges(), said(w, w.c)]).toEqual([[], [], []]);
  });

  it("pushes nothing once a change of the route has landed on the branch between the read of its head and the send, though the change waits no more (#2037)", async () => {
    const w = await published();
    // The read asks GitHub what the repository allows after it read the branch's head and routing, and before the send takes the worktree's turn.
    w.gh.set("repo-held");
    const mark = w.marks(1);
    const c = await w.window();
    await until(() => (w.gh.calls().some((call) => call.includes(" repo view ")) ? true : undefined), "the read of the repository's facts, after the one of the head");
    onOwlChain(w.made, []);
    git(w.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(w.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    expect(await c.asked({ type: "changeRoute", requestId: 5, workItemId: w.first.id, route: { route: "whole", destination: "merge" }, grounds: "I read it again." })).toEqual({ type: "done", requestId: 5 });
    await c.until(() => (head(w.first.worktree) !== mark && c.workItem(w.first.id)?.routeOwed === null ? true : undefined));
    w.gh.set("repo-released");
    await readAgain(c, 1);
    expect([w.pushes(), w.merges(), w.there()]).toEqual([[], [], w.at.start]);
  });

  it("pushes nothing once the record holds another step left for the person, and names it", async () => {
    const w = await sending();
    writeFileSync(w.at.record, withStep(readFileSync(w.at.record, "utf8"), { does: "Turn the flag on.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }));
    await w.c.until(() => (w.c.workItem(w.first.id)?.steps?.some(({ state }) => state === "left") === true ? true : undefined));
    w.goes();
    await w.c.until(() => (["step", "record"].includes(line(w, w.c).personHold ?? "") ? true : undefined));
    await readAgain(w.c, 1);
    expect([w.pushes(), w.merges(), said(w, w.c)]).toEqual([[], [], []]);
  });

  it("carries the commit judged and not one that landed after it, which the next read judges as the person's to push (S10)", async () => {
    const w = await sending();
    write(w.first.worktree, join(dirname(w.at.path), "pr.md"), "A report.\n");
    const later = commitAll(w.first.worktree, "docs: a report");
    w.goes();
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    await readAgain(w.c, 1);
    await w.c.until(() => (line(w, w.c).personHold === "head" ? true : undefined));
    expect(later).not.toBe(w.mark);
    expect([w.there(), w.pushes()]).toEqual([w.mark, [`${w.at.start} ${w.mark}`]]);
  });

  it("has the branch take the marks once beside a chain that starts meanwhile, whose stage pushes the same commit (S8)", async () => {
    const w = await sending();
    // The start waits for the worktree's turn, which the send holds, or finds the send still to ask what stands in its way.
    const starts = w.c.startChain(w.first.id);
    w.goes();
    expect(await starts).toBe("done");
    await w.c.until(() => (w.c.workItem(w.first.id)?.chain?.state === "running" ? undefined : true));
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    expect(w.pushes()).toEqual([`${w.at.start} ${w.mark}`]);
    expect(w.gh.calls().filter((call) => call.includes(" pr create"))).toEqual([]);
  });
});

describe("a merge given on a route that takes no inspection (S18, H3)", () => {
  /** Has the head's routing take no inspection and no review, with the merge given, and the head hold no inspection. */
  function uninspected(w: Published): void {
    const { worktree } = w.first;
    const routing = join(w.at.folder, "routing.md");
    writeFileSync(routing, readFileSync(routing, "utf8").replace(/^\| Review \|.*$/mu, "| Review | straight to the PR |").replace(/^\| Inspection \|.*$/mu, "| Inspection | none |"));
    rmSync(join(w.at.folder, INSPECTION_FILE));
    commitAll(worktree, "chore: the route takes no inspection");
    git(worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${w.branch}`);
  }

  it("waits for the person, whose merge it is, and Owlery neither merges nor pushes", async () => {
    const w = await published();
    uninspected(w);
    const at = w.there();
    const c = await w.window();
    await c.until(() => (line(w, c).personHold === "route" ? true : undefined));
    expect(line(w, c)).toMatchObject({ personHold: "route", heldForPerson: true });
    expect(c.workItem(w.first.id)?.state).toMatchObject({ is: "waiting", why: "merge" });
    await readAgain(c, 1);
    expect([line(w, c).personHold, w.there(), w.merges()]).toEqual(["route", at, []]);
    // The route takes an inspection again, and the read that finds it fails at GitHub: the hold ended with the route, whatever GitHub says.
    git(w.first.worktree, "revert", "--no-edit", "HEAD");
    git(w.first.worktree, "push", "--quiet", "origin", `HEAD:refs/heads/${w.branch}`);
    w.gh.set("repo-fails");
    await readAgain(c, 2);
    expect(line(w, c)).toMatchObject({ held: expect.stringContaining("gh repo view does not give") as string, personHold: undefined });
  });
});
