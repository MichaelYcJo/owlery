# Review round 1: 1796342848-a-repository-cannot-name-the-inspectors-it-accepts

```iadd
target: d87ff34d against origin/release/v0.4.0
```

The round read the branch against `origin/release/v0.4.0` at `b092afeb`, the merge base, which is the release branch as the merge `e5b4d201` took it. That covers the build's commits of phase 1 (`36a825c0`, `884f3061`) and phase 2 (`19e5d3ab`, `8e6770bf`, `ade819cc`, `04f77afc`), the records `6d19f9e8`, `e6c5c403` and `1d16a8a9`, and the orchestrator's fold `d87ff34d`. The release branch has since taken other work, and a later round reads that merge. This is the work item's first round, so no fact is carried from an earlier one. Every coordinate below was opened at `d87ff34d`. #348's frame was read where it stands in this tree, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md`, for its H3, H4 and H5.

## Findings

### 1. The check's reader reads an object as the list and a constant that is no JSON as JSON, so the check and the daemon judge one list apart

```iadd
severity: must
kind: handover mismatch
location: `pr-check/lib/config.py:691`, `pr-check/lib/config.py:705`, `apps/desktop/test/pr-check.test.ts:495`, `apps/desktop/test/accepted-inspectors-cases.ts:39`
evidence: executed `python3 -B -I <scratch>/test_tmp_object_value.py pr-check/lib` and `node <scratch>/test_tmp_object_value.mjs` over `apps/desktop/src/daemon/accepted-inspectors.ts` bundled by esbuild; executed the same two readers over `{"Accepted inspectors": ["m"], "Pad": NaN}`; read `pr-check/lib/config.py:69`, `pr-check/lib/config.py:145`, `apps/desktop/test/pr-check.test.ts:491`
```

Why it matters: H1 says the key "holds a JSON array of strings" and that "a key that does not read is each case of acceptance row 6, and it is never read as absent". Acceptance row 14 says "the check's reader and the daemon's read each input of rows 1, 2 and 6 to the same answer". Two inputs break both.

First, an object value. `pr-check/lib/config.py:691` parses every object into `Members`, which `pr-check/lib/config.py:69` declares as a subclass of `list`. So the test at `pr-check/lib/config.py:705`, `isinstance(listed, list)`, passes an object. The probe printed what follows:

- `{"Accepted inspectors": {}}` reads in the check as `((), None)`, an empty list that accepts no module. A ready pull request then fails titled `Not cleared: inspected by owl-chain, which the repository does not accept`, where H4 gives the title of a list that does not read. The daemon reads the same text as `unread: "array"` and refuses every work item, naming why.
- `{"Accepted inspectors": {"m": true}}` reads in the check as the member case. Its sentence says "holds a JSON string among its members", since `json_type` (`pr-check/lib/config.py:145`) names a `(key, value)` pair a string. The daemon reads it as `unread: "array"`, "holds a JSON object".

Second, a constant that is no JSON. Python's `json.loads` reads `NaN`, `Infinity` and `-Infinity`, and `JSON.parse` refuses them. For `{"Accepted inspectors": ["m"], "Pad": NaN}` the check answers `(('m',), None)` and clears an inspection by `m`. The daemon answers `unread: "parse"` and stops every work item of the repository. That text does not parse as JSON, so row 6 has it refused, and the check reads it.

The cases do not see either. The input "an object for the array" stands in `apps/desktop/test/accepted-inspectors-cases.ts:39`. The case in `apps/desktop/test/pr-check.test.ts` checks the check's answer only by `toContain(UNREAD_SAYS[...])`. `UNREAD_SAYS.array` (`apps/desktop/test/pr-check.test.ts:495`) is "`Accepted inspectors` holds a JSON ". The member sentence holds those same words, so the check's wrong case passes as the right one. No input holds an empty object or a constant.

The class is what makes the two readers answer apart on one text: the parser's grammar and the type tests. Those were listed by reading each step of `accepted_inspectors` beside `acceptedInspectors`. The parse, the type of the top, the key count, the type of the value, the type of each member and the grammar of each name differ at the two places above and nowhere else. A case that turns a value into an object or a list, as `Members` does, is one of them. A JSON spelling the two parsers read differently beyond the constants, such as a lone surrogate in a string, was not probed, so that list is a sample. The other readers of `pr-check/lib/config.py` read `NaN` the same way, and this diff did not change them.

```python
def refuse_constant(name):
    """Refuses `NaN`, `Infinity` and `-Infinity`, which Python's reader takes
    and JSON does not, so the check reads as JSON only what the daemon's
    `JSON.parse` reads."""
    raise ValueError(f"{name} is no JSON value")


