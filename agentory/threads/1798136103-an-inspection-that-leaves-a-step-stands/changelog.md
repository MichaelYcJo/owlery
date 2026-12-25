# Changelog: an inspection that leaves a step stands

Issue #1977: an inspection that cleared the work could leave a step for the person, and the commit that recorded the step made that same inspection lapse. Owlery then ran a second inspector over work that had not changed. Marking a step taken did the same.

- **An inspection that leaves you a step stays cleared.** Owlery's chain goes on to the pull request with that one inspection, and the pull request check passes the branch.
- **"Mark taken" keeps the inspection.** A commit that marks steps taken and changes nothing else starts no new inspection, whoever left the steps. A merge you handed to Owlery that waited for that step alone goes out once that commit is pushed and its checks passed. The note under the inspection in a work item's view now says that an inspection lapses if a later commit changes more than the closing records.
- **Any other change of the work item's record of decisions is read as before.** A decision, an answer or a reversal committed after the inspection lapses it, and so does one committed together with a mark.

A connected repository gets the check's part once its inspection workflow names a version of Owlery that holds it. Until then its check refuses such a branch as before.
