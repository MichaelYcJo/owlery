// layer: process
// A delegated merge of a pull request that declares no work item
// (`src/daemon/release-merge.ts`, #1107, `frame/design.md` H1, A13 and A14):
// its turn of the base, the reads of the turn handed to the caller's
// judgment, the base read again as the last read of GitHub, the merge call
// with `--match-head-commit`, the turn ended whatever came of them, and the
// pull request read again after a merge. Each case calls it with a stand-in
// for the person's `gh` of this file, and no case reaches GitHub. The daemon's
// close that calls it stands in `daemon-release-close.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { MergeReads } from "../src/daemon/chain/pull-request";
import { type GitHubCli, VIEW_FIELDS } from "../src/daemon/github";
import { reviewsArgs } from "../src/daemon/merge-reviews";
import { LET_GO_SAYS, MergeCalls } from "../src/daemon/merge-end";
import { QUEUE_QUERY } from "../src/daemon/merge-queue";
import { MergeTurns } from "../src/daemon/merge-turns";
import { type Lacked, type MergeJudged, delegatedMerge } from "../src/daemon/release-merge";
import { messageAnswer, messageArgs } from "./merge-message-answer";
import { runs } from "./repositories";
import { baseEvent, reviewsPage } from "./reviews-answer";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const URL = "https://github.com/owner/project/pull/80";
const HEAD = "1".repeat(40);
const MERGE_COMMIT = "2".repeat(40);

/** The calls of the stand-in, as it notes them: the turn's five reads, the read of the merge's message, the base read again, the merge and the pull request read again. */
const REPO_VIEW = "repo view --json defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod";
const REVIEWS = ["api", "graphql", ...reviewsArgs(URL, 80, null)].join(" ");
const RULES = "api repos/{owner}/{repo}/rules/branches/main";
const RUNS = `api repos/{owner}/{repo}/actions/runs?head_sha=${HEAD}&per_page=100`;
const COMPARE = `api repos/{owner}/{repo}/compare/main...${HEAD}`;
const MESSAGE = messageArgs(80, "MERGE").join(" ");
const BASE_AGAIN = `pr view ${URL} --json baseRefName`;
const MERGE = `pr merge ${URL} --merge --match-head-commit ${HEAD}`;
const VIEW = `pr view ${URL} --json ${VIEW_FIELDS}`;
const QUEUE_READ = `api graphql --hostname github.com -f owner=owner -f name=project -F number=80 -f query=${QUEUE_QUERY}`;

/** The judgment of a caller that owes the merge with the method the rules allow wherever every read holds, and holds it with the first read's sentence otherwise, as `release-close.ts#closeMergeOwed` judges them. */
const owedOnReads = (reads: MergeReads): MergeJudged => {
  if (reads.reviews.holds) return { owed: false, says: reads.reviews.why };
  if (reads.method.method === null) return { owed: false, says: reads.method.why };
  if (!reads.tip.holds) return { owed: false, says: reads.tip.why };
  if (!reads.runs.ended) return { owed: false, says: reads.runs.why };
  return { owed: true, method: reads.method.method };
};

/**
 * A stand-in for the person's `gh` in a folder of its own, which notes each
 * call and answers the calls of a delegated merge: the repository's methods,
 * or a failure where `repo-fails` stands; the reviews of the pull request,
 * none; whether its merge queue has it, as `queue` holds GitHub's answer, or an
 * answer that does not read where it is absent; the rules on `main` that `rules` holds, or ones that allow a merge commit alone; no workflow run at
 * the head, or those `runs` holds, and the pull requests of the head `pulls` holds, or a failure; the reviews `reviews` holds, or none; a head that lacks as many commits of the base as `behind` holds,
 * none where it is absent, of a base whose tip is named `tip-of-main`, or a failure where `compare-fails` stands; the base read again as
 * the name `base` holds, `main` where it is absent, or a failure with the
 * words `base-fails` holds; the merge's message as `message` holds it, one that
 * closes no issue where it is absent, or a failure where `message-fails`
 * stands; the merge, whose body on its standard input is kept as `merge-body`, refused with the words `refuse` holds,
 * or noted as made in `merged`, taken with nothing made where `took` stands,
 * not answered while `merge-held` stands,
 * and made though the call fails where `cut` stands; and the pull request, at
 * `HEAD` into `main`, merged where `merged` stands, closed where `closed`
 * does, and not read while `view-fails` does. Where `runs-held` stands, the read of the
 * runs at the head answers once `runs-go` stands. The failed read of the
 * methods and the held read of the runs each note their process id, in
 * `pid-repo` and `pid-runs`. Any other call exits 97.
 */
