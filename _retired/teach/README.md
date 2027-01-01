# MK Teach (working name)

Dropped on 1 January 2027, as a service. It had to pass two tests it set itself the day before. It half passed the first and failed the second. DofE asks for "an average of 1 hour a week", so three evenings a month can add up. But "at Bronze level, activities are
usually weekly" ([its page on time](https://dofe.org/do/timescales/), updated August 2026), and a leader would decide each time. Then nobody was found who had sent a child of primary age to be taught anything by a teenager. On one page
where somebody asks exactly that ([Mumsnet](https://www.mumsnet.com/talk/am_i_being_unreasonable/5596451-would-you-pay-a-young-person-to-tutor-your-primary-child-if-they-had-no-professional-teaching-experience-or-even-teaching-assistant-experience),
November 2026, page 1 of 4, 21 people), about nine would or might, five wouldn't, and nobody had. Three had used a sixth former or a student to help with GCSEs, and two of them say it went well. On an [old page about cheap piano
lessons](https://www.mumsnet.com/talk/extra_curricular_activities/896942-Is-there-an-affordable-way-for-children-to-learn-piano) (January 2010, 9 people) nobody had either. Read through a tool's summary. So the teenager would have sat there with
nobody to teach. Two pages are thin, and if a parent at MK Chess ever asks for a teenager to teach their child, open this again.

The cards were the good part, and they stay: they're for anyone at an MK Chess evening or a school club who meets someone who has never played, in `_ready/chess/cards/`. The times, the page of hours and the report came off. What follows is as it stood.

Who it is for: someone of 14 to 16 doing a Duke of Edinburgh's Award (DofE), who can play a game of chess and needs somewhere to volunteer.
Their parent's problem: "Charity shops have said no because of her age" ([Mumsnet](https://www.mumsnet.com/talk/am_i_being_unreasonable/5445051-to-be-frustrated-by-dofe-requirements?page=2), November 2025).
What they want: a place that says yes, in the evening, that they can do with a friend and without a parent hanging about, and that signs it off.
What it is: you teach a child chess, from pawns to a whole game, at MK Chess's own evenings. The host signs each evening, and writes your report on the last.

Decided so far (31 December 2026): the three hosted evenings, 6:00 to 7:30pm, from Wednesday 3 March to Wednesday 2 June 2027. Free for whoever teaches, as volunteers are at MK Chess now. The child pays what anyone pays: one
free evening a month, or £2.99 a month for all of them. Two teach two at one table, so a friend can come, the children play each other, and nobody is alone with a child.

## What the evidence says

How many: 30.9% of 14-year-olds in the UK started a Bronze in 2025/26, and every one needs a volunteering section ([DofE](https://www.dofe.org/about/our-impact/statistics/)). That would be about 1,200 a year here, our estimate:
[3,854 children](https://www.milton-keynes.gov.uk/news/2026/more-children-mk-receive-preferred-secondary-school-place) applied for a secondary place for 2026. We have no local count. Walton High
[charges £85](https://www.waltonhigh.org.uk/Duke-of-Edinburgh-s-Award/) for Bronze and took sign-ups until 17 October 2026, so its students are at it now. Its page says nothing about where to volunteer.

How hard: DofE says "it can be hard to find ideas for your Volunteering section if you're under 16" ([its list](https://www.dofe.org/thelatest/volunteering-ideas/), updated December 2026). We read one page each of three Mumsnet threads
([March 2026](https://www.mumsnet.com/talk/extra_curricular_activities/5505344-what-did-your-dc-do-for-dofe-bronze-volunteering), November 2025 above and [October
2018](https://www.mumsnet.com/talk/extra_curricular_activities/3395654-DofE-Bronze-what-are-your-13-14-year-old-doing-for-volunteering-and-skills)): 60 people, our count through a tool's summary. Six had found it hard, nearly
always because of age. One was "on the verge of having to quit". An earlier count of ours, on three pages, found 13 of 66. Only one of the three was written down, so some may be the same.

For teaching children: about 15 of the 60 name helping younger children or beginners, and DofE lists helping children and sports leadership among its five most popular kinds of volunteering. "Was great for building
confidence", one says. Another's daughter "still helps with Rainbows now as she enjoyed it".

Against it, on the same pages:

- About 37 of the 60 name a place that took them. Parkrun, Guides, Scouts, a library and an old primary school all say yes.
- Nobody paid for a place, and nobody mentions helping at a chess club.
- One was told "it has to be weekly". We have three evenings a month.
- Nobody was found asking for a teenager to teach their child.

## What they could use instead

| Instead | What it does | What it doesn't |
| --- | --- | --- |
| Parkrun | Says yes, "welcomed with open arms" | Weekend mornings. You marshal, you don't teach |
| Brownies, Cubs, Rainbows | Weekly, and many stay for years | You need a pack near you with room. One thread's scout group said no |
| A charity shop | An hour or two a week, and it helps with a first job | Several say no under 16 |
| Litter picking | Any time, alone | Nobody is taught anything |
| [Willesden's chess club](https://willesdenchess.wordpress.com/duke-of-edinburgh-volunteer/) (page last changed 2023) | Takes DofE volunteers to coach juniors | It's in London, and asks for a strong player ("1400+") |
| MK Teach | A child who couldn't play, and by June can. A friend beside you. The report written that night | Weekly |

## The hardest part, and how it was tested

Could any teenager do this, with nothing to prepare? The pack (`index.html`, eleven sheets) is one card an evening. The child plays a real game on the first night, with only pawns, and each card adds one kind of piece. On the last
night the child teaches their own parent. `test.js` checks that:

- each of the 24 puzzles has one right answer, and it's the one printed. A second chess program agreed on all 24;
- the new games end in time. We played 1,000 of each, between made-up children who look before they move never, half the time or nearly always. 19 in 20 end within 150 moves. The gap for them is 35 minutes, which is a move every 14 seconds;
- going first doesn't decide it (48% to 54%), and a child who looks a third as often still wins about 4 in 10, until the king arrives. Then it's 2 in 10, so that card has the other child start without their queen, which
  makes it 3 in 10.

At first that card's only way to win was taking the king. Between careful children 1 game in 20 ran past 275 moves, and the weaker child won 1 in 10, so getting a pawn across still wins there. Made-up children aren't children: nobody has taught from these yet.

The dates work out too. Starting on any hosted evening from January to September 2027, thirteen weeks hold 9 or 10 evenings, 13.5 to 15 hours. That counts 26 March, which is Good Friday and may be off. The longest gap is 22 days. Without Bletchley, where a parent has to stay, it's 9 to 10.5 hours.

## The evening

Made up, to test every step. Ava is 14 and Priya is her friend. Leo is 7 and has never played.

| When | What Ava does | What happens around her |
| --- | --- | --- |
| Before the first | Asks her DofE leader to say yes to it | Her school does this for any place |
| Wednesday 3 March, 5:50pm | Is met by name, and shown the table and the way out | Host, 2 minutes. Hands over the pack |
| 6:00 | Meets Leo and his dad. Leo sets out the pawns | His dad sits nearby, and stays |
| 6:15 | Shows how a pawn moves, once | |
| 6:25 | Sets up three puzzles. Leo finds the answers | Host looks over, 1 minute |
| 6:40 | Watches Leo play the other child. He wins one | |
| 7:15 | Ticks what he can do, and writes one line | Host signs it, 1 minute |
| 7:30 | Goes home knowing which card is next | |
| Each time after | Starts with the game he already knows | |
| Wednesday 2 June | Says nothing, while Leo teaches his dad | Host writes the report from her page, 10 minutes |

## What we'd never do

- Leave a teenager alone with a child, or out of the host's sight.
- Count them as the adult in charge. DofE says volunteers can only support, not make up the numbers.
- Swap numbers between them and the family.
- Say MK Teach is run or approved by DofE. It isn't, and the name and logo are theirs.
- Sign for an evening they didn't come to.

## Ten reasons it would fail

1. A DofE leader wants it weekly, and three evenings a month isn't.
2. MK Chess's insurance may not cover volunteers of 14 and 15.
3. No children come to be taught, and Ava sits there. Few come to some evenings now.
4. DofE says you can't usually volunteer for a business. MK Chess's site says it's non-profit, and a leader may want proof.
5. Most find a place without us, and Guides is down the road.
6. Three evenings in three places means a lot of lifts.
7. Parents want a proper coach for their child, not a 14-year-old. MK Chess sells lessons from £18.
8. An hour and a half is too long for a child of 7.
9. MK Chess's site says every volunteer is DBS-checked. As far as we know checks start at 16, so that line would have to say "every adult".
10. It earns almost nothing: a child's £2.99 a month.

Reasons 1, 2 and 3 are the likeliest to kill it.

## Next, in order

1. DofE's own page on how long each section takes: does three 90-minute evenings a month count as an hour a week? If not, drop it, or fill the gap with something to prepare at home.
2. Has a parent sent a child of 6 to 10 to be taught anything by a teenager, and gone back? If nobody has, find who the children would be.
3. Two questions only Galen can answer: does the insurance cover volunteers of 14 and 15, and is there a paper that shows MK Chess is non-profit? Don't ask until 1 and 2 have passed.
4. Which rule is right for under 16s at the National Badminton Centre? MK Chess's safety page says they can be dropped off. MK Math's settings say a parent stays. Keep to the stricter one.

If it's dropped, keep the cards. MK Chess's hosts have nothing for someone who has never played, and a school club needs a plan for every week.
