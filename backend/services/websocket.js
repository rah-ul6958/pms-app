import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import database from '../services/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Store active connections
const clients = new Map();
const userSessions = new Map();

/**
 * Initialize WebSocket server
 */
export function initializeWebSocket(server) {
    const wss = new WebSocketServer({ server });

    wss.on('connection', handleClientConnection);

    console.log('🔌 WebSocket server initialized');
    return wss;
}

/**
 * Handle new client connection
 */
function handleClientConnection(ws, req) {
    const token = new URLSearchParams(req.url.split('?')[1]).get('token');
    const userId = new URLSearchParams(req.url.split('?')[1]).get('userId');

    if (!token || !userId) {
        ws.close(1008, 'Missing token or userId');
        return;
    }

    // Verify token
    let user;
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        user = database.getUserById(decoded.id);
        if (!user) {
            ws.close(1008, 'User not found');
            return;
        }
    } catch (error) {
        console.error('Token verification failed:', error);
        ws.close(1008, 'Invalid token');
        return;
    }

    // Store connection
    const clientId = `${userId}-${Date.now()}`;
    clients.set(clientId, ws);

    // Track user sessions
    if (!userSessions.has(userId)) {
        userSessions.set(userId, new Set());
    }
    userSessions.get(userId).add(clientId);

    console.log(`✅ Client connected: ${user.email} (${clientId})`);

    // Send welcome message
    ws.send(JSON.stringify({
        type: 'connected',
        data: { userId, sessionId: clientId, timestamp: new Date().toISOString() },
    }));

    // Broadcast user online status
    broadcastUserStatus(userId, 'online');

    // Handle incoming messages
    ws.on('message', (data) => {
        try {
            handleMessage(clientId, userId, JSON.parse(data), ws);
        } catch (error) {
            console.error('Error handling message:', error);
            ws.send(JSON.stringify({
                type: 'error',
                data: { message: 'Failed to process message' },
            }));
        }
    });

    // Handle client disconnect
    ws.on('close', () => {
        clients.delete(clientId);
        const sessions = userSessions.get(userId);
        if (sessions) {
            sessions.delete(clientId);
            if (sessions.size === 0) {
                userSessions.delete(userId);
                broadcastUserStatus(userId, 'offline');
            }
        }
        console.log(`❌ Client disconnected: ${clientId}`);
    });

    // Handle errors
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
}

/**
 * Handle incoming WebSocket messages
 */
function handleMessage(clientId, userId, message, ws) {
    const { type, data } = message;

    console.log(`📨 Message from ${userId}: ${type}`);

    switch (type) {
        case 'goal:updated':
            broadcastToTeam(userId, 'goal:updated', data);
            break;

        case 'goal:created':
            broadcastToAll('goal:created', data);
            break;

        case 'goal:deleted':
            broadcastToAll('goal:deleted', data);
            break;

        case 'goal:approved':
            broadcastToAll('goal:approved', data);
            break;

        case 'goal:rejected':
            broadcastToAll('goal:rejected', data);
            break;

        case 'feedback:updated':
            broadcastToAll('feedback:updated', data);
            break;

        case 'feedback:submitted':
            broadcastToAll('feedback:submitted', data);
            break;

        case 'user:status-changed':
            broadcastUserStatus(userId, data.status);
            break;

        case 'data:sync-request':
            handleSyncRequest(ws, userId, data.dataType);
            break;

        case 'notification:send':
            broadcastNotification(data.userId, data.notification);
            break;

        case 'ping':
            ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
            break;

        default:
            console.warn(`Unknown message type: ${type}`);
    }
}

/**
 * Broadcast message to all connected clients
 */
function broadcastToAll(type, data, from = 'system') {
    const message = JSON.stringify({
        type,
        data,
        from,
        timestamp: new Date().toISOString(),
    });

    clients.forEach((client) => {
        if (client.readyState === 1) { // WebSocket.OPEN
            client.send(message);
        }
    });

    console.log(`📢 Broadcast: ${type} to ${clients.size} clients`);
}

/**
 * Broadcast to specific user's all sessions
 */
function broadcastToUser(userId, type, data, from = 'system') {
    const sessions = userSessions.get(userId);
    if (!sessions) return;

    const message = JSON.stringify({
        type,
        data,
        from,
        timestamp: new Date().toISOString(),
    });

    sessions.forEach((clientId) => {
        const client = clients.get(clientId);
        if (client && client.readyState === 1) {
            client.send(message);
        }
    });

    console.log(`📮 Sent to user ${userId}: ${type}`);
}

/**
 * Broadcast to user's team members
 */
function broadcastToTeam(userId, type, data) {
    const user = database.getUserById(userId);
    if (!user) return;

    // Broadcast to all managers and team
    const allUsers = database.getUsers();
    const teamUsers = allUsers.filter(
        (u) => u.manager === user.email || u.email === user.manager
    );

    teamUsers.forEach((teamUser) => {
        broadcastToUser(teamUser.id, type, data, userId);
    });

    console.log(`👥 Broadcast to team of ${user.email}: ${type}`);
}

/**
 * Broadcast user status change
 */
function broadcastUserStatus(userId, status) {
    broadcastToAll('user:status-changed', { userId, status });
    console.log(`🟢 User ${userId} status: ${status}`);
}

/**
 * Send notification to specific user
 */
function broadcastNotification(userId, notification) {
    broadcastToUser(userId, 'notification', notification);
}

/**
 * Handle data sync requests
 */
function handleSyncRequest(ws, userId, dataType) {
    try {
        let syncData = {};

        if (dataType === 'goals' || dataType === 'all') {
            syncData.goals = database.getGoalsByUserId(userId);
        }

        if (dataType === 'feedback' || dataType === 'all') {
            syncData.feedback = database.getFeedbackByUserId(userId);
        }

        ws.send(JSON.stringify({
            type: 'data:sync-response',
            data: syncData,
            timestamp: new Date().toISOString(),
        }));
    } catch (error) {
        console.error('Sync error:', error);
        ws.send(JSON.stringify({
            type: 'error',
            data: { message: 'Sync failed' },
        }));
    }
}

/**
 * Get all active users
 */
export function getActiveUsers() {
    const activeUsers = Array.from(userSessions.keys());
    return activeUsers;
}

/**
 * Get user session count
 */
export function getUserSessionCount(userId) {
    const sessions = userSessions.get(userId);
    return sessions ? sessions.size : 0;
}

/**
 * Broadcast to all except sender
 */
export function broadcastToOthers(senderId, type, data) {
    const message = JSON.stringify({
        type,
        data,
        from: senderId,
        timestamp: new Date().toISOString(),
    });

    clients.forEach((client, clientId) => {
        // Skip sender
        if (clientId.startsWith(senderId)) return;

        if (client.readyState === 1) {
            client.send(message);
        }
    });
}

export default {
    initializeWebSocket,
    broadcastToAll,
    broadcastToUser,
    broadcastToTeam,
    broadcastNotification,
    getActiveUsers,
    getUserSessionCount,
};
