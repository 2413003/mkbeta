/* MK Adventure's challenges. The list on the front page and the step-by-step page (go/) are both built from this file,
   so adding a challenge here is all it takes to open it.

   id      its address: go/#id. Never change one that is live
   name    what it is, as an instruction
   line    one plain line for the list
   mins    how long it takes door to door in the park
   good    any of: 'day', 'dark', 'rain'
   where   a place that suits it, checked against the park's own page. Link where the person needs more
   bring   what to take, only things a home has
   steps   [title, words, minutes for a countdown (optional), picture (optional)]
   younger, older  one change for ages 5 to 7, and one for 8 to 11
   care    the one thing a grown-up needs to know

   Rules: free, no staff, no booking, nothing to buy. No fires, climbing, water's edge, foraging or eating anything found.
   No dens in ancient woodland (Howe Park Wood, Linford Wood, Shenley Wood).
   Checked 22 December 2026: orienteering posts, maps and the 2km shortest course (theparkstrust.com/activities/orienteering);
   Howe Park Wood's wildlife, car parks and paths (theparkstrust.com/parks/howe-park-wood); Willen Lake North for wildlife
   and its parking charge (theparkstrust.com/best-parks-for-families); den advice (woodlandtrust.org.uk, How to build a den);
   track sizes (Wildlife Trusts); tree growth (Royal Forestry Society, rfs.org.uk). */
