# Review round 1: 1795908406-the-window-offers-a-route-for-each-work-item

```iadd
target: 83315cc8b5f6daebe613bc821c7e3c73557d65eb against origin/release/v0.3.0
```

The round read the whole branch against its base: the four phases' code, the documents they changed, and the work item's records at the target (`routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, each `trail/phases/phase-N.md`, the keep files and the eighteen screenshots). No `pr.md` stands yet. This is the first round, so no fact was carried from an earlier one: every coordinate below was opened at the target. The phase records' accounts, their mutation runs and their "seen red" lines among them, are the implementer's claims; the round re-ran none of the mutation runs and says below which claims it checked against the code.

## Findings

### 1. The merge is granted by the `Merge` row at the head alone, which any session on the branch can write, so Owlery can merge a pull request whose person never chose the merge

```iadd
severity: must
location: `apps/desktop/src/daemon/chain.ts:243-266`, `apps/desktop/src/daemon/daemon.ts:4966-4968`, `apps/desktop/test/pull-request.test.ts`, `docs/iadd.md:62`, `docs/iadd.ko.md:62`, `docs/product.md:61`, `docs/product.ko.md:61`
evidence: read `apps/desktop/src/daemon/daemon.ts:4872-4874`, `apps/desktop/src/daemon/daemon.ts:4966-4968`, `apps/desktop/src/daemon/chain.ts:253`, `apps/desktop/src/daemon/chain-command.ts:413-416`, `docs/iadd.md:77`, `docs/iadd.md:170`; executed `git grep -n -F "stepping in" -- docs README.md README.ko.md apps/desktop/src` and `git grep -n -F "나중에 바꾸는 것은" -- docs/iadd.ko.md docs/product.ko.md`
```

Why it matters: the merge is the one act of this work that nobody can take back, and the diff's own policy gives it to the person alone. `docs/iadd.md:170`, invariant 7 as this diff writes it, says Owlery "merges a pull request only where the person chose the merge destination for its work item". The destinations table at `docs/iadd.md:77` says "Merge into the base" is chosen "by the person alone".

The code reads the person's choice nowhere in the decision. The person's answer in the "New work item" form is `StoredWorkItem.route`. `Daemon#owesMerge` (`apps/desktop/src/daemon/daemon.ts:4872-4874`) reads it only to decide whether the watch reads the work item, and it also says yes where the last read of the branch found `Merge` `Owlery` in the routing. `Daemon#mergeRead` then decides on the routing alone: `if (rows === null || rows.merge !== "Owlery") return read;` (`apps/desktop/src/daemon/daemon.ts:4966`), and `mergeOwed` takes no value that says what the person chose (`apps/desktop/src/daemon/chain.ts:243-251`).

The `Merge` row is text that a session on the branch writes. The chain command's `start` takes the route from `OWLERY_ROUTE` in its own environment (`apps/desktop/src/daemon/chain-command.ts:413`), so a session can run it with a value of its own. A fix pass or a pane's agent under `Automation` `yes` can also edit `routing.md` and commit it before the inspection. Phase 4's record says so as a design: "A routing a person edited to `Merge` `Owlery` on a work item whose stored route is another is read once a client has read its branch" (`trail/phases/phase-4.md` item 4). The code cannot tell a person's edit from an agent's. Claimed: "merges only where the person chose" (`docs/iadd.md:170`, `README.md:66`, `changelog.md`); found: `apps/desktop/src/daemon/daemon.ts:4966` merges on a row any author on the branch wrote.

The policy text holds both readings: `docs/iadd.md:62` also says a later change of the route is "the person stepping in, by an edit of `routing.md`". For the irreversible act the fix takes the reading that fails closed. An edit of `routing.md` can take the merge away, and only the form's answer grants it. The search `git grep -n -F "stepping in"` printed `docs/iadd.md:62` and `docs/product.md:61`, and the Korean search printed `docs/iadd.ko.md:62` and `docs/product.ko.md:61`. A search on these words is a sample: another statement of the rule in other words would escape it.

```ts
// apps/desktop/src/daemon/chain.ts, mergeOwed: the person's answer is a value of its own, read before every other arm.
export function mergeOwed(given: {
  merge: RouteRows["merge"];
  destination: string | null;
  // Whether the person chose "Merge into <base>" for the work item in the "New work item" form
  // (`StoredWorkItem.route`), the one answer no session on the branch writes.
  chosen: boolean;
  pullRequest: Pick<PullRequest, "state" | "head" | "checks" | "list"> & { base: string; draft: boolean };
  head: string;
  inspection: Inspection | null;
  personMerges: readonly string[];
  facts: RepositoryFacts | null;
}): { owed: true; method: MergeMethod } | { owed: false; why: string | null } {
  const { pullRequest, facts } = given;
  if (given.merge !== "Owlery" || given.destination !== OPEN_PULL_REQUEST || pullRequest.state !== "open") return { owed: false, why: null };
  const held = (why: string): { owed: false; why: string } => ({ owed: false, why });
  if (!given.chosen) return held('The routing answers Merge Owlery, and the person chose no merge for this work item in the "New work item" form, so Owlery does not merge it.');
  if (facts === null) return held("Owlery merges no pull request while gh repo view does not give the repository's default branch and merge method.");
  // ... the arms that follow are unchanged.
}

// apps/desktop/src/daemon/daemon.ts, Daemon#mergeRead, the call:
owed = mergeOwed({ merge: rows.merge, destination: rows.destination, chosen: item.route?.destination === "merge", pullRequest: viewed, head, inspection, personMerges: this.personMergesOf(repository.folder), facts });
```

```md
<!-- docs/iadd.md:62, the last sentence, replaced -->
A later change is the person stepping in, by an edit of `routing.md` that the next step owed follows. An edit can take the merge away and never grants it: Owlery merges only where the person chose "Merge into <base>" in the form.

<!-- docs/iadd.ko.md:62, the last sentence, replaced -->
나중에 바꾸는 것은 사람이 끼어드는 일이고, 사람이 `routing.md`를 고치면 다음에 할 단계가 그것을 따릅니다. 그 편집은 머지를 거둘 수는 있어도 주지는 못합니다. Owlery는 사람이 양식에서 "Merge into <base>"를 고른 작업만 머지합니다.
```

`docs/product.md:61` and `docs/product.ko.md:61` carry the same sentence and take the same second sentence. `apps/desktop/test/pull-request.test.ts` owes `chosen: true` in its `given` and one case of the new arm, shown red with the arm removed. `Daemon#owesMerge`'s docstring keeps its rule, since it still decides only what the watch reads. The frame's `mergeOwed` signature (`frame/design.md:181-189`) and `trail/phases/phase-4.md` item 4 state the old rule. The fix pass names them for the orchestrator's fold.

```iadd
verdict: fixed b8a87d36
answer: `mergeOwed` takes `chosen`, which `Daemon#mergeRead` reads as `item.route?.destination === "merge"` from `StoredWorkItem.route`, and holds with "The routing answers Merge Owlery, and the person chose no merge for this work item in the "New work item" form, so Owlery does not merge it." before every other arm, so an edit of `routing.md` can take the merge away (the routing's `the person` still gives `why` null) and never grants one. The sentence "Such an edit can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person chose "Merge into <base>" in the form." stands after "stepping in" in `docs/iadd.md:62` and `docs/product.md:61`, and in Korean in `docs/iadd.ko.md:62` and `docs/product.ko.md:61`; the product paragraph's `check:` lines gain `pull-request.test.ts` and `chain-pull-request.test.ts`; `changelog.md` says the form's choice grants the merge. Cases: `pull-request.test.ts` "owes none where the person did not choose the merge in the form", seen red against the code before the fix (`expected { owed: true, method: 'squash' }`) and by `agentic mutate src/daemon/chain.ts --replace '  if (!given.chosen) return held(' '  if (false) return held('` (red, `test/pull-request.test.ts:90`); and in `chain-pull-request.test.ts` "makes no merge where a commit on the branch, as a pane's session can make one, writes Merge Owlery into the routing ...", where a committed routing answers `Merge` `Owlery` for a work item stored as "Open the pull request", seen red by `agentic mutate src/daemon/daemon.ts --replace 'chosen: item.route?.destination === "merge",' 'chosen: true,'`, which is the code before the fix at that call: the stand-in `gh` got `pr merge` (`expected [ [ 'pr', 'merge', ... ] ] to deeply equal []`, `test/chain-pull-request.test.ts:511`). The evidence's searches, run again at 47a7e2ba: `git grep -n -F "stepping in" -- docs README.md README.ko.md apps/desktop/src` prints `docs/iadd.md:62` and `docs/product.md:61`, and `git grep -n -F "나중에 바꾸는 것은" -- docs/iadd.ko.md docs/product.ko.md` prints `docs/iadd.ko.md:62` and `docs/product.ko.md:61`, each now carrying the sentence; the search is a sample. `Daemon#owesMerge` keeps reading the branch's routing, so the watch reads such a work item and the pull request shows the held sentence; its docstring says so. The frame states the old rule at `frame/design.md:181-189` (no `chosen`), `frame/design.md:102` (scenario 9 names no person who chose no merge), `frame/design.md:192` with `trail/phases/phase-4.md` item 2 (the order of the arms, which now opens with the person's choice after the null arm), and `trail/phases/phase-4.md` item 4, all for the orchestrator's fold.
location: `apps/desktop/test/chain-pull-request.test.ts`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/changelog.md`
```

### 2. An `inspection` check that concluded `NEUTRAL` or `SKIPPED` counts as passed, so the merge goes through on a check that judged nothing

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:265`, `apps/desktop/src/daemon/github.ts:372`, `apps/desktop/src/daemon/github.ts:341-346`, `apps/desktop/test/pull-request.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_probe.test.ts` in `apps/desktop` (PROBE-1); read `apps/desktop/src/daemon/github.ts:372`, `apps/desktop/src/daemon/github.ts:393`, `pr-check/skills/code-review/scripts/chain_check.py:2622-2623`, `.github/workflows/owlery-inspection.yml:14`
```

Why it matters: `checkOf` reads a completed check run concluded `SUCCESS`, `NEUTRAL` or `SKIPPED` as `passed` (`apps/desktop/src/daemon/github.ts:372`, `:393`). That reading suits the line's marks. `mergeOwed`'s last arm then asks only that the result is `passed` and that some check is named `inspection` (`apps/desktop/src/daemon/chain.ts:265`). The check posts `neutral` with the title "Draft: judged when it is ready" for a draft that would be refused once ready (`pr-check/skills/code-review/scripts/chain_check.py:2622-2623`). When the draft is made ready, the workflow runs again (`.github/workflows/owlery-inspection.yml:14`). Until GitHub lists that new run, the head carries the neutral `inspection` and `isDraft` is false. A read in that window owes the merge, with the daemon's own reading of the inspection as the only judgment, and the check's other arms unread. Those arms are the records arm and the body arm, which the daemon's reading does not hold.

The probe gave `{"owed":true}` for an `inspection` check concluded `NEUTRAL` and for one concluded `SKIPPED`, beside `records` concluded `SUCCESS`, at a cleared head into `release/x`. Claimed (invariant 7, `docs/iadd.md:170`, and `changelog.md`): Owlery merges only while "every check GitHub lists on that head has passed". Found: a neutral `inspection` passes the merge's arm. The fix holds the `inspection` check to `SUCCESS` and leaves the line's marks as they are.

```ts
// apps/desktop/src/daemon/github.ts, beside checksOf:
/** Whether the rollup holds the check `inspection` concluded `SUCCESS`: a `NEUTRAL` one ("Draft: judged when it is ready") and a `SKIPPED` one judged nothing. */
export function inspectionSucceeded(rollup: readonly unknown[]): boolean {
  return rollup.some(
    (entry) =>
      isRecord(entry) &&
      ((entry.__typename === "CheckRun" && entry.name === "inspection" && entry.status === "COMPLETED" && entry.conclusion === "SUCCESS") ||
        (entry.__typename === "StatusContext" && entry.context === "inspection" && entry.state === "SUCCESS")),
  );
}
// viewPullRequest returns `inspected: inspectionSucceeded(value.statusCheckRollup)` beside its other fields,
// and `Viewed` gains `inspected: boolean`. Daemon#readPullRequest and Daemon#findPullRequest drop it before
// they store the pull request (`const { inspected: _, ...shown } = viewed`), since `pullRequestOf` keeps no such field.

// apps/desktop/src/daemon/chain.ts, mergeOwed: `pullRequest` gains `inspected: boolean`, and the last arm reads it.
if (pullRequest.checks !== "passed" || !pullRequest.inspected) return held(`GitHub lists no check ${INSPECTION_CHECK} that passed on the pull request's head, so Owlery does not merge it.`);
```

`apps/desktop/test/pull-request.test.ts` owes the case of an `inspection` concluded `NEUTRAL` and one concluded `SKIPPED`, shown red against the arm as it stands. The held sentence changes, so the case that expects "GitHub lists no check inspection on the pull request's head" changes with it.

```iadd
verdict: fixed b8a87d36
answer: `github.ts#viewPullRequest` gives `inspected`, true only where a `CheckRun` named `inspection` completed with `SUCCESS` or a `StatusContext` named `inspection` reads `SUCCESS`, read over every entry of `statusCheckRollup` and not only the 50 kept; `Viewed` carries it, and `mergeOwed`'s last arm holds with "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it." where it is false. `checkOf` and the line's marks are unchanged, so every other check keeps today's reading. `inspected` is no field of `PullRequest`: the four places in `daemon.ts` that spread a view into the store drop it (`runPullRequest`, `readPullRequest`, `mergeRead`'s second view and `findPullRequest`). Cases in `pull-request.test.ts`: "says whether the check inspection concluded SUCCESS on the head", seen red against the code before the fix (`expected undefined to be true`) and by `agentic mutate src/daemon/github.ts --replace 'entry.conclusion === "SUCCESS")' '["SUCCESS", "NEUTRAL", "SKIPPED"].includes(String(entry.conclusion)))'` (red, `NEUTRAL: expected true to be false`, `test/pull-request.test.ts:174`); and the arm's case "owes none ... where the check inspection concluded other than SUCCESS", seen red by `agentic mutate src/daemon/chain.ts --replace ' || !pullRequest.inspected) return held(' ') return held('` (red, `test/pull-request.test.ts:115`). That the store keeps no `inspected` is held by `chain-pull-request.test.ts` "pushes the cleared branch ...", `daemon-word.test.ts` "reads the pull request at a client's hello ..." and, from a0c8ca3b, `chain-pull-request.test.ts` "merges, with no client connected ...", each seen red by an `agentic mutate` of `daemon.ts` that spreads the view whole at one of the four places (`expected { number: 1, …(12) } to deeply equal { number: 1, …(11) }`, and `to not have property "inspected"`). `gaps.md` loses phase 4's *Not done* row on the 50 kept checks in 0e0e277b, since the whole list's reading answers it. The frame states the old arm at `frame/design.md:184`, `frame/design.md:102`, `frame/plan.md:38` (row 7b) and `frame/questions.md` Q3, for the orchestrator's fold.
location: `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/test/chain-pull-request.test.ts`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/gaps.md`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/changelog.md`
```

### 3. A pattern written in a part of the ruleset syntax Owlery does not read matches nothing, so the merge goes into a branch the person listed as theirs

```iadd
severity: should
location: `apps/desktop/src/shared/protocol.ts:306-327`, `apps/desktop/src/daemon/daemon.ts:130-135`, `apps/desktop/src/renderer/view.ts:3678-3680`, `apps/desktop/test/view.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_probe.test.ts` in `apps/desktop` (PROBE-2); executed `git grep -n -F "matches itself" -- docs apps/desktop/src agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item`; read `apps/desktop/src/shared/protocol.ts:316-329`, `apps/desktop/src/renderer/view.ts:3679`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/gaps.md:19`
```

Why it matters: the settings field's hint tells the person to "Write them as a GitHub ruleset does" (`apps/desktop/src/renderer/view.ts:3679`). `matchesBranch` reads `*`, `**` and `~DEFAULT_BRANCH`, and every other character as itself (`apps/desktop/src/shared/protocol.ts:316-329`). A person who writes `~ALL`, `refs/heads/release/*`, `release/v?` or `release/v[0-9]`, each a pattern a ruleset reads, gets a pattern that matches no branch. The base then passes `mergesInto`, and Owlery merges into it. The probe gave `mergesInto("release/v1", …)` true under each of those four patterns, and false under `release/*`.

`gaps.md:19` names the unread syntax as not done, and `frame/design.md:75` puts it out of scope. Neither says the unread part fails open. The fix keeps the syntax out of scope and makes it fail closed. The daemon refuses such a pattern at the setting, with a sentence the dialog shows. A pattern that reaches the matcher anyway, from a store written by hand, matches every base. `?`, `[`, `]` and `~` cannot stand in a git branch name, so refusing them refuses no branch the person could mean literally.

```ts
// apps/desktop/src/shared/protocol.ts, beside matchesBranch:
/** Whether a pattern holds a part of a ruleset's `ref_name` syntax that `matchesBranch` does not read: `?`, a bracket class, a brace, a `~` name other than `~DEFAULT_BRANCH` such as `~ALL`, or the prefix `refs/`. */
export function unreadPattern(pattern: string): boolean {
  return pattern !== DEFAULT_BRANCH_PATTERN && (/[?[\]{}~]/u.test(pattern) || pattern.startsWith("refs/"));
}

export function matchesBranch(name: string, pattern: string, defaultBranch: string | null): boolean {
  if (pattern === DEFAULT_BRANCH_PATTERN) return defaultBranch === null || name === defaultBranch;
  // A pattern Owlery does not read matches every name, so it never lets a merge through.
  if (unreadPattern(pattern)) return true;
  // ... the loop as it stands.
}

// apps/desktop/src/daemon/daemon.ts, personMergesSetting, after `patterns` is built:
const unread = patterns.find(unreadPattern);
if (unread !== undefined) throw new Error(`${unread} uses a part of GitHub's ruleset syntax Owlery does not read. Write the branches you merge with *, ** and ~DEFAULT_BRANCH.`);
```

The statements of the matcher's syntax that the search printed are `apps/desktop/src/shared/protocol.ts:311` and `frame/design.md:130`. The fix pass also owes `frame/design.md:75`, `frame/design.md:200`, `gaps.md:19` and the hint at `apps/desktop/src/renderer/view.ts:3679`, which says how a pattern is written. The search on "matches itself" is a sample. `apps/desktop/test/view.test.ts` owes the matcher's case of each refused construct, and `apps/desktop/test/daemon-work-items.test.ts` owes the setting's refusal.

```iadd
verdict: fixed 60214c4311523d89cdc74b67564fc4d9634112c2
answer: Built to `frame/design.md` *Scope* item 15, which the fold of 196a6e32 added, and not to the paste-ready fix, whose set of constructs the fold changed (no brace, no `]`, `refs/heads/` in place of `refs/`, a backslash added). `shared/protocol.ts#unreadPattern` names a pattern other than `~DEFAULT_BRANCH` that holds `?`, `[`, a backslash or `~`, or opens with `refs/heads/`; `matchesBranch` reads such a pattern as matching every name, and reads `**/` as zero or more whole parts, `(?:.*/)?`; `daemon.ts#personMergesSetting` refuses a list holding one with "Owlery does not read <the patterns>: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed.", which the settings dialog shows, and stores nothing; `view.ts#mergesHint` adds "Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL."; `matchesBranch`'s docstring and the paragraph of the branches the person merges in `docs/iadd.md` and `docs/iadd.ko.md` state the reading of `**/` and the refusal, and the row "The branches you merge of a repository's settings" in `docs/design.md` and `docs/design.ko.md` names the hint's added sentence. Cases (scenario 11): in `view.test.ts`, "matches **/ across zero or more parts of a name", seen red against the code before the fix and by `agentic mutate src/shared/protocol.ts --replace 'if (pattern.startsWith("**/", at)) {' 'if (false) {'` (red, `test/view.test.ts:3046`, `qa/foo` under `qa/**/*`); "matches every name to a pattern with a part of the ruleset syntax Owlery does not read", the `mergesInto` case of round 1's four probe patterns, and in `pull-request.test.ts` "owes none where a pattern holds a part of the ruleset syntax Owlery does not read" (the held sentence names `~ALL`), each seen red against the code before the fix and by `agentic mutate src/shared/protocol.ts --replace '  if (unreadPattern(pattern)) return true;' ''` (red, `test/view.test.ts:3062`, `test/view.test.ts:3094`, `test/pull-request.test.ts:102`); "names a pattern with ?, a bracket class, ...", red against the code before the fix (`unreadPattern is not a function`) and by one `agentic mutate` batch of seven mutants of `unreadPattern`, each part of its class dropped in turn, the prefix dropped, the class widened by `]{}` and the `~DEFAULT_BRANCH` exemption dropped (7 red, 0 survived), the widened class read alone at `test/view.test.ts:3102` (`release/{a,b}`) and the dropped prefix at `test/view.test.ts:3101`; "reads a brace and a lone ] as themselves", green against the tree as it stood, seen red by a mutant that reads `{a,b}` as alternatives, as `File::FNM_EXTGLOB` would (red, `test/view.test.ts:3055`); in `daemon-work-items.test.ts` "refuses a setting whose patterns hold a part of the ruleset syntax Owlery does not read ...", red against the code before the fix and by `agentic mutate src/daemon/daemon.ts --replace '  if (unread.length > 0) throw new Error(' '  if (false) throw new Error('` (red, `test/daemon-work-items.test.ts:648`); and the hint's case in `view.test.ts`, red against the code before the fix. `gaps.md` loses the three *Not done* rows the frame's *Removes* names (phase 3's and phase 4's on the rest of the ruleset syntax, fix pass 1's on this finding) and gains fix pass 2's two *Not verified* rows; `changelog.md` says the refusal; the six `*-settings.png` were taken again (a676dcad). The evidence's search, run again at a676dcad, `git grep -n -F "matches itself" -- docs apps/desktop/src agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item`, prints `frame/design.md:132` (the fold's text, which states the new reading), `frame/design.md:244` (the *Removes* row that names the old reading), `trail/rounds/round-1.md:113` and `:139` (this finding), and `apps/desktop/src/shared/protocol.ts:323` (the docstring, which now names the brace and the lone `]` that read as themselves and the arm of `unreadPattern`); the search is a sample. The same pass, in 708ac8c6, makes invariant 7 of `docs/iadd.md` and `docs/iadd.ko.md` and the merge sentence of `README.md` and `README.ko.md` say that the check `inspection` must have concluded `SUCCESS`, as the frame's open point after finding 2 asked; `changelog.md` already said so.
location: `apps/desktop/test/pull-request.test.ts`, `docs/iadd.md`, `docs/iadd.ko.md`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/gaps.md`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/changelog.md`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/screenshots`
```

