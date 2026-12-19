# Review round 3: 1797704554-a-person-publishes-a-draft-release-from-the-window

```aicd
target: b6361979b, fixes a85659e70..b6361979b
```

This round verifies the fix pass of round 2, `dccf2b0ae`..`0724c8f8e`, and the orchestrator's frame commit `b6361979b`. The code it reviews is the fix diff and the code that diff calls. Carried from rounds 1 and 2, not re-established: the coordinates of the press's subject (`apps/desktop/src/daemon/daemon-publish-draft.ts`), the drafts' read (`apps/desktop/src/daemon/draft-releases.ts`) and the drafts' subject (`apps/desktop/src/daemon/daemon-drafts.ts`), and the rows of round 2's `## Not judged` that no fix touched. Every verdict below was reached at `b6361979b`.

The chains of findings, counted as `apps/desktop/role-bundle/agents/orchestrator.md` *The rounds are converging where each round leaves less to do than the round before it* defines them: `round-2#1` names `round-1#1` by its `reopens:` and `recurs:` lines, and `round-2#3` names it by its `recurs:` line, so each of those chains is two findings long. `round-2#2` carries a `regression:` line alone, so it starts no chain longer than itself. This round's one finding carries no `reopens:`, `regression:` or `recurs:` line, since the comment it names stands in no function and no fix commit changed it. So no open finding of this round stands at a chain's third finding.

## Findings

### 1. The protocol's comment still lists the refusals of a publish without the refusal of a note changed on GitHub

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol.ts:196`, `apps/desktop/src/renderer/publish-draft.ts:8-9`
evidence: executed `git grep -n -F "publishDraftRelease" -- apps/desktop/src` and `git grep -n -F "is no draft" -- apps docs ':!apps/desktop/test'`; read `apps/desktop/src/daemon/daemon-publish-draft.ts:118-123`, `apps/desktop/src/shared/protocol-publish-draft.ts:39-48`
```

Why it matters: the fix of round 2's finding 1 added a refusal to the publish (`daemon-publish-draft.ts:123`). Where the note GitHub holds now is not the `body` the dialog sends back, the press publishes nothing and answers "The note of the release <tag> on GitHub changed since the dialog opened, so Owlery publishes nothing: open the dialog again to read it." It also added `body` to what the window sends (`protocol-publish-draft.ts:46`). The comment of the protocol's union, which lists the press's messages, was not changed with it. At `protocol.ts:196` it still says that each of the two presses "is refused with an `error` holding its sentence, nothing composed and nothing published, where the daemon keeps no repository of that id, `gh` stands nowhere, the read of the releases fails, the person's permission does not push, GitHub holds no release of the tag, or the release of the tag is no draft". That list reads as whole, and it now lacks the refusal of a changed note. The same comment says the daemon answers "a `releaseNoteComposed` holding the note composed from the release's changelog fragments", and leaves out the note the draft holds on GitHub, which the window must send back. The head comment of the window's dialog says "A press of "Publish" sends the field's text and the box (`publishDraftRelease`)" (`renderer/publish-draft.ts:8-9`), and leaves out that note too.

An agent that next changes the protocol or the press reads these comments as the summary of what the messages carry and when they are refused. It would write a client or a refusal from a list that the code no longer follows. Contract rule 19 asks the change that amends a fact to rewrite every other sentence that states it, and the fix covered the head comment of `daemon-publish-draft.ts` and the docstrings of `protocol-publish-draft.ts` but not these two. The first command above prints `protocol.ts:196`, `renderer/publish-draft.ts:9` and `:118`, the daemon's handler table and the press's subject, and lists every place in `apps/desktop/src` that names the message. The second prints the refusal list at `protocol.ts:196` and at the press's head comment and `readRelease` docstring, both of which the fix rewrote. These are searches of two words, so they are a sample: a statement in other words elsewhere escapes them.

