// The world of the bring-up of a delegated work item's branch to its base
// (`src/daemon/daemon-bring-up.ts`), which `daemon-bring-up.test.ts`,
// `daemon-merge-leaves.test.ts`, `daemon-stage-turn.test.ts` and
// `daemon-shared-commit.test.ts` start from:
// work items whose base is a
// remote's branch, cleared by the daemon's own chain on the fake adapter,
// the moves of that base on the remote, and a stand-in for the person's `gh`
// that answers for each of their pull requests. The world of a merge git
// cannot finish (`merge-pass-world.ts`) takes its base's names and its moves
// of that base.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, NO_REVIEWS, NO_WRITING, type StandingWorld, TOKEN, client, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head } from "./chain-work-item";
import { messageAnswer } from "./merge-message-answer";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";
import { GOES_TO_THE_WORK, NOT_TOLD, nothingUntold, standIn } from "./stand-ins";

/** The work item's base as the clone names it, a branch of its remote `origin`, and as GitHub names it. */
export const STORED_BASE = "origin/release/x";
export const BASE = "release/x";
/** The tip's sentence for a head that lacks one commit of `release/x`. */
export const TIP = "The pull request's head lacks 1 commit of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.";
/** The input of the world's broad gate, as `Check inputs` names it: a path the base brings under it owes the gate at the merged head, and any other none. */
export const GATE_INPUT = "gated/";

/**
 * A work item for each title, whose base is `origin/release/x`, a branch of
 * the bare remote `origin` that the clone has fetched, whose stored route is
 * the inspection alone with the merge into it, and whose chain the daemon's
 * own chain ran on the fake adapter: it cleared, wrote `Merge` `Owlery` into its routing, and
 * stopped at the pull request stage, which found no `gh`, so nothing was
 * pushed. The broad gate's command is `GATE_GIVEN`, which a case gives on its
 * copy, and its input is `GATE_INPUT`. Where `files` gives a work item's
 * place a set of files, each with its text, its branch commits them before
 * its chain runs. A work item whose place `keeps` names has the stored route
 * that opens the pull request and keeps the merge with the person while its
 * chain runs, so its routing answers `Merge` with `the person`. Where
 * `whole` is given, the stored route is the whole Owl Chain, whose proofer
 * finds nothing in round 1, and `whole` first changes the branches, given
 * each work item's worktree. The run
 * folder then holds the store as it was before the chain.
 */
export async function broughtCleared(titles: string[], files: Record<string, string>[] = [], keeps: readonly number[] = [], whole?: (worktrees: string[]) => void): Promise<StandingWorld> {
  const built = await standingWorld(titles, { gate: GATE_GIVEN, keys: { "Check inputs": { "Broad gate": [GATE_INPUT] } } });
  const ends: Cleanups = [];
  try {
    for (const [index, { worktree }] of built.workItems.entries()) {
      const given = files[index] ?? {};
      if (Object.keys(given).length === 0) continue;
      for (const [path, text] of Object.entries(given)) writeFileSync(join(worktree, path), text);
      git(worktree, "add", "--", ...Object.keys(given));
      git(worktree, "commit", "--quiet", "-m", "feat: change the work's files");
    }
    whole?.(built.workItems.map(({ worktree }) => worktree));
    git(built.made.repo, "push", "--quiet", "origin", `main:refs/heads/${BASE}`);
    git(built.made.repo, "fetch", "--quiet", "origin");
    rmSync(join(built.runDir, "work-items.json"), { force: true });
    writeStore(built.runDir, built.made.repo, built.workItems);
    const file = join(built.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item, index) => ({ ...item, baseBranch: STORED_BASE, route: { route: whole === undefined ? "inspection" : "whole", destination: keeps.includes(index) ? "pull-request" : "merge", answeredAt: NOW } }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir: built.runDir, worktreesRoot: built.made.root, now: () => NOW, version: VERSION, gateEnv: { PATH: "/bin" } });
    const port = await d.listen(0);
    ends.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, ends);
    await c.message("ready");
    for (const { id } of built.workItems) {
      if ((await c.startChain(id)) !== "done") throw new Error(`The chain of work item ${String(id)} did not start.`);
      const says = (await c.chain(id, "stopped")).says;
      if (!says.startsWith("The pull request stage failed: no gh stands on the PATH")) throw new Error(`The chain stopped with "${says}", and the world's chain stops at the pull request stage.`);
    }
    for (const end of ends.splice(0).reverse()) await end();
    for (const [index, { worktree }] of built.workItems.entries()) {
      const row = keeps.includes(index) ? "| Merge | the person |" : "| Merge | Owlery |";
      if (!git(worktree, "show", `HEAD:${routingOf(worktree)}`).includes(row)) throw new Error(`The routing of ${worktree} holds no row ${row}.`);
    }
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

