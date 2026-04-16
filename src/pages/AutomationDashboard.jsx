import { useEffect, useState } from 'react';
import { useProbationAndFeedback } from '../context/ProbationAndFeedbackContext';

const AutomationDashboard = () => {
    const { getAutomationStatus, emailLogs } = useProbationAndFeedback();
    const [metrics, setMetrics] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const status = getAutomationStatus();
        setMetrics(status);
    }, [getAutomationStatus]);

    if (!metrics) {
        return <div className="p-6">Loading automation status...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Automation Rules Engine</h2>
                <p className="text-gray-600">Monitor triggers, reminders, and escalations</p>
            </div>

            {/* Email Metrics Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Total Emails</p>
                    <p className="text-3xl font-bold text-blue-600">{metrics.emailMetrics.total}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Sent</p>
                    <p className="text-3xl font-bold text-green-600">{metrics.emailMetrics.sent}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Queued</p>
                    <p className="text-3xl font-bold text-yellow-600">{metrics.emailMetrics.queued}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-gray-600 text-sm">Delivery Rate</p>
                    <p className="text-3xl font-bold text-purple-600">{metrics.emailMetrics.deliveryRate}%</p>
                </div>
            </div>

            {/* Alerts Section */}
            {metrics.overdueApprovals.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="font-bold text-red-600 mb-3">⚠️ {metrics.overdueApprovals.length} Overdue Goal Approvals</h3>
                    <div className="space-y-2">
                        {metrics.overdueApprovals.map((goal) => (
                            <div key={goal.id} className="bg-white p-2 rounded text-sm">
                                <p className="font-medium">{goal.description}</p>
                                <p className="text-gray-600">By {goal.employeeName} - Submitted {goal.submissionDate}</p>
                                <p className="text-red-600 text-xs">→ Auto-escalated to Admin</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tab Navigation */}
            <div className="flex gap-4 border-b">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 font-medium ${activeTab === 'overview'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    Automation Rules
                </button>
                <button
                    onClick={() => setActiveTab('upcoming')}
                    className={`px-4 py-2 font-medium ${activeTab === 'upcoming'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    Upcoming Triggers
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-4 py-2 font-medium ${activeTab === 'history'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    Email History
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Automation Rules Configuration</h3>

                    {/* Probation Rules */}
                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                            <span className="text-2xl">📋</span> Probation Checkpoints
                        </h4>
                        <div className="grid grid-cols-3 gap-4">
                            {[30, 60, 90].map((day) => (
                                <div key={day} className="border rounded p-4">
                                    <p className="font-bold text-lg text-blue-600">Day {day}</p>
                                    <p className="text-sm text-gray-600 mt-2">
                                        <strong>Recipients:</strong> Employee, Manager
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <strong>Reminders:</strong> +2d, +4d, +6d
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <strong>Escalation:</strong> Admin at +7d
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Review Cycle Rules */}
                    <div className="bg-white p-6 rounded-lg shadow space-y-4">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                            <span className="text-2xl">📅</span> Review Cycles
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="border rounded p-4">
                                <p className="font-bold text-purple-600">Bi-Annual (Feb 1 & Aug 1)</p>
                                <p className="text-sm text-gray-600 mt-2">
                                    • Reminder to employees: 5th & 15th<br />
                                    • Admin reminder: 22nd<br />
                                    • Recipients: All employees + managers
                                </p>
                            </div>
                            <div className="border rounded p-4">
                                <p className="font-bold text-purple-600">Quarterly (1st of month)</p>
                                <p className="text-sm text-gray-600 mt-2">
                                    • Reminder to employees: 5th & 15th<br />
                                    • Admin reminder: 22nd<br />
                                    • Recipients: All employees + managers
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Goal Approval Rule */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                            <span className="text-2xl">🎯</span> Goal Approval Workflow
                        </h4>
                        <div className="mt-4 p-4 bg-blue-50 rounded">
                            <p className="font-medium text-blue-900">
                                Auto-Escalation: If not approved within 5 business days
                            </p>
                            <div className="mt-3 space-y-2 text-sm text-blue-800">
                                <p>
                                    <strong>Days 1-5:</strong> Manager receives goal approval request
                                </p>
                                <p className="text-orange-600">
                                    <strong>Day 6+:</strong> Automatically escalates to Admin dashboard
                                </p>
                                <p>
                                    <strong>On Decision:</strong> Employee notified of approval/rejection
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'upcoming' && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Upcoming Probation Triggers</h3>

                    <div className="space-y-3">
                        {metrics.upcomingProbation.map((item, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-lg shadow">
                                <h4 className="font-bold text-gray-800">{item.employee}</h4>
                                <div className="grid grid-cols-3 gap-4 mt-3">
                                    <div className="p-3 bg-blue-50 rounded">
                                        <p className="text-xs text-blue-600 font-bold">Day 30</p>
                                        <p className="text-sm text-gray-700">{item.day30.toDateString()}</p>
                                    </div>
                                    <div className="p-3 bg-yellow-50 rounded">
                                        <p className="text-xs text-yellow-600 font-bold">Day 60</p>
                                        <p className="text-sm text-gray-700">{item.day60.toDateString()}</p>
                                    </div>
                                    <div className="p-3 bg-red-50 rounded">
                                        <p className="text-xs text-red-600 font-bold">Day 90</p>
                                        <p className="text-sm text-gray-700">{item.day90.toDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <h3 className="text-lg font-bold text-gray-800 mt-6">Overdue Goal Approvals</h3>
                    {metrics.overdueApprovals.length > 0 ? (
                        <div className="space-y-3">
                            {metrics.overdueApprovals.map((goal) => (
                                <div key={goal.id} className="bg-red-50 p-4 rounded-lg shadow border border-red-200">
                                    <h4 className="font-bold text-red-800">{goal.description}</h4>
                                    <p className="text-sm text-gray-700 mt-1">By: {goal.employeeName}</p>
                                    <p className="text-sm text-red-600 mt-2">
                                        ⚠️ Awaiting approval - Auto-escalated to Admin
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-600">All goal approvals are on time ✓</p>
                    )}
                </div>
            )}

            {activeTab === 'history' && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Email Trigger History</h3>

                    <div className="bg-white rounded-lg shadow overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Recipient(s)</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Sent Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700">Template</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {emailLogs
                                    .sort((a, b) => new Date(b.sent || b.sentDate) - new Date(a.sent || a.sentDate))
                                    .slice(0, 20)
                                    .map((log) => (
                                        <tr key={log.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-3 text-sm font-medium text-gray-700">
                                                {log.type}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-600">
                                                {Array.isArray(log.recipients)
                                                    ? log.recipients.join(', ')
                                                    : log.email || log.recipientEmail}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-600">
                                                {log.sent
                                                    ? new Date(log.sent).toDateString()
                                                    : log.sentDate}
                                            </td>
                                            <td className="px-6 py-3 text-sm">
                                                <span
                                                    className={`px-2 py-1 rounded text-xs font-medium ${log.status === 'sent'
                                                            ? 'bg-green-100 text-green-800'
                                                            : log.status === 'queued'
                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                : 'bg-red-100 text-red-800'
                                                        }`}
                                                >
                                                    {log.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-600">
                                                {log.template}
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AutomationDashboard;
