# Review round 2: 1797704554-a-person-publishes-a-draft-release-from-the-window

```aicd
target: a245a45a2, fixes 1c1f30fc6..a245a45a2
```

This round verifies the fix pass of round 1, `a89ecc6fa`..`9d2f72f60`, and the orchestrator's frame commit `a245a45a2`. The code it reviews is the fix diff and the code that diff calls. Carried from round 1, not re-established: the coordinates of the press's subject (`apps/desktop/src/daemon/daemon-publish-draft.ts`), the drafts' read (`apps/desktop/src/daemon/draft-releases.ts`) and the drafts' subject (`apps/desktop/src/daemon/daemon-drafts.ts`), and the three rows of round 1's `## Not judged`, which no fix touched. Every verdict below was reached at `a245a45a2`.

## Findings

### 1. A note written on GitHub after the dialog opened is still replaced unseen at "Publish"

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-publish-draft.ts:114-117`, `apps/desktop/src/shared/protocol-publish-draft.ts:40-47`, `docs/product.md:82`, `docs/product.ko.md:82`
evidence: read `apps/desktop/src/daemon/daemon-publish-draft.ts:103-131`, `apps/desktop/src/shared/protocol-publish-draft.ts:40-47`, `apps/desktop/src/renderer/view/publish-draft.ts:116-121`; executed `git grep -n -F "unseen" -- apps docs agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window`
reopens: round-1#1
recurs: round-1#1
```

Why the close does not hold: the fix reads the draft's note once, at H1, when the dialog opens. It does not read it again at the press. So the defect of round 1 still stands where the note is written on GitHub after the dialog opened and before "Publish" is pressed. A person can open "Publish…", read the composed note, add a line to the draft's note on GitHub in the browser, and come back to press "Publish". Another person who can push to the repository can also edit the note in that time. H2 (`apps/desktop/src/shared/protocol-publish-draft.ts:40-47`) carries only `note` and `latest`. `publishDraftRelease` (`apps/desktop/src/daemon/daemon-publish-draft.ts:114-117`) does read the release again at the press, but it keeps only `repository` from that read and never looks at `release.body`. Then `gh release edit … --notes-file -` replaces the note on GitHub with the field's text. The window never says that the note changed.

This is the race the axis *Concurrency & atomicity* names: the read that decides (H1's `body`) and the write that acts (H2's edit) stand apart, and the press's own second read leaves the note out. The class of round 1's finding is "Publish replaces a note the person wrote on GitHub, unseen", and the fix covered only the note that stood when the dialog opened. The shipped texts say more than that. Claimed in `docs/product.md:82`, `docs/product.ko.md:82`, `changelog.md:5`, the comment at `daemon-publish-draft.ts:19` and the docstring at `view/publish-draft.ts:107`: "a press never replaces the person's own note unseen". The code at `daemon-publish-draft.ts:114-117` replaces a note written after H1 without reading it. The search above lists these statements. It searched one word, so it is a sample, and a statement in other words may stand elsewhere.

The frame neither decides this nor leaves it to the build. The row of `frame/plan.md:82` says "Publish" "never replaces it unseen". The correction row `frame/plan.md:83` and H1 give the note to H1 alone. H2 (`frame/design.md:106`) refuses only the cases H1 refuses. Closing the window changes H2, a handover the dialog and the daemon both stand on, so the build could not settle it alone. The reader who breaks is the person who publishes: their later text is lost and nobody tells them.

```text
The choice the frame leaves open: what the press of "Publish" does where the note the draft holds on
GitHub at H2's read differs from the `body` H1 answered when the dialog opened.
Ways the orchestrator or a framer could answer it:
- H2 also carries the `body` the dialog opened with. At H2's read the daemon refuses, publishes
  nothing, and says in one sentence that the note on GitHub changed since the dialog opened, where
  `release.body` differs from that `body`. The dialog keeps the field, as at every refusal, and the
  person reopens the dialog to read the new note.
- The same comparison, but the daemon answers with the new note and the dialog opens its field
  with it again, under a sentence that says so, before the person presses "Publish" once more.
- The frame states that a note written after the dialog opened is replaced, and the dialog and
  `docs/product.md` say so before the press, in place of "never replaces it unseen".
Whichever is chosen, these places state it: H2 (`frame/design.md:106`), `docs/product.md:82` and
`docs/product.ko.md:82`, `changelog.md:5`, the comment at
`apps/desktop/src/daemon/daemon-publish-draft.ts:19`, the docstring at
`apps/desktop/src/renderer/view/publish-draft.ts:107`, and a case of
`apps/desktop/test/daemon-publish-draft.test.ts` that changes the stand-in's `description` between
the compose and the publish.
```

