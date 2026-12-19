# Review round 1: 1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer

```aicd
target: 71e49dd32 against origin/release/v0.11.0
```

This round read issue #1477 through `gh issue view`, `routing.md`, the diff of the branch against `origin/release/v0.11.0` and the code it calls, then the frame, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`. It is the first round, so it carries no earlier round's coordinate. It carried two facts of the phase record as claims and did not run them again: the run of the twenty consumer files that `node apps/desktop/scripts/tests-reading.mjs` printed, and the breaks of the calls from `answer`, `write` and `fail` into `apps/desktop/test/stand-in-answers.ts`. Its own runs took place in a clone of the target made under its scratch directory, written `<clone>` below, with its own install.

## Findings

### 1. No case fails where a stand-in notes a call before it takes the call's answer

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/stand-in-answers.test.ts:39-48`, `apps/desktop/test/stand-in-answers.test.ts:56`, `apps/desktop/test/stand-in-answers.test.ts:84`, `apps/desktop/test/github-stand-in.test.ts:36-47`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts test/github-stand-in.test.ts` in `<clone>/apps/desktop` with the note moved above the take in each of the three stand-ins, then the probe `test/test_tmp_order.test.ts` at the target and against the same three breaks (rows 1 to 3 of `## Probes`)
```

Why it matters: the order is what the issue asks to change. *Scope* items 1, 2 and 4 of `frame/design.md` promise that each stand-in takes its whole answer before it notes the call. The new cases do not hold that order. The cases of `issueGh` and `releaseGh` hold the call at its first `cat` (`apps/desktop/test/stand-in-answers.test.ts:39-48`). That `cat` runs after both the take and the note, whichever comes first. So a case that sets the next answer at that hold reads only that the parts were taken before the print. The case of `githubStandIn`'s order (`apps/desktop/test/github-stand-in.test.ts:36`) holds the call by a `sleep` part that runs after both steps too.

This round moved the line that appends the note above the take in `issueGh` (`apps/desktop/test/creation-issues-cases.ts:49-50`), in `releaseGh` (above `apps/desktop/test/release-gh.ts:52`) and in `githubStandIn` (`apps/desktop/test/github-stand-in.ts:51-52`). All five cases of the two files passed. Under those breaks, a case that waits for a call in `calls()` and sets the next answer before the call's `readlink`, `mv` or `exec 3<` runs gives the noted call the new answer, which is the race issue #1477 names.

A hold at the first outside command each stand-in runs once its note stands does fail on them. The probe `test_tmp_order.test.ts` held `cat`, `readlink` and `mv` once the stand-in's `calls` file held a line. It passed its three cases at the target. Against the three breaks it failed all three, because the held command was the take's own `readlink` or `mv`, and the answer set during the hold reached the noted call.

Claimed, at `changelog.md:8`: "New cases hold the order." The three breaks above pass every case. The fix below makes that sentence true, so the changelog needs no edit of its own. The *Removes* row of `frame/design.md` claims the same of the case at `apps/desktop/test/github-stand-in.test.ts:36`, and the fix makes that claim true as well.

The fix takes the place of `heldCat` in `apps/desktop/test/stand-in-answers.test.ts`. Its two callers at lines 56 and 84 pass `join(dirname(gh.gh[0]), "calls")`, which needs `dirname` from `node:path`. The opening comment of the file, lines 7 and 8, then says that each case holds the call at the first outside command it runs after its note. The order case of `apps/desktop/test/github-stand-in.test.ts:36` takes the same hold in place of its `sleep: 1` part. The fix pass chooses where the helper stands so both files import it. Every case is shown red against the note-first break of its stand-in, as the probe was.

```ts
/**
 * A folder under `base` with a `cat`, a `readlink` and a `mv` that hold the
 * first of their calls run once the stand-in's `calls` file holds a note,
 * until `release` or until the folder is gone, and then do what the command
 * does; `arrived` says that such a call came. A stand-in that takes its answer
 * before its note runs its take unheld and is held at its first print; one
 * that notes first is held inside its take, so an answer set at the hold
 * reaches the noted call. The release is also a cleanup.
 */
