# User flow: the open dialog lets a person change the taken number

```mermaid
flowchart TD
    start["The person opens the dialog 'Open a release' and reads the row of an open release"]
    start --> hasTaken{"Has the release's close taken a number yet?"}

    hasTaken -- "No, the step has not run" --> early["The row shows the release's version, a field holding it, and 'Take this number' with the hint that Owlery takes the number given here at the close and asks the orchestrator for none"]
    hasTaken -- "Yes" --> merge{"Who merges the release into the default branch?"}

    merge -- "Owlery, by the person's answer" --> owlery["The row shows the number taken, with the planned number, the orchestrator's grounds or its sentence of why it proposed none, and no field"]
    owlery --> goes

    merge -- "The person" --> kept{"Did the person already give a word?"}
    kept -- "Yes" --> given["The row shows the number the person gave and no field: beside it the orchestrator's proposal where the close had taken one, or the sentence that Owlery asked the orchestrator for none where the word came before the step"]
    given --> goes
    kept -- "No" --> waits["The close waits: the row shows the number taken, the planned number, the proposal with its grounds, a field holding the version, 'Take this number', and the hint that the close waits for the person's word"]

    early --> type
    waits --> choose{"Keep the number or type another?"}
    choose -- "Keep it" --> type
    choose -- "Type another" --> type["The person presses 'Take this number' with the field's text"]

    type --> empty{"Is the field empty?"}
    empty -- "Yes" --> emptySays["The row asks to type the release's number and sends nothing"]
    emptySays --> choose
    empty -- "No" --> sent["The press is off while the daemon answers"]

    sent --> daemon{"Does the daemon take the word?"}
    daemon -- "No: not a number a release can be opened for, the number of another open release, a tag the remote holds, a failed read of the tags, a release that takes no word" --> refused["The row shows the refusal under the field in one sentence, and the field keeps the person's text"]
    refused --> choose
    daemon -- "No: the daemon is of an earlier build" --> older["The row says Owlery's background process is from an earlier build and how to replace it with 'Restart Daemon...'"]
    daemon -- "Yes" --> given

    given --> goes["The close reads again: the milestone is renamed where the number is not the planned one, the settle starts where the setting asks, and the release's pull request opens, each carrying the person's number"]
    goes --> done["The person merges the release's pull request, or Owlery merges it where the person gave it the merge"]
```
