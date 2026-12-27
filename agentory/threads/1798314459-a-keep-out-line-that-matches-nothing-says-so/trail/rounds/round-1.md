# Review round 1: 1798314459-a-keep-out-line-that-matches-nothing-says-so

```aicd
target: b3609cb0b against origin/release/next
```

## Findings

### 1. A line `! ` with a space after the mark is not named where a folder is kept out

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/idle-patterns.ts:42`, `apps/desktop/test/idle-patterns.test.ts:62`
evidence: executed `idleLines` over three texts, the row "Empty patterns" of `## Probes`; read `apps/desktop/src/daemon/included-paths.ts:134`
```

Why it matters: the first *Done when* item has each saved line that starts with `!` and leaves nothing out told of. `! ` starts so and leaves nothing out: `included-paths.ts#stepsOf` passes over an empty pattern. `idleAmong` still hands that pattern to git, which matches it with the end of each folder's name, so it counts as doing something as soon as one folder is kept out. With `config/`, `!config/deep/` and `! `, no line is named. Without `!config/deep/`, `! ` is named. A `!` before a Windows line end is missed the same way. No secret goes by this line alone, but the person is not told that it does nothing, and S8 of the frame says that `!` alone is idle.

This was tried in the clone: the case is green with the fix.

```ts
// apps/desktop/src/daemon/included-paths.ts
export const isEmpty = (pattern: string): boolean => /^[ \r]*$/u.test(pattern);

// apps/desktop/src/daemon/idle-patterns.ts, with isEmpty added to the import of ./included-paths
      // The list passes over an empty pattern (`included-paths.ts#stepsOf`), which git would match with each folder's name.
      const acts = isEmpty(pattern) ? false : leavesOut ? (await matched(`${pattern}\n`, included.keptOut)).size > 0 : (await takenIn(repo, `${pattern}\n`, included.ignored)).length > 0;

// apps/desktop/test/idle-patterns.test.ts, a row of the table of "names %s"
    ["an exclamation mark with a space or a line end alone after it, beside a folder that is kept out (S8)", "!config/deep/\n! \n!\r\n", ["! ", "!"]],
```

```aicd
verdict: fixed ee064e0c4
answer: The fix of the round, taken after reading it: `apps/desktop/src/daemon/idle-patterns.ts#idleAmong` calls a line idle where `included-paths.ts#isEmpty` holds of its pattern, the test by which `included-paths.ts#stepsOf` passes over a pattern, so a line the copy passes over is a line that is named, whatever spaces and line ends it holds. A probe in the pass ran 29 odd lines beside a folder that is kept out, `!/`, `! /`, `!//`, `!.`, `!\` and `!\ ` with a space escaped among them: before the fix, the lines that kept nothing out and were not named were `! `, `!   `, `!` before a Windows line end, `! ` before one, and `! ` after the mark some editors write at a file's start. The case "names an exclamation mark with spaces or a line end alone after it, beside a folder that is kept out (S8)" holds them, red with the test taken out and red with it narrowed to a pattern with no character at all. Cases that drive another program: none in `apps/desktop/test/idle-patterns.test.ts`: units of the daemon called in the case's own process, whose git ends before the call returns
location: `apps/desktop/src/daemon/included-paths.ts:110`
```

### 2. The settings and the view say that a file was copied which was not

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/idle-patterns.ts:84`, `apps/desktop/src/renderer/view/facts.ts:548`, `docs/design.md:529`, `docs/design.ko.md:529`
evidence: executed `idleLines`, `idleSays` and `beginSetup` over a repository whose `.env` no pattern names, the row "A file no pattern names" of `## Probes`; executed `git grep -n -E 'copied where one st|meant to keep out|막으려던 파일' -- . ':!agentory'`
```

Why it matters: a line is also idle where the file it matches stands and no pattern names it to copy. A person who writes `!.env` as a precaution, in a repository that names no `.env`, is told "A file such a line was meant to keep out is copied where one stands". Their `.env` stands and is not copied. The work item's view then says that it "was copied where one stood", while the worktree holds none, so the person takes a secret for exposed. The same holds for a file git does not ignore, which is never copied. The frame asked for these words in S1 and S13, so both rows follow the fix.

The search printed the two texts, the two editions of `docs/design.md`, and the cases at `apps/desktop/test/idle-patterns.test.ts:103` to `:105` and `apps/desktop/test/view-facts.test.ts:525` and `:528`. The fix covers each. It is a sample of the wordings.

```ts
// apps/desktop/src/daemon/idle-patterns.ts, the last line of idleSays, and the two texts of its case
"A file such a line was meant to keep out is copied like any other the patterns name. The line can stay for a file that does not exist yet."

