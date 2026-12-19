# Review round 4: 1797704554-a-person-publishes-a-draft-release-from-the-window

```aicd
target: 7f76e6f4f, fixes b6361979b..7f76e6f4f
```

This round verifies the range after round 3's target. The range holds four commits. `4cc0caf2b` is the fix of round 3's finding 1. `c62f28f3b` holds round 3's record with its close and the correction of round 3's two nits. `eeb9dcb04` adds `user-flow.md`, and `7f76e6f4f` adds the row of the pull request title's prefix to `frame/plan.md` *Judgments of the run*. The code the round reviews is the fix diff, which changes two comments and no other line of code. Carried from rounds 1 to 3 and not re-established: the coordinates of the press's subject (`apps/desktop/src/daemon/daemon-publish-draft.ts`), the drafts' read (`apps/desktop/src/daemon/draft-releases.ts`), the drafts' subject (`apps/desktop/src/daemon/daemon-drafts.ts`) and the dialog (`apps/desktop/src/renderer/publish-draft.ts` with its view), and the rows of round 3's `## Not judged` that the range does not touch. Every verdict below was reached at `7f76e6f4f`.

The chains of findings, counted as `apps/desktop/role-bundle/agents/orchestrator.md` *The rounds are converging where each round leaves less to do than the round before it* defines them: `round-2#1` names `round-1#1` by its `reopens:` and `recurs:` lines, and `round-2#3` names it by its `recurs:` line, so each of those chains is two findings long. `round-2#2` and `round-3#1` start no chain longer than themselves. This round opens no finding. So no open finding stands at a chain's third finding, and this round leaves nothing open: what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Findings

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `4cc0caf2b` applied round 3's text in both places the finding located. The protocol's comment (`apps/desktop/src/shared/protocol.ts:196`) now says that `releaseNoteComposed` holds the note the draft holds on GitHub, read by the tag, that `publishDraftRelease` carries it back and has the daemon read the releases and that note again, and that a `publishDraftRelease` is refused where the note GitHub holds is no longer the one it carries. The dialog's head comment (`apps/desktop/src/renderer/publish-draft.ts:8-10`) says that "Publish" sends the note the draft held on GitHub when the dialog opened, which the daemon refuses where GitHub holds another now. Each sentence agrees with the code: the press reads the release of the tag again (`apps/desktop/src/daemon/daemon-publish-draft.ts:121`) and refuses where `read.body !== body` (`:123`), the window sends the `body` H1 answered (`apps/desktop/src/renderer/publish-draft.ts:119`), and H2 holds `body` (`apps/desktop/src/shared/protocol-publish-draft.ts:46`). The class: the round re-ran round 3's two searches and searched the refusal's own words. They print the daemon's handler table, the press's head comment and `readRelease`'s docstring, which already stated the press of round 2's fix, and the refusal's one statement in `docs/product.md:82`. These searches are a sample, since a statement in other words escapes them. The fix replaced no mechanism, closes no race and the finding holds no `recurs:` line, so the close owes none of the other lists of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*. Read and executed.

What matched: the change still does what issue #1259 asks. The fix diff changes comment lines alone (row 1 of `## Probes`), so the path of "Publish…" that round 3 read, from the note composed from the release's changelog fragments to the publish through the person's `gh` and the row's leaving, is the same code at `7f76e6f4f`. Read and executed.

What matched: what worked before still works. No line of code, no case and no shipped text outside the two comments changed in the range (row 1 of `## Probes`). Executed.

