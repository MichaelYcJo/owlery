Closes #1884. A build that has to wait for other work of its release rests until that work has merged. Where a person archived the other work item while its pull request was still open, Owlery stopped reading that pull request. When it was then merged on GitHub, Owlery did not see the merge, and the waiting build did not start.

While a build waits for such a work item, Owlery now reads its open pull request about every five minutes, and at once when a window connects or a person has the lists read again. Once Owlery has read the merge and finds it on the base branch, the build starts by itself, also where the other work item was archived while the waiting one's run still read whether to wait. The archive may have removed the folder and the branch may be deleted. Where Owlery holds that pull request as open, the waiting work item names it.

Where the archived work item has no pull request in Owlery, or a closed one, Owlery looks for one that a person opened by hand from its branch. It looks only while a build waits, and only among the open ones, so one that was opened and merged before that, or between two looks, is not found, and the build goes on waiting.

The read and the look write nothing to GitHub and merge nothing, since a person who archived the work put it away. For an archived work item that no resting build waits for, Owlery makes neither.
