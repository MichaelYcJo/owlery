# Review round 1: 1797704554-a-person-publishes-a-draft-release-from-the-window

```aicd
target: f351f1080 against origin/release/v0.13.0
```

This is the first round, so no fact is carried from an earlier round. Every verdict below was reached at `f351f1080`.

## Findings

### 1. Publish replaces a note the person wrote on the draft on GitHub, and the dialog never shows that note

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-publish-draft.ts:101-128`, `apps/desktop/src/daemon/draft-releases.ts:40`, `apps/desktop/src/shared/protocol-publish-draft.ts:24-35`, `apps/desktop/src/renderer/view/publish-draft.ts:106-120`
evidence: executed `git grep -n -w -e description -e body -- apps/desktop/src/daemon/draft-releases.ts apps/desktop/src/daemon/daemon-publish-draft.ts apps/desktop/src/shared/protocol-publish-draft.ts apps/desktop/src/renderer/view/publish-draft.ts` (no line, exit 1); executed `gh release edit --help` (`--notes-file` "Read release notes from file", example "Update the release notes from the content of a file"); read `docs/product.md:79`, `apps/desktop/src/daemon/daemon-publish-draft.ts:118`, `apps/desktop/src/renderer/publish-draft.ts:79`
```

Why it matters: the draft's own row still opens the draft on GitHub, and `docs/product.md:79`, as this work rewrites it, says the person "can edit and publish it" there. A person who writes or fixes the release's note on GitHub and then presses "Publish…" in Owlery sees only the note Owlery composed. The dialog's field opens with H1's `note` (`apps/desktop/src/renderer/publish-draft.ts:79`). "Publish" then runs `gh release edit <tag> --draft=false … --notes-file -` (`apps/desktop/src/daemon/daemon-publish-draft.ts:118`), which sets the release's body to the field's text. So the person's own note is replaced on GitHub without the window ever saying that a note stood there. Nothing in the press reads it: the drafts' query (`apps/desktop/src/daemon/draft-releases.ts:40`) reads no release body, and H1's answer (`apps/desktop/src/shared/protocol-publish-draft.ts:24-35`) carries none. The search above found no read of a release's `description` or `body` in the four files. The search is a sample of the words that name it.

The frame neither decides this nor leaves it to the build. G6 reads that `package.yml` creates the draft with an empty note, and the plan's row that reads the release again at each press guards against rewriting a *published* release's note. Neither row says what happens to a note a person put on the draft. The build could not settle it alone, because showing that note, or saying that one stands, needs a field H1 does not hold. The person who publishes is the reader who breaks: they lose their text and are told nothing.

```text
The choice the frame leaves open: what the press does with a note that already stands on the draft
on GitHub when the dialog opens. Ways the orchestrator or a framer could answer it:
- The drafts' read also reads each draft's body (GraphQL `description`, in the same one call), H1
  carries it, and where it is not empty the dialog opens with that body in the field, or offers it
  beside the composed note, so "Publish" sends what the person chose.
- H1 carries only whether a body stands, and the dialog says, above the field, that Publish
  replaces the note written on GitHub.
- The frame states that the composed note always replaces the draft's body, and the dialog and
  `docs/product.md` say so, so the person is told before the press.
Whichever is chosen, `docs/product.md` and `docs/product.ko.md` (the paragraph of "Publish…"),
`changelog.md`, and the cases of `apps/desktop/test/daemon-publish-draft.test.ts` and
`apps/desktop/test/view-publish-draft.test.ts` state it.
```

