# Grounding: a press on a finding keeps its click

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "A press in the window outlasts the lists the daemon sends" | The rule a press has. Its hold begins at the press and ends at the release, or ten seconds after the window lost the focus, and *Scope* items 1 and 2 bring more draws under it. It also has the lists taken at once and the notifications raised at once, which rules out a hold on every message. |
| `docs/architecture.md` *Overall layout* | A file holds 1,000 lines at most, and one subject. The hold and its rule stay in the modules that have them. |
| `docs/testing.md`, "A case presses the window through" | The case sends the press and the release apart through the harness. |
| `docs/roadmap.md` *Releases and the tracker* | Which part outside the scope becomes an issue. |

## Facts

What produces the symptom stands in this repository: the Changes tab draws a finding anew at each of the daemon's answers, at once, whether or not the mouse is down (F1 to F4).

| # | Fact | Label |
|---|---|---|
| F1 | A press of a finding's place asks the daemon for three reads: the file at the round's commit, the fix's list and the fix's diff. The finding is drawn at the press, with its button, and again at each answer or refusal. Each draw replaces everything in the tab, the button among it. | read, `apps/desktop/src/renderer/finding-view.ts` |
| F2 | None of those draws goes through the hold. The draws of the daemon's lists do, and so does the file of the Files tab. | read, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/files-view.ts` |
| F3 | With one answer handed over during the press, the button left the page and no click came, for each of the three answers and for a refusal. With none handed over, the click opened the file. | `executed`: a case file `test_tmp_finding.test.ts` in a clone of the commit read, in the built app with its own daemon, which kept the daemon's answers back and handed one over during the press |
| F4 | With the daemon's answers left at their own pace, and the button pressed as the view `files-finding` of the screenshot run presses it, as soon as it stands, 4 of 60 presses in one run lost their click, in the words the issue quotes, and 0 of 60 in another run. | `executed`: the same file, two runs on the owner's Mac while other sessions worked on it |
| F5 | The case of the finding's button in `apps/desktop/test/files-view.test.ts` waits until both halves are drawn, so it never presses into an answer. The view `files-finding` waits for the button alone. | read, `apps/desktop/test/files-view.test.ts`, `apps/desktop/test/screenshots-views.ts` |
| F6 | With the finding's answers and the pane's start passed through the hold, the click reached the button in each of those trials, and 0 of 60 presses at the daemon's own pace were lost. | `executed`: the same file, on a trial change in the clone |
| F7 | A pane that starts in the view during the press hides the tab, and a dialog that opens during the press covers it. Each lost the click with the button still held. | `executed`: the same file, with a `started` message and a dialog opened during the press |
| F8 | What a message of the daemon can do to the finding's button was listed from every call that draws the view, puts a place, a pane or a screen in front, or opens a dialog, and from who calls it. The lists' draws wait already. What is left is the finding's own answers, a pane that starts, a work item that was made, the archive dialog at its plan, the dialog of the records place at a registration, and an answer that draws the view after the lists dropped its work item, which leaves the view. | read, with `git grep` over `apps/desktop/src/renderer` for `showView`, `putInFront`, `leaveView`, `openView`, `openList`, `opened(` and `showModal` |
| F9 | A read that is drawn again and is no finding's replaces the lines of a file whose diff changed, with the controls in them. The answers of the line comments replace the count, the send and the cards. So the tab's other controls lose a press the same way. | read, `apps/desktop/src/renderer/diff-view.ts`, `apps/desktop/src/renderer/line-comments.ts` |
| F10 | The hold of `apps/desktop/src/renderer/press.ts` alone draws at once what is asked for after the release and before the held draws ran. The hold over it that also waits for a menu runs what it kept in order first. An answer of the line comments carries the whole list, so an older one taken last would show an older list. | read, `apps/desktop/src/renderer/press.ts`, `apps/desktop/src/renderer/line-comments.ts` |
| F11 | A listener added to the page's socket from outside runs after the window's own, so a case cannot keep an answer back with one. The probe replaced the reading of a message's data. | `executed`: the probe's first run, in which no answer was kept back |
| F12 | Output of a pane that has no screen is dropped, and a pane that comes on the stage is asked for its replay. So a pane whose coming in front waits loses nothing it printed. The sign-in pane of the Accounts dialog has no such replay: what it prints before the window took its start is lost. | read, `apps/desktop/src/renderer/stage.ts`, `apps/desktop/src/renderer/sign-in-pane.ts` |
| F13 | #1925 is a draft into `main` that nobody ran. It changes the four dialog lines of `takeHeadlessSession` in `apps/desktop/src/renderer/renderer.ts`, and adds `apps/desktop/test/dialog-headless-hold.test.ts`. It changes neither `apps/desktop/src/renderer/press.ts` nor `apps/desktop/src/renderer/draws.ts`. | read, `gh pr diff 1925`, on 2026-12-25 |
| F14 | `apps/desktop/src/renderer/renderer.ts` stands at 959 lines under the limit of 1,000 of `scripts/file-sizes.mjs`. | `executed`: `wc -l` |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Every message of the daemon waits while a press lasts | A person drags a selection over a terminal for half a minute: every pane stops printing, and the notification that an agent waits for them comes after the release. | The policy has notifications raised at once, and the output of a pane is no draw that takes a button. |
| Every answer to a request of the window waits, at the one place the messages arrive | A sign-in pane's first lines come before the window took its start, and the address to sign in at is lost (F12). A refusal the status line says at once today would wait. | One place, but the order of every kind of answer against the lists and the output would have to be shown right, which is more than one pull request closes. |
| The finding's answers alone wait | A hunk's staging control or a comment's send in the same tab loses its press at the same kind of answer (F9). | It is one more exception. The rule for the whole tab is one sentence, and costs a few more calls of the same hold. |
| The finding's head stays in the page, and an answer draws its own half alone | A pane that starts or a dialog that opens still takes the click (F7), and the tab's other controls still lose theirs. | It holds one button, and gives the tab a second way beside the window's own. |
| The window sends the click itself where a draw replaced the pressed button with one that looks the same | The button now stands for another file, and the click acts on what the person did not see. | The policy has a press act on what the person saw. |
| The screenshot run waits for the finding's halves before it presses, or presses again | The run passes, and a person still loses the press. | It answers the symptom. The view keeps its press at once, which is a person's. |
