import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useState } from "react";
import { useProbationAndFeedback } from "../context/ProbationAndFeedbackContext";

const ProbationTracking = () => {
    const {
        probationRecords,
        triggerProbationEmails,
        emailLogs,
        loading
    } = useProbationAndFeedback();
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [emailTriggered, setEmailTriggered] = useState(false);

    const handleTriggerEmails = async (checkpoint) => {
        const confirmed = window.confirm(
            `Send probation Day ${checkpoint} emails to all pending employees?`
        );
        if (confirmed) {
            await triggerProbationEmails(checkpoint);
            setEmailTriggered(true);
            setTimeout(() => setEmailTriggered(false), 2000);
        }
    };

    const getCheckpointStatus = (record) => {
        const checkpoints = [
            { day: 30, status: record.day30Status },
            { day: 60, status: record.day60Status },
            { day: 90, status: record.day90Status },
        ];
        return checkpoints;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "bg-green-100 text-green-700";
            case "pending":
                return "bg-yellow-100 text-yellow-700";
            case "failed":
                return "bg-red-100 text-red-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    return (
        <MainLayout>
            <div className="max-w-6xl">
                <h2 className="text-2xl font-bold mb-6">Probation & Review Cycle Management</h2>

                {emailTriggered && (
                    <div className="mb-4 p-3 bg-green-100 text-green-700 rounded flex items-center gap-2">
                        ✓ Emails triggered successfully!
                    </div>
                )}

                {/* Reminder Schedule Info */}
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="font-bold text-blue-900 mb-3">📧 Automation Schedule</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <p className="font-semibold text-blue-900">Initial Trigger</p>
                            <p className="text-blue-700 text-xs mt-1">Employee + Manager receive initial probation checkpoint notification</p>
                        </div>
                        <div>
                            <p className="font-semibold text-blue-900">Reminders (+2d, +4d, +6d)</p>
                            <p className="text-blue-700 text-xs mt-1">Follow-up reminders sent to Employee & Manager if checkpoint not completed</p>
                        </div>
                        <div>
                            <p className="font-semibold text-blue-900">Escalation (+7d)</p>
                            <p className="text-blue-700 text-xs mt-1">If still pending, Admin receives escalation notification</p>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <button
                        onClick={() => handleTriggerEmails(30)}
                        disabled={loading}
                        className="bg-blue-500 text-white p-4 rounded-lg hover:bg-blue-600 transition disabled:bg-gray-400 font-semibold"
                    >
                        📧 Send Day 30 Emails
                    </button>
                    <button
                        onClick={() => handleTriggerEmails(60)}
                        disabled={loading}
                        className="bg-orange-500 text-white p-4 rounded-lg hover:bg-orange-600 transition disabled:bg-gray-400 font-semibold"
                    >
                        📧 Send Day 60 Emails
                    </button>
                    <button
                        onClick={() => handleTriggerEmails(90)}
                        disabled={loading}
                        className="bg-red-500 text-white p-4 rounded-lg hover:bg-red-600 transition disabled:bg-gray-400 font-semibold"
                    >
                        📧 Send Day 90 Emails
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-6">
                    {/* Probation Records List */}
                    <div className="col-span-2">
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-100 border-b-2 border-gray-200">
                                        <tr>
                                            <th className="text-left py-3 px-4">Employee</th>
                                            <th className="text-left py-3 px-4">Start Date</th>
                                            <th className="text-center py-3 px-4">Day 30</th>
                                            <th className="text-center py-3 px-4">Day 60</th>
                                            <th className="text-center py-3 px-4">Day 90</th>
                                            <th className="text-center py-3 px-4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {probationRecords.map((record) => (
                                            <tr
                                                key={record.id}
                                                onClick={() => setSelectedEmployee(record)}
                                                className={`border-b hover:bg-gray-50 transition cursor-pointer ${selectedEmployee?.id === record.id ? "bg-blue-50" : ""
                                                    }`}
                                            >
                                                <td className="py-3 px-4 font-semibold">{record.employeeName}</td>
                                                <td className="py-3 px-4">{record.startDate}</td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(record.day30Status)}`}>
                                                        {record.day30Status === "completed" ? "✓" : "○"}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(record.day60Status)}`}>
                                                        {record.day60Status === "completed" ? "✓" : "○"}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(record.day90Status)}`}>
                                                        {record.day90Status === "completed" ? "✓" : "○"}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <button className="text-primary hover:underline text-sm">View</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Details Panel */}
                    <div className="col-span-1">
                        {selectedEmployee ? (
                            <div className="bg-white p-6 rounded-lg shadow sticky top-6">
                                <h3 className="text-lg font-semibold mb-4">Probation Details</h3>

                                <div className="space-y-3 mb-6">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Employee</p>
                                        <p className="font-semibold mt-1">{selectedEmployee.employeeName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Start Date</p>
                                        <p className="font-semibold mt-1">{selectedEmployee.startDate}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Next Checkpoint</p>
                                        <p className="font-semibold mt-1 text-orange-600">{selectedEmployee.nextCheckpoint}</p>
                                        <p className="text-xs text-gray-600 mt-1">{selectedEmployee.nextCheckpointDate}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Notes</p>
                                        <p className="font-semibold mt-1 text-sm">{selectedEmployee.progressNotes}</p>
                                    </div>
                                </div>

                                {/* Checkpoint Progress */}
                                <div className="mb-6 p-3 bg-gray-50 rounded">
                                    <p className="text-xs text-gray-600 font-semibold mb-3">📋 Checkpoints:</p>
                                    {getCheckpointStatus(selectedEmployee).map((cp) => (
                                        <div key={cp.day} className="flex items-center gap-2 mb-2">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(cp.status)}`}>
                                                Day {cp.day}
                                            </span>
                                            <span className="text-xs text-gray-600 capitalize">{cp.status}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Progress Bar */}
                                <div className="mb-4">
                                    <p className="text-xs text-gray-600 mb-2">Progress</p>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-primary h-2 rounded-full transition-all"
                                            style={{
                                                width: `${(selectedEmployee.probationDays / 90) * 100}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {selectedEmployee.probationDays} of 90 days completed
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
                                <p>Select an employee to view details</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Email Trigger Logs */}
                <div className="mt-6 bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">📧 Email Trigger History</h3>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="border-b-2 border-gray-200">
                                <tr>
                                    <th className="text-left py-2 px-2">Type</th>
                                    <th className="text-left py-2 px-2">Employee</th>
                                    <th className="text-left py-2 px-2">Recipient</th>
                                    <th className="text-left py-2 px-2">Sent Date</th>
                                    <th className="text-left py-2 px-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {emailLogs.map((log) => (
                                    <tr key={log.id} className="border-b hover:bg-gray-50">
                                        <td className="py-2 px-2">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                                {log.type.replace(/_/g, " ")}
                                            </span>
                                        </td>
                                        <td className="py-2 px-2">{log.employeeName || "System"}</td>
                                        <td className="py-2 px-2 text-xs text-gray-600">{log.recipientEmail}</td>
                                        <td className="py-2 px-2">{log.sentDate}</td>
                                        <td className="py-2 px-2">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold ${log.status === "sent"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                                }`}>
                                                {log.status === "sent" ? "✓ Sent" : "⏳ Queued"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default ProbationTracking;
