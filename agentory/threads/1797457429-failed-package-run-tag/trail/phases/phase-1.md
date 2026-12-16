# Phase 1: 1797457429-failed-package-run-tag

## What this phase found

### The frame holds

The frame was judged against the tree at `a319b3745` before the build, and it holds. Each path of `frame/plan.md` *Technical context* stands, and G11, G12, G13 and G15 read as the frame states them. `frame/plan.md` *Judgments of the run* holds no correction row.

### Where the release tags come from, and the spelling of the call (`frame/plan.md` *Alternatives considered* row 7, for phase 2's builder)

The build took the release tags of F1 from the tags' call's own query, and not from the drafts' read of the same turn. The tags' call asks for the tags of the newest 100 releases beside the tags, so one answer of GitHub holds both. Three grounds decided it. A release made between the two calls cannot leave a tag judged against a list older than its suites. The drafts' read keeps drafts alone (`src/daemon/draft-releases.ts#draftsOf`), so it holds no published release's tag to judge against. A failed read of the drafts would otherwise leave the tags judged against the drafts that an older read gave. The choice was judged against `frame/design.md` H2 and F1.

The call is `gh` with these arguments, in this order, run in the repository's main checkout (`src/daemon/tag-runs.ts#TAGS_ARGS`):

```
api graphql -F owner={owner} -F name={repo} -f query=<TAGS_QUERY>
```

`<TAGS_QUERY>` is one line, with no newline, as `src/daemon/tag-runs.ts#TAGS_QUERY` writes it at the values 100, 10 and 100 of `RELEASES_READ`, `TAGS_READ` and `SUITES_READ`:

```
query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { releases(first: 100, orderBy: {field: CREATED_AT, direction: DESC}) { nodes { tagName } } refs(refPrefix: "refs/tags/", first: 10, orderBy: {field: TAG_COMMIT_DATE, direction: DESC}) { nodes { name target { ...suites ... on Tag { target { ...suites } } } } } } } fragment suites on Commit { checkSuites(first: 100) { nodes { status conclusion createdAt updatedAt branch { name } workflowRun { url event workflow { id name } } } } }
```

A stand-in tells this call from the drafts' call and from the comments' call by the query's text: only this query holds `refPrefix`. `apps/desktop/test/github-stand-in.ts` answers it as `api graphql tags` that way. The answer the reader takes has this shape. A lightweight tag's `target` is the commit, `{"checkSuites": …}`, and an annotated tag's `target` holds the commit as its own `target`, as below:

```
{"data":{"repository":{"releases":{"nodes":[{"tagName":"v0.1.0"}]},"refs":{"nodes":[{"name":"v0.4.0","target":{"target":{"checkSuites":{"nodes":[{"status":"COMPLETED","conclusion":"FAILURE","createdAt":"…","updatedAt":"…","branch":{"name":"v0.4.0"},"workflowRun":{"url":"https://github.com/…/actions/runs/…","event":"push","workflow":{"id":"…","name":"package"}}}]}}}}]}}}}
```

At this phase's commit the screenshot run's stand-in, `apps/desktop/test/fixtures/sample-gh/gh`, answers this call with its answer to the drafts' read, since it tells only the comments' call apart. The daemon's read of the tags then fails in the screenshot run with the sentence `gh api graphql printed no list of tags Owlery reads`. Phase 2 makes the stand-in answer it (`frame/design.md` *Scope* item 6).

### Choices the build took that no other reader breaks on

