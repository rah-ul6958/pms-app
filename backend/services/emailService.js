import nodemailer from 'nodemailer';
import database from './database.js';
import { getEmailTemplate } from './emailTemplates.js';

class EmailService {
    constructor() {
        this.transporter = null;
        this.initializeTransporter();
    }

    initializeTransporter() {
        // Create transporter
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        // Verify connection on initialization
        this.transporter.verify((error, _success) => {
            if (error) {
                console.error('Email service configuration error:', error.message);
                console.log('⚠️  Email service is not configured. Set SMTP credentials in .env');
            } else {
                console.log('✅ Email service is ready');
            }
        });
    }

    async sendEmail(to, subject, template, data) {
        try {
            const html = getEmailTemplate(template, data);

            const mailOptions = {
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to,
                subject,
                html,
            };

            const info = await this.transporter.sendMail(mailOptions);

            // Log email sent
            const emailLog = {
                id: Date.now().toString(),
                recipientEmail: to,
                recipientId: data.userId,
                subject,
                type: template,
                status: 'sent',
                sentDate: new Date().toISOString(),
                messageId: info.messageId,
            };

            database.createEmailLog(emailLog);

            console.log(`📧 Email sent to ${to} (${subject})`);
            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('Error sending email:', error.message);

            // Log failed email
            const emailLog = {
                id: Date.now().toString(),
                recipientEmail: to,
                recipientId: data.userId,
                subject,
                type: template,
                status: 'failed',
                sentDate: new Date().toISOString(),
                error: error.message,
            };

            database.createEmailLog(emailLog);

            // If SMTP not configured, simulate the email
            if (error.message.includes('connect ECONNREFUSED')) {
                console.log(`📧 [SIMULATED] Email to ${to}: ${subject}`);
                return { success: true, simulated: true, messageId: 'sim-' + Date.now() };
            }

            return { success: false, error: error.message };
        }
    }

    async sendGoalApprovalEmail(user, goal, action) {
        const subject = `Goal ${action === 'approved' ? 'Approved' : 'Needs Review'}: ${goal.title}`;
        const data = {
            userId: user.id,
            userName: user.name,
            goalTitle: goal.title,
            goalDescription: goal.description,
            action,
            link: `${process.env.CLIENT_URL}/goals/${goal.id}`,
        };

        return this.sendEmail(user.email, subject, 'goalApproval', data);
    }

    async sendFeedbackSubmittedEmail(user, feedback) {
        const subject = `Feedback Submitted: ${feedback.formType}`;
        const data = {
            userId: user.id,
            userName: user.name,
            feedbackType: feedback.formType,
            submittedDate: new Date().toLocaleDateString(),
            link: `${process.env.CLIENT_URL}/feedback/${feedback.id}`,
        };

        return this.sendEmail(user.email, subject, 'feedbackSubmitted', data);
    }

    async sendProbationAlertEmail(user, probationRecord) {
        const subject = `⚠️  Probation Period Update: ${probationRecord.employeeName}`;
        const data = {
            userId: user.id,
            userName: user.name,
            employeeName: probationRecord.employeeName,
            day: probationRecord.currentDay,
            status: probationRecord.status,
            startDate: probationRecord.startDate,
            endDate: probationRecord.endDate,
            link: `${process.env.CLIENT_URL}/probation/${probationRecord.id}`,
        };

        return this.sendEmail(user.email, subject, 'probationAlert', data);
    }

    async sendReviewCycleEmail(user, cycle) {
        const subject = `📋 Review Cycle: ${cycle.name}`;
        const data = {
            userId: user.id,
            userName: user.name,
            cycleName: cycle.name,
            startDate: cycle.startDate,
            endDate: cycle.endDate,
            taskCount: cycle.taskCount || 0,
            link: `${process.env.CLIENT_URL}/review-cycles/${cycle.id}`,
        };

        return this.sendEmail(user.email, subject, 'reviewCycle', data);
    }

    async sendEscalationEmail(adminEmail, escalationDetails) {
        const subject = `🚨 Escalation Alert: ${escalationDetails.reason}`;
        const data = {
            reason: escalationDetails.reason,
            affectedUser: escalationDetails.affectedUser,
            severity: escalationDetails.severity,
            details: escalationDetails.details,
            timestamp: new Date().toLocaleString(),
            link: `${process.env.CLIENT_URL}/escalations/${escalationDetails.id}`,
        };

        return this.sendEmail(adminEmail, subject, 'escalation', data);
    }

    async sendWeeklyDigest(user, digestData) {
        const subject = `📊 Weekly PMS Digest - Week of ${new Date().toLocaleDateString()}`;
        const data = {
            userId: user.id,
            userName: user.name,
            pendingGoals: digestData.pendingGoals || 0,
            completedGoals: digestData.completedGoals || 0,
            pendingFeedback: digestData.pendingFeedback || 0,
            recentActivity: digestData.recentActivity || [],
            link: `${process.env.CLIENT_URL}/dashboard`,
        };

        return this.sendEmail(user.email, subject, 'weeklyDigest', data);
    }
}

export default new EmailService();
