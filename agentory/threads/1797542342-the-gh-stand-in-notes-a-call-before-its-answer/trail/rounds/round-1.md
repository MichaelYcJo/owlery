# Review round 1: 1797542342-the-gh-stand-in-notes-a-call-before-its-answer

```iadd
target: 75aca2f26 against origin/release/v0.10.2
```

This first round carried no fact from an earlier round, since none stands. It read issue #1444, the diff of `apps/desktop/test/chain-run.ts` and `apps/desktop/test/gh-stand-in.test.ts`, and the cases of the test files that set answers of the stand-in, before it opened the frame. The name of the case at `apps/desktop/test/gh-stand-in.test.ts:210` says the call "notes its process id once `calls` lists it", and its `until` waits for both `calls()` and `heldBy(1)` together, so it does not pin that order. The order is the one the stand-in had before the change (`apps/desktop/test/chain-run.ts:271`), and no finding is opened for the name.

## Findings

### 1. A call ended by the daemon's close before its count leaves its body and the held mark to the next call of the same number

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/chain-run.ts:263`, `apps/desktop/test/chain-run.ts:269-272`, `apps/desktop/test/gh-stand-in.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1444_r1.test.ts` in `apps/desktop` (the probe of `## Probes`); read `apps/desktop/test/chain-run.ts:263-274`, `apps/desktop/src/daemon/github.ts:178-192`
```

Why it matters: A6 of `frame/design.md` *User scenarios & acceptance* promises that a call ended while it takes its answer leaves nothing a later call takes. The code does not keep it. The daemon ends a call under way with SIGTERM to its process group (`apps/desktop/src/daemon/github.ts:182`), and the stand-in's trap at `apps/desktop/test/chain-run.ts:263` only lets the lock go. A call ended before `echo "$n" > "$d/count"` (line 272) has not written the count, so the next call takes the same number `n`. Two things the ended call wrote under that number then stand for the next call:

- `body-$n` (line 269). The change moved the copy of the `--body-file` into the lock, before the count. Before the change the copy came after the count and after `trap - TERM`, so a call ended before its count wrote no body. The probe ended a `gh pr edit 1 --body-file note.md` after its body copy, then ran `gh pr view 1`. `bodies()` gave `["the ended call's body\n"]` for the `pr view`, which named no body file. The change introduced this.
- `held-taken` in the answer's folder (line 271), and `held-$n` where the call reached it. The probe set `view` held, ended the first `gh pr view 1` after it took the held mark, then ran a second `gh pr view 1`. The second call answered at once with exit 0, and `heldBy(1)` gave null: the ended call used up the hold, so the call the case means to hold is not held. A `held-$n` left behind would hold the next call of any kind until a `released-<kind>` of its own kind. The old code had the same window (`rm "$a.held"; echo $$ > "$d/held-$n"` before the count), so this part predates the change, but A6 names it.

The *Verifiable how* cell of A6 says "the lock's cases of `gh-stand-in.test.ts` run as before". Those cases hold a call before it takes the lock and never end one inside it, so no case holds A6. The probe shows a case can open the window: a `cat` or `touch` stand-in first on `PATH` that blocks after its write, as the case at `apps/desktop/test/gh-stand-in.test.ts:191` already does for `cat`.

The fix takes back, in the trap, what an uncounted call noted under its number and the held mark it took. The trap compares the count with `n`, under the lock the call holds, so it leaves a counted call's notes alone. `n` and `taken` are set empty first, so a value from the environment is never read. The precondition: the trap runs only while the call holds the lock, as it does now (it is cleared at `trap - TERM`).

```ts
      'n=""; taken=""',
      // A daemon's close ends the calls under way, the comments read it starts after a read among them, so a call ended while it holds the lock lets it go, or every later call would wait for it. A call ended before the count names it also takes back its body, its held process id and the held mark it took, so the next call, which takes the same number, takes nothing of it.
      'trap \'[ "$(cat "$d/count" 2>/dev/null)" = "$n" ] || rm -f "$d/body-$n" "$d/held-$n" ${taken:+"$taken"}; rmdir "$d/lock"; exit 143\' TERM',
      // ... lines 264-270 as they stand ...
      'if [ -e "$r/held" ] && [ ! -e "$r/held-taken" ]; then taken="$r/held-taken"; touch "$taken"; echo $$ > "$d/held-$n"; fi',
