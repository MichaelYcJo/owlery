// layer: daemon
// The settle the daemon starts in its read of a release's close
// (`src/daemon/daemon-release-settle.ts` and its call in
// `src/daemon/daemon-release-close.ts`, #239, `frame/design.md` A2, A4, A5,
// A7 and A9 to A16): with the repository's setting on, once each work item of
// the release has merged and no pull request is open into its branch, the
// daemon pushes the settle's branch and opens its pull request once and only
// once, the release's row says what the settle waits for or why it stopped,
// and the close goes on once the person merged it; with the setting off,
// nothing of that happens. The release stands on the integration branch
// `release/next`, where a release this build opens stands (#1672's S1). Every daemon runs on the fake adapter, on a copy of
// one repository whose remote is a bare repository beside it, with a
// stand-in for the person's `gh` of this file, so no case reaches GitHub. What
// the settle decides stands in `release-settle.test.ts`, and its reach to git
// and `gh` in `release-settle-github.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { MergeTurns } from "../src/daemon/merge-turns";
import { RELEASES_FILE } from "../src/daemon/releases";
import { settleBranch } from "../src/daemon/release-settle";
import { type ListedRelease, type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { git, temporaryRepository, writeStore } from "./repositories";
import { publishFile } from "./stand-in-answers";
import { standIn } from "./stand-ins";
import { pause } from "./waits";
import { world } from "./worlds";

/** The 2026-12-16 09:00 of the machine's clock the cases' daemons read. */
const NOW = new Date(2026, 11, 16, 9).getTime();
const BRANCH = "release/next";
const T = "agentory/threads";
const F = "```";
/** A record whose one block is an open question, which keeps its directory at every read of the settle. */
const OPEN = ["# Decisions and questions", "", `${F}iadd`, "question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open", F, ""].join("\n");
/** The `routing.md` of a work item on a branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");
/** The address of a pull request of a number, as the stand-in prints it. */
const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;
/** A pull request into the release's branch, as one line of the stand-in's list of them. */
const pullLine = (number: number, title: string, state: "open" | "closed", mergedAt: string | null = null): string => JSON.stringify({ number, title, body: "", state, merged_at: mergedAt, repository: "owner/project" });
/** The work item's pull request, merged into the release's branch. */
const WORK = pullLine(1001, "feat: the work of 0.8.0", "closed", "2026-12-15T10:00:00Z");
const SETTLE_TITLE = "chore: settle the records of release 0.8.0";
/** An answer of the reviews read that holds a review for each login, state and minute given, on one page. */
const reviewsOf = (...reviews: [string, string, number][]): string => JSON.stringify({ data: { repository: { pullRequest: { reviews: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: reviews.map(([login, state, minute]) => ({ databaseId: minute, state, submittedAt: `2026-12-16T08:0${String(minute)}:00Z`, author: { login } })) } } } } });

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

