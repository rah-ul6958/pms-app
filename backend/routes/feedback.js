import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import database from '../services/database.js';
import emailService from '../services/emailService.js';
import { authorize, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Submit feedback
router.post('/', authorize(['submit_self_feedback', 'submit_manager_feedback']), async (req, res) => {
    try {
        const { formType, employeeId, content, rating } = req.body;

        const feedback = {
            id: uuidv4(),
            formType,
            employeeId,
            reviewerId: req.user.id,
            content,
            rating,
            status: 'submitted',
            submittedAt: new Date().toISOString(),
        };

        database.createFeedback(feedback);

        // Send confirmation email
        const user = database.getUserById(req.user.id);
        if (user) {
            await emailService.sendFeedbackSubmittedEmail(user, feedback);
        }

        console.log(`📧 Feedback submission email sent to: ${user?.email}`);

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'SUBMIT_FEEDBACK',
            resourceId: feedback.id,
            timestamp: new Date().toISOString(),
            details: `Submitted ${formType} feedback for employee ${employeeId}`,
        });

        res.status(201).json(feedback);
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
});

// Get user's feedback (view own or team)
router.get('/', (req, res) => {
    const feedback = database.getFeedbackByUserId(req.user.id);
    res.json(feedback);
});

// Get all feedback (admin only)
router.get('/all', authorizeRole(['admin']), (req, res) => {
    const feedback = database.getFeedback();
    res.json(feedback);
});

// Get feedback by ID
router.get('/:id', (req, res) => {
    const feedback = database.getFeedback().find(f => f.id === req.params.id);

    if (!feedback) {
        return res.status(404).json({ error: 'Feedback not found' });
    }

    // Check permission
    if (feedback.reviewerId !== req.user.id && feedback.employeeId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    res.json(feedback);
});

// Update feedback
router.put('/:id', async (req, res) => {
    try {
        const feedback = database.getFeedback().find(f => f.id === req.params.id);

        if (!feedback) {
            return res.status(404).json({ error: 'Feedback not found' });
        }

        // Check permission
        if (feedback.reviewerId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const updatedFeedback = database.updateFeedback(req.params.id, {
            ...req.body,
            updatedAt: new Date().toISOString(),
        });

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'UPDATE_FEEDBACK',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Updated feedback ${req.params.id}`,
        });

        res.json(updatedFeedback);
    } catch (error) {
        console.error('Error updating feedback:', error);
        res.status(500).json({ error: 'Failed to update feedback' });
    }
});

// Flag feedback (admin only)
router.post('/:id/flag', authorizeRole(['admin']), async (req, res) => {
    try {
        const { reason } = req.body;
        const feedback = database.getFeedback().find(f => f.id === req.params.id);

        if (!feedback) {
            return res.status(404).json({ error: 'Feedback not found' });
        }

        const flaggedFeedback = database.updateFeedback(req.params.id, {
            flagged: true,
            flagReason: reason,
            flaggedBy: req.user.id,
            flaggedAt: new Date().toISOString(),
        });

        // Send escalation email to admin
        await emailService.sendEscalationEmail(req.user.email, {
            id: feedback.id,
            reason: `Feedback flagged: ${reason}`,
            affectedUser: `Employee ${feedback.employeeId}`,
            severity: 'critical',
            details: `${reason}`,
        });

        console.log(`🚨 Escalation email sent for flagged feedback`);

        // Log audit
        database.createAuditLog({
            id: uuidv4(),
            userId: req.user.id,
            action: 'FLAG_FEEDBACK',
            resourceId: req.params.id,
            timestamp: new Date().toISOString(),
            details: `Flagged feedback with reason: ${reason}`,
        });

        res.json(flaggedFeedback);
    } catch (error) {
        console.error('Error flagging feedback:', error);
        res.status(500).json({ error: 'Failed to flag feedback' });
    }
});

export default router;
