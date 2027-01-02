# mkbeta

MK Beta and every new MK service site. Plain HTML, CSS and JavaScript. No build step.
Published by GitHub Pages from `main` at https://mkbeta.co.uk/.

## MK Beta

MK Beta is the public home of every new MK service: residents try a service here before it opens to everyone, and tell
us what to change. Every new service is built in this repo, listed on the MK Beta page and reached from it
(Galen, 16 Dec 2026).

## The bar for a service

On 22 Dec 2026 Galen turned down three services that were good web pages and nothing more (MK Adventure, MK Backgammon and
MK Languages). A service belongs here only if all of these are true:

- It starts from the customer. You can say what they see as their biggest problem and what they truly want, in their own words, and
  the evidence says this is it, detail by detail: the "Customers" tab of the MK Engine doc says how each one is judged (Galen,
  22 Dec 2026).
- Milton Keynes people already spend money or real effort on the problem, with a source.
- It is the best option they have for that problem, better than what they use now, and you can say why in one line.
- Someone with an AI tool could not copy it in an afternoon. A page alone always can be. What can't be copied quickly:
  rooms, hosts and insurance MK Chess already has; what we learn from the people who use it; a hard thing done very well
  and tested; approvals; a reputation.
- It gets better each time someone uses it, so they come back.
- Part of it happens in person, in Milton Keynes, and that part is why people choose it. An online competitor with no presence
  here can't offer it (Galen, 22 Dec 2026: every service must have this).
- Galen or a host may be part of the delivery. Fit it into evenings MK Chess already runs, at the same place and time, so it takes
  little extra of their time, and let the site do everything else: booking, preparing, printing, following up.
- It beats every online and local option its customer has, and the README can say on what: price, results, ease or enjoyment.

So MK goes deep on one service at a time. That is now MK Math: at MK Chess's hosted evenings, students bring the GCSE mock they've already sat and fix
the questions they dropped. Its page and its booking are `maths/` here. Dates, prices and rules are in `assets/js/config.js` in its own repo, `2413003/mkmath-site`.

`_retired/` holds the three closed services, complete with their tests, and isn't published. Each one's old address says
it has closed. MK Duo is there too: built, tested and dropped before it opened (25 December 2026), so it has no old address.
MK Done, MK Appeal, MK Start, MK Someone, MK Natter, MK Quest, MK Teach and MK Kind are there as plans only, dropped one a day from 26 December 2026 to 2 January 2027.

## What is here

- `index.html`: the MK Beta page, the front page of the site (also called the hub page). It has one
  job, getting someone to try a service, so it is two things: what they can try now, then an email box for anyone who
  didn't find something (Galen, 23 Dec 2026). Add no other sections. Judge it by how many people try a service and come
  back, not by joins. It is laid out like a product landing page (Galen,
  16 Dec 2026: "like an Apple or Google landing page", in Sora). Titles have no full stop. Its own styles are in `assets/css/beta.css`.
- `feedback/`: one box, for people who have tried a service. `feedback/?about=Math` asks about MK Math and sends its name
  with the answer, so give people that link after they have tried it. The front page only links to it in the footer.
