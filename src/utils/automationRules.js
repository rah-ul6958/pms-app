/**
 * Automation Rules for PMS
 * Handles calculation of trigger dates, reminder schedules, and escalation logic
 */

// Working day calculation (excludes weekends and basic holidays)
const HOLIDAYS = [
    '2026-01-01', // New Year
    '2026-07-04', // Independence Day
    '2026-12-25', // Christmas
];

export const isWorkingDay = (date) => {
    const day = date.getDay();
    const dateStr = date.toISOString().split('T')[0];
    // Exclude weekends (0=Sunday, 6=Saturday) and holidays
    return day !== 0 && day !== 6 && !HOLIDAYS.includes(dateStr);
};

export const addWorkingDays = (startDate, days) => {
    let current = new Date(startDate);
    let added = 0;

    while (added < days) {
        current.setDate(current.getDate() + 1);
        if (isWorkingDay(current)) {
            added++;
        }
    }

    return current;
};

export const getWorkingDaysBetween = (startDate, endDate) => {
    let count = 0;
    let current = new Date(startDate);

    while (current < endDate) {
        if (isWorkingDay(current)) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }

    return count;
};

/**
 * Automation Rules Configuration
 */
export const AUTOMATION_RULES = {
    PROBATION_DAY_30: {
        triggerDays: 30,
        reminderSchedule: {
            initial: 0,      // Send on day 30
            reminders: [2, 4, 6], // +2d, +4d, +6d
            escalation: 7,   // escalate to admin at +7d
        },
        recipients: ['employee', 'manager'],
        escalationRecipients: ['admin'],
    },
    PROBATION_DAY_60: {
        triggerDays: 60,
        reminderSchedule: {
            initial: 0,
            reminders: [2, 4, 6],
            escalation: 7,
        },
        recipients: ['employee', 'manager'],
        escalationRecipients: ['admin'],
    },
    PROBATION_DAY_90: {
        triggerDays: 90,
        reminderSchedule: {
            initial: 0,
            reminders: [2, 4, 6],
            escalation: 7,
        },
        recipients: ['employee', 'manager'],
        escalationRecipients: ['admin'],
    },
    BI_ANNUAL_CYCLE: {
        triggerMonths: [2, 8], // Feb 1 and Aug 1
        reminderSchedule: {
            initial: 0,
            reminders: [5, 15], // 5th and 15th
            escalation: 22,     // Admin gets reminder on 22nd
        },
        recipients: ['employee', 'manager'],
        escalationRecipients: ['admin'],
    },
    QUARTERLY_CYCLE: {
        triggerMonths: [1, 4, 7, 10], // 1st of Jan, Apr, Jul, Oct
        reminderSchedule: {
            initial: 0,
            reminders: [5, 15],
            escalation: 22,
        },
        recipients: ['employee', 'manager'],
        escalationRecipients: ['admin'],
    },
    GOAL_APPROVAL: {
        autoEscalationDays: 5, // business days
        recipients: ['manager', 'admin'],
        escalationRecipients: ['admin'],
    },
};

/**
 * Calculate when a probation checkpoint should trigger
 */
export const calculateProbationTriggerDate = (dateOfJoining, checkpointDay) => {
    const startDate = new Date(dateOfJoining);
    return addWorkingDays(startDate, checkpointDay);
};

/**
 * Get reminder dates for a probation checkpoint
 */
export const getProbationReminderDates = (dateOfJoining, checkpointDay) => {
    const triggerDate = calculateProbationTriggerDate(dateOfJoining, checkpointDay);
    const rule = AUTOMATION_RULES[`PROBATION_DAY_${checkpointDay}`];

    const reminders = {
        initialTrigger: triggerDate,
        employeeManagerReminders: rule.reminderSchedule.reminders.map((days) => {
            const date = new Date(triggerDate);
            let added = 0;
            while (added < days) {
                date.setDate(date.getDate() + 1);
                if (isWorkingDay(date)) {
                    added++;
                }
            }
            return date;
        }),
        adminEscalation: (() => {
            const date = new Date(triggerDate);
            let added = 0;
            while (added < rule.reminderSchedule.escalation) {
                date.setDate(date.getDate() + 1);
                if (isWorkingDay(date)) {
                    added++;
                }
            }
            return date;
        })(),
    };

    return reminders;
};

/**
 * Check if a goal approval should be auto-escalated
 */
export const shouldEscalateGoalApproval = (submissionDate, currentDate) => {
    const submitted = new Date(submissionDate);
    const today = new Date(currentDate);
    const workingDaysPassed = getWorkingDaysBetween(submitted, today);

    return workingDaysPassed >= AUTOMATION_RULES.GOAL_APPROVAL.autoEscalationDays;
};

