Closes #1884. A build that has to wait for other work of its release rests until that work has merged. Where a person archived the other work item while its pull request was still open, Owlery stopped reading that pull request. When it was then merged on GitHub, the waiting build never started, and nothing said why.

While a build waits for such a work item, Owlery now reads its open pull request about every five minutes, and at once when a window connects or a person has the lists read again. Once the pull request has merged and the base branch holds the merge, the build starts by itself. The archive may have removed the folder and the branch may be deleted. The waiting work item says which pull request is still open.

Where the archived work item has no pull request in Owlery, or a closed one, Owlery looks for one that a person opened by hand from its branch. One that was opened and merged between two looks is not found, and the build goes on waiting.

The read and the look write nothing to GitHub and never merge, since a person who archived the work put it away. An archived work item that no resting build waits for costs no such call.
