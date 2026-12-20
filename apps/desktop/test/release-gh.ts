// The stand-in for the person's `gh` that the cases of a release's opening
// run (#919): the daemon's cases in ./daemon-releases.test.ts and
// ./daemon-release-take-on.test.ts, and the built app's in
// ./release-dialog.test.ts. It answers the calls of an opening and of a
// take-on (#1238) from files of its folder, and reaches no GitHub.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { publishFile } from "./stand-in-answers";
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
 * keeps in `description`, the read of one milestone by its number as milestone
 * 33 with the text `description` holds, or as `made.json` holds it where no
 * text was kept, the read of an issue's milestone from whether
 * `in-<number>` stands, the move of an issue by making it, the read of an
 * issue from `view-<number>.json`, and the read of a milestone's issues,
 * open and closed, that the daemon follows an open release by (#1238), from
 * `milestone-issues.json`, or none where it does not stand. A call of a kind
 * `fail` names fails once with its code and words, and one `hold` names notes
 * its process id and stands until a signal ends it. Once `gate` is called, the next list of the
 * milestones reads the list as it stands, then waits until `open` before it
 * answers with what it read. Any other call exits 97. Each file a case or a
 * call writes stands whole by one rename (`stand-in-answers.ts`), and a call
 * takes its fail, its hold, its gate and the file it answers from before it
 * notes itself, so what a case sets once `calls` lists a call is for the
 * calls after it.
 */
export function releaseGh(base: string) {
  const folder = join(base, "gh-releases");
  mkdirSync(folder);
  publishFile(join(folder, "milestones.json"), "[]");
  publishFile(join(folder, "made.json"), JSON.stringify(milestone(33, TITLE)));
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      "key=other",
      'case "$1 $2" in',
      '  "api repos/{owner}/{repo}/milestones?"*) key=list ;;',
      '  "api repos/{owner}/{repo}/milestones") key=make ;;',
      '  "api repos/{owner}/{repo}/milestones/"*) if [ "$3" = "-X" ]; then key=describe; else key=read; fi ;;',
      '  "issue list") key=issues ;;',
      '  "api repos/{owner}/{repo}/issues?"*) key=milestone-issues ;;',
      '  "issue edit") key=edit ;;',
      '  "issue view") case "$*" in *"--json milestone") key=milestone ;; *) key=view ;; esac ;;',
      "esac",
      // A fail is spent by its rename away from its name, which one call alone wins, and it holds its code on its first line and its words after it.
      'f=""; h=""; g=""; if mv "$d/fail-$key" "$d/spent-$$" 2>/dev/null; then f="$d/spent-$$"; elif [ -e "$d/hold-$key" ]; then h=1; elif [ "$key" = list ] && mv "$d/gate-list" "$d/gated-$$" 2>/dev/null; then g=1; fi',
      // The call opens the file it answers from before its note: each file is replaced whole by a rename and never written in place, so what it opened stays the answer it took.
      'file=""; case $key in list) file=milestones.json ;; make|describe|read) file=made.json ;; issues) file=issues.json ;; view) file="view-$3.json" ;; milestone-issues) file=milestone-issues.json ;; esac',
      'o=""; if [ -n "$file" ] && [ -e "$d/$file" ]; then exec 3< "$d/$file"; o=1; fi',
      // Whether an issue stands in the milestone is the answer of the read of its milestone, so it is taken before the note too.
      'inside=""; if [ "$key" = milestone ] && [ -e "$d/in-$3" ]; then inside=1; fi',
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'if [ -n "$f" ]; then tail -n +2 "$f" >&2; exit "$(head -n 1 "$f")"; fi',
      'if [ -n "$h" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
      'if [ -n "$g" ]; then out=$(cat <&3); while [ -e "$d/gated-$$" ]; do sleep 0.05; done; printf \'%s\\n\' "$out"; exit 0; fi',
      'for a in "$@"; do case "$a" in description=*) printf \'%s\' "${a#description=}" > "$d/description.$$" && mv -f "$d/description.$$" "$d/description" ;; esac; done',
      'case $key in',
      '  list|describe) cat <&3 ;;',
      // The text a description was given is written into the milestone's JSON with its backslashes, its quotes and its line ends escaped.
      String.raw`  read) if [ -e "$d/description" ]; then text=$(sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' "$d/description" | awk 'NR>1{printf "\\n"} {printf "%s", $0}'); printf '{"number":33,"title":"release: 0.8.0","description":"%s","open_issues":0,"state":"open","html_url":"https://github.com/owner/project/milestone/33"}\n' "$text"; else cat <&3; fi ;;`,
      '  make) m=$(cat <&3); printf \'[%s]\' "$m" > "$d/milestones.json.$$" && mv -f "$d/milestones.json.$$" "$d/milestones.json"; printf \'%s\\n\' "$m" ;;',
      '  issues|milestone-issues) if [ -n "$o" ]; then cat <&3; else echo "[]"; fi ;;',
      '  milestone) if [ -n "$inside" ]; then printf \'{"milestone":{"number":33,"title":"release: 0.8.0"}}\'; else printf \'{"milestone":null}\'; fi ;;',
      '  edit) touch "$d/in-$3"; echo "https://github.com/owner/project/issues/$3" ;;',
      // A read of an issue with no file fails as the `cat` of a missing file fails.
      '  view) if [ -n "$o" ]; then cat <&3; else echo "cat: $d/$file: No such file or directory" >&2; exit 1; fi ;;',
      "  *) exit 97 ;;",
      "esac",
    ].join("\n"),
  );
  return {
    gh: [join(folder, "gh")] as [string],
    calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
    held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
    description: () => readFileSync(join(folder, "description"), "utf8"),
    write: (file: string, value: unknown) => publishFile(join(folder, file), typeof value === "string" ? value : JSON.stringify(value)),
    fail: (key: string, code: number, words: string) => publishFile(join(folder, `fail-${key}`), `${String(code)}\n${words}\n`),
    hold: (key: string, on: boolean) => (on ? publishFile(join(folder, `hold-${key}`), "") : rmSync(join(folder, `hold-${key}`), { force: true })),
    moved: (number: number) => existsSync(join(folder, `in-${String(number)}`)),
    gate: () => writeFileSync(join(folder, "gate-list"), ""),
    gated: () => readdirSync(folder).filter((name) => name.startsWith("gated-")),
    open: () => {
      for (const name of readdirSync(folder).filter((entry) => entry.startsWith("gated-"))) rmSync(join(folder, name), { force: true });
    },
  };
}
