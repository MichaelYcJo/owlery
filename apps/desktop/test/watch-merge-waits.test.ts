// layer: daemon
// What a pull request whose merge the person gave Owlery says wherever Owlery
// does not merge it, on a daemon over a real clone and worktree (*Scope* item
// 2 of #2016, #996; S6 to S9): while the work item's chain runs, while the
// person's change of the route waits for its commit, where git refuses a
// commit that Owlery owes the work item, where the branch is gone or its records were moved with git
// itself, and where git failed or the worktree was busy as the merge was
// judged. The stand-in for `gh` is `watch-merge-cases.ts`'s, so nothing
// reaches GitHub. The sentences and what holds first, from values alone, stand
// in `merge-waits.test.ts` and `pull-request-watch.test.ts`, a head that moved
// in the merge's turn in `watch-merge.test.ts`, and reads that failed for an
// hour in `watch-merge-unread.test.ts`.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { recordHoldOf } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import { CHAIN_WAIT_SAYS, ROUTE_WAIT_SAYS, askedNoneSays, branchGoneSays, commitRefusedSays, headUnplacedSays, routedElsewhereSays } from "../src/daemon/merge-waits";
import { notOwnSays } from "../src/daemon/own-routing";
import { READS_AGAIN } from "../src/daemon/pull-request-watch";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import type { PullRequest } from "../src/shared/protocol-github";
import { roles } from "./chain-roles";
import { client } from "./chain-run";
import { commitAll, head, write } from "./chain-work-item";
import { onOwlChain } from "./daemon-route-commit-cases";
import { PROOFER } from "./daemon-run";
import { noticeStandIn } from "./notice-stand-in";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";
import { cleanups, failingGit, urlOf, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;

/** The first work item's pull request, as the newest lists carry it. */
const shown = (w: World): PullRequest => w.c.workItem(w.first.id)!.pullRequest!;
/** What the store holds of the first work item's pull request. */
const stored = (w: World): PullRequest => (JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] }).repositories[0]!.workItems.find(({ id }) => id === w.first.id)!.pullRequest;
/** What the line and the build that waits read of the first work item. */
const line = (w: World) => ({ held: shown(w).held, personHold: shown(w).personHold, heldForPerson: shown(w).heldForPerson, why: w.c.workItem(w.first.id)?.state?.why });
/** Waits until the first work item's pull request says the sentence in the lists. */
const says = (w: World, sentence: string) => w.c.until(() => (shown(w).held === sentence ? true : undefined));
/** Puts the repository on the Owl Chain and names its default branch on GitHub, without which no change of the route takes a merge. */
function takesMerges({ made: { repo } }: World): void {
  onOwlChain({ repo }, []);
  git(repo, "update-ref", "refs/remotes/origin/main", "main");
  git(repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
}
/** Has the daemon read each pull request again, once its answer says the read ended. */
async function readAgain(w: World, requestId: number): Promise<void> {
  w.c.send({ type: "readLists", requestId });
  await w.c.message("done", (m) => m.requestId === requestId);
}
/** No merge of the first work item's pull request was asked. */
const noMerge = (w: World): void => expect(w.callsIn(w.first).filter((call) => call.startsWith("pr merge"))).toEqual([]);

/** The path of the first work item's directory from its worktree's top. */
const directoryOf = (w: World): string => relative(w.first.worktree, workItemDirectory(w.first.worktree, branchOf(w.first))!);

describe("the wait for the chain (S6)", () => {
  it("is said from the lists that carry the chain as running to the last one that does, in place of the stored hold, whose wait for the person the line leaves out meanwhile, and in no list after it", async () => {
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    cleanups.push(() => release());
    const w = await watching((gh) => gh.set("draft-1"), {}, null, true, { roleAdapter: roles({}, { work: () => held }) });
    await w.c.until(() => (shown(w).personHold === "draft" ? true : undefined));
    // A commit of code lapses the inspection, so the chain owes a new one, whose session waits for the case.
    write(w.first.worktree, "feature.txt", "Hello again.\n");
    commitAll(w.first.worktree, "feat: greet again");
    expect(await w.c.startChain(w.first.id)).toBe("done");
    await says(w, CHAIN_WAIT_SAYS);
    expect(line(w).personHold).toBeUndefined();
    expect(stored(w)).toMatchObject({ personHold: "draft", held: "The pull request is a draft, and Owlery merges none until it is marked ready for review." });
    release();
    await w.c.until(() => (["running", undefined].includes(w.c.workItem(w.first.id)?.chain?.state) ? undefined : true));
    const lists = w.c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === w.first.id) : []));
    for (const { chain, pullRequest } of lists) expect([chain?.state === "running", pullRequest?.held === CHAIN_WAIT_SAYS], JSON.stringify(chain?.state)).toEqual(chain?.state === "running" ? [true, true] : [false, false]);
    noMerge(w);
  });
});

