# Changelog: Owlery writes the inspection into a pull request it found open before it offers "Merge"

Issue #1463. A pull request that a person or a pane's session opened outside Owlery's chain, with a body of its own lines, was offered "Merge" at once when Owlery found it open at a head with a cleared inspection, though its body did not carry that inspection. The check `inspection` passes a body with no inspection section, so nothing else held the merge.

- **The body is written first.** When Owlery finds such a pull request open, it writes the inspection cleared at its head into the body, keeping every line the person wrote, before it offers "Merge" or merges it itself.
- **Where the body cannot be written.** "Merge" stands disabled with the sentence that the head is not a commit Owlery sent with the body, and a press is refused with the same sentence. Owlery's own merge, where the person delegated it, holds with the sentence that the body does not carry the inspection cleared at its head.
- **A head that clears later.** A pull request found open at a head with no cleared inspection is read again after the short wait, so its body is written soon after the head clears.
- **Documents.** `docs/aicd.md` *What holds for every workflow* item 7 and its Korean edition say that the press and Owlery's own merge wait until the body carries the inspection cleared at the head.
- **What stays.** A pull request an earlier build found open keeps its offer until its head moves, and no stored file changes its form.
