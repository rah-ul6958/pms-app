import { createContext, useReducer, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Create context
export const PMSContext = createContext();

// Initial state
const initialState = {
    goals: [],
    feedback: [],
    employees: [],
    approvals: [],
    notifications: [],
    escalations: [],
    ratings: [],
    probationTracking: [],
};

// Action types
export const ACTIONS = {
    // Goals
    ADD_GOAL: 'ADD_GOAL',
    UPDATE_GOAL: 'UPDATE_GOAL',
    DELETE_GOAL: 'DELETE_GOAL',
    REQUEST_GOAL_APPROVAL: 'REQUEST_GOAL_APPROVAL',
    APPROVE_GOAL: 'APPROVE_GOAL',
    REJECT_GOAL: 'REJECT_GOAL',

    // Feedback
    ADD_FEEDBACK: 'ADD_FEEDBACK',
    UPDATE_FEEDBACK: 'UPDATE_FEEDBACK',
    SUBMIT_FEEDBACK: 'SUBMIT_FEEDBACK',

    // Approvals
    ADD_APPROVAL_REQUEST: 'ADD_APPROVAL_REQUEST',
    COMPLETE_APPROVAL: 'COMPLETE_APPROVAL',

    // Notifications
    ADD_NOTIFICATION: 'ADD_NOTIFICATION',
    REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
    CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',

    // Escalations
    ADD_ESCALATION: 'ADD_ESCALATION',
    RESOLVE_ESCALATION: 'RESOLVE_ESCALATION',

    // Ratings
    ADD_RATING: 'ADD_RATING',
    UPDATE_RATING: 'UPDATE_RATING',

    // Probation
    UPDATE_PROBATION: 'UPDATE_PROBATION',

    // Batch
    SET_STATE: 'SET_STATE',
    RESET_STATE: 'RESET_STATE',
};

// Reducer function
function pmsReducer(state, action) {
    switch (action.type) {
        // ===== GOALS =====
        case ACTIONS.ADD_GOAL: {
            const newGoal = {
                id: uuidv4(),
                ...action.payload,
                status: 'Draft',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                progress: 0,
                weightage: action.payload.weightage || 0,
                approverEmail: action.payload.approverEmail || '',
            };
            return {
                ...state,
                goals: [...state.goals, newGoal],
            };
        }

        case ACTIONS.UPDATE_GOAL:
            return {
                ...state,
                goals: state.goals.map((g) =>
                    g.id === action.payload.id
                        ? {
                            ...g,
                            ...action.payload,
                            updatedAt: new Date().toISOString(),
                        }
                        : g
                ),
            };

        case ACTIONS.DELETE_GOAL:
            return {
                ...state,
                goals: state.goals.filter((g) => g.id !== action.payload.id),
            };

        case ACTIONS.REQUEST_GOAL_APPROVAL:
            return {
                ...state,
                goals: state.goals.map((g) =>
                    g.id === action.payload.goalId
                        ? { ...g, status: 'Pending Approval', updatedAt: new Date().toISOString() }
                        : g
                ),
                notifications: [
                    ...state.notifications,
                    {
                        id: uuidv4(),
                        type: 'goal_approval_request',
                        message: `Goal "${action.payload.goalTitle}" awaiting approval from ${action.payload.approverEmail}`,
                        to: action.payload.approverEmail,
                        from: action.payload.employeeEmail,
                        createdAt: new Date().toISOString(),
                        read: false,
                    },
                ],
            };

        case ACTIONS.APPROVE_GOAL:
            return {
                ...state,
                goals: state.goals.map((g) =>
                    g.id === action.payload.goalId
                        ? { ...g, status: 'Approved', approvedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
                        : g
                ),
                notifications: [
                    ...state.notifications,
                    {
                        id: uuidv4(),
                        type: 'goal_approved',
                        message: `Your goal "${action.payload.goalTitle}" has been approved!`,
                        to: action.payload.employeeEmail,
                        from: action.payload.approverEmail,
                        createdAt: new Date().toISOString(),
                        read: false,
                    },
                ],
            };

        case ACTIONS.REJECT_GOAL:
            return {
                ...state,
                goals: state.goals.map((g) =>
                    g.id === action.payload.goalId
                        ? { ...g, status: 'Rejected', rejectionReason: action.payload.reason, updatedAt: new Date().toISOString() }
                        : g
                ),
                notifications: [
                    ...state.notifications,
                    {
                        id: uuidv4(),
                        type: 'goal_rejected',
                        message: `Your goal "${action.payload.goalTitle}" was rejected. Reason: ${action.payload.reason}`,
                        to: action.payload.employeeEmail,
                        from: action.payload.approverEmail,
                        createdAt: new Date().toISOString(),
                        read: false,
                    },
                ],
            };

        // ===== FEEDBACK =====
        case ACTIONS.ADD_FEEDBACK: {
            const newFeedback = {
                id: uuidv4(),
                ...action.payload,
                status: 'In Progress',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            return {
                ...state,
                feedback: [...state.feedback, newFeedback],
            };
        }

        case ACTIONS.UPDATE_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map((f) =>
                    f.id === action.payload.id
                        ? {
                            ...f,
                            ...action.payload,
                            updatedAt: new Date().toISOString(),
                        }
                        : f
                ),
            };

        case ACTIONS.SUBMIT_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map((f) =>
                    f.id === action.payload.feedbackId
                        ? { ...f, status: 'Submitted', submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
                        : f
                ),
            };

        // ===== NOTIFICATIONS =====
        case ACTIONS.ADD_NOTIFICATION:
            return {
                ...state,
                notifications: [
                    ...state.notifications,
                    {
                        id: uuidv4(),
                        ...action.payload,
                        createdAt: new Date().toISOString(),
                        read: false,
                    },
                ],
            };

        case ACTIONS.REMOVE_NOTIFICATION:
            return {
                ...state,
                notifications: state.notifications.filter((n) => n.id !== action.payload.id),
            };

        case ACTIONS.CLEAR_NOTIFICATIONS:
            return {
                ...state,
                notifications: [],
            };

        // ===== ESCALATIONS =====
        case ACTIONS.ADD_ESCALATION:
            return {
                ...state,
                escalations: [
                    ...state.escalations,
                    {
                        id: uuidv4(),
                        ...action.payload,
                        status: 'Open',
                        createdAt: new Date().toISOString(),
                    },
                ],
            };

        case ACTIONS.RESOLVE_ESCALATION:
            return {
                ...state,
                escalations: state.escalations.map((e) =>
                    e.id === action.payload.id
                        ? { ...e, status: 'Resolved', resolvedAt: new Date().toISOString() }
                        : e
                ),
            };

        // ===== RATINGS =====
        case ACTIONS.ADD_RATING:
            return {
                ...state,
                ratings: [
                    ...state.ratings,
                    {
                        id: uuidv4(),
                        ...action.payload,
                        createdAt: new Date().toISOString(),
                    },
                ],
            };

        case ACTIONS.UPDATE_RATING:
            return {
                ...state,
                ratings: state.ratings.map((r) =>
                    r.id === action.payload.id ? { ...r, ...action.payload, updatedAt: new Date().toISOString() } : r
                ),
            };

        // ===== PROBATION =====
        case ACTIONS.UPDATE_PROBATION:
            return {
                ...state,
                probationTracking: state.probationTracking.map((p) =>
                    p.id === action.payload.id ? { ...p, ...action.payload } : p
                ),
            };

        // ===== BATCH =====
        case ACTIONS.SET_STATE:
            return action.payload;

        case ACTIONS.RESET_STATE:
            return initialState;

        default:
            return state;
    }
}

// Provider Component
export function PMSProvider({ children }) {
    const [state, dispatch] = useReducer(pmsReducer, initialState, (initial) => {
        // Load from localStorage if available
        try {
            const saved = localStorage.getItem('pms_state');
            return saved ? JSON.parse(saved) : initial;
        } catch (error) {
            console.error('Failed to load PMS state from localStorage:', error);
            return initial;
        }
    });

    // Persist state to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('pms_state', JSON.stringify(state));
        } catch (error) {
            console.error('Failed to save PMS state to localStorage:', error);
        }
    }, [state]);

    return <PMSContext.Provider value={{ state, dispatch }}>{children}</PMSContext.Provider>;
}
