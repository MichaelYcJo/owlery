# Review round 1: 1797483333-a-merge-pull-request-case-fails-in-one-broad-run-of-two

```iadd
target: c64e94f14 against origin/release/v0.10.1
```

This is the work item's first round, so it carries no fact from an earlier round. `<clone>` below is a `git clone --no-local` of the worktree at `c64e94f14` in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in.

## Findings

### 1. The stand-in's new case checks what a noted call prints and writes, but not the exit code that A5 promises

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/github-stand-in.test.ts:17-28`, `apps/desktop/test/github-stand-in.test.ts:35-41`, `agentory/threads/1797483333-a-merge-pull-request-case-fails-in-one-broad-run-of-two/gaps.md`
evidence: executed: in `<clone>`, the last line of the stand-in's script (`apps/desktop/test/github-stand-in.ts:56`) changed to read the exit code from the case's folder when the call runs (`exit "$(cat "$d/$k.exit" 2>/dev/null || echo 0)"`), then `node scripts/test-in-electron.mjs test/github-stand-in.test.ts` in `<clone>/apps/desktop`: 1 passed, after which the line was restored; read `apps/desktop/test/github-stand-in.test.ts:17-28`, `:35-41`, `frame/design.md` A5
```

Why it matters: A5 of `frame/design.md` promises that a noted call "prints, writes and exits with the first answer". It names the case of *Scope* item 4 as the way to verify that promise. The case's helper `printed` (`apps/desktop/test/github-stand-in.test.ts:18-28`) resolves with `out` and `err` alone. It drops the code the child exited with, and neither of the case's answers sets an `exit`. A stand-in that reads its exit code after the note, which is the old order for that one field, therefore passes the case. The probe ran that break and the case passed. H2 lists `exit` among the fields a call takes before its note, and `githubStandIn`'s readers set exit codes: F8 starts from `{ err: "HTTP 502: Bad Gateway\n", exit: 1 }` (`apps/desktop/test/daemon-drafts.test.ts:122`). No case would catch a regression of the exit code's order. The `gaps.md` row on phase 2's mutants says that the `out` and the `err` are pinned, that the `hold` survived and that the `sleep` was not broken. It says nothing of the `exit`, so no record hands this field to a reader.

```ts
/** Runs the stand-in with the arguments and gives what it printed on each stream and the code it exited with, once it ends. */
function printed(gh: string, args: string[]): Promise<{ out: string; err: string; code: number | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(gh, args, { env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ out, err, code }));
  });
}

// in the case:
    gh.answer("repo view", { out: "first", err: "warned", exit: 3, sleep: 1 });
    // ...
    expect(await first).toEqual({ out: "first", err: "warned", code: 3 });
    expect(await printed(gh.gh[0], ["repo", "view"])).toEqual({ out: "second", err: "", code: 0 });
```

The new `code` check is shown red, as contract rule 15 asks, by the break this finding's probe ran. The `gaps.md` row on phase 2's mutants then names the `exit` as pinned beside the `out` and the `err`.

