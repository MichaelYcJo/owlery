// The world the cases of the settle the daemon starts share
// (`daemon-release-settle.test.ts`, #239 and #1107, and
// `daemon-release-settle-judgment.test.ts`, #1633), and the cases of what a
// closing release leaves out share too (`daemon-release-left-out.test.ts`): a
// repository whose release's branch is pushed to a bare remote beside it, a run
// folder whose store holds the release's work item with its pull request
// merged, and a stand-in for the person's `gh` that answers a close's and a
// settle's calls as GitHub would, so no case reaches GitHub. The run on the
// real path of a settler's judgment (`role-session-settle.test.ts`) writes its
// store and its stand-in with the same helpers.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RELEASES_FILE } from "../src/daemon/releases";
import { settleBranch } from "../src/daemon/release-settle";
import { type ListedRelease, type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { messageAnswer } from "./merge-message-answer";
import { git, temporaryRepository, writeStore } from "./repositories";
import { reviewsIn } from "./reviews-answer";
import { publishFile } from "./stand-in-answers";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

/** The 2026-12-16 09:00 of the machine's clock the cases' daemons read. */
export const NOW = new Date(2026, 11, 16, 9).getTime();
export const BRANCH = "release/next";
export const T = "agentory/threads";
export const F = "```";
/** A record whose one block is an open question, which keeps its directory at every read of the settle. */
export const OPEN = ["# Decisions and questions", "", `${F}iadd`, "question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open", F, ""].join("\n");
/** The `routing.md` of a work item on a branch. */
export const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");
/** The address of a pull request of a number, as the stand-in prints it. */
export const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;
/** A pull request into the release's branch, as one line of the stand-in's list of them. */
export const pullLine = (number: number, title: string, state: "open" | "closed", mergedAt: string | null = null): string => JSON.stringify({ number, title, body: "", state, merged_at: mergedAt, repository: "owner/project" });
/** The work item's pull request, merged into the release's branch. */
export const WORK = pullLine(1001, "feat: the work of 0.8.0", "closed", "2026-12-15T10:00:00Z");
export const SETTLE_TITLE = "chore: settle the records of release 0.8.0";
/** An answer of the reviews read that holds a review for each login, state and minute given, on one page. */
export const reviewsOf = (...reviews: [string, string, number][]): string => reviewsIn("2026-12-16T08", ...reviews);

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
export function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

export function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/**
 * A repository whose `main` is pushed to a bare remote `origin` beside it,
 * with the branch `release/next` pushed one commit later, which adds the
 * records root, `1-a`, a work item's directory the settle removes, and `2-b`,
 * one whose record holds an open question, which every read of the settle
 * keeps; a worktree of the work item on `feat/work`; and a stand-in for the
 * person's `gh` in the folder `gh`, over the bare remote, that notes each call
 * and answers the calls of a close and of a settle as GitHub would: the pull
 * requests into a branch from `pulls-<branch>`, one line each; those from a
 * head from `listed-<head>`, or none; `pr create`, which takes the next
 * number of `next`, keeps the body's file as `body-<head>`, its base as
 * `base-<number>`, its title as `title-<number>` and the run folder's
 * `releases.json` as it stood at that call as `at-create-<number>`, lists the pull request
 * from that head as open and adds it to the open ones into its base; `pr view`
 * of a number, at the tip of the branch `branch-<number>` names on the
 * remote, into the base `base-<number>` names or `main`, merged where
 * `merged-<number>` holds its merge commit, closed where `closed-<number>`
 * stands, and open otherwise, its check
 * `inspection` passed or, where `pending-<number>` stands, running, or, where
 * `undescribed-<number>` stands, listed as a commit status `inspection` in the
 * state `SUCCESS` whose description the read of the head's statuses, a call
 * that exits 97, does not give, and its
 * base alone, read with `--json baseRefName`, as `base-again-<number>` names
 * it where it stands, or failing with the words `base-again-fails-<number>`
 * holds; the repository's methods, the rules on a base that allow a merge
 * commit alone, the workflow runs of a head from `runs`, or none, how many commits of a base the head lacks on
 * the remote, the reviews of a pull request from `reviews`, or none, a message of a
 * merge that closes no issue; and
 * `pr merge`, which fails with the words `refuse-<number>` holds where it
 * stands, takes the merge while the pull request is closed under it where
 * `closes-<number>` stands, takes the merge and makes none where
 * `accept-<number>` stands, as
 * GitHub does where it queues a merge, whose queue then has the pull request
 * until `let-go` stands, and whose read of that queue fails while
 * `queue-fails` stands, refuses a head that is not the tip of the pull request's branch,
 * and otherwise makes the merge commit on the remote's base as GitHub's merge
 * does, lists the pull request as merged from its head and into its base, and
 * notes `merged <number>`. A branch's name stands in a file's name with `_`
 * for each `/`. A call of a kind `fail-<kind>` names, `pulls`, `list`,
 * `create` or `view`, fails once with the words it holds. A call of a kind
 * `hold-<kind>` names, where `again` is the read of a pull request's base
 * alone, notes itself in `held-<kind>` and stands while that file stands, and
 * where the file holds a number, only the call of that pull request does.
 * Any other call exits 97.
 */
export const released = world(() => {
  const { base, repo, root } = temporaryRepository();
  const remote = join(base, "remote.git");
  git(base, "init", "--quiet", "--bare", remote);
  git(repo, "remote", "add", "origin", remote);
  git(repo, "push", "--quiet", "origin", "main");
  git(repo, "switch", "--quiet", "-c", BRANCH);
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, `${T}/1-a/routing.md`, routing("feat/work"));
  write(repo, `${T}/2-b/decisions.md`, OPEN);
  write(repo, "work.txt", "the release's work\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "feat: the work of 0.8.0");
  git(repo, "push", "--quiet", "origin", BRANCH);
  git(repo, "switch", "--quiet", "main");
  const worktree = join(root, "work");
  git(repo, "worktree", "add", "--quiet", "-b", "feat/work", worktree, "main");
  const folder = join(base, "gh");
  mkdirSync(folder);
  settleGh(folder, remote);
  return { base, repo, root, remote, worktree, folder, tip: git(remote, "rev-parse", `refs/heads/${BRANCH}`).trim() };
});

/**
 * Writes the stand-in for the person's `gh` as `gh` in `folder`, over the
 * bare remote `remote`, as the world above states it; the run on the real
 * path of a settler's judgment (`role-session-settle.test.ts`) writes it too.
 */
export function settleGh(folder: string, remote: string): void {
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'; R='${remote}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      "key=other",
      'case "$1 $2" in',
      '  "api repos/{owner}/{repo}/pulls?"*) key=pulls ;;',
      '  "pr list") key=list ;;',
      '  "pr create") key=create ;;',
      '  "pr view") key=view ;;',
      '  "pr merge") key=merge ;;',
      '  "repo view") key=repo ;;',
      '  "api graphql") case "$*" in *"query MergeQueue("*) key=queue ;; *"query MergeMessage("*) key=message ;; *) key=reviews ;; esac ;;',
      '  "api "*) key=api ;;',
      "esac",
      'if [ -e "$d/fail-$key" ]; then cat "$d/fail-$key" >&2; rm -f "$d/fail-$key"; exit 1; fi',
      'h=$key; [ "$key $5" != "view baseRefName" ] || h=again',
      'if [ -e "$d/hold-$h" ]; then case "${3##*/}" in "$(cat "$d/hold-$h")"*) touch "$d/held-$h"; while [ -e "$d/hold-$h" ]; do sleep 0.02; done ;; esac; fi',
      "case $key in",
      '  pulls) b=$(printf \'%s\' "$2" | sed \'s/.*base=\\([^&]*\\).*/\\1/; s/%2F/_/g\'); cat "$d/pulls-$b" 2>/dev/null ;;',
      '  list) h=$(printf \'%s\' "$4" | tr / _); cat "$d/listed-$h" 2>/dev/null || echo "[]" ;;',
      '  create) prev=""; for a; do case "$prev" in --head) h=$a ;; --base) b=$a ;; --title) t=$a ;; --body-file) f=$a ;; esac; prev=$a; done',
      '    n=$(cat "$d/next"); echo $((n + 1)) > "$d/next"; hh=$(printf \'%s\' "$h" | tr / _); bb=$(printf \'%s\' "$b" | tr / _)',
      '    [ ! -e "$d/../run/releases.json" ] || cp "$d/../run/releases.json" "$d/at-create-$n"',
      '    cp "$f" "$d/body-$hh"; echo "$h" > "$d/branch-$n"; echo "$b" > "$d/base-$n"; echo "$t" > "$d/title-$n"',
      '    printf \'[{"number":%s,"url":"https://github.com/owner/project/pull/%s","state":"OPEN"}]\' "$n" "$n" > "$d/listed-$hh"',
      '    printf \'{"number":%s,"title":"%s","body":"","state":"open","merged_at":null,"repository":"owner/project"}\\n\' "$n" "$t" >> "$d/pulls-$bb"',
      '    echo "https://github.com/owner/project/pull/$n" ;;',
      '  view) n=${3##*/}; base=$(cat "$d/base-$n" 2>/dev/null || echo main)',
      '    if [ "$5" = baseRefName ]; then',
      '      if [ -e "$d/base-again-fails-$n" ]; then cat "$d/base-again-fails-$n" >&2; exit 1; fi',
      '      printf \'{"baseRefName":"%s"}\\n\' "$(cat "$d/base-again-$n" 2>/dev/null || echo "$base")"; exit 0',
      "    fi",
      '    tip=$(git -C "$R" rev-parse "refs/heads/$(cat "$d/branch-$n")")',
      '    s=OPEN; mc=null; if [ -e "$d/merged-$n" ]; then s=MERGED; mc="{\\"oid\\":\\"$(cat "$d/merged-$n")\\"}"; elif [ -e "$d/closed-$n" ]; then s=CLOSED; fi',
      '    r=\'"status":"COMPLETED","conclusion":"SUCCESS"\'; [ ! -e "$d/pending-$n" ] || r=\'"status":"IN_PROGRESS","conclusion":null\'',
      '    e="{\\"__typename\\":\\"CheckRun\\",\\"name\\":\\"inspection\\",$r,\\"detailsUrl\\":null,\\"workflowName\\":\\"inspection\\"}"; [ ! -e "$d/undescribed-$n" ] || e=\'{"__typename":"StatusContext","context":"inspection","state":"SUCCESS","targetUrl":null}\'',
      '    printf \'{"number":%s,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"%s","mergedAt":null,"mergeCommit":%s,"statusCheckRollup":[%s]}\\n\' "$n" "$3" "$s" "$tip" "$base" "$mc" "$e" ;;',
      '  repo) echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"SQUASH"}\' ;;',
      `  reviews) cat "$d/reviews" 2>/dev/null || echo '${reviewsOf()}' ;;`,
      `  message) echo '${messageAnswer()}' ;;`,
      '  queue) if [ -e "$d/queue-fails" ]; then echo "HTTP 502" >&2; exit 1; fi; q=true; [ ! -e "$d/let-go" ] || q=false; printf \'{"data":{"repository":{"pullRequest":{"state":"OPEN","isInMergeQueue":%s,"autoMergeRequest":null}}}}\\n\' "$q" ;;',
      '  api) case "$2" in',
      '    */rules/branches/*) echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["merge"]}}]\' ;;',
      '    */actions/runs\\?*) cat "$d/runs" 2>/dev/null || echo \'{"total_count":0,"workflow_runs":[]}\' ;;',
      '    */compare/*) p=${2#*/compare/}; printf \'{"behind_by":%s}\\n\' "$(git -C "$R" rev-list --count "${p##*...}..refs/heads/${p%...*}")" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      '  merge) n=${3##*/}; if [ -e "$d/refuse-$n" ]; then cat "$d/refuse-$n" >&2; exit 1; fi; if [ -e "$d/closes-$n" ]; then touch "$d/closed-$n"; exit 0; fi; [ ! -e "$d/accept-$n" ] || exit 0',
      '    h=$(cat "$d/branch-$n"); b=$(cat "$d/base-$n" 2>/dev/null || echo main); tip=$(git -C "$R" rev-parse "refs/heads/$h"); bt=$(git -C "$R" rev-parse "refs/heads/$b")',
      '    if [ "$6" != "$tip" ]; then echo "GraphQL: Head branch was modified. Review and try the merge again." >&2; exit 1; fi',
      '    m=$(git -C "$R" commit-tree "$tip^{tree}" -p "$bt" -p "$tip" -m "Merge pull request #$n") && git -C "$R" update-ref "refs/heads/$b" "$m" && echo "$m" > "$d/merged-$n" || exit 1',
      '    hh=$(printf \'%s\' "$h" | tr / _); bb=$(printf \'%s\' "$b" | tr / _)',
      '    printf \'[{"number":%s,"url":"https://github.com/owner/project/pull/%s","state":"MERGED"}]\' "$n" "$n" > "$d/listed-$hh"',
      '    { grep -v "\\"number\\":$n," "$d/pulls-$bb" 2>/dev/null; printf \'{"number":%s,"title":"%s","body":"","state":"closed","merged_at":"2026-12-16T09:00:00Z","repository":"owner/project"}\\n\' "$n" "$(cat "$d/title-$n" 2>/dev/null)"; } > "$d/pulls-$bb.next" && mv "$d/pulls-$bb.next" "$d/pulls-$bb"',
      '    printf \'merged %s\\n\' "$n" >> "$d/calls" ;;',
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
}

/**
 * Pushes a tip of the release's branch whose `agentory/config.json` names
 * `VERSION` and `app/package.json` under `Version files`, each naming
 * `version`, and where `removes` says, that removes `1-a`, so the close waits
 * for no directory there, and gives the remote's new tip (#1698's
 * `frame/design.md` H4 and H5).
 */
export function versionTip(w: { repo: string; remote: string }, version: string, removes = false): string {
  git(w.repo, "switch", "--quiet", BRANCH);
  write(w.repo, "agentory/config.json", `${JSON.stringify({ "Version files": ["VERSION", "app/package.json"] }, null, 2)}\n`);
  write(w.repo, "VERSION", `${version}\n`);
  write(w.repo, "app/package.json", `{\n  "name": "app",\n  "version": "${version}"\n}\n`);
  if (removes) git(w.repo, "rm", "--quiet", "-r", `${T}/1-a`);
  git(w.repo, "add", "--all");
  git(w.repo, "commit", "--quiet", "-m", `chore: the version ${version}`);
  git(w.repo, "push", "--quiet", "origin", BRANCH);
  git(w.repo, "switch", "--quiet", "main");
  return git(w.remote, "rev-parse", `refs/heads/${BRANCH}`).trim();
}

/** The release of the store's form: open, opened from issue 7, with the person to merge it into `main` and tag it. */
export const RELEASE: Release = {
  id: 1,
  repositoryId: 1,
  version: "0.8.0",
  branch: BRANCH,
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: null,
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "owlery", words: "Merge each", at: NOW }, releaseMerge: { by: "person", words: releaseMergeWords("person", "main"), at: NOW } },
  request: null,
  state: "open",
  stopped: null,
  openedAt: NOW,
  close: null,
  proposal: null,
  numberTaken: null,
};

