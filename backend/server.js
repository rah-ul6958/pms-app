import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import goalsRoutes from './routes/goals.js';
import feedbackRoutes from './routes/feedback.js';
import { authenticateToken } from './middleware/auth.js';
import { initializeWebSocket } from './services/websocket.js';

// Load environment variables first
dotenv.config();

// Verify critical environment variables
if (!process.env.JWT_SECRET) {
    console.error('❌ CRITICAL: JWT_SECRET is not defined in .env file');
    process.exit(1);
}

console.log('✅ Environment variables loaded');
console.log('   - JWT_SECRET: configured');
console.log('   - NODE_ENV:', process.env.NODE_ENV || 'development');
console.log('   - PORT:', process.env.PORT || 5002);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5002;

// Middleware
app.use(express.json());
app.use(cors({
    origin: (origin, callback) => {
        const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000'];
        if (!origin || allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/goals', authenticateToken, goalsRoutes);
app.use('/api/feedback', authenticateToken, feedbackRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'PMS Backend is running', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, _next) => {
    console.error('Error:', err);
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(statusCode).json({ error: message });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Initialize WebSocket
initializeWebSocket(httpServer);

httpServer.listen(PORT, () => {
    console.log(`\n🚀 PMS Backend Server running on port ${PORT}`);
    console.log(`🌐 WebSocket server running on ws://localhost:${PORT}`);
    console.log(`📧 Email service configured for ${process.env.SMTP_USER}`);
    console.log(`🔐 JWT Secret configured: ${process.env.JWT_SECRET ? '✓' : '✗'}`);
    console.log(`🌐 CORS enabled for: ${process.env.CLIENT_URL || 'http://localhost:5173'}\n`);
});
