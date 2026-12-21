# User flow: after a word the release row says only what holds

The flow of #1699's `user-flow.md` (#1780), with the decision this work adds, a release whose number release 0.15.0 took, and the sentences it changes after a word.

```mermaid
flowchart TD
    start["The person opens the dialog 'Open a release' and reads the row of an open release"]
    start --> hasTaken{"Has the release's close taken a number yet?"}

    hasTaken -- "No, the step has not run" --> early["The row shows the release's version, a field holding it, and 'Take this number' with the hint that the close takes the number given here in place of any number the orchestrator proposes"]
    hasTaken -- "Yes" --> earlier{"Did an earlier build of Owlery, release 0.15.0, take it?"}

    earlier -- "Yes" --> old["The row shows the number that build took with its grounds, and the rename's sentence it stored as the milestone's, and no field: the close waits for no word and goes on to the settle and the release's pull request under that number, as that build did; a word the daemon receives on it anyway is refused with the sentence that the release took its number under an earlier build of Owlery, whose close went on to the settle"]
    old --> goes
    earlier -- "No" --> merge{"Who merges the release into the default branch?"}

    merge -- "Owlery, by the person's answer" --> owlery["The row shows the number taken, with the planned number, the orchestrator's grounds or its sentence of why it proposed none, and no field"]
    owlery --> goes

    merge -- "The person" --> kept{"Did the person already give a word?"}
    kept -- "Yes" --> given{"Which number did the word give?"}
    given -- "The planned number" --> same["The row shows the number and the daemon's sentence as it stood, and no field"]
    given -- "Another number" --> other["The row shows the person's number, the orchestrator's proposal beside it, and the daemon's sentence marked 'Before the person's word this held:'"]
    given -- "Any, before the orchestrator answered" --> before["The row says the person gave the number before the orchestrator answered, so the release takes none of the orchestrator's numbers"]
    same --> goes
    other --> goes
    before --> goes
    kept -- "No" --> waits["The close waits: the row shows the number taken, the planned number, the proposal with its grounds, a field holding the version, 'Take this number', and the hint that the close waits for the person's word"]

    early --> type
    waits --> type["The person presses 'Take this number' with the field's text"]

    type --> daemon{"Does the daemon take the word?"}
    daemon -- "No: a refusal of #1699's flow" --> refused["The row shows the refusal under the field in one sentence, and the field keeps the person's text"]
    refused --> type
    daemon -- "Yes" --> given

    goes["The close reads again: the milestone is renamed where the number is not the planned one, the settle starts where the setting asks, and the release's pull request opens, its body saying what holds after the word"]
    goes --> done["The person merges the release's pull request, or Owlery merges it where the person gave it the merge"]
```

🤖 Generated with [Claude Code](https://claude.com/claude-code)