```ts
// apps/desktop/src/shared/protocol.ts:196, the sentences from "answer with a `releaseNoteComposed`" to the refusal list, in place
// ... and answer with a `releaseNoteComposed` holding the note composed from the release's changelog fragments (`daemon/release-note.ts`) and the note the draft holds on GitHub, read by the tag. A `publishDraftRelease` carries that note back; it has the daemon read the releases and that note again and publish the draft with `gh release edit <tag> --draft=false` and `--latest` or `--latest=false`, the note on its standard input, and answer with a `draftReleasePublished`, then read the repository's drafts at once. Each is refused with an `error` holding its sentence, nothing composed and nothing published, where the daemon keeps no repository of that id, `gh` stands nowhere, the read of the releases fails, the person's permission does not push, GitHub holds no release of the tag, or the release of the tag is no draft; a `publishDraftRelease` is refused too where the note GitHub holds of the release is no longer the one it carries; a refusal of GitHub's publish holds the first line `gh` printed. ...

// apps/desktop/src/renderer/publish-draft.ts:8-9, in place
// empty. A press of "Publish" sends the field's text, the box and the note
// the draft held on GitHub when the dialog opened (`publishDraftRelease`),
// which the daemon refuses where GitHub holds another note now. The daemon's `draftReleasePublished`
```

```aicd
verdict: fixed 4cc0caf2b
answer: The round's paste-ready text applied in place, comments alone: `apps/desktop/src/shared/protocol.ts:196` now says that `releaseNoteComposed` holds the note the draft holds on GitHub read by the tag, that `publishDraftRelease` carries it back and has the daemon read the releases and that note again, and that a `publishDraftRelease` is refused too where the note GitHub holds is no longer the one it carries; `apps/desktop/src/renderer/publish-draft.ts:8-10` now says that "Publish" sends the note the draft held on GitHub when the dialog opened, which the daemon refuses where GitHub holds another now. The class, by the round's two searches run again at `4cc0caf2b` (`git grep -n -F "publishDraftRelease" -- apps/desktop/src` and `git grep -n "is no draft" -- apps/desktop/src docs`): each other statement they print, the daemon's handler table, the press's head comment and `readRelease`'s docstring, already states the round-2 press; a search of two words is a sample, and a statement in other words stands outside it. No case pins a comment, so no new case. Runs, executed at `4cc0caf2b`: `pnpm run typecheck` exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-publish-draft.test.ts test/publish-draft-view.test.ts` in `apps/desktop`, `Test Files  2 passed (2)`; the other test files that import `protocol.ts` read its types alone, which the typecheck covers, and are the broad run's.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the press of "Publish" no longer replaces a note written on GitHub after the dialog opened. H2 carries `body` (`apps/desktop/src/shared/protocol-publish-draft.ts:46`). The window sends the `body` H1 answered (`apps/desktop/src/renderer/publish-draft.ts:113-118`). The daemon reads the release of the tag again and refuses before any `gh release edit` where `read.body !== body` (`apps/desktop/src/daemon/daemon-publish-draft.ts:120-123`). The comparison is of the exact string from the same read on both sides, so a note GitHub gives as null reads as "" at H1 and at H2 alike. The fix replaced the mechanism that took the note from the drafts' nodes with a lookup by tag, `release(tagName: $tag) { description }`. The replaced code read the note of every release among the newest 100, drafts among them. A probe ran the new lookup read-only on this repository for the drafts `v0.11.0`, `v0.12.0` and `v0.5.0` and for a tag no release holds: it found each draft with `isDraft: true` and its note as null, and gave null for the missing tag (rows 1 and 2 of `## Probes`). So the new lookup handles each kind of release the replaced code did. Each path of the note into and out of the unit is held by a case. H1's read and answer are held by `apps/desktop/test/daemon-publish-draft.test.ts` "answers, beside the composed note, the note the draft holds on GitHub as the press's own read of the release of its tag gives it". H2's read and refusal, with a publish once the `body` matches, are held by the case "publishes nothing, and says the note on GitHub changed since the dialog opened". The window's round trip of `body` and its refusal in the dialog are held by `apps/desktop/test/publish-draft-view.test.ts:164`. The close names a span it leaves open: a line written on GitHub between H2's read and its `gh release edit`. The correction row `frame/plan.md:85` accepts that span, and no option of `gh release edit` conditions the edit on the note. The fix's `seen red` and mutation claims were read as claims. Read and executed.

