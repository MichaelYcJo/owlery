# Changelog: built-app cases wait for the page they press, and the gate runs them once more with the page slowed

Issue #970. Before this change, cases of the built app kept failing on the hosted runner and passing on the owner's Mac. A case pressed an element the page had not drawn yet or was drawing again, read git before the daemon had answered the act the case pressed, or gave up a wait after 5, 10 or 15 s where a slower machine needed longer. Each failure was fixed in its own file once it showed, and the next slow run showed another.

- **The suite can slow the window's page.** With `OWLERY_TEST_SLOW=1`, the built app's page runs six times slower and its animation frames 150 ms late, so a case that leans on the page's speed fails on the build's own machine. The app a person runs reads nothing of the variable.
- **The broad gate runs each built-app file the change reaches once more, with the page slowed, after the suite passes.** Its lines say which file failed slowed, and a run that could not start says so. The gate takes longer for a change that reaches a built-app file.
- **A case presses through the harness's waited presses.** A click, a key and typed text wait until their element stands in the page, is enabled, holds still and, for a key or text, holds the keyboard, and then send. The harness refuses an input sent past those waits, and a case that means to press the page as it stands says so through the raw input.
- **A wait for a state has one bound, 30 s.** The harness's waits take it unless a case names another, and the short fixed deadlines of the built-app files and their helpers moved to it. A wait that measures time on purpose keeps its own and says so.
- **A case that pressed a stage, an unstage or a commit reads git once the window shows the daemon's answer.** The control or the commit button holds `aria-disabled` until the daemon answers, and git is read once after it.
- **The case of #653 reads the keyboard in the pane once the dialog's close event reached the page**, after Cancel and after Escape.

Nothing a person sees in the app changes.