/**
 * Get next trigger date for review cycles
 */
export const getNextReviewCycleTrigger = (cycleType) => {
    const today = new Date();
    const rule = AUTOMATION_RULES[cycleType];

    if (!rule.triggerMonths) return null;

    let nextTrigger = new Date(today.getFullYear(), rule.triggerMonths[0] - 1, 1);

    // If this year's cycle already passed, get next year's
    if (nextTrigger < today) {
        const nextMonth = rule.triggerMonths.find((m) => m > today.getMonth() + 1);
        if (nextMonth) {
            nextTrigger = new Date(today.getFullYear(), nextMonth - 1, 1);
        } else {
            nextTrigger = new Date(today.getFullYear() + 1, rule.triggerMonths[0] - 1, 1);
        }
    }

    return nextTrigger;
};

/**
 * Get reminder dates for review cycle
 */
export const getReviewCycleReminderDates = (triggerDate, cycleType) => {
    const _rule = AUTOMATION_RULES[cycleType];

    return {
        employeeManagerReminder1: new Date(triggerDate.getFullYear(), triggerDate.getMonth(), 5),
        employeeManagerReminder2: new Date(triggerDate.getFullYear(), triggerDate.getMonth(), 15),
        adminReminder: new Date(triggerDate.getFullYear(), triggerDate.getMonth(), 22),
    };
};

/**
 * Generate automation event for a specific trigger
 */
export const generateAutomationEvent = (triggerType, data) => {
    const eventTypes = {
        PROBATION_TRIGGER: {
            subject: `Probation Day ${data.day} Review - ${data.employeeName}`,
            recipients: data.recipients,
            template: 'probation_checkpoint',
        },
        PROBATION_REMINDER: {
            subject: `Reminder: Probation Day ${data.day} Review - ${data.employeeName}`,
            recipients: data.recipients,
            template: 'probation_reminder',
        },
        REVIEW_CYCLE_TRIGGER: {
            subject: `${data.cycleType} Review Cycle Initiated`,
            recipients: data.recipients,
            template: 'review_cycle_start',
        },
        REVIEW_CYCLE_REMINDER: {
            subject: `Reminder: ${data.cycleType} Review - Due Soon`,
            recipients: data.recipients,
            template: 'review_cycle_reminder',
        },
        GOAL_APPROVAL_REMINDER: {
            subject: `Goal Approval Pending: ${data.goalTitle}`,
            recipients: data.recipients,
            template: 'goal_approval_reminder',
        },
        GOAL_APPROVAL_ESCALATION: {
            subject: `ESCALATED: Goal Approval Pending - ${data.goalTitle}`,
            recipients: data.recipients,
            template: 'goal_approval_escalation',
        },
        GOAL_APPROVED: {
            subject: `Goal Approved: ${data.goalTitle}`,
            recipients: [data.employeeEmail],
            template: 'goal_approved',
        },
        GOAL_REJECTED: {
            subject: `Goal Rejected: ${data.goalTitle}`,
            recipients: [data.employeeEmail],
            template: 'goal_rejected',
        },
    };

    return eventTypes[triggerType] || null;
};

/**
 * Calculate automation metrics for dashboard
 */
export const getAutomationMetrics = (probationRecords, goalApprovals, emailLogs) => {
    const today = new Date();

    // Upcoming probation triggers
    const upcomingProbation = probationRecords.map((record) => {
        const joinDate = new Date(record.startDate);
        return {
            employee: record.employeeName,
            day30: calculateProbationTriggerDate(joinDate, 30),
            day60: calculateProbationTriggerDate(joinDate, 60),
            day90: calculateProbationTriggerDate(joinDate, 90),
        };
    });

    // Overdue goal approvals (>5 business days)
    const overdueApprovals = goalApprovals.filter((goal) => {
        if (goal.status !== 'pending') return false;
        return shouldEscalateGoalApproval(goal.submissionDate, today);
    });

    // Email statistics
    const totalEmails = emailLogs.length;
    const sentEmails = emailLogs.filter((e) => e.status === 'sent').length;
    const queuedEmails = emailLogs.filter((e) => e.status === 'queued').length;
    const failedEmails = emailLogs.filter((e) => e.status === 'failed').length;

    return {
        upcomingProbation,
        overdueApprovals,
        emailMetrics: {
            total: totalEmails,
            sent: sentEmails,
            queued: queuedEmails,
            failed: failedEmails,
            deliveryRate: totalEmails > 0 ? Math.round((sentEmails / totalEmails) * 100) : 0,
        },
    };
};