- `privacy/`: what happens to an email address, and who can join.
- `ride/`: MK Ride. Families who already know each other share the school run, by car or on foot, or lifts to a club. For school they pick the days they share, tap the ones they can't drive and get
  a fair week, the same days every week. For a club they tap its days and get the next dates with whose turn each is, or one takes and one collects. Either
  way there is a backup for illness, and they send it to their chat. The other family opens the link, says yes in the chat, or changes it and sends it back. It isn't
  a taxi and it introduces nobody: no parent we read found a lift share through a service, and the ones that last are between families who know
  each other (24 December 2026; the evidence is in the MK Ride tab of the MK Engine doc). Clubs came on 26 December 2026: 26% of 474 families with a child of 4 to 11
  shared lifts to children's activities in a typical week, and of 14 parents interviewed, 4 drove week about and 2 split it into taking and collecting (Loughborough University, read partly through a tool's extract).
  Since 27 December 2026 they can share some school days, not only all five. Asked to take a neighbour's
  child every day, 9 of 17 people on a Mumsnet page wouldn't. Asked for one morning a week, 7 of 17 on another would and 3 wouldn't (first pages only, and not the same favour). So the message
  asks to *try* sharing. If one family never drives, it asks what they do in return: 11 people on three pages give or suggest something back, mostly childcare in the holidays.
  Since 1 January 2027 it opens on that small ask, a day each, and first gives the words to say: "Shall I take yours on Tuesdays, and you take mine on Thursdays? Just to try. It's fine to say no." Before, it opened on all five days and ended at
  Send, as if the plan were the hard part. Asking is: a mother on Mumsnet (April 2015) wrote "how do I go about asking?". In a study where friends were asked to check a page of writing, about 4 of 5 said yes face to face, 2.9 on a video call and 2.2 by phone, and
  the people asking had expected 4.3 and 3.6 (Roghanizad and Bohns, 2021, 168 askers and 720 asked; it isn't about lifts, and face to face can press people into yes). So it says to ask in person, starts with what you'd do for them, because 11 of 17 people on
  that thread's page said to offer something back, and says no is fine, because 4 of the 17 said to. That last part is for their sake, not to win a yes: in a review of 52 experiments, the seven most careful found telling people they're free to refuse made no
  difference (Fillon and others, 2023). Parents themselves hardly say how to ask: on seven pages two say face to face, and three say write it, but for turning somebody down. Read partly through a tool's summary. `saying()` in `ride.js` writes the words for any plan. Adding a family gives it a day too, until somebody picks their own days.
  A turn is worked out from the first date every time, so a link opened in March shows March's turns, and a week off moves nobody's. Reminders and a
  calendar file were left out on purpose: nobody on ten pages of parents talking about lifts said they forget whose turn it is. `week.js` works out the week, `ride.js` is the page. The whole
  plan lives in the link after the `#`, so no name reaches us, and nothing is counted. The front page's MK Ride row opens it. mkride.co.uk left
  Carrd on 26 December and has its own repo, `mkride`. It can show the same page in a frame (`ride.js` tells the frame its height): see `_ready/ride/`.
  "Nobody to share with?" (28 December 2026) is for the parent the page used to turn away: one who knows no other family. On four Mumsnet pages, three parents had no way to get a child to
  school. Of about 50 people answering, roughly ten each said ask the school, ask the council or get a taxi, and two or three named an organisation that gives lifts (read through a tool's
  summary). So it gives the help Milton Keynes already has: the £1.20 All in 1 card, MK Connect, free school travel and breakfast clubs. The prices, hours and rules are the council's, and the page
  gives the date they were checked. Check them again by 1 April 2027 and each September, and change that date. MK Connect's terms, dated 25 March 2021 and still up on 31 December 2026, say
  under 14s need an adult with them, so the page says so. Since that day it also says what a bus costs before the card comes, which can take 10 working days: from 1 January to 31 December 2027
  a single is capped at £2 on buses in the national scheme (busandcoach.travel, citing the government). Arriva, which runs most of the city's routes, says so for most journeys, and lists none of ours as left out (its own pages, read 1 January 2027).
  Arriva also changes its routes and times across Milton Keynes on 3 January 2027 (its news page), so the page says to check: take that off at the April check. Take that line off when the cap ends.
  "On foot" (31 December 2026) is for the parent who walks. The page only said drive, asked for back seats and listed car seats, though children of 5 to 10 in England walk 47% of their trips to school and go by car for 45% (National
  Travel Survey 2025). For it: of 14 people on a page about walking children to two schools, 3 said parents there share the walk or swap children (Mumsnet, August 2022). On a page about a neighbour's child walking along,
  12 of 23 people were fine with it and 4 weren’t, mostly over who is responsible (Mumsnet, about September 2026, part of the thread). Against it: nobody we read shares the walk on a fixed rota with one other family, and nobody asked for a page to
  plan it. We don't suggest a walking bus: 12 of 26 in Hertfordshire had stopped by May 2002, and 9 of those 12 were short of volunteers (UCL, 2003). On foot it asks for no children and no seats, and the message lists how they
  cross roads instead of car seats. It doesn't say how many children one adult can walk with. By car or on foot, the message now lists telling school who collects: 6 of 18 people on one page said a school wants to be told (Mumsnet, 2017).
  All read through a tool's summary. The bar is in the MK Ride tab.
- `maths/`: MK Math, since 31 December 2026, and where the MK Beta tile and the maths cards lead. It says what happens at an evening, takes the booking for any evening that's open (from mkmath-site's settings), and has 48 kinds of question to
  fix at home: one done line by line, one like it to try. `maths/#folder` prints the same 48 as a folder for the maths table, 14 sheets, once. `fix.js` holds the questions, all our own; `_tests/maths.js` works every answer
  out again. Why: MK Math opened with a silent paper, which is free at home and is what anxious students fear. On four Mumsnet pages about a bad mock or a child struggling with maths (January 2024 to July 2026, first pages, 34 people answering, a few on more
  than one page), 8 say go through the paper and fix what was dropped, 10 say do more past papers, 8 say a little every day, and 7 a tutor. Nobody asked for another marked test in a room. So the student's own mock is the starting point, and three
  rings is the evening's work, so nobody is asked to list all they can't do. Against it: on another page (December 2025) 6 of 13 people say schools keep mock papers, for the exam boards' sake or under Ofqual's guidance on keeping evidence, though some allow a photo or
  a copy. So it says "if school lets you", and works without one. One mother says her daughter won't talk about her mock. No student has told us they want this. Read through a tool's summary. The list, the three rings and the folder are our own
  idea, not tested. The host counts who brought a mock and how many rings were fixed, and writes down what wasn't in the folder: add those questions next.
  Booking moved here on 1 January 2027. It was on the older site, which asked for a tier and a grade, promised a printed paper and described 55 silent minutes, so somebody afraid of a test read "it isn't a test" here and met one a tap later. It asks for an
  evening, a first name and an email. Nobody needs the grade on the night. "I can't make these" asks what would suit, and sends no name and no email. Why all the evenings show, the place, a map, who to speak to and "come by 6:45": of 1,024 first-year students
  in Ireland who didn't use their college's free maths help, 49% said they didn't need it, 29% that the times didn't suit, 18% that they didn't know where it was and 12% that they were embarrassed or afraid (survey February 2011, published 2013; people could
  give more than one reason). They're older, at college, and answering in a lecture, so it's a guide, not proof. Reminders were left out: in a trial of 3,779 students resitting GCSEs, weekly texts made no difference to who came or passed (EEF, 2020).
  Sent by `site.js`, like every form here, so FormSubmit's one activation covers it. An evening can be booked until 45 minutes after it starts, when the chess host leaves the door.
