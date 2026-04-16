# PMS Developer Quick Reference

## 🚀 One-Command Startup

### **Windows:**
```bash
startup.bat
```

### **macOS/Linux:**
```bash
bash startup.sh
```

### **Manual (All Platforms):**
```bash
# Terminal 1: Backend
cd backend && npm install && npm run dev

# Terminal 2: Frontend  
npm install && npm run dev
```

## 🔑 Demo Accounts

| Email | Role | Password |
|-------|------|----------|
| emp@company.com | Employee | any |
| manager@company.com | Manager | any |
| admin@company.com | Admin | any |

## 📍 Quick Links

| Component | URL | Port |
|-----------|-----|------|
| Frontend | http://localhost:5173 | 5173 |
| Backend API | http://localhost:5000/api | 5000 |
| Health Check | http://localhost:5000/api/health | 5000 |
| Email Logs | backend/data/emailLogs.json | - |
| Audit Logs | backend/data/auditLogs.json | - |

## 🔐 Authentication

### Login Flow
```javascript
// Frontend
const { token, user } = await authAPI.login(email, password);
localStorage.setItem('authToken', token);

// All requests include:
// Authorization: Bearer {token}
```

### Check Auth
```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, hasPermission, hasRole } = useAuth();
  
  if (!user) return <div>Not logged in</div>;
  
  if (hasRole('manager')) {
    // Show manager features
  }
  
  if (hasPermission('approve_team_goals')) {
    // Show approval button
  }
}
```

## 📧 Email Events

### Auto-Sent Emails
1. **Goal Submitted** → manager@company.com
   - Type: goalApproval
   - Data: goal title, description, link

2. **Goal Approved** → goal owner
   - Type: goalApproval
   - Data: approval confirmation

3. **Goal Rejected** → goal owner
   - Type: goalRejected
   - Data: rejection reason, feedback

4. **Feedback Submitted** → self
   - Type: feedbackSubmitted
   - Data: form type, submission date

5. **Feedback Flagged** → admin
   - Type: escalation
   - Data: reason, severity

View logs:
```bash
cat backend/data/emailLogs.json
```

## 🛣️ API Endpoints

### Auth
```
POST   /api/auth/login              → { token, user }
POST   /api/auth/signup             → { token, user }
GET    /api/auth/verify             → { valid, user }
POST   /api/auth/logout             → { success }
```

### Goals
```
POST   /api/goals                   → Create goal
GET    /api/goals                   → Get my goals
GET    /api/goals/:id               → Get one goal
PUT    /api/goals/:id               → Update goal
POST   /api/goals/:id/submit        → Submit for approval (→ email)
POST   /api/goals/:id/approve       → Approve goal (→ email)
POST   /api/goals/:id/reject        → Reject goal (→ email)
```

### Feedback
```
POST   /api/feedback                → Submit feedback (→ email)
GET    /api/feedback                → Get my feedback
GET    /api/feedback/all            → Get all (admin only)
GET    /api/feedback/:id            → Get one
PUT    /api/feedback/:id            → Update
POST   /api/feedback/:id/flag       → Flag feedback (→ email)
```

### Users
```
GET    /api/users/profile           → Get my profile
PUT    /api/users/profile           → Update profile
GET    /api/users/team/members      → Get team (manager only)
POST   /api/users/change-password   → Change password (→ email)
GET    /api/users/emails/logs       → Get email history
```

## 📝 API Usage Examples

### Create Goal
```javascript
import { goalAPI } from '../services/api';

const goal = await goalAPI.createGoal({
  title: 'Complete Q1 Project',
  description: 'Finish the new feature',
  category: 'Business',
  weight: 1.0,
  dueDate: '2024-03-31'
});
```

### Submit Goal for Approval
```javascript
const submitted = await goalAPI.submitGoal(goal.id);
// Email automatically sent to manager
```

### Approve Goal
```javascript
const approved = await goalAPI.approveGoal(goal.id);
// Email automatically sent to goal creator
```

