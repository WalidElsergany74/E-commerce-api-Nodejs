import dotenv from 'dotenv';
import dbConnection from './config/database';
import app from './app';

dotenv.config({ path: '.env' });

// Connect to database
dbConnection();

if (process.env.NODE_ENV === 'development') {
  console.log(`Mode: ${process.env.NODE_ENV}`);
}

// Start server
const PORT = Number(process.env.PORT) || 8000;

const server = app.listen(PORT, () => {
  console.log(`Your app listening on port ${PORT}`);
});

// Handle rejection errors outside express
process.on('unhandledRejection', (err: unknown) => {
  const error = err instanceof Error ? err : new Error(String(err));
  console.error(`unhandledRejection: ${error.name}, ${error.message}`);
  server.close(() => {
    console.log('Shutting down...');
    process.exit(1);
  });
});
