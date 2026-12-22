/* Settings for MK Beta, the front page. Each service has its own config.js in its folder. */
window.MK = {

  name: 'MK Beta',

  /* The first line of the email a person sends when they join. */
  ask: 'I’d like to join MK Beta.',

  /* JOINS AND FEEDBACK
     'formsubmit' = both forms send straight from the page to the address below, through FormSubmit (formsubmit.co).
     Or paste another form service address and they post there, as JSON: service, kind ("join" or "feedback"), email, message.
     Blank = each form writes an email for the person to send themselves. */
  signupUrl: 'formsubmit',

  /* Contact address, scrambled the same way as on mkchess.co.uk and mkmath.co.uk so spam bots can't read it. */
  mail: '6456505557545457240611070f0d0a030c05094a05074a110f'
};
