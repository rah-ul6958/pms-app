# 🚀 PMS App - Quick Start Guide

## Installation & Running (5 minutes)

### Step 1: Backend Setup
```bash
cd d:\pms-app\backend
npm install
npm run dev
```
✅ Backend runs on `http://localhost:5002`

### Step 2: Frontend Setup (New Terminal)
```bash
cd d:\pms-app
npm install
npm run dev
```
✅ Frontend runs on `http://localhost:5173`

### Step 3: Open Browser
Navigate to `http://localhost:5173`

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Employee | emp1@company.com | password |
| Manager | mgr@company.com | password |
| Admin | admin@company.com | password |

---

## Quick Test (2 minutes)

1. **Open 2 Browser Tabs:**
   - Tab 1: Login as Manager
   - Tab 2: Login as Employee

2. **In Tab 2 (Employee):**
   - Click "Create Goal"
   - Fill in title, progress, deadline
   - Click Submit

3. **In Tab 1 (Manager):**
   - ✅ New goal appears instantly
   - Click "Approve"

4. **Back to Tab 2:**
   - ✅ Status changes to "Approved" in real-time

---

## Real-Time Features Working

✅ Goals sync across dashboards
✅ Approvals/Rejections broadcast instantly  
✅ User status shows online/away/offline
✅ Feedback counts update in real-time
✅ Statistics update without refresh
✅ Connection status indicator
✅ Auto-reconnect when offline

---

## Key Files

| File | Purpose |
|------|---------|
| `src/context/AuthContext.jsx` | Authentication + sessions |
| `src/context/RealtimeDataContext.jsx` | Real-time data sync |
| `src/services/websocket.js` | WebSocket client |
| `backend/services/websocket.js` | WebSocket server |
| `REALTIME_GUIDE.md` | Complete documentation |
| `TESTING_GUIDE.md` | Test scenarios |

---

## Troubleshooting

**Backend won't start?**
```bash
# Check if port 5002 is in use
netstat -ano | findstr :5002

# If in use, kill the process or change PORT in .env
```

**Frontend won't connect to backend?**
- Verify backend is running on port 5002
- Check browser console for errors
- Verify CORS is enabled

**WebSocket not connecting?**
- Open DevTools → Network → WS filter
- Check WebSocket connection status
- Look for connection error in console

---

## Browser Console Commands

```javascript
// Check WebSocket status
websocketService.isReady()

// Manual sync
useRealtimeData().syncData('all')

// View connection info
websocketService.ws

// Check user status
useAuth()
```

---

## Performance Check

Open DevTools → Performance tab:
- Frame rate should be 30+ FPS
- No red jank indicators
- Smooth animations

---

## Connection Status Indicator

🟢 **Green Dot** = Connected and online
🟡 **Yellow Dot** = Connecting or away
🔴 **Red Dot** = Offline
⏳ **Spinning** = Syncing data

---

## Features by Role

### Employee Dashboard
- View and create goals
- Track progress
- Submit feedback
- See approval status

### Manager Dashboard
- Approve/reject goals
- Monitor team performance
- View pending actions
- Real-time team status

### Admin Dashboard
- System-wide overview
- All goals and feedback
- User activity
- Performance metrics

---

## Common Tasks

**Approve a Goal:**
1. Manager Dashboard → Pending Approvals
2. Click Approve button
3. ✅ Updates everywhere in < 1 second

**Submit Feedback:**
1. Any Dashboard → Feedback section
2. Fill form → Submit
3. ✅ Counts update in real-time

**Check Connection:**
1. Look for status indicator (top right)
2. Green = Connected
3. Yellow = Connecting
4. Red = Offline

---

## Need Help?

1. **For Features**: See `REALTIME_GUIDE.md`
2. **For Testing**: See `TESTING_GUIDE.md`
3. **For Details**: See `IMPLEMENTATION_NOTES.md`
4. **For Errors**: Check browser console

---

## Success Indicators

✅ Can login and auto-login works
✅ Two dashboards show same data
✅ Updates visible within 1-2 seconds
✅ No console errors
✅ Connection indicator shows green dot
✅ Stats update without refresh

---

**Everything is ready!** 🎉
Go to `http://localhost:5173` and start using!