```aicd
verdict: fixed 579466d6a
answer: Built by the route of the newest row of `frame/plan.md` *Judgments of the run* (2026-12-20, round 2), which is no correction row, so `frame/design.md` H2, *Scope* items 5 and 8 and the `to` of `docs/product.md`'s paragraph in `## Rule changes` still state the old press until the orchestrator writes them (named in the crafter's hand-back). H2 carries `body`, the note H1 answered the dialog with (`protocol-publish-draft.ts#PublishDraftRelease`); `renderer/publish-draft.ts#publish` sends it from the dialog's state; `daemon-publish-draft.ts#publishDraftRelease` keeps `read` from its own read of the release, which given the tag now reads that release's note (finding 2), and where `read.body !== body` refuses before any `gh release edit` with "The note of the release <tag> on GitHub changed since the dialog opened, so Owlery publishes nothing: open the dialog again to read it.", which the dialog shows where a refusal stands, keeping the field. The class, every path the draft's note takes in and out: in, H1's read and H2's read, both the press's own read by the tag, and no other read holds a note since the timed read reads none (finding 2); out, the field and the sentence above it (finding 3), H2's `body`, and the daemon's comparison; "Publish…" of the dialog "Open a release" opens the same dialog through the same `publish`. What stays open: the seconds between H2's read and its `gh release edit`, whose call takes no condition on the note GitHub holds (round 1's evidence, `gh release edit --help`), so a line written on GitHub in that window is still replaced; the frame's choice of the first way the round offered accepts it. Every place the round named now says the press refuses: `docs/product.md:82`, `docs/product.ko.md:82`, `changelog.md:5`, the head comment of `daemon-publish-draft.ts` and the docstring of `view/publish-draft.ts#publishDraftWords`; `git grep -n unseen` over `apps`, `docs` and the work item's records, outside `trail/`, prints these and `frame/design.md:135` and `frame/plan.md:82`, which are not the crafter's to write. Gaps of the frame filled, for the proofer of the next round: the comparison is of the exact string, so white space added on GitHub refuses too; the refusal's words are the build's. New cases, each shown red with `agentic red --from a85659e70` (`agentic red: red`): `daemon-publish-draft.test.ts` "publishes nothing, and says the note on GitHub changed since the dialog opened", which changes the stand-in's note between the compose and the publish, and `publish-draft-view.test.ts` "opens the field with the note the draft holds on GitHub ..., sends that note back with the publish, and publishes nothing where the note on GitHub changed" (red at the base at its first assertion, since the base read the note from the nodes). Mutation and seams, none survived: `daemon-publish-draft.ts` the comparison to `if (false)`, H1's `body: read.body` to `""`, and the read's tag dropped, 3 red under `draft-releases.test.ts` and `daemon-publish-draft.test.ts`; the window's `body: read.body` in `publish` to `body: ""`, red under `publish-draft-view.test.ts` ("the window never showed GitHub's refusal in the dialog"). Runs, executed at `579466d6a`: `pnpm run typecheck` exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-publish-draft.test.ts test/draft-releases.test.ts test/release-latest.test.ts test/daemon-publish-draft.test.ts test/publish-draft-view.test.ts test/draft-releases-view.test.ts` in `apps/desktop`, `Test Files  6 passed (6)`, `Tests  58 passed (58)`; each test file that only reads a changed path is the broad run's. On the real path the refusal stays `unverified`: changing a draft's note is an edit of a release the run does not make, so a new row of `gaps.md` *Not verified* gives it to the owner at Q1's run.
location: `apps/desktop/src/renderer/publish-draft.ts:111-119`, `apps/desktop/src/daemon/draft-releases.ts:126-147`, `apps/desktop/src/renderer/view/publish-draft.ts:96-111`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/changelog.md`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/gaps.md`
```

### 2. Every timed read of a repository's drafts now downloads the notes of all its newest 100 releases, though only the press reads one

```aicd
severity: should
kind: acted-on record
location: `apps/desktop/src/daemon/draft-releases.ts:40`, `apps/desktop/src/daemon/daemon-drafts.ts:247`, `apps/desktop/src/daemon/daemon-publish-draft.ts:173`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/design.md:54`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/plan.md:82`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/plan.md:83`
evidence: executed `gh api graphql -F owner='{owner}' -F name='{repo}' -f query=<the query of draft-releases.ts:40 at 1c1f30fc6>` and the same with the query at `a245a45a2` (rows 1 and 2 of `## Probes`); read `apps/desktop/src/daemon/daemon-drafts.ts:10-12`, `:107`, `:166-173`, `:247`, `apps/desktop/src/daemon/daemon-publish-draft.ts:173`
regression: round-1#1
```

Why it matters: the unit is `DRAFTS_QUERY` (`apps/desktop/src/daemon/draft-releases.ts:40`). The fix added `description` to every release node of it. The frame told the build to do this. *Judgments of the run* (`frame/plan.md:82`) has "the drafts' one read also reads each draft's body". The correction row `frame/plan.md:83` and *Scope* item 3 (`frame/design.md:54`) hold the same. The fix built exactly that, and the cost comes from that choice. The query is not the press's alone. The drafts' subject runs the same `readDrafts` (`daemon-drafts.ts:247`) for each repository at each window's hello, at each refresh and at each add. While a window is connected, it also runs every 15 minutes for each repository the person can push to (`daemon-drafts.ts:10-12`). That subject never reads `body`. It keeps only `DraftRelease` and `PublishedDraft` (`daemon-drafts.ts:107`, `:166-173`), and neither type has a note field. Only the press uses the note, and only for one draft (`daemon-publish-draft.ts:109`).

Measured read-only on this repository: the answer grew from 6,879 bytes to 457,433 bytes for 28 releases. Eleven of them hold a note, the longest 116,275 characters, and the notes total 446,046 characters. So about 98 percent of each timed read is now notes that nobody reads, held in memory only during each parse. A repository with 100 releases and long notes costs more. `docs/architecture.md` *Memory design* says "a feature costs nothing while nobody uses it". The ground of the judgment row, "keeping it costs one field of a read the work already makes", counts the GraphQL point, and that point is unchanged. It does not count the bytes. Claimed in the fix's close block (`trail/rounds/round-1.md`, `answer:`): "the read is held only for the press". `daemon-drafts.ts:247` makes the same call on its timer, so the claim is false. The finding is located in the judgment row and the correction row because a reader acting on them builds the cost. The fix changes the code too.

The fix reaches these statements: `DRAFTS_QUERY` and its docstring, `markOf`'s docstring and `ReleaseMark`'s docstring in `draft-releases.ts`, the head comment of `draft-releases.ts:6-10`, the query assertion of `apps/desktop/test/draft-releases.test.ts`, and, in the frame, *Scope* item 3 and the correction row, which the orchestrator writes. Where the fix pass keeps one query, it says why in its `answer:` and names the cost in `frame/plan.md` *Operational impact*.

```ts
// apps/desktop/src/daemon/draft-releases.ts
/** The query of the read, with `fields` among each release's fields. */
const releasesQuery = (fields: string): string => `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { nameWithOwner viewerPermission releases(first: ${String(RELEASES_READ)}, orderBy: {field: CREATED_AT, direction: DESC}) { nodes { name tagName isDraft isPrerelease isLatest url createdAt ${fields}releaseAssets(first: 1, name: "${UPDATE_FILE}") { totalCount } } } } }`; // NAME NOT IN TREE: releasesQuery
/** The drafts' timed read: no release's note, which no reader of it uses. */
export const DRAFTS_QUERY = releasesQuery("");
/** The press's read (`daemon-publish-draft.ts`): the same, with the note each release holds (`description`). It costs one point too. */
export const PRESS_QUERY = releasesQuery("description "); // NAME NOT IN TREE: PRESS_QUERY
const argsOf = (query: string): string[] => ["api", "graphql", "-F", "owner={owner}", "-F", "name={repo}", "-f", `query=${query}`]; // NAME NOT IN TREE: argsOf
export const DRAFTS_ARGS: readonly string[] = argsOf(DRAFTS_QUERY);

