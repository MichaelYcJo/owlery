# Review round 1: 1795962752-the-daemon-reruns-only-what-a-change-touched

```iadd
target: c1f017b5 against release/v0.3.0
```

A finding round over the whole branch. The base is `origin/release/v0.3.0` at `8f2e6882`, which the branch merged at `759ba148`, so `git diff 8f2e6882 c1f017b5` is exactly what the branch's own commits and the two merges' resolutions changed. `72617357` holds no hand resolution (`git show` prints no combined hunk). `759ba148` holds one, in `apps/desktop/src/daemon/chain.ts`'s imports: it keeps `posix` from this branch and `LeftStep` from the base, and drops neither. The work item was held against the merged tree, the unsettled designs of #454, #453 and #455 among it. No earlier round stands, so nothing was carried: every coordinate below was opened this round.

## Findings

### 1. The policy documents keep "the inspected commit is the gate's commit", and no rule change rewrites it

```iadd
severity: must
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:85-196`, `docs/architecture.md:292`, `docs/architecture.ko.md:292`, `docs/product.md:92`, `docs/product.ko.md:92`
evidence: executed `git grep -n -F "is the commit of the newest run"`, `git grep -n -F "가장 새 실행이 가리키는 커밋이고"`, `git grep -n -F "whether the broad gate passed on that commit"` and `git grep -n -F "전체 검사가 그 커밋에서 통과했는지"` at `c1f017b5`; read `apps/desktop/src/daemon/chain.ts:801`, `apps/desktop/src/daemon/chain.ts:621-626`
```

Why it matters: *Scope* item 4 makes the inspected commit the newest commit that only the closing records follow. The code does that: `chain.ts:801` sets `inspected` to the gate's commit only where the trees differ in closing records alone, and otherwise to `newestCommitOutside(...) ?? head`, and `stepOwed` owes the inspection on it (`chain.ts:621-626`). Two policy sentences still state the old rule. `docs/architecture.md:292`, in *Records are committed to the repository*, says "The inspected commit is the commit of the newest run of `trail/gate.md`, and the round records at that commit are its rounds." `docs/product.md:92`, in *The inspection belongs to the product and looks the same everywhere*, says the inspection record holds "whether the broad gate passed on that commit". After S1, a decision's commit following the gate's run, both are false: the verdict names the decision's commit, and the gate passed on the commit before it. The settle writes only the sections `## Rule changes` names, and no operation of this design, of #454's or of any other design under `agentory/threads/` names either sentence: the four searches print these four lines and nothing in a design. So the policy root states the old rule against the code once the release settles. The searches are a sample on two phrasings per language (contract rules 12 and 19). Finding 2 lists what a search over code, the bundle and the check found of the same fact. The fix below covers each line the searches printed.

The fix adds four operations to `## Rule changes`, after the operation that changes *Records are committed to the repository*:

```markdown
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The inspected commit is the commit of the newest run of `trail/gate.md`, and the round records at that commit are its rounds.
  to: The inspected commit is the newest commit that only the closing records follow, at which the newest run of `trail/gate.md` holds, and the round records at that commit are its rounds.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검수한 커밋은 `trail/gate.md`의 가장 새 실행이 가리키는 커밋이고, 그 커밋에 있는 회차 기록이 그 검수의 회차입니다.
  to: 검수한 커밋은 마감 기록만 뒤따르는 가장 새 커밋, 곧 `trail/gate.md`의 가장 새 실행이 성립하는 커밋이고, 그 커밋에 있는 회차 기록이 그 검수의 회차입니다.
- change
  file: docs/product.md
  section: The inspection belongs to the product and looks the same everywhere
  from: | Inspection record | Which commit was judged against which base, whether the broad gate passed on that commit, the number of review rounds and the verdict. Also who judged it (which model, which rules version) | The product. It stays as a file in the user's repository |
  to: | Inspection record | Which commit was judged against which base, the commit the broad gate passed on and whether its run holds at the judged commit, the number of review rounds and the verdict. Also who judged it (which model, which rules version) | The product. It stays as a file in the user's repository |
- change
  file: docs/product.ko.md
  section: 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다
  from: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 그 커밋에서 통과했는지, 리뷰 회차 수, 판정. 그리고 누가(어느 모델, 어느 규칙 버전) 판정했는지 | 제품. 사용자의 저장소에 파일로 남음 |
  to: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 통과한 커밋과 그 실행이 판정한 커밋에서 성립하는지, 리뷰 회차 수, 판정. 그리고 누가(어느 모델, 어느 규칙 버전) 판정했는지 | 제품. 사용자의 저장소에 파일로 남음 |
```