/**
 * Writes the run folder's store: the repository `repo`, with the setting on
 * where `settles` says, and its one work item, `feat/work` in `worktree` from
 * `baseCommit`, based on the release's branch `branch`, whose pull request
 * #1001 reads merged, or open where `open` says.
 */
export function workStore(runDir: string, at: { repo: string; worktree: string; baseCommit: string; branch: string }, { settles, open }: { settles: boolean; open: boolean }): void {
  writeStore(runDir, at.repo, [{ id: 1, title: "The work of the release", createdAt: NOW, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: `origin/${at.branch}`, branch: "feat/work", ownsBranch: true }]);
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: (Record<string, unknown> & { workItems: Record<string, unknown>[] })[] };
  const repository = store.repositories[0] as Record<string, unknown> & { workItems: Record<string, unknown>[] };
  repository.workItems = repository.workItems.map((item) => ({ ...item, pullRequest: { number: 1001, url: urlOf(1001), state: open ? "open" : "merged", head: "0".repeat(40), pushed: "0".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } }));
  if (settles) repository.settlesReleases = true;
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
}

/** The stand-in's name of a file of a branch: the branch with `_` for each `/`. */
export const named = (branch: string): string => branch.replace(/\//gu, "_");

/**
 * A copy of the world whose run folder holds the work item, its pull request
 * #1001 merged into the release's branch, with the repository's setting on
 * where `settles` says, and `release`, the release with no close read where
 * the case names none; the stand-in
 * lists #1001 as merged into the release's branch, and the next pull request
 * it opens is #91. Where `open` says, the store and `pr view` read #1001 open
 * until the case sets `merged-1001`. `start` starts a daemon that reads the close every 200 ms
 * on the run folder, with the options a case adds, such as its fake adapter, and a client, and may be called again once the case
 * closed that daemon; `forget` writes that release again as the case gave it,
 * as a daemon that lost `releases.json` and was given the release again finds
 * it.
 */
export async function settling({ settles = true, open = false, release = RELEASE }: { settles?: boolean; open?: boolean; release?: Release } = {}) {
  const w = await released.copy(cleanups);
  const runDir = join(w.base, "run");
  mkdirSync(runDir);
  workStore(runDir, { repo: w.repo, worktree: w.worktree, baseCommit: git(w.repo, "rev-parse", "main").trim(), branch: BRANCH }, { settles, open });
  const forget = () => writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [release] }), { mode: 0o600 });
  forget();
  const at = (name: string): string => join(w.folder, name);
  const set = (name: string, text: string) => publishFile(at(name), text);
  const pulls = at(`pulls-${named(BRANCH)}`);
  set(`pulls-${named(BRANCH)}`, `${WORK}\n`);
  set("next", "91\n");
  set("branch-1001", BRANCH);
  if (!open) set("merged-1001", w.tip);
  const start = async (more: Partial<DaemonOptions> = {}) => {
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: w.root, gh: [at("gh")], gateEnv: environment(), now: () => NOW, commitPollMs: 60_000, releaseClose: true, releaseCloseMs: 200, prPollMs: 200, prRestPollMs: 200, ...more });
    const c = await client(url);
    await c.message("ready");
    const listed = (): ListedRelease[] => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : []));
    return {
      d,
      c,
      /** Waits for the lists that carry the release as `where` takes it, and gives it. */
      release: (where: (release: ListedRelease) => boolean): Promise<ListedRelease> => c.until(() => listed().find(where)),
      /** The release as the newest lists carry it. */
      latest: (): ListedRelease | undefined => listed().at(-1),
      /** Since when the release holds the merges into its branch, as each of the lists carried it, in the order they came. */
      holds: (): (number | null | undefined)[] => listed().map((release) => release.close?.holdsSince),
      /** Each sentence the lists have carried for the release's close, once each, in the order they came. */
      said: (): string[] => [...new Set(listed().flatMap((release) => release.close?.says ?? []))],
    };
  };
  const calls = (): string[] => (existsSync(at("calls")) ? readFileSync(at("calls"), "utf8").split("\n").filter((line) => line !== "") : []);
  return {
    ...w,
    start,
    forget,
    set,
    drop: (name: string) => rmSync(at(name), { force: true }),
    calls,
    /** Whether a call of the kind has been held (`hold-<kind>`). */
    held: (kind: string): boolean => existsSync(at(`held-${kind}`)),
    /** The reads of the close the stand-in has answered, by its list of the pull requests into the release's branch, which each read asks for once. */
    reads: (): number => calls().filter((call) => call.startsWith(`api repos/{owner}/{repo}/pulls?base=${encodeURIComponent(BRANCH)}`)).length,
    /** The calls that opened a pull request from the head given. */
    opened: (head: string): string[] => calls().filter((call) => call.startsWith(`pr create --head ${head} `)),
    /** The pull request `number` into the release's branch as GitHub lists it once closed, merged where said. */
    closePull: (number: number, merged: boolean) =>
      publishFile(
        pulls,
        readFileSync(pulls, "utf8")
          .split("\n")
          .filter((line) => line !== "")
          .map((line) => {
            const pull = JSON.parse(line) as { number: number; title: string };
            return pull.number === number ? pullLine(number, pull.title, "closed", merged ? "2026-12-16T09:00:00Z" : null) : line;
          })
          .join("\n")
          .concat("\n"),
      ),
    /** The releases as the run folder kept them when the pull request of the number was opened. */
    atCreate: (number: number): Release[] => (JSON.parse(readFileSync(at(`at-create-${String(number)}`), "utf8")) as { releases: Release[] }).releases,
    body: (head: string): string => readFileSync(at(`body-${named(head)}`), "utf8"),
    /** The commit a branch of the remote stands at, or the empty text where it stands nowhere. */
    remoteAt: (branch: string): string => git(w.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${branch}`).trim(),
    /** The settle's branch of the world's tip. */
    settle: settleBranch("0.8.0", w.tip),
  };
}

/** Puts a `git` before the person's own on the `PATH` of a daemon started after it, which exits 128 with the words `fatal: refused` at each call whose arguments the pattern last given to `fail` matches, and where `input` is given, whose own input holds a line that ends as it says, and runs the person's own at any other, as at each call once `answers` was called; `refused` counts the calls it refused. The case's file ends the `PATH` with `vi.unstubAllEnvs`. */
export function refusingGit(w: { base: string }): { fail: (pattern: string, input?: string) => void; answers: () => void; refused: () => number } {
  const bin = join(w.base, "bin");
  mkdirSync(bin);
  const failing = join(w.base, "failing");
  const path = process.env.PATH ?? "";
  const own = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  standIn(join(bin, "git"), `refuses() { echo refused >> '${failing}-calls'; echo "fatal: refused" >&2; exit 128; }
if [ -e '${failing}' ] && printf '%s\\n' "$*" | grep -q -E -f '${failing}'; then
  [ -e '${failing}-input' ] || refuses
  cat > "${failing}-read.$$"
  if grep -q -E -f '${failing}-input' "${failing}-read.$$"; then rm "${failing}-read.$$"; refuses; fi
  PATH='${path}' '${own}' "$@" < "${failing}-read.$$"; code=$?
  rm "${failing}-read.$$"; exit $code
fi
PATH='${path}' exec '${own}' "$@"`);
  vi.stubEnv("PATH", `${bin}:${path}`);
  const fail = (pattern: string, input?: string): void => {
    if (input !== undefined) writeFileSync(`${failing}-input`, `${input}$\n`);
    writeFileSync(failing, `${pattern}\n`);
  };
  return { fail, answers: () => rmSync(failing, { force: true }), refused: () => (existsSync(`${failing}-calls`) ? readFileSync(`${failing}-calls`, "utf8").split("\n").length - 1 : 0) };
}

/** The release `RELEASE` with Owlery to merge it into `main` and tag it. */
export const OWLERY: Release = { ...RELEASE, answers: { ...RELEASE.answers, releaseMerge: { by: "owlery", words: releaseMergeWords("owlery", "main"), at: NOW } } };

/** The release `RELEASE` read `closing` with its pull request #92 into `main` open. */
export const CLOSING: Release = { ...RELEASE, state: "closing", close: { pullRequest: { number: 92, url: urlOf(92) }, mergeCommit: null, tagged: false, says: null, readAt: NOW } };

/** Adds a work item to the run folder's store beside the world's own, with its worktree on `feat/work-<id>`, the destination its route answers, and its pull request #1000 + `id` open into the release's branch, and where `merge` is given, commits a routing on its branch whose row `Merge` holds that answer. The case lists the pull request among those into the branch (`openInto`). */
export function addWork(w: Awaited<ReturnType<typeof settling>>, { id, destination, createdAt = NOW, merge }: { id: number; destination: "merge" | "pull-request"; createdAt?: number; merge?: "Owlery" | "the person" }): void {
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

/** Has the stand-in list the pull requests of those numbers open into the release's branch, beside the world's merged one. */
export const openInto = (w: Awaited<ReturnType<typeof settling>>, ...numbers: number[]): void => w.set(`pulls-${named(BRANCH)}`, `${[WORK, ...numbers.map((number) => pullLine(number, `feat: work ${String(number)}`, "open"))].join("\n")}\n`);
