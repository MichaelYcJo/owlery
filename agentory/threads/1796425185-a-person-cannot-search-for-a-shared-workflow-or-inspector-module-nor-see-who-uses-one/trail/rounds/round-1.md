# Review round 1: 1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one

```iadd
target: 5e146dd7 against origin/release/v0.4.0
```

This is the work item's first round, so no fact is carried from an earlier record: every verdict below was reached at `5e146dd7`. The round read the whole change from the merge base with `fa734b66` (`git diff origin/release/v0.4.0...HEAD`), the frame, the plan, the questions, `gaps.md`, `changelog.md`, both phase records, and the shots the work commits. The merge `5e146dd7` took #700's third item, which changes the role bundle's texts and their cases. The round reviewed none of that text, and held this work's diff against the merged tree, where the narrow run below ran.

## Findings

### 1. Under a daemon of #351's build, the listing of a GitHub source says "Counting the copies of its files on GitHub…" and never stops

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/adoptions.ts:376`, `apps/desktop/src/renderer/view/adoptions.ts:388`, `apps/desktop/test/view-adoptions.test.ts:315`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in the round's clone at `5e146dd7`; read `apps/desktop/src/renderer/adoptions.ts:193`, `apps/desktop/src/renderer/adoptions.ts:262`, `apps/desktop/src/renderer/view/adoptions.ts:350`
```

Why it matters: acceptance row 10 has the window of this build, on a daemon of #351's build, show no count and say that the daemon is of another build. The row's literal clauses hold: the search part shows the refusal, "Search GitHub" is off, no entry shows a count, and no mark is offered. But the sentence of what was read tells the person that a count is under way, and it stays so for as long as the dialog is open.

The state the dialog reaches is this. `adoptions.ts#askUsers` (`apps/desktop/src/renderer/adoptions.ts:193`) sets `usersAsked: true` when a GitHub listing answers. The old daemon refuses `countUsers` as a request it does not know. `takeSourceUsers` (`apps/desktop/src/renderer/adoptions.ts:262`) stores the refusal and leaves `usersAsked` as it was. `adoptionsDialog` then reads the daemon as one of another build and masks the count (`const users = older === null ? state.users : null`, line 376). It still hands `state.usersAsked`, which is `true`, to `countSays` (line 388). `countSays` returns " Counting the copies of its files on GitHub…" for a null count that was asked (line 352).

The probe called `adoptionsDialog` with that state. It printed ``Read `https://github.com/octo-team/flows` at `2222…`. Its owner on GitHub is `octo-team`. Counting the copies of its files on GitHub…``.

The case of row 10 (`apps/desktop/test/view-adoptions.test.ts:313`) passes only because it builds its state from `STATE`, whose `usersAsked` is `false`. The dialog never holds that state once a GitHub listing has answered. So the case cannot fail for this defect.

The fix reaches every statement of the fact. `docs/design.md` and `docs/design.ko.md` say the dialog reads "Counting the copies of its files on GitHub…" while the count is asked. That stays true once an old daemon's refusal is no longer read as a count still asked.