/** The path of the work item's `routing.md` at the worktree's head, from the worktree's top. */
export function routingOf(worktree: string): string {
  return git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "";
}

/** Moves the remote's `release/x` by a commit that writes the files given, made in a clone of the remote of its own for each move, and gives the commit. The work item's clone does not fetch it. */
export function baseMoved(made: { base: string }, remote: string, files: Record<string, string>): string {
  const mover = join(made.base, `mover-${String(readdirSync(made.base).filter((name) => name.startsWith("mover-")).length + 1)}`);
  git(made.base, "clone", "--quiet", "--branch", BASE, remote, mover);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(mover, path)), { recursive: true });
    writeFileSync(join(mover, path), text);
  }
  git(mover, "add", "--", ...Object.keys(files));
  git(mover, "commit", "--quiet", "-m", "feat: land another work (#2)");
  git(mover, "push", "--quiet", "origin", BASE);
  return head(mover);
}

/** The address of the pull request of this number, which the turn's stand-in for `gh` answers for. */
export const urlOf = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;

/**
 * A stand-in for the person's `gh`, in a folder of its own under `base`,
 * that notes each call with the name of the worktree it is about, where it
 * then runs (`stand-ins.ts#GOES_TO_THE_WORK`), and answers
 * for each of the world's pull requests by the number its address ends
 * with, or, for `pr list`, by the number the file `pr-<the folder's name>`
 * holds, and lists none where that file stands not. `pr create` writes that
 * file from the file `opens-<the folder's name>` and prints the address of
 * the number it holds, and fails where it stands not. `pr edit` fails while
 * `edit-fails` stands. `pr view` gives it open into `release/x`, at the head the remote
 * `origin` holds for the branch its work item's worktree stands on, or where that
 * is not to be read, as once the worktree is gone, at the one the read before gave, and is refused
 * (`stand-ins.ts#NOT_TOLD`) where none did, its check
 * `inspection` passed, failed while `failing-<number>` stands, or still
 * running while `pending-<number>` stands, or no check while `none-<number>`
 * stands, and in conflict with its base while `conflicting-<number>` stands;
 * and
 * merged once `pr merge` of it went through or `merged-<number>` stands,
 * and fails while `view-fails-<number>` stands. `pr merge` pushes the head
 * of that worktree, and is refused where it is gone, to the remote's `release/x`, as GitHub's merge moves its
 * base, and notes `merged <number>`, and where `lost-<number>` stands each
 * later `pr view` of the number fails. GitHub's comparison counts the commits
 * of the remote's `release/x` that the head lacks, or one where the clone
 * holds no such commit yet. A workflow run of the head of the pull request
 * of the folder where it runs is in progress while `running-<number>`
 * stands, and none stands otherwise. No rule, review or written word
 * stands, `repo view` names merge as the person's default, a failed
 * check holds no output, and the message of a merge closes no issue.
 */
