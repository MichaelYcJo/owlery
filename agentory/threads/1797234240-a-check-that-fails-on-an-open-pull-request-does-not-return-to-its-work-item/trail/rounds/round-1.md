# Review round 1: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

```iadd
target: b58dc0cee against origin/release/v0.8.0
```

The round read issue #70 with `gh issue view 70`, the diff of the branch against `origin/release/v0.8.0` after a fetch, and the code the diff calls, before it opened the frame, the closing memo and the phase records. This is the first round, so no fact is carried from an earlier round. The mutation runs the phase records claim for the units the diff adds, and their breaks of the seams, are read as claims. One break, the call of `readOutputs` at the end of the watch's turn, was run again (`## Probes`), since the records give the replaced text of the batch it stood in as an elision.

## Findings

### 1. A work item whose branch tracks its base's remote branch is read as pushed under the base's name, adopts the pull request whose head is the base, and never finds its own

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:23-28`, `apps/desktop/src/daemon/pull-request-find.ts:49-61`, `apps/desktop/src/daemon/pull-request-find.ts:167`, `apps/desktop/test/pull-request-find.test.ts:37-51`, `docs/architecture.md:420`, `docs/architecture.ko.md:420`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:11`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:50`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:137`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:142`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/changelog.md:6`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_upstream.test.ts` in `apps/desktop` of a clone at the target (`## Probes`, row 1); executed `git grep -n -F "upstream" b58dc0cee -- docs apps/desktop/src/daemon/pull-request-find.ts agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item`; read `apps/desktop/src/daemon/pull-request-find.ts:56-61`, `apps/desktop/src/daemon/pull-request-find.ts:97-100`, `apps/desktop/src/daemon/worktrees.ts:403-404`
```

Why it matters: `pull-request-find.ts#pushedAs` takes a branch's upstream on a remote as the name the remote holds the branch under, whatever that upstream names. Git's default `branch.autoSetupMerge` sets an upstream on every branch cut from a remote-tracking branch, so `git switch -c feat/x origin/release/v0.8.0` and `git worktree add -b feat/x <folder> origin/release/v0.8.0` each leave a branch that tracks the release branch before it is ever pushed. This repository cuts its branches from `origin/release/v0.8.0` (`routing.md`, the row *Branch*). A work item takes up a branch that a session made in its worktree at the next read of the branch, and its own creation makes one with `git switch -c` from a detached head (`worktrees.ts:403-404`), which sets no upstream, so the defect reaches the branches a session or a person cuts.

The probe built such a branch with a bare remote and called the look's own readers on it. `branchRefs` read `refs/heads/feat/70-x origin refs/heads/release/v0.8.0`, `pushedAs` answered `release/v0.8.0` for a branch never pushed, and `belonging` took the listed pull request whose head is `release/v0.8.0` as the work item's own. Three things follow on a person's machine.

- A branch never pushed is read as pushed, so its repository is listed with `gh pr list` every 5 minutes, which `frame/plan.md` row A2r2 rejected.
- Where the repository holds an open pull request whose head is the base, as the release pull request into `main` here, or a pull request from `develop` into `main` in another repository, the look adopts it into the work item (`daemon-pull-request.ts#PullRequestSubject.adopt`). Its failed checks become this work item's events and notifications, its view shows that pull request, and the work item, now storing an open pull request, is never looked for again, so the pull request the work item's branch later opens is never found.
- A branch pushed without `-u` keeps the base as its upstream, so `pushedAs` still answers the base's name and the work item's own pull request is never matched.

This breaks the issue's first *Done when* item, a pull request tied to a work item followed, and its second, the event on that work item. The frame told the build to read the upstream so: `frame/design.md` *Grounding*, the term **A pushed branch**, and *Scope* item 2, which take a branch's upstream whatever it names. No case holds an upstream that is the base: the cases of `pushedAs` give an upstream of another name, `feat/login`, alone.

