# Changelog: a work item whose route takes no inspection says how its pull request opens

Issue #2064: on a work item made with "Direct, no records", the view said that the pull request does not open because the head commit holds no inspection. No inspection comes on that route, so the sentence told you to wait for nothing, and the button "Open pull request" beside it could only be refused.

- **The view now says how the pull request opens.** On "Direct, no records", it says that Owlery opens none. Once something is built, it says that the pane's agent or you open it with `gh` or on GitHub, and that Owlery shows it there once it is open. If the pull request was closed, it says that you reopen it or open another.
- **On "Review only", and where the orchestrator judged the work direct, the view says so too.** A pull request you open by hand there fails the check `inspection` where the branch holds the work item's records. "Route…" in the work item's menu gives the work item a route that takes an inspection. If the repository has no place for records yet, the view says to set that up.
- **The button "Open pull request" is gone on these routes.** It stays where the head's inspection is cleared, and on a hotfix branch.
- **"Merge" says why it is off on these routes.** Owlery does not merge the pull request of such a work item, so its sentence tells you to merge it on GitHub. On a hotfix branch, or where the inspection is cleared, Owlery merges as before.
