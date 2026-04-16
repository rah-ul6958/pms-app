# 🚀 Quick Start Guide - Real Authentication & Email Triggers

## 5-Minute Setup

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend (in new terminal):**
```bash
npm install
```

### 2. Configure Email (Optional but Recommended)

**Option A: Using Gmail SMTP (Free)**

1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or your device)
3. Generate an App Password
4. Edit `backend/.env`:
```
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password_here
```

**Option B: Skip Email Setup**
- Leave default SMTP configuration
- Emails will be simulated (logged but not actually sent)

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Expected output:
```
🚀 PMS Backend Server running on port 5000
✅ Email service is ready
🌐 CORS enabled for: http://localhost:5173
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```
Expected output:
```
VITE v8.0.4  ready in 200 ms

➜  Local:   http://localhost:5173/
```

### 4. Login & Test

Go to http://localhost:5173/

**Demo Accounts (auto-created on first login):**
- Employee: `emp@company.com`
- Manager: `manager@company.com`
- Admin: `admin@company.com`
- Password: Any value

### 5. Test Email Triggers

#### Trigger #1: Goal Approval Email
1. Login as Employee
2. Go to Goals → Create Goal
3. Fill in title and description
4. Click "Submit for Approval"
5. Backend sends email to manager

#### Trigger #2: Feedback Submission Email
1. Go to Feedback Forms
2. Select a feedback form
3. Fill and submit
4. Confirmation email sent immediately

#### Trigger #3: Goal Rejection Email
1. Login as Manager
2. View goals pending approval
3. Click "Reject" with a reason
4. Rejection email sent to employee

## Verify Emails Were Sent

### Option 1: Check Backend Terminal
```
📧 Email sent to manager@company.com (Goal Approval)
📧 Email sent to emp@company.com (Goal Approved)
```

### Option 2: View Email Logs
- **Live**: http://localhost:5000/api/users/emails/logs (if authenticated)
- **File**: `backend/data/emailLogs.json`

### Option 3: Check Your Gmail (if configured)
- Emails appear in your inbox
- Can reply to notifications

## System Architecture

```
┌─────────────────┐         ┌──────────────────┐
│   Frontend      │         │    Backend       │
│  (React/Vite)   │         │  (Express/Node)  │
│ Port 5173       │◄───────►│  Port 5000       │
└─────────────────┘         └──────────────────┘
        │                            │
        │                    ┌───────┴────────┐
        │                    │                │
        │              ┌─────────────┐    ┌──────────┐
        │              │  JSON Data  │    │   SMTP   │
        │              │   backend/  │    │ (Gmail)  │
        │              │    data/    │    └──────────┘
        │              └─────────────┘
        │
   localStorage
   (JWT Token)
```

## Real Authentication Flow

1. **User Login**
   ```
   Email + Password → Backend API
   ```

2. **Backend Validation**
   ```
   - Checks if user exists
   - If new: Creates account based on email pattern
   - If existing: Validates password (bcrypt)
   ```

3. **JWT Token Generation**
   ```
   - Creates token with: user ID, email, role, permissions
   - Expires in 24 hours
   - Signs with JWT_SECRET
   ```

4. **Token Storage**
   ```
   - Frontend stores in localStorage
   - Included in all API requests: Authorization: Bearer <token>
   ```

5. **Permission Check**
   ```
   - Backend middleware verifies token
   - Extracts user permissions
   - Checks if user has required permission for action
   ```

## Authorization System

Every API endpoint has two levels of protection:

### Level 1: Authentication
```javascript
// Check if user is logged in
if (!token) return 401 Unauthorized
if (!validToken) return 403 Invalid Token
```

### Level 2: Authorization
```javascript
// Check if user has required permission
const requiredPermission = 'submit_goal_for_approval'
if (!user.permissions.includes(requiredPermission)) {
  return 403 Insufficient Permissions
}
```

### Example: Goal Approval
```
POST /api/goals/:id/approve
├─ Authentication: ✓ (has valid token)
├─ Authorization: ✓ (has 'approve_team_goals' permission)
├─ Resource Check: ✓ (is team member's manager)
└─ Result: Goal approved, email sent
```