describe("the wait for the route's commit (S7)", () => {
  /** The daemon's passes over what is owed and its tries of a commit, cut to moments. */
  const TRIES = { wordPassMs: 50, wordRetryMs: 200, commitPollMs: 200 };
  /** Closes the window, and is over once its connection ended. */
  const leaves = async ({ socket }: World["c"]): Promise<void> => {
    const closed = new Promise<void>((over) => socket.once("close", () => over()));
    socket.close();
    await closed;
  };
  /** The person's change of the first work item's route, which still gives Owlery the merge. */
  const reroutes = async (w: World): Promise<void> => {
    takesMerges(w);
    expect(await w.c.asked({ type: "changeRoute", requestId: 1, workItemId: w.first.id, route: { route: "whole", destination: "merge" }, grounds: "It grew." })).toEqual({ type: "done", requestId: 1 });
  };
  /** The daemon on a commit it owes the first work item, by what `owes` does, the change of its route where none is given, which a hook refuses with the words given, and the hook, with the runs it noted. Where `held`, each run of it waits until the case lets it go on (`lets`). */
  async function refusing(words: string, more: Parameters<typeof watching>[4] = {}, held = false, owes: (w: World) => Promise<void> = reroutes) {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")), {}, null, true, { ...TRIES, ...more });
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const hook = resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim());
    const [ran, said, waits] = [join(w.made.base, "hook-ran"), join(w.made.base, "hook-says"), join(w.made.base, "hook-waits")];
    const [holds, lets] = [() => writeFileSync(waits, ""), () => rmSync(waits, { force: true })];
    cleanups.push(lets);
    if (held) holds();
    mkdirSync(dirname(hook), { recursive: true });
    // The words stand in a file of their own, so the hook stands through each try whatever it says.
    const refuses = (why: string): void => writeFileSync(said, `${why}\n`);
    refuses(words);
    standIn(hook, `echo ran >> '${ran}'; while [ -e '${waits}' ]; do sleep 0.02; done; cat '${said}' >&2; exit 1`);
    await owes(w);
    return { ...w, hook, refuses, holds, lets, runs: () => (existsSync(ran) ? readFileSync(ran, "utf8").trim().split("\n").length : 0) };
  }
  /** What the lists call the commit of a change of the route. */
  const ROUTE = "your change of the work item's route";
  /** Waits until the lists say that the commit was refused with the words given, as the person's hold. */
  const refused = (w: World, words: string) => w.c.until(() => (shown(w).personHold === "commit" && shown(w).held?.includes(words) === true ? true : undefined));

  it("is the person's while a hook refuses the commit of a change that still gives Owlery the merge, and no list says it once the commit stands", async () => {
    const w = await refusing("the first hook says no");
    await refused(w, "the first hook says no");
    const held = shown(w).held!;
    expect(line(w)).toEqual({ held: commitRefusedSays({ what: ROUTE, why: w.c.workItem(w.first.id)!.routeOwed!.why }), personHold: "commit", heldForPerson: true, why: "merge" });
    // The checks pass meanwhile, so the merge would be asked but for the wait, which the store then says of that read.
    w.gh.unset("running-1");
    // A read that falls into a try of the commit finds the worktree busy, so it reads again until one meets the change at rest.
    let requestId = 2;
    for (await readAgain(w, requestId); stored(w).held === askedNoneSays("busy"); await readAgain(w, requestId)) requestId += 1;
    await until(() => (stored(w).held === askedNoneSays("route") ? true : undefined), "the stored sentence of a read that met the change");
    expect(shown(w).held).toBe(held);
    // The store holds the reason with the change, and never the wait as the pull request's.
    expect(stored(w).personHold).toBeUndefined();
    noMerge(w);
    rmSync(w.hook);
    await w.c.until(() => (shown(w).personHold === undefined && w.c.workItem(w.first.id)?.routeOwed == null ? true : undefined));
    expect(git(w.first.worktree, "log", "-1", "--format=%s").trim()).toBe("chore: record the person's change of the work item's route");
  });

  /** Has a commit of the first work item's branch hold a record whose verdict still stands, as the chain leaves one, past the hook of the case. */
  const records = (w: World, text: string): void => {
    const folder = workItemDirectory(w.first.worktree, branchOf(w.first))!;
    const commits = (file: string, words: string): void => {
      writeFileSync(join(folder, file), words);
      git(w.first.worktree, "add", "--", relative(w.first.worktree, join(folder, file)));
      git(w.first.worktree, "commit", "--quiet", "--no-verify", "-m", "docs: record it");
    };
    commits(RECORD_FILE, text);
    commits(INSPECTION_FILE, readFileSync(join(folder, INSPECTION_FILE), "utf8").replace(/^target: [0-9a-f]+/mu, `target: ${head(w.first.worktree)}`));
  };
  /** Lets the checks pass over a branch whose one open pull request GitHub lists, whose body Owlery writes the verdict of that head into. */
  const passes = (w: World): void => {
    w.gh.set("list", JSON.stringify([{ number: 1, url: urlOf(1), headRefOid: head(w.first.worktree), body: "", isCrossRepository: false }]));
    w.gh.unset("running-1");
  };
  /** Has the merge judged past its checks on that record, until it waits for the person as `holds` says. */
  const holdsOn = async (w: World, text: string, holds: "read" | "step"): Promise<void> => {
    records(w, text);
    passes(w);
    let requestId = 10;
    for (await readAgain(w, requestId); shown(w).personHold !== holds; await readAgain(w, requestId)) requestId += 1;
  };
  /** The person's reversal of a decision of the first work item, which is heavy and which the merge waits for their read of, or is not heavy, where a check that runs holds the merge until the reversal stands. */
  const reverses = async (w: World, heavy = true): Promise<void> => {
    const text = withDecision("", { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", ...(heavy ? { heavy: "A later change moves every draft." } : {}), by: "crafter" });
    if (heavy) await holdsOn(w, text, "read");
    else records(w, text);
    await w.c.until(() => (w.c.workItem(w.first.id)?.decisions.length === 1 ? true : undefined));
    w.c.send({ type: "reverseDecision", requestId: 1, workItemId: w.first.id, decisionId: 1, message: "Keep them." });
    await w.c.until(() => (w.c.workItem(w.first.id)?.decisions[0]?.state === "reversed" ? true : undefined));
  };
  /** The person's reversal of a decision that is not heavy, judged past the checks, on which nothing but that reversal holds the merge. */
  const reversesLight = async (w: World): Promise<void> => {
    await reverses(w, false);
    passes(w);
    let requestId = 10;
    for (await readAgain(w, requestId); stored(w).recordHold === undefined; await readAgain(w, requestId)) requestId += 1;
    noMerge(w);
  };
  /** Each commit Owlery owes that a merge waits for: what the person does that owes it, what the lists call it, what they say while no try of it failed that the daemon knows of, and, where a word of the person's is in no commit, whether the commit takes the inspection. */
  const OWED: [string, (w: World) => Promise<void>, string, string, boolean?][] = [
    ["a change of the route", reroutes, ROUTE, commitRefusedSays({ what: ROUTE, why: "1:24PM INF 1 commits scanned" })],
    ["a change of the route beside a decision reversed", async (w) => (await reverses(w), reroutes(w)), ROUTE, commitRefusedSays({ what: ROUTE, why: "1:24PM INF 1 commits scanned", lapses: false }), false],
    [
      "a step marked taken",
      async (w) => {
        await holdsOn(w, withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" }), "step");
        w.c.send({ type: "markStepTaken", requestId: 1, workItemId: w.first.id, stepId: 1 });
        await w.c.until(() => (w.c.workItem(w.first.id)?.steps?.[0]?.state === "taken" ? true : undefined));
      },
      "your mark of 1 step as taken",
      recordHoldOf({ heavy: 0, steps: 1, marked: 1, refused: [] })!.held,
      false,
    ],
    [
      "a heavy decision reversed",
      reverses,
      "your reversal of 1 decision",
      recordHoldOf({ heavy: 0, steps: 0, reversed: 1, refused: [] })!.held,
      true,
    ],
    ["a decision that is not heavy reversed", reversesLight, "your reversal of 1 decision", recordHoldOf({ heavy: 0, steps: 0, reversed: 1, refused: [] })!.held, true],
    [
      "a branch renamed with git",
      async (w) => void git(w.first.worktree, "branch", "-m", "renamed-by-hand"),
      "the branch's new name renamed-by-hand in its routing.md",
      "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.",
    ],
  ];

  it.each(OWED)("is told by the daemon once where the commit of %s is refused, over tries whose words differ and over daemons that start again", async (_, owes, what, before, lapses) => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-route-refused-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const program = noticeStandIn(folder);
    const tells = { noticeGatherMs: 50, noticeApartMs: 0, notifier: program.notifier };
    // The hook waits until no window is connected, since the daemon tells only what it finds then.
    const w = await refusing("1:22PM INF 1 commits scanned", tells, true, owes);
    // The daemon tells nothing before its first whole read has ended.
    await readAgain(w, 2);
    await leaves(w.c);
    w.lets();
    await until(() => (program.said().length > 0 ? true : undefined), "the notice of the first refusal");
    /** Waits for a further try with words of its own, and past the time its notice would take. */
    const further = async (words: string): Promise<void> => {
      w.refuses(words);
      const from = w.runs();
      await until(() => (w.runs() > from + 1 ? true : undefined), "two further tries");
      await pause(600, "no second notice of the change");
    };
    await further("1:24PM INF 1 commits scanned");
    await w.d.close();
    // The next daemon tries the commit once a window connected. Its first lists hold the reason of a change of the route, which the store keeps, and otherwise the wait for a commit whose try has not ended.
    w.holds();
    const again = await w.start({ gh: w.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, ...TRIES, ...tells });
    const c = await client(again, cleanups);
    await c.message("ready");
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.held === before ? true : undefined));
    c.send({ type: "readLists", requestId: 3 });
    await c.message("done", (m) => m.requestId === 3);
    await leaves(c);
    w.lets();
    await further("1:28PM INF 1 commits scanned");
    // The last daemon says the refusal in its lists, and told of nothing.
    const last = await client(again, cleanups);
    await last.until(() => (last.workItem(w.first.id)?.pullRequest?.held === commitRefusedSays({ what, why: "1:28PM INF 1 commits scanned", ...(lapses === undefined ? {} : { lapses }) }) ? true : undefined));
    expect(last.workItem(w.first.id)).toMatchObject({ pullRequest: { personHold: "commit", heldForPerson: true }, state: { why: "merge" } });
    expect(program.said().flat()).toEqual([{ title: "First work", body: "A commit the merge waits for was refused" }]);
  });

  it("is the folder's where that is gone while the change waits, since no commit is tried there, and the commit's again once it is back", async () => {
    const w = await refusing("the first hook says no");
    await refused(w, "the first hook says no");
    const moved = `${w.first.worktree}-moved`;
    renameSync(w.first.worktree, moved);
    await readAgain(w, 2);
    await w.c.until(() => (shown(w).personHold === "folder" ? true : undefined));
    expect(line(w)).toMatchObject({ held: expect.stringMatching(/^The folder of the work item's worktree is gone/u) as string, heldForPerson: true, why: "merge" });
    renameSync(moved, w.first.worktree);
    await readAgain(w, 3);
    await refused(w, "the first hook says no");
    noMerge(w);
  });
});

describe("a branch or records that are not where Owlery reads them (S8)", () => {
  it("names the branch that is gone, as the person's to end once no session works, which can still bring it back, and judges the merge again once the branch stands", async () => {
    let release = (): void => undefined;
    const work = new Promise<void>((resolve) => (release = resolve));
    cleanups.push(() => release());
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")), {}, null, true, { roleAdapter: roles({}, { work: () => work }) });
    const branch = branchOf(w.first);
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    await w.d.startRoleSession(w.first.id, "Quick?", PROOFER);
    git(w.first.worktree, "switch", "--quiet", "-c", "beside");
    git(w.made.repo, "branch", "--quiet", "-D", branch);
    w.gh.unset("running-1");
    await readAgain(w, 1);
    await says(w, branchGoneSays(branch));
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: undefined });
    release();
    await w.c.until(() => (w.c.messages.some((m) => m.type === "headless" && m.headless.state !== "working") ? true : undefined));
    await readAgain(w, 2);
    await w.c.until(() => (shown(w).personHold === "branch" ? true : undefined));
    expect(line(w)).toMatchObject({ held: branchGoneSays(branch), heldForPerson: true, why: "merge" });
    noMerge(w);
    git(w.first.worktree, "switch", "--quiet", "-c", branch);
    await readAgain(w, 3);
    await w.c.until(() => (shown(w).state === "merged" ? true : undefined));
    expect(shown(w).held).toBeUndefined();
  });

  it("follows a branch renamed with git, and calls the person only once the commit of the new name was refused, to what refused it (#1937)", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")), {}, null, true, { wordPassMs: 50, wordRetryMs: 200, commitPollMs: 60_000 });
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const [waits, hook] = [join(w.made.base, "hook-waits"), resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim())];
    const lets = (): void => rmSync(waits, { force: true });
    writeFileSync(waits, "");
    cleanups.push(lets);
    mkdirSync(dirname(hook), { recursive: true });
    standIn(hook, `while [ -e '${waits}' ]; do sleep 0.02; done; exit 1`);
    git(w.first.worktree, "branch", "-m", "renamed-by-hand");
    await readAgain(w, 1);
    await says(w, "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.");
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: undefined });
    lets();
    await w.c.until(() => (w.c.workItem(w.first.id)?.wordOwed?.waits === "retry" ? true : undefined));
    await readAgain(w, 2);
    await says(w, commitRefusedSays({ what: "the branch's new name renamed-by-hand in its routing.md", why: w.c.workItem(w.first.id)!.wordOwed!.why }));
    expect(line(w)).toMatchObject({ personHold: "commit", heldForPerson: true });
    noMerge(w);
  });

  it("calls the person to the routing once a change Owlery did not write stands there beside the new name that waits for its commit, and no more once that change is taken out (#2037 S18)", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")), {}, null, true, { wordPassMs: 50, wordRetryMs: 60_000, commitPollMs: 60_000 });
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const folder = join(w.first.worktree, directoryOf(w));
    const [routing, hook] = [join(folder, "routing.md"), resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim())];
    const refused = (why: string) => says(w, commitRefusedSays({ what: "the branch's new name renamed-by-hand in its routing.md", why }));
    mkdirSync(dirname(hook), { recursive: true });
    standIn(hook, "echo 'the hook says no.' >&2; exit 1");
    git(w.first.worktree, "branch", "-m", "renamed-by-hand");
    await readAgain(w, 1);
    await refused("the hook says no");
    const own = readFileSync(routing, "utf8");
    writeFileSync(routing, `${own}A note.\n`);
    rmSync(hook);
    await refused(notOwnSays(w.first.worktree, folder));
    expect(line(w)).toMatchObject({ personHold: "commit", heldForPerson: true });
    writeFileSync(routing, own);
    await w.c.until(() => (w.c.workItem(w.first.id)?.wordOwed === null ? true : undefined));
    expect(git(w.first.worktree, "status", "--porcelain").trim()).toBe("");
    expect(shown(w).personHold).not.toBe("commit");
    noMerge(w);
  });

  // The branch holds commits of its own whose trailers name the work item, and with no directory that says which work item it is the line reads them as another's, so its state is not asked of here.
  it.each([
    ["none, moved out of the records", (folder: string, worktree: string): string[] => (git(worktree, "mv", folder, "moved-by-hand"), [])],
    ["two, a copy beside it", (folder: string, worktree: string): string[] => (cpSync(join(worktree, folder), join(worktree, `${folder}-again`), { recursive: true }), [folder, `${folder}-again`])],
  ])("says that the head holds no one directory of the work item where it holds %s, as records the person puts right", async (_, moves) => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")));
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const naming = moves(directoryOf(w), w.first.worktree);
    commitAll(w.first.worktree, "docs: move the records");
    w.gh.unset("running-1");
    await readAgain(w, 1);
    await says(w, headUnplacedSays(branchOf(w.first), naming));
    expect(line(w)).toMatchObject({ personHold: "record" });
    noMerge(w);
  });

  it("says that the routing at the head gives the merge to the person, who gave it to Owlery, as the person's record to put right where the inspection there is cleared and with no such word before that", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")));
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    const { worktree } = w.first;
    const change = (file: string, to: (text: string) => string): void => {
      const path = join(directoryOf(w), file);
      write(worktree, path, to(readFileSync(join(worktree, path), "utf8")));
      commitAll(worktree, `docs: change ${file}`);
    };
    const sentence = routedElsewhereSays({ merge: "the person", destination: "open the pull request" });
    change("routing.md", (text) => text.replace(/^\| Merge \|.*$/mu, "| Merge | the person |"));
    await readAgain(w, 1);
    await says(w, sentence);
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: true });
    change("inspection.md", (text) => text.replace(/^target: [0-9a-f]+/mu, `target: ${head(worktree)}`));
    await readAgain(w, 2);
    await w.c.until(() => (shown(w).personHold === "record" ? true : undefined));
    expect(line(w)).toMatchObject({ held: sentence, why: "merge" });
    noMerge(w);
  });
});

