// layer: daemon
// What a stage left that the daemon's end cut, told before Owlery asks the
// merge of the work item's pull request (`src/daemon/cut-stage-files.ts`,
// #2031): by the watch, for a merge the person gave Owlery, and by a person's
// press of "Merge", each of which then asks no merge, with what the pull
// request or the press's answer says, what a later read or press does, and
// what a worktree that can take no commit or a hook that refuses it leaves.
// So does a press after a stage whose commit was held with nothing written,
// which tells what that commit holds. The other cases put the read of an
// earlier daemon into the run folder. Each runs a daemon on a world of real
// git with a stand-in for `gh` that notes every call, so none reaches GitHub
// or starts an agent. What the act decides is
// `cut-stage-files.test.ts`'s.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { heavyUnreadSays } from "../src/daemon/chain/says";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import { keepsStood } from "../src/daemon/planted-gitlinks-kept";
import { UNSIGNED_DECIDED } from "../src/daemon/role-signing";
import { repoView } from "./chain-delegated";
import { PULL_REQUEST_URL, client } from "./chain-run";
import { type CrafterWork, askBlock, commitInspection, fixes } from "./chain-roles";
import { DIRECTORY, NAME, commitsAfterMain, head, status, write } from "./chain-work-item";
import { CUTS, cutStages, ended, keptAt } from "./cut-stages";
import { pressing } from "./merge-pull-request-cases";
import { ready } from "./planted-repositories";
import { git } from "./repositories";
import { asRole, commitsUnsigned, inheritsNoSigning, signs } from "./signed-repositories";
import { standIn } from "./stand-ins";
import { cleanups, delegated, urlOf } from "./watch-merge-cases";

inheritsNoSigning();

const DECISIONS = `${DIRECTORY}/decisions.md`;
const TOLD = "chore: record what a failed stage changed on the machine";
const TASKS = "What differs since Owlery read the worktree before the fix pass of round 1, which the daemon's end cut: `.vscode/tasks.json` made; git ignores it, so no commit carries it.";
const RECORDED = "Owlery recorded what a stage that the daemon's end cut left as a heavy decision of the work item, in a commit on its branch, so it did not merge the pull request. Read it among the work item's decisions.";
const OFF_BRANCH = (branch: string): string => `Owlery does not merge the pull request, since it first records what a stage that the daemon's end cut left, and could not now: the worktree is not on the branch ${branch}.`;

interface Item {
  id: number;
  createdAt: number;
  worktree: string;
  branch: string | null;
}

/** Leaves what a daemon left that ended while a fix pass of the work item worked: the read from before its session, in the form of the build of #469, the file it wrote, which git ignores, and the stage in the store. */
function cutPass(runDir: string, file: string, { id, createdAt, worktree }: Item): void {
  writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".vscode/\n");
  write(runDir, `run-files/${String(id)}.json`, JSON.stringify({ form: 1, createdAt, worktree, head: head(worktree), merging: null, files: [], staged: [] }));
  // Nothing of the records has to be read of this stage: what a session did there is `cut-session-records.test.ts`'s.
  write(runDir, `session-texts/${String(id)}.json`, JSON.stringify({ form: 1, createdAt, worktree, stage: { kind: "fix-pass", round: 1, startedAt: 1 }, texts: null }));
  write(worktree, ".vscode/tasks.json", "{}\n");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: unknown }[] }[] };
  store.repositories[0]!.workItems.find((item) => item.id === id)!.chain = { state: "stopped", says: "The daemon ended while the fix pass of round 1 ran.", since: 1, stages: [{ kind: "fix-pass", round: 1, state: "failed", failure: DAEMON_ENDED, startedAt: 1, endedAt: null, headlessId: null, refusals: 0, gate: null, runFiles: [".vscode/tasks.json"] }] };
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
}

/** The decisions the record of the work item's worktree holds, each by what it decided, and the subjects of its branch's commits after `from`. */
function told({ worktree }: Item, from: string): { decided: string[]; commits: string[] } {
  const threads = git(worktree, "ls-files", "--others", "--cached", "--", "agentory/threads").split("\n");
  const record = threads.find((path) => path.endsWith("/decisions.md") && existsSync(join(worktree, path)));
  return { decided: record === undefined ? [] : readDecisionRecord(readFileSync(join(worktree, record), "utf8")).decisions.filter(({ kind }) => kind === "local").map(({ decided }) => decided), commits: git(worktree, "log", "--format=%s", `${from}..HEAD`).split("\n").filter((line) => line !== "") };
}

const kept = (runDir: string, { id }: Item): boolean => existsSync(join(runDir, "run-files", `${String(id)}.json`));