```

The case it owes, in `apps/desktop/test/gh-stand-in.test.ts`, is the probe's two cases with assertions: a `cat` stand-in that copies the body file and then waits, SIGTERM to the call's group, then a `gh pr view` and `bodies()` equal to `[null]`; and a `touch` stand-in that marks `held-taken` and then waits, SIGTERM to the call's group, then a second `gh pr view` that `heldBy(1)` names and that answers only after `release("view")`. Each is seen red against `apps/desktop/test/chain-run.ts` at 75aca2f26. The fix pass also rewrites the *Verifiable how* cell of A6 and the row of `gaps.md` `## Not verified` to name the case.

```iadd
verdict: fixed be455ee33
answer: The finding held; the trap of `ghStandIn` in `apps/desktop/test/chain-run.ts` now takes back, for a call whose count is not its number, its `body-<n>`, its `held-<n>` and the held mark it took (`taken`), and `n` and `taken` start empty. I applied the paste-ready trap after reading it against the script: the count is read under the lock the call holds, so a counted call keeps its notes, and a call ended before `n` is set removes only names ending in `-`, which nothing writes. The case "leaves no body to the next call when the daemon's close ends a call after its copy of its body and before its count" ends a call with SIGTERM to its process group after its `cat` of the body file, and runs `gh pr view`; the case "holds the next call of a kind when the daemon's close ends a call after it took the held mark and before its count, as the held call that was meant" does the same after a `touch` of the held mark, and reads that `heldBy(1)` names the next call and that it answers only after `release("view")`. Both were seen red by running the cases against the stand-in at 0b16fdbe7 before the trap was edited (not through `agentic red`), giving `expected [ 'The ended call\'s body.\n' ] to deeply equal [ null ]` and a 30 s timeout waiting for the held call, then green after the trap (10 of 10 in `test/gh-stand-in.test.ts`). The A6 cell of `frame/design.md` and the row of `gaps.md` `## Not verified` now name them. No mutation run: the unit is a line of a test helper's script, and the one removal no case turns red is `held-$n` in the trap: a call ended after `echo $$ > "$d/held-$n"` and before the count needs a signal between two builtins, which no stand-in on `PATH` can hold, so no case opens that window; the removal stays as the proofer's design for it. The narrow set after the fix ran at be455ee33: the 64 files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` prints, 64 files and 617 cases passed; `OWLERY_TEST_SLOW=1` on `test/gh-stand-in.test.ts`, `test/daemon-merge-pull-request.test.ts` and `test/chain-pull-request.test.ts` passed 59 cases, and `pnpm run typecheck` exited 0. The agentory/config.json holds no `Fast checks` key, so none ran.
```

### 2. No case holds that a call's body stands once the count lists the call, though a case can open that window

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-run.ts:269`, `apps/desktop/test/gh-stand-in.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` in `apps/desktop` against the break that moves the copy of the `--body-file` back after `trap - TERM` (the row of `## Probes`)
```

Why it matters: A3 of `frame/design.md` promises that `bodies()` gives a call's body once `calls()` lists it, and *Scope* item 3 moved the copy before the count for that. The round moved the copy back after the count, where it stood before the change, and every case of the stand-in's own file passed. So nothing holds the move, and a later edit of the script can undo it without a red case. A case that reads `bodies()` once `calls()` lists a call can then read null for it (G3 of `frame/design.md`).

The *Verifiable how* cell of A3 says no case drives it "since no state a case reads opens the window between the count and the copy". The case at `apps/desktop/test/gh-stand-in.test.ts:191` opens such a window with a `cat` first on `PATH`, and the same tool opens this one. The case below holds the call in the copy of its body. Against the stand-in at 75aca2f26, `calls()` lists nothing while the copy waits, and the body stands once the call is listed. Against the break, `calls()` lists the call while the copy waits, and `bodies()` gives null for it.

```ts
  it("lists a call only once the text of its `--body-file` stands", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    // The call's `cat` of the body file copies it and then waits at a mark, so the call stands inside its copy of the body.
    const bin = join(made.base, "bin");
    const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
    mkdirSync(bin);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The body.\n");
    standIn(join(bin, "cat"), `case "$*" in *note.md) /bin/cat "$@"; touch '${arrived}'; while [ ! -e '${released}' ]; do /bin/sleep 0.02; done; exit 0 ;; esac\nexec /bin/cat "$@"`);
    const edit = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], bin); // NAME NOT IN TREE: `startedView` with the arguments given
    await until(() => (existsSync(arrived) ? true : undefined), "the call in its copy of the body");
    expect(gh.calls()).toEqual([]);
    writeFileSync(released, "");
    await until(() => (gh.calls().length === 1 ? true : undefined), "the call counted");
    expect(gh.bodies()).toEqual(["The body.\n"]);
    await edit;
  });
