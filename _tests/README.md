# Tests

Not published (the name starts with an underscore). They answer FormSubmit inside the test browser, so nothing is really sent.
From the top of the repo:

    python3 -I -m http.server 8765 --directory . &
    export NO_PROXY=127.0.0.1,localhost NODE_PATH=/opt/npm-tools/node_modules
    node _tests/rules.js    # backgammon rules, and 300 whole games
    node _tests/pages.js    # every page at 320, 390 and 1280px: script errors, sideways scrolling, dead links
    node _tests/run.js      # every service used from start to finish on a phone

Each prints "clean" or "ok", or lists what is wrong. Pictures go to /tmp/mkbeta-shots. When a service is added, add it to
pages.js and use it from start to finish in run.js.
