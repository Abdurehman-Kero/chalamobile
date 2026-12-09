require('dotenv').config();

// Render's public ("External") database address only accepts encrypted connections, so
// turn encryption on for it. A local database and Render's internal address need none.
function connection() {
  if (!process.env.DATABASE_URL) return process.env.DATABASE_URL;
  // "localhost" can mean the IPv6 address ::1, which some hosts' PostgreSQL refuses
  // ("no pg_hba.conf entry"), so use the IPv4 address of this machine.
  const url = process.env.DATABASE_URL.replace(/@localhost(?=[:/?]|$)/i, '@127.0.0.1');
  // Give up on an unreachable database instead of waiting on it forever.
  const settings = { connectionString: url, connectionTimeoutMillis: 10000 };
  if (/\.render\.com(?::|\/|$)/i.test(url)) settings.ssl = { rejectUnauthorized: false };
  return settings;
}

module.exports = {
  development: {
    client: 'pg',
    connection: connection(),
    migrations: { directory: './migrations' },
    seeds:      { directory: './seeds' },
  },
  production: {
    client: 'pg',
    connection: connection(),
    migrations: { directory: './migrations' },
    seeds:      { directory: './seeds' },
  },
};
