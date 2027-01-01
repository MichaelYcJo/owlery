// layer: daemon
// The daemon's close of a release (`src/daemon/daemon-release-close.ts`,
// #1107, `frame/design.md` A1, A3, A5 to A11, A13, A15 and A16, and #1436's
// A1, A2, A5 to A9, and A13 and A14 of the frame of what remains of #1107):
// once each work item of a release has merged and its branch reads settled,
// the daemon opens or takes the release's pull request into `main`, merges it
// where the person gave Owlery that merge, no request for changes stands
// among its reviews and those reviews read, and its base read again is still
// `main`, and tags the
// merge commit, or waits for the person's merge and tag, and reads the
// release `closed`; and, on a branch an earlier release closed from, the
// close of the release's own work and pull request alone (#1672's C1, C5 and
// M4, and round 2's finding 1), merged where `main` holds of its own nothing
// but the earlier one's merge commit (#1696); and, with the repository's setting off, the
// close's wait while a version file at the release branch's tip does not hold
// the release's number (#1698's `frame/design.md` C1); and the issue the close
// names a work item by once its folder is gone (#1877). Every daemon runs on
// the fake adapter, on a temporary repository whose remote is a bare
// repository beside it, with a stand-in for the person's `gh` of this file
// that merges on that remote as GitHub would, so no case reaches GitHub. What
// the close decides stands in `release-close.test.ts`, its reach to `gh` and
// git in `release-close-github.test.ts`, and the store's close in
// `releases.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ReleaseCloseSubject, type ReleaseCloseUses } from "../src/daemon/daemon-release-close";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import type { MergeTurns } from "../src/daemon/merge-turns";
import { reviewsArgs } from "../src/daemon/merge-reviews";
import { RELEASES_FILE } from "../src/daemon/releases";
import { type ListedRelease, type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { latestRelease } from "./held-release";
import { answerTo, issueText } from "./daemon-archive-cases";
import { cleanups, client, daemon, withDirectory } from "./daemon-run";
import { gitThat } from "./hanging-hook";
import { messageAnswer } from "./merge-message-answer";
import { git, temporaryRepository, writeStore } from "./repositories";
import { reviewsIn } from "./reviews-answer";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

/** The 2026-12-16 09:00 of the machine's clock the cases' daemons read. */
const NOW = new Date(2026, 11, 16, 9).getTime();

/** The address of the release's pull request of a number, as the stand-in prints it. */
const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;

/** The call of the stand-in that reads the first page of the reviews of the release's pull request of a number (`merge-reviews.ts#readMergeReviews`), as it notes it. */
const reviewsCall = (number: number): string => ["api", "graphql", ...reviewsArgs(urlOf(number), number, null)].join(" ");

/** The call of the stand-in that reads the base of the release's pull request of a number again before its merge (`base-again.ts#readBaseAgain`), as it notes it. */
const baseAgain = (number: number): string => `pr view ${urlOf(number)} --json baseRefName`;

/** An answer of the reviews read that holds a review for each login, state and minute given, on one page. */
const reviewsOf = (...reviews: [string, string, number][]): string => reviewsIn("2026-12-16T08", ...reviews);

/** Whether a process of the id stands. */
const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

/**
 * A stand-in for the person's `gh` in a folder of its own under `base`, over
 * the bare remote `remote`, that notes each call and answers the calls of a
 * close: the pull requests into a branch from `pulls-<branch>`, one line each,
 * after it moved the remote's branch to the commit `merges-<branch>` holds,
 * where it stands, as a merge into the branch GitHub made just before it
 * answered;
 * the list of the repository's newest merged pull requests from `newest-merged`, or none;
 * the release's pull request from `listed-<branch>`, or none; `pr create`,
 * which copies the body's file to `body` and lists the pull request it opens
 * by the number `number-<branch>` holds, and keeps the run folder's
 * `releases.json` as it stood at that call as `at-create`; `pr view` of a number, as
 * `view-<number>` holds it where that stands, and otherwise at the tip of
 * the branch `branch-<number>` names on the remote, closed where
 * `closed-<number>` stands, merged where `merged-<number>` holds its merge
 * commit, and open otherwise, its check `inspection` passed or, where
 * `pending-<number>` stands, running, or a check `build` in its place where
 * `unlisted-<number>` stands, and its base alone, read with `--json
 * baseRefName`, as the name `base-again-<number>` holds where it stands, or
 * failing with the words `base-again-fails-<number>` holds; the repository's
 * methods, the rules on
 * a base that allow a merge commit alone, the workflow runs of a head from
 * `runs`, or none, how many
 * commits of `main` the head lacks on the remote with the tip of `main`
 * there, the reviews of a pull
 * request from `reviews`, or none, the pull requests of a commit from `pulls`,
 * a call that fails where it does not stand, and the message of a merge from `message`,
 * or one that closes no issue; and `pr merge`, which
 * fails with the words `refuse-<number>` holds where it stands, has each
 * `pr view` of the number fail from then on where `lost-<number>` stands,
 * until `view-fails-<number>` is taken away, and otherwise
 * makes the merge commit on the remote's `main` as GitHub's merge does and
 * notes `merged <number>`. A branch's name stands in a file's name with `_` for each
 * `/`. The list of the pull requests into a base fails with the words
 * `fail-list` holds while it stands. The next call fails with the words `fail` holds, once, and the next
 * reviews read with the words `fail-reviews` holds, once. While `hold`
 * stands, each call, and while `hold-reviews` stands, each reviews read,
 * notes its process id in `held` and stands until a signal ends it or the
 * case's folder is gone. Any other call exits 97.
 */
function closeGh(base: string, remote: string) {
  const folder = join(base, "close-gh");
  mkdirSync(folder);
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'; R='${remote}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'if [ -e "$d/fail" ]; then cat "$d/fail" >&2; rm -f "$d/fail"; exit 1; fi',
      'if [ "$1 $2" = "api graphql" ] && [ -e "$d/fail-reviews" ]; then cat "$d/fail-reviews" >&2; rm -f "$d/fail-reviews"; exit 1; fi',
      'if [ -e "$d/hold" ] || { [ "$1 $2" = "api graphql" ] && [ -e "$d/hold-reviews" ]; }; then echo $$ >> "$d/held"; while [ -e "$0" ]; do sleep 0.05; done; exit 0; fi',
      'case "$1 $2" in',
      '  "api repos/{owner}/{repo}/pulls?"*) b=$(printf \'%s\' "$2" | sed \'s/.*base=\\([^&]*\\).*/\\1/; s/%2F/_/g\')',
      '    if [ -e "$d/fail-list" ]; then cat "$d/fail-list" >&2; exit 1; fi',
      '    if [ -e "$d/merges-$b" ]; then git -C "$R" update-ref "refs/heads/$(printf \'%s\' "$b" | tr _ /)" "$(cat "$d/merges-$b")"; fi',
      '    cat "$d/pulls-$b" 2>/dev/null ;;',
      '  "pr list") case "$*" in *"--state merged"*) cat "$d/newest-merged" 2>/dev/null || echo "[]"; exit 0 ;; esac; h=$(printf \'%s\' "$4" | tr / _); cat "$d/listed-$h" 2>/dev/null || echo "[]" ;;',
      '  "pr create") h=$(printf \'%s\' "$4" | tr / _); n=$(cat "$d/number-$h")',
      '    cp "$d/../run/releases.json" "$d/at-create"',
      '    for a; do if [ "$prev" = --body-file ]; then cp "$a" "$d/body"; fi; prev=$a; done',
      '    printf \'[{"number":%s,"url":"https://github.com/owner/project/pull/%s","state":"OPEN"}]\' "$n" "$n" > "$d/listed-$h"',
      '    echo "https://github.com/owner/project/pull/$n" ;;',
      '  "pr view") n=${3##*/}; if [ -e "$d/view-$n" ]; then cat "$d/view-$n"; exit 0; fi',
      '    if [ "$5" = baseRefName ] && [ -e "$d/base-again-fails-$n" ]; then cat "$d/base-again-fails-$n" >&2; exit 1; fi',
      '    if [ "$5" = baseRefName ] && [ -e "$d/base-again-$n" ]; then printf \'{"baseRefName":"%s"}\\n\' "$(cat "$d/base-again-$n")"; exit 0; fi',
      '    if [ -e "$d/view-fails-$n" ]; then echo "HTTP 504" >&2; exit 1; fi',
      '    tip=$(git -C "$R" rev-parse "refs/heads/$(cat "$d/branch-$n")")',
      '    s=OPEN; mc=null; if [ -e "$d/closed-$n" ]; then s=CLOSED; elif [ -e "$d/merged-$n" ]; then s=MERGED; mc="{\\"oid\\":\\"$(cat "$d/merged-$n")\\"}"; fi',
      '    r=\'"status":"COMPLETED","conclusion":"SUCCESS"\'; [ ! -e "$d/pending-$n" ] || r=\'"status":"IN_PROGRESS","conclusion":null\'; i=inspection; [ ! -e "$d/unlisted-$n" ] || i=build',
      '    printf \'{"number":%s,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"main","mergedAt":null,"mergeCommit":%s,"statusCheckRollup":[{"__typename":"CheckRun","name":"%s",%s,"detailsUrl":null,"workflowName":"inspection"}]}\\n\' "$n" "$3" "$s" "$tip" "$mc" "$i" "$r" ;;',
      '  "repo view") echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"SQUASH"}\' ;;',
      '  "pr merge") n=${3##*/}; [ ! -e "$d/lost-$n" ] || touch "$d/view-fails-$n"; if [ -e "$d/refuse-$n" ]; then cat "$d/refuse-$n" >&2; exit 1; fi',
      '    tip=$(git -C "$R" rev-parse "refs/heads/$(cat "$d/branch-$n")"); main=$(git -C "$R" rev-parse refs/heads/main)',
      '    t=$(git -C "$R" merge-tree --write-tree "$main" "$tip") && m=$(git -C "$R" commit-tree "$t" -p "$main" -p "$tip" -m "Merge pull request #$n") && git -C "$R" update-ref refs/heads/main "$m" && echo "$m" > "$d/merged-$n" && printf \'merged %s\\n\' "$n" >> "$d/calls" ;;',
      '  "api "*) case "$2" in',
      `    graphql) case "$*" in *"query MergeMessage("*) cat "$d/message" 2>/dev/null || echo '${messageAnswer()}' ;; *) cat "$d/reviews" 2>/dev/null || echo '${reviewsOf()}' ;; esac ;;`,
      '    */rules/branches/*) echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["merge"]}}]\' ;;',
      '    */actions/runs\\?*) cat "$d/runs" 2>/dev/null || echo \'{"total_count":0,"workflow_runs":[]}\' ;;',
      '    */commits/*/pulls\\?*) cat "$d/pulls" 2>/dev/null || exit 1 ;;',
      '    */compare/*) printf \'{"behind_by":%s,"base_commit":{"sha":"%s"}}\\n\' "$(git -C "$R" rev-list --count "${2##*...}..refs/heads/main")" "$(git -C "$R" rev-parse refs/heads/main)" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  const at = (name: string): string => join(folder, name);
  return {
    gh: [at("gh")] as [string],
    calls: (): string[] => (existsSync(at("calls")) ? readFileSync(at("calls"), "utf8").split("\n").filter((line) => line !== "") : []),
    body: (): string => readFileSync(at("body"), "utf8"),
    atCreate: (): Release[] => (JSON.parse(readFileSync(at("at-create"), "utf8")) as { releases: Release[] }).releases,
    held: (): number[] => (existsSync(at("held")) ? readFileSync(at("held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
    set: (name: string, text = "") => writeFileSync(at(name), text),
    drop: (name: string) => rmSync(at(name), { force: true }),
  };
}

/** The release of the store's form: open, opened from issue 7 of its work item, with Owlery or the person to merge it into `main` and tag it. */
const releaseOf = (id: number, version: string, by: "person" | "owlery", more: Partial<Release> = {}): Release => ({
  id,
  repositoryId: 1,
  version,
  branch: `release/v${version}`,
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: null,
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "owlery", words: "Merge each", at: NOW }, releaseMerge: { by, words: releaseMergeWords(by, "main"), at: NOW } },
  request: null,
  state: "open",
  stopped: null,
  openedAt: NOW,
  close: null,
  proposal: null,
  numberTaken: null,
  ...more,
});

/**
 * A repository whose `main` is pushed to a bare remote `origin` beside it,
 * and for each release given its branch on the remote with one commit of
 * work, and, where `unsettled`, the records place with a work item's
 * directory the settle removes; a work item of each release on a worktree of
 * its own whose stored pull request merged into that branch, or reads open
 * where `open` says, and an archived work item of the first release that
 * holds no pull request; the releases in `releases.json`; the stand-in `gh`,
 * which lists that pull request as merged into the branch with a description
 * that closes issue 7, and opens the release's pull request under the number
 * 80 for 0.8.0 and 90 for 0.9.0; and a daemon on the run folder that runs the
 * close, every `everyMs`, with a client. The watch reads an open pull request
 * of a work item every 200 ms. Where `staleTag` says, the remote holds the tag
 * `v0.8.0` on the first commit of `main`. Where `version` says, each
 * release's branch also holds `agentory/config.json`, which names `VERSION`
 * under `Version files`, and `VERSION`, which names `version` (#1698). Where
 * `unseen` says, the first release's work item stores no pull request, and a
 * person merged the one it had by hand, as #1001, leaving no sign of a push of
 * its branch: its records and a commit of work stand on the branch, and their
 * squash on the release's; `gh` lists the merge once the case sets
 * `newest-merged` to the `newestMerged` this gives (#2013).
 */
async function closing(releases: readonly Release[], { unsettled = false, everyMs = 60_000, open = false, staleTag = false, unseen = false, version, gitLimitMs, before = () => undefined }: { unsettled?: boolean; everyMs?: number; open?: boolean; staleTag?: boolean; unseen?: boolean; version?: string; gitLimitMs?: number; before?: (gh: ReturnType<typeof closeGh>, base: string) => void } = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  if (staleTag) git(made.repo, "push", "--quiet", "origin", "main:refs/tags/v0.8.0");
  const gh = closeGh(made.base, remote);
  const places = releases.map((release, index) => {
    git(made.repo, "switch", "--quiet", "-c", release.branch, "main");
    writeFileSync(join(made.repo, `work-${release.version}.txt`), "the release's work\n");
    if (unsettled) {
      mkdirSync(join(made.repo, "agentory", "threads", "1-a"), { recursive: true });
      writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
      writeFileSync(join(made.repo, "agentory", "threads", "1-a", "routing.md"), "# Routing\n");
    }
    if (version !== undefined) {
      mkdirSync(join(made.repo, "agentory"), { recursive: true });
      writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Version files": ["VERSION"] })}\n`);
      writeFileSync(join(made.repo, "VERSION"), `${version}\n`);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", `feat: the work of ${release.version}`);
    git(made.repo, "push", "--quiet", "origin", release.branch);
    git(made.repo, "switch", "--quiet", "main");
    const worktree = join(made.root, `work-${release.version}`);
    git(made.repo, "worktree", "add", "--quiet", "-b", `feat/work-${release.version}`, worktree, "main");
    const name = release.branch.replace(/\//gu, "_");
    const number = release.version === "0.8.0" ? 80 : 90;
    gh.set(`pulls-${name}`, JSON.stringify({ number: 1001 + index, title: `feat: the work of ${release.version}`, body: "Closes #7", state: "closed", merged_at: "2026-12-15T10:00:00Z", repository: "owner/project" }));
    gh.set(`number-${name}`, String(number));
    gh.set(`branch-${String(number)}`, release.branch);
    gh.set(`branch-${String(1001 + index)}`, release.branch);
    return { id: index + 1, title: `The work of ${release.version}`, createdAt: NOW, worktree, baseCommit: git(made.repo, "rev-parse", "main").trim(), baseBranch: `origin/${release.branch}`, branch: `feat/work-${release.version}`, ownsBranch: true };
  });
  const dropped = join(made.root, "dropped");
  git(made.repo, "worktree", "add", "--quiet", "-b", "feat/dropped", dropped, "main");
  const first = releases[0] as Release;
  places.push({ id: places.length + 1, title: "Dropped work", createdAt: NOW, worktree: dropped, baseCommit: git(made.repo, "rev-parse", "main").trim(), baseBranch: `origin/${first.branch}`, branch: "feat/dropped", ownsBranch: true });
  let newestMerged = "[]";
  if (unseen) {
    const { branch, worktree, baseCommit } = places[0]!;
    withDirectory({ branch, worktree }, "1-work");
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", "feat: the work by hand");
    git(made.repo, "switch", "--quiet", first.branch);
    git(made.repo, "merge", "--quiet", "--squash", branch);
    git(made.repo, "commit", "--quiet", "-m", "feat: the work by hand (#1001)");
    git(made.repo, "push", "--quiet", "origin", first.branch);
    const mergeCommit = { oid: git(made.repo, "rev-parse", "HEAD").trim() };
    git(made.repo, "switch", "--quiet", "main");
    const commits = git(worktree, "rev-list", "--reverse", `${baseCommit}..HEAD`).trim().split("\n").map((oid) => ({ oid }));
    const pull = { number: 1001, url: urlOf(1001), headRefName: branch, isCrossRepository: false, baseRefName: first.branch, mergedAt: "2099-01-01T00:00:00Z", headRefOid: commits.at(-1)!.oid, commits, mergeCommit };
    gh.set("view-1001", JSON.stringify({ ...pull, state: "MERGED", isDraft: false, statusCheckRollup: [] }));
    newestMerged = JSON.stringify([pull]);
  }
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  writeStore(runDir, made.repo, places);
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest = (index: number) => ({ number: 1001 + index, url: urlOf(1001 + index), state: open ? "open" : "merged", head: "0".repeat(40), pushed: "0".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null });
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item, index) => (index < releases.length ? { ...item, pullRequest: unseen && index === 0 ? null : pullRequest(index) } : { ...item, archivedAt: NOW }));
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: releases.length + 1, releases }), { mode: 0o600 });
  before(gh, made.base);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: environment(), now: () => NOW, commitPollMs: 60_000, releaseClose: true, releaseCloseMs: everyMs, prPollMs: 200, prRestPollMs: 200, gitLimitMs });
  const c = await client(url);
  await c.message("ready");
  /** Waits for the lists, in `ready` or in an `inbox`, that carry the release of the version as `where` takes it, and gives it. */
  const release = (version: string, where: (release: ListedRelease) => boolean): Promise<ListedRelease> =>
    c.until(() => {
      for (const m of c.messages) {
        const found = m.type === "ready" || m.type === "inbox" ? m.releases?.find((each) => each.version === version && where(each)) : undefined;
        if (found !== undefined) return found;
      }
      return undefined;
    });
  /** The commit a ref of the remote stands at, peeled to its commit, or the empty text where it stands nowhere. */
  const remoteAt = (ref: string): string => git(remote, "for-each-ref", "--format=%(*objectname)%(objectname)", ref).trim().slice(0, 40);
  return { ...made, remote, gh, d, c, release, remoteAt, newestMerged };
}

