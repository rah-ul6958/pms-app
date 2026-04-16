// Mock Teams Data
export const teams = [
    {
        id: 1,
        name: "Engineering",
        members: 8,
        lead: "Alice Johnson",
    },
    {
        id: 2,
        name: "Product",
        members: 5,
        lead: "Bob Smith",
    },
    {
        id: 3,
        name: "Design",
        members: 4,
        lead: "Carol White",
    },
];

// Mock Employees Data
export const employees = [
    {
        id: 1,
        name: "John Doe",
        email: "john@pms.com",
        role: "employee",
        department: "Engineering",
        avatar: "https://i.pravatar.cc/150?img=1",
        performance: 85,
    },
    {
        id: 2,
        name: "Jane Smith",
        email: "jane@pms.com",
        role: "employee",
        department: "Design",
        avatar: "https://i.pravatar.cc/150?img=2",
        performance: 90,
    },
    {
        id: 3,
        name: "Mike Johnson",
        email: "mike@pms.com",
        role: "manager",
        department: "Engineering",
        avatar: "https://i.pravatar.cc/150?img=3",
        performance: 88,
    },
];

// Mock Reviews Data
export const reviews = [
    {
        id: 1,
        employeeId: 1,
        reviewerName: "Mike Johnson",
        rating: 4.5,
        date: "2024-04-10",
        feedback: "Great performance this quarter",
    },
    {
        id: 2,
        employeeId: 2,
        reviewerName: "Mike Johnson",
        rating: 5,
        date: "2024-04-12",
        feedback: "Excellent work on the design system",
    },
];

// Mock Notifications Data
export const notifications = [
    {
        id: 1,
        type: "goal_created",
        message: "New goal assigned to you",
        read: false,
        timestamp: new Date(Date.now() - 3600000),
    },
    {
        id: 2,
        type: "review_requested",
        message: "Your review is requested",
        read: false,
        timestamp: new Date(Date.now() - 7200000),
    },
    {
        id: 3,
        type: "goal_updated",
        message: "Goal 'Build PMS UI' has been updated",
        read: true,
        timestamp: new Date(Date.now() - 86400000),
    },
];

// Company-Level Goals (Cascading)
export const companyGoals = [
    {
        id: 1,
        title: "Increase Product Quality",
        description: "Reduce bug reports by 40%",
        owner: "Admin",
        progress: 65,
        deadline: "2026-12-31",
        keyResults: [
            "Automated testing coverage > 80%",
            "Bug resolution time < 24 hours",
            "Customer satisfaction > 4.5/5",
        ],
    },
    {
        id: 2,
        title: "Improve Team Productivity",
        description: "Automate 30% of repetitive tasks",
        owner: "Admin",
        progress: 45,
        deadline: "2026-09-30",
        keyResults: [
            "Tools deployed: 5+",
            "Time saved: 50+ hours/week",
            "Employee satisfaction: improved",
        ],
    },
];

// Employee Probation Data (30/60/90 days)
export const probationData = [
    {
        id: 1,
        employeeId: 1,
        employeeName: "John Doe",
        startDate: "2026-02-15",
        probationDays: 90,
        day30Status: "completed",
        day60Status: "pending",
        day90Status: "pending",
        nextCheckpoint: "Day 60",
        nextCheckpointDate: "2026-04-16",
        progressNotes: "Excellent progress on assigned tasks",
    },
    {
        id: 2,
        employeeId: 2,
        employeeName: "Jane Smith",
        startDate: "2026-01-10",
        probationDays: 90,
        day30Status: "completed",
        day60Status: "completed",
        day90Status: "pending",
        nextCheckpoint: "Day 90",
        nextCheckpointDate: "2026-04-11",
        progressNotes: "Outstanding performance on all metrics",
    },
];

// Feedback Form Templates
export const feedbackTemplates = {
    employee: [
        { id: 1, name: "Self-Assessment", fields: ["Strengths", "Challenges", "Growth Areas"] },
        { id: 2, name: "Goal Progress", fields: ["Progress Update", "Blockers", "Next Steps"] },
    ],
    manager: [
        { id: 1, name: "Performance Review", fields: ["Technical Skills", "Soft Skills", "Leadership", "Areas for Growth"] },
        { id: 2, name: "Goal Approval", fields: ["Alignment with Company Goals", "Realistic Timeline", "Success Metrics"] },
    ],
    admin: [
        { id: 1, name: "Probation Review", fields: ["Role Fit", "Performance Level", "Culture Alignment", "Recommendation"] },
        { id: 2, name: "Team Assessment", fields: ["Team Performance", "Gaps", "Improvements"] },
    ],
};

// Feedback Submissions
export const feedbackSubmissions = [
    {
        id: 1,
        employeeId: 1,
        submittedBy: "John Doe",
        formType: "Self-Assessment",
        status: "submitted",
        submittedDate: "2026-04-10",
        responses: {
            "Strengths": "Good communication, strong problem-solving",
            "Challenges": "Time management in urgent situations",
            "Growth Areas": "Advanced React patterns, system design",
        },
    },
    {
        id: 2,
        employeeId: 1,
        submittedBy: "Mike Johnson",
        formType: "Performance Review",
        status: "in_progress",
        submittedDate: null,
        responses: {},
    },
];

// Goal Submission (for approval)
export const goalSubmissions = [
    {
        id: 1,
        employeeId: 1,
        employeeName: "John Doe",
        goalTitle: "Advanced React Certification",
        goalDescription: "Complete advanced React course and obtain certification",
        targetProgress: 0,
        deadline: "2026-08-01",
        alignedWith: "Improve Team Productivity",
        submittedDate: "2026-04-12",
        status: "pending",
        approvalNotes: "",
        approvedBy: null,
    },
    {
        id: 2,
        employeeId: 2,
        employeeName: "Jane Smith",
        goalTitle: "Design System Audit",
        goalDescription: "Audit and document current design system",
        targetProgress: 20,
        deadline: "2026-07-15",
        alignedWith: "Increase Product Quality",
        submittedDate: "2026-04-08",
        status: "approved",
        approvalNotes: "Great alignment with company goals. Clear deliverables.",
        approvedBy: "Mike Johnson",
    },
];

// Review Cycle Management
export const reviewCycles = [
    {
        id: 1,
        name: "Q2 2026 Performance Review",
        startDate: "2026-04-01",
        endDate: "2026-06-30",
        feedbackDeadline: "2026-07-15",
        status: "active",
        participantCount: 25,
        completionRate: 68,
        emailsSent: true,
    },
    {
        id: 2,
        name: "Q1 2026 Performance Review",
        startDate: "2026-01-01",
        endDate: "2026-03-31",
        feedbackDeadline: "2026-04-15",
        status: "completed",
        participantCount: 25,
        completionRate: 100,
        emailsSent: true,
    },
];

// Email Trigger Logs
export const emailTriggerLogs = [
    {
        id: 1,
        type: "probation_day30",
        employeeId: 1,
        employeeName: "John Doe",
        sentDate: "2026-03-16",
        status: "sent",
        recipientEmail: "john@pms.com",
    },
    {
        id: 2,
        type: "review_cycle_start",
        employeeId: 1,
        employeeName: "John Doe",
        sentDate: "2026-04-01",
        status: "sent",
        recipientEmail: "john@pms.com",
    },
    {
        id: 3,
        type: "goal_approval_pending",
        employeeId: 1,
        employeeName: "John Doe",
        sentDate: "2026-04-13",
        status: "queued",
        recipientEmail: "john@pms.com",
    },
];