function write(repo: string, path: string, text: string): void {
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
 * `base-<number>` and its title as `title-<number>`, lists the pull request
 * from that head as open and adds it to the open ones into its base; `pr view`
 * of a number, at the tip of the branch `branch-<number>` names on the
 * remote, into the base `base-<number>` names or `main`, merged where
 * `merged-<number>` holds its merge commit and open otherwise, its check
 * `inspection` passed or, where `pending-<number>` stands, running, or, where
 * `undescribed-<number>` stands, listed as a commit status `inspection` in the
 * state `SUCCESS` whose description the read of the head's statuses, a call
 * that exits 97, does not give, and its
 * base alone, read with `--json baseRefName`, as `base-again-<number>` names
 * it where it stands, or failing with the words `base-again-fails-<number>`
 * holds; the repository's methods, the rules on a base that allow a merge
 * commit alone, no workflow run, how many commits of a base the head lacks on
 * the remote, and the reviews of a pull request from `reviews`, or none; and
 * `pr merge`, which fails with the words `refuse-<number>` holds where it
 * stands, takes the merge and makes none where `accept-<number>` stands, as
 * GitHub does where it queues a merge, refuses a head that is not the tip of the pull request's branch,
 * and otherwise makes the merge commit on the remote's base as GitHub's merge
 * does, lists the pull request as merged from its head and into its base, and
 * notes `merged <number>`. A branch's name stands in a file's name with `_`
 * for each `/`. A call of a kind `fail-<kind>` names, `pulls`, `list`,
 * `create` or `view`, fails once with the words it holds. Any other call exits 97.
 */
const released = world(() => {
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
      '  "api graphql") key=reviews ;;',
      '  "api "*) key=api ;;',
      "esac",
      'if [ -e "$d/fail-$key" ]; then cat "$d/fail-$key" >&2; rm -f "$d/fail-$key"; exit 1; fi',
      "case $key in",
      '  pulls) b=$(printf \'%s\' "$2" | sed \'s/.*base=\\([^&]*\\).*/\\1/; s/%2F/_/g\'); cat "$d/pulls-$b" 2>/dev/null ;;',
      '  list) h=$(printf \'%s\' "$4" | tr / _); cat "$d/listed-$h" 2>/dev/null || echo "[]" ;;',
      '  create) prev=""; for a; do case "$prev" in --head) h=$a ;; --base) b=$a ;; --title) t=$a ;; --body-file) f=$a ;; esac; prev=$a; done',
      '    n=$(cat "$d/next"); echo $((n + 1)) > "$d/next"; hh=$(printf \'%s\' "$h" | tr / _); bb=$(printf \'%s\' "$b" | tr / _)',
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
      '    s=OPEN; mc=null; if [ -e "$d/merged-$n" ]; then s=MERGED; mc="{\\"oid\\":\\"$(cat "$d/merged-$n")\\"}"; fi',
      '    r=\'"status":"COMPLETED","conclusion":"SUCCESS"\'; [ ! -e "$d/pending-$n" ] || r=\'"status":"IN_PROGRESS","conclusion":null\'',
      '    e="{\\"__typename\\":\\"CheckRun\\",\\"name\\":\\"inspection\\",$r,\\"detailsUrl\\":null,\\"workflowName\\":\\"inspection\\"}"; [ ! -e "$d/undescribed-$n" ] || e=\'{"__typename":"StatusContext","context":"inspection","state":"SUCCESS","targetUrl":null}\'',
      '    printf \'{"number":%s,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"%s","mergedAt":null,"mergeCommit":%s,"statusCheckRollup":[%s]}\\n\' "$n" "$3" "$s" "$tip" "$base" "$mc" "$e" ;;',
      '  repo) echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"SQUASH"}\' ;;',
      `  reviews) cat "$d/reviews" 2>/dev/null || echo '${reviewsOf()}' ;;`,
      '  api) case "$2" in',
      '    */rules/branches/*) echo \'[{"type":"pull_request","parameters":{"allowed_merge_methods":["merge"]}}]\' ;;',
      '    */actions/runs\\?*) echo \'{"total_count":0,"workflow_runs":[]}\' ;;',
      '    */compare/*) p=${2#*/compare/}; printf \'{"behind_by":%s}\\n\' "$(git -C "$R" rev-list --count "${p##*...}..refs/heads/${p%...*}")" ;;',
      "    *) exit 97 ;;",
      "  esac ;;",
      '  merge) n=${3##*/}; if [ -e "$d/refuse-$n" ]; then cat "$d/refuse-$n" >&2; exit 1; fi; [ ! -e "$d/accept-$n" ] || exit 0',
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
  return { base, repo, root, remote, worktree, folder, tip: git(remote, "rev-parse", `refs/heads/${BRANCH}`).trim() };
});

/** The release of the store's form: open, opened from issue 7, with the person to merge it into `main` and tag it. */
const RELEASE: Release = {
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
};

/** The stand-in's name of a file of a branch: the branch with `_` for each `/`. */
const named = (branch: string): string => branch.replace(/\//gu, "_");

/**
 * A copy of the world whose run folder holds the work item, its pull request
 * #1001 merged into the release's branch, with the repository's setting on
 * where `settles` says, and `release`, the release with no close read where
 * the case names none; the stand-in
 * lists #1001 as merged into the release's branch, and the next pull request
 * it opens is #91. Where `open` says, the store and `pr view` read #1001 open
 * until the case sets `merged-1001`. `start` starts a daemon that reads the close every 200 ms
 * on the run folder, with a client, and may be called again once the case
 * closed that daemon; `forget` writes that release again as the case gave it,
 * as a daemon that lost `releases.json` and was given the release again finds
 * it.
 */
async function settling({ settles = true, open = false, release = RELEASE }: { settles?: boolean; open?: boolean; release?: Release } = {}) {
  const w = await released.copy(cleanups);
  const runDir = join(w.base, "run");
  mkdirSync(runDir);
  writeStore(runDir, w.repo, [{ id: 1, title: "The work of 0.8.0", createdAt: NOW, worktree: w.worktree, baseCommit: git(w.repo, "rev-parse", "main").trim(), baseBranch: `origin/${BRANCH}`, branch: "feat/work", ownsBranch: true }]);
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: (Record<string, unknown> & { workItems: Record<string, unknown>[] })[] };
  const repository = store.repositories[0] as Record<string, unknown> & { workItems: Record<string, unknown>[] };
  repository.workItems = repository.workItems.map((item) => ({ ...item, pullRequest: { number: 1001, url: urlOf(1001), state: open ? "open" : "merged", head: "0".repeat(40), pushed: "0".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } }));
  if (settles) repository.settlesReleases = true;
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const forget = () => writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [release] }), { mode: 0o600 });
  forget();
  const at = (name: string): string => join(w.folder, name);
  const set = (name: string, text: string) => publishFile(at(name), text);
  const pulls = at(`pulls-${named(BRANCH)}`);
  set(`pulls-${named(BRANCH)}`, `${WORK}\n`);
  set("next", "91\n");
  set("branch-1001", BRANCH);
  if (!open) set("merged-1001", w.tip);
  const start = async () => {
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: w.root, gh: [at("gh")], gateEnv: environment(), now: () => NOW, commitPollMs: 60_000, releaseClose: true, releaseCloseMs: 200, prPollMs: 200, prRestPollMs: 200 });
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
    body: (head: string): string => readFileSync(at(`body-${named(head)}`), "utf8"),
    /** The commit a branch of the remote stands at, or the empty text where it stands nowhere. */
    remoteAt: (branch: string): string => git(w.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${branch}`).trim(),
    /** The settle's branch of the world's tip. */
    settle: settleBranch("0.8.0", w.tip),
  };
}

/** The close's sentence of a release that waits for the settle of `1-a`. */
const WAITS_FOR_SETTLE = "Waits for the settle of the release: agentory/threads/1-a stands on `release/next`, and the settle removes them.";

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

describe("the settle the daemon starts in a release's close", () => {
  it("pushes the settle's branch and opens its pull request once the release's work merged, opens no second one at later reads, after a restart or with its releases lost, and the close opens the release's pull request once the person merged the settle's (A4, A8, A9, A12)", async () => {
    const w = await settling();
    const clone = () => [git(w.repo, "rev-parse", "HEAD"), git(w.repo, "for-each-ref", "refs/heads"), git(w.repo, "--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all")];
    const before = clone();
    const first = await w.start();
    const waits = "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.";
    const opened = await first.release((release) => release.close?.says === waits);
    expect(opened.state).toBe("open");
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

  it("starts the settle of a closing release's tip while the release's pull request waits for the person's merge, and says that pull request waits once the settle's merged (A13)", async () => {
    // The release's pull request #92 into `main` opened before the tip that holds `1-a` reached the release's branch, as where a work item made later for the release merged after it.
    const w = await settling({ release: CLOSING });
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
    w.closePull(85, false);
    await run.release((release) => release.close?.says === "Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/next`.");
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", w.remoteAt(w.settle)).trim()).toBe(`${w.remoteAt(w.settle)} ${w.tip}`);
    expect(git(w.remote, "for-each-ref", "--format=%(refname)", "refs/heads/settle")).toBe(`refs/heads/${w.settle}\n`);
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