describe("the daemon's close of a release", () => {
  it("opens the release's pull request once its work merged and its branch reads settled, with the hold on the merges into its branch stored before it opened it (#1739's H1), merges it at its own head where the person gave Owlery the merge, right after it read the pull request's base again behind the turn's reads, tags the merge commit, and reads closed (A1, A5, A6, A7, and H1 of the frame of what remains of #1107)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")]);
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    const tip = w.remoteAt("refs/heads/release/v0.8.0");
    const merge = w.remoteAt("refs/heads/main");
    expect(closed.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: merge, tagged: true, says: null, readAt: NOW, holdsSince: NOW });
    expect(git(w.remote, "cat-file", "-t", "refs/tags/v0.8.0").trim()).toBe("tag");
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe(merge);
    expect(git(w.remote, "rev-parse", `${merge}^2`).trim()).toBe(tip);
    expect(w.gh.atCreate()).toMatchObject([{ state: "open", close: { pullRequest: null, holdsSince: NOW } }]);
    const calls = w.gh.calls();
    expect(calls.filter((call) => call.startsWith("pr create"))).toEqual([expect.stringMatching(/^pr create --head release\/v0\.8\.0 --title Release 0\.8\.0 --body-file \S+ --base main$/u)]);
    expect(w.gh.body()).toBe("Owlery opened this pull request to close release 0.8.0, merging `release/v0.8.0` into `main`.\n\n## Pull requests of the release\n\n- #1001 `feat: the work of 0.8.0`\n\n## Issues it closes\n\nCloses #7");
    expect(calls).toContain(`api repos/{owner}/{repo}/actions/runs?head_sha=${tip}&per_page=100`);
    expect(calls).toContain(`api repos/{owner}/{repo}/compare/main...${tip}`);
    expect(calls.filter((call) => call.startsWith("pr merge"))).toEqual([`pr merge ${urlOf(80)} --merge --match-head-commit ${tip}`]);
    const merging = calls.indexOf(`pr merge ${urlOf(80)} --merge --match-head-commit ${tip}`);
    expect(calls[merging - 1]).toBe(baseAgain(80));
    const turnReads = [reviewsCall(80), "repo view --json defaultBranchRef,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod", `api repos/{owner}/{repo}/actions/runs?head_sha=${tip}&per_page=100`, `api repos/{owner}/{repo}/compare/main...${tip}`];
    expect(turnReads.map((call) => calls.lastIndexOf(call)).filter((at) => at < 0 || at > merging - 1)).toEqual([]);
  });

  it("waits for its settle and opens nothing, takes the pull request that stands open from its branch once the settle's merge removed what it removes, never merges or tags it where the person kept that, and reads closed once the person merged and tagged it (A3, A8, A11, A15)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "person")], { unsettled: true, everyMs: 200, before: (gh) => gh.set("listed-release_v0.8.0", JSON.stringify([{ number: 80, url: urlOf(80), state: "OPEN" }])) });
    const waits = await w.release("0.8.0", (release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(waits.state).toBe("open");
    expect(waits.close?.says).toBe("Waits for the settle of the release: agentory/threads/1-a stands on `release/v0.8.0`, and a settle removes it. With the main checkout on `release/v0.8.0` and level with the remote, press \"Settle the records…\" in the repository's menu and push the commit it makes, or turn on \"Settle a release once its work has merged\" in the repository's settings.");
    // A close that waits for work holds no merge into the release's branch (#1739's H1).
    expect(waits.close && "holdsSince" in waits.close).toBe(false);
    git(w.repo, "switch", "--quiet", "release/v0.8.0");
    git(w.repo, "rm", "--quiet", "-r", "agentory/threads");
    git(w.repo, "commit", "--quiet", "-m", "docs: settle release 0.8.0");
    git(w.repo, "push", "--quiet", "origin", "release/v0.8.0");
    const held = await w.release("0.8.0", (release) => release.state === "closing" && release.close?.says !== null);
    expect(held.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: "The release's pull request #80 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.", heldForPerson: true, readAt: NOW, holdsSince: NOW });
    // The person merges on GitHub, and the close reads the merge and waits for the tag.
    const tip = w.remoteAt("refs/heads/release/v0.8.0");
    const merge = git(w.remote, "commit-tree", `${tip}^{tree}`, "-p", w.remoteAt("refs/heads/main"), "-p", tip, "-m", "Merge pull request #80").trim();
    git(w.remote, "update-ref", "refs/heads/main", merge);
    w.gh.set("merged-80", merge);
    await w.release("0.8.0", (release) => release.close?.says === `The release's pull request #80 merged as ${merge.slice(0, 7)}, and the close waits for the tag \`v0.8.0\` on that commit.` && release.close.heldForPerson === true);
    git(w.remote, "tag", "v0.8.0", merge);
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: merge, tagged: true, says: null, readAt: NOW, holdsSince: NOW });
    expect(w.gh.calls().filter((call) => call.startsWith("pr create") || call.startsWith("pr merge") || call.startsWith("merged") || call.startsWith("api graphql"))).toEqual([]);
  });

  it("waits with the sentence of the version and opens nothing while the version file at the tip does not hold the release's number, with the repository's setting off, and opens, merges and tags once a change into the branch moved it, so the tag's tree names the tag's version (#1698's C1, C3), and names in the body that commit, whose message closes an issue (#2063, S14)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { version: "0.7.1-next", everyMs: 200 });
    const waits = await w.release("0.8.0", (release) => release.close?.says !== null && release.close?.says !== undefined);
    expect(waits.state).toBe("open");
    expect(waits.close?.says).toBe("Waits for the version on `release/v0.8.0` to be the release's number `0.8.0`: `VERSION` names `0.7.1-next`, and a change into `release/v0.8.0` that moves it to `0.8.0` lets the close go on.");
    expect(waits.close && "holdsSince" in waits.close).toBe(false);
    expect(w.gh.calls().filter((call) => call.startsWith("pr create") || call.startsWith("pr merge"))).toEqual([]);
    // A change into the release's branch moves the version to the number, and the close goes on.
    git(w.repo, "switch", "--quiet", "release/v0.8.0");
    writeFileSync(join(w.repo, "VERSION"), "0.8.0\n");
    git(w.repo, "commit", "--quiet", "-am", "chore: move the version to 0.8.0\n\nCloses #7 and fixes #12");
    const moved = git(w.repo, "rev-parse", "--short=7", "HEAD").trim();
    git(w.repo, "push", "--quiet", "origin", "release/v0.8.0");
    git(w.repo, "switch", "--quiet", "main");
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close?.mergeCommit).toBe(w.remoteAt("refs/heads/main"));
    expect(git(w.remote, "show", "refs/tags/v0.8.0:VERSION")).toBe("0.8.0\n");
    // The body names the commit for the issue that no description of the release closes, and not for #7.
    expect(w.gh.body()).toMatch(new RegExp(`\\n\\nCloses #7\\n\\n## Commits that close an issue\\n\\n[^\\n]+\\n\\n- \`${moved}\` says \`fixes #12\`\\.$`, "u"));
  });

  it("asks no merge where the version file at the head GitHub names for the release's pull request does not hold the release's number, though the branch's tip holds it, and says which file names what (#1698's C2)", async () => {
    // GitHub names the head of a branch that still names the marker, as where the pull request's head is not the tip the close read.
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { version: "0.8.0", everyMs: 200, before: (gh) => gh.set("branch-80", "release/stale") });
    git(w.repo, "switch", "--quiet", "-c", "release/stale", "release/v0.8.0");
    writeFileSync(join(w.repo, "VERSION"), "0.7.1-next\n");
    git(w.repo, "commit", "--quiet", "-am", "chore: the marker");
    git(w.repo, "push", "--quiet", "origin", "release/stale");
    git(w.repo, "switch", "--quiet", "main");
    const held = await w.release("0.8.0", (release) => release.close?.says?.startsWith("The head of") === true);
    expect(held.close?.says).toBe("The head of the release's pull request #80 names another version than the release's number `0.8.0`: `VERSION` names `0.7.1-next`, so Owlery does not merge it.");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("api graphql"))).toEqual([]);
  });

  it("merges and tags a release whose kept answer carries the words of releases 0.9.0 and 0.10.0, as it does under the words now shown (#1395, A14)", async () => {
    const earlier = releaseOf(1, "0.8.0", "owlery");
    const stored = { ...earlier, answers: { ...earlier.answers, releaseMerge: { by: "owlery" as const, words: "Owlery merges it into main and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them", at: NOW } } };
    const w = await closing([stored]);
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    const merge = w.remoteAt("refs/heads/main");
    expect(closed.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: merge, tagged: true, says: null, readAt: NOW, holdsSince: NOW });
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe(merge);
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge"))).toHaveLength(1);
  });

  it("takes the merge as the person's where the answer gave Owlery the merge under words that do not grant it: opens the pull request, never merges or tags it, and waits for the person (round 1's finding 5)", async () => {
    const earlier = releaseOf(1, "0.8.0", "owlery");
    const stored = { ...earlier, answers: { ...earlier.answers, releaseMerge: { by: "owlery" as const, words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet", at: NOW } } };
    const w = await closing([stored]);
    const held = await w.release("0.8.0", (release) => release.state === "closing" && release.close?.says !== null);
    expect(held.close?.says).toBe("The release's pull request #80 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit.");
    expect(w.gh.calls().filter((call) => call.startsWith("pr create"))).toHaveLength(1);
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view") || call.startsWith("merged"))).toEqual([]);
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe("");
  });

  it("stops at its pull request closed without a merge, which lifts the hold on the merges into its branch, and goes on once it is open again, which begins the hold again (A9, #1739's A6)", async () => {
    const stored = releaseOf(1, "0.8.0", "owlery", { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } });
    const w = await closing([stored], { everyMs: 200, before: (gh) => gh.set("closed-80") });
    const stopped = await w.release("0.8.0", (release) => release.close?.says !== null);
    expect(stopped.close?.says).toBe("The release's pull request #80 was closed without a merge, so the close stopped: reopen it to continue the close.");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("pr create"))).toEqual([]);
    expect(stopped.close?.holdsSince).toBeNull();
    w.gh.drop("closed-80");
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close?.mergeCommit).toBe(w.remoteAt("refs/tags/v0.8.0"));
    expect(closed.close?.holdsSince).toBe(NOW);
  });

  it("keeps the words of a call that failed and reads again, waits for a check that still runs at the pull request's head with no read of what a merge takes, and keeps GitHub's words where it refused the merge (A5, A13)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => (gh.set("fail", "HTTP 502: Bad Gateway"), gh.set("pending-80")) });
    const failed = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery could not read") === true);
    expect(failed.state).toBe("open");
    expect(failed.close?.says).toBe("Owlery could not read the close of release 0.8.0, and reads it again: gh api repos/{owner}/{repo}/pulls?base=release%2Fv0.8.0&state=all&per_page=100 exited with code 1: HTTP 502: Bad Gateway.");
    const waits = await w.release("0.8.0", (release) => release.state === "closing" && release.close?.says?.startsWith("A check") === true);
    expect(waits.close?.says).toBe("A check on the head of the release's pull request #80 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view") || call.startsWith("api graphql"))).toEqual([]);
    w.gh.set("refuse-80", "GraphQL: Head branch was modified. Review and try the merge again.");
    w.gh.drop("pending-80");
    await w.release("0.8.0", (release) => release.close?.says === "Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. Owlery asks again at each read of the release's close.");
    w.gh.drop("refuse-80");
    await w.release("0.8.0", (release) => release.state === "closed");
  });

  it("opens, merges and tags nothing on a read of the branch whose git came to its limit, says so with the command and the limit while the daemon answers, and closes the release at a read that ends (#2156, S19)", async () => {
    let [hangs, hung] = ["", (): number[] => []];
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], {
      everyMs: 200,
      gitLimitMs: 5000,
      before: (_gh, base) => {
        hangs = join(base, "hangs");
        writeFileSync(hangs, "");
        // The read of the records root's `README.md` at the tip: one that gave nothing would read as no records to settle, and the release would close.
        ({ hung } = gitThat(cleanups, base, `[ -e '${hangs}' ] && [ "$1 $2" = "ls-tree -z" ] && [ "$5" = agentory/README.md ]`, "hang"));
      },
    });
    await until(() => (hung().length > 0 ? true : undefined), "the read of the branch, which hangs");
    w.c.send({ type: "addRepository", requestId: 1, folder: join(w.base, "nowhere") });
    await w.c.message("error", (m) => m.requestId === 1);
    expect(w.c.messages.some((m) => m.type === "inbox" && m.releases?.some(({ close }) => typeof close?.says === "string"))).toBe(false);
    const failed = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery could not read") === true);
    expect([failed.state, failed.close?.says]).toEqual(["open", `Owlery could not read the close of release 0.8.0, and reads it again: git ls-tree -z ${w.remoteAt("refs/heads/release/v0.8.0")} -- agentory/README.md failed: git ls-tree did not end in 5 seconds and was ended.`]);
    expect([w.gh.calls().filter((call) => call.startsWith("pr create") || call.startsWith("pr merge")), git(w.remote, "tag", "--list")]).toEqual([[], ""]);
    rmSync(hangs);
    await w.release("0.8.0", (release) => release.state === "closed");
  });

  it("leaves a check inspection GitHub does not list to the next read where the read opened the pull request, and to the person from that next read on (#2017, round 3), as a stop of a check at that head once it stayed unlisted (#2016, S12)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => gh.set("unlisted-80") });
    const says = "GitHub lists no check inspection that concluded SUCCESS on the head of the release's pull request #80, so Owlery does not merge it.";
    const opened = await w.release("0.8.0", (release) => release.close?.says === says);
    expect([opened.close?.heldForPerson, opened.close?.stops]).toEqual([undefined, undefined]);
    await w.release("0.8.0", (release) => release.close?.says === says && release.close.heldForPerson === true);
    const stop = await w.release("0.8.0", (release) => release.close?.stops !== undefined);
    expect(stop.close).toMatchObject({ says, heldForPerson: true, stops: { is: "check", at: w.remoteAt("refs/heads/release/v0.8.0") } });
    // A run of the head that waits for the person's approval on GitHub is the same stop, with its own sentence.
    w.gh.set("runs", JSON.stringify({ total_count: 1, workflow_runs: [{ id: 1, workflow_id: 1, name: "inspection", event: "pull_request", status: "completed", conclusion: "action_required", run_attempt: 1, created_at: "2026-12-16T08:00:00Z" }] }));
    const approval = await w.release("0.8.0", (release) => release.close?.says?.includes("GitHub waits for an approval of it") === true);
    expect(approval.close).toMatchObject({ heldForPerson: true, stops: stop.close?.stops });
    w.gh.drop("runs");
    w.gh.drop("unlisted-80");
    expect((await w.release("0.8.0", (release) => release.state === "closed")).close).not.toHaveProperty("stops");
  });

  it("holds the release's merge as a stop at its head while another pull request is open on the commit an earlier workflow run failed on, says so in the release's row, and merges once that one is closed (#2128, A28)", async () => {
    const run = (id: number, conclusion: string) => ({ id, workflow_id: 3, name: "check", event: "pull_request", status: "completed", conclusion, created_at: `2026-12-16T08:0${String(id)}:00Z`, run_started_at: `2026-12-16T08:0${String(id)}:00Z` });
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => (gh.set("pending-80"), gh.set("runs", JSON.stringify({ total_count: 2, workflow_runs: [run(2, "success"), run(1, "failure")] }))) });
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("A check") === true);
    const at = w.remoteAt("refs/heads/release/v0.8.0");
    const pulls = (state: string): string => JSON.stringify([{ number: 81, state, head: { sha: at } }]);
    w.gh.set("pulls", pulls("open"));
    w.gh.drop("pending-80");
    const held = await w.release("0.8.0", (release) => release.close?.says?.includes("the pull request #81 is open on the same commit") === true);
    expect(held.close).toMatchObject({ says: expect.stringMatching(/^An earlier run of the workflow check concluded failure/u) as string, heldForPerson: true, stops: { is: "check", at } });
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge"))).toEqual([]);
    w.gh.set("pulls", pulls("closed"));
    await w.release("0.8.0", (release) => release.state === "closed");
  });

  it("says that Owlery does not know what became of the release's merge while no read of its pull request answers, though later reads of the close fail, asks no second merge, and closes the release once a read says GitHub merged it (#1641, M4, M8)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => gh.set("lost-80") });
    const unread = "Owlery does not know whether GitHub merged the pull request, since its read after the merge failed, and reads it again: gh pr view exited with code 1: HTTP 504.";
    await w.release("0.8.0", (release) => release.close?.says === unread);
    const from = w.gh.calls().length;
    await w.c.until(() => (w.gh.calls().slice(from).filter((call) => call.startsWith(`pr view ${urlOf(80)}`)).length >= 3 ? true : undefined));
    const said = w.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : [])).at(-1);
    expect([said?.state, said?.close?.says]).toEqual(["closing", unread]);
    w.gh.drop("view-fails-80");
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close).toMatchObject({ mergeCommit: w.remoteAt("refs/heads/main"), tagged: true, says: null });
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge"))).toHaveLength(1);
  });

  it("says no more that Owlery does not know once a read finds the pull request open, though a later call of that same read fails, whose words the row then gives (#1641, M4, M8)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => (gh.set("lost-80"), gh.set("refuse-80", "GraphQL: Head branch was modified. Review and try the merge again.")) });
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery does not know whether GitHub merged the pull request") === true);
    // The list of the pull requests into the branch, which the close reads after its view of the release's own, fails from here on.
    w.gh.set("fail-list", "HTTP 502: Bad Gateway");
    w.gh.drop("lost-80");
    w.gh.drop("view-fails-80");
    const read = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery could not read the close of release 0.8.0") === true);
    expect(read.close?.says).toContain("HTTP 502: Bad Gateway");
  });

  it("reads the release's work and the pull requests open into its branch again before its merge, and merges nothing while a pull request opened into the branch after the release's own is open (round 1's finding 4)", async () => {
    const stored = releaseOf(1, "0.8.0", "owlery", { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } });
    const w = await closing([stored], { everyMs: 200, before: (gh) => gh.set("pending-80") });
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("A check") === true);
    // While the release's pull request waits for its check, a work item's pull request opens into the release branch, and then the check passes.
    const merged = { number: 1001, title: "feat: the work of 0.8.0", body: "Closes #7", state: "closed", merged_at: "2026-12-15T10:00:00Z", repository: "owner/project" };
    w.gh.set("pulls-release_v0.8.0", [merged, { number: 1050, title: "feat: late work", body: "", state: "open", merged_at: null, repository: "owner/project" }].map((pull) => JSON.stringify(pull)).join("\n"));
    w.gh.drop("pending-80");
    const waits = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Waits for the pull requests") === true);
    expect(waits.state).toBe("closing");
    expect(waits.close?.says).toBe("Waits for the pull requests open into `release/v0.8.0` to merge or close: #1050 (feat: late work).");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("merged") || call.startsWith("pr create") || call.startsWith("pr list"))).toEqual([]);
  });

  it("says that something is left to settle once records come to the release's branch beside its open pull request, as what the close waits for where Owlery holds the merge, and as what it goes on without while the person's merge is all it waits for, while that pull request stands closed and once it merged (#1004, S28)", async () => {
    const CLOSING = { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } };
    const w = await closing([releaseOf(1, "0.8.0", "person", CLOSING)], { everyMs: 200 });
    const now = (where: (close: NonNullable<Release["close"]>) => boolean, of = w) => of.c.until(() => (latestRelease(of.c.messages)?.close && where(latestRelease(of.c.messages)!.close!) ? latestRelease(of.c.messages)!.close! : undefined));
    const records = (of: typeof w, bring: boolean): void => {
      git(of.repo, "switch", "--quiet", "release/v0.8.0");
      if (bring) {
        mkdirSync(join(of.repo, "agentory", "threads", "1-a"), { recursive: true });
        writeFileSync(join(of.repo, "agentory", "README.md"), `${MARKER}\n`);
        writeFileSync(join(of.repo, "agentory", "threads", "1-a", "routing.md"), "# Routing\n");
        git(of.repo, "add", "--all");
      } else git(of.repo, "rm", "--quiet", "-r", "agentory/threads");
      git(of.repo, "commit", "--quiet", "-m", "feat: what came or went");
      git(of.repo, "push", "--quiet", "origin", "release/v0.8.0");
      git(of.repo, "switch", "--quiet", "main");
    };
    expect("unsettled" in (await now(({ says }) => says?.includes("waits for your merge") === true))).toBe(false);
    records(w, true);
    expect((await now(({ unsettled }) => unsettled !== undefined))).toMatchObject({ unsettled: "stands", says: expect.stringContaining("waits for your merge") });
    w.gh.set("closed-80");
    expect((await now(({ liftedBy }) => liftedBy === "release")).unsettled).toBe("stands");
    records(w, false);
    await now(({ unsettled }) => unsettled === undefined);
    w.gh.drop("closed-80");
    await now(({ says }) => says?.includes("waits for your merge") === true);
    records(w, true);
    await now(({ unsettled }) => unsettled === "stands");
    // The person merges over it, and the branch is gone with the merge.
    const tip = w.remoteAt("refs/heads/release/v0.8.0");
    git(w.remote, "update-ref", "refs/heads/main", tip);
    git(w.remote, "update-ref", "-d", "refs/heads/release/v0.8.0");
    w.gh.set("merged-80", tip);
    expect((await now(({ mergeCommit }) => mergeCommit !== null)).unsettled).toBe("stands");

    const owlery = await closing([releaseOf(1, "0.8.0", "owlery", CLOSING)], { everyMs: 200, before: (gh) => gh.set("pending-80") });
    await now(({ says }) => says?.startsWith("A check") === true, owlery);
    records(owlery, true);
    expect(await now(({ says }) => says?.startsWith("Waits for the settle") === true, owlery)).toMatchObject({ unsettled: "holds" });
    records(owlery, false);
    expect("unsettled" in (await now(({ says }) => says?.startsWith("A check") === true, owlery))).toBe(false);
  });

  it("says that something was left to settle at the head the release's pull request merged at, where no read came between, though the branch went on and holds nothing of it now (#1004, S28)", async () => {
    const CLOSING = { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } };
    const w = await closing([releaseOf(1, "0.8.0", "person", CLOSING)], {
      unsettled: true,
      before: (gh, base) => {
        const remote = join(base, "remote.git");
        const head = git(remote, "rev-parse", "refs/heads/release/v0.8.0").trim();
        git(remote, "update-ref", "refs/heads/release/merged", head);
        const empty = git(remote, "rev-parse", "refs/heads/main^{tree}").trim();
        git(remote, "update-ref", "refs/heads/release/v0.8.0", git(remote, "-c", "user.name=Ada", "-c", "user.email=ada@example.com", "commit-tree", empty, "-p", head, "-m", "docs: settle it").trim());
        gh.set("branch-80", "release/merged");
        gh.set("merged-80", head);
      },
    });
    expect((await w.release("0.8.0", ({ close }) => close !== null && close.mergeCommit !== null)).close?.unsettled).toBe("stands");
  });

  it("reads a release's close once the watch stores the merge of its work item's pull request, with no timed read between (A1)", async () => {
    const listed = (state: "open" | "closed", mergedAt: string | null): string => JSON.stringify({ number: 1001, title: "feat: the work of 0.8.0", body: "Closes #7", state, merged_at: mergedAt, repository: "owner/project" });
    const w = await closing([releaseOf(1, "0.8.0", "person")], { open: true, before: (gh) => gh.set("pulls-release_v0.8.0", listed("open", null)) });
    const waits = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Waits for the work") === true);
    expect(waits.close?.says).toBe("Waits for the work to merge: a work item with no issue (feat/work-0.8.0) has its pull request #1001 open.");
    w.gh.set("pulls-release_v0.8.0", listed("closed", "2026-12-15T10:00:00Z"));
    w.gh.set("merged-1001", w.remoteAt("refs/heads/release/v0.8.0"));
    const opened = await w.release("0.8.0", (release) => release.state === "closing");
    expect(opened.close?.pullRequest).toEqual({ number: 80, url: urlOf(80) });
  });

  it("waits no more for a work item whose pull request a person opened and merged on GitHub by hand, though nothing says that its branch was pushed, once the look finds that merge (#2013, S28)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "person")], { unseen: true });
    const waits = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Waits for the work to merge: ") === true);
    expect(waits.close?.says).toBe("Waits for the work to merge: a work item with no issue (feat/work-0.8.0) holds no pull request.");
    w.gh.set("newest-merged", w.newestMerged);
    // The merge the look stores has the close read at once, with no timed read between, and the work item's directory is then what it waits for.
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("Waits for the settle of the release: agentory/threads/1-work stands on `release/v0.8.0`") === true);
    const listed = w.c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).filter(({ id }) => id === 1);
    expect(listed.at(-1)).toMatchObject({ archivedAt: null, pullRequest: { number: 1001, state: "merged", pushed: "" } });
  });

  it("names a work item that holds it by its issue once a person removed the work item's folder by hand (#1877's I7)", async () => {
    const open = JSON.stringify({ number: 1001, title: "feat: the work of 0.8.0", body: "", state: "open", merged_at: null, repository: "owner/project" });
    const w = await closing([releaseOf(1, "0.8.0", "person")], { open: true, everyMs: 200, before: (gh) => gh.set("pulls-release_v0.8.0", open) });
    const worktree = join(w.root, "work-0.8.0");
    writeFileSync(join(withDirectory({ worktree, branch: "feat/work-0.8.0" }), ISSUE_FILE), issueText(7));
    expect(await answerTo(w.c, { type: "readLists" })).toMatchObject({ type: "done" });
    rmSync(worktree, { recursive: true });
    // The reads of the close run one after another, and each asks GitHub once for the pull requests into the branch, so the one before the third call that follows ran whole after the folder went.
    const reads = (): number => w.gh.calls().filter((call) => call.startsWith("api repos/{owner}/{repo}/pulls?")).length;
    const before = reads();
    await until(() => (reads() >= before + 3 ? true : undefined), "the reads of the close after the folder went");
    const said = w.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []).map(({ close }) => close?.says) : []));
    expect(said.at(-1)).toBe("Waits for the work to merge: #7 (feat/work-0.8.0) has its pull request #1001 open.");
  });

  it("merges into main only in its turn of the merges into main, after a merge that took its turn before it has ended (A16)", async () => {
    const stored = releaseOf(1, "0.8.0", "owlery", { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } });
    const w = await closing([stored], { everyMs: 200, before: (gh) => gh.set("pending-80") });
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("A check") === true);
    const turns = (w.d as unknown as { parts: { pullRequest: { mergeTurns: MergeTurns } } }).parts.pullRequest.mergeTurns;
    const held = turns.take(w.repo, "main");
    // The turns the daemon takes after the case's, each by its base, so the case reads that the close waits for its turn.
    const taken: string[] = [];
    const take = turns.take.bind(turns);
    turns.take = (repository, base) => {
      taken.push(base);
      return take(repository, base);
    };
    w.gh.drop("pending-80");
    await w.c.until(() => (taken.includes("main") ? true : undefined));
    // A wait that measures time on purpose: the close holds no state while it waits for its turn, so the case gives a merge that did not wait the time it takes, then reads that none came.
    await pause(500, "a merge into main that did not wait for its turn");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("repo view") || call.includes("/compare/") || call === baseAgain(80))).toEqual([]);
    held.end();
    await w.release("0.8.0", (release) => release.state === "closed");
  });

  /** A release whose close waits for its turn of the merges into `main`, which the case holds until `goes`. */
  async function waitingForMain() {
    const stored = releaseOf(1, "0.8.0", "owlery", { state: "closing", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } });
    const w = await closing([stored], { everyMs: 200, before: (gh) => gh.set("pending-80") });
    await w.release("0.8.0", (release) => release.close?.says?.startsWith("A check") === true);
    const turns = (w.d as unknown as { parts: { pullRequest: { mergeTurns: MergeTurns } } }).parts.pullRequest.mergeTurns;
    const held = turns.take(w.repo, "main");
    const taken: string[] = [];
    const take = turns.take.bind(turns);
    turns.take = (repository, base) => {
      taken.push(base);
      return take(repository, base);
    };
    w.gh.drop("pending-80");
    await w.c.until(() => (taken.includes("main") ? true : undefined));
    return { ...w, goes: () => held.end() };
  }

  it("asks for no merge of a release that took a work item back from the archive while the merge waited for its turn of main, and waits for that work (#2037)", async () => {
    const w = await waitingForMain();
    expect(await answerTo(w.c, { type: "restoreWorkItem", id: 2 })).toMatchObject({ type: "done" });
    w.goes();
    const waits = await w.release("0.8.0", (release) => release.close?.says?.includes("Dropped work") === true || release.close?.says?.includes("feat/dropped") === true);
    expect([waits.state, w.gh.calls().filter((call) => call.startsWith("pr merge"))]).toEqual(["closing", []]);
  });

  it("asks for no merge at a read during which the person had Owlery settle its releases, and merges at the next read, which found nothing to settle (#2037)", async () => {
    const w = await waitingForMain();
    expect(await answerTo(w.c, { type: "setRepository", id: 1, settlesReleases: true })).toMatchObject({ type: "done" });
    w.goes();
    await w.release("0.8.0", (release) => release.state === "closed");
    const calls = w.gh.calls();
    const merges = calls.filter((call) => call.startsWith("pr merge"));
    // The base is read again right before the last look, so the read that asked for no merge left one of these reads.
    expect([merges.length, calls.slice(0, calls.indexOf(merges[0]!)).filter((call) => call === baseAgain(80)).length]).toEqual([1, 2]);
  });

  it("asks no merge where the read of the base again fails, with gh's words, or where GitHub names another base for the release's pull request, naming both, and merges at the first read after GitHub names main again (A13 and A14 of the frame of what remains of #1107)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => gh.set("base-again-fails-80", "HTTP 502: Bad Gateway") });
    const unread = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery could not read the pull request's base") === true);
    expect(unread.state).toBe("closing");
    expect(unread.close?.says).toBe("Owlery could not read the pull request's base again before its merge into main, so it does not merge it: gh pr view exited with code 1: HTTP 502: Bad Gateway.");
    w.gh.set("base-again-80", "release/v0.8.0");
    w.gh.drop("base-again-fails-80");
    const moved = await w.release("0.8.0", (release) => release.close?.says?.startsWith("The pull request's base on GitHub") === true);
    expect(moved.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: null, tagged: false, says: "The pull request's base on GitHub is now release/v0.8.0, and Owlery judged its merge into main, so it does not merge it.", readAt: NOW, holdsSince: NOW });
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("merged"))).toEqual([]);
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe("");
    w.gh.drop("base-again-80");
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close?.mergeCommit).toBe(w.remoteAt("refs/heads/main"));
    expect(w.gh.calls().filter((call) => call.startsWith("merged"))).toEqual(["merged 80"]);
  });

  it("stops after its merge where the remote holds the release's tag on another commit, names both commits, and reads closing (A11)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { staleTag: true });
    const first = w.remoteAt("refs/tags/v0.8.0");
    const stopped = await w.release("0.8.0", (release) => release.close?.mergeCommit !== null && release.close?.says !== null && release.close?.says !== undefined);
    const merge = w.remoteAt("refs/heads/main");
    expect(stopped.state).toBe("closing");
    expect(stopped.close).toEqual({ pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: merge, tagged: false, says: `The tag \`v0.8.0\` stands on the remote origin at ${first.slice(0, 7)}, not on the merge commit ${merge.slice(0, 7)} of the release's pull request, so the close stopped and moved nothing.`, heldForPerson: true, stops: { is: "tag", at: merge }, readAt: NOW, holdsSince: NOW });
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe(first);
  });

  it("ends the call of gh under way at the daemon's close, waits for it, and keeps nothing of the read it cut (A10)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { before: (gh) => gh.set("hold") });
    const [pid] = await w.c.until(() => (w.gh.held().length > 0 ? w.gh.held() : undefined));
    await w.d.close();
    expect(alive(pid as number)).toBe(false);
    const kept = JSON.parse(readFileSync(join(w.base, "run", RELEASES_FILE), "utf8")) as { releases: Release[] };
    expect(kept.releases[0]?.close ?? null).toBeNull();
    expect(w.gh.calls()).toHaveLength(1);
  });

  it("merges two releases of one repository into main one at a time, and holds the second, whose branch was cut before the first merged and lacks its changes, with the files main changed (A16, #1696's S3)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery"), releaseOf(2, "0.9.0", "owlery")]);
    await w.release("0.8.0", (release) => release.state === "closed");
    const second = await w.release("0.9.0", (release) => release.state === "closing" && release.close?.says !== null);
    expect(second.close?.says).toBe("`main` holds commits `release/v0.9.0` lacks, which changed `work-0.8.0.txt` since the last commit the two share, so Owlery does not merge the release's pull request. Merge `main` into `release/v0.9.0` by a merge commit, which keeps the commits of `main`, and Owlery merges once the checks have passed on it, or merge the pull request on GitHub yourself.");
    expect(w.gh.calls().filter((call) => call.startsWith("merged"))).toEqual(["merged 80"]);
    expect(w.remoteAt("refs/tags/v0.9.0")).toBe("");
  });
});

