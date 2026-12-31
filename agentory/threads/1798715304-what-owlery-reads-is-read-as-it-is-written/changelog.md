# Changelog: a review or an inspection is no longer refused for a line of HTML in its text

Issue #2104. The agents that review and inspect a work item write what they find as plain text, with a small marked block for each finding and each verdict that Owlery reads. A line of HTML in that text, such as `<div>` or a `<details>` section, a comment, or some code quoted in a list could leave Owlery unable to tell where a block stood. It then refused the whole answer, and the review or the inspection failed, although nothing was wrong with what the agent had found.

- **A line of HTML, a comment or quoted code above a block no longer keeps Owlery from reading it**, but for the cases the third point names. That is so for reviews and inspections, and for the other records Owlery keeps of a work item in the same form, such as the decisions and the runs of the broad gate.
- **The check `inspection` on a pull request reads the records by the same rule.** In a repository you connected, the check runs at the Owlery release its workflow names. Until that names this release or a later one, the check still refuses such a record, with the line.
- **A block is still refused where it may be only an example.** That is a block inside a comment, one between two lines of three backticks that can quote it, or one in a list. The review or the inspection then still fails, and Owlery names the line and says what to change. A finding that went missing without a word would cost you more.
- **An example is quoted in a fence of four backticks**, and nothing is read from it, as before. The agents that review and inspect are now told so.
- **A settle no longer keeps a work item's records only because a comment or a line of HTML stands above or below the blocks of its `gaps.md`.**
