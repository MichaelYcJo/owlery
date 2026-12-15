// The stand-in for the person's `gh` that the cases of a release's opening
// run (#919): the daemon's cases in ./daemon-releases.test.ts and the built
// app's in ./release-dialog.test.ts. It answers the calls of an opening from
// files of its folder, and reaches no GitHub.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { standIn } from "./stand-ins";

export const TITLE = "release: 0.8.0";
/** A milestone as GitHub's REST answer gives one. */
export const milestone = (number: number, title: string, state = "open", description = "") => ({ number, title, description, open_issues: 0, state, html_url: `https://github.com/owner/project/milestone/${String(number)}` });
/** An issue as `gh issue view` gives the one a work item is made from. */
export const viewed = (number: number, title: string) => ({ number, title, url: `https://github.com/owner/project/issues/${String(number)}`, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z", author: { login: "owner" }, createdAt: "2026-12-14T00:00:00Z", body: "", comments: [] });

/**
 * A stand-in for the person's `gh` under `base`, which notes each call and
 * answers the calls of a release from files: the list of milestones from
 * `milestones.json`, the make of one with `made.json`, which it then lists,
 * the change of a description with the milestone it holds, whose new text it
 * keeps in `description`, the read of an issue's milestone from whether
 * `in-<number>` stands, the move of an issue by making it, and the read of an
 * issue from `view-<number>.json`. A call of a kind `fail` names fails once
 * with its code and words, and one `hold` names notes its process id and
 * stands until a signal ends it. Once `gate` is called, the next list of the
 * milestones reads the list as it stands, then waits until `open` before it
 * answers with what it read. Any other call exits 97.
 */
export function releaseGh(base: string) {
  const folder = join(base, "gh-releases");
  mkdirSync(folder);
  writeFileSync(join(folder, "milestones.json"), "[]");
  writeFileSync(join(folder, "made.json"), JSON.stringify(milestone(33, TITLE)));
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      "key=other",
      'case "$1 $2" in',
      '  "api repos/{owner}/{repo}/milestones?"*) key=list ;;',
      '  "api repos/{owner}/{repo}/milestones") key=make ;;',
      '  "api repos/{owner}/{repo}/milestones/"*) key=describe ;;',
      '  "issue list") key=issues ;;',
      '  "issue edit") key=edit ;;',
      '  "issue view") case "$*" in *"--json milestone") key=milestone ;; *) key=view ;; esac ;;',
      "esac",
      'if [ -e "$d/fail-$key" ]; then cat "$d/fail-$key.err" >&2; code=$(cat "$d/fail-$key"); rm -f "$d/fail-$key"; exit "$code"; fi',
      'if [ -e "$d/hold-$key" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
      'if [ "$key" = list ] && mv "$d/gate-list" "$d/gated-$$" 2>/dev/null; then out=$(cat "$d/milestones.json"); while [ -e "$d/gated-$$" ]; do sleep 0.05; done; printf \'%s\\n\' "$out"; exit 0; fi',
      'for a in "$@"; do case "$a" in description=*) printf \'%s\' "${a#description=}" > "$d/description" ;; esac; done',
      'case $key in',
      '  list) cat "$d/milestones.json" ;;',
      '  make) printf \'[%s]\' "$(cat "$d/made.json")" > "$d/milestones.json"; cat "$d/made.json" ;;',
      '  describe) cat "$d/made.json" ;;',
      '  issues) cat "$d/issues.json" 2>/dev/null || echo "[]" ;;',
      '  milestone) if [ -e "$d/in-$3" ]; then printf \'{"milestone":{"number":33,"title":"release: 0.8.0"}}\'; else printf \'{"milestone":null}\'; fi ;;',
      '  edit) touch "$d/in-$3"; echo "https://github.com/owner/project/issues/$3" ;;',
      '  view) cat "$d/view-$3.json" ;;',
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  return {
    gh: [join(folder, "gh")] as [string],
    calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
    held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
    description: () => readFileSync(join(folder, "description"), "utf8"),
    write: (file: string, value: unknown) => writeFileSync(join(folder, file), typeof value === "string" ? value : JSON.stringify(value)),
    fail: (key: string, code: number, words: string) => {
      writeFileSync(join(folder, `fail-${key}`), String(code));
      writeFileSync(join(folder, `fail-${key}.err`), `${words}\n`);
    },
    hold: (key: string, on: boolean) => (on ? writeFileSync(join(folder, `hold-${key}`), "") : rmSync(join(folder, `hold-${key}`), { force: true })),
    moved: (number: number) => existsSync(join(folder, `in-${String(number)}`)),
    gate: () => writeFileSync(join(folder, "gate-list"), ""),
    gated: () => readdirSync(folder).filter((name) => name.startsWith("gated-")),
    open: () => {
      for (const name of readdirSync(folder).filter((entry) => entry.startsWith("gated-"))) rmSync(join(folder, name), { force: true });
    },
  };
}
