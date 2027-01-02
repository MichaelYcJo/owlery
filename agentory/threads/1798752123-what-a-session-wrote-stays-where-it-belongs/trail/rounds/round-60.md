# Review round 60: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 025a2e43a1f4bfef615df7e831dad4b85e5648f8, fixes 6d63b4b56da3e664541f1bfa1ced466df11b82f2..025a2e43a1f4bfef615df7e831dad4b85e5648f8
```

The four fixes of round 59 hold, and so does the merge of the base. No `must` stands. Three `should` stand: the prose spellings of a finding's name pass into every public text, the note of a release leaves out mended findings and does not say so, and the case on the composers stays green where a new module posts a text.

## Findings

### 1. A decision, a question or a part of the changelog that names the finding as "round 1's finding 1" or "round-1#2 and #1" stands whole in the public texts

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/withheld-findings.ts:81`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_told.test.ts` in `apps/desktop`, case P (*Probes*, first row)
```

Why it matters: every text takes its records told now, and what is told still hangs on one spelling, `round-<N>#<n>`. Case P wrote 14 spellings of the finding's name into rulings and into the changelog. Five give way. Nine stand with their words in the body, among them "Round 1's finding 1", "Finding 1 of round 1", `round-1 #1` and `round-1#2 and #1`.

`gaps.md` names "finding 1 of round 2" as a limit. It is the usual prose of agents: the records of this repository hold 326 names in the short spelling and the two prose ones on 47 lines. The role's text asks for the short spelling in `grounds:` alone, so a ruling's `decided:` line can well hold the other. It stays a `should`, since the same text asks that no such line says what the finding exposes.

The fix below ran. The possessive, the "of round", the spaced and the joined spellings give way, and the files `withheld-findings.test.ts` and `public-records.test.ts` pass. A name in Korean words, one cut by bold or a backslash, and a path with "finding 1" behind it still stand. `gaps.md` then names those in place of "finding 1 of round 2". A case is owed for each spelling the fix takes.

