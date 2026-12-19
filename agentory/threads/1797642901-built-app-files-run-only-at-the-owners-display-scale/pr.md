Closes #1445. Every start of the built app in the suite now draws its page at one pixel to the point, unless `OWLERY_TEST_SCALE` names another scale, so a case reads the same page on the owner's Mac and on GitHub's hosted runner. Before, the app drew at the scale of whichever display stood first, and a case that read within a device pixel passed one run and failed another of the same tree. A value of the variable that is no decimal number above 0 is refused before the app starts.

The hosted runner's `app` job passed at this branch's code through a draft pull request into `main`, #1596, closed unmerged. `frame/questions.md` Q1, whether the scale stays fixed for every run as built or is narrowed, stands on its default until the owner answers it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