```iadd
verdict: fixed b2e80f9e
answer: The framer's fold at b2e80f9e adds the four operations of the fix to `frame/design.md` `## Rule changes`, after the operation that changes *Records are committed to the repository*. The fix pass changed nothing of this finding. After the last fix commit, b0469567, the four searches of `evidence:` print `docs/architecture.md:292`, `docs/architecture.ko.md:292`, `docs/product.md:92` and `docs/product.ko.md:92`. Those lines stand until the settle, which rewrites them from the `from:` lines at `frame/design.md:180`, `:185`, `:190` and `:195`. The searches also print those `from:` lines and this record's own lines.
```

### 2. The inspector's definition, two refusals of the check and a docstring still say the gate passed on the branch's head

```iadd
severity: should
location: `apps/desktop/role-bundle/agents/inspector.md:4-6`, `pr-check/skills/code-review/scripts/chain_check.py:1970-1975`, `pr-check/skills/code-review/scripts/chain_check.py:2004-2008`, `apps/desktop/test/pr-check.test.ts:1216`, `apps/desktop/test/pr-check.test.ts:1227`, `apps/desktop/src/daemon/chain.ts:92-97`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/trail/phases/phase-1.md:17`
evidence: executed `git grep -n -F "broad gate has passed on the"` and `git grep -n -F "may change with the gate still holding"` at `c1f017b5`, and the joined-line search of Probes row 4; read `apps/desktop/role-bundle/agents/inspector.md:4-6`, `pr-check/skills/code-review/scripts/chain_check.py:1974`, `pr-check/skills/code-review/scripts/chain_check.py:2006`, `apps/desktop/src/daemon/chain.ts:93-94`
```

Why it matters: each sentence tells a reader the old order.

- The inspector's `description`, which the harness shows the session that starts an inspector, says one is started "after the review rounds settle and the broad gate has passed on the branch's head". After S1 the inspector is started on a head the gate never ran on.
- The check prints "the inspector's stage of Owlery's daemon writes it once the broad gate has passed on the branch's head" where no `inspection.md` stands (`chain_check.py:2006`), and the same clause ends `NO_VERDICT_BLOCK` (`chain_check.py:1974`). A person reads either to learn what is owed. Under the new order the inspection is written once the gate's newest run holds at the head, and that run may stand at an earlier commit. `pr-check.test.ts:1216` and `:1227` pin both texts.
- The docstring of `CLOSING_RECORDS` defines the closing records as "the files a commit after the broad gate's commit may change with the gate still holding". Every path outside the gate's input now has that property too, so the definition no longer names what sets the closing records apart.

This is also a finding on the method. `phase-1.md:17` says "The read of the range against HEAD corrected two statements in `731be052`". That read printed HEAD's text of `inspector.md`, `chain_check.py` and `chain.ts`, each a file `ca9f98ec` changed, and the account names none of these sentences. The searches are a sample. The joined-line search over every tracked `.md`, `.ts`, `.py`, `.mjs`, `.json` and `.yml` file outside `agentory/threads/` also printed the sentences finding 1 covers, the ones `frame/design.md` already rewrites, and two comments of test cases, which this record names in its prose. The check's two sentences were found by `git grep` alone, since the joined-line search cannot read a string split across Python literals. The fix covers each line printed outside those groups.

```diff
--- a/apps/desktop/role-bundle/agents/inspector.md
+++ b/apps/desktop/role-bundle/agents/inspector.md
   The final, independent guarantor of the Owl Chain. One is started for each
-  run of the inspection, after the review rounds settle and the broad gate has
-  passed on the branch's head. It audits every party's account against the
+  run of the inspection, after the review rounds settle and while the broad
+  gate's newest run holds at the branch's head. It audits every party's account against the
--- a/pr-check/skills/code-review/scripts/chain_check.py
+++ b/pr-check/skills/code-review/scripts/chain_check.py
     "and `Verdict:`, which the inspector's stage of Owlery's daemon appends "
-    "below the text already there once the broad gate has passed on the "
-    "branch's head"
+    "below the text already there once the broad gate's newest run holds at "
+    "the branch's head"
 )
@@
                 "git carries no inspection file: the inspector's stage of Owlery's "
-                "daemon writes it once the broad gate has passed on the "
-                "branch's head",
+                "daemon writes it once the broad gate's newest run holds at "
+                "the branch's head",
--- a/apps/desktop/test/pr-check.test.ts
+++ b/apps/desktop/test/pr-check.test.ts
 (lines 1216 and 1227: each expected text)
-... once the broad gate has passed on the branch's head
+... once the broad gate's newest run holds at the branch's head
--- a/apps/desktop/src/daemon/chain.ts
+++ b/apps/desktop/src/daemon/chain.ts
 /**
- * The closing records of a work item's directory: the files a commit after
- * the broad gate's commit may change with the gate still holding. The pull
- * request check holds the same list
+ * The closing records of a work item's directory: the files that may follow
+ * the commit an inspection names, and that are never input of the broad
+ * gate, whatever `Check inputs` names. The pull request check holds the same list
  * (`pr-check/skills/code-review/scripts/chain_check.py#CLOSING_RECORDS`).
  */
