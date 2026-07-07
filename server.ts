import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB, getIsConnected } from './server/config/db';
import authRouter from './server/routes/auth.routes';
import taskRouter from './server/routes/task.routes';
import sessionRouter from './server/routes/session.routes';
import analyticsRouter from './server/routes/analytics.routes';
import notificationRouter from './server/routes/notification.routes';
import preferenceRouter from './server/routes/preference.routes';
import { errorHandler } from './server/middlewares/error.middleware';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Connect to MongoDB
  await connectDB();

  // Security Middleware
  // Configure helmet with permissive content security policies to ensure Vite/React and other assets function flawlessly inside the iframe!
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'", 'https:', 'http:', 'ws:', 'wss:', 'data:', 'blob:'],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https:', 'http:'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https:', 'http:', 'fonts.googleapis.com'],
          fontSrc: ["'self'", 'https:', 'http:', 'fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
          connectSrc: ["'self'", 'https:', 'http:', 'ws:', 'wss:'],
          frameAncestors: ["'self'", 'https:', 'http:'], // Allow loading in preview iframes
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Enable CORS
  app.use(
    cors({
      origin: '*', // Allow connections from client domains or iframe origin
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Status & Connection Details
  app.get('/api/status', (req, res) => {
    res.json({
      success: true,
      service: 'Energy Sync Auth Core',
      database: getIsConnected() ? 'MongoDB Cloud Active' : 'Dev Mode (Stateful Fallback Active)',
      timestamp: new Date().toISOString(),
    });
  });

  // Mount Authentication Router
  app.use('/api/auth', authRouter);
  app.use('/api/tasks', taskRouter);
  app.use('/api/sessions', sessionRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/preferences', preferenceRouter);

  // Centralized Error Handling Middleware (must be registered AFTER all routes)
  app.use(errorHandler);

  // Integrate Vite Asset Bundler for SPA Fallbacks
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Use Vite's connect instance as middleware
    app.use(vite.middlewares);
    console.log('⚡ Vite Development server loaded as Express middleware');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Serve static files from compiled React dist folder
    app.use(express.static(distPath));
    // Serve index.html for any SPA router request
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('⚡ Production build folder loaded to serve compiled assets');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Senior Node.js Server listening on port ${PORT}`);
    console.log(`🔗 Local server running: http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('CRITICAL: Server crash during initialization:', error);
});
