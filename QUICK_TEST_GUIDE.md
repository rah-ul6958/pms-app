# Quick Test Guide - Manager Dashboard & Dashboards Fix

## ✅ Pre-flight Checklist

Before testing, ensure:
- [ ] Backend is running: `npm run backend` in `/backend` folder
- [ ] Frontend is running: `npm run dev` in root folder
- [ ] Using demo credentials (emp@company.com, manager@company.com, admin@company.com)

---

## 🧪 Test 1: Manager Dashboard - Approve Button

### Steps:
1. Login as **manager@company.com** (any password)
2. Navigate to **Manager Dashboard** (from sidebar)
3. Look for **"Pending Approvals"** section (top left)

### Expected Results:
- [ ] Section shows a list of goals with status "Pending Approval"
- [ ] Each goal has two buttons: "Approve" and "Reject"
- [ ] Buttons are clickable (not disabled)

### Approval Test:
1. Click **"Approve"** button on any goal
2. Button should change to show **"Approving..."**
3. Wait for response

### Expected:
- [ ] Green success message: "✅ Goal approved successfully!"
- [ ] Message disappears after 2 seconds
- [ ] Goal disappears from "Pending Approvals" list
- [ ] Backend console shows: `📧 Goal approval email sent to: ...`

---

## 🧪 Test 2: Manager Dashboard - Reject Button

### Steps:
1. Look for another goal in **"Pending Approvals"** section
2. Click **"Reject"** button

### Expected:
- [ ] Browser shows a prompt asking for rejection reason
- [ ] Rejection reason field is editable

### Test Cases:

**Case A: Provide reason**
1. Type a reason (e.g., "Needs more details")
2. Click "OK"

### Expected:
- [ ] Button shows **"Rejecting..."**
- [ ] Green success message: "✅ Goal rejected successfully!"
- [ ] Goal removed from pending list
- [ ] Backend console shows rejection logged

**Case B: Cancel rejection**
1. Click "Cancel" instead of "OK" on prompt

### Expected:
- [ ] Nothing happens
- [ ] Goal still in pending list
- [ ] No error message

---

## 🧪 Test 3: Dynamic Team Members

### Steps:
1. Still on **Manager Dashboard**
2. Look at **"Team Members"** section (top right)

### Expected Results:
- [ ] Shows list of team members with actual employee names
- [ ] No mock/dummy names like "John Doe", "Jane Smith"
- [ ] Names are email addresses (e.g., "emp@company.com")
- [ ] Performance % shown for each member
- [ ] Names extracted from actual goals, not hardcoded

### Verification:
1. Open browser DevTools (F12)
2. Check Console - should see no errors
3. All team members should have real data

---

## 🧪 Test 4: Dynamic Team Statistics

### Steps:
1. Still on **Manager Dashboard**
2. Scroll to **"Assign Team Goals"** section (bottom area)
3. Look at the three metric boxes:
   - "Goals Assigned"
   - "Avg Team Progress"
   - "Weighted Allocation"

### Expected Results:
- [ ] **"Goals Assigned"** shows actual number (NOT hardcoded "12")
- [ ] **"Avg Team Progress"** calculated from real data (NOT hardcoded "68%")
- [ ] **"Weighted Allocation"** shows 0% or 100% based on actual data (NOT hardcoded "100%")

### Verification:
1. Create a new goal and assign to team member
2. Return to Manager Dashboard
3. "Goals Assigned" number should increase
4. "Avg Team Progress" should recalculate

---

## 🧪 Test 5: Admin Dashboard - Dynamic Employees

### Steps:
1. Logout and login as **admin@company.com** (any password)
2. Navigate to **Admin Dashboard** (from sidebar)
3. Look for **"All Employees"** section

### Expected Results:
- [ ] Shows actual employees derived from goals
- [ ] No broken image placeholders
- [ ] Employee avatars are colored circles with initials (not images)
- [ ] Each has performance % calculated from their goals
- [ ] Employee count in title matches actual list

### Verification:
1. Check for avatar circles with initials (e.g., "E" for emp)
2. Try scrolling through employees
3. Should show actual assignees from goals
4. No mock data displayed

---

## 🧪 Test 6: Connection Indicator Fix

### Test A: Normal startup
1. Stop backend (Ctrl+C in backend terminal)
2. Refresh frontend in browser
3. Wait and observe bottom-right corner

### Expected Results:
- [ ] NO "attempt 1" message immediately
- [ ] Connection works fine (no visible message)

### Test B: Persistent connection issues
1. Keep backend stopped
2. Let page sit for 10+ seconds
3. After 2+ reconnection attempts, message appears

### Expected:
- [ ] Message appears: "Reconnecting to server... (Attempt 2)"
- [ ] Message stays until backend restarts
- [ ] Close button works to dismiss

### Test C: Recovery
1. Start backend again
2. Observe message

### Expected:
- [ ] Message automatically disappears when connected
- [ ] Green connection indicator shows (if implemented)

---

## 🧪 Test 7: Error Handling

### Test Case: Simulate API Error
1. On Manager Dashboard with pending goals
2. Click Approve or Reject button
3. If backend is stopped, error should show

### Expected:
- [ ] Red error message displays (not just "failed")
- [ ] Message shows why it failed (e.g., "Cannot POST /goals/...")
- [ ] Button returns to normal state (not stuck on "Approving...")
- [ ] Can retry the action

---

## 🧪 Test 8: Other Dashboards Still Work

### Employee Dashboard:
1. Login as **emp@company.com**
2. Check **"My Goals"** section
3. Verify:
   - [ ] Shows personal goals (not manager's)
   - [ ] Progress bars animate
   - [ ] Status labels show correctly

### Check for any issues:
- [ ] No console errors in DevTools
- [ ] All data loads properly
- [ ] Real-time sync status shows

---

## 🔍 Debugging Tips

### If buttons don't work:
1. Open DevTools (F12)
2. Check Console for errors
3. Look for: `❌ Error approving goal` or similar
4. Verify backend is running and accessible

### If dynamic data shows as "undefined":
1. Check if goals are being fetched
2. In Console, verify goals array has data
3. Check Admin Dashboard → scroll down to see actual goals count

### If avatars look wrong:
1. Check Admin Dashboard and Manager Dashboard
2. Should show colored circles, not images
3. If broken images appear, clear browser cache (Ctrl+Shift+Delete)

### If connection message persists:
1. Check if backend is actually running
2. Try restarting backend
3. Refresh frontend page (F5)
4. Check Network tab (F12) for WebSocket errors

---

## ✅ Success Indicators

All tests pass when:
- ✅ Approve button works and refreshes list
- ✅ Reject button works with reason
- ✅ Success/error messages display
- ✅ Team members loaded dynamically
- ✅ Statistics calculated from real data
- ✅ No dummy data shown anywhere
- ✅ Connection indicator only shows on real issues
- ✅ No console errors
- ✅ Other dashboards still functional

---

## 📞 If You Find Issues

1. Check browser console for errors (F12)
2. Check backend console for error logs
3. Verify all files were modified correctly
4. Try clearing browser cache
5. Restart both backend and frontend

