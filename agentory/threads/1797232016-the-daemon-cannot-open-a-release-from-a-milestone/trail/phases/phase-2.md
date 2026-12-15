# Phase 2: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## What this phase found

### What phases 3 and 4 read

- **The messages.** `apps/desktop/src/shared/protocol.ts` carries the H3 messages in `ClientMessage` and `ServerMessage`. `ready` and `inbox` carry `releases?: ListedRelease[]`, and `ready` carries `releasesNotice?: string` where the store set aside a `releases.json` it could not read (A14). H3 names no field for that sentence, so this phase added one on the pattern of `storeNotice`. Reader: phase 4, which shows it.
- **`ListedRelease.repo` may be null.** It is null where the daemon keeps no repository of the release's `repositoryId`, which `frame/plan.md` *Alternatives considered* row 2a reads as a release that offers no control. Reader: phase 4.
- **The window's handlers of the four answers are empty.** `apps/desktop/src/renderer/renderer.ts#HANDLERS` handles `milestones`, `milestoneIssues`, `releasePlan` and `releaseOpened` with no act, because its handler table's type requires a handler of each kind the daemon sends. Phase 4 replaces each with the dialog's.
- **The subject.** `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject` owns the store (`releases`), and answers the five client messages. It lists the releases with `listed()` and gives the notice with `notice()`, and the daemon's close calls `close()`. The presses that open or continue a release run one after another, whichever repository they name.
- **The hand-over.** `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.handOverFrom(socket, given: HandOverGiven)` is the creation's way in that takes no client's message (`frame/plan.md` *Alternatives considered* row 7a). It runs in the queue of changes, hands the issues over as the form's hand-over does, starts each chain, and gives the request. The form's hand-over and this one share `handIssuesOver`.
  - A release hands its issues over from the base `<remote>/release/v<version>` on `answers.route`. So each work item's `baseBranch` reads `origin/release/v0.8.0` where the remote is `origin`, and H2 reads it without the remote's name.
  - `HandOverGiven` names no release. Phase 3 writes the routing's sentences of H5, so it either adds the release to `HandOverGiven` or reads the release from the base branch where the routing is written (H2).
- **The setup panes of a release's hand-over are 80 columns by 24 rows** (`SETUP_SIZE`), the size of a pane the daemon restores with no client. H3's `openRelease` and `continueRelease` carry no size, and a setup pane needs one. This is a gap of the frame, filled. Reader: phase 4, which may add the dialog's size to both messages.

### Decisions of the opening, with their grounds

- **The remote and its default branch are read from the remote at the press, with `git ls-remote --symref <remote> HEAD refs/heads/release/v<version> refs/tags/v<version>`.** The one call gives the default branch, whether the release branch stands, and whether the tag stands (A8), and it reads what the remote holds now. The form's plan reads the clone's `<remote>/HEAD`, which a clone may not hold or may hold stale.
  - The remote is the clone's only one, or `origin` among several (`releaseRemoteOf`), as `apps/desktop/src/daemon/github.ts#pushTarget` chooses for a work item with no base.
  - Judged against `frame/design.md` *Scope* item 4 and A8.
- **The fetch and the push are the daemon's own calls of the person's git**, run with the environment of the person's `gh` and ended at the close.
  - The fetch is `git fetch --no-tags <remote> +refs/heads/<default>:refs/remotes/<remote>/<default>`.
  - The push is `git push <remote> <commit>:refs/heads/release/v<version>`, with no force. It sets no branch configuration, where `github.ts#pushBranch` would set an upstream for a local branch that does not stand.
  - Judged against H4.
- **The issues step reads each picked issue's milestone with `gh issue view <number> --json milestone`** (`milestones.ts#issueMilestone`), then moves each one not in the release's milestone, one at a time in the person's order.
  - `listMilestoneIssues` lists open issues only, and cuts at `ISSUES_LISTED`, so it cannot say which picked issues the milestone already holds.
  - This costs one read for each picked issue beside each move, all reads of GitHub's REST rate and none of its secondary limit on writes (G15).
  - Judged against A7 and H4.
- **The hand-over step passes over each issue that already has a work item of the release.** It finds them as the work items of the repository whose base branch, without the remote's name, is the release branch, by the issue each one's `issue.md` names (A9, H2).
  - The form's hand-over keeps no work item where it fails before the first setup, so a failed hand-over leaves none, and the continue hands over every picked issue again.
