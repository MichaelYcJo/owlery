# User flow: 1798312225-a-handed-comment-is-the-one-the-person-saw

```mermaid
flowchart TD
    opens["You open a work item's view"]
    has{"What does its pull request hold?"}
    none["The view lists no comment and no failed check, and offers no Hand to the crafter"]
    rows["Each comment's row shows its text, with a sign such as ⟨U+200B⟩ where it holds something you cannot see"]
    checks["Each failed check's row shows its name with the same signs, and so does its output where you press Show output"]
    pick["You tick the comments and the failed checks you mean"]
    edited{"Has the view read an edit of a comment since you ticked it?"}
    letgo["The row shows the new text without its tick, and a sentence says whose writing was edited"]
    stands{"Does each ticked comment's text stand on its row?"}
    off["Hand to the crafter is off until it does. Set aside still works"]
    does{"What do you do?"}
    left["Your ticks are let go, and the other view shows nothing of this pull request"]
    aside["The comments read Set aside, and nothing is handed"]
    finds{"What does Owlery find at the press?"}
    changed["Nothing is handed. Owlery says that the text changed, and to read it and hand it again"]
    wordless["Nothing is handed. Owlery names the one that holds no words, and you untick it"]
    other["Nothing is handed. Owlery says why, and your ticks stay"]
    batch["The crafter gets one batch with the comments as their rows showed them and the failed checks with their output, signs and all, and each row reads Handed in batch with its number"]

    opens --> has
    has -- "no pull request, or neither of the two" --> none
    has -- "comments" --> rows
    has -- "failed checks" --> checks
    rows --> pick
    checks --> pick
    pick --> edited
    edited -- "yes" --> letgo
    letgo -- "you read it" --> pick
    edited -- "no" --> stands
    stands -- "no" --> off
    off -- "the text comes" --> does
    off -- "you press Set aside" --> aside
    stands -- "yes, or you ticked failed checks alone" --> does
    does -- "open another work item" --> left
    left --> has
    does -- "press Set aside, for comments alone" --> aside
    does -- "press Hand to the crafter" --> finds
    finds -- "a text was edited, and the view had not read it" --> changed
    changed -- "the view reads the edit" --> letgo
    finds -- "one has no words, as an approval" --> wordless
    wordless --> pick
    finds -- "it cannot take a batch now, as while the chain runs" --> other
    other --> does
    finds -- "nothing in the way" --> batch
```
