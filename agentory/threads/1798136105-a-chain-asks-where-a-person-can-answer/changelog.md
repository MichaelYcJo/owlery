# Changelog: a question you can answer, wherever the work item came from

Issue #1978: a work item you made on a branch you picked, with no issue named, could be asked a question that no screen showed. Its view said "Waiting for your answers" and offered no way to answer, so its work stood still. Issue #1982: where a record you had committed could not be read, Owlery told you to mend it and start again, and the chain then stopped at the same place, because the mended record has to be committed too.

## What changes

- **A work item you made with no issue named is no longer asked a question before its work starts.** A route you left to the orchestrator stands as it judged it. A question the frame has for you stays in the frame's table of questions, and the work goes on by its default.
- **Where such a work item's records already hold an open question, you can answer it.** The branch you picked can carry one, and a session in a pane can write one. The work item's view then offers "Answer the questions", and the question screen lists it. Your answer starts the work that had stopped at the question. A work item that stands parked at such a question from an earlier Owlery is offered the same.
- **Where such a work item also holds a question you answer in its own view, the order of your answers no longer matters.** Answering that one first left the work stopped after the other was answered. The work now goes on once all of its questions are answered.
- **The question screen heads each request by when its last question was asked**, as "Asked 12 min ago". It said "Handed over 12 min ago".
- **Where a record that does not read is already committed, Owlery tells you to commit the mended one.** The stop reads "Mend that record, commit it, and start the chain again". Where the record is not committed, it still reads "Mend that record, and start the chain again".

## What to know

- Work items you make from issues are asked as before.
- An archived work item's question can be answered once you restore it.
