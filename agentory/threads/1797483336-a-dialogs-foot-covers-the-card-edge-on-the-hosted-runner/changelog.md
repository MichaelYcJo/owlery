# Changelog: a dialog's foot no longer fails the hosted app job over the card's edge

Issue #1416: the first case of `apps/desktop/test/dialog-foot.test.ts` failed both `app` jobs of release 0.10.0's pull request on the hosted macOS runner, reading the card's edge beside every dialog's foot as covered.

- **No dialog changes on screen.** The card's edge was drawn in sight beside and under each dialog's foot at one pixel to the point as well as at two, so the case was wrong and the drawing was right. The foot's rule and `--card-edge` stand as they were.
- **The case now reads the edge from boxes.** It had asked which element stood at a point half a point inside the card's side. On a page of two pixels to the point that point stood on the card, and on a page of one pixel to the point it stood on the foot, so the answer turned on the screen. The case now asks that the foot and each part inside it stand at least the edge's width inside the card's left side, its right side and its lower side, the width being the spread of the dialog's inset shadow as the page computes it. A theme whose edge is wider than the gap the foot leaves fails it.
- **A failure names what it read.** For each dialog where the edge is covered the case's failure names the side, the part whose box reaches into the edge and how far inside the card's side it stands.
- **`docs/testing.md` and `docs/testing.ko.md` name the case** among the instances of the rule that a case holds on GitHub's runner as on the owner's Mac.