The fix below takes an upstream only where it is not the work item's base, and otherwise falls back to the remote-tracking branch of the branch's own name. `StoredWorkItem.baseBranch` holds a base as a local branch's name or as `<remote>/<branch>` (`worktree-bases.ts#remoteOf`), so the guard compares both spellings. It reaches no OS boundary and assumes nothing beyond git's `for-each-ref` output the look already reads. The search above is a sample of the fact's words, so the fix pass reads each sentence it printed. It printed the code's comment of `pushedAs`, the `to` of the look's operation of `## Rule changes` in `frame/design.md` and in both editions of `docs/architecture.md`, the term and *Scope* item 2 of `frame/design.md`, the second bullet of `changelog.md`, and phase 1's record, which no later step acts on. The snippet covers the code and its case. The fix pass owes the same words in the sentences that state the look, "an upstream or a remote-tracking branch of its name", in each of those records and in both `docs/architecture` editions.

```ts
// apps/desktop/src/daemon/pull-request-find.ts
export interface LookedItem {
  id: number;
  archivedAt: number | null;
  branch: string | null;
  /** The work item's base, a local branch's name or `<remote>/<branch>` (`repositories.ts#StoredWorkItem.baseBranch`). */
  baseBranch: string | null;
  pullRequest: Pick<PullRequest, "state"> | null;
}

/**
 * The name the remote holds a work item's branch under, or null where the
 * branch was not pushed: the name of the branch's upstream on its remote,
 * where it has one on a remote of the clone and that upstream is not the
 * work item's base, and otherwise the branch's own name, where a remote of
 * the clone holds a remote-tracking branch of that name, as a push of the
 * branch by a commit's id leaves it. A branch whose upstream is another
 * local branch has no upstream on a remote, and a branch cut from its base's
 * remote-tracking branch, which git's defaults have track the base, was not
 * pushed by that alone.
 */
export function pushedAs(branch: string, refs: BranchRefs, base: string | null = null): string | null {
  const fields = refs.lines.map((line) => line.split("\t"));
  const [, remote = "", ref = ""] = fields.find(([name]) => name === `refs/heads/${branch}`) ?? [];
  const upstream = ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : "";
  const isBase = base !== null && (upstream === base || `${remote}/${upstream}` === base);
  if (remote !== "" && remote !== "." && upstream !== "" && !isBase) return upstream;
  return refs.remotes.some((each) => fields.some(([name]) => name === `refs/remotes/${each}/${branch}`)) ? branch : null;
}

// in PullRequestFind.lookIn
        const as = pushedAs(each.item.branch ?? "", refs, each.item.baseBranch);

// apps/desktop/test/pull-request-find.test.ts, in "whether a work item's branch was pushed"
  it("takes no upstream that is the work item's base as a push, by the base's local name or its remote's, and falls back to a remote-tracking branch of the branch's own name", () => {
    const tracksBase = `refs/heads/${BRANCH}\torigin\trefs/heads/release/v0.8.0`;
    expect(pushedAs(BRANCH, refs([tracksBase]), "release/v0.8.0")).toBeNull();
    expect(pushedAs(BRANCH, refs([tracksBase]), "origin/release/v0.8.0")).toBeNull();
    expect(pushedAs(BRANCH, refs([tracksBase, `refs/remotes/origin/${BRANCH}\t\t`]), "origin/release/v0.8.0")).toBe(BRANCH);
    expect(pushedAs(BRANCH, refs([tracksBase]), "main")).toBe("release/v0.8.0");
  });
