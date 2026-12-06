# Random crash timing

PR timing values: blue screens wait `600000 + random * 1800000` ms (10 minutes inclusive to 40 minutes exclusive). Error boxes wait `300000 + random * 1200000` ms (5 minutes inclusive to 25 minutes exclusive). Each draw is uniform. `windoes/simulator.config.js` keeps each timing setting beside its message list.

Both timers start after boot. Dismissing either a blue screen or an error box starts a fresh interval for both timers, so one timer cannot interrupt the other kind's quiet time. A timer that expires while another message is open waits another sampled interval. The blue screen timer does not cover an open error box.

Each list has its own message picker. It samples uniformly from all entries except the previous entry, without retries. The lists contain eight blue screens and twelve error boxes. Blue screens use VxD exceptions, protection errors and disk-write failures; application page faults belong to error boxes. The volume message points to Control Panel's Add New Hardware, not the XP category.

`tests/node/crash-timing.test.js` runs the scheduler with a virtual clock and fixed random draws at 0, 0.25, 0.5 and 0.999999. It checks the instant before and at each deadline after boot and dismissal, including dismissal after a long-open message. Constant random draws also check twenty successive messages per list. The test isolates the other timer to measure the full range of each one.

Checks: `node --test tests/node/crash-timing.test.js`; `node tests/test-bsod.js`; `npm run test:all`. Browser smoke must also exercise both timer callbacks, real dialog dismissal, message changes and the volume button at 800×600. Fonts, font build and blue-screen layout remain outside this change.
