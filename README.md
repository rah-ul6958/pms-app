# 🎯 Performance Management System (PMS)

A comprehensive web-based Performance Management System built with React and Node.js, featuring real authentication, role-based authorization, and real-time email triggers.

## ✨ Features

- **🔐 Real Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Employee, Manager, Admin)
  - Automatic user creation on first login

- **📧 Real Email Triggers**
  - Goal approval/rejection notifications
  - Feedback submission confirmations
  - Probation period alerts
  - Review cycle notifications
  - Escalation alerts
  - Weekly digest emails

- **🎯 Goal Management**
  - Create and manage personal goals
  - Team goal assignment and weighting
  - Goal approval workflow
  - Company-wide goal hierarchies

- **💬 Feedback Management**
  - Multi-template feedback forms
  - Role-based feedback submission
  - Feedback flagging and escalation
  - Review cycle management

- **📋 Probation Tracking**
  - Automated probation monitoring
  - Day-based checkpoints
  - Email alerts for critical updates
  - Admin escalation dashboard

- **📊 Admin Dashboard**
  - Organization-wide overview
  - Compliance monitoring
  - Submission status tracking
  - Audit logs and activity monitoring

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Gmail account (for email triggers) or willingness to use simulated emails
- Port 5000 (backend) and 5173 (frontend) available

### Installation

#### Option 1: Automated Startup (Recommended)

**Windows:**
```bash
startup.bat
```

**macOS/Linux:**
```bash
bash startup.sh
```

#### Option 2: Manual Startup

1. **Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your email configuration
npm run dev
```

The backend will start on `http://localhost:5000`

2. **Frontend Setup (in a new terminal):**
```bash
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🔐 Authentication

### Demo Accounts

The system auto-creates users on first login. Use these email patterns:

| Role | Email Pattern | Example |
|------|---------------|---------|
| Employee | emp* | emp@company.com |
| Manager | manager* | manager@company.com |
| Admin | admin* | admin@company.com |

**Password:** Any value (authentication is credential-based on first login)

### How It Works

1. User enters email and password
2. Backend checks if user exists:
   - If yes: Validates password
   - If no: Creates new user based on email pattern
3. Issues JWT token (valid for 24 hours)
4. Token stored in localStorage
5. Subsequent requests include token in Authorization header

## 📧 Email Triggers

### Setup Gmail SMTP

1. Enable 2-Factor Authentication on your Google account
2. Go to https://myaccount.google.com/apppasswords
3. Select "Mail" and "Windows Computer"
4. Generate an App Password
5. Copy to `backend/.env` as `SMTP_PASS`

### Email Events

| Event | Recipient | Template |
|-------|-----------|----------|
| Goal Submitted | Manager | Goal Approval |
| Goal Approved | Employee | Approval Notification |
| Goal Rejected | Employee | Rejection with Feedback |
| Feedback Submitted | Self | Submission Confirmation |
| Probation Alert | Manager | Status Update |
| Review Cycle Start | Team | Cycle Details |
| Flagged Feedback | Admin | Escalation Alert |

### Testing Email Triggers

1. Check backend terminal for email sending logs
2. View email logs at http://localhost:5000/api/users/emails/logs
3. Check `backend/data/emailLogs.json` for all sent emails
4. If SMTP not configured, emails are simulated

## 🔒 Authorization & Permissions

### Role Permissions

**Employee:**
- Create and manage own goals
- Submit self-feedback
- View own feedback
- Submit ratings in review cycles

**Manager:**
- All employee permissions
- Create and assign team goals
- Weight team goals
- Approve/reject team goals
- Submit manager feedback on team
- Initiate discussions
- View escalation alerts

**Admin:**
- All manager permissions
- Create company-wide goals
- View all goals and feedback
- Flag feedback items
- Trigger review cycles
- View compliance data
- Manage automation rules
- Monitor all activities
- Send weekly digests

### Permission Enforcement

Every API endpoint checks:
1. **Authentication:** Valid JWT token required
2. **Authorization:** User must have required permission or role
3. **Resource Ownership:** User can only access their own or assigned resources

## 📁 Project Structure

```
pms-app/
├── backend/                 # Node.js Express server
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth & RBAC middleware
│   ├── services/           # Email & Database services
│   ├── templates/          # Email templates
│   ├── data/               # JSON file storage
│   ├── utils/              # Permissions utilities
│   ├── server.js           # Entry point
│   ├── package.json
│   ├── .env.example
│   ├── .env                # Configuration (not in git)
│   └── README.md
├── src/                    # React frontend
│   ├── services/           # API client
│   ├── context/            # React contexts
│   ├── pages/              # Page components
│   ├── components/         # Reusable components
│   ├── App.jsx
│   └── main.jsx
├── public/                 # Static assets
├── package.json            # Frontend dependencies
├── vite.config.js          # Vite configuration
├── startup.sh              # Linux/Mac startup script
└── startup.bat             # Windows startup script
```

## API Documentation

### Authentication

#### Login
```
POST /api/auth/login
Body: { email, password }
Response: { token, user }
```

#### Signup
```
POST /api/auth/signup
Body: { email, password, name }
Response: { token, user }
```

### Goals

#### Create Goal
```
POST /api/goals
Headers: Authorization: Bearer <token>
Body: { title, description, assignedTo, category, weight, dueDate }
```

#### Submit for Approval
```
POST /api/goals/:id/submit
Triggers: Email to manager
```

#### Approve Goal
```
POST /api/goals/:id/approve
Triggers: Email to goal creator
Permission: approve_team_goals, approve_any_goal
```

#### Reject Goal
```
POST /api/goals/:id/reject
Body: { reason }
Triggers: Email to goal creator with reason
```

### Feedback

#### Submit Feedback
```
POST /api/feedback
Body: { formType, employeeId, content, rating }
Triggers: Email confirmation
```

#### Flag Feedback
```
POST /api/feedback/:id/flag
Body: { reason }
Triggers: Escalation email to admin
Permission: flag_feedback (admin only)
```

### Users

#### Get Profile
```
GET /api/users/profile
```

#### Update Profile
```
PUT /api/users/profile
Body: { name, department, bio }
```

#### Change Password
```
POST /api/users/change-password
Body: { currentPassword, newPassword }
Triggers: Confirmation email
```

## 🗄️ Database

Currently uses JSON file storage (`backend/data/`):
- `users.json` - User accounts with hashed passwords
- `goals.json` - Goal records
- `feedback.json` - Feedback submissions
- `emailLogs.json` - Email sending history
- `auditLogs.json` - System audit trail

### For Production

Replace JSON storage with a real database:

```javascript
// Example: MongoDB
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email: String,
    password: String,
    role: String,
    permissions: [String],
});