```

```iadd
verdict: fixed ec397d326
answer: `pull-request-find.ts#pushedAs` now takes the work item's base as `StoredWorkItem.baseBranch` holds it, a local branch's name or `<remote>/<branch>`, reads no upstream that is the base by either spelling as a push, and falls back to a remote-tracking branch of the branch's own name, as a push that set no upstream leaves it; `PullRequestFind.lookIn` passes `each.item.baseBranch`, which `Held.item` holds, so `LookedItem` gains no member, and the fix adds no unit. A paste-ready fix read before it was applied: the round's snippet added `baseBranch` to `LookedItem`, which `lookedFor` alone reads and which needs no base, so the base is a parameter of `pushedAs` alone. The cases: `apps/desktop/test/pull-request-find.test.ts` *takes no upstream that is the work item's base as a push, by the base's local name or by its remote's…*, of the unit, and *reads no branch as pushed by an upstream that is its work item's base, so it lists nothing and adopts no pull request whose head is the base (P3)*, of the look's call. Both were seen red in `apps/desktop` with `agentic red --from e5bdda962 --tests "node scripts/test-in-electron.mjs test/pull-request-find.test.ts -t base" src/daemon/pull-request-find.ts`, whose last line was `agentic red: red (exit 1 with the paths as e5bdda962 holds them, exit 0 at HEAD f5825d424; 0 of 1 paths did not stand at e5bdda962, and 0 files of HEAD's were taken out; 4.6s)`, failing at `test/pull-request-find.test.ts:56` (`expected 'release/v0.8.0' to be null`) and `:143` (`expected true to be false`). Mutation, with the break of the seam `lookIn`'s call: `agentic mutate src/daemon/pull-request-find.ts` with five mutants, the base's local-name comparison taken out (red at `:56`), its remote-name comparison taken out (red at `:57`), `!isBase` taken out (red at `:56`), `upstream !== ""` taken out (red at `:47`, the case of an upstream that names a remote and no branch) and `lookIn`'s base passed as `null` (red at `:143`), under `node scripts/test-in-electron.mjs test/pull-request-find.test.ts --bail=1`, last line `agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (4.6s)`. The sentences that state the fact: `docs/architecture.md:420`, `docs/architecture.ko.md:420` and the second bullet of `changelog.md` are rewritten in place, and no `## Rule changes` operation's `from:` quotes the docs' sentence, since `git grep` of its words prints only this work item's records. The evidence command, run again at HEAD as `git grep -n -F "upstream" HEAD -- docs apps/desktop/src/daemon/pull-request-find.ts agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item`, still prints the frame's term (`frame/design.md:11`), *Scope* item 2 (`frame/design.md:50`) and the two operations' `to` (`frame/design.md:137`, `frame/design.md:142`), which the builder does not write and hands to the orchestrator with their corrected text; `trail/phases/phase-1.md:50`, phase 1's record of its own commit, which stays as it reads; and the comment and code of `pushedAs`, `branchRefs`' format, the changelog's bullet and both docs sentences, each as rewritten. The class, listed from what produces the defect, an upstream that names a remote's branch the work item never pushed: an upstream that is the base, fixed here; a work item that stores no base, as one written before the base was recorded, which still takes any upstream; and a branch cut from a remote's branch that is not its base, as a branch stacked on another work's branch, which still reads as pushed under that branch's name and can adopt its pull request. The last two are not fixed here and are named to the orchestrator.
```

### 2. A failed job's log longer than 16 MiB is kept from its start, so the text Owlery keeps ends before the failure and still says it kept the end

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/github.ts:152-154`, `apps/desktop/src/daemon/check-output.ts:138`, `apps/desktop/src/daemon/check-output.ts:175`
evidence: read `apps/desktop/src/daemon/github.ts:101`, `apps/desktop/src/daemon/github.ts:152-154`, `apps/desktop/src/daemon/check-output.ts:138`, `apps/desktop/src/daemon/check-output.ts:143-150`, `apps/desktop/src/daemon/check-output.ts:175`, `apps/desktop/src/renderer/view/facts.ts:224`
```

Why it matters: `frame/design.md` H3 says the daemon keeps the last 262,144 characters of a failure's text, and #72's fix starts from that text. `readCheckOutput` takes the log of the failed steps from `ghCall`, whose `runProcess` stops adding to a stream once it holds `PRINTED_CHARS`, 16 MiB, so it keeps the first 16 MiB of what `gh run view --log-failed` printed and drops the rest. `KeptOutputs.keep` then keeps the last 262,144 characters of those first 16 MiB. For a failed step that printed more, the kept text is a stretch from the middle of the log, and the lines that name the failure, which come last (G7's log ended with the suite's summary and the failing command), are gone. The view shows that text under the note "Owlery kept the end of the output alone.", which is then false. G7's one measured log was 100,353 bytes, so the reading is rare, but a verbose suite's failed step can pass 16 MiB, and no case reads a log past that bound. The fix keeps the end of the log's stream; a JSON answer past the bound fails to parse whichever end is kept, so the other calls lose nothing by the option. It reaches no OS boundary.

```ts
// apps/desktop/src/daemon/github.ts, runProcess: an option that keeps the last characters of the output stream
export function runProcess(command: string, args: readonly string[], options: { cwd: string; env: Record<string, string>; limitMs: number; ended?: AbortSignal; keepEnd?: boolean }): Promise<Ended> {
  // ...
      stream.on("data", (text: string) => {
        // A log is read from its end, so its stream keeps its last characters; every other stream keeps its first.
        if (key === "out" && options.keepEnd === true) printed.out = (printed.out + text).slice(-PRINTED_CHARS);
        else if (printed[key].length < PRINTED_CHARS) printed[key] += text;
      });

// apps/desktop/src/daemon/github.ts, ghCall passes it through
export async function ghCall(cli: GitHubCli, group: "pr" | "repo" | "api" | "run", call: string, args: readonly string[], keepEnd = false): Promise<string> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, group, call, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, keepEnd });

