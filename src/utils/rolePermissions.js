/**
 * Role-Based Access Control
 * Defines permissions and capabilities for each role
 */

export const ROLES = {
    EMPLOYEE: 'employee',
    MANAGER: 'manager',
    ADMIN: 'admin',
};

export const PERMISSIONS = {
    // Goal Management
    CREATE_OWN_GOALS: 'create_own_goals',
    EDIT_OWN_GOALS: 'edit_own_goals',
    VIEW_OWN_GOALS: 'view_own_goals',
    SUBMIT_GOAL_FOR_APPROVAL: 'submit_goal_for_approval',

    CREATE_TEAM_GOALS: 'create_team_goals',
    ASSIGN_TEAM_GOALS: 'assign_team_goals',
    WEIGHT_TEAM_GOALS: 'weight_team_goals',
    VIEW_TEAM_GOALS: 'view_team_goals',

    CREATE_COMPANY_GOALS: 'create_company_goals',
    VIEW_ALL_GOALS: 'view_all_goals',

    // Approval
    APPROVE_OWN_GOALS: 'approve_own_goals',
    APPROVE_TEAM_GOALS: 'approve_team_goals',
    APPROVE_ANY_GOAL: 'approve_any_goal',
    REJECT_GOALS: 'reject_goals',

    // Feedback
    SUBMIT_SELF_FEEDBACK: 'submit_self_feedback',
    SUBMIT_MANAGER_FEEDBACK: 'submit_manager_feedback',
    VIEW_OWN_FEEDBACK: 'view_own_feedback',
    VIEW_TEAM_FEEDBACK: 'view_team_feedback',
    VIEW_ALL_FEEDBACK: 'view_all_feedback',
    FLAG_FEEDBACK: 'flag_feedback',

    // Review Cycles
    RECEIVE_CYCLE_EMAILS: 'receive_cycle_emails',
    INITIATE_DISCUSSION: 'initiate_discussion',
    TRIGGER_REVIEW_CYCLES: 'trigger_review_cycles',
    SUBMIT_FINAL_RATING: 'submit_final_rating',
    VIEW_CYCLE_COMPLIANCE: 'view_cycle_compliance',

    // Notifications
    RECEIVE_TRIGGER_EMAILS: 'receive_trigger_emails',
    RECEIVE_ESCALATION_ALERTS: 'receive_escalation_alerts',
    VIEW_ESCALATION_INBOX: 'view_escalation_inbox',
    RECEIVE_WEEKLY_DIGEST: 'receive_weekly_digest',

    // Admin
    VIEW_ORGANIZATION_OVERVIEW: 'view_organization_overview',
    VIEW_COMPLIANCE_DATA: 'view_compliance_data',
    MANAGE_AUTOMATION_RULES: 'manage_automation_rules',
    MONITOR_ALL_ACTIVITIES: 'monitor_all_activities',
};

/**
 * Role to Permissions Mapping
 */
