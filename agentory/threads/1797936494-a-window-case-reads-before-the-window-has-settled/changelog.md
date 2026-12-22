# Changelog: a press held while the window loses the focus keeps its click, and two cases wait for what they read

Issues #1800 and #1816: three cases failed under load and passed when their files ran again.

- **A press interrupted by another window keeps its click for ten seconds.** While the mouse button is held, the window waits to draw the daemon's lists, so the pressed line stays under the pointer. Where the window lost the focus, that wait ended after one second. A press held longer then lost its click if the lists were drawn again before the release. The wait now ends ten seconds after the loss of the focus, or at the release. Whether the failed run lost its press this way is not known: a probe that sent a loss of the focus at the press gave the failure's message.
- **The case of a failed check waits for the chain's sentence.** The daemon sends the failed check first and the chain's sentence in a later message. The case read the sentence once, between the two.
- **The case of a hotfix branch waits for the daemon's first read of the branch.** The daemon answers a new client after half a second even where that read has not ended. The case read the answer once.
- **A test whose press lost its click says whether the window lost the focus.** Where a wait fails after a press that arrived on its element and gave no click, the message says whether the window heard a loss of the focus while the button was down, and how long before the release. If the press of #1816 is lost again, the message shows whether this was the way.