// apps/desktop/src/daemon/check-output.ts: `GhRead` gains the same last parameter, `readCheckOutput`'s log call passes true,
// and `daemon-pull-request.ts#PullRequestSubject.readOutput` passes it on:
//   (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd)
const log = run.app === ACTIONS_APP ? plainText(await gh("run", "view", ["--job", String(run.id), "--log-failed", "--repo", `${host}/${owner}/${name}`], true)) : null;
```

A case in `apps/desktop/test/check-output.test.ts` holds it: a `gh` read whose log is longer than `PRINTED_CHARS` keeps the log's last line in the kept text. Where a stand-in printing 16 MiB is too slow for the layer, a case of `runProcess` with `keepEnd` over a command that prints a few characters past a bound passed in holds the same fact.

```iadd
verdict: fixed af381cdd0
answer: Fixed at 8cbaab8af, its cases made able to fail at af381cdd0. `github.ts#runProcess` takes `keepEnd`, with which its output stream keeps its last `PRINTED_CHARS` characters, holding no more than the bound and one piece while the stream runs, and `ghCall` passes it; `check-output.ts#GhRead` takes it, `readCheckOutput` passes `true` for the log's `gh run view` alone, and `daemon-pull-request.ts#PullRequestSubject.readOutput` passes it on, as the round's snippet has it, with the trim done by pieces in place of a copy of the whole text at each piece. Every other call and every error stream keeps its first characters: a JSON answer past the bound fails to parse whichever end is kept, and `whyFailed` names a failure by the error stream's first line. The cases: `apps/desktop/test/check-output.test.ts` *keeps the log of the failed steps from its end…*, seen red with `agentic red --from ec397d326 --tests "node scripts/test-in-electron.mjs test/check-output.test.ts test/pull-request.test.ts test/daemon-pull-request.test.ts -t '…'" src/daemon/github.ts src/daemon/check-output.ts src/daemon/daemon-pull-request.ts` in `apps/desktop`, last line `agentic red: red (exit 1 with the paths as ec397d326 holds them, exit 0 at HEAD f5825d424; 0 of 3 paths did not stand at ec397d326, and 0 files of HEAD's were taken out; 6.6s)`, failing at `test/check-output.test.ts:60` (`expected [ false, false, false ] to deeply equal [ false, false, true ]`); `apps/desktop/test/pull-request.test.ts` *keeps each stream's first characters past the bound…* and `apps/desktop/test/daemon-pull-request.test.ts` *keeps the end of a failed step's log that passes what one call of gh keeps… (H3)* failed in that run on `PRINTED_CHARS`, which the old code did not export, and not on the guard, so each is shown red by mutation below; reading those runs showed each text passed the bound by less than the piece a stream keeps whole, so a call that kept its start would have kept the end too, and af381cdd0 has each pass it by 1 MiB. Mutation of `github.ts` under `node scripts/test-in-electron.mjs test/pull-request.test.ts -t 'keeps each stream' --bail=1`: six mutants, the keeping of the end taken out (red at `test/pull-request.test.ts:188`, `expected +0 to be 16777216`), applied to the error stream too (red at `:189`), the loop that lets the first pieces go taken out (SURVIVED), the finish's taking of the kept end taken out (red at `:188`), its `slice` taken out (red at `:188`, `expected 16777220 to be 16777216`) and `ghCall`'s pass-on of `keepEnd` taken out (red at `:188`), last line `agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (26.6s)`. The mutant that survived is equivalent: the finish's `slice(-PRINTED_CHARS)` gives the same last characters with the loop or without it, and the loop bounds only what the process holds while the stream runs, which no caller or reader of `runProcess`'s result observes. `check-output.ts`: the `true` of the log's call taken out, `red: the cases failed against the mutation (exit 1)` at `test/check-output.test.ts:60`. The seam `readOutput`'s pass-on of `keepEnd` was broken as mutant 1 of the batch on `daemon-pull-request.ts` below, red at `test/daemon-pull-request.test.ts:382` (`expected 'xxxxxxxxxxxxxxxxxxxx' to be 'FAIL test/a.test.ts\n'`). A gap of the frame this pass filled, at the orchestrator's word on the round's *Not judged* row: neither the frame nor the tree bounded how many reads of outputs run at once, and a turn's reads owed one for each failed check they listed, up to `github.ts#CHECKS_KEPT` (50) for each pull request read, all started at once, each up to three calls of `gh` in a row; so three pull requests with 34 failed checks each would start 102 calls at once beside the watch's own reads, past G9's 100 requests at once, each a process of `gh`. The pass took a bound of 4 in `PullRequestSubject.readOutputs`, a constant inside the method, so no unit is added: the reads start in the order they were owed while fewer than 4 run, each read's end starts the next, and a daemon that closed starts none. Its cases, in `apps/desktop/test/daemon-pull-request.test.ts`: *reads at most 4 outputs at once, and starts none of those left once the daemon closed (P6, P8)*, seen red with `agentic red --from 8cbaab8af --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t 'reads at most 4|reads every output'" src/daemon/daemon-pull-request.ts`, last line `agentic red: red (exit 1 with the paths as 8cbaab8af holds them, exit 0 at HEAD af381cdd0; 0 of 1 paths did not stand at 8cbaab8af, and 0 files of HEAD's were taken out; 4.3s)`, failing at `:401` (`expected […] to have a length of 4 but got 5`); and *reads every output a read owes, the ones past 4 as earlier reads end, and each once (P4, P8)*, which passes at 8cbaab8af since it holds the start of the reads left, a unit this pass adds. Mutation of `daemon-pull-request.ts` under `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t 'keeps the end of a failed step|reads at most 4|reads every output|starts no second read' --bail=1`: `readOutput`'s pass-on of `keepEnd` taken out (red at `:382`), the bound made 5 (red at `:401`), the closed daemon's guard taken out (red at `:406`, the log of a read started at the close), the start of the next read at a read's end taken out (red at `:415`, timed out waiting for every event's output) and the skip of an output whose read is under way taken out (red at `test/daemon-pull-request.test.ts:329`), last line `agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (76.0s)`. Who reads it: the round that follows, and the orchestrator, who gets the bound's numbers and the frame text it touches in the hand-back. The account of the read of the range is in the crafter's hand-back.
location: `apps/desktop/src/daemon/daemon-pull-request.ts:602-636`, `apps/desktop/src/daemon/daemon-pull-request.ts:664`, `apps/desktop/test/check-output.test.ts:57-61`, `apps/desktop/test/pull-request.test.ts:178-198`, `apps/desktop/test/daemon-pull-request.test.ts:369-418`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/changelog.md:7`
```

