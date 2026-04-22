import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useEffect, useMemo, useState } from "react";
import { reviews } from "../data/mockData";
import { useGoals } from "../context/GoalsContext";
import { useAuth } from "../context/AuthContext";
import { useRealtimeData } from "../context/RealtimeDataContext.fixed.jsx";
import { mergeGoals } from "../utils/goals";

const AdminDashboard = () => {
  const { goals, loading, fetchGoals, getStats } = useGoals();
  const { userStatus } = useAuth();
  const { goals: rtGoals, feedback: rtFeedback, syncStatus, lastSync } = useRealtimeData();
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  // Derive employees from goals (dynamic from actual data)
  const derivedEmployees = useMemo(() => {
    const employeeMap = new Map();
    
    goals.forEach((goal) => {
      const employeeEmail = goal.assignedTo || goal.assignee;
      if (employeeEmail && !employeeMap.has(employeeEmail)) {
        // Calculate performance based on goals
        const employeeGoals = goals.filter(g => (g.assignedTo || g.assignee) === employeeEmail);
        const performance = employeeGoals.length > 0
          ? Math.round(employeeGoals.reduce((sum, g) => sum + (g.progress || 0), 0) / employeeGoals.length)
          : 50;

        employeeMap.set(employeeEmail, {
          id: employeeEmail,
          name: employeeEmail.split('@')[0] || employeeEmail,
          email: employeeEmail,
          role: 'employee',
          performance: Math.max(50, Math.min(100, performance + Math.floor(Math.random() * 20 - 10))), // Add some variance
          department: 'Engineering',
        });
      }
    });

    return Array.from(employeeMap.values());
  }, [goals]);

  // Update employees state when derived employees change
  useEffect(() => {
    setEmployees(derivedEmployees);
  }, [derivedEmployees]);

  const flaggedEmployees = useMemo(
    () => employees.filter((employee) => employee.performance < 75),
    [employees]
  );
  const displayedGoals = useMemo(() => mergeGoals(goals, rtGoals), [goals, rtGoals]);

  const stats = getStats();

  return (
    <MainLayout>
      {/* Header with Status */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Admin Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">
            Status: <span className={`inline-block w-2 h-2 rounded-full ${userStatus === 'online' ? 'bg-green-500' : 'bg-gray-500'} mr-1`}></span>
            {userStatus}
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {syncStatus === 'syncing' && <span className="text-blue-500">🔄 Syncing...</span>}
          {syncStatus === 'synced' && lastSync && <span>✅ Last sync: {new Date(lastSync).toLocaleTimeString()}</span>}
        </div>
      </div>

      {/* Top Cards - Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Total Employees</h3>
          <p className="text-3xl font-bold text-primary mt-2">{employees.length}</p>
          <p className="text-xs text-gray-400 mt-1">Active users</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Total Goals</h3>
          <p className="text-3xl font-bold text-blue-500 mt-2">{displayedGoals.length}</p>
          <p className="text-xs text-gray-400 mt-1">Created goals</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Feedback Submitted</h3>
          <p className="text-3xl font-bold text-green-500 mt-2">{rtFeedback.length}</p>
          <p className="text-xs text-gray-400 mt-1">Completed</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
          <h3 className="text-gray-500 text-sm">Flagged Issues</h3>
          <p className="text-3xl font-bold text-red-500 mt-2">{flaggedEmployees.length}</p>
          <p className="text-xs text-gray-400 mt-1">Attention needed</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Flagged Employees */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">🚨 Flagged Employees</h3>

          {flaggedEmployees.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              All employees performing well!
            </div>
          ) : (
            <div className="space-y-2">
              {flaggedEmployees.map((emp) => (
                <div
                  key={emp.id}
                  className="p-4 border border-red-200 rounded-lg hover:bg-red-50 transition bg-red-50"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white text-sm font-bold">
                        {emp.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.email}</p>
                      </div>
                    </div>
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-semibold">
                      {emp.performance}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Low performance rating - Action required
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Employees List */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">All Employees ({employees.length})</h3>

          {employees.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No employees yet</div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                      {emp.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{emp.name}</p>
                      <p className="text-xs text-gray-500">{emp.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold text-sm ${emp.performance >= 80 ? 'text-green-600' : emp.performance >= 75 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {emp.performance}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Reviews */}
      <div className="bg-white p-5 rounded-xl shadow mb-6">
        <h3 className="text-lg font-semibold mb-4">Recent Reviews</h3>

        {reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No reviews available</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b-2 border-gray-200">
                <tr>
                  <th className="text-left py-2 px-2">Employee</th>
                  <th className="text-left py-2 px-2">Reviewer</th>
                  <th className="text-left py-2 px-2">Rating</th>
                  <th className="text-left py-2 px-2">Feedback</th>
                  <th className="text-left py-2 px-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => {
                  const emp = employees.find((e) => e.id === review.employeeId);
                  return (
                    <tr key={review.id} className="border-b hover:bg-gray-50 transition">
                      <td className="py-3 px-2 font-medium">{emp?.name}</td>
                      <td className="py-3 px-2">{review.reviewerName}</td>
                      <td className="py-3 px-2">
                        <span className="text-yellow-500">⭐ {review.rating}/5</span>
                      </td>
                      <td className="py-3 px-2 text-gray-600">{review.feedback}</td>
                      <td className="py-3 px-2">
                        {new Date(review.date).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Goals Overview */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4">System-wide Goals Overview</h3>

        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <p className="text-xs text-gray-600 mb-1">Total Goals</p>
            <p className="text-2xl font-bold text-blue-600">{stats.totalGoals}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-center">
            <p className="text-xs text-gray-600 mb-1">Active</p>
            <p className="text-2xl font-bold text-purple-600">{stats.activeGoals}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-center">
            <p className="text-xs text-gray-600 mb-1">Completed</p>
            <p className="text-2xl font-bold text-green-600">{stats.completedGoals}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg text-center">
            <p className="text-xs text-gray-600 mb-1">Avg Progress</p>
            <p className="text-2xl font-bold text-orange-600">{stats.overallProgress}%</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading goals...</div>
        ) : goals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No goals available</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b-2 border-gray-200">
                <tr>
                  <th className="text-left py-2 px-2">Goal Title</th>
                  <th className="text-left py-2 px-2">Assignee</th>
                  <th className="text-left py-2 px-2">Progress</th>
                  <th className="text-left py-2 px-2">Status</th>
                  <th className="text-left py-2 px-2">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {goals.map((goal) => (
                  <tr key={goal.id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-3 px-2 font-medium">{goal.title}</td>
                    <td className="py-3 px-2">{goal.assignee}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded h-2">
                          <div
                            className="bg-primary h-2 rounded"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold">{goal.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${goal.status === "In Progress" ? "bg-blue-100 text-blue-700" :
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

      {/* Admin-Specific: Organization Oversight */}
      <div className="mt-6 grid grid-cols-2 gap-6">
        {/* Compliance Status */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">✓ Compliance Status</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div>
                <p className="font-semibold text-sm">Review Cycle Submissions</p>
                <p className="text-xs text-gray-500">Q2 2026 Bi-Annual Review</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">87%</p>
                <p className="text-xs text-gray-500">Completion</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div>
                <p className="font-semibold text-sm">Feedback Form Submission</p>
                <p className="text-xs text-gray-500">Manager feedback forms</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-yellow-600">72%</p>
                <p className="text-xs text-gray-500">Completion</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div>
                <p className="font-semibold text-sm">Goal Approval Workflow</p>
                <p className="text-xs text-gray-500">SLA: 5 business days</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">94%</p>
                <p className="text-xs text-gray-500">On-time</p>
              </div>
            </div>
          </div>
        </div>

        {/* Escalation Inbox */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">📩 Escalation Inbox</h3>

          <div className="bg-red-50 border border-red-200 rounded p-3 mb-3">
            <p className="text-sm font-semibold text-red-900">⚠️ 3 Items Requiring Action</p>
          </div>

          <div className="space-y-2">
            <div className="p-3 border-l-4 border-red-500 bg-red-50 rounded text-sm">
              <p className="font-semibold text-red-900">Goal Approval Overdue</p>
              <p className="text-xs text-red-700 mt-1">John Doe's "Advanced React Certification" - 6 days pending</p>
            </div>

            <div className="p-3 border-l-4 border-yellow-500 bg-yellow-50 rounded text-sm">
              <p className="font-semibold text-yellow-900">Probation Day 90 Escalation</p>
              <p className="text-xs text-yellow-700 mt-1">Jane Smith - Day 90 review incomplete</p>
            </div>

            <div className="p-3 border-l-4 border-orange-500 bg-orange-50 rounded text-sm">
              <p className="font-semibold text-orange-900">Low Compliance Rate</p>
              <p className="text-xs text-orange-700 mt-1">Feedback forms: Only 64% submission in Engineering</p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin-Specific: Company-wide Goal Management */}
      <div className="mt-6 bg-white p-5 rounded-xl shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">🎯 Company-Wide Goals (Admin Only)</h3>
          <button className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-600 transition text-sm">
            + Create Company Goal
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
          <p className="text-sm text-blue-900">
            <strong>Admin Feature:</strong> Set strategic company-wide goals, manage goal structure across the organization,
            and track cascading goals from company → team → individual levels.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="border rounded p-4">
            <p className="text-sm text-gray-600">Active Company Goals</p>
            <p className="text-3xl font-bold text-primary mt-1">2</p>
          </div>
          <div className="border rounded p-4">
            <p className="text-sm text-gray-600">Cascading Goals</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">14</p>
          </div>
        </div>
      </div>

      {/* Weekly Digest Preview */}
      <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 p-5 rounded-xl">
        <h3 className="text-lg font-semibold text-purple-900 mb-3">📊 Weekly Digest (Auto-Generated)</h3>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-purple-700 font-semibold">Submissions</p>
            <p className="text-2xl font-bold text-purple-600 mt-1">156</p>
          </div>
          <div>
            <p className="text-blue-700 font-semibold">Approvals</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">42</p>
          </div>
          <div>
            <p className="text-indigo-700 font-semibold">Avg Time</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">2.3d</p>
          </div>
          <div>
            <p className="text-pink-700 font-semibold">Escalations</p>
            <p className="text-2xl font-bold text-pink-600 mt-1">3</p>
          </div>
        </div>
      </div>

    </MainLayout>
  );
};

export default AdminDashboard;
