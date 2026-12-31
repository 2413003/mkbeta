/* MK Teach: nine evenings, one more piece each time. Every answer below is checked by test.js, so change a board and run it. */
(function () {
  'use strict';
  const PP = 'pppppppp/8/8/8/8/PPPPPPPP';
  const CARDS = [
    { t: 'Pawns', set: `8/${PP}/8`, first: 'Say your names. Let them set out the pawns.',
      show: ['A pawn goes forward one. From its first square it can go two.', 'It takes one step diagonally, never straight ahead.'],
      tries: [['8/8/8/3p4/2P2P2/8/8/8', 'pawn', 'take', 'c4d5'], ['8/1P4p1/6P1/8/8/8/8/8', 'pawn', 'win', 'b7b8'], ['8/8/8/4p2p/8/3P4/P7/8', 'pawn', 'lost', 'd3d4']],
      play: 'The pawn race. First pawn to the far side wins. If you can’t move, you lose.',
      stuck: 'They keep losing pawns? Ask: <q>What could take that?</q>', can: ['Moves a pawn on their own', 'Takes diagonally', 'Looks before they move'] },
    { t: 'Rooks', set: `r6r/${PP}/R6R`,
      show: ['A rook goes in a straight line, as far as it likes.', 'It can’t jump over anything.'],
      tries: [['8/3p4/3P1p2/8/1p1R4/8/8/8', 'rook', 'take', 'd4b4'], ['8/2p5/3p4/8/3R2p1/8/8/8', 'rook', 'free', 'd4g4'], ['8/8/1p4p1/8/8/8/8/3R4', 'rook', 'two', 'd1d6']],
      play: 'The pawn race, with rooks.',
      stuck: 'They jump over things? Slide it with them until it bumps.', can: ['Moves a rook on their own', 'Stops when it’s blocked', 'Spots a pawn that’s guarded'] },
    { t: 'Bishops', set: `r1b2b1r/${PP}/R1B2B1R`,
      show: ['A bishop goes diagonally, as far as it likes.', 'It never leaves its colour.'],
      tries: [['8/3p2p1/1p6/4P3/3B2p1/8/8/8', 'bishop', 'take', 'd4b6'], ['8/2p3p1/3p1p2/8/5B2/8/3p4/8', 'bishop', 'free', 'f4d2'], ['8/8/4p3/8/8/1p6/8/5B2', 'bishop', 'two', 'f1c4']],
      play: 'The pawn race, with rooks and bishops.',
      stuck: 'It changes colour? Ask which colour it started on.', can: ['Moves a bishop on their own', 'Says why it can’t reach a square', 'Attacks two things at once'] },
    { t: 'The queen', set: `r1bq1b1r/${PP}/R1BQ1B1R`,
      show: ['She moves like a rook and a bishop in one.', 'She’s worth the most, so look who could take her first.'],
      tries: [['8/3p4/8/1p1P2p1/8/3Q4/8/8', 'queen', 'take', 'd3b5'], ['8/4p3/3p4/8/3Q2p1/8/8/8', 'queen', 'free', 'd4g4'], ['8/7p/8/p7/8/8/8/3Q4', 'queen', 'two', 'd1h5']],
      play: 'The pawn race, with everything but knights and kings.',
      stuck: 'They lose her early? Give her back, once. Ask who could take her.', can: ['Moves the queen on their own', 'Keeps her safe for ten moves', 'Takes only when it’s worth it'] },
    { t: 'Knights', set: `rnbq1bnr/${PP}/RNBQ1BNR`,
      show: ['Two squares in a line, then one to the side.', 'It’s the only piece that jumps.'],
      tries: [['8/8/3p4/3p1p2/2pN4/8/8/8', 'knight', 'take', 'd4f5'], ['8/3p4/2p5/5p2/3N4/8/8/8', 'knight', 'free', 'd4f5'], ['8/2p1p3/8/8/8/2N5/8/8', 'knight', 'two', 'c3d5']],
      play: 'The pawn race, with everything but kings.',
      stuck: 'They lose count? Say it together: <q>One, two, and turn.</q>', can: ['Moves a knight on their own', 'Jumps over pieces', 'Attacks two things at once'] },
    { t: 'The king', set: `rnbqkbnr/${PP}/RNBQKBNR`,
      show: ['The king goes one step, any way.', 'If something could take him, that’s check. Move him, block it, or take what’s attacking.'],
      tries: [['4k3/8/8/1B6/8/8/3R1N2/4K3', 'Black', 'who', 'b5'], ['4k3/8/8/4r3/8/6B1/8/4K3', 'White', 'rescue', 'g3e5'], ['4k3/8/8/8/8/8/6P1/r6K', 'White', 'out', 'h1h2']],
      play: 'The pawn race, with every piece. Now there are two ways to win: get a pawn across, or take the king.',
      stuck: 'They miss a check? Say: <q>Have another look.</q> One always wins? They start without a queen.', can: ['Moves the king one step', 'Says check', 'Knows three ways out'] },
    { t: 'Checkmate', set: '4k3/8/8/8/8/8/8/R2QK2R',
      show: ['Check, with no way out, is checkmate. Nobody takes the king any more.', 'Not in check, but can’t move? That’s a draw. A pawn that gets across becomes a queen.'],
      tries: [['6k1/5ppp/8/8/8/8/8/K3R3', 'White', 'mate', 'e1e8'], ['7k/8/5K2/8/8/6Q1/8/8', 'White', 'mate', 'g3g7'], ['7k/R7/8/8/8/8/1R6/K7', 'White', 'mate', 'b2b8']],
      play: 'A queen and two rooks against a king. Checkmate him, then swap sides. Who needs fewer moves?',
      stuck: 'They chase him round? Show them two rooks, taking a row each.', can: ['Finds checkmate in one', 'Checkmates with queen and rooks', 'Knows when it’s a draw'] },
    { t: 'A whole game', set: `rnbqkbnr/${PP}/RNBQKBNR`,
      show: ['Castling: the king goes two squares towards a rook, and the rook hops over him.', 'Only if neither has moved, nothing’s between them, and he isn’t in check, crossing one or landing in one.'],
      tries: [['4k3/8/8/8/8/8/5PPP/4K2R', 'White', 'castle', 'yes'], ['4k3/4r3/8/8/8/8/5PPP/4K2R', 'White', 'castle', 'no: he’s in check'], ['4k3/8/8/2b5/8/8/6PP/4K2R', 'White', 'castle', 'no: the bishop sees g1']],
      play: 'Chess, with all the rules. Not over at 7:15? Count: pawn 1, knight 3, bishop 3, rook 5, queen 9. Most points wins.',
      stuck: 'They’re stuck for a move? Ask what the other side wants to do.', can: ['Castles', 'Plays a whole game', 'Shakes hands, win or lose'] },
    { t: 'They teach', set: `8/${PP}/8`, first: 'Whichever game they like best.',
      show: ['Tonight they’re the teacher. Their grown-up sits opposite.', 'They set out the pawns and teach the pawn race. You say nothing.'],
      tries: [], play: 'Chess, against somebody they’ve never played. The host finds them.',
      stuck: 'They miss a rule out? Let the grown-up ask.', can: ['Taught somebody else', 'Played someone new', 'Wants to come again'] }
  ];
  const ASK = { take: (p) => p === 'pawn' ? 'Which pawn can take?' : `What can the ${p} take?`, win: () => 'One move wins. Which?', lost: () => 'One move loses a pawn. Which?',
    free: (p) => `The ${p} can take two things. Which one’s safe?`, two: (p) => `Where does the ${p} attack both pawns?`, who: () => 'Black’s in check. What from?',
    rescue: () => 'Check! What can take the rook?', out: () => 'Check! There’s one way out. Where?', mate: () => 'One move is checkmate. Which?', castle: () => 'Can White castle?' };
  const say = (k, a) => k === 'castle' ? a[0].toUpperCase() + a.slice(1) : k === 'who' ? a : /take|free|rescue/.test(k) ? `${a.slice(0, 2)} takes ${a.slice(2)}` : `${a.slice(0, 2)} to ${a.slice(2)}`;

  /* Our own plain piece shapes, 40 by 40. */
  const BASE = '<path d="M9 32h22v4H9z"/>';
  const PIECE = {
    p: '<path d="M14 32c2-5 4-8 4-13h4c0 5 2 8 4 13z"/><circle cx="20" cy="15" r="5.5"/>' + BASE,
    r: '<path d="M10 8h5v4h3V8h4v4h3V8h5v9l-3 3v8l3 4H10l3-4v-8l-3-3z"/>' + BASE,
    b: '<path d="M14 32l2-6c-6-6-2-13 4-18 6 5 10 12 4 18l2 6z"/><circle cx="20" cy="6.5" r="2.5"/><path class="cut" d="M20 14v8M16.5 17.5h7"/>' + BASE,
    n: '<path d="M12 32c0-8 7-9 7-14l-7 4-4-4 6-8 2-5 4 3c9 1 12 11 9 24z"/><circle class="cut" cx="17" cy="12.5" r=".8"/>' + BASE,
    q: '<path d="M12 28L7 11l8 8 5-13 5 13 8-8-5 17 2 4H10z"/><circle cx="7" cy="10" r="2"/><circle cx="20" cy="6" r="2.2"/><circle cx="33" cy="10" r="2"/>' + BASE,
    k: '<path d="M18.3 3h3.4v3.5H25v3.3h-3.3V14h-3.4V9.800H15V6.5h3.3z"/><path d="M13 32l-3-12c2-7 9-7 10-3 1-4 8-4 10 3l-3 12z"/>' + BASE
  };
  const board = (fen, label) => {
    let s = '', r = 0, f = 0;
    for (let i = 0; i < 64; i++) if ((i + (i >> 3)) % 2) s += `<path class="dk" d="M${(i % 8) * 40} ${(i >> 3) * 40}h40v40h-40z"/>`;
    for (const c of fen) {
      if (c === '/') { r++; f = 0; } else if (c > '0' && c < '9') f += +c;
      else { s += `<g class="${c < 'a' ? 'w' : 'k'}" transform="translate(${f * 40} ${r * 40})">${PIECE[c.toLowerCase()]}</g>`; f++; }
    }
    for (let i = 0; i < 8; i++) s += `<text x="${i * 40 + 20}" y="342">${'abcdefgh'[i]}</text><text x="-12" y="${i * 40 + 27}">${8 - i}</text>`;
    return `<svg class="board" viewBox="-24 -3 347 352" role="img" aria-label="${label}">${s}<path class="edge" d="M0 0h320v320H0z"/></svg>`;
  };
  const row = (time, what, html) => `<div class="step"><p class="time"><b>${time}</b>${what}</p><div>${html}</div></div>`;
  const card = (c, i) => `<section class="sheet card" aria-labelledby="c${i + 1}"><header><b class="n">${i + 1}</b><h2 id="c${i + 1}">${c.t}</h2></header>
    ${row('6:00', 'Warm up', `<p>${c.first || 'Last time’s game, once more. They set it out.'}</p>`)}
    ${row('6:15', 'Show', `<div class="show"><div>${c.show.map((x) => `<p class="big">${x}</p>`).join('')}</div><figure>${board(c.set, 'How to set out tonight’s game')}<figcaption>Tonight’s game</figcaption></figure></div>`)}
    ${c.tries.length ? row('6:25', 'Set these up', `<div class="tries">${c.tries.map(([f, p, k, a], j) => `<figure>${board(f, 'Puzzle ' + (j + 1))}<figcaption>${ASK[k](p)} <span>${say(k, a)}</span></figcaption></figure>`).join('')}</div>`) : ''}
    ${row('6:40', 'Play', `<p class="big">${c.play}</p><p class="help">${c.stuck}</p>`)}
    ${row('7:15', 'They can', `<ul class="can">${c.can.map((x) => `<li>${x}</li>`).join('')}</ul><p>${i === 8 ? 'All ticked? They play chess.' : `All ticked? Card ${i + 2} next time. If not, this one again.`}</p>`)}
    </section>`;
  const start = `<section class="sheet start" aria-labelledby="s"><h2 id="s">Before you start</h2>
    <p class="big">If you can play a whole game of chess, you can do this.</p><ul class="rules">
    <li><b>Two of you, two of them, one table.</b> At 6:40 they play each other.</li><li><b>They move the pieces.</b> You keep your hands off.</li><li><b>Show it once.</b> Then let them try.</li>
    <li><b>Never say it’s easy.</b> If it isn’t for them, they’ll stop asking.</li><li><b>Ask before you tell.</b> <q>What could take that?</q> beats <q>Don’t go there.</q></li><li><b>Stay at the table.</b> Their grown-up stays in the room, and the host can always see you.</li>
    <li><b>First names only.</b> No numbers, no social media.</li><li><b>Worried about something?</b> Tell the host tonight, however small.</li></ul></section>`;
  const log = `<section class="sheet log" aria-labelledby="l"><h2 id="l">What you did</h2><p>One line an evening. The host signs it before you go.</p>
    <table><thead><tr><th>Date</th><th>Hours</th><th>Card</th><th class="wide">One thing they can do now</th><th>Host</th></tr></thead><tbody>${'<tr><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(12)}</tbody></table>
    <p class="sum"><b>Hours in all</b><i></i></p><p>Host: write the report from this page, tonight if it’s their last evening. Only what you saw.</p></section>`;
  document.getElementById('pack').innerHTML = start + CARDS.map(card).join('') + log;
  document.getElementById('print').addEventListener('click', () => window.print());
  window.TEACH = { CARDS };
}());