## Confirmations

What matched: whether what worked before still works, read and executed. The watch's narrowing by a client is gone as *Scope* item 1 asks (`pull-request-watch.ts#watches`, `daemon-pull-request.ts#PullRequestSubject.scheduleWatch`), and the look that replaced `findPullRequest` still merges where a merge is owed (`daemon-pull-request.ts#PullRequestSubject.adopt`, which calls `mergeRead` under `owesMerge`). A read of the watch whose stored pull request a read of an output replaced while `gh` was asked stores nothing, by the identity guard of `readPullRequest`, and a read of an output whose event cleared meanwhile keeps nothing (`check-failures.ts#withOutput`), so neither write loses the other's. Every other store of a pull request keeps or drops `failedChecks` whole (`daemon-merge-pull-request.ts:148-152`, `daemon-open-pull-request.ts:178-180`), and `KeptOutputs.keepOnly` removes a replaced pull request's texts at the next store. The break of row 2 of `## Probes` failed the case that holds the read of an output after a turn.

What matched: whether the tests protect the change, read. Each unit the diff adds carries a mutation claim in its phase record with its surviving mutants seen red after, and the seams the diff touches carry claims of breaks: the root's `dropKept` and handler lines and `readOutputs` (`trail/phases/phase-2.md`), the window's entries of `renderer.ts` and the drawing of `column.ts` under the screenshot run (`trail/phases/phase-3.md`). The one gap the round found is finding 1's missing case.

