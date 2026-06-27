import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDB } from './config/db';
import authRoutes from './routes/authRoutes';
import customerRoutes from './routes/customerRoutes';
import paymentRoutes from './routes/paymentRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import reportRoutes from './routes/reportRoutes';
import reminderRoutes from './routes/reminderRoutes';
import settingRoutes from './routes/settingRoutes';
import dataManagementRoutes from './routes/dataManagementRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// -----------------------------------------------------------------------------
// CORS (cross-origin requests from the Vercel-hosted frontend to this
// Render-hosted backend).
//
// FRONTEND_URL is an optional, comma-separated allow-list of origins, e.g.:
//   FRONTEND_URL=https://vasool.vercel.app,http://localhost:5173
//
// If FRONTEND_URL is not set, every origin is allowed (origin: true) - this
// preserves the exact original behaviour of `app.use(cors())` so nothing
// breaks if the variable hasn't been configured on Render yet. Setting it
// lets you lock CORS down to only your real frontend domain(s).
//
// methods/allowedHeaders are listed explicitly (rather than left to cors()'s
// defaults) so preflight (OPTIONS) requests are always answered correctly
// for every verb and header this app actually uses (in particular the
// "Authorization" header used for JWT auth, and "Content-Type" for JSON
// bodies).
// -----------------------------------------------------------------------------
const frontendUrlEnv = process.env.FRONTEND_URL?.trim();
const allowedOrigins = frontendUrlEnv
  ? frontendUrlEnv.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

const corsOptions: cors.CorsOptions = {
  origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Middleware
app.use(cors(corsOptions));
// Explicitly answer every OPTIONS preflight request across all routes, in
// addition to the cors() middleware above (which already does this when
// mounted first, as it is here) - this guarantees preflight requests never
// fall through to the 404 handler or an unauthenticated route.
app.options('*', cors(corsOptions));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/data-management', dataManagementRoutes);

// Simple health check - useful for confirming the Render deployment and
// CORS/connectivity are working independently of login/DB state.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Catch-all route
app.use((req, res) => {
  res.status(404).json({ message: 'API Route Not Found' });
});

// Initialise DB and Start Server
async function startServer() {
  try {
    console.log('Connecting to MySQL database...');
    await initDB();

    app.listen(PORT, () => {
      console.log(`Backend server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server due to database error:', error);
    process.exit(1);
  }
}

startServer();