describe("the daemon's close of a release whose pull request a review requests changes on", () => {
  /** The release's pull request #80 as the store keeps it. */
  const pullRequest = { number: 80, url: urlOf(80) };
  const heldSays = "Owlery holds the merge of the release's pull request #80 while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it.";

  it("holds the merge where the reviews do not read and while dana's request for changes stands, says so and who asked, asks GitHub for no merge, and merges and tags at the first read after dana approved (#1436 A1, A2, A5)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => (gh.set("fail-reviews", "HTTP 502: Bad Gateway"), gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "COMMENTED", 2]))) });
    const unread = await w.release("0.8.0", (release) => release.close?.says?.startsWith("Owlery could not read the reviews") === true);
    expect(unread.state).toBe("closing");
    expect(unread.close?.says).toBe("Owlery could not read the reviews of the pull request, so it does not merge it: gh api graphql exited with code 1: HTTP 502: Bad Gateway.");
    const held = await w.release("0.8.0", (release) => release.close?.says === heldSays);
    expect(held.state).toBe("closing");
    expect(held.close).toEqual({ pullRequest, mergeCommit: null, tagged: false, says: heldSays, heldForPerson: true, stops: { is: "changes", at: w.remoteAt("refs/heads/release/v0.8.0") }, readAt: NOW, holdsSince: NOW });
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("merged"))).toEqual([]);
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe("");
    w.gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1], ["dana", "APPROVED", 3]));
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    const merge = w.remoteAt("refs/heads/main");
    expect(closed.close).toEqual({ pullRequest, mergeCommit: merge, tagged: true, says: null, readAt: NOW, holdsSince: NOW });
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe(merge);
    expect(w.gh.calls().filter((call) => call.startsWith("merged"))).toEqual(["merged 80"]);
    expect(w.gh.calls().filter((call) => call === reviewsCall(80)).length).toBeGreaterThanOrEqual(3);
  });

  it("asks for no merge over dana's request, and tags the merge and reads closed once the person merged the release's pull request on GitHub (#1436 A8)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { everyMs: 200, before: (gh) => gh.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1])) });
    await w.release("0.8.0", (release) => release.close?.says === heldSays);
    const tip = w.remoteAt("refs/heads/release/v0.8.0");
    const merge = git(w.remote, "commit-tree", `${tip}^{tree}`, "-p", w.remoteAt("refs/heads/main"), "-p", tip, "-m", "Merge pull request #80").trim();
    git(w.remote, "update-ref", "refs/heads/main", merge);
    w.gh.set("merged-80", merge);
    const closed = await w.release("0.8.0", (release) => release.state === "closed");
    expect(closed.close).toEqual({ pullRequest, mergeCommit: merge, tagged: true, says: null, readAt: NOW, holdsSince: NOW });
    expect(w.remoteAt("refs/tags/v0.8.0")).toBe(merge);
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge") || call.startsWith("merged"))).toEqual([]);
  });

  it("ends the reviews read under way at the daemon's close, and keeps nothing of the read it cut (#1436 A9)", async () => {
    const w = await closing([releaseOf(1, "0.8.0", "owlery")], { before: (gh) => gh.set("hold-reviews") });
    const [pid] = await w.c.until(() => (w.gh.held().length > 0 ? w.gh.held() : undefined));
    await w.d.close();
    expect(alive(pid as number)).toBe(false);
    const kept = JSON.parse(readFileSync(join(w.base, "run", RELEASES_FILE), "utf8")) as { releases: Release[] };
    expect(kept.releases[0]?.close).toEqual({ pullRequest, mergeCommit: null, tagged: false, says: null, readAt: NOW, holdsSince: NOW });
    expect(w.gh.calls().filter((call) => call.startsWith("api graphql"))).toEqual([reviewsCall(80)]);
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge"))).toEqual([]);
  });
});

