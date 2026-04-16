# PMS Real-Time Features - Testing Guide

## Pre-Test Checklist

- [ ] Backend running on `http://localhost:5002`
- [ ] Frontend running on `http://localhost:5173`
- [ ] Backend dependencies installed: `npm install` in `/backend`
- [ ] Frontend dependencies installed: `npm install` in root
- [ ] Both services started successfully
- [ ] Browser console is open to see WebSocket logs
- [ ] Two browser windows/tabs open for multi-user testing

---

## Test Suite 1: Authentication & Sessions

### Test 1.1: Auto-Login
**Purpose**: Verify persistent session management

**Steps**:
1. Login with credentials (e.g., `emp1@company.com` / `password`)
2. Refresh the page
3. **Expected**: User remains logged in without re-entering credentials
4. Check browser's Application → LocalStorage → `authToken` should exist

**Success Criteria**: ✅ Token persists and auto-login works

---

### Test 1.2: Session Validation
**Purpose**: Verify session is checked periodically

**Steps**:
1. Login successfully
2. Wait for browser console log (every 5 minutes)
3. **Expected**: Console shows "Session validation" or similar
4. Check that user status appears next to name

**Success Criteria**: ✅ Session validation occurs automatically

---

### Test 1.3: User Status Tracking
**Purpose**: Verify online/away/offline status

**Steps**:
1. Login and observe status indicator (green dot = online)
2. Stop interacting for 15 minutes
3. **Expected**: Status changes to "away" (yellow dot)
4. Click anywhere on page
5. **Expected**: Status returns to "online" (green dot)

**Success Criteria**: ✅ Status tracks correctly based on activity

---

## Test Suite 2: Real-Time Goal Updates

### Test 2.1: Goal Creation Broadcasting
**Purpose**: Verify new goals appear instantly across dashboards

**Setup**: Open two browser tabs
- **Tab A**: Employee Dashboard
- **Tab B**: Manager Dashboard

**Steps**:
1. In Tab A, create a new goal (fill form and submit)
2. Wait 1-2 seconds
3. **Expected**: Tab B manager dashboard shows new goal instantly
4. Check browser console for message: `✨ New goal received`

**Success Criteria**: ✅ New goal appears in both dashboards within 2 seconds

---

### Test 2.2: Goal Status Update Propagation
**Purpose**: Verify status changes sync across dashboards

**Setup**: Two tabs as before

**Steps**:
1. In Tab B (Manager), find a pending goal
2. Click "Approve" button
3. **Expected**: 
   - Goal status changes to "Approved" in Tab B
   - Tab A (Employee) shows status change within 2 seconds
   - Console shows: `✅ Goal approved`
   - Sync indicator shows green check

**Success Criteria**: ✅ Status updates propagate to all connected users

---

### Test 2.3: Goal Rejection with Reason
**Purpose**: Verify rejection messages are sent correctly

**Steps**:
1. In Manager Dashboard, find a pending goal
2. Click "Reject" button
3. Enter rejection reason (e.g., "Not aligned with company goals")
4. Confirm rejection
5. In Employee Dashboard, observe goal status changes to "Rejected"
6. Check rejection reason is visible

**Success Criteria**: ✅ Rejection propagates with reason intact

---

## Test Suite 3: WebSocket Connection

### Test 3.1: Connection Status Indicator
**Purpose**: Verify WebSocket connection is displayed

**Steps**:
1. Login successfully
2. Look at sync indicator (bottom right or header)
3. **Expected**: Shows "Last sync: HH:MM:SS" with green dot
4. Check browser console for: `✅ WebSocket connected`

**Success Criteria**: ✅ WebSocket connects and shows status

---

### Test 3.2: Automatic Reconnection
**Purpose**: Verify auto-reconnect after connection loss

**Steps**:
1. Open DevTools → Network tab → filter by WS
2. Observe WebSocket connection
3. In DevTools Console type: `websocketService.ws.close()`
4. **Expected**: Yellow "Connecting..." alert appears
5. **Expected**: Within 5-15 seconds, reconnects automatically
6. Console shows: `✅ WebSocket connected`

**Success Criteria**: ✅ Reconnects automatically with visual feedback

---

### Test 3.3: Message Queuing During Offline
**Purpose**: Verify messages queue when offline

**Steps**:
1. Open DevTools → Network → Offline (check "Offline" checkbox)
2. Try to approve a goal in Manager Dashboard
3. **Expected**: Yellow alert shows "Connecting..."
4. Messages should queue in `websocketService.messageQueue`
5. Turn network back online
6. **Expected**: Messages send automatically
7. Goal gets approved in other tabs

**Success Criteria**: ✅ Messages queue and send on reconnection

---