- **A step whose result was not stored before the daemon ended is run again at the continue.** One limit follows from it. Where the daemon ended after the push and before the store kept `cutFrom`, the continue reads the branch as standing, keeps `cutFrom` null, and the milestone's paragraph says the branch already stood. Nothing is made twice. Reader: the round's proofer.
- **A step the daemon's close ended keeps the stop the store wrote before the step ran** (`releases.ts#DAEMON_ENDED`), and the subject does not overwrite it with the sentence of the signal that ended the call. So the next daemon lists the release stopped at that step with the sentence that the daemon ended (A11). Once the close has fired, no further step starts (A12).

### Refusals beyond `frame/design.md` A8

`frame/plan.md` *Alternatives considered* row 16. Each is answered with an `error` before anything is pushed, written or kept.

- A folder of no repository the daemon keeps: "Owlery keeps no repository at <folder>: add it first, then open the release". The release keeps the repository's id, so the repository has to be one the store keeps.
- A clone with several remotes, none of them `origin`.
- A remote whose `HEAD` names no branch: "The default branch of <remote> cannot be read, so Owlery cannot tell where to cut the release branch from".
- A `continueRelease` for a release that is open, for one a later build kept in a state this build does not give, and for an id the daemon keeps none under.
- A `listMilestoneIssues` whose milestone is no whole number from 1.
- A `planRelease` whose version `isReleaseVersion` does not read, and one in a repository with no remote, which are answered with the `error` of the opening's refusal and no plan.

### `apps/desktop/src/daemon/daemon.ts`

It stood at 993 lines after the merge of the base and stands at 998. This phase added five lines: the import of the subject, the field with its comment, the line that builds the subject, and the line that gives the subject to the clients' connection. It also changed two lines in place: the line that builds the handlers' table and the close's line of the subjects that call GitHub. `frame/plan.md` *Alternatives considered* row 12 leaves which lines leave the file to the build, and no line left it.

### Other places changed

- `apps/desktop/src/renderer/renderer.ts` gains five lines, the empty handlers above, and stands at 845 lines, past the guide of 800.
- The lists `ready` and `inbox` carry are no longer four. The sentences that counted them stood in `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/renderer/refresh.ts`, and a comment and a case's title of `apps/desktop/test/daemon-inbox-reads.test.ts`. Each now says "the lists" (contract rule 19). The list was made by `grep -rn "four lists" src test` in `apps/desktop` at `0685f1211`. `daemon-inbox-reads.test.ts` reads `releases` among the lists it compares.
- `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.githubCli` takes the subject's `ReleasesDoes` among what Owlery cannot do without `gh`.

### Departures

- **The cases were written after the code, not before it.** The subject's code was written first, and `apps/desktop/test/daemon-releases.test.ts` after it, so no case was seen red before its code stood. The mutation runs below stand in for that: each one shows a case that fails where the code it reads is changed. Judged against `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test*.
- **`releasePlan` names no plan for a repository with no remote, where H3 allows `remote: null`.** The subject answers such a `planRelease` with the `error` of `releaseRemoteOf`, the sentence the press would give. So a `releasePlan` this build sends always names a remote, and only `defaultBranch` can be null. Reader: phase 4, whose dialog shows the error in place of a plan.

### Cases added or changed

- `apps/desktop/test/daemon-releases.test.ts` (layer `daemon`, new) runs each daemon on a temporary repository pushed to a bare `origin` beside it, with a stand-in for `gh` that answers from files.
  - It reads A1, A2, A4, A7, A8, A9, A10, A11 and A12, and the store's notice of A14 through `ready`.
  - Where A1 runs on GitHub itself, no case reaches. `gaps.md` *Not verified* names that run and who takes it.
- `apps/desktop/test/milestones.test.ts` gains the case of `issueMilestone` and `issueMilestoneOf`.
- Three cases that pin the fields of `ready` and `inbox` now name `releases`, which both carry:
  - `apps/desktop/test/daemon-machine-awake.test.ts`;
  - `apps/desktop/test/daemon-creation-panes.test.ts`, twice;
  - `apps/desktop/test/daemon-inbox-reads.test.ts`'s `listsIn`.
  - The first boundary run below failed the first two of them, which `b02a86593` repaired.

### Mutation

Each run below was taken in `apps/desktop`, after its file was committed.