// apps/desktop/src/renderer/view/facts.ts, the last line of keptNothingSays, and `after` of its case
"A file such a line was meant to keep out was copied like any other the patterns name. Correcting the line takes nothing out of this worktree."

// docs/design.md:529, in place of "then that a file such a line was meant to keep out was copied where one stood"
"then that a file such a line was meant to keep out was copied like any other the patterns name"

// docs/design.ko.md:529, in place of "그 줄로 막으려던 파일이 있었으면 복사했다는 것과"
"그 줄로 막으려던 파일도 패턴이 적은 다른 파일처럼 복사했다는 것과"
```

```aicd
verdict: fixed ee064e0c4
answer: The pass wrote its own words, since "is copied like any other the patterns name" still says of an unnamed `.env` that it is copied. The settings say "A file such a line was meant to keep out may be copied into new worktrees.", and the view "A file such a line was meant to keep out may have been copied into this worktree." Both hold where the patterns name the file, where no pattern names it, where git does not ignore it, and where another line keeps it out; the paths copied stand below the view's text. S1 and S13 of `frame/design.md` and both editions of `docs/design.md` follow. Both texts are pinned, each seen red with the old promise put back. The finding's command, run again, prints the two texts, their cases at `apps/desktop/test/idle-patterns.test.ts` and `apps/desktop/test/view-facts.test.ts`, and the row of both editions of `docs/design.md`, each with the new words. Cases that drive another program: none in `apps/desktop/test/idle-patterns.test.ts` and `apps/desktop/test/view-facts.test.ts`: texts, units with no program
location: `apps/desktop/test/idle-patterns.test.ts:104`, `apps/desktop/test/view-facts.test.ts:525`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/frame/design.md:42`
```

### 3. What a person types while a Save is read is dropped when the answer has no text

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/dialog.ts:71`, `apps/desktop/src/renderer/repository-dialogs.ts:48`, `apps/desktop/src/renderer/repository-dialogs.ts:208`, `apps/desktop/test/setup-approval-window.test.ts:261`
evidence: executed a case of the built app that types over a held Save, the row "Typed over a Save" of `## Probes`; executed one Save at the base and at the target, the row "S9" of `## Probes`
```

Why it matters: the settings close at a `done` without `said`, whatever was typed since the press. At the base the answer came before any reading (23 ms), so nobody typed in between. The work puts the reading of the patterns before the answer, which took 1 s to 12 s over 98,701 entries. In that time the fields take text and only the button is off. A person who saves a line that works and goes on typing the next one, such as a second keep-out line, sees the settings close as if all was saved. The second line is stored nowhere, and its file is copied. The build holds this case only for an answer that carries a text (S2), and `trail/phases/phase-1.md` claims it for both: "what the person types while the daemon reads is sent at the next press".

This was tried in the clone: `tsc` passes, and so do `test/setup-approval-window.test.ts`, with the case below, and `test/dialog-keeps-place.test.ts`. S9 of the frame and the row "The setup of your own of a repository's settings" of `docs/design.md` and `docs/design.ko.md` then say that the settings also stay open where the person typed meanwhile.

```ts
// apps/desktop/src/renderer/dialog.ts, in Asking after `said`
  /** What a dialog that stays for a text (`said`) shows at an answer without one, where the person typed in it since the request was sent: closing would drop what they typed. Undefined where they typed nothing since. */
  typed?: () => string | undefined;