```aicd
verdict: fixed 9d2f72f60
answer: Built by the route of the newest row of `frame/plan.md` *Judgments of the run* (2026-12-20, round 1, finding 1), which is no correction row, so `frame/design.md` H1, *Scope* items 3 and 8 and the `to` of the dialog's paragraph and row in `## Rule changes` still state the old answer and dialog until the orchestrator writes them (named in the crafter's hand-back). In `a89ecc6fa`, the drafts' one call reads each release's `description` (`draft-releases.ts#DRAFTS_QUERY`), `ReleaseMark` gains `body`, the empty note where GitHub gives null or no string (`markOf`), H1's `releaseNoteComposed` carries the draft's own `body` from the press's own read (`daemon-publish-draft.ts:109`), `renderer/publish-draft.ts#takeNoteComposed` passes it into the dialog's state, and `view/publish-draft.ts#publishDraftWords` opens the field with `body` in place of the composed note where `body` is not white space alone, with one sentence above the field in place of the range's ("The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments."), and keeps the empty-body look as it was; `docs/product.md` and `docs/product.ko.md` (the paragraph of "Publish…"), `docs/design.md` and `docs/design.ko.md` (the dialog's row, whose sentence above the field gained this fourth case) and `changelog.md` say it; `e144ae5a3` dropped from the new case of the read an assertion on the query that the case of the read's other fields already holds, and kept the new row of `gaps.md` inside its table, and `9d2f72f60` put the sentence inline in `publishDraftWords`, as `rangeSays` holds its sentences, so the fix adds no module-level name the frame does not hold. Gaps of the frame filled, for the proofer of the next round: a note of white space alone counts as none, since GitHub's editor can leave line breaks in a cleared note; the read keeps `body` for every release it reads, not drafts alone, since the press reads it only for the draft it found and the read is held only for the press; the sentence's words are the build's. The fix replaces no mechanism: it adds a field to the read and a branch to the dialog's words. New cases, each shown red with `agentic red --from 1c1f30fc6` (`agentic red: red`): `draft-releases.test.ts` "gives the note each release holds on GitHub", `daemon-publish-draft.test.ts` "answers, beside the composed note, the note the draft holds", `view-publish-draft.test.ts` "opens the field with the note the draft holds on GitHub" and `publish-draft-view.test.ts` "opens the field with the note the draft holds on GitHub"; the white-space line of the view case is held by the mutant `read.body.trim() !== ""` to `read.body !== ""`. Mutation runs, none survived: `view/publish-draft.ts` 3 mutants red at `a89ecc6fa` (the trim, the sentence's branch, the note's branch) and 2 red at `9d2f72f60` (the inline sentence's branch and its words), under `view-publish-draft.test.ts`; `draft-releases.ts` 3 red (body read as empty, null read as "null", `description` out of the query) under `draft-releases.test.ts`. Seams broken, each red: `daemon-publish-draft.ts#composeReleaseNote`'s `body: release.body` to `body: ""` under `daemon-publish-draft.test.ts` (red, the case "answers, beside the composed note"), and `renderer/publish-draft.ts#takeNoteComposed`'s `body` to `body: ""` under `publish-draft-view.test.ts` (red, the case "opens the field with the note the draft holds on GitHub"). Runs, executed at `9d2f72f60`: `pnpm run typecheck` exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-publish-draft.test.ts test/draft-releases.test.ts test/release-latest.test.ts test/daemon-publish-draft.test.ts test/publish-draft-view.test.ts test/draft-releases-view.test.ts` in `apps/desktop`, `Test Files  6 passed (6)`; each test file that reads a changed path is the broad run's. On the real path, read-only: `gh api graphql` with the new query and `rateLimit { cost }` on `MichaelYcJo/owlery` answered cost 1 and `description` null for each of the thirteen drafts; a built-app probe with the person's `gh` on a scratch clone opened "Publish…" on `v0.11.0`, whose dialog said "The note holds the changelog fragments of 10 pull requests merged since v0.10.4." with the composed note and the box ticked, and "Cancel" closed it; `gh release view v0.11.0 --json isDraft` printed true before and after; the field opening with a note written on GitHub stays `unverified` in `gaps.md` *Not verified*, the owner's at Q1's run. The finding's search `git grep -n -w -e description -e body` over its four files now prints `draft-releases.ts:39`, `:40`, `:49`, `:76`, `:79`, `daemon-publish-draft.ts:109`, `protocol-publish-draft.ts:22`, `:31` and `view/publish-draft.ts:33`, `:116`, `:121`, each the read, the carrying or the use of the draft's note this fix adds. No screenshot run is owed: the screenshot run's stand-in `test/fixtures/sample-gh/gh` gives no `description`, so its draft reads the empty note and the dialog it captures draws as before. `case-candidates.mjs --new` pairs the titles of the view case and the built-app case; they hold two facts, the words of the dialog and their wiring from the daemon's read through the window's state.
location: `apps/desktop/src/renderer/publish-draft.ts:74-80`, `docs/product.md:82`, `docs/product.ko.md:82`, `docs/design.md:505`, `docs/design.ko.md:505`, `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/changelog.md`
```

## Confirmations

What matched: the change does what issue #1259 asks, apart from finding 1. A draft's row offers "Publish…" (`apps/desktop/src/renderer/drafts.ts:39-48`). The dialog asks for the note at its opening and enables "Publish" only once the note is read (`apps/desktop/src/renderer/view/publish-draft.ts:106-120`), so the person reads the note before the press. The daemon composes the note from the fragments of the release's range (`apps/desktop/src/daemon/release-note.ts`) and publishes only at H2 (`apps/desktop/src/daemon/daemon-publish-draft.ts:112-128`). The row goes at the read the press asks for (`apps/desktop/src/daemon/daemon-drafts.ts:153-157`). The notice of a published draft of the repository a signed app updates from is raised once per tag (`apps/desktop/src/renderer/view/notifications.ts:205-210`, `apps/desktop/src/renderer/renderer.ts:424-426`), for a publish from the window or on GitHub. Read, with the cases of `apps/desktop/test/daemon-publish-draft.test.ts`, `apps/desktop/test/publish-draft-view.test.ts`, `apps/desktop/test/daemon-drafts.test.ts` and `apps/desktop/test/draft-releases-view.test.ts`.

What matched: what worked before still works. The row's own button still opens the draft on GitHub through `rowButton` (`apps/desktop/src/renderer/drafts.ts:19-30`), and a failed tag's row gains nothing. `draftsOf` gives the same `drafts` as before (`apps/desktop/src/daemon/draft-releases.ts:90-107`). `runProcess` without `input` still closes the process's standard input (`apps/desktop/src/daemon/github.ts:160`). The window's first lists after `ready` raise no notice, since `ready` takes the repositories through `takeRepositories` and not `takeLists` (`apps/desktop/src/renderer/renderer.ts:328-333`). Read.

What matched: the note's commands give the release's fragments on this repository's real history. Run read-only on the release before this one, the range from `v0.11.0` to `v0.12.0` read with `--full-history` lists eight fragments, each added by a squash commit whose subject ends in `(#<number>)`, and `git describe` of `v0.12.0^` gives `v0.11.0` (row 1 of `## Probes`). This confirms that the range composes past the release's merge into `main`, as `release-note.ts` reads it. Executed.

What matched: the tests protect the change. The diff splits no module, and no behaviour a case held was removed, moved or narrowed. The one narrowed assertion, `apps/desktop/test/draft-releases.test.ts`'s case of the permissions that do not push, still holds `drafts: []` with `toMatchObject`. So the diff touches no seam of the seams row of `skills/verify/SKILL.md`. The phase records' breaks of the wiring each new unit takes were read as claims: the handlers' route, the wiring of `readNow`, the daemon's close, the input of `runProcess`, the window's routes, "Publish…" of both rows and the raise of the notice. Each break's replaced text is the wiring, and each ran the cases of the modules on both sides. Read.

What matched: phase 3 changes nothing the window draws, so the shots of phase 2 still show what `f351f1080` draws. Phase 3 changed `apps/desktop/src/renderer/renderer.ts` (the raise of a system notification through `notifier.raise`), `apps/desktop/src/renderer/view/notifications.ts` (a decision that draws nothing), and types in `apps/desktop/src/shared/protocol-github.ts` and `apps/desktop/src/shared/protocol-repository.ts`. No element, style or stand-in answer the screenshot run captures changed. The merge `f351f1080` touched only the repository settings dialog among the screenshot inputs (`index.html`, `repository-dialogs.ts`, `view/settings.ts`), and none of the views `drafts`, `release` or `publish-draft` this work item commits. So the round finds no screenshot run owed for phase 3 or for the merge. The `screenshots` entry of `Check inputs` still selects phase 3's paths, so `gaps.md` *Not done* leaves the last word to the orchestrator. Executed `git diff --stat bc225f937 f351f1080` over the screenshot inputs; read the phase-3 diff.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the file stays the pull request subject with its shared helper of the person's `gh`, and the work adds one member, `PublishDraftDoes`, to that helper's union of what it does.

One subject: `apps/desktop/src/daemon/github.ts` the file stays the runner of the person's `gh` and of the processes it starts, and the work adds the option `input` to `runProcess`, which is that runner's own concern.

One subject: `apps/desktop/src/renderer/index.html` the file stays the window's one page of markup and style, and the work adds the dialog's markup and rules beside every other dialog's, as `trail/phases/phase-2.md` chose from the `left to the build` row.

One subject: `apps/desktop/src/renderer/renderer.ts` the file stays the window's entry and its message routes, and the work adds only wiring there (the dialog's routes and the raise of the notice), with the notice's decision in `view/notifications.ts`, as G12 planned.