What matched: whether `gaps.md` says honestly who takes the run on the real path, executed. `gh pr list --state open --json number,headRefName,statusCheckRollup` printed no open pull request of the repository at all, so no failed check stands to run on. `gaps.md` row 4 gives the run to the orchestrator and, where no open pull request holds a failed check when it is due, to the person in their own app after the merge, as `frame/questions.md` Q1's default states, and rows 1 and 3 send phases 1 and 2's promises to that same run, as the plan's cells do. The open rows are no finding (`skills/code-review/SKILL.md`, *A promise is read four ways*).

What matched: whether each operation of `## Rule changes` whose `from:` still stands stands once, and whether the four phase 1 wrote read as their `to`, executed. `git grep -c -F` of each `from:` at the target counted one for the sentence of `gh`'s calls and for the sentence of the line, in `docs/architecture.md` and `docs/architecture.ko.md`, and none for the four phase 1 wrote and for #917's two sentences, which the base does not hold yet. The diff of `docs/` writes each of the four `to` texts as `frame/design.md` holds it, in both editions.

What matched: the five committed shots of the view `check-failed`, read. Each shows the finished work item's view, the row of `records` marked failed with "Show output", the failure's text under it in the fixed-width face with the colour code taken out, and the row of `inspection` passed after it. The section scrolls the row to its top, so the section's rows "Pull request #12" and "1 check failed" stand above the shot's edge, as the scene's `scrollIntoView` asks.

One subject: `apps/desktop/src/daemon/github.ts` it still holds the person's `gh` calls and push and their readers, and grew by exporting `ghCall` and by the store's reading of H1's field, whose judgment stands in `check-failures.ts`.

One subject: `apps/desktop/src/renderer/index.html` it still holds the window's page and its styles, and grew by the four rules that style a failed check's row in the pull request section.

One subject: `apps/desktop/src/renderer/renderer.ts` it still holds the window's root and its table of the daemon's messages, and grew by the entry of `checkOutput`, the hand-on of its refusal in the `error` entry and their import, whose handling stands in `renderer/check-output.ts`.