```diff
apps/desktop/src/daemon/withheld-findings.ts
@@ -81 +81,9 @@ const nameOf = (round: number, finding: number): string => `round-${String(round
-const namesIn = (text: string): string[] => [...text.matchAll(NAME)].map(([name]) => name.toLowerCase());
+/** One finding's number or several in a row, as `1`, `#1`, `1, 2 and 3` or `#1 and #2`. */
+const NUMBERS = "#?[1-9][0-9]*(?:(?:, | and |, and | or |/)#?[1-9][0-9]*(?![0-9.]))*";
+/** The spellings in which a role's prose names findings beside `NAME`: `round-2#1 and #3`, `round-2 #1`, "round 2's finding 1" and "finding 1 of round 2". Each holds the round as `round` and the numbers as `numbers`. */
+const PROSE = [
+  /round-(?<round>[1-9][0-9]*) ?(?<numbers>#[1-9][0-9]*(?:(?:, | and |, and | or |\/)#[1-9][0-9]*)*)/giu,
+  new RegExp(`round[- ](?<round>[1-9][0-9]*)(?:['\u2019]s)? findings? (?<numbers>${NUMBERS})`, "giu"),
+  new RegExp(`findings? (?<numbers>${NUMBERS}) (?:of|in) round[- ](?<round>[1-9][0-9]*)`, "giu"),
+];
+const namesIn = (text: string): string[] => [...[...text.matchAll(NAME)].map(([name]) => name.toLowerCase()), ...PROSE.flatMap((spelling) => [...text.replace(/\s+/gu, " ").matchAll(spelling)].flatMap(({ groups }) => (groups?.numbers?.match(/[0-9]+/gu) ?? []).map((finding) => nameOf(Number(groups?.round), Number(finding)))))];
```

```aicd
verdict: deferred #2088
answer: the chain that round 53 ended stops the fixes of a `should` in this work item. A fix was made and run, and stands on a branch of its own; `gaps.md` and the changelog name the spellings that pass until then
```

### 2. The note of a release leaves out what was mended, as a finding "the person reads", and the dialog does not say that a part is missing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-note.ts:82`, `apps/desktop/src/renderer/view/publish-draft.ts:82`, `docs/architecture.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_told.test.ts` in `apps/desktop`, case Q, and `test/test_tmp_note.test.ts` (*Probes*, second and third rows)
regression: round-59#1
```

Why it matters: the unit is `release-note.ts#blockOf`, which the fix of round 59 changed. The frame withholds a finding put off as `exposes` until it is fixed. The fix withholds every finding in the note, since "the note knows no work item's rounds". One bullet that names a mended `round-1#1` takes its whole section with it. In case Q, "What is different" and the "How to use it" under it became "This part tells of a finding that the person reads in Owlery.", and with them three bullets and a paragraph that say nothing of a finding. For a mended finding that sentence is also untrue, and it would be published.

It has cost nothing so far. The notes of v0.19.6, v0.20.0, v0.21.0, v0.22.0, v0.23.0 and v0.24.0, over the 70 fragments in git, lose no part: no fragment names a finding. So this can wait.

The person sees the sentence in the note's field before they press, and can edit it there. Nothing above the field says that a part is missing or why: it reads "The note holds the changelog fragments of 9 pull requests merged since v0.22.0.".

The note can know the rounds. A fragment's path gives its work item, and the commit the note reads it from holds the round records and `decisions.md` beside it. The module below ran: a mended finding keeps its part, one still open loses it, and the six notes are as they were.

```diff
apps/desktop/src/daemon/release-note.ts
@@ -16 +16,2 @@ import { ROOT } from "../shared/protocol-repository";
-import { ANY_FINDING, textTold } from "./withheld-findings";
+import { withheldBeside } from "./release-note-findings";
+import { type Withheld, textTold } from "./withheld-findings";
@@ -80 +81 @@ export function addedOf(printed: string): Added[] {
-export function blockOf(subject: string, text: string): string {
+export function blockOf(subject: string, text: string, withheld: Withheld): string {
@@ -82 +83 @@ export function blockOf(subject: string, text: string): string {
-  const [first = "", ...rest] = textTold(text, ANY_FINDING).trimEnd().split("\n");
+  const [first = "", ...rest] = textTold(text, withheld).trimEnd().split("\n");
@@ -132 +133 @@ export async function composeNote(git: NoteGit, tag: string): Promise<ComposedNo
-      else blocks.push(blockOf(fragment.subject, text));
+      else blocks.push(blockOf(fragment.subject, text, await withheldBeside(git, fragment.newest, fragment.path)));
```

```ts
// apps/desktop/src/daemon/release-note-findings.ts
// Which findings the note of a release gives no word of: those of the work
// item a changelog fragment stands in, read from the round records and the
// record of decisions beside the fragment at the commit the note takes it
// from. So a finding that was mended keeps its words in the note, and one put
// off as `exposes` has none. It runs git through the `git` it is given.
import { dirname } from "node:path/posix";
import { readDecisionRecord } from "./decision-record-text";
import type { NoteGit } from "./release-note";
import { readRoundRecord } from "./round-record";
import { ANY_FINDING, type Withheld, findingsWithheld } from "./withheld-findings";

/** The findings withheld beside the fragment at `path` in `commit`, or every one where git does not show the records. */
export async function withheldBeside(git: NoteGit, commit: string, path: string): Promise<Withheld> {
  const directory = dirname(path);
  const text = (at: string): Promise<string> => git(["cat-file", "blob", `${commit}:${at}`]);
  try {
    const held = (await git(["ls-tree", "-r", "-z", "--full-tree", "--name-only", commit, "--", `${directory}/decisions.md`, `${directory}/trail/rounds/`])).split("\0").filter((at) => at !== "");
    const rounds = held.flatMap((at) => {
      const round = /\/round-([1-9][0-9]*)\.md$/u.exec(at)?.[1];
      return round === undefined ? [] : [{ round: Number(round), at }];
    });
    const decisions = held.includes(`${directory}/decisions.md`) ? readDecisionRecord(await text(`${directory}/decisions.md`)).decisions : [];
    return findingsWithheld(decisions, await Promise.all(rounds.map(async ({ round, at }) => ({ round, findings: readRoundRecord(await text(at)).findings }))));
  } catch {
    return ANY_FINDING;
  }
}
```

The composers' case then names `release-note-findings.ts` as the place the note's findings come from, and `docs/architecture.md` and its Korean edition say of the note what they say of the body. For a part that does give way, the sentence above the field goes on:

```text
after "The note holds the changelog fragments of 9 pull requests merged since v0.22.0.":
It leaves out 1 part, which names a finding put off to you that nobody has fixed. The field shows where.
```

The settler's account and the grounds of a release's number keep `ANY_FINDING`: a session wrote them over many work items, and nothing ties a name in them to one.

```aicd
verdict: deferred #2088
answer: as finding 1. The notes of six releases lose no part by it, and the changelog says what the note leaves out
```

### 3. The case that should go red where a new module posts a text stays green for a comment, for an edited body and for a module in a folder below

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/public-text-composers.test.ts:42`, `docs/architecture.md`
evidence: executed `node scripts/test-in-electron.mjs test/public-text-composers.test.ts` in `apps/desktop`, with two modules added (*Probes*, fourth row)
regression: round-59#1
```

Why it matters: the unit is the case the fix of round 59 added. The frame asks no such case. The fix promises it, and `docs/architecture.md` says that "a case names each part of the daemon that hands such a text out, so a text that is added later takes them from there too". Two modules were added in a clone:

- `tmp-comment.ts` read the back's records raw through `import * as`, posted them by `gh pr comment --body` and wrote them over an open body by `editPullRequest`.
- `posts/tmp-issue.ts` read a record of decisions raw and held `--body-file`.

The case passed. It looks for three flags and one function, in the files right under `daemon/` alone. With the change below it names both, and it passes again without them:

```diff
apps/desktop/test/public-text-composers.test.ts
@@ -11 +11 @@ import { readdirSync, readFileSync } from "node:fs";
-import { join } from "node:path";
+import { join, sep } from "node:path";
@@ -42,2 +42,2 @@ describe("the composers of the texts that can be public", () => {
-    const files = readdirSync(folder).filter((file) => file.endsWith(".ts"));
-    const hands = files.filter((file) => /"--body-file"|"--notes-file"|`description=|type: "ledgerExport"|createPullRequest\(cli/u.test(textOf(file)));
+    const files = readdirSync(folder, { recursive: true, encoding: "utf8" }).map((file) => file.split(sep).join("/")).filter((file) => file.endsWith(".ts"));
+    const hands = files.filter((file) => /"--(?:body|notes)(?:-file)?"|`(?:body|description)=|type: "ledgerExport"|\b(?:createPullRequest|editPullRequest)\(cli/u.test(textOf(file)));
```

It still reads the import lines for the raw readers, so a listed composer that imports a whole module passes it. No composer does.

```aicd
verdict: deferred #2088
answer: as finding 1. The case holds the composers the daemon has today
```

## Confirmations

```aicd
confirms: round-59#1
```
What holds: the drawing takes its path from `PublicRecords.path`, and a question gives way with its ruling, whichever names the finding. The body, the rewritten body, the chain command's file, the ledger and the list each take the records told. Probe P and Q found no word of the finding in any of them but by the spellings of finding 1.

```aicd
confirms: round-59#2
```
What holds: `chain/own-lines.ts#ownDecided` writes each line again and compares, a fold among them. The writers and the reader are one file.

```aicd
confirms: round-59#3
```
What holds: the sentence stands as the round gave it (`github.ts:751`), and it is asked with the decision's own words.

```aicd
confirms: round-59#4
```
What holds: "In every other case" stands at `chain/settlement.ts:415`, and no "Otherwise" is left there.

What matched, records that are odd: a body is composed from a record in Korean, from a changelog with Windows line ends, and from a `decisions.md` with a block the reader refuses. The refused block's words stand nowhere. A finding closed to a decision that does not read is withheld. A settlement in the words of an earlier build is taken for a role's and gives way, which errs to the safe side.

What matched, a pull request opened before the update: its marked sections, the drawing among them, are written anew without the words at the next cleared inspection. "Read before merging" and "Decided without asking" stay as they were, and the release note says so and asks the person to edit them.

What matched, what a person still needs: in a pull request's body alone an open finding that `exposes` something takes anything out. A finding with another cost, a mended one, a decision, a question and its answer keep their words; words come back once the record says `fixed`. In that body a bullet of the changelog takes its whole section out. That is wide, and right there, since the lines beside it go on with the hole and the person has the whole text on the branch.

What matched, the merge: git joined the code and both editions of the documents by itself. No line that either side added to `changelog.md`, `gaps.md`, `frame/design.md`, `frame/plan.md`, `inspection.md` or `trail/gate.md` is lost, and none that a side took out is back. Two rows of `gaps.md` were given new numbers. The base changed none of the composers. By meaning the two parts do not meet badly: #2163 writes folders anew in the records before they are committed, and a public text reads the committed record, so it gains by it. The change does not touch a finding's name or a line of `own-lines.ts`. #2290 and #2075 reach no text that is posted.

`case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/public-records.ts` holds the reading of records for public texts alone, and `chain/own-lines.ts` the lines and what knows them again.

Cases that drive another program:

- `apps/desktop/test/public-records.test.ts` "is told of in no text that can be public": each read of a text stands on git or the chain command having ended, shown reached by the awaited `on.said`, `clearedBody`, `readSettle`, `readRemoval` and `composeNote` before it
- `apps/desktop/test/work-path-reads.test.ts`: each read of the section stands on git having ended, shown reached by the awaited `PublicRecords.read` and `pathSectionOf`
- `apps/desktop/test/pull-request.test.ts`: as round 59 has it
- none in `apps/desktop/test/withheld-findings.test.ts`, `apps/desktop/test/public-text-composers.test.ts`, `apps/desktop/test/pull-request-sections.test.ts`, `apps/desktop/test/chain-settlement.test.ts`: functions over texts; the other files of the range changed the place they import a line of Owlery's from; the files the merge brought were read in the rounds of their own work items

## Nits

| What differs | Location |
|---|---|
| The body still tells of phase 3 and #2086. It is due to be written for this branch before the pull request opens | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/pr.md` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the merged tree, an open row | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| How often a real orchestrator says `exposes` of a hole and keeps the hole out of its lines. The change stands without that run, as round 58 says | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, before the preflight |

## Probes

The probes are two files, `apps/desktop/test/test_tmp_told.test.ts` and `apps/desktop/test/test_tmp_note.test.ts`, in a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_told.test.ts`, case P: 14 spellings of the finding's name, in a ruling and in the changelog | exit 0. Gone from both: `round-1#1, #2`, `ROUND-1#1`, the name as code, as a link and before a Korean particle. Standing in both: "Round 1's finding 1", "Finding 1 of round 1", `round-1#2 and #1`, `round-1 #1`, `round-01#1`, Korean words, the record's path with "finding 1", the name cut by bold or by a backslash. A name cut by a line's end stands in the changelog |
| the same run, cases Q and R: a Korean record with a refused block and a changelog with Windows line ends, the note before and after a mend, an old open body, a settler's account | the body is composed and the refused block's words are nowhere. The note loses "What is different" and the part under it, also once the finding is fixed, where the body gives its words back. The old body keeps its two unmarked parts. The account loses the section one bullet names a finding in |
| `node scripts/test-in-electron.mjs test/test_tmp_note.test.ts`: the notes of six releases from git | exit 0. Fragments 9, 8, 18, 23, 9 and 3; parts gone 0 in each |
| `test/public-text-composers.test.ts` with the two modules of finding 3 | exit 0, 1 passed. With finding 3's change exit 1, naming both, and exit 0 once they are gone |
| the probes, and `withheld-findings.test.ts` with `public-records.test.ts`, in a second clone with the fixes of findings 1 and 2 | exit 0 each, 24 passed in the two files; the typecheck names nothing there. The mended finding's part stands in the note |
