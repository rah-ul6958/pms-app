import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useGoalCascading } from "../context/GoalCascadingContext";

const CompanyGoals = () => {
    const {
        getWeightedCompletion,
        getCascadingHierarchy,
    } = useGoalCascading();

    const completion = getWeightedCompletion();
    const hierarchy = getCascadingHierarchy();

    return (
        <MainLayout>
            <div className="max-w-6xl">
                <h2 className="text-2xl font-bold mb-6">Company Goals & Cascading</h2>

                {/* Health Dashboard */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Company Level</p>
                        <div className="text-3xl font-bold text-primary mt-2">{completion.companyLevel}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div
                                className="bg-primary h-2 rounded-full"
                                style={{ width: `${completion.companyLevel}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Team Level</p>
                        <div className="text-3xl font-bold text-blue-600 mt-2">{completion.teamLevel}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${completion.teamLevel}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Individual Level</p>
                        <div className="text-3xl font-bold text-green-600 mt-2">{completion.individualLevel}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${completion.individualLevel}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Overall Health</p>
                        <div className="text-3xl font-bold text-orange-600 mt-2">{completion.overallHealth}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                            <div
                                className="bg-orange-600 h-2 rounded-full"
                                style={{ width: `${completion.overallHealth}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Cascading Hierarchy */}
                <div className="space-y-6">
                    {/* Company Level Goals */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-2 h-6 bg-primary rounded"></div>
                            <h3 className="text-lg font-bold">Level 1: Company Goals</h3>
                            <span className="ml-auto text-sm text-gray-600">{hierarchy.companyGoals.length} goals</span>
                        </div>

                        <div className="space-y-3">
                            {hierarchy.companyGoals.map((goal) => (
                                <div key={goal.id} className="p-4 border border-gray-200 rounded-lg hover:shadow transition">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-semibold text-gray-800">{goal.title}</h4>
                                        <span className="text-sm bg-primary text-white px-2 py-1 rounded">
                                            {goal.progress}%
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{goal.description}</p>

                                    <div className="mb-3">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs text-gray-600">Progress</span>
                                            <span className="text-xs font-semibold">{goal.progress}/{goal.progress}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-primary h-2 rounded-full"
                                                style={{ width: `${goal.progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="text-xs text-gray-500">
                                        📅 Due: {goal.deadline}
                                    </div>

                                    {goal.keyResults && (
                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <p className="text-xs font-semibold text-gray-600 mb-2">Key Results:</p>
                                            <ul className="text-xs text-gray-600 space-y-1">
                                                {goal.keyResults.map((kr, idx) => (
                                                    <li key={idx}>✓ {kr}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Team Level Goals */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-2 h-6 bg-blue-600 rounded"></div>
                            <h3 className="text-lg font-bold">Level 2: Team Goals</h3>
                            <span className="ml-auto text-sm text-gray-600">{hierarchy.teamGoals.length} goals</span>
                        </div>

                        {hierarchy.teamGoals.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                No team goals aligned with company goals yet
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {hierarchy.teamGoals.map((goal) => (
                                    <div key={goal.id} className="p-4 border border-blue-200 rounded-lg hover:shadow transition bg-blue-50">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{goal.title}</h4>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    🔗 Aligned with: <span className="font-semibold">{goal.parentGoal?.title}</span>
                                                </p>
                                            </div>
                                            <span className="text-sm bg-blue-600 text-white px-2 py-1 rounded">
                                                {goal.progress || 0}%
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 mb-3">{goal.description}</p>

                                        <div className="text-xs text-gray-600">
                                            👥 Team: {goal.teamName} | 📅 Deadline: {goal.deadline}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Individual Level Goals */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-2 h-6 bg-green-600 rounded"></div>
                            <h3 className="text-lg font-bold">Level 3: Individual Goals</h3>
                            <span className="ml-auto text-sm text-gray-600">{hierarchy.individualGoals.length} goals</span>
                        </div>

                        {hierarchy.individualGoals.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                No individual goals aligned with team goals yet
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {hierarchy.individualGoals.map((goal) => (
                                    <div key={goal.id} className="p-4 border border-green-200 rounded-lg hover:shadow transition bg-green-50">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{goal.title}</h4>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    🔗 Aligned with: <span className="font-semibold">{goal.parentTeamGoal?.title}</span>
                                                </p>
                                            </div>
                                            <span className="text-sm bg-green-600 text-white px-2 py-1 rounded">
                                                {goal.progress || 0}%
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 mb-3">{goal.description}</p>

                                        <div className="text-xs text-gray-600">
                                            👤 Employee: {goal.employeeName} | 📅 Deadline: {goal.deadline}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Legend */}
                <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-2">📊 Alignment Scoring:</p>
                    <p className="text-xs text-gray-600">
                        Team goals are aligned and weighted to track how well team objectives support company strategy.
                        Individual goals are aligned to team goals to ensure every employee contributes to the broader mission.
                        Overall health is calculated as: Company (50%) + Team (30%) + Individual (20%).
                    </p>
                </div>
            </div>
        </MainLayout>
    );
};

export default CompanyGoals;
