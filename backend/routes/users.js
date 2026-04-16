import express from 'express';
import database from '../services/database.js';
import emailService from '../services/emailService.js';
import { authorizeRole } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/profile', (req, res) => {
    const user = database.getUserById(req.user.id);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

// Update user profile
router.put('/profile', (req, res) => {
    const { name, department, bio } = req.body;
    const user = database.updateUser(req.user.id, { name, department, bio });

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

// Get all users (admin only)
router.get('/', authorizeRole(['admin']), (req, res) => {
    const users = database.getUsers();
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
});

// Get team members (manager only)
router.get('/team/members', authorizeRole(['manager']), (req, res) => {
    const users = database.getUsers();
    // Filter team members managed by this user
    const teamMembers = users.filter(u => u.manager === req.user.email);
    const membersWithoutPasswords = teamMembers.map(({ password, ...user }) => user);
    res.json(membersWithoutPasswords);
});

// Get user's email logs
router.get('/emails/logs', (req, res) => {
    const logs = database.getEmailLogsByUserId(req.user.id);
    res.json(logs);
});

// Get user by ID
router.get('/:id', (req, res) => {
    const user = database.getUserById(req.params.id);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

// Change password
router.post('/change-password', async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = database.getUserById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Verify current password
        const bcryptjs = (await import('bcryptjs')).default;
        const isPasswordValid = await bcryptjs.compare(currentPassword, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid current password' });
        }

        // Hash new password
        const hashedPassword = await bcryptjs.hash(newPassword, 10);
        database.updateUser(user.id, { password: hashedPassword });

        console.log(`🔐 Password changed for ${user.email}`);

        // Send confirmation email
        await emailService.sendEmail(user.email, 'Password Changed', 'passwordChanged', {
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toLocaleString(),
        });

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

export default router;