One subject: `apps/desktop/test/screenshots-views.ts` it still holds the screenshot run's table of views, and grew by the import and the two entries of `check-failed`, whose way to the front and back stands in `screenshots-check.ts`; it stands at 1,000 lines, the limit, so the next view moves views out first, as `trail/phases/phase-3.md` says.

The spawn prompt named `apps/desktop/src/daemon/daemon.ts` past its guide too. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` does not name it: it stands at 990 lines and the change did not grow it, as row A8 chose.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, each judged:

- `paired` `apps/desktop/test/check-output.test.ts:104`, with cases of `appearance.test.ts`, `view-stage.test.ts`, `view-summary.test.ts` and `view-tab-strip.test.ts`: the case stands. The bodies match in shape only, four `expect(...).toBe(...)`, and it alone holds `lastChars`'s bound and its drop of a lone half of a character.
- `unreached` `apps/desktop/test/chain-run.ts:145` `GH_CALLS`: it stands. The export stood at the base, read by the file's own `callKind` and stand-in, and the diff added four keys to it.
- `unreached` `apps/desktop/test/screenshots-check.ts:35` `CHECK_FAILED_TEXT`: it stands. The view's wait for the failure's text reads it in its own file, and only its `export` reaches nothing, which costs nothing a case relies on.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. The export stood at the base, read by the file's own list of shots, and the diff added `check-failed` to it.

The new cases were read against their groups: each of `check-failures.test.ts`, `check-output.test.ts`, `pull-request-find.test.ts` and `view-check-output.test.ts` covers a function the diff adds, and the cases added to `daemon-pull-request.test.ts`, `repositories.test.ts`, `gh-stand-in.test.ts` and `view-line.test.ts` each hold a behaviour no earlier case of the file held.

The suite stands `unverified` for this round. The round ran its probe and its break and no suite, and the broad run is the orchestrator's. Once the findings are closed, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|
| The `add` operation on *A pull request that changes the window carries its screenshots* says the scene writes its file "beside the stand-in for `gh`", and its Korean edition says "`gh` 대역 옆에". The view writes `sample-gh.check-failed` in the daemon's run folder (`apps/desktop/test/screenshots-check.ts:27`), as the sentence of the view `merge-conflict` in the same section says of its file, while the stand-in stands in `apps/desktop/test/fixtures/sample-gh/`. | `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:176`, `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/frame/design.md:180` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a turn's start of up to 50 reads of outputs at once (`CHECKS_KEPT`), each up to three calls of `gh` in a row, stays within G9's 100 requests at once beside the watch's reads, and within what the person's Mac spends on that many `gh` processes. No frame row bounds how many reads of outputs run at once, and the round measured none. | `apps/desktop/src/daemon/daemon-pull-request.ts:609-621` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` of a clone at the target, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_upstream.test.ts`, a probe that makes a bare remote with `main` and `release/v0.8.0`, cuts `feat/70-x` from `origin/release/v0.8.0` with `git worktree add -b`, and calls `branchRefs`, `pushedAs` and `belonging` on it | The case passed. It printed `{"remotes":["origin"],"lines":["refs/heads/feat/70-x\torigin\trefs/heads/release/v0.8.0"]}`, `pushedAs: release/v0.8.0`, and `belonging` gave the listed pull request whose head is `release/v0.8.0`. The probe's temporary folders were removed. |
| In `apps/desktop` of the same clone, `OWLERY_BACKGROUND=1 agentic mutate src/daemon/daemon-pull-request.ts --replace '        this.readOutputs();' '' --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail=1 -t 'P4, P5'" --timeout 900 --out <scratch>/mutants-b1`, `<scratch>` being the round's scratch directory: the break of the seam between the watch's turn and the reads of outputs | `red: the cases failed against the mutation (exit 1)`. The case `stores a check failed at the head as an event … (P4, P5, P7, P8)` failed after 30 s, its read of the output never made. The clone's file stood restored after the run. |