window.CHALLENGES = [
  { id: 'tiny-den', name: 'Build a tiny den', line: 'A home for a toy, made only from what’s on the ground.', mins: 45, good: ['day'],
    where: 'Any park with trees. Not Howe Park Wood, Linford Wood or Shenley Wood: they’re ancient woodland, where dens do harm.',
    bring: ['A small toy', 'Gloves', 'A bottle of water'],
    steps: [
      ['Pick your spot', 'Find a big tree or a fallen log, away from paths and water, with loose sticks nearby.'],
      ['Gather', 'Only take what has already fallen. No stick longer than your arm.', 10],
      ['Build the frame', 'Lean sticks against the trunk, close together. Now blow on it as hard as you can. Still standing?'],
      ['Make it rainproof', 'Lay leaves from the bottom up, so each row covers the one below. Put the toy in, then pour a little water on the roof. Did the toy stay dry?'],
      ['Leave no trace', 'Take a photo. Then take the den down and scatter everything back.']],
    younger: 'Skip the frame. Prop a few sticks against the trunk and line it with leaves.', older: 'Give it a door that opens and shuts.',
    care: 'Check for nettles and brambles before anyone kneels down.' },

  { id: 'find-the-posts', name: 'Find the hidden posts', line: 'Real orienteering courses, already waiting in four MK parks.', mins: 90, good: ['day'],
    where: 'Campbell Park, Willen Lake, Caldecotte Lake or Ouzel Valley Park. Download The Parks Trust’s map first:',
    links: [['Willen and Campbell Park', 'https://www.theparkstrust.com/media/22lp2bni/willen-and-campbell-park-route.pdf'], ['Ouzel Valley', 'https://www.theparkstrust.com/media/avxn2nox/woughton-and-ouzel-valley-route.pdf'], ['Caldecotte Lake', 'https://www.theparkstrust.com/media/rfxnzcaj/caldecotte-lake-route.pdf']],
    bring: ['The map, printed or saved on a phone', 'A pencil', 'Water and a snack'],
    steps: [
      ['Find yourselves on the map', 'Look for a lake, a bridge or a path you can both see and on the map. Turn the map until it matches what’s in front of you.'],
      ['Choose your posts', 'Pick the five nearest posts and plan the order. The shortest full course is 2km.'],
      ['Child leads', 'Whoever is youngest carries the map. Grown-ups may only ask questions.'],
      ['Crack the code', 'Each post is green, red and white, with two letters engraved on it. Write them down to prove you found it. Some are well hidden.'],
      ['Count up', 'How many did you find? Keep the map and start with the next post next time.']],
    younger: 'Two posts is plenty.', older: 'Time yourselves, then come back and beat it.',
    care: 'Several posts are near lakes and the river. Stay between your child and the water.' },

  { id: 'into-the-dark', name: 'Walk into the dark', line: 'Set off at sunset and see what your eyes can really do.', mins: 40, good: ['dark'],
    where: 'A lit path you already know, close to home.',
    bring: ['A torch each', 'Warm coats', 'Something bright or reflective to wear'],
    steps: [
      ['Set off at sunset', 'Start walking just before it. Look up: how many colours are in the sky?'],
      ['Stand and listen', 'Stop somewhere quiet. Close your eyes and count every different sound on your fingers.', 2],
      ['Torches off', 'Look at one dark place and wait. What can you see at the end that you couldn’t at the start?', 5],
      ['Hunt for shine', 'Hold your torch next to your eyes. Find five things that shine back at you.'],
      ['Best bit', 'On the way home, each choose the best sound and the best shine.']],
    younger: 'Leave one torch on the whole time.', older: 'Lead the last five minutes with no torch.',
    care: 'Stay together, on a path you know well, and away from water and roads.' },

  { id: 'track-detective', name: 'Track detective', line: 'Work out who walked here before you.', mins: 60, good: ['day'],
    where: 'Howe Park Wood, MK4 3GG, where badgers, foxes and muntjac deer live. Free parking. Best the day after rain.',
    bring: ['Wellies', 'A coin, to show size in photos', 'A phone for photos'],
    steps: [
      ['Learn the suspects', 'You’re looking for these four.', 0, 'tracks'],
      ['Search the edges', 'Stay on the path and check its muddy edges, puddles and gateways. Walk slowly and look down.'],
      ['Photograph the evidence', 'Put a coin beside each print and take its picture. How many toes? Any claw marks?'],
      ['Follow the trail', 'Look for the next print. A fox tends to go in a straight line. A dog wanders everywhere.'],
      ['Name your suspect', 'Look back at your photos and decide who it was. How sure are you, out of ten?']],
    younger: 'Hunt for welly prints first, and match them to the family.', older: 'Work out which way it was going, and how fast.',
    care: 'Keep to the paths: the wood’s wildlife depends on it. Dogs stay on leads.' },

  { id: 'meet-a-tree', name: 'Meet a tree', line: 'Get to know one tree with your eyes shut, then find it again.', mins: 30, good: ['day'],
    where: 'Flat, open grass with several trees, away from water and roads.',
    bring: ['A scarf to use as a blindfold'],
    steps: [
      ['Blindfold the explorer', 'Turn them round gently three times.'],
      ['Lead them to a tree', 'Take a wiggly route. Hold both hands and warn them about every bump.'],
      ['Meet it', 'Feel the bark, the roots and as high as you can reach. Can you get your arms round it? What does it smell of?', 2],
      ['Go back', 'Lead them back to the start by a different route. Blindfold off.'],
      ['Find your tree', 'Which one was it? Touch anything you like. Then swap: grown-ups go next.']],
    younger: 'No blindfold. Just close your eyes.', older: 'Lead using your voice only, no hands.',
    care: 'Look for low branches at a child’s head height.' },

  { id: 'treasure-map', name: 'Hide it, map it, find it', line: 'Draw a map good enough to lead someone to treasure.', mins: 60, good: ['day'],
    where: 'Any park with a playground, trees and benches to use as landmarks.',
    bring: ['Two small treasures in boxes or bags', 'Paper and pencils', 'Something to lean on'],
    steps: [
      ['Split up, in sight', 'Each team takes a treasure. Stay where you can see each other.'],
      ['Hide it', 'No digging, and nothing up high. Remember exactly where.'],
      ['Draw the map', 'Mark three things that can’t move, like a bench or a bin. Count the steps between them. Put an X on the spot.', 10],
      ['Swap maps', 'Go and find the other treasure. No hints for the first five minutes.', 5],
      ['Fix the map', 'What was confusing? Change one thing that would have made it easier. Take both treasures home.']],
    younger: 'Hide it together, then test the map on someone else.', older: 'No words on the map, only pictures and numbers.',
    care: 'Agree a meeting point before anyone hides anything.' },

  { id: 'bird-count', name: 'The twenty-minute bird count', line: 'How many kinds can you find without taking a step?', mins: 45, good: ['day'],
    where: 'Willen Lake North is the quieter side, good for wildlife. Its car parks charge. Any lake or garden works too.',
    bring: ['Paper and pencil', 'Something to sit on', 'Binoculars, if you have them'],
    steps: [
      ['Choose your seat', 'Sit well back from the water, with a wide view.'],
      ['Go quiet', 'Birds come back once you’re still. Count slowly to sixty before you begin.', 1],
      ['Count the kinds', 'Every new kind scores one. Don’t know its name? Give it one, and write down its colours.', 20],
      ['Pick a favourite', 'Watch one bird. What is it trying to do?', 2],
      ['Your score', 'Write the number, the date and the place. Beat it next month: winter and summer birds are different.']],
    younger: 'Count for five minutes, and count birds instead of kinds.', older: 'Learn three calls before you leave.',
    care: 'Sit between your child and the lake. Please don’t feed bread.' },

  { id: 'rain-mission', name: 'Rain mission', line: 'The one you can only do when it’s pouring.', mins: 30, good: ['rain'],
    where: 'Your nearest park or green space. Trees and puddles are all you need.',
    bring: ['Wellies and coats', 'A cup or jar', 'A ruler'],
    steps: [
      ['Set the trap', 'Stand your cup somewhere open where nobody will kick it.'],
      ['Find the dry', 'Find five places the rain hasn’t reached. Touch each one to prove it.'],
      ['Race the leaves', 'Choose a leaf each and blow it across a puddle. First to the far side wins.'],
      ['Listen', 'Stand under a tree with your eyes closed, then out in the open. How is the sound different?', 1],
      ['Read the trap', 'Measure the water in your cup. How long would it take to fill it to the top?']],
    younger: 'Biggest splash wins.', older: 'Work out how much rain falls in an hour.',
    care: 'Go home if you hear thunder. Dry clothes and a warm drink for afterwards.' },

  { id: 'measure-a-giant', name: 'Measure a giant', line: 'Find out how tall and how old a tree is, with a stick.', mins: 45, good: ['day'],
    where: 'A big tree standing on its own, with open grass around it.',
    bring: ['A tape measure, or string and a ruler', 'A phone calculator'],
    steps: [
      ['Choose your giant', 'Everyone guesses its height and age first. Write the guesses down.'],
      ['Make your measuring stick', 'Hold one arm out straight. Find a stick as long as the gap between your fist and your eye, then hold it upright by its bottom end.'],
      ['Walk backwards', 'Close one eye. Walk back until the stick covers the tree exactly, from bottom to top. A grown-up checks behind you.'],
      ['Read its height', 'Stop there. The distance from you to the tree is about the same as its height. Count it in big one-metre strides.'],
      ['Work out its age', 'Measure round the trunk in centimetres. Divide by 2.5. That’s roughly how many years old it is.']],
    younger: 'How many hugs does it take to go round?', older: 'Trees in a wood grow slower. Divide by 1.5 for one of those, and compare.',
    care: 'Whoever walks backwards needs someone looking behind them.' },

  { id: 'lead-the-way', name: 'You lead the way', line: 'The child chooses every turn, then has to get everyone home.', mins: 60, good: ['day'],
    where: 'Start from your front door, on paths and redways.',
    bring: ['Water and a snack', 'A phone, hidden in a pocket'],
    steps: [
      ['Hand over', 'From now on the youngest explorer decides every turn. Grown-ups follow.'],
      ['Walk out', 'At each turning, pick something to remember it by. Say it out loud.', 20],
      ['Snack and look back', 'Stop. Turn round. Does it look the same from this side?'],
      ['Lead us home', 'Use your memory to get everyone back. Grown-ups can only ask, “Are you sure?”'],
      ['Tell the story', 'Draw the route from memory. Which turn nearly caught you out?']],
    younger: 'Walk out for ten minutes, not twenty.', older: 'Come home a different way.',
    care: 'The grown-up is always in charge of crossing roads.' }
];
