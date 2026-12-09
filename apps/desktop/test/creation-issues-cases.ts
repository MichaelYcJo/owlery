// What the files of a work item made from an issue share: the issue the
// stand-in for `gh` answers, that stand-in, a daemon that runs it on a
// temporary repository whose base holds the records place, and the creation
// from the issue. The cases stand in `daemon-creation-issues.test.ts`, and the
// one that reads the start of each pane in `daemon-creation-panes.test.ts`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type DaemonOptions } from "../src/daemon/daemon";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, daemon, client } from "./daemon-run";

export const NOW = Date.UTC(2026, 10, 29, 10, 0, 0);
export const URL = "https://github.com/owner/project/issues/7";
export const LISTED = [{ number: 7, title: "Start from an issue", url: URL, labels: [{ name: "enhancement" }], assignees: [{ login: "owner" }], updatedAt: "2026-11-28T00:00:00Z" }];
export const VIEWED = {
  ...LISTED[0],
  state: "OPEN",
  author: { login: "owner" },
  createdAt: "2026-11-20T09:00:00Z",
  body: "Steps:\r\n```\r\nrun it\r\n```\r\n",
  comments: [{ author: { login: "reviewer" }, authorAssociation: "MEMBER", createdAt: "2026-11-22T07:19:51Z", body: "Carried.", isMinimized: false }],
};

/**
 * A stand-in for the person's `gh` in a folder under `base`, which notes
 * each call's arguments and answers `issue list`, the search among it, and
 * `issue view` from the files `answer` writes, a read of one number from
 * the file `view-<number>` names where one stands, `[]` and nothing where
 * none stands, and exits 97 for every other call. A call whose answer is
 * `hold` notes its process id in `held` and then stands for a minute, a
 * `sleep` in its place, until a signal ends it.
 */
export function issueGh(base: string): { gh: [string]; calls: () => string[]; held: () => number[]; answer: (call: "list" | "search" | "view" | `view-${number}`, answer: { out?: string; err?: string; exit?: number; hold?: true }) => void } {
  const folder = join(base, "gh-issues");
  mkdirSync(folder);
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'case "$1 $2" in "issue list"|"issue view") ;; *) exit 97 ;; esac',
      'k=$2; case "$*" in *" --search "*) k=search ;; esac',
      // A read of one number is answered from its own file where one stands, so two issues can be read apart.
      'if [ "$2" = view ] && [ -e "$d/view-$3.out" ]; then k="view-$3"; fi',
      'if [ -e "$d/$k.hold" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
      'if [ -e "$d/$k.err" ]; then cat "$d/$k.err" >&2; fi',
      'if [ -e "$d/$k.out" ]; then cat "$d/$k.out"; elif [ "$2" = list ]; then echo "[]"; fi',
      'exit "$(cat "$d/$k.exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
  return {
    gh: [join(folder, "gh")],
    calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
    held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
    answer: (call, answer) => {
      for (const end of ["out", "err", "exit", "hold"] as const) {
        const value = answer[end];
        if (value === undefined) rmSync(join(folder, `${call}.${end}`), { force: true });
        else writeFileSync(join(folder, `${call}.${end}`), String(value));
      }
    },
  };
}

/** A temporary repository whose `main` holds the records place where `place` is true, a stand-in for `gh` that answers issue 7, and a daemon that runs that `gh`, with a client that was told what it holds. */
export async function picking(place = true, more: Partial<DaemonOptions> = {}, config: Record<string, string> | null = null) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  mkdirSync(join(made.repo, "agentory"));
  writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
  if (config !== null) writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify(config, null, 2)}\n`);
  if (place) {
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
  }
  const gh = issueGh(made.base);
  gh.answer("list", { out: JSON.stringify(LISTED) });
  gh.answer("view", { out: JSON.stringify(VIEWED) });
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => NOW, commitPollMs: 60_000, ...more });
  const c = await client(url);
  await c.message("ready");
  return { ...made, gh, d, url, c };
}

/** A creation of a work item from issue 7. It names no kind of pane, so it opens none (`daemon-creation-no-pane.test.ts`), unless `more` names one. */
export const create = (repo: string, requestId: number, more: Record<string, unknown> = {}) => ({ type: "createWorkItem", requestId, repo, title: "Start from an issue", cols: 80, rows: 24, issues: [7], ...more });