```ts
// apps/desktop/src/renderer/view/adoptions.ts, in adoptionsDialog
const older = [state.mark, state.search, state.users].find(fromOlderBuild)?.error ?? null;
const users = older === null ? state.users : null;
// A daemon of another build answers no count, so none is under way to say.
const usersAsked = older === null && state.usersAsked;
// ...
: countSays(listed, usersAsked, users)}`;
```

```ts
// apps/desktop/test/view-adoptions.test.ts, the case of row 10: the state askUsers leaves once a GitHub listing answered
const words = adoptionsDialog({ name: "p" }, { ...STATE, mark: { error: older }, listing: LISTING, listingAsked: true, usersAsked: true, users: { error: older } });
```

```iadd
verdict: fixed 3aa71243
answer: Fixed with the proofer's fix, read against the frame and the code first (row 10 of `frame/design.md`, and `usersAsked`'s one writer `askUsers` and one reader `countSays`); it changes the body of `adoptionsDialog` and adds no unit, so it was applied as pasted. `view/adoptions.ts#adoptionsDialog` hands `countSays` `older === null && state.usersAsked`, so a daemon of another build leaves no count under way to say. No mechanism is replaced; a guard is added. The case of row 10 in `view-adoptions.test.ts` now builds the state `askUsers` leaves, with `usersAsked: true`. Seen red with only the guard taken out (the diff of `view/adoptions.ts` reverted with `git apply -R`): its failing line is the `source.read` expect, Received "... Its owner on GitHub is `octo-team`. Counting the copies of its files on GitHub…". `agentic mutate src/renderer/view/adoptions.ts` over `older === null && state.usersAsked` written as `state.usersAsked`, as `older === null || state.usersAsked` and as `older === null`: 3 red, 0 SURVIVED. The other statements of the fact, from `git grep -n -E 'Counting the copies|usersAsked'` outside the round records, at `06019818`: `docs/design.md:481` and `docs/design.ko.md:481` say the sentence reads "Counting the copies of its files on GitHub…" while GitHub's count of a source at a GitHub address is asked, which stays true; `view/adoptions.ts:42`, `:352`, `:379`, `:390`; `adoptions.ts:27`, `:97`, `:178`, `:196`; `view-adoptions.test.ts:20`, `:274`, `:275` (the case that holds the sentence where the count is asked, a daemon of this build), `:316`. Each states what HEAD does. No sentence of `agentory/threads/1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one/trail/phases/phase-2.md` is made false by this fix. `changelog.md` says nothing of a daemon of another build, so it gains nothing.
```

### 2. Return in "Find on GitHub" searches nothing while "Source address" is empty or a listing is read

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/adoptions.ts:343`, `apps/desktop/src/renderer/index.html:1400`, `apps/desktop/test/shared-github-dialog.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_return.test.ts` in the round's clone at `5e146dd7`; read `docs/design.md:481`, `docs/design.ko.md:481`, `agentory/threads/1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one/changelog.md:5`
```

Why it matters: this pull request writes the dialog's row in `docs/design.md` and `docs/design.ko.md` (line 481 in each). The row says that Return in the field "Find on GitHub" presses "Search GitHub" too. `changelog.md:5` tells the person the same: "presses "Search GitHub" or Return".

The window waits for the form's `submit` event (`apps/desktop/src/renderer/adoptions.ts:343`). It searches where the field of words holds the keyboard. Return in a text field submits the form implicitly, through the form's default button. The form's only submit button is "List" (`apps/desktop/src/renderer/index.html:1400`). The dialog disables "List" while "Source address" is empty and while a listing is read. Chromium submits nothing implicitly where the default button is disabled. A person who opens the dialog, types words and presses Return therefore gets no search, and nothing tells them why.

The probe drove the built app through Electron's debugging port. With the address field empty, "List" was disabled. The keyboard stood in `adoptions-words`, and Return there made no `gh search repos` call and left the search's sentence empty. With `o/r` in the address field, the same Return made one call and drew the answer. That second run shows the key reached the field. No case presses Return in the field: `shared-github-dialog.test.ts` presses `#adoptions-search`.

The paste-ready fix takes Return in the field of words on its own key, so it does not depend on the state of "List". It ignores the Return that ends an input method's composition, such as a Korean one. It also takes out the branch of the `submit` handler that the key no longer reaches. The design rows and the changelog then hold as written.

```ts
// apps/desktop/src/renderer/adoptions.ts, in initAdoptions
wordsField.addEventListener("keydown", (event) => {
  // Return in the field of words presses "Search GitHub", whatever the state of "List", the form's one submit button; the Return that ends a composition is the input method's.
  if (event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  if (state.plan === null) askSearch();
});
byId<HTMLFormElement>("adoptions-form").addEventListener("submit", (event) => {
  event.preventDefault();
  // The keyboard's Return in the field of an address lists the source; the plan's button commits.
  if (state.plan !== null) return;
  askListing();
});
```