describe("a merge the person gave Owlery, after a cut stage (#2031)", () => {
  /** The first work item of two whose merge the person gave Owlery, cut as `cutPass` leaves it, and a daemon whose watch then reads its pull request; `before` changes the world first. */
  async function watched(before: (item: Item, gh: Awaited<ReturnType<typeof delegated>>["gh"]) => void = () => undefined) {
    const stood = await delegated((gh) => gh.set("behind", "0"));
    const item = stood.workItems[0] as unknown as Item;
    cutPass(stood.runDir, stood.file, item);
    const from = head(item.worktree);
    before(item, stood.gh);
    const started = await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
    const c = await client(started, cleanups);
    await c.message("ready");
    /** The sentences the pull request said its merge was held with, in every list the daemon sent but those before its first read, since a later read of the watch says anew what then holds it. */
    const said = (): string[] => c.messages.flatMap((message) => (message.type === "inbox" || message.type === "ready" ? message.workItems.filter(({ id }) => id === item.id).flatMap(({ pullRequest }) => pullRequest?.held ?? []).filter((held) => held !== NEXT_READ_SAYS) : []));
    const says = (sentence: string) => c.until(() => (said().includes(sentence) ? true : undefined));
    const merges = (): string[] => stood.gh.calls().filter((call) => call.includes(` pr merge ${urlOf(item.id)} `));
    return { ...stood, c, item, from, says, said, merges };
  }

  it("asks no merge at the read that finds it owed: it commits the heavy decision, and the pull request says that the merge waits because of it (T7)", async () => {
    const w = await watched();
    await w.says(RECORDED);
    expect([w.said()[0], w.merges(), told(w.item, w.from), kept(w.runDir, w.item)]).toEqual([RECORDED, [], { decided: [TASKS], commits: [TOLD] }, false]);
    // The person reads what the stage left before the merge goes on, so the hold is theirs to end (#2017, round 2).
    const held = w.c.messages.flatMap((message) => (message.type === "inbox" || message.type === "ready" ? message.workItems.filter(({ id, pullRequest }) => id === w.item.id && pullRequest?.held === RECORDED) : []))[0];
    expect(held?.pullRequest?.heldForPerson).toBe(true);
    await w.c.until(() => (w.c.workItem(w.item.id)?.decisions?.some(({ says, heavy }) => says === TASKS && heavy !== null) ? true : undefined));
    // The commit moved the head, where no inspection is cleared, so the read after that asks no merge either.
    await w.c.asked({ type: "readLists", requestId: 9 });
    await w.says("No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.");
    expect([w.merges(), told(w.item, w.from).commits]).toEqual([[], [TOLD]]);
  });

  it("writes nothing and says why while the worktree stands on another branch, and tells it at the read after that (T9)", async () => {
    const w = await watched(({ worktree }) => void git(worktree, "checkout", "--quiet", "--detach"));
    await w.says(OFF_BRANCH(w.item.branch ?? ""));
    expect([w.said()[0], w.merges(), told(w.item, w.from), kept(w.runDir, w.item)]).toEqual([OFF_BRANCH(w.item.branch ?? ""), [], { decided: [], commits: [] }, true]);
    git(w.item.worktree, "checkout", "--quiet", w.item.branch ?? "");
    await w.c.asked({ type: "readLists", requestId: 9 });
    await w.says(RECORDED);
    expect([w.merges(), told(w.item, w.from)]).toEqual([[], { decided: [TASKS], commits: [TOLD] }]);
  });

  it("asks no merge where the chain told it while GitHub answered the merge's reads, in a decision whose commit a hook refused, so the head did not move, and the person has not read it", async () => {
    const w = await watched(({ worktree }, gh) => {
      gh.set("compare-held");
      standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
    });
    await w.c.until(() => (w.gh.calls().some((call) => call.includes("/compare/")) ? true : undefined));
    expect(await w.c.startChain(w.item.id)).toBe("done");
    await w.c.until(() => (w.c.workItem(w.item.id)?.decisions?.some(({ says, heavy }) => says === TASKS && heavy !== null) ? true : undefined));
    await w.c.chain(w.item.id, "rested");
    w.gh.set("compare-released");
    // The answer comes once the read of every pull request under way has ended.
    await w.c.asked({ type: "readLists", requestId: 9 });
    await w.says(heavyUnreadSays({ heavy: 1, steps: 0 }));
    expect([w.merges(), told(w.item, w.from)]).toEqual([[], { decided: [TASKS], commits: [] }]);
  });
});

