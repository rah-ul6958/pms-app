import { createContext, useContext, useReducer, useEffect, useCallback, useRef, useMemo } from 'react';
import websocketService from '../services/websocket';
import { goalAPI, feedbackAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { normalizeGoal } from '../utils/goals';

const RealtimeDataContext = createContext();

export const DATA_ACTIONS = {
    SET_GOALS: 'SET_GOALS',
    ADD_GOAL: 'ADD_GOAL',
    UPDATE_GOAL: 'UPDATE_GOAL',
    DELETE_GOAL: 'DELETE_GOAL',
    APPROVE_GOAL: 'APPROVE_GOAL',
    REJECT_GOAL: 'REJECT_GOAL',
    SET_FEEDBACK: 'SET_FEEDBACK',
    UPDATE_FEEDBACK: 'UPDATE_FEEDBACK',
    SUBMIT_FEEDBACK: 'SUBMIT_FEEDBACK',
    UPDATE_USER_STATUS: 'UPDATE_USER_STATUS',
    SET_SYNC_STATUS: 'SET_SYNC_STATUS',
    SET_LAST_SYNC: 'SET_LAST_SYNC',
};

const initialState = {
    goals: [],
    feedback: [],
    approvals: [],
    teamMembers: [],
    userStatuses: {},
    syncStatus: 'idle',
    lastSync: null,
};

function dataReducer(state, action) {
    switch (action.type) {
        case DATA_ACTIONS.SET_GOALS:
            return { ...state, goals: action.payload };
        case DATA_ACTIONS.ADD_GOAL:
            return { ...state, goals: [...state.goals, action.payload] };
        case DATA_ACTIONS.UPDATE_GOAL:
        case DATA_ACTIONS.APPROVE_GOAL:
        case DATA_ACTIONS.REJECT_GOAL:
            return {
                ...state,
                goals: state.goals.map((goal) =>
                    goal.id === action.payload.id
                        ? { ...goal, ...action.payload, updatedAt: new Date().toISOString() }
                        : goal
                ),
            };
        case DATA_ACTIONS.DELETE_GOAL:
            return {
                ...state,
                goals: state.goals.filter((goal) => goal.id !== action.payload.goalId),
            };
        case DATA_ACTIONS.SET_FEEDBACK:
            return { ...state, feedback: action.payload };
        case DATA_ACTIONS.UPDATE_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map((feedback) =>
                    feedback.id === action.payload.id ? action.payload : feedback
                ),
            };
        case DATA_ACTIONS.SUBMIT_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map((feedback) =>
                    feedback.id === action.payload.id
                        ? { ...feedback, status: 'submitted', submittedAt: new Date().toISOString() }
                        : feedback
                ),
            };
        case DATA_ACTIONS.UPDATE_USER_STATUS:
            return {
                ...state,
                userStatuses: {
                    ...state.userStatuses,
                    [action.payload.userId]: action.payload.status,
                },
            };
        case DATA_ACTIONS.SET_SYNC_STATUS:
            return { ...state, syncStatus: action.payload };
        case DATA_ACTIONS.SET_LAST_SYNC:
            return { ...state, lastSync: new Date().toISOString() };
        default:
            return state;
    }
}

const extractArray = (payload, key) => {
    if (Array.isArray(payload)) return payload;
    return Array.isArray(payload?.[key]) ? payload[key] : [];
};