- The subject, at `d312536a2`:

  ```
  agentic mutate src/daemon/daemon-releases.ts --replace ... (26 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
  agentic mutate: 26 mutants, 23 red, 3 SURVIVED, 0 with no verdict (811.6s)
  ```

  - **Mutant 5 survived, and is kept as an equivalent mutant.** It drops `typeof milestone !== "number" ||` from the check of `listMilestoneIssues`. `Number.isSafeInteger` already refuses a value that is no number, and the `typeof` test stays because TypeScript narrows `milestone` to a number by it alone.
  - **Mutant 13 survived, and is kept unproven.** It drops the check that stops the opening before its next step once the close has fired.
    - The close ends a step under way first, and that step's own catch throws (A12). So the check is reached only where a step ends between the close's signal and its end of the step's process.
    - No case can place a close there without a hook in the code. Without the check, the next step starts while the daemon closes, and the release keeps that step's stop that the daemon ended, which a continue runs again.
    - Reader: the round's proofer.
  - **Mutant 26 survived until a case was added.** It drops the clearing of the stop as a continue begins. `2befede70` added the case that the continue clears it, and the rerun printed:

    ```
    agentic mutate src/daemon/daemon-releases.ts --replace 'this.releases.set(id, { stopped: null });\n    this.uses.broadcastInbox();\n    for' 'this.uses.broadcastInbox();\n    for' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
    red: the cases failed against the mutation (exit 1) (12.9s)
    ```

- The issue's milestone, at `d312536a2`:

  ```
  agentic mutate src/daemon/milestones.ts --replace ... (4 mutations) --tests "node scripts/test-in-electron.mjs test/milestones.test.ts"
  agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.5s)
  ```

- The creation's way in, `handOverFrom`, at `2befede70`. It dropped the start of the chains, the request it gives, and its rethrow of a failure:

  ```
  agentic mutate src/daemon/daemon-creation.ts --replace ... (3 mutations) --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
  agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (53.9s)
  ```

  The survivor gave a request of its own. `70788f577` added the case that the release keeps the hand-over's request, and the rerun printed:

  ```
  agentic mutate src/daemon/daemon-creation.ts --replace 'request = stored[0]?.item.request ?? null;' 'request = 99;' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
  red: the cases failed against the mutation (exit 1) (12.1s)
  ```

- The clients' lists, at `70788f577`. The run dropped the releases from the lists:

  ```
  agentic mutate src/daemon/daemon-clients.ts --replace 'releases: this.releases.listed()' 'releases: []' --replace '...this.releases.notice()' '' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
  agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (103.1s)
  ```

  The second mutant of that run left two commas in a row, so its red is the compiler's. The rerun as valid code printed:

  ```
  agentic mutate src/daemon/daemon-clients.ts --replace '...this.releases.notice(), ' '' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts"
  red: the cases failed against the mutation (exit 1) (11.5s)
  ```

### Runs

Each run below was taken in `apps/desktop` unless it names another folder.

- `pnpm run typecheck`, at `70788f577`: exit 0.
- The phase boundary, `frame/plan.md` *Phases* row 2's *Verified by* cell. The set is the test files that read the paths `git diff --name-only 0685f1211 HEAD` names, as `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the worktree's top, listed them: 169 files.
  - `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 169 files>`, at `ec0a93eb4`: `Test Files  2 failed | 160 passed | 7 skipped (169)`.
    - The two failures were `daemon-machine-awake.test.ts` and `daemon-creation-panes.test.ts`, whose lists of the fields of `ready` and `inbox` did not name `releases`. `b02a86593` repaired them.
    - `korean-input.test.ts` passed in this run: `✓ |app| test/korean-input.test.ts (19 tests | 1 skipped)`. That closes the phase-1 row of `gaps.md` *Not verified*, whose case `5b1929705` changed on the base.
  - The same command at `70788f577`: `Test Files  162 passed | 7 skipped (169)`, exit 0. The seven skipped files skip their own cases outside a run that measures or that the person types:
    - `editor-measurement`, `editor-typed`, `launch`, `memory`, `pane-session`, `screenshots`, `role-session`.
- The added file of the layer `daemon`, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts`, at `70788f577`: `Tests  10 passed (10)`.
- `node apps/desktop/scripts/case-candidates.mjs --new 0685f1211`, from the worktree's top at `70788f577`: exit 0. It printed no line, so no case of this phase is a candidate to judge.
- `node scripts/file-sizes-notice.mjs --grew 0685f1211`, from the worktree's top. It named two files:
  - `apps/desktop/src/daemon/daemon.ts`, 998 lines from 993;
  - `apps/desktop/src/renderer/renderer.ts`, 845 lines from 840.
  - Both grew by the wiring of one subject, so each still holds the one subject it held.
- The broad gate is not this phase's run. It is the orchestrator's (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*).
