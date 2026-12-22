Closes #1800. Closes #1816.

While a person holds the mouse button down, the window waits to draw the daemon's lists, so the pressed line stays under the pointer. Where the window lost the focus during the press, that wait ended after one second, and a redraw after it lost the click. The wait now ends ten seconds after the loss of the focus, or at the release.

The failed run of #1816 lost a click. A probe that sent a loss of the focus at the press gave the same failure, but whether the failed run lost its click this way is not known. Where a test's press loses its click again, the failure now says whether the window lost the focus meanwhile.

The other two cases read once what the daemon had not settled yet:

- **The case of a failed check** read the chain's sentence between two messages of the daemon. It now waits for the sentence.
- **The case of a hotfix branch** read the lists before the daemon had read the branch. It now waits for that read, and holds the order itself, so taking a wait out fails it on every run and not only under load.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
