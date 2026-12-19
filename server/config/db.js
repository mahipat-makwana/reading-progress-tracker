const dns = require('dns');
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  mongoose.set('strictQuery', true);

  const options = {
    serverSelectionTimeoutMS: 10000,
  };

  if (process.env.MONGO_DB_NAME) {
    options.dbName = process.env.MONGO_DB_NAME;
  }

  let conn;
  try {
    conn = await mongoose.connect(uri, options);
  } catch (err) {
    const isSrvDnsError =
      uri.startsWith('mongodb+srv://') &&
      /querySrv\s+(ETIMEOUT|ECONNREFUSED|ESERVFAIL)/i.test(err.message);

    if (!isSrvDnsError) {
      throw err;
    }

    const fallbackDns = process.env.DNS_SERVERS
      ? process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean)
      : ['8.8.8.8', '1.1.1.1'];

    console.warn(
      `SRV DNS lookup failed (${err.code || 'ETIMEOUT'}). Retrying with DNS servers: ${fallbackDns.join(', ')}`
    );
    dns.setServers(fallbackDns);
    conn = await mongoose.connect(uri, options);
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
}

module.exports = connectDB;