export function turnGh(cleanups: Cleanups, base: string) {
  const folder = join(base, "turn-gh");
  const gh = join(folder, "gh");
  mkdirSync(folder);
  standIn(
    gh,
    [
      `d='${folder}'`,
      // The worktree of each pull request's number, by the folder whose name the case gave the number's file.
      'for of_f in "$d"/pr-* "$d"/opens-*; do [ -e "$of_f" ] || continue; of_n=$(cat "$of_f"); [ ! -e "$d/of-$of_n" ] || continue; of_k=${of_f##*/}; git worktree list --porcelain | sed -n "s|^worktree \\(.*/${of_k#*-}\\)\$|\\1|p" > "$d/of-$of_n.$$"; mv "$d/of-$of_n.$$" "$d/of-$of_n"; done',
      GOES_TO_THE_WORK,
      NOT_TOLD,
      'printf \'%s %s\\n\' "$(basename "$PWD")" "$*" >> "$d/calls"',
      // The head of the pull request the call names, or of the one of the folder's work item for a call that names its branch.
      'of_n=${of_n:-$(cat "$d/pr-$(basename "$PWD")" 2>/dev/null)}; h=; if [ -d "$of_w" ]; then h=$(git ls-remote origin "refs/heads/$(git symbolic-ref --short HEAD)" | cut -f1); fi; if [ -z "$of_n" ]; then :; elif [ -n "$h" ]; then echo "$h" > "$d/last-$of_n"; elif [ -e "$d/last-$of_n" ]; then h=$(cat "$d/last-$of_n"); fi',
      'case "$1 $2" in',
      '  "repo view") echo \'{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"MERGE"}\' ;;',
      '  "pr view") n=${3##*/}; [ ! -e "$d/view-fails-$n" ] || { echo "HTTP 502: Bad Gateway" >&2; exit 1; }; [ -n "$h" ] || not_told "$3"; s=OPEN; [ ! -e "$d/merged-$n" ] || s=MERGED; c=\'"COMPLETED","conclusion":"SUCCESS"\'; [ ! -e "$d/failing-$n" ] || c=\'"COMPLETED","conclusion":"FAILURE"\'; [ ! -e "$d/pending-$n" ] || c=\'"IN_PROGRESS","conclusion":null\'; r=$(printf \'{"__typename":"CheckRun","name":"inspection","status":%s,"detailsUrl":null,"workflowName":"inspection"}\' "$c"); [ ! -e "$d/none-$n" ] || r=; m=; [ ! -e "$d/conflicting-$n" ] || m=\'"mergeable":"CONFLICTING","mergeStateStatus":"DIRTY",\'',
      `    printf '{"number":%s,"url":"%s","state":"%s","isDraft":false,"headRefOid":"%s","baseRefName":"${BASE}","mergedAt":null,%s"statusCheckRollup":[%s]}\\n' "$n" "$3" "$s" "$h" "$m" "$r" ;;`,
      '  "pr list") [ -e "$d/pr-$(basename "$PWD")" ] || { echo \'[]\'; exit 0; }; n=$(cat "$d/pr-$(basename "$PWD")"); [ -n "$h" ] || not_told "#$n"; printf \'[{"number":%s,"url":"https://github.com/owner/project/pull/%s","headRefOid":"%s","body":"","isCrossRepository":false}]\\n\' "$n" "$n" "$h" ;;',
      '  "pr create") f=$(basename "$PWD"); [ -e "$d/opens-$f" ] || exit 1; cp "$d/opens-$f" "$d/pr-$f"; printf \'https://github.com/owner/project/pull/%s\\n\' "$(cat "$d/opens-$f")" ;;',
      '  "pr edit") [ ! -e "$d/edit-fails" ] || { echo "GraphQL: Resource not accessible by integration (updatePullRequest)" >&2; exit 1; } ;;',
      `  "pr merge") n=\${3##*/}; [ -d "$of_w" ] || not_told "$3"; git push --quiet origin "HEAD:refs/heads/${BASE}" || exit 1; touch "$d/merged-$n"; [ ! -e "$d/lost-$n" ] || touch "$d/view-fails-$n"; printf 'merged %s\\n' "$n" >> "$d/calls" ;;`,
      '  "run view") ;;',
      `  "api graphql") case "$*" in *reviewThreads*) echo '${NO_WRITING}' ;; *"query MergeReviews("*) echo '${NO_REVIEWS}' ;; *"query MergeMessage("*) echo '${messageAnswer()}' ;; *) echo '{"data":{"repository":{"viewerPermission":"READ","releases":{"nodes":[]}}}}' ;; esac ;;`,
      '  "api "*) case "$2" in',
      "    */rules/branches/*) echo '[]' ;;",
      '    */actions/runs*) if [ -e "$d/running-$(cat "$d/pr-$(basename "$PWD")")" ]; then echo \'{"total_count":1,"workflow_runs":[{"id":9,"workflow_id":3,"event":"pull_request","name":"check","status":"in_progress","conclusion":null,"run_started_at":"2026-12-16T10:00:00Z"}]}\'; else echo \'{"total_count":0,"workflow_runs":[]}\'; fi ;;',
      "    */check-runs*) echo '{\"total_count\":0,\"check_runs\":[]}' ;;",
      "    */annotations*) echo '[]' ;;",
      "    */status*) echo '{\"state\":\"pending\",\"statuses\":[]}' ;;",
      `    */compare/*) s=\${2##*...}; t=$(git ls-remote origin "refs/heads/${BASE}" | cut -f1); if git cat-file -e "$t^{commit}" 2>/dev/null; then b=$(git rev-list --count "$s..$t"); else b=1; fi; printf '{"behind_by":%s}\\n' "$b" ;;`,
      "    *) exit 97 ;;",
      "  esac ;;",
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  const calls = (): string[] => {
    nothingUntold(folder);
    return existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : [];
  };
  cleanups.push(() => nothingUntold(folder));
  return { gh: [gh] as [string], calls, set: (name: string): void => writeFileSync(join(folder, name), ""), unset: (name: string): void => rmSync(join(folder, name)) };
}