function heldAfterNote(base: string, calls: string): { bin: string; arrived: () => boolean; release: () => void } {
  const bin = join(base, "held-after-note");
  const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
  mkdirSync(bin);
  for (const [name, real] of [["cat", "/bin/cat"], ["readlink", "/usr/bin/readlink"], ["mv", "/bin/mv"]] as const) {
    standIn(join(bin, name), `if [ -s '${calls}' ] && [ ! -e '${arrived}' ]; then /usr/bin/touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; fi\nexec ${real} "$@"`);
  }
  const release = () => writeFileSync(released, "");
  cleanups.push(release);
  return { bin, arrived: () => existsSync(arrived), release };
}
```

```aicd
verdict: fixed 0a3fb3cbe
answer: The finding holds against *Scope* items 1, 2 and 4 of `frame/design.md` and the issue. The hold stands in the new test helper `apps/desktop/test/held-after-note.ts#heldAfterNote`, which both `stand-in-answers.test.ts` and `github-stand-in.test.ts` import; it holds the first `cat`, `readlink` or `mv` a call runs once the stand-in's `calls` file holds a note, which opens the window between the note and the take where the note comes first. The cases of `issueGh` and `releaseGh` take it in place of `heldCat`, and the order case of `githubStandIn` takes it in place of its `sleep: 1` part; the opening comments of both files say so. Each case was seen red with `agentic mutate` on its stand-in's note moved above its take: `issueGh` (`agentic mutate apps/desktop/test/creation-issues-cases.ts --replace "<the take and the note>" "<the note and the take>"`, "red: the cases failed against the mutation (exit 1)", the case of an issue's read at its first answer with `out: 'second'`), `releaseGh` (mutant 1 of the call below in finding 2, the case of the release's list at its first answer, which took the fail set during the hold), and `githubStandIn` (`agentic mutate apps/desktop/test/github-stand-in.ts --replace "<the take and the note>" "<the note and the take>"`, "red: the cases failed against the mutation (exit 1)", the case of the order at its first answer with `out: 'second'`). No mutant survived. The changelog's bullet "New cases hold the order" was reworded to say what the cases now hold, beside the two cases of finding 2. `trail/phases/phase-1.md` states that the cases of `issueGh` and `releaseGh` hold the call "at its first `cat`"; it stands as it reads of `d0bab35e0`, and HEAD holds them at the first outside command after the note.
location: `apps/desktop/test/held-after-note.ts`, `agentory/threads/1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer/changelog.md`
```

### 2. The two surviving mutants of the release stand-in's own rewrites can be held, and no case holds them

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/stand-in-answers.test.ts`, `apps/desktop/test/release-gh.ts:60`, `apps/desktop/test/release-gh.ts:63`
evidence: executed `agentic mutate apps/desktop/test/release-gh.ts --replace '> "$d/milestones.json.$$" && mv -f "$d/milestones.json.$$" "$d/milestones.json"' '> "$d/milestones.json"' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_make.test.ts'" --cwd <clone>`, and the same probe at the target (rows 4 and 5 of `## Probes`)
```

Why it matters: *Scope* item 3 of `frame/design.md` promises that the list a `make` writes and the description a `describe` writes each stand whole by one rename, and row 7 gives that promise to the consumer files' runs. The phase record shows that those runs cannot fail on it. Mutants 3 and 4 of `release-gh.ts`, which write the list and the description in place, survived them.

The phase record gives the reason that no case was written: "no stand-in first on `PATH` can hold a call between the two, and a case would read the moment only by chance." The first half is true of a write in place. The rename the code makes, however, runs the outside `mv`, and a `mv` first on `PATH` holds the `make` at the moment its new list is written and not yet renamed. The probe `test_tmp_make.test.ts` held the `mv` whose arguments name `milestones.json`. During the hold, it ran a list call, which printed the earlier list whole. It then released the hold and read the new list. The probe passed at the target. Against the in-place write it failed every time, because that write runs no `mv` and the hold never came. A case built this way holds the promise on every run, so both mutants can be held, and the reason in the record does not hold.

The same shape holds the description. The hold falls on the `mv` whose arguments name `description` (`apps/desktop/test/release-gh.ts:60`), and a `describe` call stands in for the `make`. This round did not run that variant, and it says so: `read`, not `executed`.

The fix adds a case to `apps/desktop/test/stand-in-answers.test.ts`, shown red against the in-place mutants 3 and 4 of the phase record. Its last sentence then replaces the first paragraph of `gaps.md` *Not done*.

```ts
it("answer a list read while a make renames its new list into place with the list before it, whole, and the next list with the list the make wrote", async () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = releaseGh(made.base);
  const before = [milestone(4, "Goal: releases")];
  gh.write("milestones.json", before);
  const bin = join(made.base, "held-mv");
  const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
  mkdirSync(bin);
  standIn(join(bin, "mv"), `case "$*" in *milestones.json*) /usr/bin/touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done ;; esac\nexec /bin/mv "$@"`);
  cleanups.push(() => writeFileSync(released, ""));
  let done = false;
  const making = printed(gh.gh[0], ["api", "repos/{owner}/{repo}/milestones", "-X", "POST", "-f", `title=${TITLE}`, "-f", "description=D"], bin).then((result) => ((done = true), result));
  // A write in place runs no `mv`, so the make ends with no hold and the case fails here.
  await until(() => (existsSync(arrived) || done ? true : undefined), "the make at the rename of its list");
  expect(existsSync(arrived)).toBe(true);
  const list = ["api", "repos/{owner}/{repo}/milestones?state=all&per_page=100"];
  expect(await printed(gh.gh[0], list)).toEqual({ out: JSON.stringify(before), err: "", code: 0 });
  writeFileSync(released, "");
  expect((await making).code).toBe(0);
  expect(JSON.parse((await printed(gh.gh[0], list)).out)).toEqual([milestone(33, TITLE)]);
});
```

The case needs `TITLE` from `./release-gh` beside `milestone` and `releaseGh`.

```aicd
verdict: fixed 0a3fb3cbe
answer: The finding holds: the rename of each rewrite runs the outside `mv`, so a `mv` first on `PATH` opens the window, and row 7 of `frame/design.md` owes no case but forbids none. Two cases were added to `apps/desktop/test/stand-in-answers.test.ts` through a local helper `heldMv`: "answer a list read while a make renames its new list into place" holds the make at the `mv` that names `milestones.json`, reads the list before it whole and the made list after; "keep the description a change wrote whole while the next change renames its new text into place" holds a second change of the description at the `mv` that names `description`, reads the first text whole and the second after. The make case takes the proofer's form without its `-f description=D` argument, so that it holds the list alone. Seen red: `agentic mutate apps/desktop/test/release-gh.ts --replace "<the note-first break>" ... --replace '> "$d/milestones.json.$$" && mv -f "$d/milestones.json.$$" "$d/milestones.json"' '> "$d/milestones.json"' --replace '> "$d/description.$$" && mv -f "$d/description.$$" "$d/description"' '> "$d/description"' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts'"` printed "agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict"; mutant 2, the list written in place, failed the make case and mutant 3, the description written in place, failed the description case, each at `expect(held.arrived()).toBe(true)`. No mutant survived. The first paragraph of `gaps.md` *Not done*, which said no case holds the rewrites, was removed. `trail/phases/phase-1.md` says "Mutants 3 and 4 survived, and no case was written for them" and that no stand-in first on `PATH` can hold the call; the second half was false of its own commit, and HEAD holds a case for each.
location: `agentory/threads/1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer/gaps.md`
```

### 3. A read of an issue's milestone in the release stand-in reads its answer after it notes the call

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/release-gh.ts:65`, `apps/desktop/test/release-gh.ts:56`
evidence: read `apps/desktop/test/release-gh.ts:27-31`, `apps/desktop/test/release-gh.ts:52-56`, `apps/desktop/test/release-gh.ts:65`, `apps/desktop/test/daemon-releases.test.ts:212`
```

Why it matters: issue #1477 asks that each of the three stand-ins answer a noted call with the answer that stood when the call was noted. *Scope* item 2 of `frame/design.md` has a call of `releaseGh` read "the file it answers from" before it appends its note. The call of the kind `milestone`, `issue view <n> --json milestone`, answers from whether `in-<n>` stands, and it tests that file at line 65, after the note at line 56. A case can set that answer with `write("in-<n>", "")`, as `apps/desktop/test/daemon-releases.test.ts:212` does. A case that waited for that call's note and then wrote `in-<n>` would change what the noted call answers.

Claimed, at `apps/desktop/test/release-gh.ts:29-31`: "a call takes its fail, its hold, its gate and the file it answers from before it notes itself". Line 65 reads `in-<n>` after the note. The fix below makes the comment true, so the comment needs no edit. No case can hold the call between the two steps: the milestone's arm runs only shell builtins after the note, so no stand-in first on `PATH` reaches it. The fix pass therefore says so in its answer, and the next round reads the order, as rows 5 and 6 of *User scenarios & acceptance* are read.

```ts
      'o=""; if [ -n "$file" ] && [ -e "$d/$file" ]; then exec 3< "$d/$file"; o=1; fi',
      // Whether an issue stands in the milestone is the answer of its read, so it is taken before the note too.
      'm=""; if [ "$key" = milestone ] && [ -e "$d/in-$3" ]; then m=1; fi',
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      // ...
      '  milestone) if [ -n "$m" ]; then printf \'{"milestone":{"number":33,"title":"release: 0.8.0"}}\'; else printf \'{"milestone":null}\'; fi ;;',
