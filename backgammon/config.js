/* Settings for this MK service. This is the only file to edit for dates, prices and sign-ups. */
window.MK = {

  name: 'MK Backgammon',

  /* The first line of the message when someone asks for another night. */
  ask: 'I’d like a backgammon night nearer me.',
  askLive: 'I’d like a backgammon night nearer me.',

  /* 1. SESSIONS
     While this is empty, the site says the first sessions are being planned and shows the sign-up form.
     Add one (remove the // marks and change the details) and the site switches to a live list of dates.

     rule: every week        { type: 'weekly', weekday: 6, from: '2027-01-09' }      0 = Sunday ... 6 = Saturday
           nth of the month  { type: 'nthWeekday', n: 1, weekday: 3 }                first Wednesday
           last of the month { type: 'lastWeekday', weekday: 5 }                     last Friday
           set dates         { type: 'dates', dates: ['2027-01-09', '2027-01-16'] }
     book: a Stripe payment link. Leave it out and "Join" opens the sign-up form instead. */
  show: 4,   // how many dates the page lists
  sessions: {
    // Backgammon tables inside MK Chess's adults' evening, which has no host, so nobody has to staff it.
    // dropIn: true shows no Join button. When dates change, change thursdays.ics as well.
    thursday: {
      title: 'Backgammon and chess', place: 'Lion & Sun Tavern', address: '17 Twizel Close, Stonebridge, MK13 0DX',
      start: '18:00', end: '20:00', rule: { type: 'weekly', weekday: 4, from: '2027-01-07' }, dropIn: true
    }
  },

  /* One-off cancellations: 'date|session': 'reason shown to visitors' */
  cancelled: {
    // '2027-02-20|saturday': 'Half term'
  },

  /* 2. PRICES. Leave blank to hide. Example: session: '£5' */
  prices: { session: '' },

  /* 3. SIGN-UPS
     'formsubmit' = the form sends straight from the page to the address below, through FormSubmit (formsubmit.co).
     Or paste another form service address and it posts there.
     Blank = the form writes an email for the person to send themselves. */
  signupUrl: 'formsubmit',

  /* Contact address, scrambled the same way as on mkchess.co.uk and mkmath.co.uk so spam bots can't read it. */
  mail: '6456505557545457240611070f0d0a030c05094a05074a110f'
};
