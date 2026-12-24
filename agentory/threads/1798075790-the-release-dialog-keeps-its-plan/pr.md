Closes #1928. Closes #1778. In the dialog "Open a release", the plan of a version a person typed went out of sight and was asked again about every two minutes while another release of the repository was closing, though no release had moved. Each new plan cost its calls to GitHub. The daemon notes the time of each read of the close, and the dialog took every change it did not know for a move of the release.

The dialog now names what moves a plan: which release it is, its version, its state, the commit it was cut from, its milestone, a stop, and its close's pull request, merge commit and tag. A plan is asked again where one of them changed. The time of a read, the sentence on what a close waits for, and a field a later version adds drop no plan. A plan that is older than the repository does no harm, since the daemon reads the remote and GitHub again when "Hand over" is pressed.

A second guard against two hand-overs at once is gone. The button is drawn off at the press, and a test now fails where it is not.

The scroll bar of a dialog's list was drawn over the last 16 px of the presses that end a row, such as "Take this number" and "Hand over". The rows of such a list now end before the bar while the list scrolls. A list that fits is drawn as before. The rule holds for every dialog's list, so "Keep" in the archive, "Show" among the hidden repositories and an account's press stand clear too.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