```aicd
confirms: round-2#2
```
What holds: the timed read of the drafts reads no release's note again. `DRAFTS_QUERY` holds no `description` (`apps/desktop/src/daemon/draft-releases.ts:43`). The drafts' subject calls `readDrafts` with no tag (`apps/desktop/src/daemon/daemon-drafts.ts:247`). The one call with a tag is the press's `readRelease` (`apps/desktop/src/daemon/daemon-publish-draft.ts:181`). Round 2's executed evidence was run again: the timed query as `DRAFTS_QUERY` states it at the target answered 6,879 bytes, the size before round 1's fix, and the press's query for `v0.12.0` answered 6,910 bytes (rows 3 and 4 of `## Probes`). `ReleaseMark` and `markOf` hold no note, and the docstrings and the head comment say so. The case "reads no release's note in the timed read, and, given the press's tag, runs one call of the same query ..." (`apps/desktop/test/draft-releases.test.ts:113`) pins both queries' text. Read and executed.

```aicd
confirms: round-2#3
```
What holds: where Owlery composed no note and the draft holds one written on GitHub, the sentence says that the field opens with that note and why none was composed, and it claims no composed note (`apps/desktop/src/renderer/view/publish-draft.ts:117-124`). Each of the three causes round 2 listed reaches it. A missing tag, a failed fetch and a failed read of git each give `unread` (`apps/desktop/src/daemon/daemon-publish-draft.ts:219-223`, `apps/desktop/src/daemon/release-note.ts:135`). A range that adds no fragment gives the sentence of the range's first tag, or of the whole history where no earlier tag stands. Where every fragment is no text, `fragments` is 0 and `unread` names them, which `rangeSays` gives alone in the same case (`publish-draft.ts:84`). `docs/design.md:505`, `docs/product.md:82` and their Korean editions say it. The case at `apps/desktop/test/view-publish-draft.test.ts:37` holds the three sentences. Read.

What matched: the change still does what issue #1259 asks. The press of "Publish…" composes the note from the release's changelog fragments, the person reads and edits it, and "Publish" publishes the draft through the person's `gh`. The fix diff changes that path only where the draft holds a note written on GitHub, or where that note changed. A draft with no note on GitHub answers `body: ""` at H1, the window sends it back, and H2 publishes as before (`apps/desktop/src/daemon/daemon-publish-draft.ts:118-133`). Read.

What matched: what worked before still works. The timed read's query is the base's, byte for byte, as row 3 of `## Probes` shows. A window of an earlier build sends no `publishDraftRelease`, since the message is new in this work. A message that lacks `body` is refused as a changed note and publishes nothing, so the comparison fails closed. Read and executed.

What matched: the tests protect the fix, and the seams the fix diff touches are broken by the build's own claims. There are three such seams. The first is the window's send of H2 with `body` into the daemon's comparison. The fix pass broke it with `body: ""` in `publish`, which failed `publish-draft-view.test.ts`. The second is `readRelease`'s call of `readDrafts` with the tag, broken by dropping the tag, which failed under `daemon-publish-draft.test.ts`. The third is H1's `body: read.body` into the window's state, broken with `""`. In each break the replaced text is the seam, and the test file named runs the modules on both sides of it. So the round reads them as claims and runs none again. Read.

What matched: no new screenshot is owed. The view `publish-draft` draws the screenshot stand-in's draft. The press's own read takes the drafts' answer there, which holds no `release` (`apps/desktop/test/fixtures/sample-gh/gh:179`), so `body` is "" and the dialog draws the range's sentence and the composed note as before. The fix pass's second screenshot run passed with no changed shot, and its first run failed in the view `records-earlier`, which the fix diff does not reach. Read.

