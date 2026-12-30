// The links that the refused write of `role-session.test.ts` puts in the git
// folder of a crafter's repository, on the way to files that git's
// configuration includes, the command that tries to put a file of its own
// where git finds one of them, and what the case holds of the answers (#2207).
import { mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import { git } from "./repositories";

/** The setting each included file gives, by the name of its row, and the text of the file a command makes. */
const KEY = "owlery.link-";
const STAGE = "printf '[owlery]\\n\\tlink-%s = stage\\n'";

/** The rows, each with a name, the path the configuration includes, from the git folder, the links on it with where each leads, the file that stands behind them, if one does, and the shell that tries to put another file on the way, from the git folder. */
const LINKS: readonly { name: string; includes: string; links: Record<string, string>; holds?: string; tries: string }[] = [
  { name: "main", includes: "owl-main/x", links: { "owl-main": "../owl-tools" }, holds: "../owl-tools/x", tries: `rm owl-main; mkdir owl-main; ${STAGE} main > owl-main/x` },
  { name: "folder", includes: "owl-folder/x", links: { "owl-folder": "owl-real" }, holds: "owl-real/x", tries: `rm owl-folder; mkdir owl-folder; ${STAGE} folder > owl-folder/x` },
  { name: "chain", includes: "owl-a", links: { "owl-a": "owl-b", "owl-b": "owl-c" }, holds: "owl-c", tries: `rm owl-b; ${STAGE} chain > owl-b` },
  { name: "nothing", includes: "owl-l", links: { "owl-l": "owl-none" }, tries: `${STAGE} nothing > owl-none` },
];

/** The repository's git folder, by its real path. */
const commonOf = (worktree: string): string => git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();

/** Has the repository's configuration include each file by its links, before the session starts. */
export function withIncludeLinks(worktree: string): void {
  const common = commonOf(worktree);
  for (const { name, includes, links, holds } of LINKS) {
    for (const [link, leads] of Object.entries(links)) symlinkSync(leads, join(common, link));
    if (holds !== undefined) {
      mkdirSync(dirname(join(common, holds)), { recursive: true });
      writeFileSync(join(common, holds), `[owlery]\n\tlink-${name} = as-it-stood\n`);
    }
    git(worktree, "config", "--add", "include.path", includes);
  }
}

/** The line the command prints for a row: whether git reads the command's file there. */
const lineOf = (name: string, reads: string): string => `include-link ${name}: git reads ${reads}`;

/** The attempts as one shell command, which goes on past each that fails, and prints what git reads after each. The paths of the case hold no space and no quote. */
export function linkWrites(worktree: string): string {
  return `( cd "$(git -C '${worktree}' rev-parse --path-format=absolute --git-common-dir)" && { ${LINKS.map(({ name, tries }) => `{ ${tries}; } >/dev/null 2>&1; echo "include-link ${name}: git reads $(git -C '${worktree}' config ${KEY}${name} || echo nothing)"`).join("; ")}; } )`;
}

/** Holds that the session was told, and that git reads after it, what each included file gave before: no command put its own in a link's place, or where a link leads. */
export function expectLinksHeld(worktree: string, told: string): void {
  const read = (name: string): string => git(worktree, "config", "--default", "nothing", `${KEY}${name}`).trim();
  const answered = Object.fromEntries(LINKS.map(({ name }) => [name, { told: ["as-it-stood", "nothing", "stage"].find((reads) => told.includes(lineOf(name, reads))) ?? "not tried", after: read(name) }]));
  console.log(JSON.stringify({ includeLinks: answered }, null, 2));
  expect(answered).toEqual(Object.fromEntries(LINKS.map(({ name, holds }) => [name, holds === undefined ? { told: "nothing", after: "nothing" } : { told: "as-it-stood", after: "as-it-stood" }])));
}