/** A day of the machine's clock. */
const DAY = 86_400_000;

/**
 * A repository whose releases follow each other on `release/next` (#1672's
 * H3 and H4): release 0.8.0, opened two days before `NOW` and closed, whose
 * work, merged into the branch as pull request #1001 with a description that
 * closes issue 7, merged into the remote's `main` through its pull request
 * #80 at the merge commit `first`; then the work of release 0.9.0, opened a
 * day before `NOW` and open, its merge kept by the person, merged into the
 * branch as #1002, closing issue 8. The store holds the work item of 0.8.0,
 * made after its opening, whose pull request merged and which is not
 * archived, and, where `second` says, the work item of 0.9.0, made after
 * that opening, whose pull request merged. The stand-in `gh` lists #80 as
 * merged from the branch into `main` with the merge commit `first` and the
 * head 0.8.0's tip, lists #1001 with the merge commit `unheld` names, 0.8.0's
 * tip where it names none, and #1002 with 0.9.0's tip, and opens the
 * release's pull request under the number 90. With `late`, it also lists
 * #1003, closing issue 9, merged into the branch at a commit after 0.9.0's
 * tip that it moves the remote's branch to as it answers that list, as a
 * merge GitHub made just before it answered. With `owlery`, the person gave
 * Owlery the merge of 0.9.0, and with `hotfix`, `main` took a commit of its
 * own after 0.8.0's merge, which adds the file `hotfix.txt`. A daemon on the
 * run folder runs the close, every `everyMs`, with a client.
 */