```ts
// apps/desktop/test/shared-github-dialog.test.ts, before the press of "Search GitHub": Return in the field searches while "Source address" is empty and "List" is off
await value(`(() => { const field = document.getElementById("adoptions-words"); field.focus(); field.value = "review"; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
expect(await value<boolean>(`document.getElementById("adoptions-list").disabled`)).toBe(true);
await app.cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" });
await app.cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
await app.until(`document.getElementById("adoptions-search-says").textContent.startsWith("GitHub's search finds")`, "the search Return asked for");
```

The case's later steps count the calls of `gh search repos`, so the fix pass adjusts those counts by the call this step adds.

```iadd
verdict: fixed 06019818
location: `apps/desktop/test/adoptions-dialog.test.ts:153`
answer: Fixed in the pass's own words with the proofer's handler, after reading it against the frame, the design row and the code: it changes the body of `initAdoptions` and adds no unit. The replaced lines were the `submit` handler's branch on `document.activeElement === wordsField`. What they decided, read from those lines: (1) Return in the field of words with "List" on and no plan: searched; kept, now by the keydown handler, held by the Return of the case of `shared-github-dialog.test.ts` (the first search is pressed on the button and the second by Return; "List" is off there because "Source address" is empty, so that is also the defect, dropped). (2) Return in the field of words with "List" off: searched nothing; dropped, since it is the defect, and the case reads `adoptions-list` disabled before the key. (3) Return in the field of an address with "List" on: listed the source; kept, held by `adoptions-dialog.test.ts`, whose first listing is now pressed by Return in that field (it passed against the code before the change and is red with `askListing();` taken out of the `submit` handler: `agentic mutate` mutant 1 red). (4) A submit while a plan stands: returned; kept, held by a synthetic `submit` of the form while the plan stands, red with `if (state.plan !== null) return;` taken out (mutant 2 red; the first try with Return alone left that mutant alive, since no key of a person reaches the form under the plan, so the case dispatches the event). (5) The Return that ends a composition: new, held by a synthetic keydown with `isComposing: true`, which must neither search nor be prevented. The paste-ready fix's case was read too: it dispatched Return in a window whose keyboard the earlier press of "Search GitHub" had left on that button, where Return clicks the button, so the first form of the case stayed green against the old code; the case here moves the keyboard into the field first. Seen red against the code before the fix: `shared-github-dialog.test.ts` failed with "the window never showed the result of the search"; and the composing arm with only ` || event.isComposing` taken out failed on `expected [ true, true ] to deeply equal [ false, false ]`. Mutants of `adoptions.ts`, run under `shared-github-dialog.test.ts` and `adoptions-dialog.test.ts`: `|| event.isComposing` removed, `event.preventDefault();` removed, `if (state.plan === null) askSearch();` written as `askSearch();`, `event.key !== "Enter" ||` removed, and (finding 3) the count's guard removed: 5 red, 0 SURVIVED. The first run over four of them left two alive: the `preventDefault` mutant, which a case now closes by reading `defaultPrevented` of the real Return (`__taken`, `[true]`), and the plan guard of the keydown, which a case now closes by dispatching Return in the field while the plan stands and reading that no `searchShared` was sent. The class of what the key does: Return reaches the field of words or of an address, with or without a plan; no other field of the dialog takes it. The other statements of the fact, from `git grep -n -E 'Return in|presses "Search GitHub"|or Return'` over `docs`, the thread outside the round records, `adoptions.ts` and the two cases: `docs/design.md:481` and `docs/design.ko.md:481` say Return in the field presses "Search GitHub" too, `changelog.md:5` says "presses "Search GitHub" or Return", `frame/design.md:86` and `agentory/threads/1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one/trail/phases/phase-2.md:33` say the press of "Search GitHub" (the button); each is true at HEAD, and the doc row now holds in the built app where it did not. `docs/design.md:471` is the question screen. `adoptions.ts:344` and `:351` state what the code does. No built-app step beyond the two cases was added. One thing left as the proofer's fix has it: Return in the field searches where "Search GitHub" is off for a daemon of another build, and the daemon's refusal then says it where the button's off state does not; the design row says the key presses the button and stays open to this reading, so it is named here and not fixed. The shots: none of the committed views draws a changed state, so none was retaken.
```

### 3. No case holds that the window asks no count for a listing at no GitHub address

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/adoptions.ts:194`, `apps/desktop/test/adoptions-dialog.test.ts:153`
evidence: executed `git grep -n -E "countUsers|asksCount|\.failed" -- apps/desktop/test/adoptions-dialog.test.ts apps/desktop/test/shared-github-dialog.test.ts apps/desktop/test/view-adoptions.test.ts`; read `agentory/threads/1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one/trail/phases/phase-2.md:32`
```

Why it matters: acceptance rows 4 and 5 have the dialog call GitHub's count only for a source on `github.com`. For a source at any other address, the dialog only says that who uses it is counted on GitHub alone. The window keeps this through the guard `!asksCount(listing)` in `askUsers` (`apps/desktop/src/renderer/adoptions.ts:194`).

Phase 2 claimed that a mutant taking the GitHub address out of the window's guard survived #351's case of the dialog. It also claimed that "the call in `askUsers` is watched only by the case's run on a GitHub source". The code agrees. The view's cases hold `asksCount` alone (`view-adoptions.test.ts:293`). The search printed no case that reads a `countUsers` request or a `.failed` line for a `file://` listing. `adoptions-dialog.test.ts:153` comments that "the dialog asks GitHub nothing of it", but the case reads only the sentence, which `countSays` writes from `asksCount` whether or not the request goes out.

Without the guard, the window sends `countUsers` for a `file://` source. The daemon refuses it, and every entry then carries a line in `--state-failed` saying the address is no address on GitHub. No case would turn red.

The daemon answers one client's messages in order. The refusal of a count is sent before any git runs. The plan's answer needs git, so it comes after. The case can therefore read that no failed line stands once the plan it already asks for has answered, with no wait of its own.

```ts
// apps/desktop/test/adoptions-dialog.test.ts, after the plan of the adoption answered and before "Adopt and commit"
await app.click("#adoptions-back");
// The daemon answers in order, and would have refused a count of the `file://` source before this plan's answer: no entry says a count failed.
expect(await value<number>(`document.querySelectorAll("#adoptions-listed .failed").length`)).toBe(0);
await offer("adoptions-listed", "Workflow w");
await app.until(`!document.getElementById("adoptions-submit").disabled`, "the plan of the adoption", 40_000);
```

The fix pass shows the case red with `|| !asksCount(listing)` taken out of `askUsers`, as contract rule 15 asks.

```iadd
verdict: fixed d61c069e
answer: Fixed in the pass's own words, since the paste-ready case was read against the daemon first and found to race. Its `.failed` read stands after the plan's answer, and in the pass's run it stayed green with the guard out, because the refusal of the count waits for the daemon's lookup of the login shell's environment (`daemon-shared-github.ts#cli`) and reaches the window after the plan's answer; a wait that did show the line (an `until` of 15 seconds, run once and not kept) passed with the guard out, so the line does arrive and the read came before it. The case therefore reads what the window sent, which no daemon answer gates: from the press of "List" on it notes the types of the messages of `WebSocket.prototype.send`, and once the `file://` listing shows it expects `["listSource"]`, since `askUsers` sends `countUsers` as it takes the listing. Seen red with only `|| !asksCount(listing)` taken out of `askUsers` (the one guard of the finding): the failing line is `expected [ 'listSource', 'countUsers' ] to deeply equal [ 'listSource' ]`; a later `agentic mutate` of that guard ran 5 mutants with the other four of finding 2, 5 red, 0 SURVIVED. The finding's `evidence:` search, `git grep -n -E "countUsers|asksCount|\.failed"` over the three cases, run again at `06019818` with the other files that name the guard, printed `adoptions.ts:14`, `:194`, `view/adoptions.ts:345`, `:351`, `adoptions-dialog.test.ts:160`, `view-adoptions.test.ts:11`, `:293`, and the thread's `changelog.md:6` and `phase-2.md:11`; each states what HEAD does. `agentory/threads/1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one/trail/phases/phase-2.md` line 32 says that a mutant taking the GitHub address out of the window's guard "survived against #351's case of the dialog, since the daemon's refusal of the count arrives after that case has read the list", and that the call is watched only by the case on a GitHub source: false of HEAD, where the case of `adoptions-dialog.test.ts` reads the sent messages and is red on that mutant; it stays as it reads, as the phase record of its commit.
```

## Confirmations

What matched: each new subject stands in its own module, as *Scope* items 1 to 5 and 19 and the `chosen` rows place them. They are `github-search.ts`, `github-answers.ts`, `shared-search.ts`, `shared-users.ts`, `publish-mark.ts` and `daemon-shared-github.ts`. `daemon.ts` gains the subject's field, construction, table entry and close alone (`daemon.ts:180`, `daemon.ts:469`, `daemon.ts:592`, `daemon.ts:732`). `daemon-handlers.ts` gains the four rows, and `github.ts` and `daemon-pull-request.ts` change in comments and one type union only. The judgment of the note is `accepted-inspectors.ts#acceptedNote`, and `daemon-adoptions.ts:99` calls it with the entry's module. Read.

What matched: H1 holds word for word. `publish-mark.ts:16` spells the topic `owlery-workflow`. The search passes `--topic` with it alone (`shared-search.ts:65`), and the setting passes `--add-topic` with it alone (`publish-mark.ts:45`). H2's six files exist and each holds cases of its module. Read.

What matched: the `chosen` rows hold. The search runs `--sort updated` (`shared-search.ts:65`). The count runs one `gh search code` and counts a hit by path, by repository other than the source, and by the address between double quotes in a fragment (`shared-users.ts:56`). A refusal at the limit is read from `gh api rate_limit` after an exit other than 0 and 4 (`github-search.ts:85`). The keeper holds successful answers in memory alone and keeps no refusal (`github-answers.ts:28`). The mark is set by `gh repo edit <owner>/<repo> --add-topic owlery-workflow` at the confirmed press. The note reads the list at the checkout's commit (`accepted-inspectors.ts:134`), and an entry with a note still offers its adoption. The messages' types stand in `protocol-adoption.ts`. Read.

What matched: acceptance rows 1 to 9, 11 and 12 are kept in code and held by the cases the round read in `github-search.test.ts`, `github-answers.test.ts`, `shared-search.test.ts`, `shared-users.test.ts`, `publish-mark.test.ts`, `daemon-shared-github.test.ts`, `accepted-inspectors.test.ts`, `daemon-adoptions.test.ts`, `view-adoptions.test.ts` and `shared-github-dialog.test.ts`. The bound of a search holds at its edges: the call asks for 32, and `listedFor` cuts to 30 after the repository the dialog is open on is left out, so `cut` is true only where more than 30 others stand (`shared-search.ts:70`). A kept answer is used strictly under the minute (`github-answers.ts:42`), as row 12 states. Row 10 is finding 1. Read.

What matched: the narrow run at `5e146dd7` passed. It covered the 137 files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the change touches, with `adoptions-dialog.test.ts` and `shared-github-dialog.test.ts` among them. It was run with `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs` in `apps/desktop`: 134 files passed and 3 were skipped, with 2201 cases passed and 8 skipped. Executed.

What matched: the phase records' claims the round checked hold. Phase 1 claims a request for the same key waits for the call under way, and `github-answers.ts:54` does so. It claims the search asks for 32, and `shared-search.ts:65` passes `RESULTS_LISTED + 2`. It claims the count refuses another host before `gh` runs, and `shared-users.ts:76` throws before `callGh`. Phase 2 claims `daemon-shared-github.test.ts` expects the field `topic`, and line 58 does. Each commit the plan's *Status* cells name is an ancestor of the target. The mutation counts of both phases were not run again by the round: they are the build's claims, read. Read and executed (`git merge-base --is-ancestor`).

What matched: phase 2 asked the round to judge two surviving mutants as equivalent: the guard `state.marking !== "confirm"` in `setMark` (`adoptions.ts:210`), and "Add the topic" turned off while the setting is sent (`view/adoptions.ts`, `markWords`, `enabled: marking === "confirm"`). The argument holds. The button is drawn only inside `adoptions-mark-confirm`, which is shown only in the states `confirm` and `setting`. It is enabled only in `confirm`, and `setMark` has no other caller than its click (`adoptions.ts:377`). With the guard in `setMark` gone, a disabled or hidden button sends no click. With the button left enabled, the guard returns at `setting`. So neither mutant changes what a person can cause while the other stands. Cancel during a setting, followed by a second confirmed press, sends a second `gh repo edit`, and row 9 accepts that, since two settings set one topic. Read.

What matched: phase 2 asked about the refused workflow `legacy`, which still shows a count and the note. This is no finding. `adoption.ts#readName` (`adoption.ts:158`) reads the module a refused workflow names from its file, so the note names a module the file truly names. The count line counts copies of that file on GitHub, which exist whether or not the loaders read it. The entry offers nothing, so no reader adopts on either line. Acceptance rows 5 and 6 name each entry and exclude no refused one. Read.

What matched: phase 2 also noted that no shot shows a count that failed. This is no finding. The style rule `#adoptions-dialog .shared .failed` (`index.html:681`) draws the line in `--state-failed` at `--size-second`, as both editions' row states. `view-adoptions.test.ts:289` holds the line under each entry with the offer kept. *A pull request that changes the window carries its screenshots* asks for a shot of each listed view, not of each state a view can hold. Read.

What matched: the shots under `screenshots/` were opened against the dialog's row in `docs/design.md`. These were `night-watch-dark-adoptions-search.png`, `night-watch-light-adoptions-counted.png`, `night-watch-dark-adoptions-mark.png`, `register-light-adoptions-search.png` and `desk-dark-adoptions-listed.png`. Each shows the parts in the row's order. "Search GitHub", "List", "Mark for search…", "Cancel" and "Add the topic" are each drawn as a button that is not the main one. Each found repository is a row of a list of records, with its `<owner>/<repo>` in the fixed-width face. The count, its repositories and the note are an entry's lines. The time of a kept answer ends the sentence it dates. Register draws a rule under each found row. Read.

What matched: acceptance row 5 has the count say the number "or more" where the hits fill the bound. `usersLines` does so for every entry, so an entry whose file has no counted copy reads "0 or more copies on GitHub name this source" when the hits filled the bound. The probe printed that line. The line is true and is what the row asks, and it tells the person little. Executed.

What matched: every `from` of `## Rule changes` quotes words that #351's design (`agentory/threads/1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated/frame/design.md`) writes in its `to`. The settle places that design before this one. Executed (`git grep -l -F` on each `from`).

One subject: `apps/desktop/src/daemon/daemon.ts` The daemon's root, which builds each subject, wires the handler table and runs the close, gains only the new subject's field, its construction, its row in the table and its close, so it still holds one subject.

One subject: `apps/desktop/src/renderer/index.html` The window's page of markup and style, listed in `EXCEPTIONS` of `scripts/file-sizes.mjs` as holding no logic, gains only the dialog's search part, the mark's sentences and buttons, and three style rules of that dialog, so it still holds one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The search, the count, the read of the mark and its setting against GitHub through a logged-in `gh`, the shape `gh repo view --json repositoryTopics` prints among them | `frame/questions.md` Q1, `gaps.md` `## Not verified` | the owner, by the run of Q1 on a build of this branch |
| The spelling of the topic `owlery-workflow` | `frame/questions.md` Q2 | the owner |
| The suite, the typecheck and the lint whole, which contract rule 2 leaves to the broad gate; the suite stays `unverified` until that run | `agentory/config.json` `Broad gate` | the orchestrator |

Once the fix pass closes the findings above and a verifying round leaves nothing open, the orchestrator's steps come due in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them. Those are its runs on the real path, which Q1 leaves to the owner, then its broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, in the round's clone at `5e146dd7` | `adoptionsDialog` with the refusal of another build in `mark` and `users`, a GitHub listing and `usersAsked: true` gave a read sentence ending "Counting the copies of its files on GitHub…", and the case asserting otherwise failed. `usersLines` for a cut count with no copy of the file gave "0 or more copies on GitHub name this source, …". |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_return.test.ts`, in the round's clone at `5e146dd7` | In the built app, Return in `adoptions-words` with "Source address" empty printed `{"listDisabled":true,"focused":"adoptions-words","searchCalls":0,"says":""}`. With `o/r` in the address field it printed `{"listDisabled":false,"searchCalls":1,...}` and the search's sentence. |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <the 137 files>`, in `apps/desktop` of the branch's worktree at `5e146dd7` | 134 files passed and 3 were skipped. 2201 cases passed and 8 were skipped, and the command exited 0. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | It named `apps/desktop/src/daemon/daemon.ts` at 880 lines, 875 at the merge base, and `apps/desktop/src/renderer/index.html` at 1476 lines, 1459 at the merge base, each past the guide of 800. |
