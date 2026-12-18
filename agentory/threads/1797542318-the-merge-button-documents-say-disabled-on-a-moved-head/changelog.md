# Changelog: the merge button's documents say what the view compares, and that a move of the branch's head alone leaves "Merge" pressable

Issue #1466. `docs/design.md` and `docs/product.md` said "Merge" stands disabled where `docs/aicd.md` *What holds for every workflow* item 7's condition on the commit the pull request stores as sent would refuse a press. Item 7 states that condition on the branch's head, which the view does not read, so after the way back to a cleared inspection with `Destination` `stop` the window drew "Merge" pressable where the documents said it was disabled.

- **The documents name the view's own comparison.** At a cleared head, "Merge" stands disabled where item 7's condition on the work item's chain would refuse a press, or where the pull request's head on GitHub, as Owlery last read it, is not the commit the pull request stores as sent, so the body does not carry the inspection.
- **They say once that the button does not compare GitHub's head with the branch's head.** Where only the branch's head moved past GitHub's, "Merge" stays pressable and the press refuses, naming both heads and telling the person to push the branch, or bring GitHub's head into it.
- **Both Korean editions say the same.** No code, stored file or message changes.
