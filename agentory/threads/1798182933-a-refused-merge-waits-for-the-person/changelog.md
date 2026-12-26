# Changelog: Owlery tells you when GitHub did not make a merge you gave it

Issue #1641: when you give Owlery the merge of a work item, it asks GitHub for the merge once the work is cleared. When GitHub did not make it, the work item's line stayed "Cleared", and the reason stood only in the work item's view.

- **The line waits for you.** When Owlery asked for the merge and GitHub left the pull request open, the line stands under "Needs you" and says "GitHub did not merge the pull request". When the branch needs a merge of its base that git cannot make alone and that no pass of the crafter makes, it says "The merge of the base is yours".
- **You get one notification for each refusal**, with the same words, while a window is connected. A click opens the work item's view. A muted work item raises none, and neither does the one you are looking at.
- **The view says why.** Under the pull request stands what GitHub answered, with each check the base's rules require and the pull request lacks, and when Owlery asks again. "Merge" there asks at once.
- **Owlery reads the pull request after each merge it asks for**, so a merge that went through although the call failed reads "Merged". While it could not read what became of a merge, it asks no other merge you gave it into the same base, and the pull requests that wait say so.
- **A release says the same of its own merge.** Its row in the "Open a release" dialog says what GitHub answered, and Owlery asks again at each read of the close.