- `evening/`: for whoever hosts an MK Chess evening, not for customers: it isn't linked, listed or in the sitemap. It prints a sign-in sheet, what
  to say, and a card for each player with the next two evenings and room for the name of someone to play again. Club members who make a friend, or
  whom staff speak to face to face, are far less likely to cancel (25 December 2026; the evidence is in the MK Chess tab). The ticks on the sign-in
  sheet are the count that tab asks for. Dates come from mkchess.co.uk/calendar.ics, so a cancelled evening is never printed. Everyone who gets a card has
  just used that month's free evening, so it names the next free one, gives the monthly price, and has a code that opens MK Chess's plans; the host says
  the price once, to first-timers. Since August 2025, 24 of 51 people joined on the day of a hosted evening, though those are about one day in ten (MK
  Chess's Stripe, 26 December 2026), and the old card gave two dates without saying that neither was free. The £2.99 is
  MK Chess's price, and the code goes to mkchess.co.uk/#membership: change `PRICE` and `PLANS` in `evening.js` if either changes. Nothing typed or written reaches us. Test: `_tests/evening.js`.
  Since 26 December 2026 the host also asks first-timers how they heard, as a tally with no names, and leaves a poster at the venue for the next evening there. MK Chess
  doesn't know what brings people. The poster is also the trial of MK Ads' whole idea, an ad on a local wall. The bar for it is in the MK Ads tab of the MK
  Engine doc. No poster prints if no evening in that place is on the calendar.
  Since 2 January 2027 there's something to take from that poster. It's for an evening about four weeks away, and it gave a date to remember and an address, mkchess.co.uk, whose front page names no place. Now it has eight strips to tear off, each with
  the day, time, place and that place's own page, and a code for the same page, which has the map, adds the date to a phone and says if it's cancelled. In the one first-hand account we found, a woman new to Shrewsbury photographed a
  poster in a window, emailed later and joined (Age UK, August 2024, its own story). After seeing an advert outdoors, 21% of adults in Britain have looked something up on their phone, 13% have taken a photo of one, 10% have scanned or tapped one
  and 5% have texted, rung or emailed (YouGov, July 2025 to July 2026, which doesn't say how many it asked or of whom the shares are). So the big part still has to work as a photo, and nobody has to get in touch first. Nobody we found has measured strips: they're our idea.
  Against posters at all: of 585 people who joined one health study, 47 came from a flyer and 79 by word of mouth (2020), and the British Go Association tells its clubs that notices in most shop windows are unlikely to achieve anything.
  From February the host counts the strips gone from the last one, out of eight. That tells us whether anyone took an interest, which the "Poster" tally can't if nobody new comes. A strip gone isn't a person through the door. Each place's page and code are in `PAGES` in
  `evening.js`: a new place prints mkchess.co.uk and no code until it's added there.
  Since 29 December 2026 a game comes before the form. The old sheet had one host write a name, a phone number and three answers before anyone sat down. Now under 16s are still signed in
  as they arrive, and everyone else at their board once they're playing. In all three accounts of a first visit we read (2010, 2014 and 2018, none from the UK), a member played the newcomer,
  and none describes waiting. One club gives a committee member that job each week (2021), and a London night's host greets you, asks your level and matches you (September 2026). So with two people, one
  only gives first games. By our own estimate, not a count, 12 people arriving in 15 minutes to one host would wait up to about 3 minutes, not 7. Against it: nobody we read said a form put them off. The parents' questions moved
  into the same round as the form, so the host is free when first games end. "Has played" came off the sheet, because nothing was counted from it.
  Since 30 December 2026 someone who can't make 6 is told it's fine: the card and the poster say come by 6:45, and the host faces the door until then, plays them until someone's free, and marks "After 6:15". Before, nothing said
  so, and anyone who walked in once the games had begun met nobody. We had worked on the fear of coming alone. At parkrun, a free weekly event, the start time stops more people: 20% of 3,094 who signed up and never came
  named it, and 24% of 2,673 who came once. 9% and 8% didn't want to go alone (UK, Ireland and Australia, autumn 2019, up to three reasons each; the 8% was read through a tool's summary). It's a Saturday morning run, not chess. Of the seven
  people who said why they left MK Chess, four no longer came or had no time (its Stripe, 25 December 2026). Against it: none of our own players has said 6 is too early. 6:45 leaves time for a game, and MK Math needs the host at 6:50. The time comes from the
  evening's own start; the words on the host's sheet don't, so change them if an evening ever starts at another time. To make room, a second date at the same place now says "Same place". The bar is in the MK Chess tab.
  Since 31 December 2026 a child who is left goes home with the right person. That day MK Chess's Safety page began to say under 16s can be left at every all-ages evening but Bletchley, and this pack had no word on who takes them
  home, or on staying until someone comes. Now the sign-in sheet starts with the under 16s: their adult, that adult's phone, who is taking them home, and a box to tick as they go. The host rings the phone once, so the adult has a number for us,
  is back at the door at 7:25, and waits with anyone not yet fetched. Sports bodies ask clubs for these (Pentathlon GB, June 2024; UK Athletics, undated), and one chess club's page says the adult in charge stays until every child is collected (Exeter, 2015).
  Why it matters: on one Mumsnet page (September 2025) about a child of 7 left alone after a club, 6 of 13 people blamed the staff and 4 the parent or nobody. For leaving at all: asked about football at 10, 6 of 19 leave, 8 stay and 5 say it
  depends (Mumsnet, 2021, page 1 of 2). None of our own parents has asked. `STAY` in `evening.js` is where nobody can be left. `UNDER14` is off until Galen says yes: the English Chess Federation's model policy for clubs keeps under 14s with a
  parent, as an age each club should review (March 2025, read through a tool's summary). Change both only when MK Chess's own page changes. The sheet also counts under 16s, because what parents of children who play ask for most
  is other children to play: 14 of 45 posts on four Mumsnet pages (2017 to 2025), and we can't tell them how many come.
  Since 1 January 2027 the host asks two regulars, adults only, to show one new adult round for the evening. Our own sheets had one host facing the door until 6:45 and beside a maths student from 6:50 to 7:15, which is when first games end, so
  nobody was there to find a newcomer their second. Two of the 16 chess cards became cards for those regulars, so it costs no paper: play them first, find them their next game, swap names. It may suit the regular too. Galen says more people have
  wanted to help MK Chess than to play there, and that they stay longer and are happier (27 December 2026, not counted). Of 681 people who only volunteer at parkrun, 85% said they'd met more new people and 84% felt more part of a community (Haake
  and others, UK, 2022). Against it: of 21,928 who run and have volunteered, 49% did because they felt obliged to. On the first page of three Mumsnet threads about parents helping at children's clubs (2021, 2025 and 2026), 10 of the 52 people answering would rather
  not, or just want to turn up, and 3 say a small job is fine. Of people who haven't volunteered in three years, 33% don't want an ongoing commitment and 15% say being asked would help (NCVO, 2023). So it's one person, asked quietly, for one evening, and no is
  fine. Nobody under 16 is ever given to a regular. All read through a tool's summary. The host counts how many were asked and how many said yes: the bar is in the MK Chess tab. "Volunteers come free" is MK Chess's own Volunteer plan.
  Once everyone is playing, the host asks the parents there whether they know anyone doing GCSE maths, and gives those who do a card for MK Math's next evening. Parents
  arrange nearly all tutoring (93% of tutored students in one survey). Of about 15 who said how they found theirs, 9 used a tutoring site or firm, 5 people
  they know or a local group, and none a leaflet or an advert (25 December 2026; the evidence is in the MK Math tab). So the cards are handed over, never
  left out. The parent books but the student has to turn up, so since 27 December the host asks the student too if they're there, and the card says nobody
  reads their marks out. Ofsted, after visiting 51 schools, 22 of them
  secondary, says most pupils feared being judged or looking stupid if they asked in class (October 2023). Dates, price and the under-16s line come from
  mkmath-site's `config.js`; past its `bookTo` date, or if it doesn't load, there is no maths question and no card.
  Since 29 December 2026 it also prints **the maths table**, one sheet for whoever sits with MK Math's students that night. Since 31 December nobody sits a paper: the student gets a list (three print each time), ticks some they can do, rings
  three to fix, from their own mock if they have it, and works from the folder (see `maths/`) until someone sits with them at 6:50. Every line of every answer is in the folder, so the helper needn't know the maths. Papers that mkmath-site
  prints for people who booked are to take home.
  Parents stay with the chess, unless the student asks. Our idea was that the parent who has to stay could be the helper. Against it: of about 15 parents on one Mumsnet thread about GCSEs (June 2026), 8 keep
  out of it or their teenager wants them to, and 2 to 4 teach them and say it helps. Across 20 studies, parents who control or interfere go with lower maths marks, most of all in high school (Jiang and
  others, 2023; it doesn't show the cause), and the EEF says to be cautious about parents helping older children directly. So the sheet asks parents for one thing at home: which one are you doing today?
  It prints for evenings people can book. When `config.js` there says `helper: true`, the cards and `maths/` promise someone to help.
  Since 28 December 2026 it also prints four money cards for parents who wait: add up the costs that come once a year, divide by 12, set up a standing order. This is the trial of MK Money,
  whose own site isn't live. On three Mumsnet pages, someone asked about getting a person to help with their money. Of 41 people who answered, most said do it yourself or use a free site.
  One who asked said what was missing was time and accountability, not knowledge, and later that it took a few hours. A parent who waits has 90 minutes in that room. Putting money by in separate accounts was the commonest thing that worked in a fourth thread (6 of 21). Against it: nobody asked for a card, and London's
  money meetup listed one to three people a night. The host counts cards taken and finished, never what was written. It stops printing after `MONEY_TO` in `evening.js`. Three finished in
  January earns another; the bar is in the MK Money tab of the MK Engine doc. It must never say what to buy, borrow or invest: as far as we know that needs FCA authorisation. The Citizens
  Advice number and hours were read on 28 December 2026.
- `club/`: MK Chess for schools. Finds out whether enough children at one school want a club, with nothing for the school to collect. Like `evening/` it isn't linked,
  listed or in the sitemap. Opened on its own it writes the message Galen sends a school that asked. The link in that message opens the same page as a parent sees it: the price,
  the dates, how many children it takes to start, then their year, the days they could do and an email address. It never asks for a child's name. Each answer
  arrives as an email titled with the school's name, and says how many children. Everything is in the link, so one that has been sent never changes.
  Why: our letter asked parents to reply to the school with a name and class. At three Milton Keynes primary schools parents book an outside company's club with that
  company, and at a fourth through the school's payment app (a 2017 page). We found the three on a booking site, so they don't show how many schools work this way. Two
  sell five-week blocks, at £4.80 and £6 a week, and one other school's list for the first half of spring was already out in December. So a new message starts with
  22 February to 25 March 2027 (26 December 2026; the evidence, and what counts against it, is in the "MK Chess for schools" tab of the MK Engine doc).
  Since 30 December 2026 the school checks MK Chess before it forwards anything. The old message offered insurance and DBS details only after parents had answered, so a school could have said no
  to a club its parents had already asked for. In the hire conditions of four Milton Keynes schools (2022 to 2026, one undated), all four want public liability insurance, of £2m or £5m, and a first
  aider. Three want a safeguarding policy and DBS checks, and one trust wants them before a booking (read through a tool's summary; the list is in the "MK Chess for schools" tab). So whoever writes the message taps
  the papers they have, and it says "attached" only for those. A new message stops filling in dates two weeks before the answer-by date, not one, to leave time for both.
  `club.js` holds those dates, the £4 and the 12: change them there. £4 and 12 are Galen's. Test: `_tests/club.js`.
- `dinner/`: MK Food, one dish on one evening, since 31 December 2026. Like `club/` it isn't linked, listed or in the sitemap. Opened on its own, whoever is cooking picks a dish, a day and an hour, types their first name and
  gets one message to send. The link in it shows that dinner: who cooks it, the kitchen's hygiene rating, the allergens, then one button to the checkout. The same order in the shop takes 7 taps and starts at "High protein meals" (counted by `_tests/dinner.js`).
  Why: MK Food sells six dishes, three ways, any day, like a firm. The people who say they have a local cook describe something else. On two Mumsnet pages (December 2018 and March 2023) where someone asked about selling dinners from
  home, 9 of the 16 people who answered know of someone near them who sells dinners, or did. Seven name the kind of food, three of them curries or South Asian, four name one day of the week, and six say it's popular or good. One cook puts up two curries each Wednesday for Saturday night, and it became
  her full-time work. Against it: only two of the 16 seem to have bought from one, only the Saturday cook is clearly cooking at home, and many are advising a seller, not buying. In a survey of 5,000 people about meals bought from sellers on social media, pizza, roasts and
  Indian food came first (Oliver's Kitchen, a food firm, March 2021). Spaghetti bolognese and chilli are dinners people already make on repeat (OnePoll for Dolmio, 2,000 adults, about 2023), and so is curry, so that part is weak. Against it: on a computer forum (November 2020) none of eight
  people buys from a home cook and about five wouldn't, for hygiene or price; in government discussion groups (2022) people wouldn't buy a stranger's cooked dinner. So it's for people who know the cook. No customer of ours has asked for it. Read through a tool's summary.
  Everything about the food is read from mkfood.co.uk each time (dish, photo, price, ingredients, allergens, hours, closed days, checkouts), so the two can't disagree. If that page changes shape, this one sells nothing and sends people there: run the test, then fix `shop()` in `dinner.js`.
  Since 1 January 2027 it says when the food is cooked, and lets people say no. The message said "I'm making chicken tikka on Saturday" when the plan was to cook it by Thursday, freeze it and heat it. So the page asks the cook: that day, which is the plan now,
  or ahead and then heated. The message and the page say which, and an older link says neither. Of 45 people on two Mumsnet pages about restaurants (December 2018 and January 2023), about 10 dislike meals that are only reheated, or the chains that serve them, and 5 don't mind. None
  mentions a home cook. Trading Standards' guide for caterers says anything you tell customers "must be accurate and not misleading" (Business Companion, November 2025). The message also ends "No need to reply if not", and the cook is told to send it once, then only to people who bought one or asked. On five
  Mumsnet pages where somebody didn't want to buy from a friend (2016 to 2023), about 30 of 104 people say it's fine to say no, or how to, 7 had felt obliged or annoyed themselves, 6 say a friend shouldn't ask you personally, and about 8 buy from friends gladly. They were mostly about skincare and
  books, and none about dinner. Against worrying: in an American survey (1,444 people, 1996) those who bought from friends and family were happier with it, though that was houses, cars and the like. A friend's order may be a kindness: at home sales parties, who was selling changed who bought (Frenzen and Davis, 1990,
  abstract only). So the bar counts people who buy twice, not the first £4. It gives the weight too, from the shop, because buyers of other firms' meals complain of small ones. Read through a tool's summary.
  An order reaches Stripe written as the shop writes it, ending `ref-ask`, or `ref-friend` if somebody passed it on. The hygiene rating is typed into `index.html` (4, read 31 December 2026): change it when the Food Standards Agency's page does. The bar is in the MK Food tab of the MK Engine doc. Test: `_tests/dinner.js`.
- `date/`: MK Date's one question, asked before there is an evening to sell: would anyone bring a single friend? Like `club/` it isn't linked, listed or in the sitemap;
  Galen sends the link. Milton Keynes already has speed dating (£22, three nights from January to March 2027) and a local firm's singles nights, so another night like those is not the
  gap. Of 41 reviews read of two national firms, 12 complain of too few men or women and 7 of a night cancelled. In a YouGov survey (August 2026) 18% met their partner through friends and 11% on
  an app. So the idea is that a friend brings you and introduces you, and no evening is picked until the numbers are even. Against it: of 19 people on one old
  American page who were set up by friends, it worked for 9 and went badly for 7, 3 of them because friends watched or asked. The friend answers, not the single person, so we hold nobody's name and nothing that says
  who a named person wants to meet. The email's title gives sex, age and who they'd like to meet, so they can be counted unopened. `BY` in `date.js` is its last day, after which it says it has
  closed. Since 2 January 2027 it starts with the asking: words to send the friend, then the form if it's a yes. Before, it said "Ask them first" in small print under the button and gave no words, so the hard part was left to them and a yes needn't
  have meant the friend had agreed. Nights where a friend speaks for you now sell elsewhere: 150 tickets in under five minutes in London, its organisers say (Reuters, March 2026), and about 60 people in Dublin, 12 of them men (Irish Examiner, May 2026). London's first, in
  October 2024, drew about 20 and two speakers, and the writer's own friends dropped out (Cosmopolitan UK). None of the five reports says anyone is now a couple, and the single people quoted are in their 20s and early 30s. So the page says men are often what's missing. Men who wrote to The Independent
  (March 2026) said these nights feel "forced and synthetic", or dreaded being turned down "with an audience", and three wanted something to do. So there's no stage, and the friend's minute is a game: three things about them, one a fib, and the other person guesses which. None of those men said a friend would
  get him there. In London one man said others are too embarrassed to ask their mates and too shy to go alone (The Londoner, February 2025), which is why the friend does the asking, in private. Against us: the nights that sell do have a stage. The game is our idea, not tested. All read through a tool's summary.
  The evening minute by minute, the bar and what would end it are in the MK Date tab of the MK Engine doc. MK Date's own site is in `mkdate`, not live. Test: `_tests/date.js`.
- `music/`: MK Music, since 30 December 2026. Where to play or sing with other people here, in order of how much of the room hears you on your own: choirs, a wind band, an orchestra and ukulele
  groups where everyone plays at once, then sessions where you take a turn or just listen, then a stage. Each shows its next date, and a message to ask a friend. The site it replaces, `mkmusic-site`,
  promised a jam and teachers nobody has. Why this order: of six people describing an early try at playing with others on three old forum pages (mostly American, about whistles and folk tunes, read
  through a tool's summary), at least three couldn't keep up.
  "What do you play?" (2 January 2027): until then it only had places for ukulele, guitar and the brave. On four Mumsnet pages about going back to an instrument (2009, 2015 and 2018), 53 people between them name
  piano (9), singing (9), clarinet (7) and flute (4), one guitar and no ukulele. 21 play or sing in a group and like it, and nobody disliked one they'd tried; one of the pages asked people to join a band, so it
  drew people who had. Counted by a tool. `data-for` on each place says who it suits. Pianists still have nowhere, because nobody here is known to run anything for them.
  The first choir asks newcomers to say they're coming so it can look out for them, so it goes first. `data-breaks` marks groups that stop for holidays: `BREAKS` in `music.js` has the
  school holidays with days to spare, from England's usual pattern and not from each group, so near one the page says to check. `data-date` is a single evening, which takes itself off when it ends.
  The place and time for Concrete Calves and Midsummer Players come from Amateur Orchestras UK's list, which has no date on it, so the page says to check with them first.
  It doesn't match strangers: four people on one guitar site asked for someone near them to play with (2021 to 2026) and one is known to have met anyone, because
  nobody else was near. A room that meets on a fixed day has no such problem. MK does nothing in person here, so it isn't on the front page (see "The bar for a service"); it is in the sitemap, so people who search can
  find it. "Checked" on the page is the oldest check. Three months later the page says at the top that it may be out of date. To check: read each group's own page, then change `data-checked` and the note.
  The reasons, and what would end it, are in the MK Music tab of the MK Engine doc. Test: `_tests/music.js`.
- `config.js`: MK Beta's own settings: where joins and feedback are sent.
- `<short-name>/`: one folder per service site (`index.html` for the words, `config.js` for dates, prices and sign-ups).
- `assets/`: the shared design, font and scripts every page uses.
- `favicon.ico`, `apple-touch-icon.png` and `assets/images/favicon.svg`: MK Beta's icon, the MK mark (nine white dots on
  #1d1d1f), for browser tabs, bookmarks and phone home screens. Keep the first two at the top level, where browsers and
  phones look for them, and remake both from the SVG if the mark changes. A service page's icon is the same mark on its
  accent colour, written into its `index.html`.
- `_tests/`: checks to run before every push. Not published either.
- `_retired/`: closed services, kept whole. Not published.
- `_ready/<short-name>/`: a service being worked up. Not published. It moves out, and gets its tile, only once Galen has said yes.
- `_ready/witness/`: MK Witness, the service being worked up now, a plan only: somebody with a will or a deed poll ready to sign, and nobody who can watch them sign it, brings it to an MK Chess evening, where two adults who aren't in it do. A will needs
  both people in the room, so nothing online can do it, and friends, a GP and a notary had all said no to people who asked (four pages, April 2023 to August 2026). If it needs insurance MK hasn't got, it's dropped. Nothing is built until that's known.
- `_ready/chess/cards/`: nine cards and a page to read first, for whoever at an MK Chess evening or a school club meets someone who has never played. The newcomer plays a real game on the first card, with only pawns, and each card adds one kind of piece.
  Made for MK Teach, which was dropped on 1 January 2027. `test.js` works out every puzzle's answer and plays each new game 1,000 times with `sim.js`. Nobody has taught from them yet. To use them, open the folder in a browser and print; to put them online, move the folder out of `_ready/` and mend its three links.
- `_ready/math/front.py` and `test.js`: a tested change for `mkmath-site`, waiting for a session that can reach that repo. Run it there, then `test.js` and that
  repo's own tests (delete the ones about its front page), and update its README. Its front page becomes a link to `maths/`, so there is one description of an evening, not two. The host's page, the papers and `config.js` stay. It sets `helper: true` in that
  `config.js`, so `maths/` and the cards promise someone at the table every evening. It replaced `evening.py`, which rewrote the whole front page to match `maths/` (1 January 2027).
- `_ready/pets/ask.patch` and `test.js`: the same for `mkpets` (`git apply ask.patch` there). The live page takes requests for walks, visits and classes, "every day, even Christmas",
  with nobody on record to do them. This takes the requests off and says who to ask: a message to send a friend, the nurses at the nearest vets, then sitters already here, and for walks the
  Parks Trust's own list of licensed walkers. Until 29 December 2026 the plan was two paid people on each estate. Against it: Rover's Milton Keynes page shows sitters at about £12 a visit, one
  with 89 repeat owners, and of 17 people answering an owner on one Mumsnet page (October 2024) none said they couldn't find anyone. For it: one local sitter says places are limited. In one survey 69% of owners leave pets with family and friends (Go.Compare, 2023, sample size not
  given). The message is our own idea and nobody asked for one. The reasons are in the MK Pets tab.
- `_ready/health/index.html`, `README.md` and `test.js`: the same for `mkhealth`. The live page sends a suspected broken bone to the urgent treatment centre, which has no X-ray and asks
  people to ring first. This is the whole site in one page, "Who can see you today": copy the first two files over the ones there and keep the icons and `CNAME`. Since 30 December 2026 it starts with what stops most people.
  In a Worcestershire survey (811 people, summer 2025; 649 answered this) 40% said services weren't there when they needed them and 39% couldn't get an appointment. Only 19% weren't sure which service to use, which was all the
  older change answered. So the first row is what to say when the surgery says ring tomorrow, which it isn't allowed to. The A to Z of 18 conditions, the search, the menu and the list of
  services are gone: nhs.uk has them. So is the idea of leaving cards at a surgery's front desk. No surgery would hand out that first row. The reasons are in the MK Health tab.
- `_ready/music/index.html`: the same for `mkmusic-site`. That site asks people to wait for a first jam with no date, offers teachers when there are none, and
  lists gigs nobody has checked since 21 December 2026. This sends every page of it to `music/` here: copy it over `index.html` and over the one in `jams/`,
  `lessons/`, `live/` and `teach/` there, delete the rest and cut that README to match. The older change (a patch, at 0cd281d in this repo's history) kept five pages and a form that matched strangers.
- `_ready/chess/schools.py`, `soon.js` and `test.js`: the same for `mkchess-site`, which is what mkchess.co.uk shows since 24 December 2026 (`python3 schools.py` there). The
  live site says MK Chess runs school clubs, gives no price, and turns an enquiry into an email the school has to send. This says what the school
  gets and does, sends the enquiry itself, and puts the place under each evening on Home. `schools.py terms` also shows the price, once Galen says
  yes. Its steps match `club/`: the school checks us, forwards a message, and parents answer us. It also shows whoever has just joined their next three evenings. It also has the National Badminton Centre's
  page say whether a child can be left there. `schools.py under14` (after `terms`, if both) keeps under 14s with an adult on every page, once Galen says yes: then set `UNDER14` in `evening/evening.js` too. Fitted to the site again on 31 December; its privacy
  page keeps being rewritten. If it stops, the site has changed again. Update that repo's README to match. The reasons are in the "MK Chess for schools" tab.
- `_ready/ads/close.py` and `test.js`: the same for `mkads` (`python3 close.py` there). The live page takes bookings for ads in cafés, gyms and shops, with no place on record to put
  one. This says it hasn't opened and points to owners' meetings that exist. On one forum page, someone who tried selling
  adverts like these on their own found few takers, and someone who ran kiosks said the sums didn't work. On four others, 13 of 53 people named word of mouth as what works, not all from
  their own firm. Against closing it: an electrician got a lot of work from £1-a-week ads in paper shops and post offices. The reasons are in the MK Ads tab.
- `_ready/ride/front.py` and `test.js`: the same for `mkride`, which is what mkride.co.uk shows since 27 December 2026 (`python3 front.py` there). The live page is a taxi with a
  form that takes ride requests and says "We'll text you to confirm". It promises vetted, DBS-checked drivers, texts at pick-up and hours for rides, with no driver on record. This opens on the page
  in `ride/`, says families take the children themselves, and takes the rest off, the form too: it stays in that repo's history for the day a checked driver is ready. Dropping the DBS promise is a safeguarding
  decision, so it needs Galen's yes. Fitted to the live site again on 31 December. The reasons are in the MK Ride tab.
- `_ready/maps/index.html` and `test.js`: the same for `mkdiscover` (mkmaps.co.uk). The live page is a list with no pins until you share where you are and
  no date or address on any card, and its "Now" filter goes by a stored tick, not opening hours. Of 14 parents who said how they find clubs, 8 ask each other
  and none named a map. This is the whole site in one page: a box that searches Google Maps, the council's redway map, and what's on from Destination
  Milton Keynes. Copy `index.html` over the old one there, delete `app.js`, `compact-overrides.js`, `styles.css` and `config.js`, and cut that README to
  match. Leave its database alone. The reasons are in the MK Maps tab.
- MK Food has nothing waiting here. On 29 December 2026 Galen chose any number of meals at £4 each, up to 10 the same day. The change that waited for `mkfood` (six to start, Saturdays only, a
  page for presents) would have undone that, so it was deleted: it's in this repo's history at 558a8a6. What the page still needs is two lines to paste, and the test with ten people counts itself. Both are in the
  MK Food tab of the MK Engine doc.
- `_template/`: the starting point for a new site. Not published, because its name starts with an underscore.

## Add a service

1. Copy `_template/` to `<short-name>/`.
2. Replace every `REPLACE` in its two files and set its accent colour. No `REPLACE` may remain.
3. Build the part that runs it (see "The bar for a service"), so it opens on the day it goes live.
4. Add its tile to the top of the tiles in `index.html`, marked `Open now`: copy the first tile and
   change its link, its two colours (the `--blue` and `--blue-deep` of the service's own page), its name and its one
   line. Add the service to `sitemap.xml`.

A new page shows no date, price or venue that has not been agreed. Its sign-up form is for what comes next, such as a group
day, and never the only thing on it.

Its page already has the MK Beta tag above the headline, a link back to MK Beta and Feedback links. Keep them. The
Feedback links take the service's name from its `config.js`, so they need no editing.

## A service's status on the MK Beta page

- `<em>Starting soon</em>`: people can't use it yet.
- `<em class="on">Open now</em>`: people can use it from start to finish.
- `<em class="on">Book now</em>`: the same, but on a date they book first.
- Left beta: it has a repeatable sales path with measured results. Remove its tile, add a row for it under the
  tiles (a name and one colour), and take the MK Beta tag and the "What does beta mean?" question off its page.
- Paused or stopped: say so on its page and remove its tile.

## Open a service for booking

Edit that service's `config.js`. Add a session and the site switches to a live list of dates. Add a price and it shows.
`dropIn: true` on a session means just turn up, so it gets no Join button.

## Joins and feedback

Forms ask for the least that works, as Apple's and Google's do (Galen, 23 Dec 2026: the long ones were overwhelming).
MK Beta's two forms are one box and one button each: an email address to join, a few words for feedback. No name, no
choices to tick, no small print around the box; what happens to an email address is on the privacy page. Add a field
only if the service can't be delivered without the answer, and never for our own research.

Every form sends straight from the page to the MK contact address, through FormSubmit (formsubmit.co), which emails each
one on. It is free and has no account. An address is activated once: its first message makes FormSubmit email it an "Activate
Form" link, and messages are held until that is clicked. People must never have to email MK to sign up (Galen), so keep
`signupUrl: 'formsubmit'` in every `config.js`, new services included. A changed contact address needs activating again.

Never send a real message when testing: answer `https://formsubmit.co/**` inside the test browser (Playwright's
`page.route`), or every test lands in Galen's inbox. FormSubmit also
limits the cloud browser's shared connection (HTTP 429, "Rate limit exceeded"), so a failure there is not a fault in the form.

Another form service's address can go in `signupUrl` instead. That page's forms then post there, as JSON: `service`, `kind` (`signup`,
`join`, `feedback` or `question`), `email` and `message`.

If a post fails, or has had no answer after 30 seconds, the form says so and offers two ways to send the same message to
the MK contact address: a link that opens the person's email app with everything filled in, and a copy button. The send
button comes back too, so they can try again. If they change an answer, the message goes until the next try, so the link
and the copy button never carry out-of-date answers. So when a form address is down, or a Supabase project has been
paused, the person still has a way to send their sign-up.

## The question after a sign-up

Once a sign-up on a service's page has posted, the form asks one thing: "What nearly stopped you?" One tap posts the answer to the
same `signupUrl` as `kind` `question`: `message` holds the question and the answer, and `email` is empty, so it carries
no name and no email address. Nothing can be posted while `signupUrl` is blank, so the question does not show until it
is set. It does not follow the feedback form.

The answers offered are in `assets/js/site.js`: one set for a service with no dates yet, one for a service with sessions
in its `config.js`. The form for joining MK Beta asks nothing more. A form can set its own with `data-question="First|Second|Third"`, or
ask nothing with `data-question="off"`. Count the answers by `service` to see what holds people back.

## Keep

- Do not add a `.nojekyll` file: it would publish `_template/`.
- Do not delete `CNAME`: it holds the domain, mkbeta.co.uk.
