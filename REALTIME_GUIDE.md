# PMS App - Real-Time Features Guide

## Overview

Your PMS application now features **full real-time authentication**, **dynamic dashboard synchronization**, and **WebSocket-powered live updates** across all components.

## Key Features Implemented

### 1. **Real-Time Authentication** ✅
- Persistent session management with localStorage
- Auto-login from stored sessions
- Session validation every 5 minutes
- User activity tracking (online/away/offline)
- Multiple session support

### 2. **WebSocket Real-Time Communication** ✅
- Bi-directional communication between client and server
- Auto-reconnection with exponential backoff
- Message queuing for offline scenarios
- Event-based architecture

### 3. **Unified Real-Time Data Context** ✅
- `RealtimeDataContext`: Central state management for all real-time data
- Automatic sync on connection/reconnection
- Real-time goal updates across dashboards
- Feedback synchronization
- User status tracking

### 4. **Dashboard Synchronization** ✅
- Changes in Employee Dashboard appear instantly in Manager/Admin Dashboard
- Approval status updates propagate immediately
- Feedback submissions sync across all users
- Real-time stats calculations

### 5. **Connection Status Monitoring** ✅
- WebSocket connection status indicator
- Network connectivity detection
- Automatic sync on reconnection
- Retry with exponential backoff

---

## Setup Instructions

### Frontend Setup

1. **Install dependencies:**
```bash
cd d:\pms-app
npm install
```

2. **Environment configuration** (optional):
Create `.env` file in root:
```env
VITE_API_URL=http://localhost:5002/api
VITE_WS_URL=ws://localhost:5002
```

3. **Start development server:**
```bash
npm run dev
```

### Backend Setup

1. **Install dependencies:**
```bash
cd d:\pms-app\backend
npm install
```

2. **Create `.env` file:**
```env
PORT=5002
JWT_SECRET=your-secret-key-change-this
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
CLIENT_URL=http://localhost:5173
```

3. **Start backend server:**
```bash
npm run dev
# or
npm start
```

The WebSocket server will automatically initialize on port 5002.

---

## Usage Guide

### For Developers

#### Using Real-Time Hooks

```jsx
// In your component
import { useRealtimeGoals, useRealtimeFeedback } from '../hooks/useRealtimeData';

function MyComponent() {
    const { goals, createGoal, approveGoal } = useRealtimeGoals();
    const { feedback, submitFeedback } = useRealtimeFeedback();

    // Use goals and feedback that auto-sync
    return (
        <div>
            {goals.map(goal => <div key={goal.id}>{goal.title}</div>)}
        </div>
    );
}
```

#### Monitoring Connection Status

```jsx
import { useWebSocketStatus, useNetworkStatus } from '../hooks/useConnectionStatus';
import { ConnectionStatusAlert } from '../components/RealtimeIndicators';

function MyComponent() {
    const { isConnected, attemptCount } = useWebSocketStatus();
    const { isOnline } = useNetworkStatus();

    return (
        <>
            <ConnectionStatusAlert />
            <div>
                WebSocket: {isConnected ? '✅ Connected' : '❌ Disconnected'}
                Network: {isOnline ? '✅ Online' : '❌ Offline'}
            </div>
        </>
    );
}
```

### For End Users

#### Employee Dashboard
- **Real-Time Updates**: Your goals update instantly when approved/rejected by managers
- **Live Feedback**: See feedback submissions in real-time
- **Status Indicator**: Shows connection status at the top
- **Auto Sync**: Data syncs automatically every 30 seconds

#### Manager Dashboard
- **Live Approvals**: See pending goals in real-time
- **Team Status**: Monitor which team members are online
- **Instant Updates**: Goal changes appear immediately
- **Quick Actions**: Approve/reject goals with instant propagation

#### Admin Dashboard
- **System-Wide View**: See all goals and feedback in real-time
- **Live Stats**: Statistics update as data changes
- **User Activity**: Track user presence and activity
- **Performance Monitoring**: Real-time performance metrics

---

## Architecture

### Frontend Architecture

```
src/
├── services/
│   ├── websocket.js          # WebSocket client service
│   └── api.js                # REST API calls
├── context/
│   ├── AuthContext.jsx       # Authentication with sessions
│   ├── RealtimeDataContext.jsx # Real-time data sync
│   └── ...
├── hooks/
│   ├── useRealtimeData.js    # Real-time data hooks
│   └── useConnectionStatus.js # Connection monitoring
├── components/
│   └── RealtimeIndicators.jsx # Status indicators
└── pages/
    ├── EmployeeDashboard.jsx
    ├── ManagerDashboard.jsx
    └── AdminDashboard.jsx
```

