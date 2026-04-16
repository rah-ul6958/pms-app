import { createContext, useState, useContext, useCallback, useMemo } from "react";
import { goalAPI } from "../services/api";
import { getGoalStatusForApi, normalizeGoal } from "../utils/goals";

const GoalsContext = createContext();

export const GoalsProvider = ({ children }) => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch goals from backend API
    const fetchGoals = useCallback(async () => {
        setLoading(true);
        try {
            const response = await goalAPI.getGoals();
            const payload = Array.isArray(response.data)
                ? response.data
                : response.data?.goals || [];
            const fetchedGoals = payload.map(normalizeGoal);
            setGoals(fetchedGoals);
            return fetchedGoals;
        } catch (error) {
            console.error("Error fetching goals:", error);
            setGoals([]); // Set empty array on error
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // Add a new goal via backend API
    const addGoal = useCallback(async (goalData) => {
        setLoading(true);
        try {
            const response = await goalAPI.createGoal({
                ...goalData,
                status: getGoalStatusForApi(goalData.status),
            });
            const newGoal = normalizeGoal(response.data);
            setGoals((currentGoals) => [...currentGoals, newGoal]);
            return newGoal;
        } catch (error) {
            console.error("Error adding goal:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // Update goal via backend API
    const updateGoal = useCallback(async (goalId, updatedData) => {
        setLoading(true);
        try {
            const response = await goalAPI.updateGoal(goalId, {
                ...updatedData,
                status: updatedData.status ? getGoalStatusForApi(updatedData.status) : undefined,
            });
            const updatedGoal = normalizeGoal(response.data);
            setGoals((currentGoals) =>
                currentGoals.map((goal) => (goal.id === goalId ? updatedGoal : goal))
            );
            return updatedGoal;
        } catch (error) {
            console.error("Error updating goal:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // Delete goal via backend API
    const deleteGoal = useCallback(async (goalId) => {
        setLoading(true);
        try {
            await goalAPI.deleteGoal(goalId);
            setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalId));
        } catch (error) {
            console.error("Error deleting goal:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    // Get dashboard stats
    const getStats = useCallback(() => {
        return {
            totalGoals: goals.length,
            activeGoals: goals.filter((g) => g.status === "In Progress").length,
            completedGoals: goals.filter((g) => g.progress === 100).length,
            pendingApprovals: goals.filter((g) => g.status === "Pending Approval").length,
            overallProgress:
                goals.length > 0
                    ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
                    : 0,
        };
    }, [goals]);

    const value = useMemo(() => ({
        goals,
        loading,
        fetchGoals,
        addGoal,
        updateGoal,
        deleteGoal,
        getStats,
    }), [goals, loading, fetchGoals, addGoal, updateGoal, deleteGoal, getStats]);

    return (
        <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>
    );
};

export const useGoals = () => {
    const context = useContext(GoalsContext);
    if (!context) {
        throw new Error("useGoals must be used within GoalsProvider");
    }
    return context;
};