```

```iadd
verdict: fixed 12d8894c
answer: 12d8894c rewrites the four sentences in place, in the words of the paste-ready fix. The `description` of `apps/desktop/role-bundle/agents/inspector.md` now reads "while the broad gate's newest run holds at the branch's head", rewrapped. `NO_VERDICT_BLOCK` and the missing-`inspection.md` sentence of `chain_check.py` now read "once the broad gate's newest run holds at the branch's head". `CLOSING_RECORDS`' docstring in `chain.ts` reads "the files that may follow the commit an inspection names, and that are never input of the broad gate, whatever `Check inputs` names". The pins at `pr-check.test.ts:1254` and `:1265` (`:1216` and `:1227` at the target) now carry the new text. The case "says of a missing gate record, of one with no run, of a missing `inspection.md` and of one with no verdict..." was seen red against the old sentences, before the check changed: the received line held "once the broad gate has passed on the branch's head". It is green after the commit. After b0469567, `git grep -n -F "broad gate has passed on the"` and `git grep -n -F "may change with the gate still holding"` print this record's own lines alone. No case pins the inspector's `description` (`git grep -n -e "audits every party" -e "independent guarantor" -- apps/desktop/test apps/desktop/src` prints none). `role-bundle.test.ts`, a built-app file that reads the bundle, did not run, by the spawn's rule. `trail/phases/phase-1.md:17` stays as phase 1's record: a fix pass writes no phase record (`skills/implement/fix-pass.md` *The close blocks, last*), and this block, beside the finding, records the miss.
```

### 3. The check's gate arm passes a run behind HEAD where git refuses the default input's pathspec, since it never asks git of it

```iadd
severity: should
location: `pr-check/skills/code-review/scripts/chain_check.py:1883-1909`, `pr-check/skills/code-review/scripts/chain_check.py:1852-1872`, `pr-check/skills/code-review/scripts/chain_check.py:1076-1098`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/questions.md:14`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/changelog.md:9`
evidence: read `pr-check/skills/code-review/scripts/chain_check.py:406`, `pr-check/skills/code-review/scripts/chain_check.py:1081-1093`, `pr-check/skills/code-review/scripts/chain_check.py:1118-1121`, `pr-check/skills/code-review/scripts/chain_check.py:1865-1871`, `pr-check/skills/code-review/scripts/chain_check.py:1894-1898`, `pr-check/lib/config.py:601-604`, `apps/desktop/src/daemon/chain.ts:786-794`
```

Why it matters: the input a repository that declares nothing gets is one exclusion, `:(top,exclude,literal)<item>` (`config.py:601-604`), and so is the fallback for a declaration git refuses. `gate_input_read` asks git only of a declared list (`if declared and git(root, "diff", "--quiet", "HEAD", "HEAD", "--", *specs) is None`, `chain_check.py:1895`), so the default is never asked. Where git refuses it, `git()` answers None (`chain_check.py:406`). `follows` reads that as a commit that touched nothing (`(touched or "")`, `chain_check.py:1092`), and `since_run`'s `nul_paths(None)` is no path (`chain_check.py:1121`). `broad_gate` then returns no problem, and the arm passes a run behind HEAD with no line printed. Before this change the arm handed git no pathspec, so no git could refuse it. The daemon fails closed on the same refusal: `pathsBetween` throws, and the call in the `catch` (`chain.ts:793`) throws out of `standingOf`. So the claim "A declaration that does not read costs a run and never skips one" (`changelog.md:9`) holds only on a git that takes a list of exclusions alone. So does Q1's default (`frame/questions.md:14`), which says the check's run log names any refusal. For a repository that declares nothing, a refusal prints nothing. Contract rule 13: the arm's default rests on the platform's git and is unverified until that guarantee is removed. Q1 stays the measurement of whether the runner's git takes such a list. This finding is that the measurement's failure branch is silent and fails open. Probes row 1 shows git 2.54.0 taking the exclusion forms and refusing `:(nomagic)` the same way in each of the calls the readers make, so the precheck reads what the walks would read.

The fix asks git of whatever list the arm reads. Where git refuses the default, the arm reads with no pathspec and leaves the work item's directory out by its prefix, as it did before `Check inputs`. `follows` already reads `pathspecs=None` that way. The `under` named below stands at `chain_check.py:1032`. A case in `apps/desktop/test/pr-check.test.ts` that makes git refuse the list is owed, and the fix pass says how it shows that case red.

```python
    specs, unread = config.gate_input(read_record(root, rel), item)
    declared = unread is None and specs != config.default_gate_input(item)
    if declared and git(root, "diff", "--quiet", "HEAD", "HEAD", "--", *specs) is None:
        unread = GATE_INPUT_REFUSED.format(
            entry=config.GATE_INPUT_KEY, key=config.CHECK_INPUTS_KEY
        )
        specs, declared = config.default_gate_input(item), False
    # A git that refuses a list of exclusions alone (frame Q1 (b)) answers no
    # path to every walk, which would pass every run: read with no pathspec,
    # and leave the work item's directory out by its prefix.
    if not declared and git(root, "diff", "--quiet", "HEAD", "HEAD", "--", *specs) is None:
        specs = None
    # ... the notice as it stands ...
    return specs, declared


