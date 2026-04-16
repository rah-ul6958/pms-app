export function getEmailTemplate(templateName, data) {
    const templates = {
        goalApproval: goalApprovalTemplate,
        feedbackSubmitted: feedbackSubmittedTemplate,
        probationAlert: probationAlertTemplate,
        reviewCycle: reviewCycleTemplate,
        escalation: escalationTemplate,
        weeklyDigest: weeklyDigestTemplate,
        goalRejected: goalRejectedTemplate,
        probationWarning: probationWarningTemplate,
    };

    const template = templates[templateName];
    if (!template) {
        throw new Error(`Email template '${templateName}' not found`);
    }

    return template(data);
}

const baseTemplate = (title, content) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; }
        .content { background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0; }
        .footer { background: #f0f0f0; padding: 15px; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-top: 10px; }
        .alert { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 4px; margin: 10px 0; }
        .alert.danger { background: #f8d7da; border-color: #f5c6cb; color: #721c24; }
        .alert.success { background: #d4edda; border-color: #c3e6cb; color: #155724; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        table td { padding: 8px; border: 1px solid #ddd; }
        table th { background: #667eea; color: white; padding: 12px; text-align: left; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${title}</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Performance Management System</p>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p style="margin: 0; padding: 10px 0;">© 2026 Performance Management System. All rights reserved.</p>
            <p style="margin: 5px 0;">This is an automated email. Please do not reply directly.</p>
        </div>
    </div>
</body>
</html>
`;

const goalApprovalTemplate = (data) => baseTemplate(
    `Goal ${data.action === 'approved' ? '✅ Approved' : '⏳ Needs Review'}`,
    `
    <p>Hi ${data.userName},</p>
    <p>Your goal has been ${data.action === 'approved' ? 'approved' : 'reviewed and needs your attention'}.</p>
    
    <div style="background: white; padding: 15px; border-left: 4px solid #667eea; margin: 15px 0;">
        <strong>Goal Details:</strong><br>
        <strong>Title:</strong> ${data.goalTitle}<br>
        <strong>Description:</strong> ${data.goalDescription}<br>
        <strong>Status:</strong> <strong style="color: ${data.action === 'approved' ? '#28a745' : '#ffc107'}">${data.action.toUpperCase()}</strong>
    </div>

    <p>
        <a href="${data.link}" class="button">View Goal Details</a>
    </p>

    <p>If you have any questions, please contact your manager or the HR team.</p>
    <p>Best regards,<br>Performance Management System</p>
    `
);

const feedbackSubmittedTemplate = (data) => baseTemplate(
    `✅ Feedback Submitted`,
    `
    <p>Hi ${data.userName},</p>
    <p>Your ${data.feedbackType} feedback has been successfully submitted.</p>
    
    <div style="background: white; padding: 15px; border-left: 4px solid #28a745; margin: 15px 0;">
        <strong>Submission Details:</strong><br>
        <strong>Feedback Type:</strong> ${data.feedbackType}<br>
        <strong>Submitted Date:</strong> ${data.submittedDate}<br>
        <strong>Status:</strong> Received
    </div>

    <p>Your feedback has been recorded and will be reviewed by the relevant stakeholders.</p>

    <p>
        <a href="${data.link}" class="button">View Feedback</a>
    </p>

    <p>Thank you for your contribution to the performance management process.</p>
    `
);

const probationAlertTemplate = (data) => baseTemplate(
    `⚠️  Probation Period Update`,
    `
    <p>Hi ${data.userName},</p>
    <p>Here's an update on ${data.employeeName}'s probation period.</p>
    
    <div class="alert danger">
        <strong>Probation Status Update</strong><br>
        <strong>Employee:</strong> ${data.employeeName}<br>
        <strong>Current Day:</strong> Day ${data.day}<br>
        <strong>Status:</strong> ${data.status.toUpperCase()}<br>
        <strong>Period:</strong> ${data.startDate} to ${data.endDate}
    </div>

    <p>Please review and take appropriate action if needed.</p>

    <p>
        <a href="${data.link}" class="button">View Details</a>
    </p>
    `
);

const probationWarningTemplate = (data) => baseTemplate(
    `🚨 Probation Period Critical Alert`,
    `
    <p>Hi ${data.userName},</p>
    <p><strong>Action Required:</strong> ${data.employeeName} may not meet probation requirements.</p>
    
    <div class="alert danger">
        <strong>Critical Alert</strong><br>
        <strong>Employee:</strong> ${data.employeeName}<br>
        <strong>Days Remaining:</strong> ${data.daysRemaining}<br>
        <strong>Current Assessment:</strong> ${data.assessment}<br>
        <strong>Required Action:</strong> ${data.requiredAction}
    </div>

    <p>Please contact HR immediately to discuss appropriate steps.</p>

    <p>
        <a href="${data.link}" class="button">View Probation Details</a>
    </p>
    `
);

const reviewCycleTemplate = (data) => baseTemplate(
    `📋 Review Cycle: ${data.cycleName}`,
    `
    <p>Hi ${data.userName},</p>
    <p>A new review cycle has started. Please review the details below.</p>
    
    <table>
        <tr>
            <th>Detail</th>
            <th>Value</th>
        </tr>
        <tr>
            <td>Cycle Name</td>
            <td>${data.cycleName}</td>
        </tr>
        <tr>
            <td>Start Date</td>
            <td>${data.startDate}</td>
        </tr>
        <tr>
            <td>End Date</td>
            <td>${data.endDate}</td>
        </tr>
        <tr>
            <td>Pending Tasks</td>
            <td>${data.taskCount}</td>
        </tr>
    </table>

    <p>Please complete all required tasks by the end date.</p>

    <p>
        <a href="${data.link}" class="button">View Review Cycle</a>
    </p>
    `
);

const escalationTemplate = (data) => baseTemplate(
    `🚨 Escalation Alert`,
    `
    <p>An escalation has been triggered in the system.</p>
    
    <div class="alert danger">
        <strong>Escalation Details:</strong><br>
        <strong>Reason:</strong> ${data.reason}<br>
        <strong>Affected User:</strong> ${data.affectedUser}<br>
        <strong>Severity:</strong> <strong>${data.severity.toUpperCase()}</strong><br>
        <strong>Timestamp:</strong> ${data.timestamp}
    </div>

    <div style="background: #f0f0f0; padding: 10px; border-radius: 4px; margin: 10px 0;">
        <strong>Details:</strong><br>
        ${data.details}
    </div>

    <p><strong>Immediate Action Required</strong></p>

    <p>
        <a href="${data.link}" class="button">Review Escalation</a>
    </p>
    `
);

const goalRejectedTemplate = (data) => baseTemplate(
    `⛔ Goal Rejected - Action Required`,
    `
    <p>Hi ${data.userName},</p>
    <p>Your goal submission has been rejected and requires revision.</p>
    
    <div class="alert danger">
        <strong>Goal Rejected</strong><br>
        <strong>Title:</strong> ${data.goalTitle}<br>
        <strong>Reason:</strong> ${data.reason}
    </div>

    <p><strong>Required Changes:</strong></p>
    <div style="background: #f9f9f9; padding: 10px; border-left: 3px solid #dc3545;">
        ${data.feedback}
    </div>

    <p>Please revise your goal and resubmit.</p>

    <p>
        <a href="${data.link}" class="button">Edit Goal</a>
    </p>
    `
);

const weeklyDigestTemplate = (data) => baseTemplate(
    `📊 Weekly Performance Digest`,
    `
    <p>Hi ${data.userName},</p>
    <p>Here's your performance summary for this week:</p>
    
    <table>
        <tr>
            <th>Metric</th>
            <th>Count</th>
        </tr>
        <tr>
            <td>Pending Goals</td>
            <td>${data.pendingGoals}</td>
        </tr>
        <tr>
            <td>Completed Goals</td>
            <td>${data.completedGoals}</td>
        </tr>
        <tr>
            <td>Pending Feedback</td>
            <td>${data.pendingFeedback}</td>
        </tr>
    </table>

    <p><strong>Recent Activity:</strong></p>
    <ul>
        ${data.recentActivity.map(activity => `<li>${activity}</li>`).join('')}
    </ul>

    <p>
        <a href="${data.link}" class="button">View Dashboard</a>
    </p>

    <p>Have a great week!</p>
    `
);
