import { useContext } from 'react';
import { PMSContext, ACTIONS } from '../context/PMSContext';

export function usePMS() {
    const { state, dispatch } = useContext(PMSContext);

    if (!state) {
        throw new Error('usePMS must be used within PMSProvider');
    }

    // Goal actions
    const addGoal = (goalData) => {
        dispatch({ type: ACTIONS.ADD_GOAL, payload: goalData });
    };

    const updateGoal = (goalId, updates) => {
        dispatch({ type: ACTIONS.UPDATE_GOAL, payload: { id: goalId, ...updates } });
    };

    const deleteGoal = (goalId) => {
        dispatch({ type: ACTIONS.DELETE_GOAL, payload: { id: goalId } });
    };

    const requestGoalApproval = (goalId, goalTitle, employeeEmail, approverEmail) => {
        dispatch({
            type: ACTIONS.REQUEST_GOAL_APPROVAL,
            payload: { goalId, goalTitle, employeeEmail, approverEmail },
        });
    };

    const approveGoal = (goalId, goalTitle, employeeEmail, approverEmail) => {
        dispatch({
            type: ACTIONS.APPROVE_GOAL,
            payload: { goalId, goalTitle, employeeEmail, approverEmail },
        });
    };

    const rejectGoal = (goalId, goalTitle, employeeEmail, approverEmail, reason) => {
        dispatch({
            type: ACTIONS.REJECT_GOAL,
            payload: { goalId, goalTitle, employeeEmail, approverEmail, reason },
        });
    };

    // Feedback actions
    const addFeedback = (feedbackData) => {
        dispatch({ type: ACTIONS.ADD_FEEDBACK, payload: feedbackData });
    };

    const updateFeedback = (feedbackId, updates) => {
        dispatch({ type: ACTIONS.UPDATE_FEEDBACK, payload: { id: feedbackId, ...updates } });
    };

    const submitFeedback = (feedbackId) => {
        dispatch({ type: ACTIONS.SUBMIT_FEEDBACK, payload: { feedbackId } });
    };

    // Notification actions
    const addNotification = (message, type = 'info', to = '', from = '') => {
        dispatch({
            type: ACTIONS.ADD_NOTIFICATION,
            payload: { message, type, to, from },
        });
    };

    const removeNotification = (notificationId) => {
        dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: { id: notificationId } });
    };

    const clearNotifications = () => {
        dispatch({ type: ACTIONS.CLEAR_NOTIFICATIONS });
    };

    // Escalation actions
    const addEscalation = (title, type, description, priority = 'high', assignedTo = '') => {
        dispatch({
            type: ACTIONS.ADD_ESCALATION,
            payload: { title, type, description, priority, assignedTo },
        });
    };

    const resolveEscalation = (escalationId) => {
        dispatch({ type: ACTIONS.RESOLVE_ESCALATION, payload: { id: escalationId } });
    };

    // Rating actions
    const addRating = (employeeId, rating, feedback = '', ratedBy = '', ratingType = 'performance') => {
        dispatch({
            type: ACTIONS.ADD_RATING,
            payload: { employeeId, rating, feedback, ratedBy, ratingType },
        });
    };

    const updateRating = (ratingId, updates) => {
        dispatch({ type: ACTIONS.UPDATE_RATING, payload: { id: ratingId, ...updates } });
    };

    // Probation actions
    const updateProbation = (employeeId, updates) => {
        dispatch({ type: ACTIONS.UPDATE_PROBATION, payload: { id: employeeId, ...updates } });
    };

    // Selectors
    const getEmployeeGoals = (employeeEmail) => {
        return state.goals.filter((g) => g.employeeEmail === employeeEmail);
    };

    const getPendingApprovalGoals = () => {
        return state.goals.filter((g) => g.status === 'Pending Approval');
    };

    const getApprovedGoals = () => {
        return state.goals.filter((g) => g.status === 'Approved');
    };

    const getEmployeeFeedback = (employeeEmail) => {
        return state.feedback.filter((f) => f.employeeEmail === employeeEmail);
    };

    const getManagerNotifications = (managerEmail) => {
        return state.notifications.filter((n) => n.to === managerEmail);
    };

    const getEmployeeNotifications = (employeeEmail) => {
        return state.notifications.filter((n) => n.to === employeeEmail);
    };

    const getUnreadNotifications = (userEmail) => {
        return state.notifications.filter((n) => n.to === userEmail && !n.read);
    };

    const getOpenEscalations = () => {
        return state.escalations.filter((e) => e.status === 'Open');
    };

    const getStats = () => {
        return {
            totalGoals: state.goals.length,
            activeGoals: state.goals.filter((g) => g.status === 'Approved').length,
            pendingApprovals: state.goals.filter((g) => g.status === 'Pending Approval').length,
            completedGoals: state.goals.filter((g) => g.status === 'Completed').length,
            totalFeedback: state.feedback.length,
            submittedFeedback: state.feedback.filter((f) => f.status === 'Submitted').length,
            openEscalations: state.escalations.filter((e) => e.status === 'Open').length,
        };
    };

    return {
        state,
        dispatch,
        // Goal
        addGoal,
        updateGoal,
        deleteGoal,
        requestGoalApproval,
        approveGoal,
        rejectGoal,
        // Feedback
        addFeedback,
        updateFeedback,
        submitFeedback,
        // Notifications
        addNotification,
        removeNotification,
        clearNotifications,
        // Escalations
        addEscalation,
        resolveEscalation,
        // Ratings
        addRating,
        updateRating,
        // Probation
        updateProbation,
        // Selectors
        getEmployeeGoals,
        getPendingApprovalGoals,
        getApprovedGoals,
        getEmployeeFeedback,
        getManagerNotifications,
        getEmployeeNotifications,
        getUnreadNotifications,
        getOpenEscalations,
        getStats,
    };
}
