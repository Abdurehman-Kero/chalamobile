// Whether the database is ready to serve requests. `npm start` assumes it already is;
// boot.js holds requests back until it has prepared it.
let ready = true;
let release = () => {};
let opened = Promise.resolve();

function hold() {
  ready = false;
  opened = new Promise((resolve) => { release = resolve; });
}

function open() {
  ready = true;
  release();
}

// Waits up to `ms` for the database, then says whether it is ready.
async function waitUntilReady(ms) {
  if (ready) return true;
  let timer;
  await Promise.race([opened, new Promise((resolve) => { timer = setTimeout(resolve, ms); })]);
  clearTimeout(timer);
  return ready;
}

module.exports = { hold, open, waitUntilReady };