```iadd
verdict: fixed 472f9cf70
answer: `printed` in `apps/desktop/test/github-stand-in.test.ts` now returns the exit code, the first answer sets `exit: 3`, and the case asserts `code: 3` for the noted call and `code: 0` for the next. The `gaps.md` row of phase 2 names the `out`, the `err` and the `exit` as pinned. Shown red as the round's probe B broke it: `agentic mutate apps/desktop/test/github-stand-in.ts --replace 'cat "$t/exit" 2>/dev/null' 'cat "$d/$k.exit" 2>/dev/null' --tests "node apps/desktop/scripts/test-in-electron.mjs test/github-stand-in.test.ts"` printed `red: the cases failed against the mutation (exit 1)`, failing on the deep equality of the first call's answer (executed); no mutant survived. Narrow set: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/github-stand-in.test.ts test/daemon-drafts.test.ts` and `pnpm run typecheck` (executed, both passed at 472f9cf70). No phase record sentence is made false of HEAD. The change touches a test and a record row only, so `changelog.md` stays as it is.
```

## Confirmations

What matched: the change does what the issue asks for the case it names. Probe A ran G1's steps in `<clone>` with every `gh pr view` of the stand-in taking 1 s, set before the daemon restarts. With the base's wait for one call (`59a1f079e:apps/desktop/test/merge-pull-request-cases.ts`), the case failed with the issue's assertion: one `pr view` of the watch was noted after the case's count. With the branch's wait for the `done` of a `readLists` (`apps/desktop/test/merge-pull-request-cases.ts:50-56`), it passed, and no call came within 3 s of the press. The `done` comes only once the watch's turn that the request made due has ended (`apps/desktop/src/daemon/daemon-clients.ts:259-288`, `apps/desktop/src/daemon/daemon-pull-request.ts:356-387`). The next read is due 60 s later, and the client's wait of 30 s (`apps/desktop/scripts/state-bound.mjs:17`) is shorter than `listsWaitMs`, as H1 asks (executed, probe A; read).

What matched: for F8, the stand-in takes each call's answer before it notes the call (`apps/desktop/test/github-stand-in.ts:48-50`), so the call that `readWith` waits for answers with the permission set before it. That closes the path the issue's comment saw, `expected 2 to be 1` at the last assertion (`apps/desktop/test/daemon-drafts.test.ts:144`). In that path, the turn of MAINTAIN was queued behind the turn of null, which itself read MAINTAIN late, and it read the tags a second time after the first `expect` (read).

What matched: what worked before still works. The cases of the two press files send no request under the id 900 (`grep -n "900"` over them printed nothing). The extra `inbox` and `done` the helper's request leaves in the client's messages match no case's wait, since each case waits under its own id. The comments reads that start at a turn's end are left out of `calls()` (`apps/desktop/test/chain-run.ts`, `ghStandInAt`). No `pressing` world stores a failed check, so no read of an output follows `done`. The archived case and the case of no `gh` get their `done` at once, because the watch follows nothing for them (`daemon-pull-request.ts:361`) (executed: the grep; read).

What matched: the seams the diff touches are broken or held by a claim of the build. Seam 1 is the helper's call into `answerReadLists`. The build's three mutants of `agentic mutate` survived, and they are read here as claims. Probe A ran the base's wait against slow reads, and that wait is a weaker form of the build's first break (no wait at all); it failed. A case that pins H1 is a `rejected` row of `frame/plan.md` *Alternatives considered*, and its grounds hold: the second read lands in the window only where the hello comes after the first read started, and forcing that needs a hook into `pressing` before the client connects. Seam 2 is `githubStandIn` against its readers. The build's `agentic red` against `59a1f079e` and its `out` and `err` mutants are read as claims, and probe B found the `exit` gap of finding 1 (executed, probes A and B; read).

What matched: the helper and the new case act on states they read and not on time, as `skills/code-review/when-a-case-acts.md` asks. `pressing` presses after the daemon's `done`. The new case changes the answer only after it reads the first call's note through `until` with the harness's bound, and the stand-in's `sleep: 1` is the child's own wait and not the case's. A3 holds: `pressing` throws with the answer's message where the answer is no `done` (`apps/desktop/test/merge-pull-request-cases.ts:56`) (read).

What matched: the two `gaps.md` rows that hand the reading to the proofer hold. The helper meets H1 and A3 as read above. The stand-in copies the `hold` with the other fields before the note (`apps/desktop/test/github-stand-in.ts:49`). A held call appends its process id to `held` after the note, as H2 states (`:52`) (read).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file takes a line here. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0, so no candidate takes a line here.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 2 says the stand-in's header comment and its doc of `GhAnswer` and `answer` state the new order. The build changed the header comment and the doc comment of `githubStandIn` (`apps/desktop/test/github-stand-in.ts:7-9`, `:35`). The doc of `GhAnswer` (`:24`) is unchanged, and `answer` has no doc comment of its own. | `frame/design.md` *Scope* |
| The row of #1342 says phase 1's build merges the release branch and runs the two press files with #1342's cases under H1. Phase 1 was built on `59a1f079e` with no merge, because #1342 had no pull request then. The run with #1342's cases falls to the merge of the base after #1342 merges. | `frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the lint and the typecheck. The phase records name narrow runs and claim no broad run. The crafters' hand-backs, which carry the suite's `unverified` label, are not in the tree. | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | the orchestrator |
| The branch has not merged `origin/release/v0.10.1` since `59a1f079e`, and the base has taken three commits since then (#1421, #1424, #1427). None of them changes a file this work changes. The press reads `apps/desktop/src/daemon/github.ts`, which the base changes in two lines. This round reviewed the branch against its own merge base. | `routing.md` | the orchestrator |
| A7, the later broad gates of the release's work items, for both G1's case and F8. These gates run after the merge. | `gaps.md` `## Not verified` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_press_race.test.ts` in `<clone>/apps/desktop`: G1's case built twice from a copy of `pressing` with `gh.answer("view", { seconds: 1 })` set before the daemon restarts, once with the base's wait for one call and once with the branch's `readLists` wait, each reading the calls 3 s after the press | 1 failed, 1 passed: the base's wait failed with `expected [ [ 'pr', 'view', …(3) ] ] to deeply equal []`, and the branch's wait passed |
| `node scripts/test-in-electron.mjs test/github-stand-in.test.ts` in `<clone>/apps/desktop`, with the stand-in's last line reading `exit` from `$d/$k.exit` at the call's run in place of the copy, then restored | 1 passed: the case did not fail on the break (finding 1) |
