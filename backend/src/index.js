import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { config } from './config/index.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import clubRoutes from './routes/club.js';
import createFriendRouter from './routes/friend.js';
import { setupSocketIO } from './config/socket.js';
import { runMigrations } from './utils/migrate.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 2e6, // 2MB max payload size for WebSocket
  pingTimeout: 60000,      // 60 seconds
  pingInterval: 25000      // 25 seconds
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support base64 images

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'univibe-backend'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/clubs', clubRoutes);
app.use('/api/friends', createFriendRouter(io));

// Setup Socket.IO
setupSocketIO(io);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = config.port;

// Run database migrations before starting server
runMigrations()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════╗
║                                           ║
║   UniVibe Backend Server                  ║
║                                           ║
║   🚀 Server running on port ${PORT}         ║
║   📝 Environment: ${config.nodeEnv}            ║
║   🔌 WebSocket: Ready                     ║
║                                           ║
╚═══════════════════════════════════════════╝
      `);
    });
  })
  .catch((error) => {
    console.error('Failed to start server due to migration error:', error);
    process.exit(1);
  });

export { app, httpServer, io };