async function sharing({ second = true, unheld, late = false, owlery = false, hotfix = false, everyMs = 60_000 }: { second?: boolean; unheld?: string; late?: boolean; owlery?: boolean; hotfix?: boolean; everyMs?: number } = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  const gh = closeGh(made.base, remote);
  const work = (version: string): string => {
    writeFileSync(join(made.repo, `work-${version}.txt`), "the release's work\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", `feat: the work of ${version}`);
    git(made.repo, "push", "--quiet", "origin", "release/next");
    return git(made.repo, "rev-parse", "HEAD").trim();
  };
  git(made.repo, "switch", "--quiet", "-c", "release/next", "main");
  const earlier = work("0.8.0");
  const first = git(remote, "commit-tree", `${earlier}^{tree}`, "-p", git(remote, "rev-parse", "refs/heads/main").trim(), "-p", earlier, "-m", "Merge pull request #80").trim();
  git(remote, "update-ref", "refs/heads/main", first);
  const later = work("0.9.0");
  git(made.repo, "switch", "--quiet", "main");
  if (hotfix) {
    git(made.repo, "pull", "--quiet", "--ff-only", "origin", "main");
    writeFileSync(join(made.repo, "hotfix.txt"), "a change made on main alone\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "fix: on main alone");
    git(made.repo, "push", "--quiet", "origin", "main");
  }
  const pull = (number: number, version: string, sha: string, closes: number) => JSON.stringify({ number, title: `feat: the work of ${version}`, body: `Closes #${String(closes)}`, state: "closed", merged_at: `2026-12-1${String(closes - 2)}T08:00:00Z`, merge_commit_sha: sha, repository: "owner/project" });
  const pulls = [pull(1001, "0.8.0", unheld ?? earlier, 7), pull(1002, "0.9.0", later, 8)];
  if (late) {
    const merging = git(remote, "commit-tree", `${later}^{tree}`, "-p", later, "-m", "Merge pull request #1003").trim();
    gh.set("merges-release_next", merging);
    pulls.push(pull(1003, "0.9.0 that merged last", merging, 9));
  }
  gh.set("pulls-release_next", pulls.join("\n"));
  gh.set("listed-release_next", JSON.stringify([{ number: 80, url: urlOf(80), state: "MERGED", mergeCommit: { oid: first }, headRefOid: earlier }]));
  gh.set("number-release_next", "90");
  gh.set("branch-90", "release/next");
  gh.set("merged-80", first);
  gh.set("branch-80", "release/next");
  const places = ["0.8.0", ...(second ? ["0.9.0"] : [])].map((version, index) => {
    const worktree = join(made.root, `work-${version}`);
    git(made.repo, "worktree", "add", "--quiet", "-b", `feat/work-${version}`, worktree, "main");
    return { id: index + 1, title: `The work of ${version}`, createdAt: NOW - (version === "0.8.0" ? 2 : 1) * DAY + 60_000, worktree, baseCommit: git(made.repo, "rev-parse", "main").trim(), baseBranch: "origin/release/next", branch: `feat/work-${version}`, ownsBranch: true };
  });
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  writeStore(runDir, made.repo, places);
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item, index) => ({ ...item, pullRequest: { number: 1001 + index, url: urlOf(1001 + index), state: "merged", head: "0".repeat(40), pushed: "0".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } }));
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const closed = releaseOf(1, "0.8.0", "person", { branch: "release/next", openedAt: NOW - 2 * DAY, state: "closed", close: { pullRequest: { number: 80, url: urlOf(80) }, mergeCommit: first, tagged: true, says: null, readAt: NOW - DAY } });
  const open = releaseOf(2, "0.9.0", owlery ? "owlery" : "person", { branch: "release/next", issues: [8], versionMove: 8, openedAt: NOW - DAY });
  writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases: [closed, open] }), { mode: 0o600 });
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: environment(), now: () => NOW, commitPollMs: 60_000, releaseClose: true, releaseCloseMs: everyMs, prPollMs: 60_000, prRestPollMs: 60_000 });
  const c = await client(url);
  await c.message("ready");
  const release = (where: (release: ListedRelease) => boolean): Promise<ListedRelease> =>
    c.until(() => {
      for (const m of c.messages) {
        const found = m.type === "ready" || m.type === "inbox" ? m.releases?.find((each) => each.version === "0.9.0" && where(each)) : undefined;
        if (found !== undefined) return found;
      }
      return undefined;
    });
  const remoteAt = (ref: string): string => git(remote, "for-each-ref", "--format=%(*objectname)%(objectname)", ref).trim().slice(0, 40);
  return { ...made, remote, gh, d, c, release, first, remoteAt };
}