### Submit Feedback
```javascript
import { feedbackAPI } from '../services/api';

const feedback = await feedbackAPI.submitFeedback({
  formType: 'Employee Self-Assessment',
  employeeId: user.id,
  content: 'Great quarter, good progress',
  rating: 5
});
// Confirmation email automatically sent
```

## 🔐 Permission Checking

### Frontend (React)
```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { hasPermission, hasRole } = useAuth();
  
  return (
    <div>
      {hasPermission('approve_team_goals') && (
        <button>Approve Goals</button>
      )}
      
      {hasRole('admin') && (
        <div>Admin Panel</div>
      )}
    </div>
  );
}
```

### Backend (Middleware)
```javascript
import { authorize, authorizeRole } from '../middleware/auth';

// Check permission
router.post('/goals/:id/approve', 
  authorize(['approve_team_goals', 'approve_any_goal']),
  (req, res) => { /* ... */ }
);

// Check role
router.get('/feedback/all',
  authorizeRole(['admin']),
  (req, res) => { /* ... */ }
);
```

## 🗂️ File Locations

```
Backend Code:     backend/server.js, backend/routes/
API Client:       src/services/api.js
Auth Context:     src/context/AuthContext.jsx
Login Page:       src/pages/Login.jsx

Database:         backend/data/*.json
Email Logs:       backend/data/emailLogs.json
Audit Logs:       backend/data/auditLogs.json
Configuration:    backend/.env
```

## 🐛 Debug Commands

### View Email Logs
```bash
cat backend/data/emailLogs.json | python -m json.tool
```

### View Audit Logs
```bash
cat backend/data/auditLogs.json | python -m json.tool
```

### View Users
```bash
cat backend/data/users.json | python -m json.tool
```

### View All Goals
```bash
cat backend/data/goals.json | python -m json.tool
```

### Clear All Data
```bash
rm backend/data/*.json
# New files will be created on next action
```

### Check Token
```javascript
// In browser console
localStorage.getItem('authToken')
```

### Decode JWT
```javascript
// In browser console (install jwt-decode library)
const jwtDecode = require('jwt-decode');
console.log(jwtDecode(localStorage.getItem('authToken')));
```

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change PORT in backend/.env |
| Email won't send | Configure Gmail App Password in .env |
| CORS error | Verify CLIENT_URL in backend/.env |
| Login fails | Check backend running on 5000 |
| Token expired | Clear localStorage, login again |
| Data lost | Check backend/data/ folder exists |

## 📦 Key Dependencies

### Frontend
- **react** - UI framework
- **react-router-dom** - Routing
- **axios** - HTTP client
- **tailwindcss** - Styling

### Backend
- **express** - Web framework
- **jsonwebtoken** - JWT tokens
- **bcryptjs** - Password hashing
- **nodemailer** - Email sending

## 🔄 Workflow Example

### As an Employee:
1. Login to http://localhost:5173
2. Go to Goals → Create Goal
3. Fill in goal details
4. Click "Submit for Approval"
5. Email sent to manager
6. See "Email sent to manager@company.com" in backend terminal
7. Check backend/data/emailLogs.json for entry

### As a Manager:
1. Login as manager@company.com
2. Go to Goal Approvals
3. View pending goals
4. Click "Approve" or "Reject"
5. Email sent to employee
6. Check backend terminal or email logs

### As Admin:
1. Login as admin@company.com
2. Go to Admin Dashboard
3. View all submissions
4. Flag feedback if needed
5. Escalation email sent
6. Track all activities in audit logs

## 📚 Additional Resources

- Full docs: [README.md](./README.md)
- Setup guide: [SETUP.md](./SETUP.md)
- Backend guide: [backend/README.md](./backend/README.md)
- Implementation summary: [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)

## ⚡ Pro Tips

1. **Speed up development**: Use simulated emails (don't set up Gmail)
2. **Test email timing**: Check timestamp in emailLogs.json
3. **Debug permissions**: Check user.permissions in token (decoded)
4. **Monitor emails**: Tail backend logs during testing
5. **Reset for testing**: Delete backend/data/*.json files
6. **Check user role**: Email pattern determines role (emp→employee, manager→manager, admin→admin)

---
Happy developing! 🚀
