import dns from 'dns';
import mongoose from 'mongoose';

// Fix DNS SRV resolution with local ISPs when connecting to MongoDB Atlas
dns.setServers(['8.8.8.8', '8.8.4.4']);

const dbConnection = async (): Promise<void> => {
  const dbUrl = process.env.DB_URL;
  if (!dbUrl) {
    console.error('Database Error: DB_URL is not defined in .env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(dbUrl);
    console.log(`Database Connected: ${conn.connection.host}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Database Error: ${message}`);
    process.exit(1);
  }
};

export default dbConnection;
