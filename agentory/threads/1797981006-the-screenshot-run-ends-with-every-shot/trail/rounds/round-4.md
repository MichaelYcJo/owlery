# Review round 4: 1797981006-the-screenshot-run-ends-with-every-shot

```aicd
target: bf3d49e77, fixes 6edf5c934..bf3d49e77
```

## Findings

### 1. The rule on the refresh still says something false of the views whose dialogs have the daemon read git for them

```aicd
severity: should
kind: acted-on record
location: `docs/design.md:696`, `docs/design.ko.md:696`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/frame/design.md:19`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/frame/design.md:91`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/frame/design.md:96`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/changelog.md:8`
evidence: read `apps/desktop/test/screenshots-publish-draft.ts:56`, `apps/desktop/test/screenshots-publish-draft.ts:59`, `apps/desktop/test/screenshots-release.ts:100`, `apps/desktop/test/screenshots-release.ts:178`, `apps/desktop/src/daemon/daemon-publish-draft.ts:107`, `apps/desktop/src/daemon/release-note.ts:101`, `apps/desktop/src/renderer/release-dialog.ts:420`, `apps/desktop/src/daemon/daemon-releases.ts:549`
```

Why it matters: the new words answer the way back of `records`, which waits for nothing, and leave out the dialogs that have the daemon read git for them. `publish-draft` makes two tags and waits for the note the daemon composes from them. `release` adds a remote, pushes, and waits for the plan that names that remote. Both change git and wait for the daemon to read the change, neither presses the refresh, and the refresh would change nothing they show, so they are not the exception. The inspection withheld on this kind of difference, and named `apps/desktop/test/screenshots-release.ts#opened`. A person who adds such a view would press a refresh it does not need.

What sets the pressing views apart is where the change shows: in the lists the daemon sends after its look at git. A dialog's own request has the daemon read git at once. With that said, the rule holds of every view of the run, as `## Confirmations` lists them.

```text
docs/design.md, and its `to:` text in frame/design.md:
A view that changes git and waits for the change in the lists the daemon sends presses the refresh button and waits for its answer, and does not wait for the daemon's next look at git, except where the refresh would change what the view shows.

docs/design.ko.md, and its `to:` text in frame/design.md:
git을 바꾸고 그 바뀜이 데몬이 보내는 목록에 나오기를 기다리는 화면은 새로 고침 단추를 누르고 그 답을 기다리며, 데몬이 다음에 git을 볼 때를 기다리지 않습니다.

frame/design.md, Scope item 5, its opening:
**A view that changes git and waits for the change in the lists the daemon sends presses the refresh a person presses** (S9)

changelog.md:
- **A view that changes git and waits for the change in the lists the daemon sends presses the refresh button** and waits for its answer, in place of the daemon's next look at git.
```

```aicd
verdict: fixed 8cee6d573
answer: the six places say the wording the finding gives, in both languages.
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/test/screenshot-command.test.ts:304` reads the limit of 6, 18 and 188 shots, which the case writes itself, so the count of the run's views stands in it no more. That each case draws its own shots is still held by the case's first lines.

What matched: the views against the rule, read in each file of the run that calls git.

- They change git, wait for the lists and press the refresh: `records`, `check-move`, `merge-hotfix`, `adoptions`, `adoptions-plan`, `adoptions-listed`, `adoptions-search`, `adoptions-counted`, `adoptions-mark`, `settle`, `carry`, `merge-check`, `way-back` and `came-back-sheet`, with the ways back of `check-move`, `merge-lapsed`, `merge-hotfix`, `merge-check`, `adoptions-mark`, `settle`, `carry`, `way-back` and `came-back-sheet`.
- `merge-lapsed` is the exception on its way to the front, and the only view that waits for the daemon's next look. The changelog's sentence on it is true.
- They change git and wait for nothing of it: the ways back of `records`, `adoptions-listed`, `adoptions-counted`, `publish-draft`, `staged` and of the release's views.
- The daemon reads the change at the view's own request, or in answer to the view's own act: `publish-draft`, the views of a release and `records-earlier`. The first two are finding 1's.

What matched: the copies. Each `to:` text of *Rule changes* is its paragraph of `docs/design.md` and `docs/design.ko.md`, byte for byte, and the Korean says what the English says. The changelog states the same rule and names `merge-lapsed` where the documents name the kind of the exception.

What matched: *Scope* item 5 with `carry`, which presses on its way to the front and back. The merge of the settle resolved nothing by hand.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how each view is brought to the front, waited for and closed, and nothing after round 3 changed it. The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the four judged before.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/test/screenshots-views.ts`: 950 lines, past the guide of 800, and 930 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Four lines: `drawn.title`, `ViewPage`, `DrawingCase` and `SHOT_MS` |