### 4. The held sentence of a base a pattern matches names every pattern of the list, where the frame says it names the patterns that match

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:257`, `apps/desktop/test/pull-request.test.ts:92`
evidence: read `apps/desktop/src/daemon/chain.ts:257`, `apps/desktop/test/pull-request.test.ts:92`, `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:192`
```

Why it matters: `frame/design.md:192` says that at the base `why` "says whether the base is the default branch or which patterns match it". `mergeOwed` writes `which matches the branches you merge (${given.personMerges.join(", ")})` (`apps/desktop/src/daemon/chain.ts:257`). The case at `apps/desktop/test/pull-request.test.ts:92` pins "Owlery never merges into release/x, which matches the branches you merge (~DEFAULT_BRANCH, release/*)." There `~DEFAULT_BRANCH` matches nothing, and the person reads it as a cause of the hold. The fix names the matching patterns, as the frame says.

```ts
// apps/desktop/src/daemon/chain.ts:257; the import of `matchesBranch` from "../shared/protocol" joins `mergesInto`'s.
const matching = given.personMerges.filter((pattern) => matchesBranch(pullRequest.base, pattern, facts.defaultBranch));
return held(pullRequest.base === facts.defaultBranch ? `Owlery never merges into ${pullRequest.base}, the repository's default branch.` : `Owlery never merges into ${pullRequest.base}, which matches ${matching.join(", ")} of the branches you merge.`);
```

```ts
// apps/desktop/test/pull-request.test.ts:92
expect(mergeOwed(given({ personMerges: ["~DEFAULT_BRANCH", "release/*"] }))).toEqual({ owed: false, why: "Owlery never merges into release/x, which matches release/* of the branches you merge." });
```

`docs/architecture.md` and the `held` paragraph of the view name no wording of this sentence. The creation's refusal in `Daemon#mergeBase` names "(<the patterns>)", as `frame/design.md:202` gives it, and stays.

