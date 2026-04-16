import { useCallback, useRef, useEffect } from 'react';
import { useRealtimeData } from '../context/RealtimeDataContext.fixed.jsx';
import { useAuth } from '../context/AuthContext';
import { goalAPI, feedbackAPI } from './api';

/**
 * Hook for managing goals with real-time sync
 */
export const useRealtimeGoals = () => {
    const { goals, updateGoal, approveGoal, rejectGoal, syncData } = useRealtimeData();
    const { user } = useAuth();
    const syncIntervalRef = useRef(null);

    // Auto-sync goals periodically
    useEffect(() => {
        if (!user) return;

        syncIntervalRef.current = setInterval(() => {
            syncData('goals');
        }, 30000); // Sync every 30 seconds

        return () => {
            if (syncIntervalRef.current) {
                clearInterval(syncIntervalRef.current);
            }
        };
    }, [user, syncData]);

    const createGoal = useCallback(async (goalData) => {
        try {
            const response = await goalAPI.createGoal(goalData);
            return response.data;
        } catch (error) {
            console.error('Error creating goal:', error);
            throw error;
        }
    }, []);

    const updateGoalProgress = useCallback(async (goalId, progress) => {
        try {
            return await updateGoal(goalId, { progress, updatedAt: new Date().toISOString() });
        } catch (error) {
            console.error('Error updating goal progress:', error);
            throw error;
        }
    }, [updateGoal]);

    const submitGoalForApproval = useCallback(async (goalId) => {
        try {
            await goalAPI.submitGoal(goalId);
            return await updateGoal(goalId, { status: 'Pending Approval' });
        } catch (error) {
            console.error('Error submitting goal:', error);
            throw error;
        }
    }, [updateGoal]);

    const approveGoalHandler = useCallback(async (goalId) => {
        try {
            return await approveGoal(goalId);
        } catch (error) {
            console.error('Error approving goal:', error);
            throw error;
        }
    }, [approveGoal]);

    const rejectGoalHandler = useCallback(async (goalId, reason) => {
        try {
            return await rejectGoal(goalId, reason);
        } catch (error) {
            console.error('Error rejecting goal:', error);
            throw error;
        }
    }, [rejectGoal]);

    const deleteGoalHandler = useCallback(async (goalId) => {
        try {
            await goalAPI.deleteGoal(goalId);
            // Goal will be removed via WebSocket broadcast
        } catch (error) {
            console.error('Error deleting goal:', error);
            throw error;
        }
    }, []);

    return {
        goals,
        createGoal,
        updateGoalProgress,
        submitGoalForApproval,
        approveGoal: approveGoalHandler,
        rejectGoal: rejectGoalHandler,
        deleteGoal: deleteGoalHandler,
        manualSync: () => syncData('goals'),
    };
};

/**
 * Hook for managing feedback with real-time sync
 */
export const useRealtimeFeedback = () => {
    const { feedback, syncData } = useRealtimeData();
    const { user } = useAuth();
    const syncIntervalRef = useRef(null);

    // Auto-sync feedback periodically
    useEffect(() => {
        if (!user) return;

        syncIntervalRef.current = setInterval(() => {
            syncData('feedback');
        }, 30000); // Sync every 30 seconds

        return () => {
            if (syncIntervalRef.current) {
                clearInterval(syncIntervalRef.current);
            }
        };
    }, [user, syncData]);

    const submitFeedback = useCallback(async (feedbackData) => {
        try {
            const response = await feedbackAPI.submitFeedback(feedbackData);
            return response.data;
        } catch (error) {
            console.error('Error submitting feedback:', error);
            throw error;
        }
    }, []);

    const updateFeedback = useCallback(async (feedbackId, updates) => {
        try {
            const response = await feedbackAPI.updateFeedback(feedbackId, updates);
            return response.data;
        } catch (error) {
            console.error('Error updating feedback:', error);
            throw error;
        }
    }, []);

    const getFeedbackStats = useCallback(() => {
        if (!feedback) return { total: 0, submitted: 0, pending: 0, completionRate: 0 };

        const submitted = feedback.filter(f => f.status === 'submitted').length;
        const total = feedback.length;

        return {
            total,
            submitted,
            pending: total - submitted,
            completionRate: total > 0 ? Math.round((submitted / total) * 100) : 0,
        };
    }, [feedback]);

    return {
        feedback,
        submitFeedback,
        updateFeedback,
        getFeedbackStats,
        manualSync: () => syncData('feedback'),
    };
};

/**
 * Hook for managing goal approvals with real-time sync
 */
export const useRealtimeApprovals = () => {
    const { goals, approveGoal, rejectGoal } = useRealtimeData();

    const getPendingApprovals = useCallback(() => {
        return goals.filter(g => g.status === 'Pending Approval');
    }, [goals]);

    const getApprovedGoals = useCallback(() => {
        return goals.filter(g => g.status === 'Approved');
    }, [goals]);

    const getRejectedGoals = useCallback(() => {
        return goals.filter(g => g.status === 'Rejected');
    }, [goals]);

    return {
        pendingApprovals: getPendingApprovals(),
        approvedGoals: getApprovedGoals(),
        rejectedGoals: getRejectedGoals(),
        approveGoal,
        rejectGoal,
    };
};

/**
 * Hook for getting user activity and presence
 */
export const useUserPresence = (userId) => {
    const { getUserStatus } = useRealtimeData();
    const { userStatus, activeSessions } = useAuth();

    return {
        status: userId ? getUserStatus(userId) : userStatus,
        isOnline: userStatus === 'online',
        isAway: userStatus === 'away',
        isOffline: userStatus === 'offline',
        activeSessions,
    };
};

/**
 * Hook for manual data sync
 */
export const useDataSync = () => {
    const { syncData, syncStatus, lastSync } = useRealtimeData();

    return {
        syncGoals: () => syncData('goals'),
        syncFeedback: () => syncData('feedback'),
        syncAll: () => syncData('all'),
        syncStatus,
        lastSync,
        isSyncing: syncStatus === 'syncing',
        isSynced: syncStatus === 'synced',
        hasSyncError: syncStatus === 'error',
    };
};