function mergeGh() {
  const base = mkdtempSync(join(tmpdir(), "release-merge-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const folder = join(base, "gh");
  mkdirSync(folder);
  const viewed = (state: string, commit: string) => `{"number":80,"url":"${URL}","state":"${state}","isDraft":false,"headRefOid":"${HEAD}","baseRefName":"main","mergedAt":null,"mergeCommit":${commit},"statusCheckRollup":[]}`;
  const gh = standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'case "$1 $2" in',
      '  "repo view") if [ -e "$d/repo-fails" ]; then echo $$ > "$d/pid.new-repo"; mv "$d/pid.new-repo" "$d/pid-repo"; echo "HTTP 502: Bad Gateway" >&2; exit 1; fi',
      '    echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"SQUASH"}\' ;;',
      `  "api graphql") case "$*" in *"query MergeQueue("*) cat "$d/queue" 2>/dev/null || echo "{}" ;; *"query MergeMessage("*) if [ -e "$d/message-fails" ]; then echo "HTTP 502: Bad Gateway" >&2; exit 1; fi; cat "$d/message" 2>/dev/null || echo '${messageAnswer()}' ;; *) cat "$d/reviews" 2>/dev/null || echo '${JSON.stringify(reviewsPage([]))}' ;; esac ;;`,
      '  "pr view") if [ "$5" = baseRefName ]; then',
      '      if [ -e "$d/base-fails" ]; then cat "$d/base-fails" >&2; exit 1; fi',
      '      printf \'{"baseRefName":"%s"}\\n\' "$(cat "$d/base" 2>/dev/null || echo main)"',
      '    elif [ -e "$d/view-fails" ]; then echo "HTTP 502: Bad Gateway" >&2; exit 1',
      `    elif [ -e "$d/closed" ]; then echo '${viewed("CLOSED", "null")}'`,
      `    elif [ -e "$d/merged" ]; then echo '${viewed("MERGED", `{"oid":"${MERGE_COMMIT}"}`)}'; else echo '${viewed("OPEN", "null")}'; fi ;;`,
      '  "pr merge") case "$*" in *"--body-file -") cat > "$d/merge-body" ;; esac; if [ -e "$d/refuse" ]; then cat "$d/refuse" >&2; exit 1; fi; while [ -e "$d/merge-held" ] && [ -e "$0" ]; do sleep 0.02; done; [ -e "$d/took" ] || touch "$d/merged"; if [ -e "$d/cut" ]; then echo "the call was cut" >&2; exit 1; fi ;;',
      '  "api "*) case "$2" in',
      '    */rules/branches/*) if [ -e "$d/rules" ]; then cat "$d/rules"; else echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["merge"]}}]\'; fi ;;',
      '    */actions/runs\\?*) if [ -e "$d/runs-held" ]; then echo $$ > "$d/pid.new-runs"; mv "$d/pid.new-runs" "$d/pid-runs"; while [ ! -e "$d/runs-go" ] && [ -e "$0" ]; do sleep 0.02; done; fi',
      '      cat "$d/runs" 2>/dev/null || echo \'{"total_count":0,"workflow_runs":[]}\' ;;',
      '    */commits/*/pulls\\?*) cat "$d/pulls" 2>/dev/null || exit 1 ;;',
      '    */compare/*) if [ -e "$d/compare-fails" ]; then echo "HTTP 502: Bad Gateway" >&2; exit 1; fi; printf \'{"behind_by":%s,"base_commit":{"sha":"tip-of-main"}}\\n\' "$(cat "$d/behind" 2>/dev/null || echo 0)" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  const env = Object.fromEntries(Object.entries({ PATH: process.env.PATH }).filter((entry): entry is [string, string] => entry[1] !== undefined));
  const ended = new AbortController();
  const cli: GitHubCli = { gh: [gh], env, cwd: base, limitMs: 30_000, ended: ended.signal };
  const at = (name: string): string => join(folder, name);
  return {
    folder: base,
    cli,
    ended,
    turns: new MergeTurns(),
    kept: new MergeCalls(),
    set: (name: string, text = "") => writeFileSync(at(name), text),
    /** The process id the failed read of the methods or the held read of the runs noted, or undefined while it has not. */
    pidOf: (read: "repo" | "runs"): number | undefined => (existsSync(at(`pid-${read}`)) ? Number(readFileSync(at(`pid-${read}`), "utf8")) : undefined),
    calls: (): string[] => (existsSync(at("calls")) ? readFileSync(at("calls"), "utf8").split("\n").filter((line) => line !== "") : []),
  };
}

/** The pull request as the caller's view read and judged it. */
const pullRequest = { url: URL, number: 80, base: "main", head: HEAD, list: [], listCount: 0 };

/** Whether the turns of `main` let a turn taken now start, so the merge's turn has ended: true once it may start, and a failed wait where the turn before it never ends. */
const turnEnded = async (turns: MergeTurns, folder: string): Promise<boolean> => {
  const next = turns.take(folder, "main");
  let ready: true | undefined;
  void next.ready.then(() => (ready = true));
  const ended = await until(() => ready, "the start of a turn of main, which the end of the turn before it lets start");
  next.end();
  return ended;
};

describe("a delegated merge of a pull request that declares no work item", () => {
  it("asks GitHub nothing before a turn of its base taken before it has ended, then reads the turn's reads at once, hands them to the judgment, reads the merge's message and then the base again last, merges right after it with the method and the head, and reads the pull request again (H1)", async () => {
    const w = mergeGh();
    const before = w.turns.take(w.folder, "main");
    const judged: MergeReads[] = [];
    const judge = (reads: MergeReads): MergeJudged => {
      judged.push(reads);
      return owedOnReads(reads);
    };
    const ended = delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge });
    // A wait that measures time on purpose: a merge that waits for its turn holds no state a case can read, so the case gives one that did not wait the time it takes, then reads that it asked nothing.
    await pause(300, "a delegated merge that did not wait for its turn");
    expect(w.calls()).toEqual([]);
    before.end();
    const end = await ended;
    expect(end).toMatchObject({ asked: true, after: { state: "merged", mergeCommit: MERGE_COMMIT } });
    expect(judged).toEqual([{ reviews: { holds: false, why: null }, method: { method: "merge", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } }]);
    const calls = w.calls();
    expect([calls.slice(0, 5).sort(), calls.slice(5)]).toEqual([[REPO_VIEW, REVIEWS, RULES, RUNS, COMPARE].sort(), [MESSAGE, BASE_AGAIN, MERGE, VIEW]]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
  });

  it("asks no merge and reads no base where the judgment holds the merge, gives the judgment's sentence, and ends its turn", async () => {
    const w = mergeGh();
    const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: () => ({ owed: false, says: "A hold of the caller's." }) });
    expect(end).toEqual({ asked: false, says: "A hold of the caller's." });
    // What the caller says a person ends, and which stop it is, is said of the merge too (#2017, round 3, #2016's H3).
    expect(await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: () => ({ owed: false, says: "A person's.", heldForPerson: true, stops: { is: "changes", at: HEAD } }) })).toEqual({ asked: false, says: "A person's.", heldForPerson: true, stops: { is: "changes", at: HEAD } });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
  });

  it("judges the workflow runs as a work item's merge does: holds with the sentence of a base changed since a run began, and asks for the pull requests of the head only where an older run failed (#2128, A28)", async () => {
    const run = (id: number, conclusion: string) => ({ id, workflow_id: 3, name: "check", event: "pull_request", status: "completed", conclusion, created_at: `2026-12-16T08:0${String(id)}:00Z`, run_started_at: `2026-12-16T08:0${String(id)}:00Z` });
    const merge = async (conclusion: string, set: [string, string][]) => {
      const w = mergeGh();
      w.set("runs", JSON.stringify({ total_count: 2, workflow_runs: [run(2, "success"), run(1, conclusion)] }));
      for (const [name, text] of set) w.set(name, text);
      const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: ({ runs }) => (runs.ended ? { owed: true, method: "merge" } : { owed: false, says: runs.why }) });
      return { end, asked: w.calls().filter((call) => call.includes(`/commits/${HEAD}/pulls?`)).length };
    };
    const other: [string, string] = ["pulls", JSON.stringify([{ number: 81, state: "open", head: { sha: HEAD } }])];
    expect(await merge("success", [other])).toMatchObject({ end: { asked: true }, asked: 0 });
    expect(await merge("failure", [other])).toMatchObject({ end: { asked: false, says: expect.stringContaining("the pull request #81 is open on the same commit") as string }, asked: 1 });
    expect(await merge("failure", [["pulls", "[]"]])).toMatchObject({ end: { asked: true }, asked: 1 });
    expect(await merge("success", [["reviews", JSON.stringify(reviewsPage([], { event: baseEvent("BaseRefChangedEvent", "2026-12-16T09:00:00Z") }))]])).toMatchObject({ end: { asked: false, says: expect.stringContaining("The base of the pull request was changed") as string }, asked: 0 });
  });

  it("asks what the commits of the base the head lacks change only where GitHub says the head lacks some, of the tip GitHub names, goes on where they change nothing, and holds with the sentence given where they do, or with the comparison's where none is asked (#1696)", async () => {
    const lacked = (says: Lacked | null) => {
      const asked: (string | undefined)[] = [];
      return { asked: () => asked, read: (tip: string | undefined) => Promise.resolve(asked.push(tip)).then(() => says) };
    };
    const merge = async (set: [string, string] | null, read?: (tip: string | undefined) => Promise<Lacked | null>) => {
      const w = mergeGh();
      if (set !== null) w.set(...set);
      const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads, ...(read === undefined ? {} : { lacked: read }) });
      expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual(end.asked ? [BASE_AGAIN, MERGE, VIEW] : []);
      return end;
    };
    const nothing = lacked(null);
    expect(await merge(null, nothing.read)).toMatchObject({ asked: true });
    expect(await merge(["compare-fails", ""], nothing.read)).toMatchObject({ asked: false, says: expect.stringContaining("Owlery could not read how the pull request's head compares with main") as string });
    expect(nothing.asked()).toEqual([]);
    expect(await merge(["behind", "2"], nothing.read)).toMatchObject({ asked: true });
    expect(nothing.asked()).toEqual(["tip-of-main"]);
    expect(await merge(["behind", "2"], lacked({ why: "`main` holds a change." }).read)).toEqual({ asked: false, says: "`main` holds a change." });
    // What was not read holds as a comparison that was not: nothing is known of what the head lacks (#2016's H3).
    const behind: unknown[] = [];
    const w = mergeGh();
    w.set("behind", "2");
    await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: (reads) => (behind.push(reads.tip), owedOnReads(reads)), lacked: lacked({ why: "git failed.", readFailed: true }).read });
    expect(behind).toMatchObject([{ holds: false, behind: null, why: "git failed." }]);
    expect(await merge(["behind", "2"])).toEqual({ asked: false, says: "The pull request's head lacks 2 commits of main, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them." });
  });

  it("asks no merge and gives no sentence where what the caller judged stands no more once GitHub has answered, which it asks after the base read again (#2037)", async () => {
    const w = mergeGh();
    const asked: (string | undefined)[] = [];
    const end = await delegatedMerge({ folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads, begins: () => (asked.push(w.calls().at(-1)), null) });
    expect([end, asked]).toEqual([{ asked: false, says: null }, [BASE_AGAIN]]);
    expect(w.calls()).not.toContain(MERGE);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
  });

  it("asks no merge where GitHub names another base at the read again, gives the sentence that names both bases, and ends its turn (A13)", async () => {
    const w = mergeGh();
    w.set("base", "develop");
    const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    expect(end).toEqual({ asked: false, says: "The pull request's base on GitHub is now develop, and Owlery judged its merge into main, so it does not merge it." });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([BASE_AGAIN]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
  });

  it("asks no merge where the read of the base again fails, and gives the sentence with gh's words (A14)", async () => {
    const w = mergeGh();
    w.set("base-fails", "HTTP 502: Bad Gateway\n");
    const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    expect(end).toEqual({ asked: false, says: "Owlery could not read the pull request's base again before its merge into main, so it does not merge it: gh pr view exited with code 1: HTTP 502: Bad Gateway.", readFailed: true });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([BASE_AGAIN]);
  });

  it("hands gh a message that closes no issue the body does not close, and asks no merge where GitHub does not give its own, with the sentence that says so (#2063, S10, S11)", async () => {
    const w = mergeGh();
    const merge = () => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    w.set("message-fails");
    expect(await merge()).toEqual({ asked: false, says: "Owlery could not read the message GitHub would write into the merge's commit, so it does not merge the pull request: gh api graphql exited with code 1: HTTP 502: Bad Gateway.", readFailed: true });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
    unlinkSync(join(w.folder, "gh", "message-fails"));
    w.set("message", messageAnswer({ description: "Closes #7", subject: "Merge pull request #80 from owner/release", body: "release 0.8.0, closes #7 and fixes #9" }));
    expect(await merge()).toMatchObject({ asked: true });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([BASE_AGAIN, `${MERGE} --subject Merge pull request #80 from owner/release --body-file -`, VIEW]);
    expect(readFileSync(join(w.folder, "gh", "merge-body"), "utf8")).toBe("release 0.8.0, closes #7 and fixes `#9`");
  });

  it("gives GitHub's words where GitHub refused the merge and the read after it finds the pull request open, ends its turn, and asks the merge again at the next read, which has read it open (#1641, M2, M8)", async () => {
    const w = mergeGh();
    w.set("refuse", "GraphQL: Head branch was modified. Review and try the merge again.\n");
    const end = await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    expect(end).toEqual({ asked: false, says: "Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. Owlery asks again at each read of the release's close.", heldForPerson: true, stops: { is: "merge", at: HEAD } });
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([BASE_AGAIN, MERGE, VIEW]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
    w.set("rules", JSON.stringify([{ type: "pull_request", parameters: { allowed_merge_methods: ["merge"] } }, { type: "required_status_checks", parameters: { required_status_checks: [{ context: "check" }] } }]));
    expect(await delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads })).toEqual({ asked: false, says: "Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. The rules on main require `check`, of which GitHub lists no passed run at the head. Owlery asks again at each read of the release's close.", heldForPerson: true, stops: { is: "merge", at: HEAD } });
    expect(w.calls().filter((call) => call === MERGE)).toHaveLength(2);
  });

  it("gives the pull request merged where the read after a call that failed says GitHub merged it, and says it is closed where that read finds it so (#1641, M1, M8)", async () => {
    const w = mergeGh();
    w.set("cut");
    const merge = () => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    expect(await merge()).toMatchObject({ asked: true, after: { state: "merged", mergeCommit: MERGE_COMMIT } });
    w.set("closed");
    expect(await merge()).toEqual({ asked: false, says: "GitHub reads the pull request closed without a merge after Owlery asked to merge it.", heldForPerson: true, stops: { is: "held", at: HEAD } });
  });

  it("says nothing of a merge the daemon's close ended, and reads the pull request no more after it (#1641, M15)", async () => {
    const w = mergeGh();
    w.set("merge-held");
    const merge = delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    await until(() => (w.calls().includes(MERGE) ? true : undefined), "the call of the merge");
    w.ended.abort();
    expect(await merge).toEqual({ asked: false, says: null });
    expect([w.calls().at(-1), w.kept.unread(URL)]).toEqual([MERGE, null]);
  });

  it("asks no second merge of a pull request GitHub took a merge of and still reads open, at the same head and checks, and asks it once the checks changed (#1641, M7, M8)", async () => {
    const w = mergeGh();
    w.set("took");
    const merge = (more: Partial<typeof pullRequest> = {}) => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest: { ...pullRequest, ...more }, judge: owedOnReads });
    const says = { asked: false, says: "GitHub took Owlery's merge and holds the pull request open, as where a merge queue merges it later, so Owlery asks no second merge at this head and these checks." };
    expect(await merge()).toEqual(says);
    const from = w.calls().length;
    // The stand-in gives the queue no answer Owlery reads, so the read says neither that the close was judged nor that it failed.
    expect(await merge()).toEqual({ ...says, undecided: true });
    expect(w.calls().slice(from)).toEqual([QUEUE_READ]);
    expect(await merge({ listCount: 1 })).toEqual(says);
    expect(w.calls().filter((call) => call === MERGE)).toHaveLength(2);
  });

  it("leaves to the person a merge GitHub took and let go, through a read of the queue that fails, until the queue has it again or the checks change, and says nothing where the daemon's close ends that read (#2016, S10, S11)", async () => {
    const w = mergeGh();
    w.set("took");
    const merge = (more: Partial<typeof pullRequest> = {}) => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest: { ...pullRequest, ...more }, judge: owedOnReads });
    const queue = (isInMergeQueue: boolean): void => w.set("queue", JSON.stringify({ data: { repository: { pullRequest: { state: "OPEN", isInMergeQueue, autoMergeRequest: null } } } }));
    const took = await merge();
    queue(true);
    expect(await merge()).toEqual(took);
    queue(false);
    const left = { asked: false, says: LET_GO_SAYS, heldForPerson: true, stops: { is: "merge", at: HEAD } };
    expect(await merge()).toEqual(left);
    unlinkSync(join(w.folder, "gh", "queue"));
    expect(await merge()).toEqual({ ...left, undecided: true });
    queue(true);
    expect(await merge()).toEqual(took);
    expect(w.calls().filter((call) => call === MERGE)).toHaveLength(1);
    expect(await merge({ listCount: 1 })).toEqual(took);
    expect(w.calls().filter((call) => call === MERGE)).toHaveLength(2);
    w.ended.abort();
    expect(await merge({ listCount: 1 })).toEqual({ asked: false, says: null });
  });

  it("says that Owlery does not know what became of the merge where the read after it fails, ends its turn, keeps that sentence until the pull request is read, and takes a call that ended with 0 as one GitHub took (#1641, M4, M8)", async () => {
    const w = mergeGh();
    w.set("took");
    w.set("view-fails");
    const merge = () => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    const unread = "Owlery does not know whether GitHub merged the pull request, since its read after the merge failed, and reads it again: gh pr view exited with code 1: HTTP 502: Bad Gateway.";
    expect(await merge()).toEqual({ asked: false, says: unread, readFailed: true });
    expect([w.kept.unread(URL), await turnEnded(w.turns, w.folder)]).toEqual([unread, true]);
    // The caller's own read of the pull request, which it makes before each merge, answered it open.
    expect((await merge()).asked).toBe(false);
    expect(await w.turns.unreadInto(w.folder, "main", () => Promise.reject(new Error("no")))).toBeNull();
    expect([w.kept.unread(URL), w.calls().filter((call) => call === MERGE)]).toEqual([null, [MERGE]]);
  });

  it("leaves the base held for a merge whose end no read has said, and asks no merge into a base another holds so while GitHub does not answer for that one, which it reads before the turn's reads (#1641, M5)", async () => {
    const w = mergeGh();
    w.set("view-fails");
    const merge = (more: Partial<typeof pullRequest> = {}) => delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest: { ...pullRequest, ...more }, judge: owedOnReads });
    await merge();
    const other = { url: `${URL}1`, of: 'the work item "First work"' };
    expect(await w.turns.unreadInto(w.folder, "main", () => Promise.reject(new Error("no")))).toEqual({ url: URL, of: "release 0.8.0" });
    w.turns.leaveUnread(w.folder, "main", other);
    const asked = (): string[] => w.calls().filter((call) => call === MERGE);
    const from = w.calls().length;
    // Other checks than the first merge's, which GitHub took, so that this one is owed.
    expect(await merge({ listCount: 1 })).toEqual({ asked: false, says: 'Owlery has not read what became of its merge of the work item "First work" into main, so it asks no other merge into main until GitHub answers for that pull request.' });
    expect([w.calls()[from], asked().length]).toEqual([`pr view ${URL}1 --json ${VIEW_FIELDS}`, 1]);
    unlinkSync(join(w.folder, "gh", "view-fails"));
    expect(await merge({ listCount: 1 })).toMatchObject({ asked: true });
    expect(asked()).toHaveLength(2);
  });

  it("throws where gh repo view fails in its turn, after it ended the turn", async () => {
    const w = mergeGh();
    w.set("repo-fails");
    await expect(delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads })).rejects.toThrow("gh repo view exited with code 1: HTTP 502: Bad Gateway");
    expect(w.calls().filter((call) => call.startsWith("pr "))).toEqual([]);
    expect(await turnEnded(w.turns, w.folder)).toBe(true);
  });

  it("throws the failure of gh repo view, and ends its turn, only once another read of the turn still under way has settled, whether GitHub answers it or the daemon's close ends it, and leaves no process of it running (#1755)", async () => {
    for (const settles of ["GitHub's answer", "the daemon's close"]) {
      const w = mergeGh();
      w.set("repo-fails");
      w.set("runs-held");
      const seen: string[] = [];
      const ended = delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads }).then(
        () => undefined,
        (error: unknown) => {
          seen.push("threw");
          return error;
        },
      );
      const next = w.turns.take(w.folder, "main");
      const nextReady = next.ready.then(() => seen.push("the turn ended"));
      const pid = await until(() => w.pidOf("runs"), "the process id of the held read");
      const failed = await until(() => w.pidOf("repo"), "the process id of gh repo view");
      await until(() => (runs(failed) ? undefined : true), "the end of gh repo view");
      // A wait that measures time on purpose: a merge that threw at the failure alone would throw within it.
      await pause(300, "no throw while the held read runs");
      expect([settles, seen, runs(pid)]).toEqual([settles, [], true]);
      if (settles === "GitHub's answer") w.set("runs-go");
      else w.ended.abort();
      expect(await ended).toEqual(new Error("gh repo view exited with code 1: HTTP 502: Bad Gateway"));
      expect(runs(pid), settles).toBe(false);
      await nextReady;
      next.end();
      expect(w.calls().filter((call) => call.startsWith("pr ")), settles).toEqual([]);
    }
  });

  it("ends what it began for the merge once the read after the call has answered, and also where the merge or that read failed (#2194)", async () => {
    for (const fails of [null, "refuse", "view-fails"]) {
      const w = mergeGh();
      if (fails !== null) w.set(fails, "GraphQL: Head branch was modified.");
      const at: (string | undefined)[] = [];
      await delegatedMerge({ folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads, begins: () => (at.push("begins"), () => void at.push(w.calls().at(-1))) });
      expect([at.length, at[0], at[1] !== MERGE && at[1]?.startsWith("pr view ") === true], String(fails)).toEqual([2, "begins", true]);
    }
  });

  it("asks GitHub nothing where the daemon's close fired while it waited for its turn, and gives no sentence", async () => {
    const w = mergeGh();
    const before = w.turns.take(w.folder, "main");
    const ended = delegatedMerge({ begins: () => () => undefined, folder: w.folder, cli: w.cli, turns: w.turns, of: "release 0.8.0", calls: w.kept, pullRequest, judge: owedOnReads });
    w.ended.abort();
    before.end();
    expect(await ended).toEqual({ asked: false, says: null });
    expect(w.calls()).toEqual([]);
  });
});