def accepted_inspectors(text):
    ...
    try:
        parsed = json.loads(
            text.removeprefix(BOM), object_pairs_hook=Members, parse_constant=refuse_constant
        )
    except ValueError as exc:
        return None, f"`{CONFIG}` does not parse as JSON ({exc}), so `{ACCEPTED_KEY}` cannot be read"
    ...
    listed = found[0]
    # `Members` is a list too: an object is no array of names.
    if isinstance(listed, Members) or not isinstance(listed, list):
        return None, (
            f"`{ACCEPTED_KEY}` holds a JSON {json_type(listed)}, and its value "
            "is an array of module names"
        )
```

```ts
// apps/desktop/test/accepted-inspectors-cases.ts, beside "an object for the array"
  { is: "an empty object for the array", text: configWith({ [KEY]: {} }), names: null, unread: "array" },
  { is: "a constant JSON does not hold", text: `{ "${KEY}": ["m"], "Pad": NaN }\n`, names: null, unread: "parse" },

// apps/desktop/test/pr-check.test.ts, UNREAD_SAYS: words the member sentence does not hold
      array: ", and its value is an array of module names",
```

```iadd
verdict: fixed c7edd8ae
location: `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/gaps.md`
answer: The class was listed by taking each step of `accepted_inspectors` and `acceptedInspectors` apart (the text's decoding, the parse, the top's type, the key count, the value's type, each member's type, the name's grammar), and for the parse by the deviations from strict JSON that the "Standard Compliance and Interoperability" section of Python's `json` documentation names, each probed under Python 3.12 to 3.15 and Node (`test_tmp_parsers.py`, `test_tmp_parsers.mjs` in the fix pass's scratch). Fixed: an object as the value, by `isinstance(listed, Members)` without a new name; `NaN`, `Infinity` and `-Infinity`, gathered by `parse_constant=constants.append` and refused as a text that does not parse, naming the constant; an integer of more digits than Python turns into an `int` (4300 by default), which Python refused and `JSON.parse` reads, by `parse_int=float`. Read alike by both and now held by a shared input: a lone surrogate escape for a name (`name`), an object among the members (`member`). Read alike and left with no new input: a byte order mark, a key written twice, a key spelt with escapes, digits outside ASCII, which both refuse, and invalid UTF-8, which both decode to U+FFFD (`errors="replace"` in the check's `git`, `utf8` in the daemon's `execFile`). Left apart: a text nested past the interpreter's recursion limit, which Python 3.12 and 3.13 end on with `RecursionError` and 3.14 and `JSON.parse` read; gaps.md `## Not done` holds why. The shared inputs gain the three constants, the 5000-digit integer, the empty object for the array, the object among the members and the lone surrogate; the check's case holds `UNREAD_SAYS.array` by the words the member sentence does not hold, the JSON type the daemon's sentence names (`typeNamed`), and the sentence `(-Infinity is no JSON value)`. Seen red against the old reader, at "NaN beside the list: expected [ 'm' ] to deeply equal null". `agentic mutate pr-check/lib/config.py` over the case: 5 mutants (no `parse_constant`, no `parse_int`, `if False` for the constants, the constant's sentence, no `Members` test), 5 red, none survived. Run after the fix: the 88 files of the narrow set, exit 0.
```

### 2. H5, the changelog and the fold's judgment say a step that starts nothing is not refused, and the build refuses `cleared` where it rests and leaves `models` unrefused

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/design.md:94`, `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/changelog.md:9`, `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/plan.md:95`, `apps/desktop/src/daemon/daemon-chain-run.ts:310`, `apps/desktop/test/chain-workflow.test.ts:459`
evidence: executed `git grep -n -F -e 'resting step' -e 'a rest, which starts nothing' -e 'a rest starts nothing' -e 'and no rest' d87ff34d -- apps agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts README.md README.ko.md docs`; read `apps/desktop/src/daemon/daemon-chain-run.ts:311`, `apps/desktop/src/daemon/daemon-chain-run.ts:338`, `apps/desktop/src/daemon/daemon-pull-request.ts:205`, `apps/desktop/src/daemon/chain-command-setup.ts:256`, `apps/desktop/src/daemon/chain-command-here.ts:200`
```

Why it matters: the fold `d87ff34d` rewrote H5 to say "in the daemon's chain a step that would start a session or a command stops before it starts, and a resting step (`reviewed`, `framed`, `unplanned`), which starts nothing, is not refused". It kept "at each step and in each subcommand where #348's H5 refuses a module the loader refuses". The build differs from both clauses. The inspector, the settle and a person reading the release notes act on these sentences.

The guard at `apps/desktop/src/daemon/daemon-chain-run.ts:311` runs at every step but `reviewed`, `framed` and `unplanned`, so it runs at `cleared`. `cleared` starts something only where a pull request is owed. At `apps/desktop/src/daemon/daemon-pull-request.ts:205`, `runPullRequest` returns at once where the routing sends the work to no pull request, or where the stored open pull request already carries the head. The step at `apps/desktop/src/daemon/daemon-chain-run.ts:338` then rests on `clearedSays` or `pullRequestOpenSays`. So a cleared work item whose pull request is open, or whose route goes to no pull request, shows "stopped" with H5's sentence once the base's list leaves its module out. That is a resting step which starts nothing, refused. The build's choice agrees with *Scope* item 7 ("Owlery's chain refuses that work item's next step") and with acceptance row 10. The sentences are what is wrong.

The chain command's `models` (`apps/desktop/src/daemon/chain-command-setup.ts:256`) reads the workflow through `workflowHere` (`apps/desktop/src/daemon/chain-command-here.ts:200`). That loads the module, so #348's H5 refuses a module the loader refuses in `models`. H5's clause "in each subcommand where #348's H5 refuses" then has `models` refuse under the list, and it does not. Phase 2's record calls this a choice: "`models` reads no base and writes nothing". No party breaks on it, since `owed` at the route refuses next. H5 is a handover, though, and it names a subcommand the build does not refuse.

The search printed the frame's H5, the changelog's line 9, the judgment of the fold in `frame/plan.md`, the phase record, the comment at `apps/desktop/src/daemon/daemon-chain-run.ts:310` and the name of the case at `apps/desktop/test/chain-workflow.test.ts:459`. The phase record is no record a later step acts on, so the fix does not owe it. The search is by wording, so a sentence that says the same in other words escapes it. The text below assumes finding 3 is fixed in the code. Where finding 3 is answered by folding row 10 instead, the pane's clause keeps `owed` at a step that hands a stage, `gate` and `inspect`.

```text
frame/design.md, H5, the part after "with #348's H5 ends:":
in the daemon's chain every step but the rests `reviewed`, `framed` and `unplanned` stops before any session or command starts, `cleared` among them whether or not it opens the pull request, and in the chain command `owed` at each step that hands a stage and at `cleared`, `gate`, `inspect` and `body` end refused and write nothing; `models`, which reads no base and writes nothing, refuses nothing of the list.

changelog.md, line 9, the second sentence:
In the daemon's chain every step stops but the rests `reviewed`, `framed` and `unplanned`, `cleared` among those that stop whether or not it opens the pull request; the step stops with a sentence that names the module, the key, the file and the base, by its name and its commit, with the names the list accepts.

frame/plan.md, the judgment of 2026-12-04 on the fold, its sentence on H5:
H5 said the step stops at every step, and the build refuses every step but the rests `reviewed`, `framed` and `unplanned`, `cleared` among them whether or not it opens the pull request.
```

```ts
// apps/desktop/src/daemon/daemon-chain-run.ts:310
        // No step starts under an inspector module the base's list of accepted inspectors leaves out, or under a list that does not read; the rests `reviewed`, `framed` and `unplanned` start nothing, and `cleared` is stopped even where it opens no pull request (acceptance row 10 of #352).
```

The case name at `apps/desktop/test/chain-workflow.test.ts:459` says "and no rest". It reads "and none of the rests `reviewed`, `framed` and `unplanned`" after the fix.

```iadd
verdict: fixed 9b30baa2
answer: The fix pass changed what stands outside the frame at `57129c66`: changelog line 9, the guard's comment in `daemon-chain-run.ts` and the daemon case's name now say that every step but a park and the rests `reviewed`, `framed` and `unplanned` is refused, `cleared` among them. The orchestrator's fold `9b30baa2` rewrote H5 to name the steps and subcommands the build refuses (`owed` at a stage's step and at `cleared`, `gate`, `inspect`, `body`; not `models`), and the plan's row of the earlier fold to match.
```

### 3. Acceptance row 10's refusal of the pull request's opening holds in the daemon alone, and no case holds it there

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain-command-stages.ts:266`, `apps/desktop/src/daemon/chain-command-stages.ts:552`, `apps/desktop/test/chain-command-workflows.test.ts:171`, `apps/desktop/test/chain-workflow.test.ts:459`
evidence: read `apps/desktop/src/daemon/chain-command-stages.ts:266`, `apps/desktop/src/daemon/chain-command-stages.ts:552`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:79`, `apps/desktop/src/daemon/daemon-chain-run.ts:311`, `apps/desktop/test/chain-workflow.test.ts:459`, `apps/desktop/test/chain-command-workflows.test.ts:171`
```

Why it matters: acceptance row 10 says "A step after the inspection, the opening of the pull request and the merge among them, is refused as row 3 says where the list now leaves the module out". H2 and *Scope* item 3 place Owlery's chain in the daemon and in a pane. The rule this work adds says the same: the chain refuses "in the daemon and in a pane".

In a pane, `owed` at `cleared` returns `{ step: "cleared", … }` at `apps/desktop/src/daemon/chain-command-stages.ts:266` before `acceptedHere` runs. The role bundle's *inspection* skill (`apps/desktop/role-bundle/skills/inspection/SKILL.md:79`) then has the session "run `body` and hand the file its `body` names to `gh pr create --body-file`". `body` (`apps/desktop/src/daemon/chain-command-stages.ts:552`) reads no list either. So the base can drop the module after the inspection, and a pane still opens the pull request. The check then fails it, so nothing merges. The promise is still not kept in one of the chain's two launches. The phase record says "`start`, `round`, `fix-pass`, `route` and `body` record what a stage already handed". `body` hands no stage and records none: it writes the body the pull request opens with.

In the daemon the guard at `apps/desktop/src/daemon/daemon-chain-run.ts:311` covers `cleared`, and no case holds that. The daemon's case of row 10 (`apps/desktop/test/chain-workflow.test.ts:459`) stops the gate after a commit of the base made during the round. The pane's case (`apps/desktop/test/chain-command-workflows.test.ts:171`) refuses `owed`, `gate` and `inspect`. The guard's mutant "never true" fails every case. A mutant that leaves `cleared` out of the guard fails none.

```ts
// apps/desktop/src/daemon/chain-command-stages.ts:266
  if (step.is === "cleared") {
    // The opening of the pull request is a step after the inspection, which the base's list refuses as every other step (acceptance row 10 of #352).
    await acceptedHere(at, base);
    return none({ step: "cleared", round: step.round, commit: step.at });
  }

// apps/desktop/src/daemon/chain-command-stages.ts, `body`, after `const at = declared(await here(context));`
  // The body opens the pull request, so it is refused where the base's list leaves out the work item's module (acceptance row 10 of #352).
  await acceptedHere(at, await baseHere(context, at, undefined));
```

The cases, described: in `apps/desktop/test/chain-command-workflows.test.ts:171`, after `inspect` is refused under `[]`, a commit of `main` that names `m` lets `inspect` record the verdict. A second commit of `main` that leaves `m` out then has `owed` refuse at `cleared` and `body` refuse, each with `refusalSays`, and `body` writes no file. In `apps/desktop/test/chain-workflow.test.ts:459`, or a case beside it, the work item runs to its cleared verdict under a list that names `m` with the routing `open the pull request`. A commit of the base then leaves `m` out, and the chain stops at `cleared` with H5's sentence before `runPullRequest` starts. Each case is seen red with `cleared` taken out of the guard it names.

The doc comment of `owed` names the steps that refuse, and it gains `cleared`. The doc comment of `body` gains the refusal. `frame/design.md` H5 changes by finding 2's text.

```iadd
verdict: fixed f61a6051
location: `apps/desktop/src/daemon/chain-command-here.ts`, `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/changelog.md`
answer: In a pane `owed` reads the base's list at `cleared` before it prints the step, and `body` reads it after its own refusal of a branch with no verdict and before it writes the file; the doc comments of `owed`, `body` and `acceptedHere`, the header of `chain-command-here.ts` and the changelog's line 9 name both. Gap of the frame, filled: `body` read no base, so it now reads the one `owed` reads (`baseHere`), and refuses too where `baseHere` refuses (no base named and no round record, a branch that left its base, another work item's unmerged commit); the reader is the next round. The pane's case of row 10 runs to the verdict under a list that names `m`, then a commit of `main` leaves `m` out, and holds that `owed` and `body` refuse with `refusalSays` and that no `pull-request-body.md` is written; seen red in the merge's run before the fix, at `chain-command-workflows.test.ts:212`, where `owed` printed `{"step":"cleared",…}`. A case of the daemon leaves `m` out while the inspection runs under the route `open the pull request`, and holds that the chain stops after the inspection with H5's sentence and that `gh pr create` is never called; it was seen red, before it was committed, on the mutant that adds `step.is !== "cleared"` to the guard (`agentic mutate src/daemon/daemon-chain-run.ts`, red at "expected [ 'rested', … ] to deeply equal [ 'stopped', … ]", the mutant having opened "Pull request #1"). `agentic mutate src/daemon/chain-command-stages.ts`: the refusal at `cleared` and the one in `body` taken out, 2 mutants, 2 red, none survived. On the real path the built `dist/chain.js`, run through a launcher as `pane-chain.ts#launcherText` writes it in a repository under the fix pass's scratch, ran `start`, `owed`, `round`, `gate` and `inspect` to `{"step":"cleared",…}` under a base that accepts `m`; after a commit of `main` that leaves `m` out, `owed` and `body` each exited 1 with H5's sentence naming `main at 589263f`, and no body file stood. `trail/phases/phase-2.md` line 27 says `body` records what a stage already handed and that `owed` refuses only where it hands a stage; HEAD has `owed` refuse at `cleared` and `body` refuse. Run after the fix: the 88 files of the narrow set, exit 0.
```

### 4. The rule `## Rule changes` adds to `docs/iadd.md` repeats the paragraph the branch writes into `README.md`, so the rule keeps two homes after the settle

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/design.md:113`, `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/design.md:118`, `README.md:67`, `README.ko.md:67`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`; read `README.md:67`, `README.ko.md:67`, `agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/design.md:113`
```

Why it matters: the chain check printed this notice at the `to` of the second operation of `## Rule changes`:

> agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/frame/design.md:113  this `to` repeats a passage of `README.md`: 13 of its runs of 15 words stand there, one of them "a repository names the inspector modules it accepts, and an inspection by another module clears"

The settle writes that `to` into `docs/iadd.md` *The inspection and its check*. `README.md:67`, which phase 1 wrote by *Scope* item 5, opens with the same bold sentence. It restates the rule's clauses in nearly its words: `owl-chain` accepted only where listed, no key accepting every module, the branch judged by the list it has not merged, a list that does not read refused and never read as absent, and a check from before the rule reading no list. After the settle, a change of the rule has two places to edit, and the one the settle does not write drifts. `README.ko.md:67` and the Korean `to` at `frame/design.md:118` repeat each other the same way. The check printed no notice there, and reading the two finds the same clauses.

*Scope* item 5 and acceptance row 13 ask the README for "a paragraph that says where the list stands, how the check reads it and what a check of an earlier version does". They do not ask for the rule's own sentences. So the README keeps those three facts and links to the rule for the rest, and the `to` stays as the frame wrote it. The text below holds no run of 15 words of the `to`. Its Korean twin follows the same cut.

```markdown
**A repository can name the inspector modules whose inspections clear its pull requests.** It writes their names under the key `Accepted inspectors` of `agentory/config.json`, as an array such as `["owl-chain"]`, and the check reads that array on the pull request's base branch, at the commit the check is judged against. [docs/iadd.md](docs/iadd.md#the-inspection-and-its-check) states what the list accepts and refuses. A workflow that fetches a check older than the list runs one that does not read it, until the workflow moves to a later check. The two titles above name each refusal.
```

```markdown
**저장소는 자기 PR을 통과시킬 수 있는 검수자 모듈을 밝힐 수 있습니다.** 그 이름들을 `agentory/config.json`의 키 `Accepted inspectors`에 `["owl-chain"]` 같은 배열로 쓰고, 검사는 그 배열을 PR의 기준 브랜치에서, 검사가 대조하는 커밋에서 읽습니다. 목록이 무엇을 받아들이고 거절하는지는 [docs/iadd.ko.md](docs/iadd.ko.md#검수와-그-검사)에 있습니다. 목록보다 앞선 검사를 받는 워크플로는 그 목록을 읽지 않는 검사를 돌리고, 워크플로가 더 나중의 검사로 옮겨질 때까지 그렇습니다. 위의 두 제목이 각 거절을 밝힙니다.
```

The Korean link names `docs/iadd.ko.md`, as `README.ko.md` links that file elsewhere. Neither paragraph changes a line that opens with `|` or `#`, so the two files keep the one count `scripts/documents-check.mjs` holds them to.

```iadd
verdict: fixed 4a7f23ba
answer: Both paragraphs are the round's text as written, read against row 13 (where the list stands, how the check reads it, what a check of an earlier version does) and against the sections they link, which hold the rule once the release's settle writes the `to`. `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, run again after the commit, printed no notice of a repeated passage at `frame/design.md:113` or anywhere else. `node scripts/documents-check.mjs` exited 0. The `to` of `## Rule changes` stands as the frame wrote it.
```

## Confirmations

What matched: H1's grammar in both readers for each input of `apps/desktop/test/accepted-inspectors-cases.ts` but the two of finding 1. `WORKFLOW_NAME` (`apps/desktop/src/daemon/workflow-repository.ts:38`) is anchored, and `MODULE_NAME.fullmatch` (`pr-check/lib/config.py`) matches whole. Both drop a doubled name, take off a byte order mark and count the key only at the top object. `topKeyCount` skips strings with their escapes before it counts a brace. Read, and executed by the unit run below.

What matched: H2 in the check. `accepted_list` reads `git show <baseline>:<home>/config.json` and never HEAD. It is read once, at the first work item whose newest verdict block `newest_verdict` returns, and never where none is judged. Read at `pr-check/skills/code-review/scripts/chain_check.py`, `judge` and `accepted_list`.

What matched: H2 in the chain. The daemon and the pane read the list at `base.reads`. `chain/standing.ts#baseOf` sets it to round 1's recorded base name once that record stands, and to the stored base branch or base commit before. So a moved base branch is read at its new tip at the next step, as row 10 asks. Read at `apps/desktop/src/daemon/chain/standing.ts:80` and `apps/desktop/src/daemon/daemon-chain-run.ts:302`.

What matched: H3 and H4. A block with no `inspector:` line is `no named module` and refused at its opening line. The titles are spelled as H4 gives them. `outcome` gives the list's two titles after the draft's and before the lapsed title, the list that does not read first. Each left-out module is named once, in the order the work items are judged. Read at `chain_check.py#module_judged` and `#outcome`, and executed by the cases of `apps/desktop/test/pr-check-post.test.ts` in the unit run below.

What matched: the fold's case files. The `check:` lines of `## Rule changes` name `apps/desktop/test/chain-command-workflows.test.ts` and `apps/desktop/test/chain-workflow.test.ts`, and the chain's cases of #352 stand there. `apps/desktop/test/chain-command-stages.test.ts` holds 792 lines, so the build's reason for leaving it holds. Every file the two `check:` lines name stands at `d87ff34d`. Executed with `ls` and `wc -l`.

What matched: the fold's resting steps, apart from finding 2. `reviewed`, `framed` and `unplanned` are not refused in the daemon. The case at `apps/desktop/test/chain-workflow.test.ts:459` rests on `reviewedSays(1)` under a list that leaves the module out. Read, and executed in the unit run.

What matched: the steps and subcommands that refuse in a pane, apart from findings 2 and 3. `owed` refuses before the route's prompt and before each stage's prompt, so a refusal leaves no prompt. `gate` refuses before its turn, and `inspect` refuses before it commits a verdict. `start`, `round`, `fix-pass`, `route` and `migrate` record or move what a stage already handed, and #348 refuses none of them. Read at `apps/desktop/src/daemon/chain-command-stages.ts` and `apps/desktop/src/daemon/chain-command-setup.ts`.

What matched: `FIRST_LIST_VERSION = "0.4.0"` (`apps/desktop/src/daemon/accepted-inspectors.ts:28`), the `left to the build` row whose reader is this round. `apps/desktop/package.json` holds `0.4.0` at the merge base `b092afeb` and on `origin/release/v0.4.0`, the release that carries this work. `readsList` is `!olderVersion(pinned, FIRST_LIST_VERSION)` (`apps/desktop/src/daemon/records-place.ts`), so a pin at `0.4.0` or later says nothing and an older pin says the sentence. The dialog writes it only where the daemon sent a list that is not `unset` and `readsList` is `false`, as rows 11 and 15 give. Executed with `git show <commit>:apps/desktop/package.json`, and read.

What matched: H6 and acceptance row 12. `readRecordsPlace` sends `inspectors` from the working tree's `config.json`: `null` where no root stands, and otherwise the reader's answer without its kind. `repositoryOf` and the comparison in `readRecords` hold the field. The dialog adds the line only where the daemon sent one. Read at `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/daemon-repositories.ts` and `apps/desktop/src/renderer/view/records.ts`.

What matched: the four Night watch shots under `screenshots/`. The dialog of a repository that holds every part shows "Accepted inspectors: `owl-chain`, `strict-review`, kept in `agentory/config.json` under `Accepted inspectors`" as its fourth line. The dialog that moves the check ends its paragraph with "The check of Owlery 0.0.4 does not read `Accepted inspectors`, so every inspector module clears a pull request there until the move." Both match acceptance rows 12 and 15 and the `docs/design.md` row "The check's mark on a repository's row" as the branch writes it. Read, as images.

What matched: no screenshot in Register or Desk is owed, which answers the row of `gaps.md` `## Not verified` that names this round. `docs/design.md` *A pull request that changes the window carries its screenshots* asks for "each other theme that draws the changed part differently". The new line is one more item of the list `records.ts` fills through `namedLines(words.holds, true)`, and the sentence is part of the text `say("records-move", …)` writes. `apps/desktop/src/renderer/themes.css` holds no rule for either element, so each theme draws them as it draws the lines beside them. Read at `apps/desktop/src/renderer/records.ts:49` and `apps/desktop/src/renderer/records.ts:53`, with a search of `themes.css`. The round did not run the screenshot run.

What matched: the seen-red claims of both phase records, read as claims. The mutants named in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` each cover a guard of the diff. The round did not run them again. Two gaps no mutant reaches are findings 1 and 3: the loose words of `UNREAD_SAYS.array`, and `cleared` in the guard.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the loop over a chain's steps alone. The branch's six lines are the step's guard, the field of its use and the line that keeps the step's reads, and the release branch's own growth to 857 lines is the later merge round's to judge.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the daemon's root that wires each subject by name. The branch's one line is the wiring of `inspectorAccepted`, beside the wiring of `inspectorUnchanged`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 26 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the branch's paths, other than `records-dialog.test.ts` and `role-bundle-app.test.ts`, which the round ran. Phase 2 claims they passed in the `test:app` run at `8e6770bf`. No path under `apps/desktop/src` or `apps/desktop/role-bundle` changed after it, and of the files of the layer `app` only `records-dialog.test.ts` did. The round did not run the 26. | `apps/desktop/test/` of the layer `app` | the orchestrator, by the broad gate |
| The whole suite, the repository-wide checks and the typecheck. | the repository | the orchestrator, by the broad gate |
| The merge of `origin/release/v0.4.0` after #653, #801, #700's first item and #349, which the spawn prompt gives to a later round. | the daemon's chain files | the round that reads that merge |
| JSON spellings the two readers may parse apart beyond the constants of finding 1, such as a lone surrogate in a string. Not probed. | `pr-check/lib/config.py#accepted_inspectors`, `apps/desktop/src/daemon/accepted-inspectors.ts#acceptedInspectors` | the fix pass of finding 1, which owes the class |

## Probes

| Command | Result |
|---|---|
| `python3 -B -I <scratch>/test_tmp_object_value.py pr-check/lib` | `{"Accepted inspectors": {}}` gave `((), None)`; `{"m": true}` and `{"owl-chain": "x"}` as the value each gave the member sentence "holds a JSON string among its members" |
| `node <scratch>/test_tmp_object_value.mjs`, over `src/daemon/accepted-inspectors.ts` bundled by `node_modules/.bin/esbuild` | each of the three texts gave `unread: "array"`, "holds a JSON object, and its value is an array of module names" |
| `python3 -B -I -c '<accepted_inspectors over {"Accepted inspectors": ["m"], "Pad": NaN}>' pr-check/lib`, and the daemon's reader over the same text | the check gave `(('m',), None)`; the daemon gave `unread: "parse"` |
| `node apps/desktop/scripts/tests-reading.mjs` over the 40 paths outside `agentory/threads/` that `git diff b092afeb..d87ff34d` changes | 181 test files: 153 of the layers `logic`, `process` and `pty`, and 28 of `app` |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 153 files>`, in `apps/desktop` at `d87ff34d` | exit 0: 151 files passed and 2 were skipped, 2563 cases passed and 5 were skipped |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/records-dialog.test.ts test/role-bundle-app.test.ts`, in `apps/desktop` at `d87ff34d` | exit 0: 2 files and 9 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 801 lines, 795 at the merge base, and `apps/desktop/src/daemon/daemon.ts` at 863 lines, 862 at the merge base |
