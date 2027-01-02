# Tests

Not published (the name starts with an underscore). They answer FormSubmit inside the test browser, so nothing is really sent.
From the top of the repo:

    python3 -I -m http.server 8765 --directory . &
    export NO_PROXY=127.0.0.1,localhost NODE_PATH=/opt/npm-tools/node_modules
    node _tests/pages.js    # every page at 320, 390 and 1280px: script errors, sideways scrolling, dead links
    node _tests/forms.js    # MK Beta's two forms: sending, mistakes, a failed post, feedback about one service
    node _tests/ride.js     # MK Ride: 4,000 made-up weeks and 2,000 clubs checked for fairness, then two families from the first tap to the changed plan sent back, by car, on foot and for a club
    node _tests/evening.js  # MK Chess host page: the right evenings, and the printed sheets on one page each
    node _tests/club.js     # a school chess club: the message to the school, then a parent from its link to sent, and every date rule
    node _tests/date.js     # MK Date: a friend from the link to asking them to sent, passing it on, and the day it closes
    node _tests/dinner.js   # MK Food: whoever cooks writes one message, then someone opens its link and orders. Reads today's mkfood.co.uk, so it also says when that site has changed shape
    node _tests/maths.js    # MK Math: every answer worked out again, every sum in the worked lines, the printed folder, and booking an evening from start to finish
    node _tests/music.js    # MK Music: the next date of every group on awkward days, what suits what you play, asking a friend, and what shows once the page is old

Each prints "clean", or lists what is wrong. Pictures go to /tmp/mkbeta-shots. When a service is added here,
add it to pages.js and write a test that uses it from start to finish.