```

The fix pass also rewrites the *Verifiable how* cell of A3 in `frame/design.md`, and the row of `gaps.md` `## Not verified`, which names A3 among the rows no case drives.

```iadd
verdict: fixed be455ee33
answer: The finding held. The case "lists a call only once the text of its `--body-file` stands" in `apps/desktop/test/gh-stand-in.test.ts` holds a `pr edit --body-file` call in its copy of the body with a `cat` first on `PATH` that waits at a mark, reads that `calls()` lists nothing there, and that `bodies()` gives the text once the call is released and listed. It is green against the stand-in as it stood, and red against the break that moves the two lines of the body copy back after `trap - TERM`: the failing line is `expect(gh.calls()).toEqual([])`, `expected [ [ 'pr', 'edit', …(3) ] ] to deeply equal []`, the line of the order it pins. The file was restored after the break and the file's 10 cases pass. I wrote the case in the helper `startedCall`, the proofer's `startedView` taking the arguments, as a name the test file adds. The A3 cell of `frame/design.md` and the row of `gaps.md` are rewritten; the row now names A4 and A5 alone.
```

## Confirmations

What matched: the change does what issue #1444 asks. A call that no held answer holds reads the link `answer-<kind>` under the lock before the count (`apps/desktop/test/chain-run.ts:270-272`), and a held call reads it again after its release (line 277). The case at `apps/desktop/test/gh-stand-in.test.ts:191` holds a counted call at its answer's `seconds`, sets the next answer, and reads the first answer unchanged. Read.

What matched: what worked before still works, for the held arm and for the answers the cases set. Each `answer` writes a new folder and moves the link to it with a rename (`apps/desktop/test/chain-run.ts:331-349`), and a call keeps the folder it read, so a held mark, a later `answer` that drops the hold, and a `release` before the hold behave as the files `$a.held` and `released-<kind>` did. The search for cases that set an answer within four lines after a wait on `calls()`, `heldBy` or `until` printed 33 places (executed, an `awk` over the files that name `ghStandIn`), and none sets an answer meant for a non-held call already counted. That search is a sample: a case that waits further up, or through a helper, escapes it, and the builder's run of the 64 files that read `chain-run.ts` is the claim for the rest.

What matched: the tests protect the change, except as findings 1 and 2 state. The build's red of the case at line 191 against `ce5ac83ed`, and its mutant that drops the re-read after the release, hold A1 and A2. The round's own break of the body's place is in `## Probes`.

A3 of `frame/design.md` holds in the script: the body copy stands before the count (`apps/desktop/test/chain-run.ts:269-272`), though no case holds it (finding 2). A4 holds: a call reads the link once into `r`, the folder it names is complete before the rename, and nothing writes into it again. A5 holds: each call keeps its own `r`. A6 does not hold (finding 1).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` printed that no file grew past the guide of 800 lines, so no file is judged. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case is judged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite: no broad run was taken by this round, so it stands `unverified` | the whole suite | the orchestrator, at its broad run after the rounds |
| The three files of the layer `app` that set answers of the stand-in, which only the builder's run of the 64 files reached | `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1444_r1.test.ts` in `apps/desktop`, a probe of two cases that end a call with SIGTERM to its group inside the lock, after its body copy and after its held mark, then run a second call | Both cases ran. The first printed `{"code":143,"secondCode":0,"calls":[["pr","view","1"]],"bodies":["the ended call's body\n"]}`. The second printed `{"code":143,"second":"ended 0","calls":[["pr","view","1"]],"heldBy1":null}`. The probe file was removed after the run. |
| `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` in `apps/desktop`, with `apps/desktop/test/chain-run.ts` broken by an edit that moves the two lines of the `--body-file` copy back after `trap - TERM`, restored after the run | `Test Files  1 passed (1)`, `Tests  7 passed (7)`: no case failed. `git status --porcelain` printed nothing of the code after the restore. |