export async function readDrafts(cli: GitHubCli, query: string = DRAFTS_QUERY): Promise<ReadDrafts> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, ...argsOf(query)], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  // ... as now
}

// apps/desktop/src/daemon/daemon-publish-draft.ts#readRelease
read = await readDrafts(await this.cli(repository.folder, "read the repository's releases"), PRESS_QUERY);
```

`markOf` stays as it is: where a node holds no `description`, the timed read gives the empty note.

```aicd
verdict: fixed 579466d6a
answer: Built by the same row. `DRAFTS_QUERY` and `DRAFTS_ARGS` are again the base's, with no `description`, and `ReleaseMark` and `markOf` lose `body`, with their docstrings and the head comment; `readDrafts(cli, tag?)`, given the press's tag, runs one call of the same query with `$tag: String!` and `release(tagName: $tag) { description }` under `repository`, the tag as `-f tag=<tag>`, and `draftsOf` gives that note as `ReadDrafts.body`, empty where GitHub gives null, where the answer names no release and where the permission does not push. The query is built inline in `readDrafts` from `DRAFTS_QUERY`, so the fix adds no module-level name the frame does not hold, and the case pins the query it builds. Only `daemon-publish-draft.ts#readRelease` passes a tag, so only H1's and H2's presses read a note. Measured on GitHub read-only at `579466d6a`, `MichaelYcJo/owlery`, 28 releases: the timed query with `rateLimit { cost }` answered 6,902 bytes at cost 1, against the round's 457,433 with the notes; the press's query with the tag `v0.11.0` answered 6,933 bytes at cost 1, the release's `description` null; outputs in the fix's scratch `routine.json` and `press.json`. New cases, each shown red with `agentic red --from a85659e70` (`agentic red: red`): `draft-releases.test.ts` "gives the note GitHub holds of the release the press's read names by its tag ..." and "reads no release's note in the timed read, and, given the press's tag, runs one call ...", and `daemon-publish-draft.test.ts` "answers, beside the composed note, the note the draft holds on GitHub as the press's own read of the release of its tag gives it". Mutation of `draft-releases.ts`, 5 mutants red, none survived: the note read as empty, the press's args replaced by the timed ones, the note kept where the permission does not push, `release(tagName:)` out of the query, and the tag's variable dropped. `test/github-stand-in.ts#draftsText` gains an optional note for the press's answer; `test/screenshots.test.ts` lists the press's read among the calls it allows and asserts the dialog made one; the screenshot run's stand-in answers it with the drafts' answer, which holds no `release`, so its draft reads no note and draws as before. Runs: as in finding 1's close, and the screenshot run `OWLERY_BACKGROUND=1 pnpm run screenshots` in `apps/desktop`, alone on the worktree: its first run, at `579466d6a`, failed in the view `records-earlier` ("the window never showed the \"New work item\" form closed; the page loaded anew under the case"), which no change of this pass reaches; its second, started at `579466d6a` while `0724c8f8e` only added a docstring, passed (`Test Files  1 passed (1)`), and no committed shot changed. The view `records-earlier` failing in one run of two is named, not chased.
location: `apps/desktop/src/daemon/draft-releases.ts:1-15`, `apps/desktop/src/daemon/draft-releases.ts:39-65`, `apps/desktop/src/daemon/draft-releases.ts:84-115`, `apps/desktop/src/daemon/draft-releases.ts:126-147`, `apps/desktop/src/daemon/daemon-publish-draft.ts:181`, `apps/desktop/test/github-stand-in.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/fixtures/sample-gh/gh`
```

### 3. Where Owlery composed no note, the dialog says a note written on GitHub stands "in place of the note Owlery composed", and drops the sentence of why

```aicd
severity: should
kind: acted-on record
location: `apps/desktop/src/renderer/view/publish-draft.ts:116-121`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/design.md:59`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/plan.md:83`, `docs/design.md:505`, `docs/design.ko.md:505`
evidence: read `apps/desktop/src/renderer/view/publish-draft.ts:82-95`, `:116-121`, `apps/desktop/src/daemon/daemon-publish-draft.ts:108`, `apps/desktop/src/daemon/release-note.ts:133-135`; executed `git grep -n -F "in place of the note Owlery composed" -- apps docs agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `publishDraftWords` (`apps/desktop/src/renderer/view/publish-draft.ts:116-121`). The frame says that where `body` is not white space alone, the dialog shows "The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments." in place of the range's sentence. That is *Scope* item 8 (`frame/design.md:59`) as the correction row `frame/plan.md:83` writes it. The fix put that sentence in place of every `rangeSays` sentence, and the defect comes from that. `rangeSays` also gives the sentence of `unread`, which says why nothing was composed. The daemon answers a note of `""` with `fragments: 0` in three cases:

- The clone lacks the tag and no remote names the repository, or the fetch failed (`daemon-publish-draft.ts:108`). `unread` then says "Owlery fetched nothing and composed no note".
- git failed: "Owlery could not compose the note: …" (`release-note.ts:135`).
- The range adds no fragment (`release-note.ts:133`), as in every repository that keeps no changelog fragments. The inbox shows the drafts of any such repository the person can push to.

In each of these cases, with a note written on GitHub, the dialog tells the person that their note stands in place of a note Owlery composed. No such note exists. The reason `unread` gave is dropped too. A person whose note on GitHub is a placeholder is told that a composed note waits behind it, when there is nothing to fall back on. The search above prints the code at `view/publish-draft.ts:120`, the two cases that pin the sentence (`view-publish-draft.test.ts:33`, `publish-draft-view.test.ts:171`), the frame's *Scope* item 8 and round 1's close block. It is a sample of one wording. `docs/design.md:505` and its Korean edition state the same in other words ("in place of the composed one").

```ts
// apps/desktop/src/renderer/view/publish-draft.ts#publishDraftWords
const written = read.body.trim() !== "";
// Where nothing was composed, the sentence says so, and the sentence of `unread`, which says why, follows it.
const writtenSays =
  read.fragments === 0
    ? ["The draft holds a note written on GitHub, so the field opens with it. Owlery composed no note from the changelog fragments.", read.unread].filter((part): part is string => part !== null).join(" ")
    : "The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments.";