// in answered(), whose comment gains the same
  const text = refusal ?? (of.said === undefined ? undefined : said) ?? of.typed?.();

// apps/desktop/src/renderer/repository-dialogs.ts, in SETTINGS after `said: () => void (ownOpened = ownSent)`
  typed: () => (typedTexts() === textsSent ? undefined : "The settings are saved, without what you typed since. Press Save again to save that too.")
// beside ownSent
// The texts of the settings dialog's fields at the last "Save".
let textsSent = "";
/** The texts the person can type in the settings dialog, as they stand now. */
const typedTexts = (): string => JSON.stringify([settingsName.value, settingsMerges.value, settingsOwnCommand.value, settingsOwnPatterns.value]);
// in saveSettings(), after `ownSent = ownNow();`
    textsSent = typedTexts();

// apps/desktop/test/setup-approval-window.test.ts, before "sends what is typed while a save is answered at the next press"
  it("stays open at the answer of a save with no idle line where the person typed meanwhile, and saves that at the next press (#2036)", async () => {
    await value(holdEach("setRepository"));
    await openSettings();
    const before = await value<string>(PATTERNS_FIELD);
    await typeInSettings("settings-own-patterns", `${before}\n# one`);
    await app.click("#settings-submit");
    await app.until(`window.__held.length === 1`, "the save held in the page");
    await typeInSettings("settings-own-patterns", `${before}\n# two`);
    await value("window.__letGo(true)");
    await app.until(`document.getElementById("settings-error").textContent.startsWith("The settings are saved, without")`, "the settings open, saying what was not saved");
    expect([await value<string>(PATTERNS_FIELD), storedPatterns()]).toEqual([`${before}\n# two`, `${before}\n# one`]);
    await app.click("#settings-submit");
    await closed("settings-dialog");
    expect(storedPatterns()).toBe(`${before}\n# two`);
    await openSettings();
    await typeInSettings("settings-own-patterns", before);
    await app.click("#settings-submit");
    await closed("settings-dialog");
  });
```

```aicd
verdict: fixed ee064e0c4
answer: The settings stay open at an answer with no text where the person changed a field since the press, and say "The settings are saved as they were when you pressed Save. Press it again to save what you changed since." The pass did not take the patch, which compares four text fields and would lose a base, an account or a box changed meanwhile, and adds module-level names the frame does not hold. `apps/desktop/src/renderer/repository-dialogs.ts#saveSettings` listens for the dialog's `input` event from the press on, which each of the dialog's fields, menus and boxes sends at a person's change and no draw of the window sends. `Asking.said` of `apps/desktop/src/renderer/dialog.ts` now takes the answer's text and gives what the dialog stays open with, and the module's `ownSent` is gone. What the replaced lines handled is kept: an answer with a text (the case "stays open at a save whose line keeps nothing out"), a refusal ("refuses there a command that moved on"), a field set back after a text (the first case again), a dialog closed before its answer ("sends what is typed while a save is answered at the next press"), and a dialog with no `said`, which closes at each answer (`apps/desktop/test/dialog-keeps-place.test.ts` and `apps/desktop/test/menu-dialogs.test.ts`). S9 of `frame/design.md`, its row of `## Rule changes` and both editions of `docs/design.md` say it. A person who changes a field and sets it back meanwhile meets the text too, and the next press closes the settings. The sentence of `trail/phases/phase-1.md` that what the person types while the daemon reads is sent at the next press holds at HEAD for an answer with a text and for one without. Breaks seen red: the text never given, the listener on the person's own two fields alone, the field's last saved text not taken, the daemon's text dropped, and `said` not asked. Cases that drive another program: `apps/desktop/test/setup-approval-window.test.ts` "stays open at an answer with no text where the person changed a field meanwhile": the texts typed over a Save (269 and 276) stand on that Save sent and unanswered, shown reached by the waits for the message held in the page (268 and 274); the reads of the field and of the store (272 and 279) and the next presses (273 and 282) stand on the answer drawn and the button on again, shown reached by the waits for the text (271 and 278); the read of the store at the end (284) stands on the settings closed, shown reached by `closed` (283)
location: `apps/desktop/src/renderer/dialog.ts:71`, `apps/desktop/src/renderer/repository-dialogs.ts:217`, `docs/design.md:527`, `docs/design.ko.md:527`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/frame/design.md:50`
```

