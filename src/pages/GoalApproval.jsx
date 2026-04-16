import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useState } from "react";
import { useProbationAndFeedback } from "../context/ProbationAndFeedbackContext";
import { useGoalCascading } from "../context/GoalCascadingContext";

const GoalApproval = () => {
    const { goalApprovals, approveGoal, loading } = useProbationAndFeedback();
    const { companyLevelGoals } = useGoalCascading();
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [approvalNotes, setApprovalNotes] = useState("");

    const pendingGoals = goalApprovals.filter((g) => g.status === "pending");
    const approvedGoals = goalApprovals.filter((g) => g.status === "approved");
    const rejectedGoals = goalApprovals.filter((g) => g.status === "rejected");

    const handleApprove = async () => {
        if (!selectedGoal) return;
        await approveGoal(selectedGoal.id, true, approvalNotes);
        alert("Goal approved! ✅");
        setSelectedGoal(null);
        setApprovalNotes("");
    };

    const handleReject = async () => {
        if (!selectedGoal) return;
        await approveGoal(selectedGoal.id, false, approvalNotes);
        alert("Goal rejected! ❌");
        setSelectedGoal(null);
        setApprovalNotes("");
    };

    return (
        <MainLayout>
            <div className="max-w-6xl">
                <h2 className="text-2xl font-bold mb-6">Goal Approval Workflow</h2>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Pending</p>
                        <p className="text-3xl font-bold text-yellow-600 mt-2">{pendingGoals.length}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Approved</p>
                        <p className="text-3xl font-bold text-green-600 mt-2">{approvedGoals.length}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Rejected</p>
                        <p className="text-3xl font-bold text-red-600 mt-2">{rejectedGoals.length}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow">
                        <p className="text-gray-600 text-sm">Total</p>
                        <p className="text-3xl font-bold text-blue-600 mt-2">{goalApprovals.length}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                    {/* Pending Goals List */}
                    <div className="col-span-2">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-semibold mb-4">Pending Approvals</h3>

                            {pendingGoals.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    No pending goals for approval
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pendingGoals.map((goal) => (
                                        <div
                                            key={goal.id}
                                            onClick={() => setSelectedGoal(goal)}
                                            className={`p-4 border-l-4 rounded cursor-pointer transition ${selectedGoal?.id === goal.id
                                                    ? "border-primary bg-blue-50 border-l-primary"
                                                    : "border-yellow-400 hover:bg-gray-50"
                                                }`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <h4 className="font-semibold">{goal.goalTitle}</h4>
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        {goal.goalDescription}
                                                    </p>
                                                    <div className="mt-2 flex gap-4 text-xs text-gray-500">
                                                        <span>📍 {goal.employeeName}</span>
                                                        <span>📅 {goal.submittedDate}</span>
                                                        <span>🎯 {goal.alignedWith}</span>
                                                    </div>
                                                </div>
                                                <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-semibold">
                                                    Pending
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Approval Panel */}
                    <div className="col-span-1">
                        {selectedGoal ? (
                            <div className="bg-white p-6 rounded-lg shadow sticky top-6">
                                <h3 className="text-lg font-semibold mb-4">Approval Details</h3>

                                <div className="space-y-4 mb-6">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Goal Title</p>
                                        <p className="font-semibold mt-1">{selectedGoal.goalTitle}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Employee</p>
                                        <p className="font-semibold mt-1">{selectedGoal.employeeName}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Deadline</p>
                                        <p className="font-semibold mt-1">{selectedGoal.deadline}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 uppercase">Company Goal Alignment</p>
                                        <p className="font-semibold mt-1">{selectedGoal.alignedWith}</p>
                                    </div>
                                </div>

                                {/* Company Goals Reference */}
                                <div className="mb-6 p-3 bg-blue-50 rounded">
                                    <p className="text-xs text-gray-600 mb-2">📌 Related Company Goals:</p>
                                    {companyLevelGoals.map((cg) => (
                                        <p key={cg.id} className="text-xs text-blue-700 font-semibold">
                                            • {cg.title}
                                        </p>
                                    ))}
                                </div>

                                {/* Approval Notes */}
                                <div className="mb-4">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Approval Notes
                                    </label>
                                    <textarea
                                        value={approvalNotes}
                                        onChange={(e) => setApprovalNotes(e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                        rows="3"
                                        placeholder="Enter notes for this decision..."
                                    />
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-2">
                                    <button
                                        onClick={handleApprove}
                                        disabled={loading}
                                        className="w-full bg-green-500 text-white py-2 rounded font-semibold hover:bg-green-600 transition disabled:bg-gray-400"
                                    >
                                        ✓ Approve
                                    </button>
                                    <button
                                        onClick={handleReject}
                                        disabled={loading}
                                        className="w-full bg-red-500 text-white py-2 rounded font-semibold hover:bg-red-600 transition disabled:bg-gray-400"
                                    >
                                        ✕ Reject
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
                                <p>Select a goal to review</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Approved and Rejected tabs */}
                <div className="mt-6 bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">History</h3>

                    <div className="space-y-4">
                        {approvedGoals.map((goal) => (
                            <div key={goal.id} className="p-3 border-l-4 border-green-400 bg-green-50 rounded">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold">{goal.goalTitle}</p>
                                        <p className="text-sm text-gray-600">{goal.employeeName}</p>
                                        <p className="text-xs text-gray-500 mt-1">✓ Approved by {goal.approvedBy}</p>
                                    </div>
                                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Approved</span>
                                </div>
                            </div>
                        ))}

                        {rejectedGoals.map((goal) => (
                            <div key={goal.id} className="p-3 border-l-4 border-red-400 bg-red-50 rounded">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold">{goal.goalTitle}</p>
                                        <p className="text-sm text-gray-600">{goal.employeeName}</p>
                                        <p className="text-xs text-gray-500 mt-1">✕ Rejected by {goal.approvedBy}</p>
                                    </div>
                                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">Rejected</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default GoalApproval;
