# MK Duo

Dropped on 25 December 2026, before it opened. It was for a child who has no friends, and it needed that child to have someone to invite.
Of 15 parents in eight Mumsnet threads whose child still had no friends, four had nobody to ask, five had asked and got nowhere, three
said their child didn't want it, and three didn't say. None described a willing friend and only lacking somewhere to go. The parents for whom
inviting worked did it themselves, at home, in the park or at soft play. Our count, from one page of each thread; three had more.

The mission writer works and is tested (`node _retired/_tests/duo.js`), if anything ever needs one. What follows is as it stood.

Who it is for: a child of 7 to 11 whose parent says "he has no friends". What they want: one friend, who asks to see them again.
What it is: the parent invites one child theirs already knows. At an MK Chess evening the two get a mission made of what each of
them loves, with half each, so neither can finish alone. A grown-up stays with each, and they sit together.

Why invite, not match (24 December 2026): no parent we read had matched strangers. Those who got somewhere invited one child theirs
already knew, gave them something to do, and kept arranging it. It also means one booking is enough to run an evening.

- `index.html`, `duo.css`, `duo.js`: the page. Choose an evening, send the invite, book when they've said yes. How many missions a
  pair has had is kept on that phone only.
- `config.js`: the evenings and the price.
- `mission.js` writes the mission. Each child holds half of a picture, half of a map's clues and half of a code, and it checks that
  neither half is enough. Clues suit each child's own age. The picture is the guest's favourite thing first, and they take turns after that.
- `stuff.js` holds eight favourite things, with nine objects, four pictures and four jokes each. Two children with different ones get four
  evenings before a picture comes round again; with the same one, two. More pictures here is all it takes to go further.
- `print/` is the host's page. A booking's email has a link that fills it in, and Print does the rest: the children's sheets, a card
  for each grown-up with the next three evenings, the picture that goes home in two halves, and the host's own page, minute by minute.
  What it is given stays in the browser.
- `../_tests/duo.js` does all of it from the invite to the answer, at the address it will have.

To open it, it would have needed: this folder moved to `duo/` (nothing in it needs changing), set `from` in `config.js`, add its tile
and its line in `sitemap.xml`, and say on the privacy page that a booking holds two children's first names and ages.

Not known yet: how long a mission takes real children, how loud each room is, whether the other family says yes, and what a child
with nobody to invite should do. Not built yet: paying, from the second evening on.
