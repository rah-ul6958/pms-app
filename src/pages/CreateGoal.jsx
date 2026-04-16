import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoals } from "../context/GoalsContext";
import { useAuth } from "../context/AuthContext";

const CreateGoal = () => {
    const [title, setTitle] = useState("");
    const [progress, setProgress] = useState("");
    const [deadline, setDeadline] = useState("");
    const [status, setStatus] = useState("Not Started");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { addGoal } = useGoals();
    const { user } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validation
        if (!title.trim()) {
            setError("Goal title is required");
            return;
        }

        if (!deadline) {
            setError("Deadline is required");
            return;
        }

        const progressNum = parseInt(progress) || 0;
        if (progressNum < 0 || progressNum > 100) {
            setError("Progress must be between 0 and 100");
            return;
        }

        setLoading(true);

        try {
            const newGoal = {
                title: title.trim(),
                progress: progressNum,
                dueDate: deadline,
                status,
                assignedTo: user?.id,
                assignee: user?.name || "Unknown",
            };

            await addGoal(newGoal);

            // Success message
            alert("Goal created successfully! 🎉");

            // Reset form
            setTitle("");
            setProgress("");
            setDeadline("");
            setStatus("Not Started");

            // Navigate back to dashboard
            if (user?.role === "employee") {
                navigate("/employee");
            } else if (user?.role === "manager") {
                navigate("/manager");
            }
        } catch (err) {
            setError("Failed to create goal. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainLayout>

            <div className="max-w-2xl">
                <h2 className="text-2xl font-bold mb-6">Create New Goal</h2>

                <div className="bg-white p-8 rounded-xl shadow">

                    {/* Error Message */}
                    {error && (
                        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Goal Title */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Goal Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                                placeholder="e.g., Complete React certification"
                                disabled={loading}
                                maxLength={100}
                            />
                            <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
                        </div>

                        {/* Initial Progress */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Initial Progress (%) <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="number"
                                    value={progress}
                                    onChange={(e) => setProgress(e.target.value)}
                                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                                    placeholder="0"
                                    min="0"
                                    max="100"
                                    disabled={loading}
                                />
                                <span className="text-gray-600 font-semibold">{progress || 0}%</span>
                            </div>
                        </div>

                        {/* Deadline */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Deadline <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                                disabled={loading}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Initial Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                                disabled={loading}
                            >
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Pending Approval">Pending Approval</option>
                            </select>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="primary-button flex-1 rounded-2xl py-3 font-semibold transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {loading ? "Creating..." : "Create Goal"}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>

                </div>
            </div>

        </MainLayout>
    );
};

export default CreateGoal;
