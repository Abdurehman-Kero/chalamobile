// Production start: start the server and bring the database up to date, all in one process.
// The server listens first and holds requests until the database is ready, so a database
// problem is answered with a clear error instead of leaving phones waiting for nothing.
//
// A free host puts the server to sleep when idle and runs the start command again on every
// wake-up. Doing the setup here, instead of starting several separate commands, makes each
// wake-up several seconds faster. The seeds only ever fill empty tables (see db/seedGuard.js),
// so running them on every start is safe.
require('dotenv').config();
require('./env');
const knexLib = require('knex');
const config = require('../knexfile');
const { explainDbError } = require('./db/explain');

const env = process.env.NODE_ENV || 'development';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function prepareDatabase() {
  // The database may be waking up or briefly down, so keep trying, less often as time passes.
  for (let attempt = 1; ; attempt++) {
    const db = knexLib(config[env]);
    try {
      const [, applied] = await db.migrate.latest();
      if (applied.length) console.log(`[boot] applied ${applied.length} migration(s)`);
      await db.seed.run();
      return;
    } catch (err) {
      console.error(`[boot] database setup failed (try ${attempt}): ${explainDbError(err)}`);
      await wait(Math.min(attempt * 5000, 30000));
    } finally {
      await db.destroy();
    }
  }
}

const dbState = require('./db/state');
dbState.hold();
require('./index');
prepareDatabase().then(dbState.open);
