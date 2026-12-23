/* MK Duo: what the missions are about. Each interest has nine things, two pictures (10 by 10 squares) and two jokes.
   Pictures: # is a coloured square. The first picture is for the evening, the second goes home in two halves; missions swap them round.
   Jokes: old ones, answers in capitals and spaces only. Add an interest or a picture here and nothing else needs changing. */
(function (root) {
  var S = {
    space: { name: 'Space', things: ['Sun ☀️', 'Moon 🌙', 'Star ⭐', 'Rocket 🚀', 'Comet ☄️', 'Alien 👽', 'Planet 🪐', 'Telescope 🔭', 'Satellite 🛰️'],
      pictures: [
        ['rocket', '....##....', '...####...', '...#..#...', '...#..#...', '...####...', '...####...', '..######..', '.##.##.##.', '.#..##..#.', '...#..#...'],
        ['planet with a ring', '..........', '...####...', '..######..', '.#######.#', '.######.##', '######.##.', '.###..###.', '##..####..', '#.#####...', '...###....']],
      jokes: [['How does the Moon cut its hair?', 'ECLIPSE IT'], ['What do planets like to read?', 'COMET BOOKS']] },
    animals: { name: 'Animals', things: ['Dog 🐶', 'Cat 🐱', 'Fox 🦊', 'Owl 🦉', 'Frog 🐸', 'Bear 🐻', 'Horse 🐴', 'Rabbit 🐰', 'Monkey 🐵'],
      pictures: [
        ['cat', '#........#', '##......##', '##########', '##########', '##..##..##', '##..##..##', '##########', '####..####', '.###..###.', '..######..'],
        ['rabbit', '..##..##..', '..##..##..', '..##..##..', '..##..##..', '.########.', '.#.####.#.', '.########.', '.###..###.', '..######..', '...####...']],
      jokes: [['What do you call a bear with no teeth?', 'A GUMMY BEAR'], ['Why do cows wear bells?', 'THEIR HORNS DO NOT WORK']] },
    sea: { name: 'Under the sea', things: ['Crab 🦀', 'Whale 🐳', 'Shark 🦈', 'Octopus 🐙', 'Fish 🐟', 'Turtle 🐢', 'Dolphin 🐬', 'Shell 🐚', 'Boat ⛵'],
      pictures: [
        ['fish', '..........', '...####...', '..######.#', '.##.######', '##########', '##########', '.#########', '..######.#', '...####...', '..........'],
        ['octopus', '..######..', '.########.', '.#..##..#.', '.#..##..#.', '.########.', '.########.', '##########', '#.#.##.#.#', '#.#.##.#.#', '#..#..#..#']],
      jokes: [['Why would the crab never share?', 'HE WAS SHELLFISH'], ['Where do fish keep their money?', 'IN THE RIVER BANK']] },
    go: { name: 'Trains, cars and planes', things: ['Train 🚂', 'Bus 🚌', 'Car 🚗', 'Tractor 🚜', 'Plane ✈️', 'Bike 🚲', 'Boat ⛵', 'Lorry 🚚', 'Taxi 🚕'],
      pictures: [
        ['steam train', '..........', '#####..##.', '#...#..##.', '#...#..##.', '##########', '##########', '##########', '##########', '.##.##.##.', '.##.##.##.'],
        ['car', '..........', '..#####...', '..#.#.##..', '.##.#..##.', '##########', '##########', '##########', '.##....##.', '.##....##.', '..........']],
      jokes: [['What has four wheels and flies?', 'A BIN LORRY'], ['What do you call a train full of toffee?', 'A CHEW CHEW TRAIN']] },
    food: { name: 'Food', things: ['Pizza 🍕', 'Apple 🍎', 'Cake 🍰', 'Cheese 🧀', 'Banana 🍌', 'Egg 🥚', 'Bread 🍞', 'Carrot 🥕', 'Cookie 🍪'],
      pictures: [
        ['ice cream', '...####...', '..######..', '.########.', '.########.', '..........', '.########.', '..######..', '...####...', '...####...', '....##....'],
        ['apple', '.....##...', '....##....', '.###..###.', '##########', '#.########', '#.########', '##########', '.########.', '.########.', '..##..##..']],
      jokes: [['Why did the banana go to the doctor?', 'IT WAS NOT PEELING WELL'], ['What do you call cheese that is not yours?', 'NACHO CHEESE']] },
    sport: { name: 'Football', things: ['Ball ⚽', 'Goal 🥅', 'Boot 👟', 'Trophy 🏆', 'Medal 🏅', 'Shirt 👕', 'Sock 🧦', 'Flag 🚩', 'Stadium 🏟️'],
      pictures: [
        ['trophy', '.########.', '##########', '#.######.#', '#.######.#', '##########', '..######..', '...####...', '....##....', '...####...', '..######..'],
        ['football shirt', '..##..##..', '.########.', '##########', '##########', '#.######.#', '..######..', '..######..', '..######..', '..######..', '..######..']],
      jokes: [['What is a goalkeeper’s favourite snack?', 'BEANS ON POST'], ['Why was Cinderella dropped from the team?', 'SHE RAN AWAY FROM THE BALL']] },
    dinosaurs: { name: 'Dinosaurs', things: ['T. rex 🦖', 'Diplodocus 🦕', 'Egg 🥚', 'Bone 🦴', 'Volcano 🌋', 'Footprint 👣', 'Nest 🪺', 'Fern 🌿', 'Rock 🪨'],
      pictures: [
        ['long-necked dinosaur', '.###......', '##.#......', '####......', '..##......', '..##......', '..##.###..', '..#######.', '..########', '...##.##.#', '...##.##..'],
        ['volcano', '...#..#...', '.#..##..#.', '....##....', '..........', '...#..#...', '..##..##..', '..######..', '.########.', '.########.', '##########']],
      jokes: [['What do you call a sleeping dinosaur?', 'A DINO SNORE'], ['What do you call a dinosaur with one eye?', 'DO YOU THINK HE SAW US']] },
    robots: { name: 'Robots and games', things: ['Robot 🤖', 'Battery 🔋', 'Joystick 🕹️', 'Computer 💻', 'Magnet 🧲', 'Light bulb 💡', 'Camera 📷', 'Cog ⚙️', 'Dice 🎲'],
      pictures: [
        ['robot', '....##....', '.########.', '.#..##..#.', '.########.', '.##....##.', '.########.', '....##....', '##########', '#.######.#', '..##..##..'],
        ['game controller', '..........', '.##....##.', '##########', '##.####.##', '#...##.#.#', '##.####.##', '##########', '###....###', '##......##', '..........']],
      jokes: [['What is a robot’s favourite snack?', 'COMPUTER CHIPS'], ['Why was the robot so tired?', 'IT HAD A HARD DRIVE']] }
  };
  if (typeof module !== 'undefined') module.exports = S; else root.DUO_STUFF = S;
})(this);