### 4. The changelog says that a Save takes as long as a new worktree's reading, and it takes one more walk for each line that adds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/changelog.md:10`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/frame/plan.md:45`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/frame/plan.md:11`, `apps/desktop/src/daemon/idle-patterns.ts:42`
evidence: executed `includedPaths` and `idleLines` over 98,701 entries, the row "What a Save costs" of `## Probes`; executed `git grep -n -E 'as long as Owlery needs|as each creation' -- agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so`
```

Why it matters: the changelog says "as each new worktree already does", and `frame/plan.md` *Operational impact*, which goes into the pull request body, says "as each creation of a work item does". A creation asks git once for each run of lines of one kind. A Save adds one `git ls-files` for each line without `!`, and each walks the whole checkout. With 98,701 entries, ten such lines took 11.9 s where the creation's reading took 2.4 s, and four with one keep-out line took 5.2 s against 1.7 s. A keep-out line costs next to nothing, since git is asked about names alone. The person meets "Save" off for that time with no word on why.

The search printed `changelog.md:10` and `frame/plan.md:45`. The row C5 at `frame/plan.md:11` says it in other words, "already waits for the same reading", so the search is a sample. The words below are the smallest repair. A repair of the cost itself would ask git once for what all the lines that add name, and then for each line by those names, as the keep-out lines are asked. It has to keep what `takenIn` handles today: a folder one line names whole and another names in part, an empty folder, and a clone inside a folder.

```markdown
<!-- changelog.md:10 -->
A save that changes these lines now waits while Owlery reads the folders they name, and once more for each line without `!`. In a checkout with about 100,000 ignored files that was about a second a line.

<!-- frame/plan.md, Operational impact, the second item; the Failure scenario and the Verdict of C5 follow it -->
- A Save that changes "Your files to copy" waits for the reading of the folders the patterns name that each creation of a work item makes, and for one more walk of the checkout for each line without `!`. A creation asks git one question more for each line that starts with `!`.
```

```aicd
verdict: fixed b620081a0
answer: `changelog.md`, and in `frame/plan.md` the row C5 and the second item of *Operational impact*, say that a Save waits for the reading each creation makes and for one more walk for each line that does not start with `!`, with the round's measurement. A line with a space before its `!` is walked for too, so the words name the line's start. The reading itself is as it was. The finding's command, run again, prints lines of this record alone, which quote the old words
```

### 5. The README and the changelog promise the view's word for a line the view does not name

```aicd
severity: should
kind: unforeseen defect
location: `README.md:53`, `docs/architecture.md:361`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/changelog.md:6`
evidence: read `apps/desktop/src/daemon/idle-patterns.ts:68`, `README.ko.md:53`, `docs/design.md:529`; executed `git grep -n -E 'lines? with .!.|keeps nothing out|kept nothing out' -- docs README.md agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/changelog.md`
```

Why it matters: ` !config/prod.env`, with a space before the mark, is the issue's second way and the first bullet of the changelog names it. A person who keeps it at the Save reads in `README.md` that "A line with `!` that keeps nothing out of a new worktree is also named in that work item's view", and in the changelog that this holds for "a line you saved before this release" too. The view names lines that start with `!` alone, so that person's file is copied and the view says nothing. `README.ko.md` and both editions of `docs/design.md` say "starts with", so the English README and its Korean edition differ.

