const STATUS_LABELS = {
  draft: "Not Started",
  not_started: "Not Started",
  in_progress: "In Progress",
  pending_approval: "Pending Approval",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
};

const STATUS_TO_API = {
  "Not Started": "draft",
  "In Progress": "in_progress",
  "Pending Approval": "pending_approval",
  Approved: "approved",
  Rejected: "rejected",
  Completed: "completed",
};

export const getGoalStatusLabel = (status = "") => {
  if (!status) return "Not Started";
  return STATUS_LABELS[status] || status;
};

export const getGoalStatusForApi = (status = "") => {
  if (!status) return "draft";
  return STATUS_TO_API[status] || status;
};

export const normalizeGoal = (goal = {}) => {
  const progress = Number(goal.progress ?? 0);
  const dueDate = goal.dueDate || goal.deadline || null;
  const status = getGoalStatusLabel(goal.status);

  return {
    ...goal,
    progress: Number.isFinite(progress) ? progress : 0,
    dueDate,
    deadline: dueDate,
    status,
    assignee: goal.assignee || goal.assignedToName || goal.assignedTo || goal.ownerName || "Unassigned",
  };
};

export const mergeGoals = (baseGoals = [], realtimeGoals = []) => {
  const merged = new Map();

  baseGoals.forEach((goal) => {
    merged.set(goal.id, normalizeGoal(goal));
  });

  realtimeGoals.forEach((goal) => {
    const existing = merged.get(goal.id) || {};
    merged.set(goal.id, normalizeGoal({ ...existing, ...goal }));
  });

  return Array.from(merged.values());
};