export const RealtimeDataProvider = ({ children }) => {
    const [state, dispatch] = useReducer(dataReducer, initialState);
    const { user, isAuthenticated } = useAuth();
    const wsSubscriptionsRef = useRef([]);

    const clearSubscriptions = useCallback(() => {
        wsSubscriptionsRef.current.forEach((unsubscribe) => unsubscribe());
        wsSubscriptionsRef.current = [];
    }, []);

    const setupWebSocketListeners = useCallback(() => {
        if (!websocketService.isReady()) return;

        clearSubscriptions();

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:updated', (data) => {
                dispatch({ type: DATA_ACTIONS.UPDATE_GOAL, payload: normalizeGoal(data.goal) });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:created', (data) => {
                dispatch({ type: DATA_ACTIONS.ADD_GOAL, payload: normalizeGoal(data.goal) });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:deleted', (data) => {
                dispatch({ type: DATA_ACTIONS.DELETE_GOAL, payload: { goalId: data.goalId } });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:approved', (data) => {
                dispatch({
                    type: DATA_ACTIONS.APPROVE_GOAL,
                    payload: { id: data.goalId, status: 'Approved', approvedBy: data.approvedBy },
                });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:rejected', (data) => {
                dispatch({
                    type: DATA_ACTIONS.REJECT_GOAL,
                    payload: { id: data.goalId, status: 'Rejected', rejectionReason: data.reason },
                });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('feedback:updated', (data) => {
                dispatch({ type: DATA_ACTIONS.UPDATE_FEEDBACK, payload: data.feedback });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('feedback:submitted', (data) => {
                dispatch({ type: DATA_ACTIONS.SUBMIT_FEEDBACK, payload: { id: data.feedbackId } });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('user:status-changed', (data) => {
                dispatch({
                    type: DATA_ACTIONS.UPDATE_USER_STATUS,
                    payload: { userId: data.userId, status: data.status },
                });
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('data:sync-response', (data) => {
                if (Array.isArray(data.goals)) {
                    dispatch({
                        type: DATA_ACTIONS.SET_GOALS,
                        payload: data.goals.map(normalizeGoal),
                    });
                }

                if (Array.isArray(data.feedback)) {
                    dispatch({ type: DATA_ACTIONS.SET_FEEDBACK, payload: data.feedback });
                }

                dispatch({ type: DATA_ACTIONS.SET_LAST_SYNC });
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'synced' });
            })
        );
    }, [clearSubscriptions]);

    const syncData = useCallback(async (dataType = 'all') => {
        try {
            dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'syncing' });

            if (dataType === 'all' || dataType === 'goals') {
                const goalsResponse = await goalAPI.getGoals();
                dispatch({
                    type: DATA_ACTIONS.SET_GOALS,
                    payload: extractArray(goalsResponse.data, 'goals').map(normalizeGoal),
                });
            }

            if (dataType === 'all' || dataType === 'feedback') {
                const feedbackResponse = await feedbackAPI.getFeedback();
                dispatch({
                    type: DATA_ACTIONS.SET_FEEDBACK,
                    payload: extractArray(feedbackResponse.data, 'feedback'),
                });
            }

            dispatch({ type: DATA_ACTIONS.SET_LAST_SYNC });
            dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'synced' });
        } catch (error) {
            console.error('Manual sync error:', error);
            dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'error' });
            throw error;
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated || !user) {
            clearSubscriptions();
            return undefined;
        }

        const initializeRealtimeSync = async () => {
            try {
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'syncing' });

                const [goalsResponse, feedbackResponse] = await Promise.all([
                    goalAPI.getGoals().catch(() => ({ data: [] })),
                    feedbackAPI.getFeedback().catch(() => ({ data: [] })),
                ]);

                dispatch({
                    type: DATA_ACTIONS.SET_GOALS,
                    payload: extractArray(goalsResponse.data, 'goals').map(normalizeGoal),
                });

                dispatch({
                    type: DATA_ACTIONS.SET_FEEDBACK,
                    payload: extractArray(feedbackResponse.data, 'feedback'),
                });

                dispatch({ type: DATA_ACTIONS.SET_LAST_SYNC });
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'synced' });
                setupWebSocketListeners();
            } catch (error) {
                console.error('Error syncing data:', error);
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'error' });
            }
        };

        initializeRealtimeSync();

        return () => {
            clearSubscriptions();
        };
    }, [clearSubscriptions, isAuthenticated, setupWebSocketListeners, user]);

    const updateGoal = useCallback(async (goalId, updates) => {
        const response = await goalAPI.updateGoal(goalId, updates);
        const normalizedGoal = normalizeGoal(response.data);
        dispatch({ type: DATA_ACTIONS.UPDATE_GOAL, payload: normalizedGoal });
        websocketService.broadcastGoalUpdate(normalizedGoal);
        return normalizedGoal;
    }, []);

    const approveGoal = useCallback(async (goalId) => {
        const response = await goalAPI.approveGoal(goalId);
        dispatch({
            type: DATA_ACTIONS.APPROVE_GOAL,
            payload: { id: goalId, status: 'Approved', approvedAt: new Date().toISOString() },
        });
        websocketService.send('goal:approved', { goalId, approvedBy: user?.id });
        return response.data;
    }, [user?.id]);

    const rejectGoal = useCallback(async (goalId, reason) => {
        const response = await goalAPI.rejectGoal(goalId, reason);
        dispatch({
            type: DATA_ACTIONS.REJECT_GOAL,
            payload: { id: goalId, status: 'Rejected', rejectionReason: reason },
        });
        websocketService.send('goal:rejected', { goalId, reason });
        return response.data;
    }, []);

    const value = useMemo(() => ({
        goals: state.goals,
        feedback: state.feedback,
        approvals: state.approvals,
        teamMembers: state.teamMembers,
        userStatuses: state.userStatuses,
        syncStatus: state.syncStatus,
        lastSync: state.lastSync,
        syncData,
        updateGoal,
        approveGoal,
        rejectGoal,
        dispatch,
        getGoalById: (id) => state.goals.find((goal) => goal.id === id),
        getFeedbackById: (id) => state.feedback.find((feedback) => feedback.id === id),
        getUserStatus: (userId) => state.userStatuses[userId] || 'offline',
        getPendingApprovals: () => state.goals.filter((goal) => goal.status === 'Pending Approval'),
    }), [approveGoal, rejectGoal, state, syncData, updateGoal]);

    return (
        <RealtimeDataContext.Provider value={value}>
            {children}
        </RealtimeDataContext.Provider>
    );
};

export const useRealtimeData = () => {
    const context = useContext(RealtimeDataContext);
    if (!context) {
        throw new Error('useRealtimeData must be used within RealtimeDataProvider');
    }
    return context;
};