## Email Triggers Implemented

| Trigger | Event | Recipient | Template |
|---------|-------|-----------|----------|
| ✅ Goal Submitted | Employee submits goal | Manager | goalApproval |
| ✅ Goal Approved | Manager approves goal | Employee | goalApproval |
| ✅ Goal Rejected | Manager rejects goal | Employee | goalRejected |
| ✅ Feedback Submitted | Employee submits feedback | Self | feedbackSubmitted |
| ✅ Feedback Flagged | Admin flags feedback | Admin | escalation |
| ✅ Probation Alert | Probation checkpoint | Manager | probationAlert |
| ✅ Review Cycle | New review cycle starts | Team | reviewCycle |
| ✅ Weekly Digest | Weekly summary | All | weeklyDigest |

## Project Structure

```
pms-app/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # Login, signup, verify
│   │   ├── users.js         # Profile, team, email logs
│   │   ├── goals.js         # Goal CRUD + approvals
│   │   └── feedback.js      # Feedback + flagging
│   ├── middleware/
│   │   └── auth.js          # JWT + RBAC middleware
│   ├── services/
│   │   ├── database.js      # JSON file storage
│   │   ├── emailService.js  # SMTP + templates
│   │   └── emailTemplates.js# HTML email templates
│   ├── utils/
│   │   └── permissions.js   # Role to permissions map
│   ├── data/                # Persisted JSON files
│   ├── .env                 # Configuration (your credentials)
│   └── server.js            # Express app
│
├── src/
│   ├── services/
│   │   └── api.js           # Axios client + API calls
│   ├── context/
│   │   ├── AuthContext.jsx  # Login state + JWT
│   │   ├── GoalsContext.jsx # Goals state
│   │   └── ...
│   ├── pages/
│   │   ├── Login.jsx        # Login with real auth
│   │   ├── EmployeeDashboard.jsx
│   │   ├── ManagerDashboard.jsx
│   │   └── AdminDashboard.jsx
│   └── main.jsx             # React entry point
│
└── README.md                # Full documentation
```

## What's New vs Mock System

### Before (Mock)
```javascript
// Mock login
const mockUser = { id: random(), email, role };
setUser(mockUser);
// No real authentication
// No email sending
```

### Now (Real)
```javascript
// Real login
const response = await authAPI.login(email, password)
// Returns: { token, user } with JWT
// Validates credentials
// Sends actual emails
```

## Next Steps

1. **Test All Features**
   - Create goals as employee
   - Approve goals as manager
   - View feedback as admin
   - Check email logs

2. **Configure Production Email**
   - Set up Gmail App Password
   - Or use alternative SMTP service

3. **Customize Email Templates**
   - Edit `backend/services/emailTemplates.js`
   - Add company branding
   - Customize message content

4. **Deploy to Production**
   - See README.md Deployment section
   - Set up real database (MongoDB, PostgreSQL)
   - Configure environment variables

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend port 5000 in use | Change `PORT` in `.env` |
| Email not sending | Check SMTP credentials in `.env` |
| CORS errors | Verify `CLIENT_URL` in `.env` |
| Login fails | Check backend is running on 5000 |
| Token expired | Clear localStorage, login again |
| Reset database | Delete `backend/data/*.json` files |

## Support Commands

```bash
# View backend logs
cd backend && npm run dev

# Check email logs
cat backend/data/emailLogs.json

# Check audit logs
cat backend/data/auditLogs.json

# View users database
cat backend/data/users.json

# Clear all data
rm backend/data/*.json

# Test API endpoint
curl http://localhost:5000/api/health
```

## Success Indicators

✅ Backend starts on port 5000
✅ Frontend starts on port 5173
✅ Can login with email
✅ Dashboard shows based on role
✅ Email logs created in backend/data/
✅ API calls work from frontend
✅ Goals can be created and submitted
✅ Email notifications appear in logs

Ready to go! Start building your PMS system. 🎯
