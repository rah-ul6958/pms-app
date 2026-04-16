import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useGoals } from "../context/GoalsContext";
import { useAuth } from "../context/AuthContext";
import { useRealtimeData } from "../context/RealtimeDataContext.fixed.jsx";
import { useProbationAndFeedback } from "../context/ProbationAndFeedbackContext";
import { useEffect, useMemo } from "react";
import { mergeGoals } from "../utils/goals";

const EmployeeDashboard = () => {
  const { goals, loading, fetchGoals, getStats, deleteGoal } = useGoals();
  const { user, userStatus } = useAuth();
  const { goals: rtGoals, syncStatus, lastSync } = useRealtimeData();
  const { feedbackData } = useProbationAndFeedback();
  const displayedGoals = useMemo(() => mergeGoals(goals, rtGoals), [goals, rtGoals]);
  const feedbackStats = useMemo(() => {
    const submitted = feedbackData.filter((feedback) => feedback.status === "submitted").length;
    const total = feedbackData.length;

    return {
      submitted,
      pending: total - submitted,
      rate: total > 0 ? Math.round((submitted / total) * 100) : 0,
    };
  }, [feedbackData]);

  useEffect(() => {
    if (user?.id) {
      fetchGoals();
    }
  }, [fetchGoals, user?.id]);

  const stats = getStats();

  const handleDeleteGoal = async (goalId) => {
    if (window.confirm("Are you sure you want to delete this goal?")) {
      await deleteGoal(goalId);
    }
  };

  return (
    <MainLayout>
      {/* Welcome Section with Status */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Welcome back, {user?.name}! 👋</h2>
          <p className="text-gray-500 text-sm mt-1">
            Status: <span className={`inline-block w-2 h-2 rounded-full ${userStatus === 'online' ? 'bg-green-500' : userStatus === 'away' ? 'bg-yellow-500' : 'bg-gray-500'} mr-1`}></span>
            {userStatus}
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {syncStatus === 'syncing' && <span className="text-blue-500">🔄 Syncing...</span>}
          {syncStatus === 'synced' && lastSync && <span>✅ Last sync: {new Date(lastSync).toLocaleTimeString()}</span>}
          {syncStatus === 'error' && <span className="text-red-500">⚠️ Sync error</span>}
        </div>
      </div>

      {/* Top Cards - Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Active Goals</h3>
          <p className="text-3xl font-bold text-primary mt-2">{stats.activeGoals}</p>
          <p className="text-xs text-gray-400 mt-1">In Progress</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Pending Approvals</h3>
          <p className="text-3xl font-bold text-yellow-500 mt-2">{stats.pendingApprovals}</p>
          <p className="text-xs text-gray-400 mt-1">Awaiting Review</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Feedback Submitted</h3>
          <p className="text-3xl font-bold text-green-500 mt-2">{feedbackStats.submitted}</p>
          <p className="text-xs text-gray-400 mt-1">{feedbackStats.rate}% Complete</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Overall Progress</h3>
          <p className="text-3xl font-bold text-blue-500 mt-2">{stats.overallProgress}%</p>
          <p className="text-xs text-gray-400 mt-1">Average</p>
        </div>
      </div>

      {/* Goals Section */}
      <div className="bg-white p-5 rounded-xl shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">My Goals</h3>
          <span className="text-sm text-gray-500">{displayedGoals.length} goals {syncStatus === 'syncing' && '(updating...)'}</span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="text-gray-500">Loading goals...</div>
          </div>
        ) : displayedGoals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No goals yet. Create your first goal to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedGoals.map((goal) => (
              <div key={goal.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{goal.title}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${goal.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                      goal.status === "Completed" ? "bg-green-100 text-green-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                      {goal.status}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{goal.progress || 0}% Complete</span>
                    <span>Due: {goal.dueDate ? new Date(goal.dueDate).toLocaleDateString() : 'No deadline'}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteGoal(goal.id)}
                  className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback History Section */}
      <div className="mt-6 bg-white p-5 rounded-xl shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">📋 Feedback History</h3>
          <span className="text-sm text-gray-500">{feedbackData.length} submissions</span>
        </div>

        {feedbackData.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No feedback submissions yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b-2 border-gray-200">
                <tr>
                  <th className="text-left py-2 px-3">Form Type</th>
                  <th className="text-left py-2 px-3">Status</th>
                  <th className="text-left py-2 px-3">Submitted</th>
                  <th className="text-left py-2 px-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {feedbackData.map((feedback) => (
                  <tr key={feedback.id} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-3 font-medium">{feedback.formType || 'Self-Assessment'}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${feedback.status === 'submitted' ? 'bg-green-100 text-green-800' :
                        feedback.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                        {feedback.status === 'submitted' ? '✓ Submitted' : feedback.status === 'in_progress' ? '⏳ In Progress' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-2 px-3">{feedback.submittedBy}</td>
                    <td className="py-2 px-3 text-gray-500">{feedback.submittedDate || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Self-Feedback Quick Action */}
      <div className="mt-6 p-5 bg-blue-50 border border-blue-200 rounded-xl">
        <h3 className="font-semibold text-blue-900 mb-2">💭 Self-Feedback Opportunity</h3>
        <p className="text-sm text-blue-700 mb-3">
          Share your self-assessment and progress against your current goals. This feedback helps your manager understand your perspective.
        </p>
        <a href="/feedback" className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm font-medium">
          Submit Self-Feedback
        </a>
      </div>

    </MainLayout>
  );
};

export default EmployeeDashboard;
