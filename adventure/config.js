/* Settings for this MK service. This is the only file to edit for dates, prices and sign-ups. */
window.MK = {

  name: 'MK Adventure',

  /* The first line of the email a parent sends when they put their name down. */
  ask: 'I’d like to join a group day with my child.',
  askLive: 'I’d like to join a group day with my child.',

  /* 1. SESSIONS: group days only. The challenges themselves are in challenges.js and need no dates.
     While this is empty, the site says the first sessions are being planned and shows the sign-up form.
     Add one (remove the // marks and change the details) and the site switches to a live list of dates.

     rule: every week        { type: 'weekly', weekday: 6, from: '2027-01-09' }      0 = Sunday ... 6 = Saturday
           nth of the month  { type: 'nthWeekday', n: 1, weekday: 3 }                first Wednesday
           last of the month { type: 'lastWeekday', weekday: 5 }                     last Friday
           set dates         { type: 'dates', dates: ['2027-01-09', '2027-01-16'] }
     book: a Stripe payment link. Leave it out and "Join" opens the sign-up form instead. */
  sessions: {
    // saturday: {
    //   title: 'Session name', place: 'Venue name', address: 'Street, Milton Keynes MK1 1AA',
    //   start: '10:00', end: '12:00', rule: { type: 'weekly', weekday: 6, from: '2027-01-09' },
    //   book: 'https://buy.stripe.com/...'
    // }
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
