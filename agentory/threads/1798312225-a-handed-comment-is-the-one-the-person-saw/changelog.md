# Changelog: a comment you hand to an agent is the one you saw

Issue #2044: a text from GitHub can hold characters that a page draws as nothing, and a whole sentence can be spelled in them. You did not see them, but the agent you handed the text to read them. Now a sign such as `⟨U+E0072 and 12 more⟩` stands in their place. You see it in a work item's view, in the comments on its pull request and in a failed check's name and output, and in the lines of a shared workflow before you adopt or update it. The records and prompts Owlery now writes for an agent hold the same sign in the text of a handed comment, a failed check, an issue, and a release's pull requests and milestone. Emoji, and words of scripts written with such characters, such as Persian, Hindi and Thai, stay as they are.

A comment is also handed as the text you ticked. Where its text was edited on GitHub since, the view shows the new text, takes the tick away and names the comment's author, so you read it before you tick it again. "Hand to the crafter" is off while the text of a ticked comment is not on the screen.

Issue #2053: after you looked at a work item with comments on its pull request, a work item with no pull request could show those comments, with the buttons that hand them over, as its own. Now its view shows none of them, and nothing is still ticked when you go back to the first one.
