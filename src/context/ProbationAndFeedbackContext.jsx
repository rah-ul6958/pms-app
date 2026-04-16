import { createContext, useState, useContext } from "react";
import {
    probationData,
    feedbackSubmissions,
    goalSubmissions,
    emailTriggerLogs,
    reviewCycles,
    feedbackTemplates
} from "../data/mockData";
import {
    calculateProbationTriggerDate,
    getProbationReminderDates,
    shouldEscalateGoalApproval,
    getNextReviewCycleTrigger,
    getReviewCycleReminderDates,
    getAutomationMetrics,
} from "../utils/automationRules";

const ProbationAndFeedbackContext = createContext();

export const ProbationAndFeedbackProvider = ({ children }) => {
    const [probationRecords, setProbationRecords] = useState(probationData);
    const [feedbackData, setFeedbackData] = useState(feedbackSubmissions);
    const [goalApprovals, setGoalApprovals] = useState(goalSubmissions);
    const [emailLogs, setEmailLogs] = useState(emailTriggerLogs);
    const [cycles, setCycles] = useState(reviewCycles);
    const [loading, setLoading] = useState(false);

    // Probation Management
    const updateProbationStatus = async (probationId, checkpoint, newStatus) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            setProbationRecords(
                probationRecords.map((record) =>
                    record.id === probationId
                        ? {
                            ...record,
                            [`day${checkpoint}Status`]: newStatus,
                            progressNotes: "Status updated",
                        }
                        : record
                )
            );
        } finally {
            setLoading(false);
        }
    };

    // Submit feedback
    const submitFeedback = async (formData) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const newSubmission = {
                id: Date.now(),
                ...formData,
                status: "submitted",
                submittedDate: new Date().toISOString().split('T')[0],
            };
            setFeedbackData([...feedbackData, newSubmission]);

            // Log email trigger
            const emailLog = {
                id: Date.now(),
                type: "feedback_submitted",
                employeeId: formData.employeeId,
                employeeName: formData.submittedBy,
                sentDate: new Date().toISOString().split('T')[0],
                status: "sent",
                recipientEmail: `${formData.submittedBy.toLowerCase()}@pms.com`,
            };
            setEmailLogs([...emailLogs, emailLog]);

            return newSubmission;
        } finally {
            setLoading(false);
        }
    };

    // Approve or reject goal
    const approveGoal = async (goalId, approved, notes) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            setGoalApprovals(
                goalApprovals.map((goal) =>
                    goal.id === goalId
                        ? {
                            ...goal,
                            status: approved ? "approved" : "rejected",
                            approvalNotes: notes,
                            approvedBy: "Admin/Manager",
                        }
                        : goal
                )
            );
        } finally {
            setLoading(false);
        }
    };

    // Trigger probation emails with reminder schedule
    const triggerProbationEmails = async (checkpoint) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const newLogs = [];

            probationRecords.forEach((record) => {
                const joinDate = new Date(record.startDate);
                const triggerDate = calculateProbationTriggerDate(joinDate, checkpoint);
                const reminders = getProbationReminderDates(joinDate, checkpoint);

                // Initial trigger email
                newLogs.push({
                    id: Date.now() + Math.random(),
                    type: `probation_day${checkpoint}`,
                    employeeId: record.employeeId,
                    employeeName: record.employeeName,
                    email: `${record.employeeName.toLowerCase()}@pms.com`,
                    sent: triggerDate,
                    status: "sent",
                    recipients: ["employee", "manager"],
                    template: "probation_checkpoint",
                });

                // Reminder emails (to employee and manager)
                reminders.employeeManagerReminders.forEach((reminderDate, idx) => {
                    newLogs.push({
                        id: Date.now() + Math.random(),
                        type: `probation_day${checkpoint}_reminder`,
                        employeeId: record.employeeId,
                        employeeName: record.employeeName,
                        email: `${record.employeeName.toLowerCase()}@pms.com`,
                        sent: reminderDate,
                        status: "sent",
                        recipients: ["employee", "manager"],
                        template: "probation_reminder",
                        reminderNumber: idx + 1,
                    });
                });

                // Escalation email (to admin) if not completed
                newLogs.push({
                    id: Date.now() + Math.random(),
                    type: `probation_day${checkpoint}_escalation`,
                    employeeId: record.employeeId,
                    employeeName: record.employeeName,
                    email: "admin@pms.com",
                    sent: reminders.adminEscalation,
                    status: "sent",
                    recipients: ["admin"],
                    template: "probation_escalation",
                });
            });

            setEmailLogs([...emailLogs, ...newLogs]);
            return newLogs;
        } finally {
            setLoading(false);
        }
    };

    // Trigger review cycle emails with scheduled reminders
    const triggerReviewCycleEmails = async (cycleId, cycleType = 'BI_ANNUAL_CYCLE') => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const newLogs = [];

            const triggerDate = getNextReviewCycleTrigger(cycleType);
            const reminders = getReviewCycleReminderDates(triggerDate, cycleType);

            // Initial trigger
            newLogs.push({
                id: Date.now() + Math.random(),
                type: "review_cycle_start",
                sent: triggerDate,
                status: "sent",
                recipients: ["employee", "manager"],
                template: "review_cycle_start",
                cycleType,
            });

            // Employee/Manager reminder on 5th
            newLogs.push({
                id: Date.now() + Math.random(),
                type: "review_cycle_reminder_1",
                sent: reminders.employeeManagerReminder1,
                status: "sent",
                recipients: ["employee", "manager"],
                template: "review_cycle_reminder",
                cycleType,
            });

            // Employee/Manager reminder on 15th
            newLogs.push({
                id: Date.now() + Math.random(),
                type: "review_cycle_reminder_2",
                sent: reminders.employeeManagerReminder2,
                status: "sent",
                recipients: ["employee", "manager"],
                template: "review_cycle_reminder",
                cycleType,
            });

            // Admin reminder on 22nd
            newLogs.push({
                id: Date.now() + Math.random(),
                type: "review_cycle_admin_reminder",
                sent: reminders.adminReminder,
                status: "sent",
                recipients: ["admin"],
                template: "review_cycle_admin_reminder",
                cycleType,
            });

            setCycles(
                cycles.map((cycle) =>
                    cycle.id === cycleId
                        ? {
                            ...cycle,
                            emailsSent: true,
                            lastReminders: newLogs,
                        }
                        : cycle
                )
            );

            setEmailLogs([...emailLogs, ...newLogs]);
            return newLogs;
        } finally {
            setLoading(false);
        }
    };

    // Check and auto-escalate pending goal approvals
    const checkGoalApprovalEscalation = async () => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const today = new Date().toISOString().split('T')[0];
            const escalatedGoals = [];

            setGoalApprovals(
                goalApprovals.map((goal) => {
                    if (goal.status === 'pending' && shouldEscalateGoalApproval(goal.submissionDate, today)) {
                        // Add escalation email log
                        const escalationLog = {
                            id: Date.now() + Math.random(),
                            type: "goal_approval_escalation",
                            goalId: goal.id,
                            goalTitle: goal.description,
                            employeeName: goal.employeeName,
                            sent: today,
                            status: "sent",
                            recipients: ["admin"],
                            template: "goal_approval_escalation",
                            reason: "5+ business days without approval",
                        };

                        setEmailLogs((prev) => [...prev, escalationLog]);
                        escalatedGoals.push(goal.id);

                        return {
                            ...goal,
                            escalated: true,
                            escalationDate: today,
                        };
                    }
                    return goal;
                })
            );

            return escalatedGoals;
        } finally {
            setLoading(false);
        }
    };

    // Send goal approval/rejection notification to employee
    const notifyGoalDecision = async (goalId, decision, notes) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const goal = goalApprovals.find((g) => g.id === goalId);

            if (goal && decision) {
                const emailLog = {
                    id: Date.now(),
                    type: decision === 'approved' ? 'goal_approved' : 'goal_rejected',
                    goalId: goalId,
                    goalTitle: goal.description,
                    employeeEmail: `${goal.employeeName.toLowerCase()}@pms.com`,
                    sent: new Date().toISOString().split('T')[0],
                    status: "sent",
                    recipients: ["employee"],
                    template: decision === 'approved' ? 'goal_approved' : 'goal_rejected',
                    approvalNotes: notes,
                };

                setEmailLogs([...emailLogs, emailLog]);
            }
        } finally {
            setLoading(false);
        }
    };

    // Get pending submissions count
    const getPendingStats = () => {
        const pendingFeedback = feedbackData.filter((f) => f.status === "in_progress").length;
        const pendingGoals = goalApprovals.filter((g) => g.status === "pending").length;
        const pendingProbation = probationRecords.filter(
            (p) => p.day60Status === "pending" || p.day90Status === "pending"
        ).length;

        return {
            pendingFeedback,
            pendingGoals,
            pendingProbation,
            totalPending: pendingFeedback + pendingGoals + pendingProbation,
        };
    };

    // Get submission trend analysis
    const getTrendAnalysis = () => {
        const totalSubmissions = feedbackData.length;
        const submittedCount = feedbackData.filter((f) => f.status === "submitted").length;
        const submissionRate = totalSubmissions > 0 ? Math.round((submittedCount / totalSubmissions) * 100) : 0;

        const approvedGoals = goalApprovals.filter((g) => g.status === "approved").length;
        const rejectedGoals = goalApprovals.filter((g) => g.status === "rejected").length;
        const totalGoals = goalApprovals.length;

        return {
            submissionRate,
            totalSubmissions,
            submittedCount,
            approvedGoals,
            rejectedGoals,
            totalGoals,
            totalEmails: emailLogs.length,
            emailsSent: emailLogs.filter((e) => e.status === "sent").length,
            emailsQueued: emailLogs.filter((e) => e.status === "queued").length,
        };
    };

    // Get automation metrics for dashboard
    const getAutomationStatus = () => {
        return getAutomationMetrics(probationRecords, goalApprovals, emailLogs);
    };

    const value = {
        probationRecords,
        feedbackData,
        goalApprovals,
        emailLogs,
        cycles,
        loading,
        feedbackTemplates,
        updateProbationStatus,
        submitFeedback,
        approveGoal,
        triggerProbationEmails,
        triggerReviewCycleEmails,
        checkGoalApprovalEscalation,
        notifyGoalDecision,
        getPendingStats,
        getTrendAnalysis,
        getAutomationStatus,
    };

    return (
        <ProbationAndFeedbackContext.Provider value={value}>
            {children}
        </ProbationAndFeedbackContext.Provider>
    );
};

export const useProbationAndFeedback = () => {
    const context = useContext(ProbationAndFeedbackContext);
    if (!context) {
        throw new Error("useProbationAndFeedback must be used within ProbationAndFeedbackProvider");
    }
    return context;
};