def since_run(root, sha, item, pathspecs, config):
    closing = closing_records(item)
    selected = () if pathspecs is None else ("--", *pathspecs)
    out = git(root, "diff", "--name-only", "--no-renames", "-z", sha, "HEAD", *selected)
    for path in nul_paths(out):
        if path not in closing and (pathspecs is not None or not under(path, item)):
            return ("moved", sha, path)
    # ... the config.json comparison as it stands ...
```

```iadd
verdict: fixed 12d8894c
answer: 12d8894c applies the paste-ready fix as the fold at b2e80f9e states it (`frame/design.md` *Data & interfaces*, `frame/questions.md` Q1 option (b)). `gate_input_read` now asks git about every list it reads, the default among them. Where git refuses the default, it returns None as the pathspecs. `follows` already reads None by the work item's path. `since_run` now reads None as a diff with no pathspec, and leaves out every path under the work item's directory as well as the closing records. So a run behind HEAD fails the gate arm as it did before `Check inputs`, and a record's commit leaves the arm holding. The new case in `apps/desktop/test/pr-check.test.ts` is "reads the change with no pathspec and leaves the work item's directory out by its path where git refuses a list of exclusions alone ... (Q1 (b))". Its stand-in `git` refuses with exit 128 every call whose pathspecs after `--` are all exclusions, and runs the real git otherwise. The case has three rows: no declaration with a source file's commit, no declaration with `decisions.md`'s commit, and a declared `[":(exclude)docs/"]` with a source file's commit. It was seen red against the check at the target, before 12d8894c: the first row received no line where the arm's refusal was owed, which is the silent pass this finding names, and the third row received its notice and no refusal. After the commit, `agentic mutate` turned the case red with each guard removed in turn: replacing `specs = None` with `pass` turned the first and third rows red, and replacing `(pathspecs is not None or not under(path, item))` with `True` turned the second row red on `decisions.md`. `pr-check.test.ts` ran whole after b0469567, and 35 cases passed. The daemon's half was not changed: there `standingOf` already throws git's words, as the finding reads. The line of `frame/questions.md:14` is the fold's, at b2e80f9e, and `changelog.md:9` now says what the check does where git refuses the default (b0469567). The new case stands at `apps/desktop/test/pr-check.test.ts:1017`, a path the finding's `location:` does not name.
location: `apps/desktop/test/pr-check.test.ts:1017`
```

### 4. The check's refusal says `Check inputs` "names none" where it names a declaration that does not read

```iadd
severity: should
location: `pr-check/skills/code-review/scripts/chain_check.py:1942-1948`, `pr-check/skills/code-review/scripts/chain_check.py:1883-1909`, `apps/desktop/test/pr-check.test.ts:952`, `apps/desktop/test/pr-check.test.ts:994`
evidence: read `pr-check/skills/code-review/scripts/chain_check.py:1894-1909`, `pr-check/skills/code-review/scripts/chain_check.py:1943-1948`, `apps/desktop/test/pr-check.test.ts:952`, `apps/desktop/test/pr-check.test.ts:994`
```

Why it matters: `broad_gate` picks the clause of its refusal from `declared` alone. Where the declaration does not read, or git refuses a pathspec of it, `declared` is False and the refusal ends "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` names none". `Check inputs` does name one. The notice beside it says it was not read. A person who reads the refusal is told the key is absent, and looks for it in the wrong place. The row "a declaration git refuses, and a commit of a source file (S6)" (`pr-check.test.ts:994`) pins that text through `UNDECLARED` (`:952`). *Scope* item 6 asks the refusal to name `Check inputs`, and this one names it wrongly. If finding 3's fix is applied too, the function returns `unread` beside its other values, and the two snippets join.