```markdown
<!-- README.md:53 -->
A line that starts with `!` and keeps nothing out of a new worktree is also named in that work item's view.

<!-- docs/architecture.md:361 -->
The setup kept with a work item holds the lines that open with `!` and kept nothing out at its copy, or at the take of a worktree kept ready.

<!-- changelog.md:6, the first sentences -->
- **The work item's view names a line that starts with `!` and kept nothing out.** It stands under "Setup", above the copied files. So you also learn of such a line that you saved before this release, or whose file was renamed since. A line with a space before its `!` is named at the save alone.
```

```aicd
verdict: fixed ee064e0c4
answer: `README.md`, both editions of `docs/architecture.md` and `changelog.md` name a line that starts with `!`, and `changelog.md` adds that a line with a space before its `!` is named only at a save. Both editions of `docs/product.md` said "keep-out line" in two paragraphs, which such a line also is to a person, and say the same now, as do the rows of `## Rule changes` in `frame/design.md`. The finding's command, run again, prints `README.md:53`, `docs/architecture.md:361`, `docs/design.md:529`, `docs/product.md:40`, `docs/product.md:46` and the title and the second bullet of `changelog.md`, each of which names the line by its start or states the subject alone, and `docs/design.md:666`, which tells of the scene's own line, one that starts with `!`
location: `docs/architecture.ko.md:361`, `docs/product.md:46`, `docs/product.ko.md:46`
```

### 6. The view shows a line without the tab that makes it idle

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/facts.ts:548`, `apps/desktop/test/view-facts.test.ts:530`, `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/gaps.md:17`
evidence: executed `idleLines` for `!config/prod.env` with a tab after it, the row "Forms of git's syntax" of `## Probes`; read `apps/desktop/src/renderer/view/shown-command.ts:35`
```

Why it matters: git trims spaces at a line's end and not a tab, so `!config/prod.env` with a tab after it matches nothing. `shownText` takes the tab off before the quotation marks are put on, so the view says that `"!config/prod.env"` kept nothing out. That is the right line, and the person finds nothing to correct. `gaps.md` *Not done* names the limit. Putting the quotation marks on first keeps the tab in sight, as the Save's answer does, and the row of `gaps.md` is then taken back.

This was tried in the clone: the changed case is green.

```ts
// apps/desktop/src/renderer/view/facts.ts
  return [head, ...lines.map((line) => shownText(`"${line}"`)), /* the last text as finding 2 has it */].join("\n");

// apps/desktop/test/view-facts.test.ts:530, the second line of the pair
idleKeepOuts: ["!a​.env", "!b\t"]   // and "!b\t" between the marks in the text expected
```

```aicd
verdict: fixed ee064e0c4
answer: The fix of the round: the view puts the quotation marks on before `shownText`, so a tab or a space at the line's end stands inside them. Both editions of `docs/design.md` say so, the row of `gaps.md` is gone, and the changed case is red with the marks put on after. The sentence of `trail/phases/phase-2.md` that a line idle for a tab at its end reads there as one without it was true of its commit and is not of HEAD, where the tab is shown. Cases that drive another program: none in `apps/desktop/test/view-facts.test.ts`: a unit with no program
location: `apps/desktop/src/renderer/view/facts.ts:548`, `docs/design.md:529`, `docs/design.ko.md:529`
```

### 7. No case holds that a setup judges the lines its files were copied by

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-setup.ts:369`, `apps/desktop/test/worktree-setup.test.ts:515`
evidence: executed `agentic mutate src/daemon/worktree-setup.ts --replace 'await idleKeepOuts(repo, first.patterns, included)' 'await idleKeepOuts(repo, kept().own.patterns, included)' --tests "node scripts/test-in-electron.mjs test/daemon-person-setup.test.ts test/worktree-setup.test.ts test/daemon-setup-approval.test.ts --bail 1"`, which survived
```

Why it matters: `beginSetup` reads the person's setup twice, before the copy for the patterns and after it for the command. The code judges the lines by the first reading, as it should. Judged by the second, a person who corrects the line during the copy reads no word in the view, though the file they meant to keep out is in that worktree. No case fails on that break. The case below fails on it and passes at the target.

```ts
// apps/desktop/test/worktree-setup.test.ts, in describe("beginSetup")
  it("names the idle keep-out lines of the patterns the files were copied by, where the person saved others during the copy (#2036)", async () => {
    const { repo, worktree } = repositoryWithIgnoredFiles();
    writeFileSync(join(repo, ".worktreeinclude"), ".env\n");
    let reads = 0;
    const saved = () => keeping(null, { patterns: reads++ === 0 ? "!nothing\n" : "!later\n" })();
    expect(await beginSetup(repo, worktree, clock(5), null, saved)).toMatchObject({ copied: [".env"], idleKeepOuts: ["!nothing"] });
  });