One subject: `apps/desktop/test/screenshots-views.ts` the file stays the screenshot run's table of views, and the work adds only the import and the spread of `screenshots-publish-draft.ts`, whose view stands in its own file.

Case candidate: `paired bodies` of `apps/desktop/test/release-note.test.ts:89`, `:93` and `:97` stand. Each composes a different tag of the one history and holds a different fact: the whole history where no earlier tag stands, an empty range, and a fragment that is no text.

Case candidate: `paired bodies` of `apps/desktop/test/view-publish-draft.test.ts:51` and `:56` stand. One holds the sentence that names the range's first tag, and the other the sentences where no earlier release tag stands.

Case candidate: `paired titles` of `apps/desktop/test/view-publish-draft.test.ts:37` and `:43` stand. A refused ask for the note offers no field and no "Publish", and a refused publish keeps the note and offers "Publish" again, which are two behaviours.

Case candidate: `paired titles` of `apps/desktop/test/draft-releases.test.ts:92` and `apps/desktop/test/tag-runs.test.ts:32` stand. They hold two different calls of `gh api graphql`, the drafts' query and the tags' query, of two modules.

Case candidate: `unreached export` of `GhCall` (`apps/desktop/test/github-stand-in.ts:28`) stands. The export stood at the base, and the work adds one member, `release edit`, which `answer` and `go` take.