export const ROLE_PERMISSIONS = {
    [ROLES.EMPLOYEE]: [
        PERMISSIONS.CREATE_OWN_GOALS,
        PERMISSIONS.EDIT_OWN_GOALS,
        PERMISSIONS.VIEW_OWN_GOALS,
        PERMISSIONS.SUBMIT_GOAL_FOR_APPROVAL,

        PERMISSIONS.SUBMIT_SELF_FEEDBACK,
        PERMISSIONS.VIEW_OWN_FEEDBACK,

        PERMISSIONS.RECEIVE_CYCLE_EMAILS,
        PERMISSIONS.SUBMIT_FINAL_RATING,

        PERMISSIONS.RECEIVE_TRIGGER_EMAILS,
    ],

    [ROLES.MANAGER]: [
        // Employee permissions
        PERMISSIONS.CREATE_OWN_GOALS,
        PERMISSIONS.EDIT_OWN_GOALS,
        PERMISSIONS.VIEW_OWN_GOALS,
        PERMISSIONS.SUBMIT_GOAL_FOR_APPROVAL,

        PERMISSIONS.SUBMIT_SELF_FEEDBACK,
        PERMISSIONS.VIEW_OWN_FEEDBACK,

        PERMISSIONS.RECEIVE_CYCLE_EMAILS,
        PERMISSIONS.SUBMIT_FINAL_RATING,

        PERMISSIONS.RECEIVE_TRIGGER_EMAILS,

        // Manager permissions
        PERMISSIONS.CREATE_TEAM_GOALS,
        PERMISSIONS.ASSIGN_TEAM_GOALS,
        PERMISSIONS.WEIGHT_TEAM_GOALS,
        PERMISSIONS.VIEW_TEAM_GOALS,

        PERMISSIONS.APPROVE_TEAM_GOALS,
        PERMISSIONS.REJECT_GOALS,

        PERMISSIONS.SUBMIT_MANAGER_FEEDBACK,
        PERMISSIONS.VIEW_TEAM_FEEDBACK,

        PERMISSIONS.INITIATE_DISCUSSION,
        PERMISSIONS.SUBMIT_FINAL_RATING,

        PERMISSIONS.RECEIVE_ESCALATION_ALERTS,
    ],

    [ROLES.ADMIN]: [
        // All permissions
        // Employee permissions
        PERMISSIONS.CREATE_OWN_GOALS,
        PERMISSIONS.EDIT_OWN_GOALS,
        PERMISSIONS.VIEW_OWN_GOALS,
        PERMISSIONS.SUBMIT_GOAL_FOR_APPROVAL,

        PERMISSIONS.SUBMIT_SELF_FEEDBACK,
        PERMISSIONS.VIEW_OWN_FEEDBACK,

        PERMISSIONS.RECEIVE_CYCLE_EMAILS,
        PERMISSIONS.SUBMIT_FINAL_RATING,

        PERMISSIONS.RECEIVE_TRIGGER_EMAILS,

        // Manager permissions
        PERMISSIONS.CREATE_TEAM_GOALS,
        PERMISSIONS.ASSIGN_TEAM_GOALS,
        PERMISSIONS.WEIGHT_TEAM_GOALS,
        PERMISSIONS.VIEW_TEAM_GOALS,

        PERMISSIONS.APPROVE_TEAM_GOALS,
        PERMISSIONS.REJECT_GOALS,

        PERMISSIONS.SUBMIT_MANAGER_FEEDBACK,
        PERMISSIONS.VIEW_TEAM_FEEDBACK,

        PERMISSIONS.INITIATE_DISCUSSION,
        PERMISSIONS.SUBMIT_FINAL_RATING,

        PERMISSIONS.RECEIVE_ESCALATION_ALERTS,

        // Admin permissions
        PERMISSIONS.CREATE_COMPANY_GOALS,
        PERMISSIONS.VIEW_ALL_GOALS,
        PERMISSIONS.APPROVE_ANY_GOAL,

        PERMISSIONS.VIEW_ALL_FEEDBACK,
        PERMISSIONS.FLAG_FEEDBACK,

        PERMISSIONS.TRIGGER_REVIEW_CYCLES,
        PERMISSIONS.VIEW_CYCLE_COMPLIANCE,

        PERMISSIONS.VIEW_ORGANIZATION_OVERVIEW,
        PERMISSIONS.VIEW_COMPLIANCE_DATA,
        PERMISSIONS.MANAGE_AUTOMATION_RULES,
        PERMISSIONS.MONITOR_ALL_ACTIVITIES,

        PERMISSIONS.VIEW_ESCALATION_INBOX,
        PERMISSIONS.RECEIVE_WEEKLY_DIGEST,
    ],
};

/**
 * Check if a user has a specific permission
 */
export const hasPermission = (userRole, permission) => {
    const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    return rolePermissions.includes(permission);
};