```

```aicd
verdict: fixed ee064e0c4
answer: The case of the round, with one line more that holds that the person's setup was read a second time, stands in `apps/desktop/test/worktree-setup.test.ts` as "names the idle keep-out lines of the patterns the files were copied by, where the person saved others during the copy". It is red with the lines judged by the second reading, on `!later` in place of `!nothing`. Cases that drive another program: none in `apps/desktop/test/worktree-setup.test.ts`: a unit of the daemon called in the case's own process, which ends before the reads
```

## Confirmations

What matched: does the change do what the issue asks? Yes for each way the issue lists, for each form of git's syntax in the row "Forms of git's syntax" of `## Probes`, and for lines that act on one path in any order: the lines named agreed with a reading of git's own over a tree that ignores nothing. The exceptions are findings 1 and 2. Each way to a worktree was read: a creation (`apps/desktop/src/daemon/daemon-creation.ts:283` and `:618`), a restore (`apps/desktop/src/daemon/daemon-archive.ts:462`), a setup run again (`apps/desktop/src/daemon/daemon-panes.ts:262`) and a take of a ready worktree (`apps/desktop/src/daemon/ready-worktree.ts:368`). Each stores the lines it judged.

What matched: does what worked before still work? Yes for the paths a worktree gets, which `readIncluded` gives by the steps it had, for a setup whose paths cannot be read (the row "S18" of `## Probes`), and for a Save that sets no patterns, whose `done` still goes before the lists. No older Save's text stands in the settings over a newer one: `ask` and `opened` forget the earlier request, and the daemon answers an overtaken Save without a text. Finding 3 is the exception.

What matched: do the tests protect the change? Yes at each seam the build's records claim a break for, read as claims, and at the reading a take judges by (`apps/desktop/src/daemon/ready-made-from.ts:94`), whose break this round ran red. Findings 1, 3 and 7 name the cases that are missing.

What matched: `case-candidates.mjs --new origin/release/next` printed no line, so no case of the change is a candidate.

One subject: `apps/desktop/src/renderer/index.html` the change adds two rules beside the rules of the same two parts, the section "Setup" and a dialog's refusal, and the file holds the window's page and its styles alone.

One subject: `apps/desktop/test/screenshots-views.ts` the change adds the leave of a view the file already shows, and the file holds how each view of the screenshot run is reached and left.

Choices the build took from the rows `left to the build`: telling of a line whose match stands in an unreadable folder stands, since the copy of that folder fails and says so. The names, the one reading that `includedPaths` now gives beside its paths, and the texts' colour stand. Asking git for one line at a time stands for what it answers, and its cost is finding 4.

Cases that drive another program:

- `apps/desktop/test/setup-approval-window.test.ts` "stays open at a save whose line keeps nothing out": the reads of the open settings and the store (230) and the second press (231) stand on the answer drawn, shown reached by `tellsOf` (229); the read of the store (233) and the form's opening (234) stand on the settings closed, shown reached by `closed` (232); the read of the first worktree (239) stands on the files copied, shown reached by the wait for the setup's line (238); the opening at 245 stands on the settings closed, shown reached by `closed` (244); the correction (249) stands on the answer drawn, shown reached by `tellsOf` (248); the read of the store (252) stands on the settings closed, shown reached by `closed` (251); the read of the second worktree (258) stands on the files copied, shown reached by the wait for the command's line (257)
- `apps/desktop/test/setup-approval-window.test.ts` "sends what is typed while a save is answered at the next press": the text typed (268) stands on the Save sent and unanswered, shown reached by the wait at 267; the next press (271) stands on the first answer drawn, shown reached by `tellsOf` (270); "Cancel" (273) stands on the second Save held, shown reached by the wait at 272; the read of the store (278) stands on the second answer, shown reached by the wait at 277; the read of the colour (285) stands on the refusal drawn, shown reached by the wait at 284
- `apps/desktop/test/setup-approval-window.test.ts` "keeps the answer to a save above the refusal of the plan": the Save (303) stands on the plan held, shown reached by the wait at 300; the read of the answer (305) and the plan let go (308) stand on the answer drawn, shown reached by `tellsOf` (304); the read of both texts (310) stands on the refusal drawn, shown reached by the wait at 309
- `apps/desktop/test/setup-approval-window.test.ts` "shows both files in the settings, takes a command and patterns of the person's own there": its changed lines rename the helper that types, and its acts and waits are as before
- `apps/desktop/test/daemon-person-setup.test.ts` "answers a save whose patterns hold a line that does nothing": the reads of the messages, the lists and the store (229 and 230) stand on the answer, shown reached by `answerTo` (226)
- `apps/desktop/test/daemon-person-setup.test.ts` "says nothing of the lines of a save whose patterns a later save changed": the later Save (252) stands on the first one's lines being read, shown reached by the wait at 251; the git let go (254) stands on the later Save stored, shown reached by the wait for the lists (253); the reads of the first answer (259 and 260) stand on it, shown reached by `answerTo` (250)
- `apps/desktop/test/daemon-person-setup.test.ts` "names in a work item's setup the keep-out line whose file was renamed": the rename (278) and the reads of the setup and the worktree (280 and 281) stand on a creation ended, shown reached by `made` (275 and 279); each read after a run again (287 and 289) stands on that run ended, shown reached by `answerTo` (283)
- `apps/desktop/test/daemon-person-setup.test.ts` "keeps a save whose lines cannot be read": the reads of the lists and the store (298) stand on the answer, shown reached by `answerTo` (296)
- `apps/desktop/test/ready-worktree-person.test.ts` "names, of the keep-out lines at the take": the change of the file and the take stand on the worktree ready, shown reached by `reaches`; the end of the command stands on its start, shown reached by `startOf`
- `apps/desktop/test/screenshots-ready.ts` `ownSettings` and `ownNone`: what is typed after the Save stands on the answer drawn and the ready worktree made again, shown reached by the wait for the text and by `madeAgain`; the next view stands on the pattern cleared and the lists drawn, shown reached by `answerTo`, `madeAgain` and `pressRefresh`
- `apps/desktop/test/screenshots-views.ts` `show["setup-failed"]`: the shot stands on the section drawn with the line, shown reached by the wait at 483
- none in `apps/desktop/test/idle-patterns.test.ts`: units called in the case's own process, whose git ends before the call returns; `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/repositories-file.test.ts`: the store and its file read in the case's own process; `apps/desktop/test/view-facts.test.ts`: the section's words, a unit with no program; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`: a helper exported, a field of the stored scene and a constant

## Nits

| What differs | Location |
|---|---|
| "what the person types while the daemon reads is sent at the next press" holds only for an answer with a text, until finding 3 is fixed | `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/trail/phases/phase-1.md` *What this phase found* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck over the tree. The label `unverified` the build left for them is honest | `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/gaps.md` *Not verified* | the orchestrator, at the broad run |

## Probes

Each probe ran in the round's clone, from `apps/desktop`, by `node scripts/test-in-electron.mjs <file>`. The probe files were `test_tmp_idle.test.ts`, `test_tmp_cost.test.ts` and `test_tmp_today.test.ts`.