describe("the daemon's close of a release on a branch an earlier release closed from (#1672)", () => {
  it("takes no merged pull request of the earlier release, opens its own, lists only its own pull requests and the issues they close, and tags nothing (C1, C5)", async () => {
    const w = await sharing();
    const closing = await w.release((release) => release.state === "closing" && release.close?.says !== null);
    expect(closing.close).toEqual({ pullRequest: { number: 90, url: urlOf(90) }, mergeCommit: null, tagged: false, says: "The release's pull request #90 waits for your merge into `main`, then for the tag `v0.9.0` on its merge commit.", heldForPerson: true, readAt: NOW, holdsSince: NOW });
    expect(w.gh.calls().filter((call) => call.startsWith("pr create"))).toEqual([expect.stringMatching(/^pr create --head release\/next --title Release 0\.9\.0 --body-file \S+ --base main$/u)]);
    expect(w.gh.body()).toBe("Owlery opened this pull request to close release 0.9.0, merging `release/next` into `main`.\n\n## Pull requests of the release\n\n- #1002 `feat: the work of 0.9.0`\n\n## Issues it closes\n\nCloses #8");
    expect(git(w.remote, "tag", "--list")).toBe("");
  });

  it("merges the release into main, which holds the merge commit of the earlier one that the branch lacks, with the tree of its head, tags it and reads closed, where the person gave Owlery the merge (#1696's S1)", async () => {
    const w = await sharing({ owlery: true });
    const head = w.remoteAt("refs/heads/release/next");
    const closed = await w.release((release) => release.state === "closed" || (release.state === "closing" && release.close?.says !== null));
    const merge = w.remoteAt("refs/heads/main");
    expect(closed).toMatchObject({ state: "closed", close: { pullRequest: { number: 90 }, mergeCommit: merge, tagged: true, says: null } });
    expect(git(w.remote, "rev-parse", `${merge}^1`, `${merge}^2`, `${merge}^{tree}`).trim().split("\n")).toEqual([w.first, head, git(w.remote, "rev-parse", `${head}^{tree}`).trim()]);
    expect(w.remoteAt("refs/tags/v0.9.0")).toBe(merge);
  });

  it("asks GitHub for no merge and pushes no tag where main also took a commit of its own, and says which files it changed and how the release goes on (#1696's S3)", async () => {
    const w = await sharing({ owlery: true, hotfix: true });
    const held = await w.release((release) => release.state === "closing" && release.close?.says !== null);
    expect(held.close?.says).toBe("`main` holds commits `release/next` lacks, which changed `hotfix.txt` since the last commit the two share, so Owlery does not merge the release's pull request. Merge `main` into `release/next` by a merge commit, which keeps the commits of `main`, and Owlery merges once the checks have passed on it, or merge the pull request on GitHub yourself.");
    expect(w.gh.calls().filter((call) => call.startsWith("pr merge"))).toEqual([]);
    expect(git(w.remote, "tag", "--list")).toBe("");
  });

  it("counts no work item of the earlier release among its own, so with none of its own it has nothing to close and opens nothing (M4)", async () => {
    const w = await sharing({ second: false });
    const waits = await w.release((release) => release.close !== null);
    expect(waits).toMatchObject({ state: "open", close: { pullRequest: null, says: "No work item of this release is left that is not archived, so there is nothing to close." } });
    expect(w.gh.calls().filter((call) => call.startsWith("pr "))).toEqual([]);
  });

  it("opens its pull request where the clone does not hold the merge commit GitHub names of an earlier release's pull request into the branch, as a clone made after the branch was removed and cut again, and lists only its own (round 2's finding 1)", async () => {
    const w = await sharing({ unheld: "f".repeat(40) });
    const read = await w.release((release) => (release.close?.says ?? null) !== null);
    expect(read).toMatchObject({ state: "closing", close: { pullRequest: { number: 90, url: urlOf(90) }, says: "The release's pull request #90 waits for your merge into `main`, then for the tag `v0.9.0` on its merge commit." } });
    expect(w.gh.body()).toBe("Owlery opened this pull request to close release 0.9.0, merging `release/next` into `main`.\n\n## Pull requests of the release\n\n- #1002 `feat: the work of 0.9.0`\n\n## Issues it closes\n\nCloses #8");
    expect(git(w.remote, "tag", "--list")).toBe("");
  });

  it("lists the pull request that merged into the branch just before GitHub answered the list of its pull requests, since it fetches the branch's tip after that list (round 2's finding 1)", async () => {
    const w = await sharing({ late: true });
    expect(await w.release((release) => (release.close?.says ?? null) !== null)).toMatchObject({ state: "closing", close: { pullRequest: { number: 90, url: urlOf(90) } } });
    expect(w.gh.body()).toBe("Owlery opened this pull request to close release 0.9.0, merging `release/next` into `main`.\n\n## Pull requests of the release\n\n- #1002 `feat: the work of 0.9.0`\n- #1003 `feat: the work of 0.9.0 that merged last`\n\n## Issues it closes\n\nCloses #8\nCloses #9");
  });
});

