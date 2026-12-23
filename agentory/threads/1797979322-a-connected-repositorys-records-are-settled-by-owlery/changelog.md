# Changelog: a reversed decision moves to an issue from the settle's dialog, and a waiting release says how to settle its records

Issue #139: "Settle the records…" in a repository's menu keeps the directory of a work item whose record holds a decision you reversed and nobody acted on. The dialog named that decision and offered nothing to do with it, so the directory stayed at every settle.

## Carrying a reversed decision to an issue

- **A row that a reversed decision gives now ends with "Carry to an issue…".** It opens a dialog with the title and the body of an issue, drafted from the record: what was decided, its grounds, who decided it where the record says, your message that reversed it, and the record's own lines. You change both as you like. Nothing is written, and nothing of the record reaches GitHub, until you press the button.
- **"Open the issue and carry" opens the issue through your `gh`, under your GitHub account.** It goes to the repository your main checkout's remote `origin` names, and the dialog names that repository before you press. In a clone of a fork the issue goes to your fork and never to `upstream`. Where that repository cannot be read, or has its issues turned off, the dialog says so and nothing can be carried. Where `origin` names another repository by the time you press, the carry is refused with the names of both, and you open the dialog again. Owlery then writes the decision as carried to that issue, in one commit in the repository's main checkout. The commit is not pushed. The next settle removes the directory, unless another row keeps it.
- **You can name an issue that already exists.** Type its number in that repository, and the button reads "Carry to this issue". Owlery adds nothing to that issue. A pull request's number, a closed issue and an issue that was moved to another repository are refused.
- **Owlery checks the main checkout before it reaches GitHub.** Where the commit could not be made, for example because the record has a change you have not committed or the checkout moved since the draft was read, the dialog says why and no issue is opened.
- **While the carry is under way, the dialog says so.** Closing the dialog does not stop the carry. Owlery says there, in the dialog of the settle, or in the status line where both are closed, how it ended.
- **Where the issue was opened and the commit failed, the dialog names the issue and fills in its number.** The next press carries to that issue and opens no second one.
- **Where GitHub may hold an issue that `gh` gave no address of, the dialog says so each time you open it for that decision.** Read the repository's issues before you press again, and carry to the number if the issue stands there. A dialog in another window, whose carry waited behind one that opened the issue and made no commit, names that issue each time in the same way, but for the second case below.
- **What you typed is kept.** You can close the dialog, put right what it named and open it again with your text in it. The text goes once the decision is carried or the window loads again.

Two cases are not covered:

- If Owlery's daemon ends between the opening of the issue and the commit, nothing in the window says that the issue exists.
- If two windows carry one decision at once, and the first one's issue is opened and not written while the checkout moves or its record is changed, the second window says only what is wrong with the checkout, and not that an issue stands (#1859).

In both, look at the repository's issues before you press again, and carry the decision with that issue's number.

## A release that waits for its records

- **The row of a release in "Open a release…" now says how to settle its records.** Where Owlery does not settle the repository's releases itself, the row used to say only that a settle removes the directories. It now names two ways. You press "Settle the records…" with the main checkout on the release's branch and level with the remote, and push the commit, or you turn on "Settle a release once its work has merged" in the repository's settings. With that setting on, the row does not ask for it.
- **A directory that no settle removes is named apart, with the reason.** This is one Owlery cannot read, or one that holds the release branch's own work. You mend or remove it by hand and push the change.