describe("a press of Merge after a cut stage (#2031)", () => {
  /** The cleared work item with its open pull request, cut as `cutPass` leaves it, whose stand-in for `gh` answers a press as GitHub would; `before` changes the worktree next. */
  async function pressed(before: (worktree: string, runDir: string, item: Item) => void = () => undefined) {
    const p = await pressing();
    await p.d.close();
    const item = p.a as unknown as Item;
    cutPass(p.runDir, p.file, item);
    before(p.a.worktree, p.runDir, item);
    p.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: p.at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    p.gh.answer("repo", repoView("MERGE"));
    const c = await client(await p.start(), cleanups);
    await c.message("ready");
    const press = (requestId: number) => c.asked({ type: "mergePullRequest", requestId, workItemId: item.id });
    const merges = (): string[][] => p.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
    return { ...p, c, item, press, merges };
  }

  it("refuses the press with what it recorded and where that is read, and judges the next press as any, at a head no inspection cleared (T8)", async () => {
    const p = await pressed();
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: RECORDED });
    expect([p.merges(), told(p.item, p.at), kept(p.runDir, p.item), commitsAfterMain(p.item.worktree).at(-1)?.subject]).toEqual([[], { decided: [TASKS], commits: [TOLD] }, false, TOLD]);
    const next = await p.press(2);
    expect([next.type, "message" in next && next.message === RECORDED, p.merges()]).toEqual(["error", false, []]);
  });

  it("refuses the press at the cleared head while a repository a stage planted stands in the worktree, with its name and what to do, and records at the press after it was deleted (#470)", async () => {
    let made!: ReturnType<typeof ready>;
    const p = await pressed((worktree, runDir, item) => {
      made = ready(cleanups);
      // The record of a stage before which no repository stood, as the daemon that ended left it.
      keepsStood(runDir, item, new Map());
      made.plants(worktree, "vendor/x");
    });
    expect(await p.press(1)).toEqual({ type: "error", requestId: 1, message: "Owlery does not merge the pull request, since it first records what a stage that the daemon's end cut left, and could not now: `vendor/x` did not stand in the worktree when the chain's stage began, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved `vendor/x` out of the worktree, or deleted `vendor/x` where you did not make it. The merge waits until then. What you moved can go back once Owlery has recorded what the stage left." });
    expect([p.merges(), told(p.item, p.at), kept(p.runDir, p.item)]).toEqual([[], { decided: [], commits: [] }, true]);
    rmSync(join(p.item.worktree, "vendor"), { recursive: true });
    expect([await p.press(2), told(p.item, p.at), p.merges()]).toEqual([{ type: "error", requestId: 2, message: RECORDED }, { decided: [TASKS], commits: [TOLD] }, []]);
  });

  it("refuses the press where a hook refuses the commit, whose decision stands written, and the next press merges at the head that did not move (T10)", async () => {
    const p = await pressed((worktree) => standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), 'echo "the hook refuses" >&2; exit 1'));
    const first = await p.press(1);
    expect(first).toMatchObject({ type: "error", message: expect.stringMatching(/^Owlery wrote what a stage .* and git did not commit it: .*the hook refuses, so it did not merge the pull request\./u) as unknown });
    expect([p.merges(), told(p.item, p.at), kept(p.runDir, p.item)]).toEqual([[], { decided: [TASKS], commits: [] }, false]);
    expect(await p.press(2)).toMatchObject({ type: "pullRequestMerged" });
    expect(p.merges().length).toBe(1);
  });
});