/**
 * Check if user has any of the permissions
 */
export const hasAnyPermission = (userRole, permissions) => {
    return permissions.some((permission) => hasPermission(userRole, permission));
};

/**
 * Check if user has all of the permissions
 */
export const hasAllPermissions = (userRole, permissions) => {
    return permissions.every((permission) => hasPermission(userRole, permission));
};

/**
 * Get role's dashboard view type
 */
export const getRoleDashboardType = (role) => {
    switch (role) {
        case ROLES.EMPLOYEE:
            return 'personal';
        case ROLES.MANAGER:
            return 'team';
        case ROLES.ADMIN:
            return 'organization';
        default:
            return 'personal';
    }
};

/**
 * Get features available for a role
 */
export const getRoleFeatures = (role) => {
    switch (role) {
        case ROLES.EMPLOYEE:
            return {
                canCreateGoals: true,
                canEditOwnGoals: true,
                canApproveGoals: false,
                canAssignGoals: false,
                canWeightGoals: false,
                canViewTeamGoals: false,
                canViewAllGoals: false,
                canFlagResponses: false,
                canTriggerCycles: false,
                canViewCompanyGoals: false,
                canCreateCompanyGoals: false,
            };
        case ROLES.MANAGER:
            return {
                canCreateGoals: true,
                canEditOwnGoals: true,
                canApproveGoals: true,
                canAssignGoals: true,
                canWeightGoals: true,
                canViewTeamGoals: true,
                canViewAllGoals: false,
                canFlagResponses: false,
                canTriggerCycles: false,
                canViewCompanyGoals: true,
                canCreateCompanyGoals: false,
            };
        case ROLES.ADMIN:
            return {
                canCreateGoals: true,
                canEditOwnGoals: true,
                canApproveGoals: true,
                canAssignGoals: true,
                canWeightGoals: true,
                canViewTeamGoals: true,
                canViewAllGoals: true,
                canFlagResponses: true,
                canTriggerCycles: true,
                canViewCompanyGoals: true,
                canCreateCompanyGoals: true,
            };
        default:
            return {};
    }
};

/**
 * Get notification types for a role
 */
export const getRoleNotifications = (role) => {
    switch (role) {
        case ROLES.EMPLOYEE:
            return ['trigger_emails', 'reminder_nudges', 'approval_status'];
        case ROLES.MANAGER:
            return ['trigger_emails', 'escalation_alerts', 'approval_queue', 'team_reminders'];
        case ROLES.ADMIN:
            return ['escalation_inbox', 'weekly_digest', 'compliance_alerts', 'system_alerts'];
        default:
            return [];
    }
};

/**
 * Get dashboard cards for a role
 */
export const getRoleDashboardCards = (role) => {
    switch (role) {
        case ROLES.EMPLOYEE:
            return [
                { id: 'personal_goals', label: 'Personal Goals', icon: '🎯' },
                { id: 'feedback_history', label: 'Feedback History', icon: '📝' },
                { id: 'self_feedback', label: 'Self-Feedback', icon: '🤔' },
                { id: 'completion_rate', label: 'Completion Rate', icon: '📊' },
            ];
        case ROLES.MANAGER:
            return [
                { id: 'team_goals', label: 'Team Goals', icon: '👥' },
                { id: 'team_ratings', label: 'Team Ratings', icon: '⭐' },
                { id: 'pending_approvals', label: 'Pending Approvals', icon: '⏳' },
                { id: 'team_performance', label: 'Team Performance', icon: '📊' },
            ];
        case ROLES.ADMIN:
            return [
                { id: 'org_overview', label: 'Organization Overview', icon: '🏢' },
                { id: 'flagged_responses', label: 'Flagged Responses', icon: '🚩' },
                { id: 'compliance', label: 'Compliance Status', icon: '✓' },
                { id: 'system_health', label: 'System Health', icon: '🔍' },
            ];
        default:
            return [];
    }
};