return {
  ...words,
  reading: "",
  says: written ? writtenSays : rangeSays(target.tag, read),
  note: written ? read.body : read.note,
  // ... the rest as now
};
```

The fix pass also owes a line of `apps/desktop/test/view-publish-draft.test.ts:31`'s case with `fragments: 0` and an `unread`. The orchestrator owes a correction row for *Scope* item 8's sentence. `docs/design.md:505` and `docs/design.ko.md:505` add "or that Owlery composed none" to the dialog's row. The words of the snippet are the build's to choose. What the finding asks is that the sentence say nothing Owlery did not do.

```aicd
verdict: fixed dccf2b0ae
answer: Built by the same row. In `publishDraftWords`, where the draft holds a note written on GitHub and `fragments` is 0, the sentence is "The draft holds a note written on GitHub, so the field opens with it." followed by `unread` where it is set, and otherwise by why the range held none: "No changelog fragment was added since <since>, so Owlery composed no note.", or, where no earlier tag stands, "No earlier release tag stands, and the whole history of <tag> adds no changelog fragment, so Owlery composed no note."; where fragments were composed the round 1 sentence stands. The branch is written inline, so no unit is added. `docs/design.md:505` and `docs/design.ko.md:505` add the case where Owlery composed none, `docs/product.md:82` and its Korean edition and `changelog.md` say it. Gap of the frame filled, for the proofer of the next round: the reasons' words are the build's, written beside `rangeSays`'s own. New case shown red with `agentic red --from a85659e70` (`agentic red: red`): `view-publish-draft.test.ts` "opens the field with the note the draft holds on GitHub where Owlery composed none, and says why none was composed", with a missing tag's `unread`, a range since a tag and a range from the whole history. Mutation of `view/publish-draft.ts`, 4 mutants red under `view-publish-draft.test.ts`, none survived: the `fragments === 0` branch off, `unread` dropped, the no-tag reason always taken, and the reason cut from the sentence. Runs: as in finding 1's close.
location: `apps/desktop/src/renderer/view/publish-draft.ts:96-131`, `docs/design.md:505`, `docs/design.ko.md:505`, `docs/product.md:82`, `docs/product.ko.md:82`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/changelog.md`
```

