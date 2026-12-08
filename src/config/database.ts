import dns from 'dns';
import mongoose from 'mongoose';

// Fix DNS SRV resolution with local ISPs when connecting to MongoDB Atlas locally
if (!process.env.VERCEL) {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

let connectionPromise: Promise<typeof mongoose> | null = null;

mongoose.connection.on('disconnected', () => {
  connectionPromise = null;
});

const dbConnection = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const dbUrl = process.env.DB_URL;
  if (!dbUrl) {
    throw new Error('Database Error: DB_URL is not defined in environment');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(dbUrl)
      .then((conn) => {
        console.log(`Database Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
};

export default dbConnection;
