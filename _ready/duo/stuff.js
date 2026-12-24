/* MK Duo: what the missions are about. Each has nine things, four pictures (10 by 10 squares) and four jokes.
   Pictures: # is a coloured square. An evening uses two, one to colour and one that goes home in two halves.
   Jokes: old ones, answers in capitals and spaces only. Add an interest or a picture here and nothing else needs changing. */
(function (root) {
  var S = {
    space: { name: 'Space', things: ['Sun ☀️', 'Moon 🌙', 'Star ⭐', 'Rocket 🚀', 'Comet ☄️', 'Alien 👽', 'Planet 🪐', 'Telescope 🔭', 'Satellite 🛰️'],
      pictures: [
        ['rocket', '....##....', '...####...', '...#..#...', '...#..#...', '...####...', '...####...', '..######..', '.##.##.##.', '.#..##..#.', '...#..#...'],
        ['planet with a ring', '..........', '...####...', '..######..', '.#######.#', '.######.##', '######.##.', '.###..###.', '##..####..', '#.#####...', '...###....'],
        ['flying saucer', '..........', '....##....', '...####...', '..##..##..', '.########.', '##########', '#.##..##.#', '.########.', '...####...', '..........'],
        ['alien', '..######..', '.########.', '##########', '#..####..#', '#...##...#', '##..##..##', '.########.', '..##..##..', '...####...', '....##....']],
      jokes: [['How does the Moon cut its hair?', 'ECLIPSE IT'], ['What do planets like to read?', 'COMET BOOKS'],
        ['What is an astronaut’s favourite part of a computer?', 'THE SPACE BAR'], ['How do you organise a party in space?', 'YOU PLANET']] },
    animals: { name: 'Animals', things: ['Dog 🐶', 'Cat 🐱', 'Fox 🦊', 'Owl 🦉', 'Frog 🐸', 'Bear 🐻', 'Horse 🐴', 'Rabbit 🐰', 'Monkey 🐵'],
      pictures: [
        ['cat', '#........#', '##......##', '##########', '##########', '##..##..##', '##..##..##', '##########', '####..####', '.###..###.', '..######..'],
        ['rabbit', '..##..##..', '..##..##..', '..##..##..', '..##..##..', '.########.', '.#.####.#.', '.########.', '.###..###.', '..######..', '...####...'],
        ['duck', '..###.....', '.#.###....', '######....', '..####....', '...###...#', '..########', '.#########', '.########.', '..######..', '...#..#...'],
        ['butterfly', '.#......#.', '###.##.###', '##########', '##########', '.########.', '..######..', '.########.', '###.##.###', '##......##', '..........']],
      jokes: [['What do you call a bear with no teeth?', 'A GUMMY BEAR'], ['Why do cows wear bells?', 'THEIR HORNS DO NOT WORK'],
        ['What do you call a sleeping bull?', 'A BULLDOZER'], ['What do you call an alligator in a vest?', 'AN INVESTIGATOR']] },
    sea: { name: 'Under the sea', things: ['Crab 🦀', 'Whale 🐳', 'Shark 🦈', 'Octopus 🐙', 'Fish 🐟', 'Turtle 🐢', 'Dolphin 🐬', 'Shell 🐚', 'Boat ⛵'],
      pictures: [
        ['fish', '..........', '...####...', '..######.#', '.##.######', '##########', '##########', '.#########', '..######.#', '...####...', '..........'],
        ['octopus', '..######..', '.########.', '.#..##..#.', '.#..##..#.', '.########.', '.########.', '##########', '#.#.##.#.#', '#.#.##.#.#', '#..#..#..#'],
        ['whale', '...#.#....', '....#.....', '....#.....', '..#####..#', '.#######.#', '#.########', '##########', '#########.', '.#######..', '..........'],
        ['sailing boat', '....#.....', '....##....', '....###...', '....####..', '....#####.', '....#.....', '##########', '.########.', '..######..', '..........']],
      jokes: [['Why would the crab never share?', 'HE WAS SHELLFISH'], ['Where do fish keep their money?', 'IN THE RIVER BANK'],
        ['What did the sea say to the shore?', 'NOTHING IT JUST WAVED'], ['What lies at the bottom of the sea and shakes?', 'A NERVOUS WRECK']] },
    go: { name: 'Trains, cars and planes', things: ['Train 🚂', 'Bus 🚌', 'Car 🚗', 'Tractor 🚜', 'Plane ✈️', 'Bike 🚲', 'Boat ⛵', 'Lorry 🚚', 'Taxi 🚕'],
      pictures: [
        ['steam train', '..........', '#####..##.', '#...#..##.', '#...#..##.', '##########', '##########', '##########', '##########', '.##.##.##.', '.##.##.##.'],
        ['car', '..........', '..#####...', '..#.#.##..', '.##.#..##.', '##########', '##########', '##########', '.##....##.', '.##....##.', '..........'],
        ['plane', '....##....', '....##....', '....##....', '...####...', '.########.', '##########', '....##....', '....##....', '...####...', '..##..##..'],
        ['bus', '..........', '.#########', '#..#..#..#', '#..#..#..#', '##########', '##########', '##########', '.##....##.', '.##....##.', '..........']],
      jokes: [['What has four wheels and flies?', 'A BIN LORRY'], ['What do you call a train full of toffee?', 'A CHEW CHEW TRAIN'],
        ['Why did the bicycle fall over?', 'IT WAS TWO TYRED'], ['When is a car not a car?', 'WHEN IT TURNS INTO A DRIVE']] },
    food: { name: 'Food', things: ['Pizza 🍕', 'Apple 🍎', 'Cake 🍰', 'Cheese 🧀', 'Banana 🍌', 'Egg 🥚', 'Bread 🍞', 'Carrot 🥕', 'Cookie 🍪'],
      pictures: [
        ['ice cream', '...####...', '..######..', '.########.', '.########.', '..........', '.########.', '..######..', '...####...', '...####...', '....##....'],
        ['apple', '.....##...', '....##....', '.###..###.', '##########', '#.########', '#.########', '##########', '.########.', '.########.', '..##..##..'],
        ['mushroom', '...####...', '.########.', '##..##..##', '##..##..##', '##########', '.########.', '...####...', '...####...', '...####...', '...####...'],
        ['cherries', '.....####.', '....###...', '...#.#....', '..#..#....', '.#....#...', '###...##..', '####.####.', '####.####.', '.##...##..', '..........']],
      jokes: [['Why did the banana go to the doctor?', 'IT WAS NOT PEELING WELL'], ['What do you call cheese that is not yours?', 'NACHO CHEESE'],
        ['What do you call a fake noodle?', 'AN IMPASTA'], ['Why did the biscuit go to the doctor?', 'IT FELT CRUMMY']] },
    sport: { name: 'Football', things: ['Ball ⚽', 'Goal 🥅', 'Boot 👟', 'Trophy 🏆', 'Medal 🏅', 'Shirt 👕', 'Sock 🧦', 'Flag 🚩', 'Stadium 🏟️'],
      pictures: [
        ['trophy', '.########.', '##########', '#.######.#', '#.######.#', '##########', '..######..', '...####...', '....##....', '...####...', '..######..'],
        ['football shirt', '..##..##..', '.########.', '##########', '##########', '#.######.#', '..######..', '..######..', '..######..', '..######..', '..######..'],
        ['football boot', '.####.....', '.####.....', '.#####....', '.######...', '.########.', '.#########', '.#########', '.#########', '.#.#.#.#.#', '..........'],
        ['football', '..######..', '.##.##.##.', '##..##..##', '####..####', '###....###', '###....###', '####..####', '##..##..##', '.##.##.##.', '..######..']],
      jokes: [['What is a goalkeeper’s favourite snack?', 'BEANS ON POST'], ['Why was Cinderella dropped from the team?', 'SHE RAN AWAY FROM THE BALL'],
        ['Why do footballers carry a hankie?', 'THEY ARE ALWAYS DRIBBLING'], ['What lights up a stadium?', 'A FOOTBALL MATCH']] },
    dinosaurs: { name: 'Dinosaurs', things: ['T. rex 🦖', 'Diplodocus 🦕', 'Egg 🥚', 'Bone 🦴', 'Volcano 🌋', 'Footprint 👣', 'Nest 🪺', 'Fern 🌿', 'Rock 🪨'],
      pictures: [
        ['long-necked dinosaur', '.###......', '##.#......', '####......', '..##......', '..##......', '..##.###..', '..#######.', '..########', '...##.##.#', '...##.##..'],
        ['volcano', '...#..#...', '.#..##..#.', '....##....', '..........', '...#..#...', '..##..##..', '..######..', '.########.', '.########.', '##########'],
        ['footprint', '....##....', '.#..##..#.', '.##.##.##.', '.##.##.##.', '..######..', '..######..', '...####...', '...####...', '....##....', '..........'],
        ['T. rex', '.....####.', '.....#.###', '.....#####', '#....###..', '##..#####.', '########..', '#########.', '.#######..', '...##.##..', '...#...#..']],
      jokes: [['What do you call a sleeping dinosaur?', 'A DINO SNORE'], ['What do you call a dinosaur with one eye?', 'DO YOU THINK HE SAW US'],
        ['What came after the dinosaur?', 'ITS TAIL'], ['What should you do if you find a dinosaur in your bed?', 'SLEEP SOMEWHERE ELSE']] },
    robots: { name: 'Robots and games', things: ['Robot 🤖', 'Battery 🔋', 'Joystick 🕹️', 'Computer 💻', 'Magnet 🧲', 'Light bulb 💡', 'Camera 📷', 'Cog ⚙️', 'Dice 🎲'],
      pictures: [
        ['robot', '....##....', '.########.', '.#..##..#.', '.########.', '.##....##.', '.########.', '....##....', '##########', '#.######.#', '..##..##..'],
        ['game controller', '..........', '.##....##.', '##########', '##.####.##', '#...##.#.#', '##.####.##', '##########', '###....###', '##......##', '..........'],
        ['dice', '##########', '#..####..#', '#..####..#', '##########', '####..####', '####..####', '##########', '#..####..#', '#..####..#', '##########'],
        ['joystick', '...###....', '..#####...', '..#####...', '...###....', '....#.....', '....#..##.', '....#..##.', '.#########', '##########', '##########']],
      jokes: [['What is a robot’s favourite snack?', 'COMPUTER CHIPS'], ['Why was the robot so tired?', 'IT HAD A HARD DRIVE'],
        ['Why did the computer go to the doctor?', 'IT HAD A VIRUS'], ['Why did the robot go on holiday?', 'TO RECHARGE HIS BATTERIES']] }
  };
  if (typeof module !== 'undefined') module.exports = S; else root.DUO_STUFF = S;
})(this);
