# Tests

Not published (the name starts with an underscore). They answer FormSubmit inside the test browser, so nothing is really sent.
From the top of the repo:

    python3 -I -m http.server 8765 --directory . &
    export NO_PROXY=127.0.0.1,localhost NODE_PATH=/opt/npm-tools/node_modules
    node _tests/pages.js    # every page at 320, 390 and 1280px: script errors, sideways scrolling, dead links
    node _tests/forms.js    # MK Beta's two forms: sending, mistakes, a failed post, feedback about one service
    node _tests/ride.js     # MK Ride: 4,000 made-up weeks checked for fairness, then two families from the first tap to the changed plan sent back
    node _tests/evening.js  # MK Chess host page: the right evenings, and the printed sheets on one page each
    node _tests/duo.js      # MK Duo (in _ready/): invite, book, print from the booking's link, then play the printed missions; 240 more solved

Each prints "clean", or lists what is wrong. Pictures go to /tmp/mkbeta-shots. When a service is added here,
add it to pages.js and write a test that uses it from start to finish. MK Math's tests are in its own repo.