What matched: the fix diff touches no seam that `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names, since it changes comments alone, so it owes no break and no new case. Read.

What matched: `user-flow.md` was read against the tree, node by node. The inbox's group "Draft releases" (`apps/desktop/src/renderer/view/drafts.ts:14`) and the row's "Publish…" after its button (`apps/desktop/src/renderer/drafts.ts`). The closed release's row of "Open a release", whose "Publish…" closes that dialog and then opens this one (`apps/desktop/src/renderer/release-dialog.ts`), beside "Open the draft" (`apps/desktop/src/renderer/view/release.ts:18`). The heading, "Reading the release…" and the refusal of H1 with no field, no box and no "Publish" (`apps/desktop/src/renderer/view/publish-draft.ts:19`, `:114-116`). The refusals of `readRelease` (`apps/desktop/src/daemon/daemon-publish-draft.ts:176-191`) and of the tag's fetch (`:219-224`). The four sentences above the field (`apps/desktop/src/renderer/view/publish-draft.ts:82-94`, `:117-125`). The box and its prerelease sentence under it (`apps/desktop/src/renderer/index.html:1881-1882`). "Publish" off while H2 is under way, and a refusal kept with the note (`apps/desktop/src/renderer/publish-draft.ts:97-121`). The changed note's refusal (`apps/desktop/src/daemon/daemon-publish-draft.ts:123`). The read at once after a publish (`:134`). The notice's three sentences and its title (`apps/desktop/src/renderer/view/notifications.ts`, `apps/desktop/src/daemon/release-offer.ts:28-32`). One outcome differs, and it is a row of `## Nits`. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range does not touch it, and the work's one added line there is the union member `PublishDraftDoes` of the shared helper of the person's `gh`.

One subject: `apps/desktop/src/daemon/github.ts` the range does not touch it, and the work's change there is the option `input` of `runProcess`, the process runner's own concern.

One subject: `apps/desktop/src/renderer/index.html` the range does not touch it, and the work adds the dialog's markup and rules beside every other dialog's on the window's one page.

One subject: `apps/desktop/src/renderer/renderer.ts` the range does not touch it, and the work adds only wiring there: the dialog's routes and the raise of the notice.

One subject: `apps/desktop/test/screenshots-views.ts` the range does not touch it, and the work adds only the import and the spread of `screenshots-publish-draft.ts`.

Case candidate: `paired bodies` of `apps/desktop/test/release-note.test.ts:89`, `:93` and `:97` stand. Each composes a different tag of one history and holds a different fact: the whole history where no earlier tag stands, an empty range, and a fragment that is no text.

Case candidate: `paired bodies` of `apps/desktop/test/view-publish-draft.test.ts:67` and `:72` stand. One holds the sentence that names the range's first tag, the other the sentences where no earlier release tag stands.

Case candidate: `paired titles` of `apps/desktop/test/view-publish-draft.test.ts:53` and `:59` stand. A refused ask for the note offers no field and no "Publish", and a refused publish keeps the note and offers "Publish" again.

Case candidate: `paired titles` of `apps/desktop/test/draft-releases.test.ts:99` and `apps/desktop/test/tag-runs.test.ts:32` stand. They hold two different calls of `gh api graphql` in two modules: the drafts' query and the tags' query.

Case candidate: `unreached export` of `GhCall` (`apps/desktop/test/github-stand-in.ts:28`) stands. The export stood at the base, and the work adds one member, `release edit`.

Case candidate: `unreached export` of `GhAnswer` (`apps/desktop/test/github-stand-in.ts:31`) stands. The export stood at the base, and the work adds the field `wait`.

Case candidate: `unreached export` of `VIEWS` (`apps/desktop/test/screenshots.ts:12`) stands. The export stood at the base, and the work adds the view `publish-draft`.

Round 3's two nits are corrected in place by `c62f28f3b`: *Scope* item 5 holds one comma (`frame/design.md:56`), and the judgment row says that the presses of H1 and H2 read the note (`frame/plan.md:84`). The prefix row `feat:` (`frame/plan.md:86`) agrees with the issue's title and with the work, which adds a press Owlery did not offer.

The chain check's run over this record printed the two notices rounds 2 and 3 weighed. At `frame/design.md:135` it printed "this `to` repeats a passage of `docs/design.md`: 2 of its runs of 15 words stand there, one of them "tag the note's range starts after and how many pull requests' fragments the note holds,"". At `frame/design.md:175` it printed "this `to` repeats a passage of `docs/product.md`: 2 of its runs of 15 words stand there, one of them "a closed release's row in the dialog "open a release" whose build waits as a"". Neither gives a finding. Each shared run is one clause: what the dialog's sentence names, or where the dialog opens from. Neither names a test pin, and the range changes neither line. The run refused nothing in this record. Its other two lines name the gate record and `inspection.md`, which come after the rounds.