## Confirmations

What matched: for a draft whose note is empty, the change still does what issue #1259 asks. The fix diff changes nothing of the press's path where `body` is empty or white space alone. `publishDraftWords` then gives `rangeSays` and the composed note as before (`apps/desktop/src/renderer/view/publish-draft.ts:116-121`), and H2's publish is unchanged (`apps/desktop/src/daemon/daemon-publish-draft.ts:114-128`). Read.

What matched: a note of white space alone counts as none, which is the fix pass's first filled gap. Publishing over such a note replaces no text a person wrote, since the field then holds the composed note. The view case pins this with `" \r\n"` (`apps/desktop/test/view-publish-draft.test.ts:34`). Read.

What matched: keeping `body` on every `ReleaseMark`, published ones too, which is the fix pass's second filled gap, holds nothing past the turn that read it. `publishedSince` maps each mark to `PublishedDraft`, which has no note field (`apps/desktop/src/daemon/daemon-drafts.ts:107`, `apps/desktop/src/shared/protocol-github.ts:52-56`). `shown` sends only `drafts` and `published` (`daemon-drafts.ts:166-173`). `latestDefault` and `offerOf` never read `body` (`apps/desktop/src/daemon/release-latest.ts:35`, `apps/desktop/src/daemon/release-offer.ts:28`). The cost of reading the field lies in the query, which is finding 2. Read.

