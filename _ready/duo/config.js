/* Settings for MK Duo: its evenings and price. The page, the host's print page and the invite all read them from here.
   MK Duo sits inside MK Chess's three hosted evenings (mkchess.co.uk, read 24 December 2026). */
window.MK = {
  name: 'MK Duo',

  /* from: the first evening it can be booked. Set it when Galen says yes. */
  sessions: {
    wednesday: { place: 'South Central Institute of Technology', near: 'Bletchley', start: '18:00', end: '19:15', rule: { type: 'nthWeekday', n: 1, weekday: 3, from: '2027-02-01' } },
    thursday: { place: 'National Badminton Centre', near: 'Loughton Lodge', start: '18:00', end: '19:15', rule: { type: 'nthWeekday', n: 2, weekday: 4, from: '2027-02-01' } },
    friday: { place: 'Unity Place', near: 'Central MK', start: '18:00', end: '19:15', rule: { type: 'lastWeekday', weekday: 5, from: '2027-02-01' } }
  },

  /* Evenings MK Chess's calendar shows as cancelled. */
  cancelled: { '2027-03-26|friday': 'Good Friday' },

  prices: { pair: '£10' },

  signupUrl: 'formsubmit',
  mail: '6456505557545457240611070f0d0a030c05094a05074a110f'
};