| Command | Result |
|---|---|
| Forms of git's syntax: `idleLines` for each of 94 lines alone, and for 250 texts of two to four of them in a fixed random order, over a repository with a folder ignored whole, one ignored by its content (`logs/*`), a nested ignore file, a clone inside an ignored folder, a link to a folder, an empty folder, names in Korean, an `é` as one character and as two, `#`, `!`, `[`, a space inside and at the end of a name, and `core.ignorecase` true. Each was compared with the files `git ls-files -o -i --exclude-from` names in a plain copy that ignores nothing, less those the copy gets | No text differed. Among the lines: `!config/deep`, `!config/deep/`, `!config/**/c.txt`, `!config/\#hash`, `!!bang`, `!config/end\ `, `!CONFIG/` and `!config/nested/n.txt` act; `!config/prod.env` with a tab after it, `!config/Ét.env`, `!config/비?.env`, `!config/sec/`, `!./config/prod.env`, `!config//prod.env` and ` !config/prod.env` are idle |
| Empty patterns: `idleLines` for `config/`, `!config/deep/`, `! `; for the same with `!` and a Windows line end last; and for `config/`, `! ` | No line named; no line named; `! ` named |
| A file no pattern names: `local.key`, `!.env` and `!unignored/seen.txt` as the person's patterns, no `.worktreeinclude`, both files standing; `idleSays`, then `beginSetup` into a worktree | The text names both lines and says that a file such a line was meant to keep out is copied where one stands. The setup holds both in `idleKeepOuts` and copied `local.key` alone; neither file stands in the worktree |
| What a Save costs: `includedPaths`, a creation's reading, then `idleLines`, a Save's, over 98,701 entries, eight copies of this repository's `node_modules` | One line that adds: 1.8 s and 2.7 s. One keep-out line: 0.9 s and 1.0 s. Four that add and one keep-out: 1.7 s and 5.2 s. Ten that add: 2.4 s and 11.9 s. `node_modules/` and one keep-out: 3.0 s and 2.6 s. One run, on a machine with other agents' runs |
| Typed over a Save: a case added to `test/setup-approval-window.test.ts` holds a Save whose lines all act, types one more line and lets the Save go | The settings closed, and opened again they hold no typed line, and the store holds none |
| S9 of the frame, "as today": the time from a Save of `!.env` to its `done`, with a `git` that takes 1 s to list the ignored paths | `at the base:` 23 ms, before any reading; `at the target:` 1,152 ms, after the reading. Finding 3 |
| S18 of the frame, "as today": a creation whose `git` fails to list the ignored paths | `at the base:` a failed setup with the failure `fatal: probe` and no path; `at the target:` the same, and no `idleKeepOuts` |
| *Cases left out*, a line with a space before its `!` in patterns no Save changed: a creation reads `idleKeepOuts` over ` !config/dev.env` in the case "gives a setup the idle lines that were to keep something out" | The line is not named, as the row says. The issue's body excepts it |
| *Cases left out*, a line that keeps out some other file: `!config/비*.env` beside `config/prod.env`, in the probe of the forms | The line acts and is not named, as the row says. The issue's body excepts it |
| `agentic mutate src/daemon/ready-made-from.ts --replace 'read = included;' ''`, under `test/ready-worktree-person.test.ts` | Red: "names, of the keep-out lines at the take, not a line whose file came to stand once it was made" |
| `agentic mutate src/daemon/worktree-setup.ts`, the lines judged by the second reading, and a field given where the paths could not be read, under `test/daemon-person-setup.test.ts`, `test/worktree-setup.test.ts` and `test/daemon-setup-approval.test.ts` | The first survived, finding 7. The second red: "gives a running setup where the command shown stands, and an ended one at once" |
| The fixes of findings 1, 3 and 6 and the case of finding 7, tried together in the clone: `tsc --noEmit`, then `test/idle-patterns.test.ts`, `test/worktree-setup.test.ts`, `test/view-facts.test.ts`, `test/setup-approval-window.test.ts` and `test/dialog-keeps-place.test.ts` | `tsc` exit 0, 124 cases passed. The first break of the row above is then red |
