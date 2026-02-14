import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

import ticketRoutes from './routes/tickets';
import partnerRoutes from './routes/partners';
import dashboardRoutes from './routes/dashboard';
import approvedRoutes from './routes/approved';
import userRoutes from './routes/users';
import imageRoutes from './routes/images';
import uploadRoutes from './routes/upload';
import { UserRole } from '../shared/types';
import './types'; // To load global Express namespace extension

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Attach current user info from headers to every request
app.use((req: Request, res: Response, next: NextFunction) => {
  req.userId = (req.headers['x-user-id'] as string) || 'u1';
  req.userRole = (req.headers['x-user-role'] as UserRole) || 'operator';
  next();
});

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/tickets', ticketRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/approved', approvedRoutes);
app.use('/api/users', userRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/upload', uploadRoutes);

// ─── Serve Vue frontend (production build) ───────────────────────────────────
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Recolour Ticket Server running at http://localhost:${PORT}`);
});

export default app;
