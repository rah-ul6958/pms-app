import MainLayout from "../layouts/MainLayout.fixed.jsx";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useProbationAndFeedback } from "../context/ProbationAndFeedbackContext";

const FeedbackForms = () => {
    const { user } = useAuth();
    const { feedbackData, submitFeedback, feedbackTemplates, loading } = useProbationAndFeedback();
    const [selectedForm, setSelectedForm] = useState(null);
    const [responses, setResponses] = useState({});
    const [showForm, setShowForm] = useState(false);

    const userRole = user?.role || "employee";
    const availableTemplates = feedbackTemplates[userRole] || [];

    const handleFormSelect = (template) => {
        setSelectedForm(template);
        setResponses({});
        setShowForm(true);
    };

    const handleInputChange = (field, value) => {
        setResponses({ ...responses, [field]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await submitFeedback({
                employeeId: user?.id,
                submittedBy: user?.name,
                formType: selectedForm.name,
                responses,
            });

            alert("Feedback submitted successfully! ✅");
            setShowForm(false);
            setSelectedForm(null);
            setResponses({});
        } catch (_error) {
            alert("Failed to submit feedback");
        }
    };

    return (
        <MainLayout>
            <div className="max-w-6xl">
                <h2 className="text-2xl font-bold mb-6">Feedback Forms</h2>

                {/* Role-Specific Instructions */}
                <div className="mb-6 p-5 rounded-lg border-l-4" style={{
                    borderColor: userRole === 'employee' ? '#3b82f6' : userRole === 'manager' ? '#f59e0b' : '#8b5cf6',
                    backgroundColor: userRole === 'employee' ? '#eff6ff' : userRole === 'manager' ? '#fffbeb' : '#faf5ff'
                }}>
                    {userRole === 'employee' && (
                        <div>
                            <p className="font-semibold text-blue-900">👤 Employee Feedback</p>
                            <p className="text-sm text-blue-700 mt-1">
                                Submit self-assessments and feedback on your progress. Your responses help your manager understand your perspective and growth.
                            </p>
                        </div>
                    )}
                    {userRole === 'manager' && (
                        <div>
                            <p className="font-semibold text-amber-900">👥 Manager Feedback</p>
                            <p className="text-sm text-amber-700 mt-1">
                                Provide performance reviews, final ratings, and goal approval decisions for your team members. Use the Goal Approval section to approve or reject proposed goals.
                            </p>
                        </div>
                    )}
                    {userRole === 'admin' && (
                        <div>
                            <p className="font-semibold text-purple-900">🔍 Admin Overview</p>
                            <p className="text-sm text-purple-700 mt-1">
                                View all feedback submissions across the organization. Flag responses that indicate performance concerns or praise exceptional work. Monitor compliance with feedback deadlines.
                            </p>
                        </div>
                    )}
                </div>

                {!showForm ? (
                    <>
                        {/* Available Forms */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {availableTemplates.map((template) => (
                                <div
                                    key={template.id}
                                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer border border-gray-200"
                                    onClick={() => handleFormSelect(template)}
                                >
                                    <h3 className="text-lg font-semibold mb-2">{template.name}</h3>
                                    <p className="text-gray-600 text-sm mb-4">
                                        {template.fields.length} fields to complete
                                    </p>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {template.fields.map((field, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs"
                                            >
                                                {field}
                                            </span>
                                        ))}
                                    </div>
                                    <button className="w-full bg-primary text-white py-2 rounded hover:bg-indigo-600 transition">
                                        Start Form
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Submissions History */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-semibold mb-4">Submission History</h3>

                            {feedbackData.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    No submissions yet
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="border-b-2 border-gray-200">
                                            <tr>
                                                <th className="text-left py-2 px-2">Form Type</th>
                                                <th className="text-left py-2 px-2">Submitted By</th>
                                                <th className="text-left py-2 px-2">Status</th>
                                                <th className="text-left py-2 px-2">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {feedbackData.map((submission) => (
                                                <tr key={submission.id} className="border-b hover:bg-gray-50 transition">
                                                    <td className="py-3 px-2 font-medium">{submission.formType}</td>
                                                    <td className="py-3 px-2">{submission.submittedBy}</td>
                                                    <td className="py-3 px-2">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${submission.status === "submitted"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-yellow-100 text-yellow-700"
                                                            }`}>
                                                            {submission.status === "submitted" ? "✓ Submitted" : "In Progress"}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        {submission.submittedDate || "—"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="bg-white p-8 rounded-lg shadow max-w-2xl">
                        <button
                            onClick={() => setShowForm(false)}
                            className="mb-4 text-primary hover:underline flex items-center gap-2"
                        >
                            ← Back to Forms
                        </button>

                        <h3 className="text-2xl font-bold mb-6">{selectedForm.name}</h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {selectedForm.fields.map((field, idx) => (
                                <div key={idx}>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        {field} <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={responses[field] || ""}
                                        onChange={(e) => handleInputChange(field, e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
                                        placeholder={`Enter your ${field.toLowerCase()}`}
                                        rows="4"
                                        required
                                    />
                                </div>
                            ))}

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-indigo-600 transition disabled:bg-gray-400"
                                >
                                    {loading ? "Submitting..." : "Submit Feedback"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </MainLayout>
    );
};

export default FeedbackForms;
