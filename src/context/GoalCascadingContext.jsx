import { createContext, useState, useContext } from "react";
import { companyGoals } from "../data/mockData";

const GoalCascadingContext = createContext();

export const GoalCascadingProvider = ({ children }) => {
    const [companyLevelGoals, setCompanyLevelGoals] = useState(companyGoals);
    const [teamGoals, setTeamGoals] = useState([]);
    const [individualGoals, setIndividualGoals] = useState([]);
    const [loading, setLoading] = useState(false);

    // Get company goals
    const fetchCompanyGoals = async () => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            return companyLevelGoals;
        } finally {
            setLoading(false);
        }
    };

    // Add team goal aligned with company goal
    const addTeamGoal = async (teamGoalData) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const newTeamGoal = {
                id: Date.now(),
                ...teamGoalData,
                alignmentScore: calculateAlignment(teamGoalData.companyGoalId),
                status: "active",
                createdDate: new Date().toISOString().split('T')[0],
            };
            setTeamGoals([...teamGoals, newTeamGoal]);
            return newTeamGoal;
        } finally {
            setLoading(false);
        }
    };

    // Add individual goal aligned with team/company goals
    const addIndividualGoal = async (individualGoalData) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const newIndividualGoal = {
                id: Date.now(),
                ...individualGoalData,
                alignmentScore: calculateAlignment(individualGoalData.teamGoalId),
                status: "active",
                createdDate: new Date().toISOString().split('T')[0],
            };
            setIndividualGoals([...individualGoals, newIndividualGoal]);
            return newIndividualGoal;
        } finally {
            setLoading(false);
        }
    };

    // Calculate alignment score
    const calculateAlignment = (_parentGoalId) => {
        // Simplified alignment calculation
        return Math.floor(Math.random() * 40) + 60; // 60-100
    };

    // Get weighted completion tracking
    const getWeightedCompletion = () => {
        const companyCompletion = companyLevelGoals.reduce((sum, goal) => sum + goal.progress, 0) / companyLevelGoals.length || 0;
        const teamCompletion = teamGoals.length > 0 ? teamGoals.reduce((sum, goal) => sum + (goal.progress || 0), 0) / teamGoals.length : 0;
        const individualCompletion = individualGoals.length > 0 ? individualGoals.reduce((sum, goal) => sum + (goal.progress || 0), 0) / individualGoals.length : 0;

        return {
            companyLevel: Math.round(companyCompletion),
            teamLevel: Math.round(teamCompletion),
            individualLevel: Math.round(individualCompletion),
            overallHealth: Math.round((companyCompletion * 0.5 + teamCompletion * 0.3 + individualCompletion * 0.2)),
        };
    };

    // Get cascading hierarchy
    const getCascadingHierarchy = () => {
        return {
            companyGoals: companyLevelGoals,
            teamGoals: teamGoals.map((tg) => ({
                ...tg,
                parentGoal: companyLevelGoals.find((cg) => cg.id === tg.companyGoalId),
            })),
            individualGoals: individualGoals.map((ig) => ({
                ...ig,
                parentTeamGoal: teamGoals.find((tg) => tg.id === ig.teamGoalId),
            })),
        };
    };

    // Update goal progress
    const updateGoalProgress = async (goalType, goalId, newProgress) => {
        setLoading(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 300));

            if (goalType === "company") {
                setCompanyLevelGoals(
                    companyLevelGoals.map((g) =>
                        g.id === goalId ? { ...g, progress: newProgress } : g
                    )
                );
            } else if (goalType === "team") {
                setTeamGoals(
                    teamGoals.map((g) =>
                        g.id === goalId ? { ...g, progress: newProgress } : g
                    )
                );
            } else if (goalType === "individual") {
                setIndividualGoals(
                    individualGoals.map((g) =>
                        g.id === goalId ? { ...g, progress: newProgress } : g
                    )
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const value = {
        companyLevelGoals,
        teamGoals,
        individualGoals,
        loading,
        fetchCompanyGoals,
        addTeamGoal,
        addIndividualGoal,
        getWeightedCompletion,
        getCascadingHierarchy,
        updateGoalProgress,
    };

    return (
        <GoalCascadingContext.Provider value={value}>{children}</GoalCascadingContext.Provider>
    );
};

export const useGoalCascading = () => {
    const context = useContext(GoalCascadingContext);
    if (!context) {
        throw new Error("useGoalCascading must be used within GoalCascadingProvider");
    }
    return context;
};