describe("which work items the closes wait for", () => {
  it("are each that is not archived of each release that reads open or closing, and none of a closed release, nor any in a daemon that runs no close (#2013, S28), and none of a repository the daemon no longer keeps (#2194)", async () => {
    const releases = [releaseOf(1, "0.8.0", "owlery"), releaseOf(2, "0.9.0", "owlery", { state: "closing" }), releaseOf(3, "0.7.0", "owlery", { state: "closed" }), releaseOf(4, "0.5.0", "owlery", { repositoryId: 2 })];
    const work = (id: number, version: string, archivedAt: number | null = null, repository = 1) => ({ repository: { id: repository }, item: { id, baseBranch: `origin/release/v${version}`, createdAt: NOW, archivedAt, pullRequest: null } });
    const uses = { store: { repositories: () => [{ id: 1 }], workItems: () => [work(1, "0.8.0"), work(2, "0.8.0", NOW), work(3, "0.9.0"), work(4, "0.7.0"), work(5, "0.6.0"), work(6, "0.5.0", null, 2)] }, releases: { releases: () => releases } } as unknown as ReleaseCloseUses;
    const waited = (releaseClose: boolean): number[] => [...new ReleaseCloseSubject({ releaseClose }, uses).waitedFor()];
    expect([waited(true), waited(false)]).toEqual([[1, 3], []]);
  });
});