The span between H2's read and `gh release edit`, which the correction row `frame/plan.md:85` accepts, leaves the sentence "so a press never replaces a note written on GitHub unseen" (`docs/product.md:82`, `changelog.md:5`) true of every note written before the press's own read. It is false only for a line written during that one call of GitHub's API, and no option of the call can close that span. This round therefore weighs the sentence as no finding.

Each new case was read against its group, and each stands. In `draft-releases.test.ts`, "gives the note GitHub holds of the release the press's read names by its tag ..." holds the parse of `repository.release` in four forms: a string, null, absent, and a permission that does not push. The case before it holds the marks with no note. "reads no release's note in the timed read, and, given the press's tag, runs one call ..." holds the press's arguments and query, and the case of the one call at `:99` holds only the timed read's. In `daemon-publish-draft.test.ts`, "publishes nothing, and says the note on GitHub changed ..." holds the refusal and the publish once the note matches, which no other case reaches. In `view-publish-draft.test.ts`, the case at `:37` holds the sentence where `fragments` is 0, and the case at `:31` holds only the sentence where fragments were composed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the fix diff does not touch it, and the work's one added line there is the union member `PublishDraftDoes` of the shared helper of the person's `gh`.

One subject: `apps/desktop/src/daemon/github.ts` the fix diff does not touch it, and the work's change there is the option `input` of `runProcess`, the runner's own concern.

