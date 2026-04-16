import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import database from '../services/database.js';
import emailService from '../services/emailService.js';
import { authorize } from '../middleware/auth.js';

const router = express.Router();

// Create goal
router.post('/', authorize(['create_own_goals', 'create_team_goals']), async (req, res) => {
    try {
        // Accept both frontend and backend field names
        const {
            title,
            description,
            assignedTo,
            category,
            weight,
            dueDate,
            deadline,
            progress,
            status,
            assignee
        } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }

        const goal = {
            id: uuidv4(),
            title,
            description: description || '',
            userId: req.user.id,
            assignedTo: assignedTo || assignee,
            category: category || 'General',
            weight: weight || 1,
            status: status || 'draft',
            progress: progress || 0,
            dueDate: dueDate || deadline,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        database.createGoal(goal);

        console.log(`✅ Goal created: ${title}`);

        // Log audit
        try {
            database.createAuditLog({
                id: uuidv4(),
                userId: req.user.id,
                action: 'CREATE_GOAL',
                resourceId: goal.id,
                timestamp: new Date().toISOString(),
                details: `Created goal: ${title}`,
            });
        } catch (auditError) {
            console.warn('⚠️ Audit log failed:', auditError.message);
        }

        res.status(201).json(goal);
    } catch (error) {
        console.error('❌ Error creating goal:', error);
        res.status(500).json({ error: 'Failed to create goal: ' + error.message });
    }
});

// Get user's goals
router.get('/', (req, res) => {
    const goals = ['admin', 'manager'].includes(req.user.role)
        ? database.getGoals()
        : database.getGoalsByUserId(req.user.id);
    res.json(goals);
});

// Get goal by ID
router.get('/:id', (req, res) => {
    const goals = database.getGoals();
    const goal = goals.find(g => g.id === req.params.id);

    if (!goal) {
        return res.status(404).json({ error: 'Goal not found' });
    }

    // Check permission
    if (goal.userId !== req.user.id && goal.assignedTo !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    res.json(goal);
});

// Update goal
router.put('/:id', async (req, res) => {
    try {
        const goal = database.getGoals().find(g => g.id === req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        // Check permission
        if (goal.userId !== req.user.id && goal.assignedTo !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const updatedGoal = database.updateGoal(req.params.id, {
            ...req.body,
            updatedAt: new Date().toISOString(),
        });

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'UPDATE_GOAL',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Updated goal: ${goal.title}`,
        });

        console.log(`✅ Goal updated: ${goal.title}`);
        res.json(updatedGoal);
    } catch (error) {
        console.error('Error updating goal:', error);
        res.status(500).json({ error: 'Failed to update goal' });
    }
});

// Delete goal
router.delete('/:id', async (req, res) => {
    try {
        const goal = database.getGoals().find((currentGoal) => currentGoal.id === req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        if (goal.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        database.deleteGoal(req.params.id);

        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'DELETE_GOAL',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Deleted goal: ${goal.title}`,
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting goal:', error);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
});

// Submit goal for approval
router.post('/:id/submit', authorize(['submit_goal_for_approval']), async (req, res) => {
    try {
        const goal = database.getGoals().find(g => g.id === req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        if (goal.userId !== req.user.id) {
            return res.status(403).json({ error: 'Only the goal owner can submit' });
        }

        const updatedGoal = database.updateGoal(req.params.id, {
            status: 'pending_approval',
            submittedAt: new Date().toISOString(),
        });

        // Send email to manager
        const user = database.getUserById(req.user.id);
        if (user && user.manager) {
            await emailService.sendGoalApprovalEmail(
                { ...user, email: user.manager },
                updatedGoal,
                'submitted'
            );
        }

        console.log(`📧 Goal approval email sent for: ${goal.title}`);

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'SUBMIT_GOAL',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Submitted goal for approval: ${goal.title}`,
        });

        res.json(updatedGoal);
    } catch (error) {
        console.error('Error submitting goal:', error);
        res.status(500).json({ error: 'Failed to submit goal' });
    }
});

// Approve goal
router.post('/:id/approve', authorize(['approve_own_goals', 'approve_team_goals', 'approve_any_goal']), async (req, res) => {
    try {
        const goal = database.getGoals().find(g => g.id === req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        const updatedGoal = database.updateGoal(req.params.id, {
            status: 'approved',
            approvedAt: new Date().toISOString(),
            approvedBy: req.user.id,
        });

        // Send notification to goal creator
        const goalCreator = database.getUserById(goal.userId);
        if (goalCreator) {
            await emailService.sendGoalApprovalEmail(goalCreator, updatedGoal, 'approved');
        }

        console.log(`📧 Goal approval email sent to: ${goalCreator?.email}`);

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'APPROVE_GOAL',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Approved goal: ${goal.title}`,
        });

        res.json(updatedGoal);
    } catch (error) {
        console.error('Error approving goal:', error);
        res.status(500).json({ error: 'Failed to approve goal' });
    }
});

// Reject goal
router.post('/:id/reject', authorize(['reject_goals']), async (req, res) => {
    try {
        const { reason } = req.body;
        const goal = database.getGoals().find(g => g.id === req.params.id);

        if (!goal) {
            return res.status(404).json({ error: 'Goal not found' });
        }

        const updatedGoal = database.updateGoal(req.params.id, {
            status: 'rejected',
            rejectedAt: new Date().toISOString(),
            rejectionReason: reason,
        });

        // Send notification to goal creator
        const goalCreator = database.getUserById(goal.userId);
        if (goalCreator) {
            await emailService.sendEmail(goalCreator.email, 'Goal Rejected', 'goalRejected', {
                userId: goalCreator.id,
                userName: goalCreator.name,
                goalTitle: goal.title,
                reason: reason || 'No specific reason provided',
                feedback: 'Please review and resubmit your goal.',
                link: `${process.env.CLIENT_URL}/goals/${goal.id}`,
            });
        }

        console.log(`📧 Goal rejection email sent to: ${goalCreator?.email}`);

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'REJECT_GOAL',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Rejected goal: ${goal.title}. Reason: ${reason}`,
        });

        res.json(updatedGoal);
    } catch (error) {
        console.error('Error rejecting goal:', error);
        res.status(500).json({ error: 'Failed to reject goal' });
    }
});

export default router;
