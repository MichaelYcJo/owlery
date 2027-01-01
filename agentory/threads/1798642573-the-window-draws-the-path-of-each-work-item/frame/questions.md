# Questions for the planner: the window draws the path of each work item

Judged from the tree, and not open:

- What the pictures lack today, and why neither the chain's standing nor the inspection sheet's records are the path's source: `frame/grounding.md` *Facts*.
- How the steps are ordered, and what is set apart: `frame/design.md` *The order of the steps*, on the probe of `frame/grounding.md` *Facts*.
- Whether the board may read the overlap table, which a policy forbids a build to wait on: `frame/grounding.md` *Policy clauses*.
- How a rerun of a check is known: `frame/plan.md` *Alternatives considered*.
- What the path says of a failed run that the gate's record tells beside its blocks, and where a question asked late stands: `frame/plan.md` *Alternatives considered*, on the counts of `frame/grounding.md` *Facts*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Where the path stands in the window | The drawing of `frame/design.md` *What the window shows* puts the path under the four places of the approval line. Is that where you want to see it? The tree cannot answer it, since it is what the product should look like, and you turned an earlier drawing down | a person | **Under the four places**: the places say whose turn it is, and the path under them how it came there. **In place of them**: one drawing, whose last node says whose turn it is, and the section on the four places in the documents goes. **A tab of its own**: more room, and one more press to see it | **Under the four places** | open |
| Q2 | The last lane of a release Owlery did not open | The board's last lane shows a release's settle, pull request and tag from what the daemon keeps, and it keeps them only for a release opened with "Open a release". Shall the board say so for every other milestone, or look the steps up on GitHub? The tree cannot answer which picture you accept there | a person | **Say so**: the lane says that Owlery opened no release for the milestone, and guesses nothing. **Look them up**: Owlery ties a milestone to a tag and a pull request by the number in its title, with calls of GitHub at each pick, and a title in another form shows a wrong or an empty lane | **Say so** | open |