### Backend Architecture

```
backend/
├── server.js                 # Express + WebSocket server
├── routes/
│   ├── auth.js              # Authentication endpoints
│   ├── goals.js             # Goal management
│   └── feedback.js          # Feedback management
├── middleware/
│   └── auth.js              # JWT verification
├── services/
│   ├── websocket.js         # WebSocket server
│   ├── database.js          # Data persistence
│   └── emailService.js      # Email notifications
└── data/                    # JSON data files
```

---

## WebSocket Events

### Client → Server

```javascript
// Send event from client
websocketService.send('goal:updated', { goal: goalObject });
websocketService.send('goal:approved', { goalId, approvedBy });
websocketService.send('user:status-changed', { status: 'online' | 'away' | 'offline' });
```

### Server → Client (Broadcast)

```javascript
// Listen for events
websocketService.on('goal:updated', (data, fromUserId) => {
    // Handle goal update
});

websocketService.on('goal:approved', (data) => {
    // Handle approval
});

websocketService.on('user:status-changed', (data) => {
    // Handle status change
});
```

---

## Real-Time Data Sync Flow

```
User Action (e.g., Approve Goal)
    ↓
Manager Dashboard
    ↓
API Call (REST)
    ↓
Backend Process
    ↓
WebSocket Broadcast
    ↓
All Connected Clients Receive Update
    ↓
RealtimeDataContext Updates State
    ↓
Component Re-renders with New Data
```

---

## Testing the Real-Time Features

### Test 1: Goal Updates
1. Open Employee Dashboard in one window
2. Open Manager Dashboard in another
3. Employee creates a goal
4. Manager sees it instantly ✅

### Test 2: Approval Propagation
1. Manager approves a goal
2. Employee sees "Approved" status instantly ✅
3. Admin dashboard updates in real-time ✅

### Test 3: Connection Loss
1. Disconnect WiFi/Unplug network
2. See yellow connection alert
3. Reconnect network
4. Data syncs automatically ✅

### Test 4: User Status
1. Login with multiple users
2. Status shows "online" with green dot
3. After 15 min inactivity, shows "away"
4. On logout, shows "offline" ✅

---

## Troubleshooting

### WebSocket Connection Failed
**Problem**: "WebSocket connection failed"

**Solution**:
```bash
# Check backend is running
# Verify PORT in backend .env (default 5002)
# Check CORS settings in server.js
```

### Real-Time Updates Not Working
**Problem**: Dashboard not updating in real-time

**Solution**:
```javascript
// Manually trigger sync in browser console
import { useRealtimeData } from './context/RealtimeDataContext';
const { syncData } = useRealtimeData();
syncData('all');
```

### Session Expires Frequently
**Problem**: Logged out randomly

**Solution**:
```bash
# Check JWT_SECRET in backend .env
# Verify tokenExpiry timestamp
# Check browser localStorage
```

---

## Performance Optimization

### Auto-Sync Interval
Currently set to 30 seconds. Adjust in `hooks/useRealtimeData.js`:
```javascript
syncIntervalRef.current = setInterval(() => {
    syncData('goals');
}, 30000); // Change this value
```

### Message Throttling
WebSocket broadcasts are rate-limited to prevent server overload:
```javascript
const throttleDelay = 1000; // 1 second
```

### Batch Operations
For bulk updates, use batch API endpoints:
```javascript
goalAPI.batchUpdateGoals(goals);
```

---

## Next Steps / Future Enhancements

- [ ] End-to-end encryption for sensitive data
- [ ] Offline-first capability with service workers
- [ ] Real-time collaboration (multiple users editing same goal)
- [ ] Activity audit log with timestamps
- [ ] Real-time notifications with browser Push API
- [ ] Data compression for large payloads
- [ ] Rate limiting and quota management
- [ ] Analytics and monitoring dashboard

---

## Support & Debugging

### Enable Verbose Logging
```javascript
// In websocket.js
const DEBUG = true; // Set to true
```

### Check Browser Console
Look for messages like:
```
✅ WebSocket connected
📝 Goal updated from WebSocket: Title
🎯 Feedback submitted
🟢 User userId status: online
```

### Backend Logs
```bash
npm run dev
# Look for WebSocket connection logs
```

---

## Version Information

- **Frontend**: React 19.2.4, Vite 8.0.4
- **Backend**: Express 4.18.2, ws 8.13.0
- **Database**: JSON files (for development)

---

For issues or questions, check the implementation files:
- `src/services/websocket.js` - WebSocket client
- `backend/services/websocket.js` - WebSocket server
- `src/context/RealtimeDataContext.jsx` - State management