// Update database service to use Mongoose models
```

## 🔍 Audit Logging

Every significant action is logged:
- User login/logout
- Goal creation/updates/approvals
- Feedback submissions/flagging
- Permission-based access
- Email sending

Logs available at:
- Terminal (real-time)
- `backend/data/auditLogs.json` (persistent)

## 🆘 Troubleshooting

### Backend Won't Start
```bash
# Check if port 5000 is in use
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Change port in backend/.env
PORT=5001
```

### Email Not Sending
- Check SMTP credentials in `.env`
- Ensure Gmail App Password (not regular password)
- Check email logs: `backend/data/emailLogs.json`
- For testing, use simulated emails (no SMTP needed)

### Authentication Failed
- Clear browser localStorage: `localStorage.clear()`
- Check auth token: `localStorage.getItem('authToken')`
- Verify backend is running on port 5000

### CORS Errors
- Ensure `CLIENT_URL` in `backend/.env` matches frontend URL
- Frontend default: `http://localhost:5173`
- Backend default: `http://localhost:5000`

### Database Issues
- Check `backend/data/` folder exists
- Verify write permissions in the directory
- Reset by deleting JSON files (new ones will be created)

## 📖 Architecture

### Authentication Flow
```
User Login
    ↓
Backend validates credentials
    ↓
Creates JWT token
    ↓
Returns token to frontend
    ↓
Frontend stores in localStorage
    ↓
Subsequent requests include token
    ↓
Backend verifies token
```

### Email Trigger Flow
```
User Action (goal approval, feedback submit, etc.)
    ↓
Backend processes request
    ↓
Creates email log entry
    ↓
Sends email via SMTP (or simulates)
    ↓
Logs email event in database
    ↓
Returns response to frontend
```

### Authorization Flow
```
API Request with Token
    ↓
Middleware verifies token
    ↓
Extracts user and permissions
    ↓
Checks required permission
    ↓
Checks resource ownership
    ↓
Allows or denies access
```

## 🚀 Deployment

### To Deploy to Production

1. **Setup Database**
```bash
# Deploy MongoDB or PostgreSQL
# Update backend services to use real database
```

2. **Configure Environment**
```bash
# backend/.env
NODE_ENV=production
JWT_SECRET=<very_long_random_string>
SMTP_USER=<production_email>
SMTP_PASS=<production_app_password>
CLIENT_URL=<production_frontend_url>
```

3. **Build Frontend**
```bash
npm run build
# Outputs to dist/ folder
```

4. **Deploy Backend**
```bash
# Deploy to: Heroku, AWS Lambda, DigitalOcean, etc.
# Set environment variables
# Run: npm start
```

5. **Serve Frontend**
```bash
# Deploy dist/ to: Netlify, Vercel, AWS S3+CloudFront, etc.
```

## 📝 License

This project is built for demonstration and educational purposes.

## 🤝 Support

For issues or questions:
1. Check troubleshooting section
2. Review backend/data/auditLogs.json for errors
3. Check backend terminal for detailed logs
4. Verify all environment variables are set correctly