## Nits

| What differs | Location |
|---|---|
| The drawing sends "the daemon closed before GitHub answered" to the node where the refusal stands above the buttons, the note stays in the field, and "Publish" is offered again. At `7f76e6f4f` the daemon's close aborts the press (`apps/desktop/src/daemon/daemon.ts:388`) and then terminates every client (`:397`) before the press can send "The daemon closed before GitHub answered the publish." (`apps/desktop/src/daemon/daemon-publish-draft.ts:127`). So no window receives that refusal. The window's socket closes, the status line says "Reconnecting to the daemon…", and the page reloads (`apps/desktop/src/renderer/renderer.ts:845-849`), which closes the dialog and drops the note. The inspector holds `user-flow.md` to HEAD by step 4 of `agents/inspector.md`, so this edge is corrected before its spawn: to a node where the window reconnects and the dialog is gone, and the next read of the drafts shows whether GitHub published the release. | `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/user-flow.md:92` |
| *Scope*'s first "Out" bullet still reads "The release dialog's closed release offers no publish." The first row of *Judgments of the run* took that surface into the work, phase 2 built it (`apps/desktop/src/renderer/release-dialog.ts`), and `changelog.md` says "'Open a release' offers it too". No correction row names this bullet. | `agentory/threads/1797704554-a-person-publishes-a-draft-release-from-the-window/frame/design.md:67` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at `7f76e6f4f`: `unverified`. This round ran no case of the build. | `node scripts/gate.mjs` | the orchestrator, at its broad run |
| That `gh release edit <tag> --draft=false --latest --notes-file -` publishes a real draft found by its tag with the note, that the row then goes, that the field opens with a note written on GitHub, and that "Publish" refuses where that note changed. Carried from round 3; the range changes none of it. | `frame/questions.md` Q1, `gaps.md` *Not verified* | a person: the owner, at Q1's run |
| Which release `release(tagName:)` gives where GitHub holds two drafts of one tag, and whether it finds a draft for a person whose permission is `WRITE` or `MAINTAIN`. Carried from round 3. | `apps/desktop/src/daemon/draft-releases.ts:139-142`, `apps/desktop/src/daemon/daemon-publish-draft.ts:176-190` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git -C <root> diff b6361979b..7f76e6f4f -- apps`, its added and removed lines filtered to those that are not `//` comments | No line printed: the range changes comment lines alone in `apps/`. |
| `git -C <root> grep -n -F "publishDraftRelease" -- apps/desktop/src` | Prints `daemon/daemon-handlers.ts:85` and `:171`, `daemon/daemon-publish-draft.ts:5`, `:117` and `:118`, `renderer/publish-draft.ts:9` and `:119`, `shared/protocol-publish-draft.ts:41`, and `shared/protocol.ts:196`. |
| `git -C <root> grep -n -F "is no draft" -- apps docs ':!apps/desktop/test'` | Prints the refusal list at `shared/protocol.ts:196`, `daemon/daemon-publish-draft.ts:14` and `:174`, and uses of the words unrelated to the press. |
| `git -C <root> grep -n -F "changed since the dialog opened" -- apps docs` | Prints the refusal at `daemon/daemon-publish-draft.ts:123`, its cases at `apps/desktop/test/daemon-publish-draft.test.ts:225` and `:231` and `apps/desktop/test/publish-draft-view.test.ts:182`, and `docs/product.md:82`. |
| `git -C <root> grep -n "The daemon closed before GitHub" -- apps/desktop/test` | No line printed: no case holds the refusal at the daemon's close as a window would read it. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` | Names the five files of the `One subject:` lines, each grown by the work and none by the range. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` | Prints the seven lines the `Case candidate:` lines answer. |