```

```aicd
verdict: fixed 0a3fb3cbe
answer: The finding holds against *Scope* item 2 of `frame/design.md` and the doc comment of `releaseGh`. A call of the kind `milestone` now tests `in-<n>` into `inside` before its note and answers from `inside` after it. The class was read from the stand-in's text at HEAD, each arm after the note: `list`, `describe`, `make`, `issues` and `view` print from the descriptor opened before the note, a fail, a hold and the gate are taken before it, `edit` only writes `in-<n>`, and `milestone` was the one arm that read after it; `issueGh` and `githubStandIn` read only the folder `takeAnswer` resolved before the note. No case opens the window: after the note the `milestone` arm runs only shell builtins, before the fix as after it, so no stand-in first on `PATH` can hold the call between the take and the print, and no case was written in the race's name. The unit the fix adds was broken with `agentic mutate apps/desktop/test/release-gh.ts --replace '[ -e "$d/in-$3" ]; then inside=1; fi' '[ -e "$d/in-$3" ]; then inside=""; fi' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts'"`, which printed "red: the cases failed against the mutation (exit 1)", the case "takes a release branch and an open milestone that already stand" failing with an `issue edit 8` it should not make. No mutant survived; the move of the read back after the note is the race no case opens, which the next round reads as the finding says.
```

## Confirmations

What matched: the change does what issue #1477 asks for every kind of call but the one in finding 3, read at `apps/desktop/test/creation-issues-cases.ts:46-55`, `apps/desktop/test/release-gh.ts:51-70` and `apps/desktop/test/github-stand-in.ts:46-58`. `issueGh` and `githubStandIn` read their answer's link once with `readlink` before the note and then read only parts of a folder that nothing writes into again (`apps/desktop/test/stand-in-answers.ts:34-57`). `releaseGh` spends a fail by a `mv` that one call alone wins, checks the hold, takes the gate, and opens the file it answers from on descriptor 3, all before the note. The case at `apps/desktop/test/github-stand-in.test.ts:50` holds the issue's third stand-in, which could answer with parts of two answers, and the phase record shows it red against the base.

What matched: what worked before still works for the consumers, read. The `make` arm now prints a newline after the milestone, and `apps/desktop/src/daemon/milestones.ts:61-65` parses that output as JSON, which ignores the newline. A read of one issue now takes `view-<n>` where an answer with any part stands, where the base took it only where its `out` stood. Each consumer sets `view-8` with an `out` (`apps/desktop/test/daemon-creation-issues.test.ts:336`, `apps/desktop/test/daemon-creation-issues.test.ts:410`), so none reads the difference. A read of an issue with no file prints `cat`'s words and exits 1, as the base's `cat` did. No file of the folders reads the copies `call.XXXXXX` that the diff removes, by `git grep` over `apps/desktop/test`.

What matched: the new cases drive the stand-in `gh` as a subprocess, so this round read them by `skills/code-review/when-a-case-acts.md`. Each act and read stands on a state the case waits for through `until`, which is the hold's `arrived` file with the note in `calls()`, or on the awaited end of the call. None stands on a span of time.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, run at the target, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it named no file to judge.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, run from the repository's top at the target, printed no line and exited 0, so it named no case to judge. Read against its group, each new case covers something its group does not. The case at `apps/desktop/test/stand-in-answers.test.ts:67` holds row 4's fall back of `view-<n>` to `view` once `view-<n>` is set with no part. No other case of `issueGh` sets an answer of no part, and the phase record shows that case red under mutant 3 of `stand-in-answers.ts`.

What matched: the publication of an answer stands in its own module, as *Scope* item 5 and the `chosen` row of `frame/plan.md` *Alternatives considered* place it. Each of the three helpers calls `publishAnswer`, `publishFile` or `takeAnswer` and keeps no copy of their steps. The release stand-in's renames of its own list and description stand in its shell text, which *Scope* item 3 gives to that stand-in. The phase record answers the `left to the build` row on the form an answer takes, and the code agrees: no shell step replaces a link to a folder, so no `mv -h` is reached.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 6 asks for one new case for each of the three stand-ins, and the build adds a fourth, the fall back of `view-<n>`, which `trail/phases/phase-1.md` names as a departure. Behaviour does not change. | `frame/design.md` *Scope* |
| *Scope* item 7 has the opening comment of `apps/desktop/test/github-stand-in.test.ts` hold as it stands, and the build adds a sentence that names the file's new case. | `frame/design.md` *Scope* |
| Row 5 excepts only a fail of `releaseGh` from the answers a call ended before its note leaves standing. *Scope* item 2 has that call also take the gate of the list before its note, by its `mv` to `gated-<pid>`, so such a call spends the gate too. | `frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the crafter's hand-back labelled the broad suite `unverified` and named the orchestrator. The phase record names only its narrow runs and gives the broad suite no label. | `trail/phases/phase-1.md` | the orchestrator |
| The variant of finding 2 for the description, a hold on the `mv` whose arguments name `description`, was read and not run. | `apps/desktop/test/release-gh.ts:60` | the fix pass, which shows its case red against mutant 4 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts test/github-stand-in.test.ts` in `<clone>/apps/desktop`, with the note moved above the take in `creation-issues-cases.ts`, `release-gh.ts` and `github-stand-in.ts` through the `Edit` tool, then restored with `git checkout` | exit 0, 5 of 5 cases passed, so each of the three note-first breaks survived every case of the two files |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_order.test.ts` in `<clone>/apps/desktop` at the target | exit 0, 3 of 3 passed: a hold at the first outside command after the note leaves each stand-in's noted call with its earlier answer |
| The same command with the three note-first breaks of row 1 in place, then restored | exit 1, 3 of 3 failed, each with the answer set during the hold printed by the noted call |
| `agentic mutate apps/desktop/test/release-gh.ts --replace '> "$d/milestones.json.$$" && mv -f "$d/milestones.json.$$" "$d/milestones.json"' '> "$d/milestones.json"' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_make.test.ts'" --cwd <clone>` | red: the probe failed at `expect(existsSync(arrived)).toBe(true)`, since the write in place ran no `mv` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_make.test.ts` in `<clone>/apps/desktop` at the target | exit 0, 1 of 1 passed: a list read during the held rename printed the earlier list whole, and the list after it was the made milestone |