describe("a read of the merge that did not come through (S9)", () => {
  it("says that git failed, with its words, and that Owlery reads it again, with no wait for the person, and merges at the next read that comes through", async () => {
    const w = await watching((gh) => (gh.set("running-1"), gh.set("behind", "0")));
    const branch = branchOf(w.first);
    await w.c.until(() => (shown(w).held?.startsWith("A check on the pull request's head still runs") === true ? true : undefined));
    w.gh.unset("running-1");
    const end = failingGit(w.made.base, `case "$*" in *"refs/heads/${branch}") fails ;; esac`);
    await readAgain(w, 1);
    await says(w, `Owlery could not read the clone for the merge, so it does not merge the pull request: fatal: the disk is gone. ${READS_AGAIN}`);
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: undefined });
    noMerge(w);
    end();
    await readAgain(w, 2);
    await w.c.until(() => (shown(w).state === "merged" ? true : undefined));
  });

  it("says that something was under way in the worktree as the last look before the merge came, and asks none", async () => {
    const w = await watching((gh) => gh.set("compare-held"), {}, null, true, { wordPassMs: 50, wordRetryMs: 200, commitPollMs: 200 });
    const { base } = w.made;
    const [arrived, released] = [join(base, "commit-arrived"), join(base, "commit-released")];
    const hook = resolve(w.first.worktree, git(w.first.worktree, "rev-parse", "--git-path", "hooks/pre-commit").trim());
    mkdirSync(dirname(hook), { recursive: true });
    standIn(hook, `touch '${arrived}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    cleanups.push(() => writeFileSync(released, ""));
    // The read waits at GitHub's comparison while a commit of Owlery's takes the worktree's turn, so its last look finds the turn taken.
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.includes("/compare/")) ? true : undefined));
    takesMerges(w);
    expect(await w.c.asked({ type: "changeRoute", requestId: 1, workItemId: w.first.id, route: { route: "whole", destination: "merge" }, grounds: "It grew." })).toEqual({ type: "done", requestId: 1 });
    await until(() => (existsSync(arrived) ? true : undefined), "the commit of the route under way");
    w.gh.set("compare-released");
    await until(() => (stored(w).held === askedNoneSays("busy") ? true : undefined), "the stored sentence of a read that met the commit");
    expect(line(w)).toMatchObject({ held: ROUTE_WAIT_SAYS, personHold: undefined });
    noMerge(w);
    writeFileSync(released, "");
  });

  it("keeps a hold of the person's that the last read to come through left, says after it that the later read failed, and lets both go at the read that finds the hold gone", async () => {
    const w = await watching((gh) => (gh.set("draft-1"), gh.set("behind", "0")));
    const draft = "The pull request is a draft, and Owlery merges none until it is marked ready for review.";
    await says(w, draft);
    w.gh.set("repo-fails");
    await readAgain(w, 1);
    const unread = (words: string): string => `${words}${LAST_READ_FAILED}Owlery merges no pull request while gh repo view does not give the repository's default branch and the merge methods it allows: gh repo view exited with code 1: HTTP 502. ${READS_AGAIN}`;
    await says(w, unread(draft));
    // A second failed read says the failure once, and not after itself.
    await readAgain(w, 2);
    expect(line(w)).toEqual({ held: unread(draft), personHold: "draft", heldForPerson: true, why: "merge" });
    // GitHub reads the pull request as no draft any more while the rest of the read still fails, so the hold is not kept.
    w.gh.unset("draft-1");
    await readAgain(w, 3);
    await says(w, unread("").slice(LAST_READ_FAILED.length));
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: undefined });
    w.gh.unset("repo-fails");
    await readAgain(w, 4);
    await w.c.until(() => (shown(w).state === "merged" ? true : undefined));
  });
});
