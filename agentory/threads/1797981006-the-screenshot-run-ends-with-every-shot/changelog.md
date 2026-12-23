# Changelog: the screenshot run ends with every shot of every theme, and costs less for each

Issue #1209: `pnpm run screenshots` could fail in the views of the shared workflows' dialog, and with all three themes asked for it could not end inside its limit. A daemon keeps an answer of GitHub for one minute, and the two views asked twice at each appearance and expected the second answer to be the kept one. Where two appearances came about a minute apart, the minute ended between the two requests and the wait ran out.

- **A view that shows a kept answer asks again only after a new one.** The search of GitHub and the count of a source's copies read from the first answer whether the daemon had kept it.
- **Each theme is a case of its own, under a limit that follows its shots.** A run of all three themes ends with every shot. A view added to the run changes no limit, a theme that fails names itself, and the later cases are then skipped.
- **A shot is taken once its view stands at rest, and no fixed time is waited for.** The run waited 300 ms before each shot, which hid the views that were not yet whole when their own wait had ended. Each view now waits for what its shot shows, and a view with a terminal waits for the lines its pane printed. The run then waits for the motions that end, a terminal's fading scrollbar among them. A view that does not come to rest, or a page that draws no frame, fails the run with the view's name.
- **A view that changes git presses the refresh button** and waits for its answer, in place of the daemon's next look at git.
- **The dialog "Open a release" is pressed only once both of its answers are drawn.** A press that an answer met was lost, and the run failed there.
