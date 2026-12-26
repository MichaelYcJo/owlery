# Review round 2: 1798182931-a-person-starts-work-that-waits

```aicd
target: 265636ba9, fixes ed6979f9c..265636ba9
```

## Findings

### 1. A refused word can take the wrong line out of the plan, and the dialog then tells the person to commit it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-wait-word.ts:218-227`
evidence: executed, `test_tmp_r2.test.ts` on `daemon-wait-cases.ts#waiting`: a `pre-commit` hook that writes in `frame/plan.md` or `routing.md` and exits 1, over the plans and routings the grounds list
regression: round-1#1
```

`WaitWordSubject.committed`, its `catch`. The fix does what S6 of the frame asks where the hook appends a line, and it finds the word's lines by what they say and not by where the word wrote them. The defect came with the fix `d6582d16b`: before it, a file with other words was left alone.

`gone` and `own` are the first line of one text that the other text does not hold anywhere. Four states of a file make that the wrong line. In each the dialog says "Owlery took its own change out of it and left the rest. Commit the rest or take it back before the next try."

- **The plan holds the block's old line a second time**, as in a fence that quotes it. `gone` is then empty, so the word's line goes and nothing takes its place: the `build-after:` block is left empty. `readPrerequisites` reads a plan with such a block as one that waits for nothing. I committed the rest, as the dialog says, and the build started past all three issues, with no line in `routing.md`.
- **The hook or the person put the block back.** With `#8` taken out of `#7 #8`, the word's line is `build-after: #7`, which the line put back opens with. The block then reads `build-after: #7 #8 #8`.
- **The plan's prose says the word's new line, and the person changed the block meanwhile.** The prose is found once, so it is rewritten: "the block reads build-after: none" became "the block reads build-after: #7". That is a sentence of the person's.
- **`routing.md` has no "Why this way".** The word writes the heading and its line. `own` is the heading, so the heading goes and the sentence that the build starts without #7 stays. The dialog says that it was taken out, which is the false line of round 1's finding 1.

The unit's own promises are not all held by a case either: with `|| found.length > 1` taken out, `daemon-wait-word.test.ts` and `route-change.test.ts` pass.

A person meets this only where a hook rewrites a file and refuses the commit, or where they edit the file while it runs, and where the file is in one of the four states.

The fix finds the one run of lines the word changed, and takes a line of the plan only where it stands whole. It replaces the lines from `const [had, has]` to the `else {`:

```ts
        // The word changed one run of lines: what stands between the lines both texts open with and those both end with.
        const [had, has] = [before.split(/\r?\n/u), written.split(/\r?\n/u)];
        const least = Math.min(had.length, has.length);
        let [first, last] = [0, 0];
        while (first < least && had[first] === has[first]) first += 1;
        while (last < least - first && had.at(-1 - last) === has.at(-1 - last)) last += 1;
        const [gone, own] = [had, has].map((lines) => lines.slice(first, lines.length - last).join("\n").trim()) as [string, string];
        const words = own.split(/\s+/u).map((word) => word.replace(/[\\^$.*+?()[\]{}|]/gu, "\\$&")).join("\\s+");
        // A line that took another's place is the word's only where it ends as the word wrote it.
        const pattern = new RegExp(gone === "" ? `\\s*(?<!\\S)${words}(?!\\S)` : `(?<!\\S)${words}(?=[^\\S\\r\\n]*(?:\\r?\\n|$))`, "gu");
        const foundIn = (text: string) => (own === "" ? [] : [...text.matchAll(pattern)]);
        const [one, second] = now === null ? [] : foundIn(now);
        // The words standing twice in what the word wrote are another's too, so one left now can be the other's.
        if (now === null || one === undefined || second !== undefined || foundIn(written).length !== 1) unsure.push(paths[each]);
        else {
```

With it each of the four ends right: the block and the routing are as before, or the file stays and the dialog asks the person to read it. The build did not start after the commit by hand. The other cases of the file pass. This case fails at the target and passes with the fix, and its last part fails at the target alone too. `write` and `commitAll` are imported there already:

```ts
  it("takes the word out of the one place it wrote in, where a line like it stands elsewhere in the plan, and leaves and names a plan whose block another wrote again and a plan that says the word's line twice (S6)", async () => {
    const stood = await waiting(cleanups);
    const text = (path: string): string => readFileSync(join(stood.worktree, path), "utf8");
    const twin = (line: string): string => `${planNaming("#7 #8")}\n~~~\nbuild-after: ${line}\n~~~\n`;
    const note = `printf 'The hook wrote this.\\n' >> ${PLAN}`;
    // The plan the branch holds, what the hook does, whether the word leaves the plan, and what the plan reads then before the hook's own line.
    const each: [string, string, boolean, string][] = [
      [twin("#7 #8"), note, true, twin("#7 #8")],
      [planNaming("#7 #8"), `perl -pi -e 's/^build-after: #7$/build-after: #7 #8/' ${PLAN}; ${note}`, false, planNaming("#7 #8")],
      [twin("#7"), `perl -0pi -e 's/build-after: #7\\n/build-after: #12\\n/' ${PLAN}; ${note}`, false, twin("#7").replace("#7 #8", "#12")],
    ];
    for (const [plan, hook, left, after] of each) {
      write(stood.worktree, PLAN, plan);
      commitAll(stood.worktree, "docs: the plan of this turn");
      refuseOnce(stood.worktree, START_WITHOUT_SUBJECT, hook);
      expect(await stood.word([8])).toMatchObject({ type: "error", message: expect.stringContaining(`Owlery ${left ? "took" : "could not take"} its own change out of it`) as string });
      expect(text(PLAN)).toBe(`${after}The hook wrote this.\n`);
      git(stood.worktree, "checkout", "--quiet", "--", PLAN);
    }
    // A routing with no *Why this way* has the word write the heading as well as its line.
    const routing = text(ROUTING).replace(/\n## Why this way[\s\S]*$/u, "");
    write(stood.worktree, ROUTING, routing);
    commitAll(stood.worktree, "docs: a routing with no grounds");
    refuseOnce(stood.worktree, START_WITHOUT_SUBJECT, `printf 'The hook wrote this.\\n' >> ${ROUTING}`);
    expect(await stood.word([8])).toMatchObject({ type: "error" });
    expect(text(ROUTING)).toBe(`${routing.trimEnd()}\nThe hook wrote this.\n`);
  });
```

```aicd
verdict: fixed 50d2c2b84
answer: not by the paste-ready fix. The word no longer looks for its own lines in a file somebody else changed. A file that differs from what the word wrote in white space alone is put back whole. Any other file, and one that cannot be written back, is left byte for byte as it stands. The dialog names it with the word's own change, the `build-after:` line with what it read before or how the line of `routing.md` opens, asks the person to undo that or take the file back, and gives git's reason. The search came out in `da34af19f`, with a table of cases that holds the four states, and 50d2c2b84 words what the person does.
```

### 2. The rule of the route's change says a file edited meanwhile stands as edited, and an edit of white space now goes back

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:562`, `docs/architecture.ko.md:562`
evidence: executed, `takenBack` in `test_tmp_r2.test.ts` with a list item the person indented while the commit ran: it gives the text without the indent
```

`route-change.ts#takenBack` now gives the text before the change where the file differs in white space alone, and `daemon-route.ts` writes that back after a failed commit. A person who indents a list item or a fence in `routing.md` while the commit runs loses that edit. That is a small loss, and telling a hook's white space from a person's is not possible, so the behaviour can stand. The comments of `takenBack` and `daemon-route.ts` say it. The document that outranks them says the opposite in both editions: "Where the file was edited otherwise meanwhile, it stands as edited".

A reader of the rule meets this. A person who uses the app meets it only with that edit in those seconds.

```diff
--- a/docs/architecture.md
-Where the file was edited otherwise meanwhile, it stands as edited and the change is tried again over it.
+Where the file's words were edited otherwise meanwhile, it stands as edited and the change is tried again over it. An edit of its white space alone goes back with the change.
--- a/docs/architecture.ko.md
-그 사이에 다른 편집이 있었으면 파일을 그대로 두고 다시 시도합니다.
+그 사이에 파일의 낱말이 달리 편집되었으면 파일을 그대로 두고 다시 시도합니다. 공백만 바뀐 편집은 그 바뀜과 함께 되돌아갑니다.
```

