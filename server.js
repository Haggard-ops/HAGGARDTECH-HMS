// EHOS Express Backend Server
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend assets from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Mount API router
app.use('/api', apiRouter);

// Start server
app.listen(PORT, () => {
  console.log(`\n================================================================`);
  console.log(` HaggardTech SmartCare EHOS REST Server is active!`);
  console.log(` Open your web browser and navigate to:`);
  console.log(` http://localhost:${PORT}/`);
  console.log(`================================================================\n`);
});