## Test Suite 4: Feedback Synchronization

### Test 4.1: Feedback Submission Sync
**Purpose**: Verify feedback submissions sync across dashboards

**Setup**: Two tabs open

**Steps**:
1. In Tab A (Employee), go to Feedback page
2. Submit feedback form
3. In Tab B (Manager), feedback count increases immediately
4. **Expected**: Console shows: `🎯 Feedback submitted`

**Success Criteria**: ✅ Feedback updates visible in all dashboards

---

### Test 4.2: Feedback Status Updates
**Purpose**: Verify feedback status changes propagate

**Steps**:
1. Submit feedback in one tab
2. In another tab, update feedback status (if applicable)
3. **Expected**: Status change visible in first tab within 1-2 seconds

**Success Criteria**: ✅ Feedback status syncs in real-time

---

## Test Suite 5: Dashboard Statistics

### Test 5.1: Real-Time Stats Update
**Purpose**: Verify statistics update without page refresh

**Setup**: Employee Dashboard open, create multiple goals

**Steps**:
1. Note current "Active Goals" count (e.g., 3)
2. Create a new goal in another tab
3. **Expected**: Count updates to 4 within 2 seconds
4. **Expected**: No page refresh needed

**Success Criteria**: ✅ Stats update in real-time

---

### Test 5.2: Cross-Dashboard Stats Consistency
**Purpose**: Verify same stats shown across dashboards

**Setup**: Three tabs open with different role dashboards

**Steps**:
1. Note "Active Goals" in each dashboard
2. Create new goal
3. **Expected**: All dashboards show same goal count
4. Approve a goal
5. **Expected**: Stats update consistently across all dashboards

**Success Criteria**: ✅ Stats remain consistent across dashboards

---

## Test Suite 6: User Presence

### Test 6.1: User Online Status
**Purpose**: Verify user presence tracking

**Setup**: Multiple users logged in

**Steps**:
1. User A logs in → shows "online"
2. User B logs in → both show "online"
3. Each user has green dot indicator
4. **Expected**: Can see each user's status in team view

**Success Criteria**: ✅ User presence displays correctly

---

### Test 6.2: User Goes Away
**Purpose**: Verify away status after inactivity

**Steps**:
1. User A logged in → shows "online" (green)
2. Wait 15 minutes without any interaction
3. **Expected**: Status changes to "away" (yellow)
4. Click anywhere
5. **Expected**: Status returns to "online" (green)

**Success Criteria**: ✅ Away status triggers correctly

---

## Test Suite 7: Load Testing

### Test 7.1: Multiple Rapid Updates
**Purpose**: Verify system handles frequent updates

**Steps**:
1. Create 5 goals rapidly (one per second)
2. **Expected**: All appear in other dashboards
3. No UI freezing or lag
4. Console shows all updates

**Success Criteria**: ✅ Handles rapid updates smoothly

---

### Test 7.2: Many Concurrent Users
**Purpose**: Simulate multiple users

**Steps**:
1. Open 5-10 browser tabs with different users
2. Each user performs actions simultaneously
3. **Expected**: All updates propagate to all users
4. No missed updates
5. System remains responsive

**Success Criteria**: ✅ Handles concurrent users efficiently

---

## Test Suite 8: Error Scenarios

### Test 8.1: Backend Unavailable
**Purpose**: Verify graceful handling when backend is down

**Steps**:
1. Stop backend server
2. Try to perform action (approve goal)
3. **Expected**: Error notification shown to user
4. Retry button available
5. When backend comes back up, data syncs

**Success Criteria**: ✅ Handles backend downtime gracefully

---

### Test 8.2: Network Timeout
**Purpose**: Verify timeout handling

**Steps**:
1. In DevTools, throttle network (3G slow or slower)
2. Perform actions
3. **Expected**: UI remains responsive
4. Actions complete with delay
5. Success notification when complete

**Success Criteria**: ✅ Handles slow networks gracefully

---

## Test Suite 9: Performance Metrics

### Test 9.1: WebSocket Latency
**Purpose**: Measure message round-trip time

**Steps**:
1. Open browser DevTools Console
2. Type: `console.time('update'); websocketService.send('ping'); websocketService.on('pong', () => console.timeEnd('update'));`
3. **Expected**: Latency < 500ms
4. Repeat 5 times, average should be consistent

**Success Criteria**: ✅ Latency < 500ms consistently

---

### Test 9.2: UI Re-render Performance
**Purpose**: Verify UI updates smoothly

**Steps**:
1. Open DevTools → Performance tab
2. Start recording
3. Approve 10 goals rapidly in one tab
4. Watch other tab for updates
5. Stop recording
6. **Expected**: Main thread should not be blocked
7. Frame rate should remain > 30 FPS