One subject: `apps/desktop/src/renderer/index.html` the fix diff does not touch it, and the work adds the dialog's markup and rules beside every other dialog's on the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` the fix diff does not touch it, and the work adds only wiring there, the dialog's routes and the raise of the notice.

One subject: `apps/desktop/test/screenshots-views.ts` the fix diff does not touch it, and the work adds only the import and the spread of `screenshots-publish-draft.ts`.

Case candidate: `paired bodies` of `apps/desktop/test/release-note.test.ts:89`, `:93` and `:97` stand. Each composes a different tag of the one history and holds a different fact: the whole history where no earlier tag stands, an empty range, and a fragment that is no text.

Case candidate: `paired bodies` of `apps/desktop/test/view-publish-draft.test.ts:67` and `:72` stand. One holds the sentence that names the range's first tag, the other the sentences where no earlier release tag stands.

Case candidate: `paired titles` of `apps/desktop/test/view-publish-draft.test.ts:53` and `:59` stand. A refused ask for the note offers no field and no "Publish", and a refused publish keeps the note and offers "Publish" again.

Case candidate: `paired titles` of `apps/desktop/test/draft-releases.test.ts:99` and `apps/desktop/test/tag-runs.test.ts:32` stand. They hold two different calls of `gh api graphql`, the drafts' query and the tags' query, of two modules.

Case candidate: `unreached export` of `GhCall` (`apps/desktop/test/github-stand-in.ts:28`) stands. The export stood at the base, and the work adds one member, `release edit`.

Case candidate: `unreached export` of `GhAnswer` (`apps/desktop/test/github-stand-in.ts:31`) stands. The export stood at the base, and the work adds the field `wait`.

Case candidate: `unreached export` of `VIEWS` (`apps/desktop/test/screenshots.ts:12`) stands. The export stood at the base, and the work adds the view `publish-draft`.

The chain check's run over this record printed the two notices round 2 weighed. At `frame/design.md:135` it printed "this `to` repeats a passage of `docs/design.md`: 2 of its runs of 15 words stand there, one of them "tag the note's range starts after and how many pull requests' fragments the note holds,"". At `frame/design.md:175` it printed "this `to` repeats a passage of `docs/product.md`: 2 of its runs of 15 words stand there, one of them "a closed release's row in the dialog "open a release" whose build waits as a"". Neither gives a finding. Each shared run is one clause, what the dialog's sentence names or where the dialog opens from. `docs/product.md` states it as what the product does, and `docs/design.md` as the component's form. Neither names a test pin, and the frame commit `b6361979b` added to neither run. The check also refused this round's finding as open, and it stays open for the fix pass.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 reads "refuses where that note is not H2's `body`,, and publishes", with a doubled comma. | `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/design.md:56` |
| The judgment row of round 2's findings says "(2) ... only H1's press reads the one release's note by its tag". H2's press reads it too, as the same row's (1) and the correction row below it state. | `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/plan.md:84` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at `b6361979b`: `unverified`. This round ran no case of the build. | `node scripts/gate.mjs` | the orchestrator, at its broad run |
| That `gh release edit <tag> --draft=false --latest --notes-file -` publishes a real draft found by its tag with the note, and that the row then goes. Carried from round 1. | `frame/questions.md` Q1, `gaps.md` *Not verified* | a person: the owner, at Q1's run |
| That the field opens with a note written on the draft on GitHub, and that "Publish" refuses where that note changed after the dialog opened, on the real path. No draft of the repository holds a note, and this round edits no release. | `gaps.md` *Not verified*, its fourth and fifth rows | a person: the owner, at Q1's run |
| Which release `release(tagName:)` gives where GitHub holds two drafts of one tag, and whether it finds a draft for a person whose permission is `WRITE` or `MAINTAIN`. The probe ran as `ADMIN` on a repository whose drafts each hold their own tag. Making a second draft would edit the repository's releases. The press names its release by the tag throughout, at H1, H2 and `gh release edit`, so a second draft of one tag is a question for the whole press and not for this fix alone. | `apps/desktop/src/daemon/draft-releases.ts:139-142`, `apps/desktop/src/daemon/daemon-publish-draft.ts:176-190` | the orchestrator |
| That macOS shows the notice while Owlery's window is in front, and that `isLatest` and the count of `latest-mac.yml` read right just after a real publish. Carried from round 1. | `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/daemon/daemon-drafts.ts:104-108` | a person: the owner, at Q1's run |

## Probes

| Command | Result |
|---|---|
| `gh api graphql -F owner='{owner}' -F name='{repo}' -f tag=<tag> -f query='query($owner: String!, $name: String!, $tag: String!) { repository(owner: $owner, name: $name) { release(tagName: $tag) { tagName isDraft description id databaseId } } }'` in `<root>`, for `v0.11.0`, `v0.12.0` and `v0.5.0` | Exit 0 each. Each gave the draft of its tag with `isDraft: true` and `description: null`. Read-only. |
| The press's query as `readDrafts` builds it for a tag, run the same way for `v0.12.0` and for `v9.9.9`, output under `<scratch>`, the round's scratch directory | Exit 0, 6,910 bytes for `v0.12.0`, its `release` `{"description": null}`, permission `ADMIN`, 28 releases. For `v9.9.9`, `release` is null. Read-only. |
| The timed query as `DRAFTS_QUERY` states it at `b6361979b`, with `RELEASES_READ` 100, run the same way; `node -e` compared the typed query with the file's text | Exit 0, 6,879 bytes; the comparison printed `true`. Read-only. |
| `gh api graphql` listing the newest 100 releases' `tagName`, `isDraft`, `url`, `tag { name }`, and `git ls-remote --tags origin` | 28 releases, no tag held by two; each of the 13 drafts' tags stands on `origin`. Read-only. |
| `git -C <root> grep -n -F "publishDraftRelease" -- apps/desktop/src` | Prints `renderer/publish-draft.ts:9` and `:118`, `shared/protocol-publish-draft.ts:41`, `shared/protocol.ts:196`, `daemon/daemon-handlers.ts:85` and `:171`, and `daemon/daemon-publish-draft.ts:5`, `:117` and `:118`. |
| `git -C <root> grep -n -F "is no draft" -- apps docs ':!apps/desktop/test'` | Prints the refusal list at `shared/protocol.ts:196`, `daemon/daemon-publish-draft.ts:14` and `:174`, and uses of the words unrelated to the press. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` | Names the five files of the `One subject:` lines, each grown by the work and none by the fix diff. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` | Prints the seven lines the `Case candidate:` lines answer. |
