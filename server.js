/**
 * server.js — Application entry point.
 *
 * Wiring order matters in Express:
 *   1. Global middleware (CORS, JSON body parsing)
 *   2. Feature routers, each mounted under an /api/* prefix
 *   3. 404 handler, then the global error handler — these MUST come last.
 *
 * Run with `npm start` (nodemon) or `node server.js`.
 */
import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './src/routes/auth.routes.js';
import studentRoutes from './src/routes/student.routes.js';
import clientRoutes from './src/routes/client.routes.js';
import provisionRoutes from './src/routes/provision.routes.js';
import { notFound, errorHandler } from './src/middleware/errorHandler.js';

const app = express();
const port = process.env.PORT || 3000;

// Only allow the frontend dev server to call this API from the browser.
app.use(cors({ origin: 'http://localhost:3001' }));
// Parse incoming JSON request bodies into req.body.
app.use(express.json());

// Feature routers. The prefix here is prepended to every path inside the router,
// e.g. POST /api/auth/login  ->  auth.routes.js "/login".
app.use('/api/auth', authRoutes);          // register + login (public)
app.use('/api/students', studentRoutes);   // student CRUD (any logged-in user)
app.use('/api/clients', clientRoutes);     // client creation (admin only)
app.use('/api/admin', provisionRoutes);    // admin provisioning of clients + users

// Fallbacks — order is important: unmatched routes fall through to notFound,
// and any error thrown/forwarded above ends up in errorHandler.
app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
