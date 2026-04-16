# PMS Backend - Setup Guide

## Installation

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the email configuration with your Gmail credentials

## Email Configuration (Gmail)

### Setting up Gmail SMTP:

1. Enable 2-Factor Authentication on your Google account
2. Go to https://myaccount.google.com/apppasswords
3. Select "Mail" and "Windows Computer" (or your device)
4. Generate an App Password
5. Copy the generated password and paste it as `SMTP_PASS` in `.env`

### Alternative Email Services:

If you don't want to set up Gmail, the backend will simulate email sending when SMTP is not configured.

## Running the Backend

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Documentation

### Authentication Endpoints

#### POST `/api/auth/login`
Login with email and password
```json
{
  "email": "user@company.com",
  "password": "password123"
}
```

#### POST `/api/auth/signup`
Create a new account
```json
{
  "email": "newuser@company.com",
  "password": "password123",
  "name": "Your Name"
}
```

#### GET `/api/auth/verify`
Verify token validity

#### POST `/api/auth/logout`
Logout (token revocation)

### Goals Endpoints

- `POST /api/goals` - Create goal
- `GET /api/goals` - Get user's goals
- `GET /api/goals/:id` - Get goal by ID
- `PUT /api/goals/:id` - Update goal
- `POST /api/goals/:id/submit` - Submit goal for approval
- `POST /api/goals/:id/approve` - Approve goal
- `POST /api/goals/:id/reject` - Reject goal

### Feedback Endpoints

- `POST /api/feedback` - Submit feedback
- `GET /api/feedback` - Get user's feedback
- `GET /api/feedback/all` - Get all feedback (admin only)
- `GET /api/feedback/:id` - Get feedback by ID
- `PUT /api/feedback/:id` - Update feedback
- `POST /api/feedback/:id/flag` - Flag feedback (admin only)

### Users Endpoints

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/team/members` - Get team members (manager only)
- `POST /api/users/change-password` - Change password
- `GET /api/users/emails/logs` - Get email logs

## Demo Accounts

The backend will auto-create users on first login:

- **Employee**: emp@company.com (any password)
- **Manager**: manager@company.com (any password)
- **Admin**: admin@company.com (any password)

## Database

Currently uses JSON file storage in the `backend/data/` folder:
- `users.json` - User accounts
- `goals.json` - Goals
- `feedback.json` - Feedback submissions
- `emailLogs.json` - Email sending logs
- `auditLogs.json` - System audit logs

For production, replace with a real database (MongoDB, PostgreSQL, etc.)

## Features

✅ JWT-based authentication
✅ Role-based authorization (Employee, Manager, Admin)
✅ Email triggers for key events
✅ Goal approval workflow
✅ Feedback submission and flagging
✅ Audit logging
✅ Permission-based access control

## Troubleshooting

### Email not sending?
- Check your SMTP credentials in `.env`
- Ensure 2FA is enabled on Gmail
- Verify the App Password is correct
- Check email logs in `backend/data/emailLogs.json`

### Port already in use?
- Change the `PORT` in `.env` to a different port (e.g., 5001)

### CORS errors?
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Frontend is running on `http://localhost:5173`