Case candidate: `unreached export` of `GhAnswer` (`apps/desktop/test/github-stand-in.ts:31`) stands. The export stood at the base, and the work adds the field `wait`.

Case candidate: `unreached export` of `VIEWS` (`apps/desktop/test/screenshots.ts:12`) stands. The export stood at the base, and the work adds the view `publish-draft` to the list the run draws.

The chain check's run over this record printed two notices of a `to` that repeats another document, at `frame/design.md:135` and `frame/design.md:175`. Each was weighed and gives no finding. In each, the run shared with the other document is one clause that names what the dialog's sentence says or where the dialog opens from. `docs/product.md` states it as what the product does and `docs/design.md` as the component's form, so neither keeps a passage the other repeats.

`user-flow.md` is owed by `frame/design.md` *User flow* and is not in the tree. It is drawn once the rounds end (`agents/crafter.md`), so it is no finding of this round.

## Nits

| What differs | Location |
|---|---|
| Phase 3's *Verified by* cell names `OWLERY_BACKGROUND=1 pnpm run test:app` and the listing's files for the phase's paths. `trail/phases/phase-3.md` ran six test files and labels the rest as the broad run's. The label is honest, and the broad run covers both. | `frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at `f351f1080`: `unverified`. This round ran no case of the build. | `node scripts/gate.mjs` | the orchestrator, at its broad run |
| That `gh release edit <tag> --draft=false --latest --notes-file -` finds a real draft by its tag and publishes it with the note, and that the row then goes. | `frame/questions.md` Q1, `gaps.md` *Not verified* | a person: the owner, at Q1's run |
| That macOS shows the notice while Owlery's window is in front, and that `isLatest` and the count of `latest-mac.yml` read right in the read just after a real publish. | `apps/desktop/src/renderer/renderer.ts:424-426`, `apps/desktop/src/daemon/daemon-drafts.ts:104-108` | a person: the owner, at Q1's run |

## Probes

| Command | Result |
|---|---|
| `git -C <root> log --full-history --date-order --reverse --no-renames --format='%h %s' --name-status --diff-filter=AM refs/tags/v0.11.0..v0.12.0 -- ':(glob)agentory/threads/*/changelog.md'`, and `git -C <root> describe --tags --abbrev=0 --match 'v[0-9]*' 'v0.12.0^'` | Eight fragments, each `A` in a squash commit whose subject ends in `(#1624)` to `(#1646)`; the describe printed `v0.11.0`. Read-only; no tag or ref was written. |
| `git -C <root> grep -n -w -e description -e body -- apps/desktop/src/daemon/draft-releases.ts apps/desktop/src/daemon/daemon-publish-draft.ts apps/desktop/src/shared/protocol-publish-draft.ts apps/desktop/src/renderer/view/publish-draft.ts` | No line printed, exit 1: no read of a release's body in the press's path. A probe over these four files, not a proof. |
| `gh release edit --help` | Lists `-F, --notes-file file` "Read release notes from file (use "-" to read from standard input)" and the example "Update the release notes from the content of a file". |