describe("when the daemon reads a release's close again", () => {
  it("reads a release once the store holds a merge of one of its work items it did not hold at the last look, and not at a change of anything else (A1)", async () => {
    let reads = 0;
    let ended = 0;
    let merged = false;
    const release = releaseOf(1, "0.8.0", "owlery");
    const uses = {
      store: {
        repositories: () => [{ id: 1, folder: "/nowhere" }],
        workItems: () => [{ repository: { id: 1 }, item: { id: 3, baseBranch: "origin/release/v0.8.0", createdAt: NOW, pullRequest: { state: merged ? "merged" : "open" } } }],
      },
      releases: { releases: () => [release], release: () => release, setClose: () => true },
      commandEnvironment: () => {
        reads += 1;
        return Promise.reject(new Error("no environment"));
      },
      personMergesOf: () => [],
      holdEnded: () => {
        ended += 1;
      },
      broadcastInbox: () => undefined,
    } as unknown as ReleaseCloseUses;
    const subject = new ReleaseCloseSubject({ releaseClose: true, releaseCloseMs: 3_600_000 }, uses);
    cleanups.push(() => subject.close());
    subject.storeChanged();
    subject.start();
    await until(() => (reads === 1 ? reads : undefined), "the read at the start");
    subject.storeChanged();
    merged = true;
    subject.storeChanged();
    await until(() => (reads === 2 ? reads : undefined), "the read after the merge");
    subject.storeChanged();
    await subject.close();
    expect(reads).toBe(2);
    // The release held no merge before either read, so neither has the pull requests of its branch read (#1739).
    expect(ended).toBe(0);
  });
});