```aicd
verdict: fixed 6d0da9824
answer: the replacement text stands in both editions, held against `route-change.ts#takenBack` and its case in `apps/desktop/test/route-change.test.ts`. `frame/design.md` *Rule changes* holds a row for each edition.
```

## Confirmations

```aicd
confirms: round-1#2
```

What holds: the case "asks for the read of the wait by itself, where no read of the branch finds the commit" stands in `daemon-wait-word.test.ts`. With the call of `readAgain` taken out of `written`, that case fails and no other does.

Of round-1#1, which finding 1 answers, the run of its `evidence:` line holds: a hook that appends a line to `routing.md` and refuses leaves no word of Owlery's there, and the answer names the file.

The two commands `CLAUDE.md` names were run again at the target. `file-sizes-notice.mjs` names the eight files round 1 judged, and the range changed none of them. `case-candidates.mjs` prints the three lines round 1 judged, and none is of a case the range added. The `unasserted` line, the case of S5, still stands: its assertions are in `refused`.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Mermaid parser takes the drawing. None stands in the tree, and this round installs nothing. I read its nodes, edges and quoted labels against the grammar and found no fault | `user-flow.md` | the orchestrator, by opening the file on GitHub |
| A window beside a running daemon of an earlier release. Read alone, as *Probes* gives it | `apps/desktop/src/renderer/view/wait.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `test_tmp_r2.test.ts`: a hook that appends to both files; that runs `git add` on them; that pads the table or reverses the lines of `routing.md`; both files with CRLF, and with no line end | The word's lines alone went, the other words stayed, and the answer named the file |
| The same: the person adds text after the word's line in `routing.md`, or `#12` at the end of the block's line | Their words stayed. The block read `#7 #8 #9 #12` |
| The same: the word's line stands twice, or the hook deletes `routing.md` | The file was left. The answer names it as one to read, also where it is gone |
| The same: the hook indents a list item | The indent went back, and the answer says nothing of it. The changelog and the frame's S6 do not promise otherwise |
| `git diff --cached` after each refused word, a hook that stages both files among them | Empty each time, so the person's next commit takes no word of Owlery's along |
| The same: a plan with a byte that is no UTF-8 | The byte became the replacement character in the file, after a refusal as after a commit. The reads and writes of records have done so before this work |
| The same: the hook takes the right to write away from the folder of `routing.md`, or of `frame/plan.md` | The write back failed. The answer is the system's `EACCES` with a temporary file's path, without git's reason, and the files not yet put back keep the word's text. The next press names them |
| The four states of finding 1, at the target and with its fix | As finding 1 gives them |
| `agentic mutate` with `readAgain` taken out of `written` | Red |
| `agentic mutate` on `committed`: without `found.length > 1`; without the bounds around the words; without the `now === before` line | Survived, each. The first is in finding 1. The other two change what is said or found only in states no case makes |
| `agentic mutate` on `takenBack`: without the test for a written text that names no branch | Red |
| `daemon-wait-word.test.ts` with `OWLERY_TEST_SLOW=1` | Passed, 12 cases |
| `test_tmp_r2-app.test.ts` with `OWLERY_BACKGROUND=1`: the dialog in the built app after a hook that wrote in both files, with 1 line of the hook's reason and with 60 | The rows, the checks and the grounds stay, and "Start" is on again. With 60 lines the dialog fills the window and scrolls, and its buttons stay in sight |
| Read: the window with a daemon that sends no `waitsFor` and knows no `startBuildWithout` | A build that waits for work shows the chain's sentence at the foot and no control, as before the update. A chain that waits for its request shows "Stop". A press of it is answered under the button with the sentence that names "Restart Daemon…". A chain that rests is no running chain (`main/daemon-client.ts#runsNothing`), so where nothing else runs the window's next load replaces that daemon by itself |
| Read: `user-flow.md`, each arrow against `renderer/view/wait.ts`, `daemon-wait-word.ts`, `wait-word.ts` and `new-inspection.ts` | Each stands. The arrow to "Owlery's change is out of it" is false in the states of finding 1 alone |
| Read: `changelog.md`, the title, S6's sentences and the rest | Each stands, S6's but for the states of finding 1 |
