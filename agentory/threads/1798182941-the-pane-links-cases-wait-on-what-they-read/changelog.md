# Changelog: the cases of a pane's links take the pointer off the card, and a missed card says what reached the page

Issue #879, and a part of issue #1681: cases of `apps/desktop/test/pane-links.test.ts` ran out of time, those of #879 on GitHub's runner and that of #1681 on the owner's Mac. Nothing in the app changes.

- **The harness takes the pointer off a link's card as well as off the link.** The app keeps a card for as long as the pointer is on it. The place the harness took the pointer to could lie under the card, so the card stayed and the case waited in vain. The pointer now goes on past the card, once, so a card that the app fails to drop still fails the case.
- **A missed link, card or opened address says what reached the page.** The failure names, with their times, the moves of the pointer and whether the harness sent them, the pointer leaving the page, presses of a key and of the mouse, the link and the card coming and going, changes of the window's and the pane's size, the page hidden or shown, and the output of the pane in front. Issue #1681, a card that never came, stays open: its cause is not known, and the next failure of the kind will carry this list.
