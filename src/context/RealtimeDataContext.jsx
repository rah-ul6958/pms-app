import { createContext, useContext, useReducer, useEffect, useCallback, useRef, useMemo } from 'react';
import websocketService from '../services/websocket';
import { goalAPI, feedbackAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { normalizeGoal } from '../utils/goals';

const RealtimeDataContext = createContext();

// Action types
export const DATA_ACTIONS = {
    // Goals
    SET_GOALS: 'SET_GOALS',
    ADD_GOAL: 'ADD_GOAL',
    UPDATE_GOAL: 'UPDATE_GOAL',
    DELETE_GOAL: 'DELETE_GOAL',
    SUBMIT_GOAL: 'SUBMIT_GOAL',
    APPROVE_GOAL: 'APPROVE_GOAL',
    REJECT_GOAL: 'REJECT_GOAL',

    // Feedback
    SET_FEEDBACK: 'SET_FEEDBACK',
    ADD_FEEDBACK: 'ADD_FEEDBACK',
    UPDATE_FEEDBACK: 'UPDATE_FEEDBACK',
    SUBMIT_FEEDBACK: 'SUBMIT_FEEDBACK',

    // Approvals
    SET_APPROVALS: 'SET_APPROVALS',
    UPDATE_APPROVAL: 'UPDATE_APPROVAL',

    // Users
    SET_TEAM_MEMBERS: 'SET_TEAM_MEMBERS',
    UPDATE_USER_STATUS: 'UPDATE_USER_STATUS',

    // Meta
    SET_SYNC_STATUS: 'SET_SYNC_STATUS',
    SET_LAST_SYNC: 'SET_LAST_SYNC',
};

const initialState = {
    goals: [],
    feedback: [],
    approvals: [],
    teamMembers: [],
    userStatuses: {}, // { userId: 'online' | 'offline' | 'away' }
    syncStatus: 'idle', // idle, syncing, synced, error
    lastSync: null,
    syncError: null,
};

const extractArray = (payload, key) => {
    if (Array.isArray(payload)) return payload;
    return Array.isArray(payload?.[key]) ? payload[key] : [];
};

function dataReducer(state, action) {
    switch (action.type) {
        case DATA_ACTIONS.SET_GOALS:
            return { ...state, goals: action.payload };

        case DATA_ACTIONS.ADD_GOAL:
            return { ...state, goals: [...state.goals, action.payload] };

        case DATA_ACTIONS.UPDATE_GOAL:
            return {
                ...state,
                goals: state.goals.map(g =>
                    g.id === action.payload.id ? action.payload : g
                ),
            };

        case DATA_ACTIONS.DELETE_GOAL:
            return {
                ...state,
                goals: state.goals.filter(g => g.id !== action.payload.goalId),
            };

        case DATA_ACTIONS.SUBMIT_GOAL:
        case DATA_ACTIONS.APPROVE_GOAL:
        case DATA_ACTIONS.REJECT_GOAL:
            return {
                ...state,
                goals: state.goals.map(g =>
                    g.id === action.payload.id
                        ? { ...g, ...action.payload, updatedAt: new Date().toISOString() }
                        : g
                ),
            };

        case DATA_ACTIONS.SET_FEEDBACK:
            return { ...state, feedback: action.payload };

        case DATA_ACTIONS.ADD_FEEDBACK:
            return { ...state, feedback: [...state.feedback, action.payload] };

        case DATA_ACTIONS.UPDATE_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map(f =>
                    f.id === action.payload.id ? action.payload : f
                ),
            };

        case DATA_ACTIONS.SUBMIT_FEEDBACK:
            return {
                ...state,
                feedback: state.feedback.map(f =>
                    f.id === action.payload.id
                        ? { ...f, status: 'submitted', submittedAt: new Date().toISOString() }
                        : f
                ),
            };

        case DATA_ACTIONS.SET_APPROVALS:
            return { ...state, approvals: action.payload };

        case DATA_ACTIONS.UPDATE_APPROVAL:
            return {
                ...state,
                approvals: state.approvals.map(a =>
                    a.id === action.payload.id ? action.payload : a
                ),
            };

        case DATA_ACTIONS.SET_TEAM_MEMBERS:
            return { ...state, teamMembers: action.payload };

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

export const RealtimeDataProvider = ({ children }) => {
    const [state, dispatch] = useReducer(dataReducer, initialState);
    const { user, isAuthenticated } = useAuth();
    const wsSubscriptionsRef = useRef([]);

    const clearSubscriptions = useCallback(() => {
        wsSubscriptionsRef.current.forEach((unsubscribe) => unsubscribe());
        wsSubscriptionsRef.current = [];
    }, []);

    // Initialize real-time data sync
    useEffect(() => {
        if (!isAuthenticated || !user) return;

        const setupRealtimeSync = async () => {
            try {
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'syncing' });

                // Load initial data
                const [goalsRes, feedbackRes] = await Promise.all([
                    goalAPI.getGoals().catch(() => ({ data: [] })),
                    feedbackAPI.getFeedback().catch(() => ({ data: [] })),
                ]);

                dispatch({
                    type: DATA_ACTIONS.SET_GOALS,
                    payload: Array.isArray(goalsRes.data) ? goalsRes.data : goalsRes.data.goals || [],
                });

                dispatch({
                    type: DATA_ACTIONS.SET_FEEDBACK,
                    payload: Array.isArray(feedbackRes.data) ? feedbackRes.data : feedbackRes.data.feedback || [],
                });

                dispatch({ type: DATA_ACTIONS.SET_LAST_SYNC });
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'synced' });

                console.log('✅ Initial data sync complete');
            } catch (error) {
                console.error('Error syncing data:', error);
                dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'error' });
            }

            // Subscribe to WebSocket events
            setupWebSocketListeners();
        };

        setupRealtimeSync();

        return () => {
            // Cleanup subscriptions
            wsSubscriptionsRef.current.forEach(unsubscribe => unsubscribe());
            wsSubscriptionsRef.current = [];
        };
    }, [isAuthenticated, user]);

    // Setup WebSocket listeners
    const setupWebSocketListeners = useCallback(() => {
        if (!websocketService.isReady()) return;

        // Goal events
        wsSubscriptionsRef.current.push(
            websocketService.on('goal:updated', (data) => {
                dispatch({ type: DATA_ACTIONS.UPDATE_GOAL, payload: data.goal });
                console.log('📝 Goal updated from WebSocket:', data.goal.title);
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:created', (data) => {
                dispatch({ type: DATA_ACTIONS.ADD_GOAL, payload: data.goal });
                console.log('✨ New goal received:', data.goal.title);
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:deleted', (data) => {
                dispatch({ type: DATA_ACTIONS.DELETE_GOAL, payload: { goalId: data.goalId } });
                console.log('🗑️ Goal deleted from WebSocket');
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:approved', (data) => {
                dispatch({
                    type: DATA_ACTIONS.APPROVE_GOAL,
                    payload: {
                        id: data.goalId,
                        status: 'approved',
                        approvedBy: data.approvedBy,
                    },
                });
                console.log('✅ Goal approved:', data.goalId);
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('goal:rejected', (data) => {
                dispatch({
                    type: DATA_ACTIONS.REJECT_GOAL,
                    payload: {
                        id: data.goalId,
                        status: 'rejected',
                        rejectionReason: data.reason,
                    },
                });
                console.log('❌ Goal rejected:', data.goalId);
            })
        );

        // Feedback events
        wsSubscriptionsRef.current.push(
            websocketService.on('feedback:updated', (data) => {
                dispatch({ type: DATA_ACTIONS.UPDATE_FEEDBACK, payload: data.feedback });
                console.log('📊 Feedback updated from WebSocket');
            })
        );

        wsSubscriptionsRef.current.push(
            websocketService.on('feedback:submitted', (data) => {
                dispatch({
                    type: DATA_ACTIONS.SUBMIT_FEEDBACK,
                    payload: { id: data.feedbackId },
                });
                console.log('🎯 Feedback submitted');
            })
        );

        // User status events
        wsSubscriptionsRef.current.push(
            websocketService.on('user:status-changed', (data) => {
                dispatch({
                    type: DATA_ACTIONS.UPDATE_USER_STATUS,
                    payload: { userId: data.userId, status: data.status },
                });
            })
        );

        // Sync request events
        wsSubscriptionsRef.current.push(
            websocketService.on('data:sync-response', (data) => {
                if (data.dataType === 'goals') {
                    dispatch({ type: DATA_ACTIONS.SET_GOALS, payload: data.goals });
                    dispatch({ type: DATA_ACTIONS.SET_LAST_SYNC });
                }
            })
        );
    }, []);

    // Manual sync trigger
    const syncData = useCallback(async (dataType = 'all') => {
        try {
            dispatch({ type: DATA_ACTIONS.SET_SYNC_STATUS, payload: 'syncing' });

            if (dataType === 'all' || dataType === 'goals') {
                const res = await goalAPI.getGoals();
                dispatch({
                    type: DATA_ACTIONS.SET_GOALS,
                    payload: Array.isArray(res.data) ? res.data : res.data.goals || [],
                });
            }

            if (dataType === 'all' || dataType === 'feedback') {
                const res = await feedbackAPI.getFeedback();
                dispatch({
                    type: DATA_ACTIONS.SET_FEEDBACK,
                    payload: Array.isArray(res.data) ? res.data : res.data.feedback || [],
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

    // Broadcast goal update
    const updateGoal = useCallback(async (goalId, updates) => {
        try {
            const response = await goalAPI.updateGoal(goalId, updates);
            dispatch({ type: DATA_ACTIONS.UPDATE_GOAL, payload: response.data });
            websocketService.broadcastGoalUpdate(response.data);
            return response.data;
        } catch (error) {
            console.error('Error updating goal:', error);
            throw error;
        }
    }, []);

    // Approve goal
    const approveGoal = useCallback(async (goalId) => {
        try {
            const response = await goalAPI.approveGoal(goalId);
            dispatch({
                type: DATA_ACTIONS.APPROVE_GOAL,
                payload: {
                    id: goalId,
                    status: 'approved',
                    approvedAt: new Date().toISOString(),
                },
            });
            websocketService.send('goal:approved', { goalId, approvedBy: user?.id });
            return response.data;
        } catch (error) {
            console.error('Error approving goal:', error);
            throw error;
        }
    }, [user?.id]);

    // Reject goal
    const rejectGoal = useCallback(async (goalId, reason) => {
        try {
            const response = await goalAPI.rejectGoal(goalId, reason);
            dispatch({
                type: DATA_ACTIONS.REJECT_GOAL,
                payload: {
                    id: goalId,
                    status: 'rejected',
                    rejectionReason: reason,
                },
            });
            websocketService.send('goal:rejected', { goalId, reason });
            return response.data;
        } catch (error) {
            console.error('Error rejecting goal:', error);
            throw error;
        }
    }, []);

    const value = {
        // State
        goals: state.goals,
        feedback: state.feedback,
        approvals: state.approvals,
        teamMembers: state.teamMembers,
        userStatuses: state.userStatuses,
        syncStatus: state.syncStatus,
        lastSync: state.lastSync,

        // Actions
        syncData,
        updateGoal,
        approveGoal,
        rejectGoal,
        dispatch,

        // Utilities
        getGoalById: (id) => state.goals.find(g => g.id === id),
        getFeedbackById: (id) => state.feedback.find(f => f.id === id),
        getUserStatus: (userId) => state.userStatuses[userId] || 'offline',
        getPendingApprovals: () => state.approvals.filter(a => a.status === 'pending'),
    };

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