/** Finishes the work item of a chain whose daemon closed, by a person's own records of a review and an inspection in place of the chain's, opens its pull request in the store, and starts a daemon whose stand-in for `gh` answers a press as GitHub would. `at` is the head it leaves. */
async function byHand(on: Awaited<ReturnType<ReturnType<typeof cutStages>["upTo"]>>) {
  const { worktree } = on;
  const { branch } = on.item as unknown as Item;
  git(worktree, "rm", "-r", "--quiet", "--force", DIRECTORY);
  git(worktree, "commit", "--quiet", "-m", "chore: review by hand");
  commitInspection(worktree, { workItem: NAME, branch: branch ?? "", base: head(on.made.repo) });
  const at = head(worktree);
  git(worktree, "push", "--quiet", "--set-upstream", "origin", branch ?? "");
  const file = join(on.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const chain = store.repositories[0]!.workItems[0]!.chain as { state: string; stages: { state: string }[] };
  // A chain stored as running starts again with the daemon, so it is stored as a daemon whose start of it was refused leaves it.
  if (chain.state === "running") {
    Object.assign(chain.stages.at(-1)!, { state: "failed", failure: DAEMON_ENDED });
    Object.assign(chain, { state: "stopped", says: "The daemon could not start the chain.", since: 1 });
  }
  store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  on.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
  on.gh.answer("repo", repoView("MERGE"));
  const c = await client(await on.start(), cleanups);
  await c.message("ready");
  const press = (requestId: number) => c.asked({ type: "mergePullRequest", requestId, workItemId: 1 });
  const merges = (): string[][] => on.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
  return { at, c, press, merges };
}

describe("a press of Merge after the daemon's end cut a stage where git's settings sign commits (#2031, #2008)", () => {
  const { upTo } = cutStages(cleanups, []);

  it.each<[string, boolean]>([
    ["records once that the agents' commits are unsigned, and asks no merge, where the cut session made one", true],
    ["merges with nothing told where the person alone made an unsigned one, after the end", false],
  ])("%s", async (_what, committed) => {
    let began = (): void => {};
    const beginning = new Promise<void>((resolve) => (began = resolve));
    const crafter: CrafterWork = async (cwd, prompt) => {
      if (committed) asRole(() => fixes(cwd, prompt));
      began();
      return new Promise<string>(() => {});
    };
    const on = await upTo({ ...CUTS["fix-pass"], given: { crafter } }, { before: signs });
    await on.starts();
    await beginning;
    await on.d.close();
    commitsUnsigned(on.worktree);
    const item = on.item as unknown as Item;
    const { at, press, merges } = await byHand(on);
    if (!committed) {
      expect([(await press(1)).type, merges().length, told(item, at), kept(on.runDir, item)]).toEqual(["pullRequestMerged", 1, { decided: [], commits: [] }, false]);
      return;
    }
    expect([await press(1), merges(), told(item, at), kept(on.runDir, item)]).toEqual([{ type: "error", requestId: 1, message: RECORDED }, [], { decided: [UNSIGNED_DECIDED], commits: [TOLD] }, false]);
    const next = await press(2);
    expect(["message" in next && next.message === RECORDED, told(item, at)]).toEqual([false, { decided: [UNSIGNED_DECIDED], commits: [TOLD] }]);
  });
});

describe("a press of Merge after a stage whose commit was held with nothing written (#2031, #470)", () => {
  const { upTo } = cutStages(cleanups, []);
  const HELD = "Owlery recorded what a stage whose commit still waits decided, asked or left to you, in a commit on its branch, so it did not merge the pull request. Read it among the work item's decisions, questions and steps.";
  const ASKED = "Which store holds the drafts?";

  it.each<[string, boolean]>([
    ["that failed over the repository it left", false],
    ["whose own commit waits", true],
  ])("records the decisions and the question of a pass %s, once the person deleted the repository and finished by hand, asks no merge, and the chain's next run says none of it again", async (_which, committed) => {
    const made = ready(cleanups);
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = asRole(() => fixes(cwd, prompt));
      write(cwd, ".vscode/tasks.json", "{}\n");
      write(cwd, ".env", "A=1\n");
      const commit = made.plants(cwd, "vendor/x");
      if (committed) {
        made.enters(cwd, "vendor/x", commit);
        git(cwd, "commit", "--quiet", "-m", "chore: a library");
      }
      return `${said}\n${askBlock({ asks: ASKED, grounds: "The frame names none." })}`;
    };
    const on = await upTo({ ...CUTS["fix-pass"], given: { crafter } }, {
      before: (worktree) => {
        writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".vscode/\n.env\n");
        signs(worktree);
      },
    });
    await on.starts();
    const { state, says } = await ended(on.c);
    expect([state, says.includes("`vendor/x`"), says.includes(".vscode"), existsSync(keptAt(on.runDir))]).toEqual(["stopped", true, false, true]);
    await on.d.close();

    const { worktree } = on;
    const item = on.item as unknown as Item;
    rmSync(join(worktree, "vendor"), { recursive: true });
    if (committed) {
      git(worktree, "update-index", "--force-remove", "vendor/x");
      git(worktree, "commit", "--quiet", "-m", "chore: no library");
    }
    const { at, c, press, merges } = await byHand(on);
    const pressed = await press(1);
    expect([pressed, merges()]).toEqual([{ type: "error", requestId: 1, message: HELD }, []]);
    const { decisions, stageQuestions } = readDecisionRecord(readFileSync(join(worktree, DECISIONS), "utf8"));
    expect(decisions.map(({ decided, heavy }) => [/`\.vscode\/tasks\.json` made/u.test(decided), /`\.env` made/u.test(decided), typeof heavy])).toEqual([[false, true, "string"], [true, false, "string"], [false, false, "string"]]);
    expect(decisions.at(-1)?.decided).toBe(UNSIGNED_DECIDED);
    expect([stageQuestions.map(({ asks }) => asks), told(item, at).commits, status(worktree), existsSync(keptAt(on.runDir))]).toEqual([[ASKED], [TOLD], [], true]);
    expect([kept(on.runDir, item), made.ran()]).toEqual([false, false]);

    // The chain that goes on finishes the kept commit and says none of it again.
    await c.startChain(1);
    await c.until(() => (existsSync(keptAt(on.runDir)) ? undefined : true));
    await ended(c);
    const after = readDecisionRecord(readFileSync(join(worktree, DECISIONS), "utf8"));
    expect([after.decisions.filter(({ kind }) => kind === "local").length, after.stageQuestions.length]).toEqual([3, 1]);
  });
});