What matched: the wording of the sentence above the field, the fix pass's third filled gap, is right wherever Owlery composed a note with at least one fragment. Finding 3 names the cases where it is wrong. Read.

What matched: what worked before still works. A window of an earlier build ignores the new `body` field. No daemon of a released build answers `releaseNoteComposed` without `body`, since `composeReleaseNote` is new in this work, and such a daemon refuses it with `unknown` (`apps/desktop/src/shared/protocol.ts:196`). So `read.body.trim()` meets no `undefined` from a released daemon. Read.

What matched: the tests protect the fix. The seams the fix diff touches are two. One is the daemon's answer of H1 to the protocol (`daemon-publish-draft.ts:109`). The other is the window's taking of that answer into the dialog's state (`apps/desktop/src/renderer/publish-draft.ts:74-80`). The close block of round 1's finding claims a break of each: `body: release.body` to `body: ""` under `apps/desktop/test/daemon-publish-draft.test.ts`, red, and `takeNoteComposed`'s `body` to `body: ""` under `apps/desktop/test/publish-draft-view.test.ts`, red. Each replaced text is the seam, and each test file runs the modules on both sides, so the round reads them as claims and runs neither again. The mutation claims for `markOf` and `publishDraftWords`, none surviving, are read as claims. Read.

What matched: no screenshot run is owed by the fix pass. The fix diff touches `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects. The one committed view it reaches is `publish-draft`. That view draws the stand-in's draft, and the stand-in prints no `description` (`apps/desktop/test/fixtures/sample-gh/gh:176`). So `markOf` gives the empty note, and the view waits on the range's sentence and the composed note (`apps/desktop/test/screenshots-publish-draft.ts:59`). The shot it draws is the one phase 2 committed. The state with a note written on GitHub changes only the text of the same sentence element, and no committed shot draws it. Where finding 3's fix changes that sentence, the shot is still not reached. Read.

Each new case was read against its group, and each stands. `draft-releases.test.ts` "gives the note each release holds on GitHub" holds a string and `null`, while the case before it holds only a node with no `description`. `daemon-publish-draft.test.ts` "answers, beside the composed note, the note the draft holds" holds that the press answers its own draft's note and not the older release's. `view-publish-draft.test.ts:31` holds the words and the white-space boundary. `publish-draft-view.test.ts:164` holds the wiring from the daemon's answer through the window's state to the field.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the fix diff does not touch it, and the work's one added line there is the union member `PublishDraftDoes` of the shared helper of the person's `gh`.

One subject: `apps/desktop/src/daemon/github.ts` the fix diff does not touch it, and the work's change there is the option `input` of `runProcess`, the runner's own concern.

One subject: `apps/desktop/src/renderer/index.html` the fix diff does not touch it, and the work adds the dialog's markup and rules beside every other dialog's on the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` the fix diff does not touch it, and the work adds only wiring there, the dialog's routes and the raise of the notice.

One subject: `apps/desktop/test/screenshots-views.ts` the fix diff does not touch it, and the work adds only the import and the spread of `screenshots-publish-draft.ts`.

Case candidate: `paired titles` of `apps/desktop/test/publish-draft-view.test.ts:164` and `apps/desktop/test/view-publish-draft.test.ts:31` stand. The first holds the wiring from the daemon's answer to the field in the built app, which only it breaks under the claimed break of `takeNoteComposed`. The second holds the words and the white-space boundary of `publishDraftWords`.

