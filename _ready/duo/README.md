# MK Duo

Being worked up, not open. The evidence, the seven answers and every detail's Yes, No or Unknown are in the "Demand gaps" tab of
the MK Engine doc. This folder holds what is built.

Who it is for: a child of 7 to 11 whose parent says "he has no friends". What they want: one friend, who asks to see them again.
What it is: two children of about the same age who love the same thing meet at an MK Chess evening and finish a mission that
needs them both. A parent stays with each.

- `mission.js` writes the mission. Each child holds half of a picture, half of a map's clues and half of a code, and it checks that
  neither half is enough. Clues suit each child's own age.
- `stuff.js` holds the interests: nine things, two pictures and two jokes each. Each interest has enough for one evening and one
  picture to take home, so a pair's second evening on the same interest needs more pictures first.
- `print/` is the host's page: type in the pairs, press Print. Out come the children's sheets, the parents' slips, the picture that
  goes home in two halves, and the host's own page with what to do and say, minute by minute. Nothing is saved or sent.
- `../../_tests/duo.js` checks 488 missions, then prints an evening and plays it from the paper.

Not built yet: the sign-up page and the matching. Not known yet: how long a mission takes real children, and how loud the room is.
