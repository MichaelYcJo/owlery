# Changelog: a terminal that ends or cannot start no longer closes all the others

Issue #305. Now and then, Owlery's background process ended just as a program in a terminal ended. It happened where Owlery told that terminal its size in the same moment, as it does when you open a terminal, bring one to the front or change the size of the window. Every open terminal then closed, the agents at work in them were cut off, and the window loaded again.

- **A size that reaches a terminal whose program has just ended now changes nothing.** The background process goes on, and every other terminal stays open. The terminal that ended keeps its tab and its last line, as any ended one does.
- **A terminal that your Mac refuses to start now says why, and closes nothing.** A Mac limits how many programs run at once. Opening one more terminal past that limit used to end the background process, and every open terminal with it. Now the terminal is not opened, and the line at the bottom left of the window says that the system started no process, that too many may be open, and to close some and try again.
- **A new work item is made even where its first terminal cannot start.** Create used to answer with an error there, although the work item had been made. Now the work item opens, with that terminal shown as ended and the reason in it.

**What to know:** if something still ran in Owlery while you updated it, the older background process stays until it restarts, and until then it can still end in these ways. "Restart Daemon…" in the menu restarts it. It first names what still runs, since the restart ends that.

## A press on the inspection sheet is no longer lost while the sheet reads its records again

Issue #2187. The inspection sheet reads its records again each time the work item's records or its chain move on, as after a commit of a review round. Until the answers came, the sheet looked as it did before, but some of its controls did nothing or the wrong thing.

- **A press on a finding's place, such as `feature.txt:1`, now opens that finding at once.** It used to do nothing in that moment, and you had to press again.
- **"Hide the record" now hides the record.** Pressed in that moment, it used to bring the record back as the answers came.
- **"Show the record" now shows it at once, and it stays shown as the answers come.** It used to show nothing until then, so a second press took the first one back.
- **A press on a place of the approval line now marks its stages on the sheet at once.** The marks used to wait for the answers.
- **A record you have open stays open as the sheet reads again, and shows its newest text once that is read.** It used to close by itself as the new answers came.

**What to know:** the press acts on the sheet as you see it. Where newer records no longer hold the finding, it still opens the finding you pressed. The sheet then shows the newer records when you come back to it. An open record still closes where the newer sheet no longer holds the line it stood under, and where Owlery could not read the records at all.

## For whoever works on this repository: the window's tests read what a person sees

Issues #2067, #2093, #2094, #2137 and #1219. Nothing changes in the app. Some tests that press the window failed now and then on a slow machine, although the app had done nothing wrong. They now wait for the state they read, or read what a person sees of it.

- **A wait on a promise now fails, and says so.** `BuiltApp#until` took a promise for a state that holds, so such a wait ended at once and could never fail.
- **A wait, a press or a read of the window that fails says so where Owlery's background process has ended since the app's start.** It gives the line of the log that tells how, or says that none does yet. The failure used to speak of the window's page alone.
- **A test that starts the app has the time that a start and a stop may take.** Where its limit was shorter than that, the limit is now computed from the waits inside it, so the wait that ran out is the one the failure names.
- **A test that a view keeps your place compares where the text stands in the window.** It used to compare how far the view had scrolled, which changes when rows come in above the text, although the text stays where it was.
- **The tests of the card over a link in a terminal take the pointer's move and the link's going in either order.** The browser gives the two in both orders.
- **The tests of the Files tab ask which folders and files were read, and count no readings.** Owlery may read them twice for one change.
- **A test and a screenshot no longer read a moment too early:** the line that says a decision was carried to an issue, and the count of cleared inspections in the picture of the summary.
- **The test of two archives asked for one after the other lets the second answer through.** On a slow page it held that answer back for good, and the dialog never opened.
- **The tests of a press while an answer arrives open their view afresh**, and no longer where another test left it.

Issues #1614, #1636 and #512 are about the same tests.

- **The tests that bring an inspection back wait for each stage of the chain they start**, and a wait that runs out names the stage that did not come. One wait used to cover the broad gate, the inspector's session and the reading after it, and ran out on a slow machine with every stage at work.
- **A failed test leaves no open dialog and no unsaved edit to the next one**, in each file whose tests share one running app. One failure in the tests that edit a file in the Files tab used to fail the ones after it. After a failure in those tests, in the ones of the "New work item" form or in the ones of a repository's setup, the window now loads anew, so nothing the failed test changed in the page reaches the next one. The tests that edit a file and the ones of the form also make for themselves what an earlier one would have left them, such as an edit, a file's text, a commit or the open form. In other files, a test that reads what the failed one made or changed can still fail after it.
- **A test whose app has ended fails at once and names what it asked the window for.** It used to wait for that answer until its own time ran out, and then named nothing.
- **A slow creation in the tests of the "New work item" form fails its own test and no other.** Each test that creates a work item takes a repository of its own and says whether the worktree or the view did not come. The answer to a failed test's creation goes to a page that is gone.
- **Two more tests that a list keeps your place compare where its text stands:** the lists of the sidebar and the inbox as they are drawn again, and the list under the field "Issue".

## Your pointer no longer reaches a window that a test or an agent opens

Issues #2060 and #1681. Owlery as you start it is unchanged, and so is the place of its window. This is about the Owlery that a test or an agent starts in the background on the Mac you work at. Its window used to stand on your display, where you did not see it and your clicks went through it. Your pointer still reached it, and a test could fail by where your mouse happened to be.

- **The window of such a start now stands past every display.** No display shows it, and your pointer does not get there.
- **If you plug in a display or change one, the window goes past the displays again.** Until it has, you still do not see it, and your clicks still go through it.
- **The tests that open the menu of a field have the page draw that menu.** macOS opens none for a window past the displays. So no test shows that macOS's own menu opens. A person sees that in the app.

## For whoever works on this repository: a test run says that your Mac's screen is locked

Issue #496, and one failure that issue #879's runs on GitHub met. Nothing changes in the app.

- **A run that holds tests of the window says so in one line where the screen is locked, before its tests start, and goes on.** While the screen is locked, macOS opens no menu, so a test of the window can fail although the app is right, and the failure does not say why. The line speaks of the screen in use, and not of a second person's locked session behind it. A screen you lock later is not named. No run on a locked Mac has shown yet that every test of the window passes there.
- **A test of the Changes tab counts only what it asks about.** While a work item's folder is gone, the tab says so in place of a file's lines, and does not ask for them again until the folder is back. The test could take the first reading of another file, one that had just come near the screen, for such a second ask, and fail, as it did once on GitHub.
