import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useGoals } from "../context/GoalsContext";
import { useEffect, useMemo } from "react";
import { employees } from "../data/mockData";

const ManagerDashboard = () => {
  const { goals, loading, fetchGoals, getStats } = useGoals();

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const stats = getStats();
  const pendingApprovals = useMemo(
    () => goals.filter((goal) => goal.status === "Pending Approval"),
    [goals]
  );
  const managerTeamMembers = employees.filter((e) => e.role === "employee");

  return (
    <MainLayout>

      <h2 className="text-2xl font-bold mb-6">Manager Dashboard</h2>

      {/* Top Cards - Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Team Members</h3>
          <p className="text-3xl font-bold text-primary mt-2">{managerTeamMembers.length}</p>
          <p className="text-xs text-gray-400 mt-1">Active employees</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Pending Approvals</h3>
          <p className="text-3xl font-bold text-yellow-500 mt-2">{pendingApprovals.length}</p>
          <p className="text-xs text-gray-400 mt-1">Awaiting decision</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Active Goals</h3>
          <p className="text-3xl font-bold text-blue-500 mt-2">{stats.activeGoals}</p>
          <p className="text-xs text-gray-400 mt-1">In progress</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Team Performance</h3>
          <p className="text-3xl font-bold text-green-500 mt-2">{stats.overallProgress}%</p>
          <p className="text-xs text-gray-400 mt-1">Average progress</p>
        </div>

      </div>

      {/* Approval Section */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Pending Approvals */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Pending Approvals</h3>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : pendingApprovals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No pending approvals
            </div>
          ) : (
            <div className="space-y-2">
              {pendingApprovals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{goal.assignee}</p>
                    <p className="text-sm text-gray-500">{goal.title}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded hover:bg-green-200 transition">
                      Approve
                    </button>
                    <button className="px-3 py-1 bg-red-100 text-red-700 text-xs rounded hover:bg-red-200 transition">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team Overview */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Team Members</h3>

          <div className="space-y-2">
            {managerTeamMembers.map((emp) => (
              <div
                key={emp.id}
                className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50 transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={emp.avatar}
                    alt={emp.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-800">{emp.name}</p>
                    <p className="text-xs text-gray-500">{emp.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{emp.performance}%</p>
                  <p className="text-xs text-gray-500">Performance</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Goals */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4">Team Goals Overview</h3>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : goals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No goals available</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b-2 border-gray-200">
                <tr>
                  <th className="text-left py-2 px-2">Goal</th>
                  <th className="text-left py-2 px-2">Assignee</th>
                  <th className="text-left py-2 px-2">Progress</th>
                  <th className="text-left py-2 px-2">Status</th>
                  <th className="text-left py-2 px-2">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {goals.slice(0, 5).map((goal) => (
                  <tr key={goal.id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-3 px-2 font-medium">{goal.title}</td>
                    <td className="py-3 px-2">{goal.assignee}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded h-2">
                          <div
                            className="bg-primary h-2 rounded"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                        <span className="text-xs">{goal.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${goal.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                        goal.status === "Completed" ? "bg-green-100 text-green-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>
                        {goal.status}
                      </span>
                    </td>
                    <td className="py-3 px-2">{new Date(goal.deadline).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manager-Specific: Team Goal Assignment */}
      <div className="mt-6 bg-white p-5 rounded-xl shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">👥 Assign Team Goals</h3>
          <button className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-600 transition text-sm">
            + New Team Goal
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
          <p className="text-sm text-blue-900">
            <strong>Team Manager Feature:</strong> Create goals specific to your team, assign them to team members, and weight them based on strategic importance.
            All team goals are aligned with company-level objectives.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="border rounded p-4">
            <p className="text-sm text-gray-600 font-semibold">Goals Assigned</p>
            <p className="text-2xl font-bold text-primary mt-1">12</p>
          </div>
          <div className="border rounded p-4">
            <p className="text-sm text-gray-600 font-semibold">Avg Team Progress</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">68%</p>
          </div>
          <div className="border rounded p-4">
            <p className="text-sm text-gray-600 font-semibold">Weighted Allocation</p>
            <p className="text-2xl font-bold text-green-600 mt-1">100%</p>
          </div>
        </div>
      </div>

      {/* Manager-Specific: Team Ratings */}
      <div className="mt-6 bg-white p-5 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4">⭐ Team Performance Ratings</h3>

        <div className="space-y-3">
          {managerTeamMembers.slice(0, 3).map((emp) => (
            <div key={emp.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div className="flex-1">
                <p className="font-semibold">{emp.name}</p>
                <p className="text-xs text-gray-500">{emp.department}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{emp.performance}%</p>
                  <p className="text-xs text-gray-500">Performance</p>
                </div>
                <button className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded text-xs hover:bg-yellow-200 transition">
                  Rate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </MainLayout>
  );
};

export default ManagerDashboard;
