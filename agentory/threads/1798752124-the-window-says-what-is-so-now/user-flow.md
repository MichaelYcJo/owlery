# User flow: 1798752124-the-window-says-what-is-so-now

The work changes three flows. This is the one of the window that connects by itself. The phase that builds each of the other two draws it here: making two work items in a row, and going between "Work" and "Details" at 200 %.

```mermaid
flowchart TD
    open["You open Owlery"]
    answers{"Does Owlery's background process answer within some seconds?"}
    connected["The window is connected and shows your work items"]
    says["The status line says that the background process does not answer, and that Owlery connects by itself once it does"]
    eject["You eject or disconnect a disk or a network folder that does not answer, and leave the window open"]
    meanwhile{"What does the background process do?"}
    ended["The status line says that the process has ended"]
    again["You quit Owlery and open it again, which starts a new background process"]
    named{"Does the status line name the process by its number?"}
    mac["You restart the Mac and open Owlery again"]
    quit["You choose Quit Owlery Completely… in the Owlery menu, and confirm"]
    heard{"Does the process hear it within some seconds?"}
    offer["The dialog says that the process does not answer, and offers to end it, which cuts the sessions that run in it"]
    choice{"Do you have Owlery end it?"}
    cancel["Nothing is ended by force. You eject or disconnect what holds the process up. Once the process goes on, it stops by itself"]
    after{"What does the process do then?"}
    fresh["Owlery starts a new background process by itself"]
    gone{"Is the process gone?"}
    refused["Owlery stays open and says that macOS still holds the process"]
    over["Owlery quits"]
    later["You open Owlery again, which starts a new background process"]

    open --> answers
    answers -- "yes" --> connected
    answers -- "no" --> says
    says --> eject
    eject --> meanwhile
    meanwhile -- "it answers" --> connected
    meanwhile -- "it ends, and the status line named it" --> ended
    meanwhile -- "it still does not answer" --> named
    ended --> again
    again --> connected
    named -- "no" --> mac
    named -- "yes" --> quit
    mac --> connected
    quit --> heard
    heard -- "yes, and it stops" --> over
    heard -- "no" --> offer
    offer --> choice
    choice -- "yes" --> gone
    choice -- "no, you press Cancel" --> cancel
    cancel --> after
    after -- "it connects the window before it stops" --> fresh
    after -- "it stops without connecting the window" --> ended
    after -- "it still does not answer" --> quit
    fresh --> connected
    gone -- "yes" --> over
    gone -- "no" --> refused
    refused --> eject
    refused -- "ejecting does not help" --> mac
    over --> later
    later --> connected
```
