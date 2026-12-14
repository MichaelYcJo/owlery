// A stand-in for the person's `gh` that the cases of the dialog's calls of
// GitHub run (`src/daemon/github-search.ts` and the modules that call through
// it): it notes each call's arguments, and answers each call by its first
// two arguments, as `search repos`, `search code`, `repo view`, `repo edit`,
// `api rate_limit` and `api graphql`, with what the case set for that call, and `[]` with
// exit 0 where it set nothing. An answer printed has the shape the probes of
// #793's frame printed. No case reaches GitHub.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GitHubCli } from "../src/daemon/github";
import { standIn } from "./stand-ins";

/** A call the stand-in answers, by its first two arguments. */
export type GhCall = "search repos" | "search code" | "repo view" | "repo edit" | "api rate_limit" | "api graphql";

/** What the stand-in answers a call with: what it prints on each stream and its exit code; `hold` has it note its process id and stand until a signal ends it or its folder is gone. */
export interface GhAnswer {
  out?: string;
  err?: string;
  exit?: number;
  hold?: true;
  /** Seconds the call waits before it answers. */
  sleep?: number;
}

/** The stand-in `gh` in a folder of its own under `base`, the `GitHubCli` that runs it in `cwd`, the calls it noted, the process ids of the calls it holds, and the setting of an answer. */
export function githubStandIn(base: string, cwd: string) {
  const folder = join(base, "gh-stand-in");
  mkdirSync(folder, { recursive: true });
  const gh = join(folder, "gh");
  standIn(
    gh,
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'k="$1-$2"',
      // A held call stands until a signal ends it, or until the case's folder, which holds the stand-in, is gone.
      'if [ -e "$d/$k.hold" ]; then echo $$ >> "$d/held"; while [ -e "$0" ]; do sleep 0.1; done; exit 0; fi',
      'if [ -e "$d/$k.sleep" ]; then sleep "$(cat "$d/$k.sleep")"; fi',
      'if [ -e "$d/$k.err" ]; then cat "$d/$k.err" >&2; fi',
      'if [ -e "$d/$k.out" ]; then cat "$d/$k.out"; else echo "[]"; fi',
      'exit "$(cat "$d/$k.exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
  const lines = (name: string): string[] => (existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8").split("\n").filter((line) => line !== "") : []);
  return {
    gh: [gh] as [string],
    cli: (limitMs = 20_000, ended?: AbortSignal): GitHubCli => ({ gh: [gh], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd, limitMs, ended }),
    calls: () => lines("calls"),
    held: () => lines("held").map(Number),
    answer: (call: GhCall, answer: GhAnswer): void => {
      const key = call.replace(" ", "-");
      for (const end of ["out", "err", "exit", "hold", "sleep"] as const) {
        const value = answer[end];
        if (value === undefined) rmSync(join(folder, `${key}.${end}`), { force: true });
        else writeFileSync(join(folder, `${key}.${end}`), String(value));
      }
    },
  };
}

/** What `gh api rate_limit` prints, as the frame's probe printed it, with the bucket `code_search` and `search` each at `remaining`, the reset at `reset` seconds since the epoch. */
export function rateLimitText(remaining: { search?: number; code_search?: number }, reset: number): string {
  const bucket = (limit: number, left: number) => ({ limit, used: limit - left, remaining: left, reset });
  return JSON.stringify({ resources: { core: bucket(5000, 4999), search: bucket(30, remaining.search ?? 30), code_search: bucket(10, remaining.code_search ?? 10) }, rate: bucket(5000, 4999) });
}

/** A release as a node of the answer of `gh api graphql` to the query of the drafts (`src/daemon/draft-releases.ts#DRAFTS_QUERY`), as the probe of #811's frame printed one: a draft by default, whose page stands at an `untagged-` address and whose title says the tag. `more` overrides a field. */
export function releaseNode(tag: string, createdAt: string, more: Record<string, unknown> = {}): Record<string, unknown> {
  return { name: `Owlery ${tag}`, tagName: tag, isDraft: true, url: `https://github.com/owner/project/releases/tag/untagged-${tag}`, createdAt, ...more };
}

/** What `gh api graphql` prints for that query: the person's permission on the repository and its releases' nodes in the order given. */
export function draftsText(permission: string | null, nodes: readonly Record<string, unknown>[]): string {
  return JSON.stringify({ data: { repository: { viewerPermission: permission, releases: { nodes } } } });
}