- `failedTags` holds the tags in the order the answer lists them, the newest first by the date of the tag's commit. H1 names no order. F4's order of the rows by the suite's update is the window's to make, in phase 2.
- The workflow of F3 is told apart by `workflowRun.workflow.id` (GitHub's id of the workflow), so two workflows of one name stay two. The row names `workflow.name`.
- The newest suite of a workflow is the one GitHub made last by `createdAt`, and of two made at one time, the later in GitHub's order.
- A suite that is `COMPLETED` with no conclusion counts as no failure, and so does a suite of any other status, whatever conclusion GitHub still gives it.
- The turn sends the lists after the drafts' read where that changed them, and again after the tags' read where that changed them, so the drafts do not wait for the tags' call. The two reads are one entry of the subject's queue, so F9 holds.
- A read of the drafts that gives a permission that does not push drops the failed tags (F8). A read of the drafts that fails keeps them, and the tags are still read where the daemon still holds that the person can push.
- A `gh` that stands on no `PATH` says `Owlery cannot read the runs at the repository's tags`, with the value `read the runs at the repository's tags` added beside `read the repository's releases` in the type `DraftsDoes` of `src/daemon/daemon-drafts.ts`.

### Departures from the frame

- `apps/desktop/test/screenshots.test.ts` changes in phase 1, which no item of phase 1's *Delivers* cell names. Its guard lists each call of `gh` the screenshot run may see, and the daemon this phase built makes the tags' call there. The guard now lets the call of `TAGS_ARGS` through, and its comment names that read. The screenshot run is phase 2's (its *Verified by* cell), so phase 1 did not run this file. The round reads the change.
- The cases of the reader stand in `apps/desktop/test/tag-runs-text.test.ts`, of the layer `logic`, apart from the call's cases in `apps/desktop/test/tag-runs.test.ts`. They call the reader with text and start no process, and `docs/testing.md` *The layers* asks for the lightest layer that shows a behaviour. `apps/desktop/test/issues-text.test.ts` is the same split for the issues' readers.
- The stand-in of one call that `apps/desktop/test/draft-releases.test.ts` held as a local function moved to `apps/desktop/test/github-stand-in.ts#calledGh`, unchanged, so that `apps/desktop/test/tag-runs.test.ts` runs the same one. The cases of `draft-releases.test.ts` prove the move, at the run below.
- The opening comment of `apps/desktop/src/daemon/draft-releases.ts` said its call was the only call of `gh` about a release. It now names the tags' call too, which reads the releases' tags.

### What the cases were shown red against

Each case this phase adds holds a unit the phase adds, so each was shown red by `agentic mutate`. `<root>` is the worktree's top and `<scratch>` the phase's scratch folder. Every command below ran in `<root>/apps/desktop` under the session's variables unset, as the suite's runs are.

These mutants of the reader, in `apps/desktop/src/daemon/tag-runs.ts`, were each seen red by `apps/desktop/test/tag-runs-text.test.ts`, except mutants 7, 15 and 17. They break: "SKIPPED" passing, the branch's name, the push event, the run's page, the workflow's id, the newest suite, the status, a missing conclusion, the last updated, the releases' filter, the annotated tag's commit, the releases' list, the update's type, the workflow's name, the status's type, the run's record, and the ref's name.

```
agentic mutate src/daemon/tag-runs.ts --timeout 600 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/tag-runs-text.test.ts --bail=1" --out <scratch>/mutants-reader --replace "new Set([\"SUCCESS\", \"NEUTRAL\", \"SKIPPED\"])" "new Set([\"SUCCESS\", \"NEUTRAL\"])" --replace "!isRecord(node.branch) || node.branch.name !== tag" "!isRecord(node.branch)" --replace "run.event !== \"push\" ||" "" --replace "typeof run.url !== \"string\" ||" "" --replace "workflowId: typeof id === \"string\" ? id : name," "workflowId: name," --replace "!(suite.createdAt < held.createdAt)" "true" --replace "suite.status === \"COMPLETED\" &&" "" --replace "suite.conclusion !== null &&" "" --replace "Date.parse(suite.updatedAt) > Date.parse(kept.updatedAt)" "Date.parse(suite.updatedAt) < Date.parse(kept.updatedAt)" --replace ".filter((failed) => !released.has(failed.tag))" "" --replace "isRecord(target.target.checkSuites) ? target.target : null" "isRecord(target.target.checkSuites) ? null : null" --replace "if (!Array.isArray(releases) || !Array.isArray(refs))" "if (!Array.isArray(refs))" --replace "typeof node.updatedAt !== \"string\"" "false" --replace "typeof name !== \"string\" ||" "" --replace "typeof node.status !== \"string\" ||" "" --replace "!isRecord(run) ||" "" --replace "if (!isRecord(ref) || typeof ref.name !== \"string\") return null;" "if (!isRecord(ref)) return null;"
agentic mutate: 17 mutants, 14 red, 3 SURVIVED, 0 with no verdict (17.3s)
```

Of the three that survived, mutant 15 broke a check of the status's type that a status of no string already failed at `=== "COMPLETED"`, so the check was taken out of the code at `1f4bea980`. Mutants 7 and 17 broke the status's check and the ref's name. Commit `1f4bea980` added the case of a suite not completed that still gives `FAILURE`, and the case of a ref with no name, and both mutants were seen red against them:

```
agentic mutate src/daemon/tag-runs.ts --timeout 600 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/tag-runs-text.test.ts --bail=1" --out <scratch>/mutants-reader-2 --replace "suite.status === \"COMPLETED\" &&" "" --replace "if (!isRecord(ref) || typeof ref.name !== \"string\") return null;" "if (!isRecord(ref)) return null;"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

These mutants of the call, in `apps/desktop/src/daemon/tag-runs.ts`, were each seen red by `apps/desktop/test/tag-runs.test.ts`. They break the count of tags, the count of suites, the sentence of `gh` not logged in, the sentence of no remote, a call stopped at its limit, the signal that ends the call, the tags' order, and the call's seam with the reader (`src/daemon/tag-runs.ts#readFailedTags`, whose answer is taken out):

```
agentic mutate src/daemon/tag-runs.ts --timeout 1800 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/tag-runs.test.ts --bail=1" --out <scratch>/mutants-call --replace "export const TAGS_READ = 10;" "export const TAGS_READ = 11;" --replace "export const SUITES_READ = 100;" "export const SUITES_READ = 99;" --replace "if (ended.code === NOT_LOGGED_IN)" "if (false)" --replace "if (await hasNoRemote(cli))" "if (false)" --replace "if (ended.stopped || ended.code === null) return why;" "" --replace "limitMs: cli.limitMs, ended: cli.ended" "limitMs: cli.limitMs" --replace "orderBy: {field: TAG_COMMIT_DATE, direction: DESC}" "orderBy: {field: ALPHABETICAL, direction: DESC}" --replace "return failedTagsOf(ended.out);" "return [];"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (200.3s)
```

These mutants of the daemon's turn, in `apps/desktop/src/daemon/daemon-drafts.ts`, were each seen red by `apps/desktop/test/daemon-drafts.test.ts`, except mutants 8 and 11. They break the bar on a person who cannot push, the drop of the failed tags, the tags kept at a failed read, the change of the tags' failure, the change of the failed tags, the field `failedTags` (a seam with `src/daemon/daemon-repositories.ts`, which spreads `shown`), the field `failedTagsFailure`, the close's bar after the tags' call, the time of the read, the call of `src/daemon/tag-runs.ts#readFailedTags` (the seam the subject wires in, taken out), and the tags kept at a failed read of the drafts:

```
agentic mutate src/daemon/daemon-drafts.ts --timeout 1800 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail=1" --out <scratch>/mutants-daemon --replace "    if (!after.pushes) return;" "" --replace "tags: pushes ? (before?.tags ?? NO_TAGS) : NO_TAGS" "tags: before?.tags ?? NO_TAGS" --replace "tags = { ...after.tags, failure: sentenceOf(error) };" "tags = { ...NO_TAGS, failure: sentenceOf(error) };" --replace " || before.tags.failure !== after.tags.failure" "" --replace " || JSON.stringify(before.tags.failed) !== JSON.stringify(after.tags.failed)" "" --replace "      ...(tags.failed === null || tags.readAt === null ? {} : { failedTags: tags.failed, failedTagsReadAt: tags.readAt })," "" --replace "      ...(tags.failure === null ? {} : { failedTagsFailure: tags.failure })," "" --replace "if (!this.keeps(id) || held === undefined) return;" "if (held === undefined) return;" --replace "readAt: now(), failure: null };" "readAt: 0, failure: null };" --replace "readFailedTags(await this.cli(repository.folder, \"read the runs at the repository's tags\"))" "Promise.resolve([])" --replace "failure: sentenceOf(error), tags: before?.tags ?? NO_TAGS };" "failure: sentenceOf(error), tags: NO_TAGS };"
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (665.2s)
```

Mutant 11 broke the tags kept at a failed read of the drafts. Commit `5a720b4c9` added to the case of F7 a turn whose two reads both fail, and the mutant was seen red against it:

```
agentic mutate src/daemon/daemon-drafts.ts --timeout 1800 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail=1" --out <scratch>/mutants-daemon-2 --replace "failure: sentenceOf(error), tags: before?.tags ?? NO_TAGS };" "failure: sentenceOf(error), tags: NO_TAGS };"
red: the cases failed against the mutation (exit 1) (191.0s)
```

Mutant 8 survived, and no case holds it. It takes out the bar that a closed daemon stores nothing from the tags' read it ended. `Daemon#close` ends every client's socket before it waits for the drafts' subject, and nothing reads what the subject holds after the close, so no client and no case can see the break. The bar stays, as the bar of the drafts' read beside it does, for F10's promise that the close stores nothing. `apps/desktop/test/daemon-drafts.test.ts`'s case of F10 holds what a client can see: the call ended and no field of the failed tags sent.

### The phase's runs

The test files that read the phase's paths are what `node apps/desktop/scripts/tests-reading.mjs` printed, at `<root>`, for the paths `git diff --name-only a319b3745 HEAD` named at `5a720b4c9`: 345 files, 57 of them of the layer `app`. `apps/desktop/src/shared/protocol-repository.ts` is read by nearly every file.

Each run below ran at `5a720b4c9`, in `<root>/apps/desktop`, under the session's variables unset.

- The 288 files of the layers `logic`, `process`, `daemon` and `pty`: `node scripts/test-in-electron.mjs <the 288 files>` exited 1, with 285 files passed, 2 skipped and 1 failed (3,585 cases passed, 5 skipped, 1 failed). The failed case was `test/daemon-merge-pull-request.test.ts`'s "refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)". It found a `pr view` of the watch among the calls after its press. Its daemon runs with the drafts' reads off, so it starts no read this phase changed. `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts` then passed its 16 cases, so the file failed in one run of two.
- The 57 files of the layer `app`: the *Verified by* cell names no command of the built-app files, which `docs/testing.md` *The runs of a work item* runs in one batch. `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0, with 50 files passed and 7 skipped (371 cases passed, 13 skipped). `test/screenshots.test.ts` is among the files skipped, since it runs only under the screenshot command, which phase 2 runs.
- The added or changed files of the layers `process` and `daemon`, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/tag-runs.test.ts test/draft-releases.test.ts test/daemon-drafts.test.ts` exited 0, with 3 files and 36 cases passed. `test/tag-runs-text.test.ts` is of the layer `logic`, which runs no slowed run.
- `pnpm run typecheck` exited 0.
- `agentory/config.json` declares no `Fast checks` key, so no such run was made.

The run on the real path took `<scratch>/probe/test_tmp_real_path.ts`, bundled with the repository's `esbuild` into `<scratch>/probe/test_tmp_real_path.cjs` and run under Electron's Node. It starts this phase's `Daemon` with `draftReleases` on and the person's own `gh`, adds a clone of this repository whose `origin` is the repository on GitHub, connects as a client, and prints the repository's fields of the drafts and of the failed tags from the lists it is sent. It ran at `5a720b4c9` on 2026-12-16 at 22:43 UTC:

```
ELECTRON_RUN_AS_NODE=1 NODE_PATH=<root>/apps/desktop/node_modules node_modules/.bin/electron <scratch>/probe/test_tmp_real_path.cjs <scratch>/clone
{"seconds":4.24,"read":{"drafts":["v0.9.0","v0.8.0","v0.7.0","v0.6.1","v0.6.0","v0.5.0"],"draftsReadAt":1797461008651,"failedTags":[],"failedTagsReadAt":1797461011285}}
```

`failedTags` is `[]`, with no `failedTagsFailure`. To tell that answer from an empty one, a second probe, `<scratch>/probe/test_tmp_tags_answer.ts`, made the call of `TAGS_ARGS` with the person's `gh` in the same clone and printed what GitHub gave. GitHub gave 21 release tags and 10 tags, from `v0.9.0` to `v0.3.2`. Each tag's commit held one suite of its push, by the workflow `package`, concluded `SUCCESS`. The commits of `v0.5.0` and `v0.3.2` gave 100 suites each, and the tag's suite stood among them:

```
ELECTRON_RUN_AS_NODE=1 NODE_PATH=<root>/apps/desktop/node_modules node_modules/.bin/electron <scratch>/probe/test_tmp_tags_answer.cjs <scratch>/clone
{"exit":0,"stderr":"","releases":21,"tags":10,"pushes":[{"tag":"v0.9.0","suites":5,"push":["package:SUCCESS"]},{"tag":"v0.8.0","suites":44,"push":["package:SUCCESS"]},{"tag":"v0.7.0","suites":50,"push":["package:SUCCESS"]},{"tag":"v0.6.1","suites":22,"push":["package:SUCCESS"]},{"tag":"v0.6.0","suites":14,"push":["package:SUCCESS"]},{"tag":"v0.5.0","suites":100,"push":["package:SUCCESS"]},{"tag":"v0.4.0","suites":78,"push":["package:SUCCESS"]},{"tag":"v0.3.4","suites":97,"push":["package:SUCCESS"]},{"tag":"v0.3.3","suites":19,"push":["package:SUCCESS"]},{"tag":"v0.3.2","suites":100,"push":["package:SUCCESS"]}],"failed":[]}
```

A real failure on the real path is `frame/questions.md` Q1, a row of `gaps.md` *Not verified*.