```python
def gate_input_read(root, home, item, notices=None):
    """`(pathspecs, declared, unread)` ... UNREAD is why the declaration was
    not read, or None where it was read or none stands ..."""
    # ... as it stands ...
    return specs, declared, unread


    # in broad_gate:
    specs, declared, unread = gate_input_read(root, home, item, notices)
    config = f"{home}/config.json"
    if declared:
        beyond = f"a path of the broad gate's input, which `Check inputs` of `{config}` names"
    elif unread is not None:
        beyond = (
            "outside the work item's records, the broad gate's input where "
            f"`Check inputs` of `{config}` does not read"
        )
    else:
        beyond = (
            "outside the work item's records, the broad gate's input where "
            f"`Check inputs` of `{config}` names none"
        )
```

```ts
  // apps/desktop/test/pr-check.test.ts, beside UNDECLARED, and in the row at line 994 in its place
  const UNREAD_INPUT = "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` does not read";
```

```iadd
verdict: fixed 12d8894c
answer: 12d8894c applies the fix in its own form. `gate_input_read` returns `(pathspecs, declared, unread)`, and `broad_gate` picks the clause from those values: "names" where the declaration was read, "names none" where no declaration stands, and "does not read" where one stands that does not read or that git refuses. The row "a declaration git refuses, and a commit of a source file (S6)" of the agreement case now expects `UNREAD_INPUT` in place of `UNDECLARED`. A new row, "a declaration that does not read, and a commit of a source file (S6)", pins the other unread branch. The third row of finding 3's case pins the clause where git refuses a declared list of exclusions alone. Against the check at the target, before 12d8894c, both rows of the agreement case were seen red, each receiving "names none". After the commit, `agentic mutate` replaced `("names none" if unread is None else "does not read")` with `"names none"` and turned the same two rows red. `pr-check.test.ts` ran whole after b0469567, and 35 cases passed.
```

### 5. The rule change that adds the key's paragraph repeats `CLAUDE.md`, and `CLAUDE.md` restates the paragraph's mechanism

```iadd
severity: should
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:100`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:115`, `CLAUDE.md:20`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/changelog.md:20`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline 8f2e6882 --root <the branch worktree> --worktree` (the plugin's script) at `c1f017b5`; read `CLAUDE.md:20`, `CLAUDE.md:3`
```

The chain check printed this notice:

```text
agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:100  this `to` repeats a passage of `CLAUDE.md`: 3 of its runs of 15 words stand there, one of them "runs once at the head the inspection reads and again only where code changed after"
```

Why it matters: the `add` to *Code runs the order, the orchestrator judges* ends "The owner set the rule on 2026-11-29, that the broad gate runs once at the head the inspection reads and again only where code changed after it, and issue #456 carried it into the daemon." `CLAUDE.md:20` keeps that rule in its own words, and the settle does not touch `CLAUDE.md`, so after the settle both state it. The sentence is history, and history goes to git and the work record (`skills/core/SKILL.md` *The rule a mechanism is kept against*). Its Korean twin (`design.md:115`) says the same thing, which no notice reads across languages. In the other direction, `a1dbbf7c` added to `CLAUDE.md:20` "and the daemon and the pull request check each ask git which paths changed". That is the mechanism the same `add` states ("the daemon and the pull request check each ask git which paths it selects"), and `CLAUDE.md:3` says a rule whose home is a policy document "stands there, and this file links to it rather than restating it". `changelog.md:20` quotes the `CLAUDE.md` sentence, so the fix pass owes that row the same edit.

```markdown
design.md:100, the add's `to:`, ends at: "... so the daemon and the check cannot match a path differently."
  (the sentence "The owner set the rule on 2026-11-29, ... carried it into the daemon." goes)
design.md:115, the Korean twin, ends at: "... 데몬과 검사가 경로를 서로 다르게 맞춰 볼 수 없습니다."
  (the sentence "주인은 2026-11-29에 ... 데몬에 옮겼습니다." goes)
CLAUDE.md:20: "For the broad gate, code is each path the `Broad gate` entry of `Check inputs` in `agentory/config.json` selects, and that file itself."
  (", and the daemon and the pull request check each ask git which paths changed" goes, and changelog.md:20's Change cell drops the same clause)
```

```iadd
verdict: fixed b0469567
answer: The design side, `frame/design.md:100` and `:115`, is the framer's fold at b2e80f9e: each `add` now ends at "... cannot match a path differently", and its Korean twin at "... 맞춰 볼 수 없습니다". b0469567 removes ", and the daemon and the pull request check each ask git which paths changed" from `CLAUDE.md:20`, and the same clause from the Change cell of `changelog.md:20`. The bullet now ends its new sentence at "and that file itself". The process row still links a1dbbf7c, the commit that made the change. The chain check's notice was not run again: it is the plugin's script, which this fix pass does not run, and the next round reads the `to:` lines.
```

### 6. Two policy documents state after the settle that a merge of the base owes the gate where it changed the gate's input

```iadd
severity: should
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:181`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:186`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:191`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:196`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline 8f2e6882 --root <the branch worktree> --worktree` (the plugin's script) at `c1f017b5`, and `grep -n -F "changed a path of the gate's input" agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md`
```

The chain check printed these notices:

```text
agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:161  this `to` repeats a passage of `docs/product.md`: 5 of its runs of 15 words stand there, one of them "says, and owes the broad gate at the merged head where the merge changed a"
agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/frame/design.md:181  this `to` repeats a passage of `docs/iadd.md`: 5 of its runs of 15 words stand there, one of them "says, and owes the broad gate at the merged head where the merge changed a"
```

Why it matters: after the settle, `docs/iadd.md` *How Owlery runs IADD* (the row of `design.md:161`) and `docs/product.md` *The inspection* (`design.md:181`) state the same rule in almost the same words. So do *Foundation: the inbox, ...* (`design.md:191`) and the Korean twins (`design.md:166`, `186`, `196`). The search prints each of these. #454's `to:` lines already held both statements, and this work extends both again, so the next change of the rule has to find all six. A fact has one source, and every other place links to it (`skills/core/SKILL.md` *The rule a mechanism is kept against*). The fix keeps the `docs/iadd.md` row and its Korean twin, the table of what Owlery does at each event, and has `docs/product.md` cite them. The search is a sample on one phrasing.

```markdown
design.md:181 to: A merge of the base keeps it or lapses it as [The three states, as Owlery reads them](iadd.md#the-three-states-as-owlery-reads-them) says, and owes the broad gate as the row of a merge in [How Owlery runs IADD](iadd.md#how-owlery-runs-iadd) says.
design.md:186 to: 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](iadd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, [Owlery가 IADD를 돌리는 방식](iadd.ko.md#owlery가-iadd를-돌리는-방식)의 머지 행이 말하는 대로 전체 검사를 빚집니다.
design.md:191 to: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge of the base that brings only the base's own content, which keeps it and owes the broad gate as [How Owlery runs IADD](iadd.md#how-owlery-runs-iadd) says.
design.md:196 to: 베이스의 내용만 들여오는 베이스 머지는 예외로, 검수를 그대로 두고 [Owlery가 IADD를 돌리는 방식](iadd.ko.md#owlery가-iadd를-돌리는-방식)이 말하는 대로 전체 검사를 빚집니다.
```

```iadd
verdict: fixed b2e80f9e
answer: The framer's fold at b2e80f9e takes the fix as written. The `to:` lines at `frame/design.md:201`, `:206`, `:211` and `:216` cite the row of a merge in *How Owlery runs IADD* and its Korean twin, and the `docs/iadd.md` row and its twin keep the rule's words. The fix pass changed nothing of this finding. After b0469567, `grep -n -F "changed a path of the gate's input"` over `frame/design.md` prints line 161 alone, the `to:` of that `docs/iadd.md` row, which is the rule's one home.
```

### 7. The changelog and the closing memo say the check refuses a key written twice, where it prints a notice that refuses nothing

```iadd
severity: should
location: `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/changelog.md:9`, `agentory/threads/1795962752-the-daemon-reruns-only-what-a-change-touched/gaps.md:14`
evidence: read `pr-check/lib/config.py:632-643`, `pr-check/skills/code-review/scripts/chain_check.py:1900-1908`, `pr-check/skills/code-review/scripts/chain_check.py:2719-2720`
```

Why it matters: `config.gate_input` answers a doubled `Check inputs` or `Broad gate` with the default input and a `doubled_row` sentence (`config.py:632-643`). `gate_input_read` turns that into a notice (`chain_check.py:1900-1908`), and `judge` prints notices as notices (`chain_check.py:2719-2720`). Nothing is refused. `changelog.md:9` says "A key written twice reads differently in the two: the check refuses it and takes the wider input", in the same bullet that says the check's notice "refuses nothing". `gaps.md:14` says "The check refuses it as unread". In this repository's checks, "refuses" means a failing line, so a person reading the release notes expects a doubled key to fail the pull request.

```markdown
changelog.md:9, the last sentence: A key written twice reads differently in the two: the check reads it as not read, prints its notice and takes the wider input, and the daemon keeps the last value.
gaps.md:14, the second sentence: The check reads it as not read and takes the wider default input, with the sentence `pr-check/lib/config.py#doubled_row` gives every key written twice.
```

```iadd
verdict: fixed b0469567
answer: b0469567 writes both sentences as the paste-ready fix gives them. The fix was read against `pr-check/lib/config.py#doubled_row`, a sentence `config_value` refuses with and `gate_input` hands on as `unread`, which `gate_input_read` prints as a notice. The same commit also adds to `changelog.md:9` the sentence on a default git refuses (finding 3), and to `changelog.md:11` that the refusal says whether the key names the input, names none, or names one that does not read (finding 4).
```

## Confirmations

What matched: *Scope* item 1. `records-place.ts#gateInputOf` (`apps/desktop/src/daemon/records-place.ts:286-303`) and `config.py#gate_input` (`pr-check/lib/config.py:607-654`) read the same value the same way, with the same unread sentences, and the daemon's `withGateInput` (`chain.ts:171-173`) and the check's `GATE_INPUT_UNREAD` (`chain_check.py:1876-1877`) end them alike. Read.

What matched: *Scope* items 2 and 3. `worktrees.ts#pathsBetween` (`apps/desktop/src/daemon/worktrees.ts:1593-1594`) hands the pathspecs to git after `--` as written. `standingOf` selects `sinceGate` and `droppedSinceGate` by them, adds `config.json` where the unfiltered diff names it, and falls back to the default where git refuses a pathspec (`chain.ts:779-801`). `gateHolds` and its docstring read so (`chain.ts:532-549`). Read.

What matched: *Scope* items 4, 5 and 6. `Standing.inspected` (`chain.ts:801`, `worktrees.ts#newestCommitOutside` at `:1605-1609`) is the commit the inspection is owed on, `stepOwed` compares the cleared commit with it (`chain.ts:621-626`), `inspectionPrompt` adds the gate's line under the gate record's line (`chain.ts:1190`, fed by `stage-records.ts:564`), and `broad_gate`, `follows` and `since_run` read the same input, less the closing records, with `config.json` always input (`chain_check.py:1058-1098`, `:1852-1872`, `:1912-1965`). Read.

What matched: *Scope* items 7 and 8. The role bundle's sentences that G9 names are rewritten, and the pins `role-bundle.test.ts` holds for them stand in the bundle's text as that file reads it: executed, Probes row 2, which reads the text and runs no case of the suite. `agentory/config.json` holds `"Check inputs": { "Broad gate": [":(exclude)agentory/threads/"] }`, and the gate's legs read nothing under `agentory/threads/` but the routing and the gate record `scripts/gate.mjs` reads to choose its base (`scripts/gate.mjs:1-21`, `scripts/documents-check.mjs:44-67`, `scripts/suite-reads.mjs:15`), as phase 2 says. Read.

What matched: every `section:` and `from:` line of `## Rule changes` stands at the target, in the policy document it names or as the `to:` of #454's unsettled design, which the settle writes first. Executed, Probes row 3. Read with `rc2.py` beside it: no other unsettled design changes a sentence this design's operations quote.

What matched: the pathspec forms the two readers hand git get one answer from each call they make. On git 2.54.0, `git diff --quiet HEAD HEAD`, `git diff A B`, `git diff-tree` and `git log --first-parent` all take `:(exclude)`, `:(glob)`, `:(icase)`, `:(attr:...)` and `:(top,literal)`, and all refuse `:(nomagic)` and a path outside the repository, with exit 128. Executed, Probes row 1.

What matched: `gaps.md`'s `## Not verified` labels are honest. The broad gate, `node scripts/gate.mjs`, runs `pnpm -r run check`, and the desktop package's `check` is `pnpm run typecheck && pnpm run test`, whose `test` runs every project, the app layer among them (`apps/desktop/package.json:15-18`). So `role-bundle.test.ts` and the eight `pty` files the row names are run by the broad run the rows name. Read.

The hand-backs' claims, against the code. *Claimed*: phase 1's builder read the long widened hunks of `daemon.ts` and the test files as changed lines only. *Found*: this round read `daemon.ts:4540-4580` whole, and no sentence there states the old order ("which leaves the inspection owed again", "so the gate still holds there"). The misses finding 2 names are in files whose changed lines the range read printed. *Claimed* (`phase-1.md:9`): "`follows` does not count a commit that changed `config.json` alone, so a change of it that a later commit took back leaves the gate holding in both readers." *Found*: that holds only for a declaration that does not select `config.json`. Under the default input and under Owlery's own declaration, `follows` hands `diff-tree` a list that selects `agentory/config.json` (`chain_check.py:1081-1097`) and counts such a commit, while the daemon compares trees. That is the walk-against-tree difference the check's arm had before this change, and it errs toward a run, so it is no finding. *Claimed*: the mutation runs of `phase-1.md:29-37`. This round did not re-run them, and the row below names them. *Claimed*: Q1 is a measurement after the merge. Finding 3 is what that measurement's failure branch does today.

Two case comments still state the old rule and are named here, as `skills/code-review/SKILL.md` *The record* asks of a case's comment: `apps/desktop/test/chain.test.ts`, "The inspector is given the commit the gate passed on", and `apps/desktop/test/inspection-state.test.ts`, "owes the inspection on the gate's commit". `standingOf` now starts up to three more git processes for each read where a gate run stands: the `config.json` read, the unfiltered diff and the `git log`. The daemon reads standings through its view, which #384 cut to one question a step. This round names the cost and does not judge it a defect.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of every package and the documents' leg at `c1f017b5`, the tree after `759ba148`'s hand resolution of `chain.ts`'s imports among them, which no run of any layer has read since that merge: `unverified` | `node scripts/gate.mjs` | the orchestrator, by the broad gate |
| `apps/desktop/test/role-bundle.test.ts` and the eight `pty` files `gaps.md:9` names, run as cases. Probes row 2 reads the pins' text and runs none: `unverified` | `gaps.md:7`, `gaps.md:9` | the orchestrator, by the broad gate |
| Whether the git of GitHub's `ubuntu-latest` runner takes a list of pathspecs that holds exclusions alone | `frame/questions.md` Q1, `gaps.md:10` | a measurement: the run log of the first pull request's `inspection` check after this work merges |
| Phase 1's `agentic mutate` runs, each claimed red | `trail/phases/phase-1.md:29-37` | the inspector, where it re-runs a claim |

## Probes

| Command | Result |
|---|---|
| `sh $SCRATCH/round-1/test_tmp_pathspec.sh $SCRATCH/round-1/probe-repo`, on git 2.54.0, in a repository the script made under the scratch directory | each of `:(attr:foo)src/`, `:(icase)SRC/`, `:(glob)src/**`, `:(exclude)src/` and `:(top,literal)src/a.ts` exited 0 in `git diff --quiet HEAD HEAD`, `git diff A B`, `git diff-tree` and `git log --first-parent`; `:(nomagic)src/` and `../outside` exited 128 in all four |
| `python3 -I $SCRATCH/round-1/test_tmp_bundle_pins.py $SCRATCH/round-1/clone` | each of the six sentences `role-bundle.test.ts` now pins in the definition, the form, the core skill and the README stands in that text, white space collapsed as the case reads it, and each of the three texts it pins as gone is absent |
| `python3 $SCRATCH/round-1/rc.py` and `python3 $SCRATCH/round-1/rc2.py`, in the clone at `c1f017b5` | every `section:` heading and `from:` sentence of this design's `## Rule changes` stands in the named document or in #454's `to:`; the only other design that shares a run of twelve words with one of them is #454's |
| A search of each tracked `.md`, `.ts`, `.py`, `.mjs`, `.json` and `.yml` file outside `agentory/threads/`, with lines joined, for "gate (has) passed on the branch's head, head, that commit or inspected commit", "commit the gate passed on", "the inspected commit is the commit of the newest run" and "on the gate's commit" | printed `inspector.md`'s description, the two test comments named in the prose, the two `pr-check.test.ts` pins of finding 2, `docs/architecture.md:292`, `docs/product.md:92` and the `docs/iadd.md` and `docs/product.md` sentences this design already changes |
| `python3 skills/code-review/scripts/chain_check.py --baseline 8f2e6882 --root <the branch worktree> --worktree` (the plugin's script), before this record was written | exit 0 with no ready pull request; the three notices findings 5 and 6 quote; no round record, no gate record and no inspection, as owed at this step |