Case candidate: `paired bodies` of `apps/desktop/test/release-note.test.ts:89`, `:93` and `:97` stand. Each composes a different tag of the one history and holds a different fact: the whole history where no earlier tag stands, an empty range, and a fragment that is no text.

Case candidate: `paired bodies` of `apps/desktop/test/view-publish-draft.test.ts:58` and `:63` stand. One holds the sentence that names the range's first tag, the other the sentences where no earlier release tag stands.

Case candidate: `paired titles` of `apps/desktop/test/view-publish-draft.test.ts:44` and `:50` stand. A refused ask for the note offers no field and no "Publish", and a refused publish keeps the note and offers "Publish" again.

Case candidate: `paired titles` of `apps/desktop/test/draft-releases.test.ts:98` and `apps/desktop/test/tag-runs.test.ts:32` stand. They hold two different calls of `gh api graphql`, the drafts' query and the tags' query, of two modules.

Case candidate: `unreached export` of `GhCall` (`apps/desktop/test/github-stand-in.ts:28`) stands. The export stood at the base, and the work adds one member, `release edit`.

Case candidate: `unreached export` of `GhAnswer` (`apps/desktop/test/github-stand-in.ts:31`) stands. The export stood at the base, and the work adds the field `wait`.

Case candidate: `unreached export` of `VIEWS` (`apps/desktop/test/screenshots.ts:12`) stands. The export stood at the base, and the work adds the view `publish-draft`.

The chain check's run over this record printed two notices, at `frame/design.md:135` ("this `to` repeats a passage of `docs/design.md`") and `frame/design.md:175` ("this `to` repeats a passage of `docs/product.md`"). Neither gives a finding. Each shared run is one clause: what the dialog's sentence names, or where the dialog opens from. `docs/product.md` states it as what the product does, and `docs/design.md` as the component's form, so neither repeats a passage the other keeps. The fix's frame commit `a245a45a2` did not add to either run. The check also refused the three findings above as open, and they stay open for the fix pass.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at `a245a45a2`: `unverified`. This round ran no case of the build. | `node scripts/gate.mjs` | the orchestrator, at its broad run |
| That `gh release edit <tag> --draft=false --latest --notes-file -` publishes a real draft found by its tag with the note, and that the row then goes. Carried from round 1. | `frame/questions.md` Q1, `gaps.md` *Not verified* | a person: the owner, at Q1's run |
| That the field opens with a note written on the draft on GitHub, on the real path. No draft of the repository holds a note, and this round edits no release. | `gaps.md` *Not verified*, its fourth row | a person: the owner, at Q1's run |
| That macOS shows the notice while Owlery's window is in front, and that `isLatest` and the count of `latest-mac.yml` read right just after a real publish. Carried from round 1. | `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/daemon/daemon-drafts.ts:104-108` | a person: the owner, at Q1's run |

## Probes

| Command | Result |
|---|---|
| `gh api graphql -F owner='{owner}' -F name='{repo}' -f query=<DRAFTS_QUERY at 1c1f30fc6, RELEASES_READ 100>`, in `<root>`, output to `<scratch>/Q1.json`, where `<scratch>` is this round's scratch directory | Exit 0, 6,879 bytes, 0.62 s. Read-only. |
| The same with `DRAFTS_QUERY` at `a245a45a2`, which adds `description`, output to `<scratch>/Q2.json`, and `python3` counting the nodes and the notes of that answer | Exit 0, 457,433 bytes, 0.67 s. 28 releases, 11 holding a note, the longest 116,275 characters, 446,046 characters in all. Read-only; no release was edited. |
| `git -C <root> grep -n -F "unseen" -- apps docs agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window` | Prints `daemon-publish-draft.ts:19`, `view/publish-draft.ts:107`, `docs/product.md:82`, `changelog.md:5`, `frame/plan.md:82`, `frame/design.md:135`, and other uses of the word unrelated to the press. A sample of one word. |
| `git -C <root> grep -n -F "in place of the note Owlery composed" -- apps docs agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window` | Prints `view/publish-draft.ts:120`, `view-publish-draft.test.ts:33`, `publish-draft-view.test.ts:171`, `frame/design.md:59`, `trail/rounds/round-1.md:41`. A sample of one wording. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` | Names the five files of the `One subject:` lines, each grown by the work and none by the fix diff. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` | Prints the eight lines the `Case candidate:` lines answer. |