```iadd
verdict: fixed b8a87d36
answer: The held sentence names the patterns that match the base, `personMerges.filter` through `shared/protocol.ts#matchesBranch` against GitHub's default branch, as "Owlery never merges into release/x, which matches release/* of the branches you merge."; the default branch keeps its own sentence. The case at `apps/desktop/test/pull-request.test.ts` "owes none into the default branch whatever the patterns hold ..." takes the round's expectation and a second list, `hotfix/*, release/*, ~DEFAULT_BRANCH, release/**`, which gives "release/*, release/**"; seen red against the code before the fix and by `agentic mutate src/daemon/chain.ts --replace 'const matching = given.personMerges.filter((pattern) => matchesBranch(pullRequest.base, pattern, facts.defaultBranch));' 'const matching = given.personMerges;'` (red, `test/pull-request.test.ts:97`). The creation's refusal in `Daemon#mergeBase` keeps "(<the patterns>)" as `frame/design.md:202` gives it.
```

## Confirmations

What matched: no path merges into the repository's default branch. `mergesInto` refuses the default branch before it reads a pattern, and refuses every base where the default branch is unknown (`apps/desktop/src/shared/protocol.ts:341-345`). `mergeOwed` reads it against GitHub's default branch from `gh repo view`, and owes nothing where that call gave nothing (`apps/desktop/src/daemon/chain.ts:254-258`). The calls at `apps/desktop/test/pull-request.test.ts` hold `main` under `~DEFAULT_BRANCH`, under `release/*` and under an empty list. Read, and executed by the narrow run below.

What matched: a moved head, a draft and a stale read do not slip through, findings 1 and 2 aside. `mergeRead` reads the branch's head after `gh pr view`. It reads the routing and the inspection at that head, refuses where GitHub's head is another (`apps/desktop/src/daemon/chain.ts:260`), and passes that head to `--match-head-commit` (`apps/desktop/src/daemon/github.ts:368`). A push to GitHub after the view is refused by GitHub, which `gh pr merge --help` states and no run measured (Not judged). The draft and the state come from the same view (`apps/desktop/src/daemon/chain.ts:253`, `:259`). The base is read afresh at each read, so a base retargeted onto a branch the person merges is refused at the next read. One window stays: a retarget between the view and the merge call, a few seconds of git reads and one `gh repo view`. `gh pr merge` takes no option that pins the base, so this round raises no finding on it.

What matched: no case calls the person's `gh` to write. Every case of the merge runs `gh` through a stand-in: `ghStandIn` in `apps/desktop/test/chain-run.ts`, the `calling` stand-in in `apps/desktop/test/pull-request.test.ts`, and `test/fixtures/sample-gh/gh`, which exits 97 for any call but `pr view`. The `daemon()` helper of `apps/desktop/test/daemon-run.ts` names no `gh`, so `Daemon#githubCli` falls back to the `gh` on the PATH. Every case of `apps/desktop/test/daemon-work-items.test.ts` that stores a merge route creates its work item with no branch, and `Daemon#watched` reads no work item without one. So no case there reaches `gh`, and a merge would also need a routing that answers `Merge` `Owlery` and a cleared inspection. Read.

What matched: a connected repository's check pinned to an earlier release still reads the new routings as declarations. The probe ran `routing.py#parse` of `v0.0.2`, `v0.0.5`, `v0.1.0`, `v0.2.0`, `v0.2.1`, `origin/release/v0.2.2` and the target over each routing the window writes: the whole chain to a pull request, each route with the merge, and the inspection alone and the review alone at the branch. Each earlier release gave `review`, `destination` and `branch` and dropped the two new rows. The target gave the two rows as `frame/design.md` *`routing.md`'s new rows* states. Executed (`test_tmp_routing_pins.py`, below). This re-established the frame's *Grounding* probe at `cb3ac96c` across every pin.

What matched: every route written before this work runs as before. `routeRows` reads an absent or unreadable `Inspection` and `Merge` as `the inspector` and `the person` (`apps/desktop/src/daemon/decision-record.ts:158-176`), and `standingOf` takes the whole chain's answers where no routing reads (`apps/desktop/src/daemon/chain.ts:655-656`). So `stepOwed` reads a routing with neither row as it did. A routing that answers `straight to the PR` now owes the gate where it owed round 1. That is *Scope* item 5, and `trail/phases/phase-2.md` item 2 says it. `routingText` with no answer writes the rows it wrote before (`apps/desktop/src/daemon/chain.ts:702-737`). Read, and the narrow run below.

What matched: `routing.py#parse` and `routeRows` read `Merge` only under `open the pull request` (`pr-check/lib/routing.py:250`; `apps/desktop/src/daemon/decision-record.ts:173`). `chain_check.py` titles a failure `Not cleared: the work item's route takes no inspection` only where every refused work item answers `none` (`pr-check/skills/code-review/scripts/chain_check.py:2628-2630`). Read.

What matched: the claims of `trail/phases/phase-4.md` *The merge, as built* items 2, 3, 5, 7 and 8 against the code. The arms are in the stated order (`apps/desktop/src/daemon/chain.ts:253-266`). `viewPullRequest` refuses a view without `baseRefName` or `isDraft` (`apps/desktop/src/daemon/github.ts:344`). The daemon arranges the watch when it listens. `mergeAsks` keys a merge by the head and the checks. The refusal sentence carries `gh`'s first line. Item 4 is the claim finding 1 answers. Read.

What matched: the screenshots, opened by this round: `night-watch-dark-dialog.png`, `desk-dark-dialog.png`, `desk-light-dialog.png`, `register-light-dialog.png`, `night-watch-light-settings.png` and `register-light-inbox.png`. The form shows "Route" on "Review only" with its hint, and "When it is done" holds "Stop at the branch" alone with its hint, each in the words of `apps/desktop/src/renderer/view.ts:3539-3593`. The settings show "Branches you merge" after "New work items start from", with the placeholder `~DEFAULT_BRANCH` and the hint `mergesHint(null)` gives. That is phase 4's hint, as `d209944f` retook it, since the scene's repository has no remote. The inbox shows "Trim the log's timestamps" under "Asleep" with "Reviewed: the route takes no inspection". The form's shots print the scene's temporary folder in "Repository folder", as the form shows any folder. No shot draws the merge destination, which *Scope* item 13 does not ask for. Read.

What matched: from the repository's top, `node scripts/documents-check.mjs` passed with each document beside its Korean twin. The search of `frame/design.md` *The searches* with `keep-4.txt` printed nothing. Each file a `check:` line of the diff names stands at the target. Executed.

What matched: `node scripts/test-in-electron.mjs test/pull-request.test.ts test/decision-record.test.ts test/repositories.test.ts` in `apps/desktop` passed 163 cases in 3 files. Executed at the target.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub refuses `gh pr merge --match-head-commit` at a head that moved after the read (`frame/questions.md` Q4). Only a merge on GitHub shows it, and an agent pushes nothing | `apps/desktop/src/daemon/github.ts:366-368` | the orchestrator, on a scratch pull request of a repository the owner names, or at the first merge Owlery makes |
| The broad gate, the whole unit suite, the typecheck of the whole app and the built-app batch `test:app`, over the modules this work changed (`unverified`). The spawn withheld them and contract rule 2 keeps them from the round | `gaps.md` *Not verified* | the orchestrator, at the broad gate |
| The `pty` files of the merge and the route, `test/chain-pull-request.test.ts`, `test/chain.test.ts`, `test/daemon-work-items.test.ts` and `test/daemon-inbox.test.ts`. The round read their cases and ran none of them; phase 4's record states their runs at `619b5580` | `trail/phases/phase-4.md` *The phase's set* | the orchestrator, at the broad gate |
| Whether Desk's dark form sets its heading in the serif, as `trail/phases/phase-3.md` says of Register and Desk. At the shot's scale the round could not tell | `screenshots/desk-dark-dialog.png` | the orchestrator, on the shot at full size |

## Probes

| Command | Result |
|---|---|
| `python3 -I test_tmp_routing_pins.py <scratch>/libs`, over `pr-check/lib` of `v0.0.2`, `v0.0.5`, `v0.1.0`, `v0.2.0`, `v0.2.1`, `origin/release/v0.2.2` and the target, each taken with `git archive` | Each earlier release parsed all six routings as declarations, with `review`, `destination` and `branch` and no `inspection` or `merge`. The target parsed the two rows, `merge` being `None` under `stop before the pull request` |
| `node scripts/test-in-electron.mjs test/test_tmp_merge_probe.test.ts` in `apps/desktop`, run once, the file removed after it (a copy stands under the round's scratch folder) | PROBE-1: `mergeOwed` over `checksOf` of `records` `SUCCESS` and `inspection` `NEUTRAL`, `SKIPPED`, `SUCCESS` and `FAILURE` gave `owed: true` for the first three and the failed check's sentence for the last (finding 2). PROBE-2: `mergesInto("release/v1", false, ["~DEFAULT_BRANCH", p], "main")` gave true for `p` = `~ALL`, `refs/heads/release/*`, `release/v?` and `release/v[0-9]`, and false for `release/*` (finding 3). 2 passed |