**Success Criteria**: ✅ Smooth UI performance with 30+ FPS

---

## Test Suite 10: Data Integrity

### Test 10.1: No Data Duplication
**Purpose**: Verify same action doesn't create duplicates

**Steps**:
1. Create a goal
2. Due to slow network, user clicks create again
3. **Expected**: Only one goal created
4. Not two duplicates

**Success Criteria**: ✅ No duplicate goals created

---

### Test 10.2: Consistent Approval Status
**Purpose**: Verify approval status remains consistent

**Steps**:
1. User A approves goal
2. User B rejects same goal (race condition)
3. **Expected**: System handles conflict gracefully
4. Shows latest status consistently across dashboards

**Success Criteria**: ✅ No inconsistent state

---

## Test Suite 11: Sync Operations

### Test 11.1: Manual Sync Trigger
**Purpose**: Verify manual sync works

**Steps**:
1. Make several offline changes (if possible)
2. Click "Sync" button or use: `useRealtimeData().syncData('all')`
3. **Expected**: Data syncs from server
4. Stats update
5. Console shows: `✅ Data sync complete`

**Success Criteria**: ✅ Manual sync works correctly

---

### Test 11.2: Auto-Sync Trigger
**Purpose**: Verify automatic sync occurs

**Steps**:
1. Wait 30 seconds after any action
2. **Expected**: Console shows auto-sync occurring
3. Data refreshes from server
4. No manual intervention needed

**Success Criteria**: ✅ Auto-sync works every 30 seconds

---

## Test Suite 12: Browser Compatibility

Test on:
- [ ] Chrome/Chromium (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

**Success Criteria**: ✅ All features work on all browsers

---

## Performance Benchmarks

Expected metrics:

| Metric | Target | Acceptable |
|--------|--------|-----------|
| WebSocket Latency | < 200ms | < 500ms |
| Goal Update Time | < 1s | < 2s |
| Approval Propagation | < 1s | < 2s |
| Page Load | < 2s | < 5s |
| UI Responsiveness | 60 FPS | 30 FPS |
| Memory Usage | < 50MB | < 100MB |

---

## Debugging Commands

```javascript
// Check WebSocket connection
websocketService.isReady()

// View connection details
websocketService.ws

// Check queued messages
websocketService.messageQueue

// View active listeners
websocketService.listeners

// Manual sync
useRealtimeData().syncData('all')

// Check auth state
useAuth()

// View all real-time data
useRealtimeData()
```

---

## Known Limitations

1. **No End-to-End Encryption**: Data sent in plain text
2. **No Offline-First**: Limited offline capability
3. **JSON Data Storage**: Not suitable for large-scale production
4. **No User Notifications**: UI updates only, no system notifications
5. **Single Server**: No multi-server support yet

---

## Success Criteria Summary

✅ **Authentication**: Auto-login, session validation, user status
✅ **Real-Time Updates**: Goals, feedback, approvals sync instantly
✅ **WebSocket**: Connection, reconnection, message queueing
✅ **Dashboards**: All changes visible across dashboards within 2 seconds
✅ **Error Handling**: Graceful handling of network/server issues
✅ **Performance**: Responsive UI, < 500ms latency
✅ **Data Integrity**: No duplicates, consistent state

---

## Test Report Template

```
TEST DATE: [Date]
TESTER: [Name]
BROWSER: [Browser/Version]
OS: [Operating System]

PASSED TESTS:
- [ ] Test 1.1: Auto-Login
- [ ] Test 2.1: Goal Creation Broadcasting
- [ ] Test 3.1: Connection Status Indicator
... etc

FAILED TESTS:
- [Test Name]: [Issue Description]

NOTES:
[Additional observations]

OVERALL RESULT: PASS / FAIL
```

---

## Quick Test Checklist

For quick validation, run these tests:

- [ ] Login works, token persists
- [ ] Create goal in Tab A, appears in Tab B < 2 seconds
- [ ] Approve goal in Tab B, status updates in Tab A < 2 seconds
- [ ] Connection indicator shows green when connected
- [ ] Yellow alert appears when offline
- [ ] Data syncs when connection restored
- [ ] Stats update without page refresh
- [ ] No console errors

**If all pass**: ✅ **FULLY FUNCTIONAL**

---

## Reporting Issues

When reporting issues, include:

1. **Browser & OS**: Chrome 120 on Windows 11
2. **Steps to reproduce**: Step-by-step instructions
3. **Expected behavior**: What should happen
4. **Actual behavior**: What actually happened
5. **Console errors**: Any error messages
6. **Network tab**: Any failed requests
7. **Screenshot/Video**: Visual evidence

---

End of Testing Guide
